// Turns an uploaded Word (.docx) or text file into the editor's plain-text format,
// in the browser, so the writer can check it before saving.
// Keeps: title, headings, paragraphs, lists, quotes, bold, italic and links. Pictures are not carried over.

export type Imported = { title: string; body: string; summary: string; words: number; pictures: number };

const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

// A .docx is a zip archive. This reads the named files out of it.
async function unzip(buf: ArrayBuffer, want: string[]): Promise<Record<string, string>> {
  const b = new Uint8Array(buf);
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Error("not a zip");
  const count = u16(b, end + 10);
  let p = u32(b, end + 16);
  const out: Record<string, string> = {};
  for (let n = 0; n < count && u32(b, p) === 0x02014b50; n++) {
    const method = u16(b, p + 10), size = u32(b, p + 20), nameLen = u16(b, p + 28), extra = u16(b, p + 30), comment = u16(b, p + 32), local = u32(b, p + 42);
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extra + comment;
    if (!want.includes(name)) continue;
    const start = local + 30 + u16(b, local + 26) + u16(b, local + 28);
    const data = b.slice(start, start + size);
    if (method === 0) out[name] = new TextDecoder().decode(data);
    else if (method === 8) out[name] = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    else throw new Error("unsupported zip compression");
  }
  return out;
}

const kids = (el: Element, name: string) => [...el.children].filter((c) => c.localName === name);
const kid = (el: Element | undefined, name: string) => (el ? kids(el, name)[0] : undefined);
const val = (el: Element | undefined) => el?.getAttribute("w:val") ?? el?.getAttributeNS("http://schemas.openxmlformats.org/wordprocessingml/2006/main", "val") ?? "";
const on = (el: Element | undefined) => !!el && !["0", "false", "none"].includes(val(el));

type Seg = { t: string; b: boolean; i: boolean; href?: string };

function runs(el: Element, links: Record<string, string>, href?: string): Seg[] {
  const out: Seg[] = [];
  for (const c of el.children) {
    if (c.localName === "hyperlink") {
      const id = c.getAttribute("r:id") ?? "";
      out.push(...runs(c, links, /^https?:\/\//.test(links[id] ?? "") ? links[id] : undefined));
    } else if (c.localName === "r") {
      const pr = kid(c, "rPr");
      let t = "";
      for (const x of c.children) t += x.localName === "t" ? x.textContent ?? "" : x.localName === "tab" ? " " : x.localName === "br" || x.localName === "cr" ? "\n" : "";
      if (t) out.push({ t, b: on(kid(pr, "b")), i: on(kid(pr, "i")), href });
    } else if (c.localName === "ins" || c.localName === "smartTag" || c.localName === "sdt" || c.localName === "sdtContent") {
      out.push(...runs(c, links, href));
    }
  }
  return out;
}

// Marks up one stretch of same-styled text, keeping spaces outside the ** and * markers.
function mark(s: Seg, plain: boolean) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s.t)!;
  let core = m[2];
  if (!core) return s.t;
  if (!plain) { if (s.b) core = `**${core}**`; else if (s.i) core = `*${core}*`; }
  if (s.href) core = `[${core}](${s.href})`;
  return m[1] + core + m[3];
}

function paragraph(p: Element, links: Record<string, string>): { text: string; kind: "h1" | "h2" | "li" | "quote" | "p" } {
  const pr = kid(p, "pPr");
  const style = val(kid(pr, "pStyle"));
  const segs: Seg[] = [];
  for (const s of runs(p, links)) {
    const last = segs[segs.length - 1];
    if (last && last.b === s.b && last.i === s.i && last.href === s.href) last.t += s.t; else segs.push({ ...s });
  }
  const raw = segs.map((s) => s.t).join("").trim();
  const heading = /^(title|heading\s?\d|subtitle)$/i.test(style);
  // People often make a heading by bolding a short line instead of using a heading style.
  const boldLine = !heading && raw.length > 0 && raw.length <= 90 && !/[.!?:,]$/.test(raw) && segs.every((s) => s.b || !s.t.trim());
  if (heading || boldLine) return { text: segs.map((s) => mark(s, true)).join("").replace(/\s*\n\s*/g, " ").trim(), kind: /^(title|heading\s?1)$/i.test(style) ? "h1" : "h2" };
  const text = segs.map((s) => mark(s, false)).join("").trim();
  if (kid(pr, "numPr") || /^list/i.test(style)) return { text: text.replace(/\s*\n\s*/g, " "), kind: "li" };
  if (/quote/i.test(style)) return { text, kind: "quote" };
  return { text, kind: "p" };
}

function fromDocx(files: Record<string, string>): Omit<Imported, "words" | "summary"> {
  const xml = files["word/document.xml"];
  if (!xml) throw new Error("no document");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const links: Record<string, string> = {};
  if (files["word/_rels/document.xml.rels"]) {
    for (const r of new DOMParser().parseFromString(files["word/_rels/document.xml.rels"], "application/xml").getElementsByTagName("Relationship")) {
      if (r.getAttribute("TargetMode") === "External") links[r.getAttribute("Id") ?? ""] = r.getAttribute("Target") ?? "";
    }
  }
  const body = [...doc.documentElement.children].find((c) => c.localName === "body");
  if (!body) throw new Error("no body");
  const blocks: { text: string; kind: string }[] = [];
  const walk = (el: Element) => {
    for (const c of el.children) {
      if (c.localName === "p") { const b = paragraph(c, links); if (b.text) blocks.push(b); }
      else if (c.localName === "tbl") for (const row of kids(c, "tr")) { const cells = kids(row, "tc").map((tc) => kids(tc, "p").map((p) => paragraph(p, links).text).filter(Boolean).join(" ")); if (cells.some(Boolean)) blocks.push({ text: cells.join(" | "), kind: "p" }); }
      else if (c.localName === "sdt" || c.localName === "sdtContent") walk(c);
    }
  };
  walk(body);
  // A title or main heading at the very top becomes the post's title.
  let title = "";
  if (blocks[0] && (blocks[0].kind === "h1" || blocks[0].kind === "h2")) title = blocks.shift()!.text;
  const out: string[] = [];
  blocks.forEach((b, i) => {
    const line = b.kind === "h1" ? `## ${b.text}` : b.kind === "h2" ? `### ${b.text}` : b.kind === "li" ? `- ${b.text}` : b.kind === "quote" ? b.text.split("\n").map((l) => `> ${l}`).join("\n") : b.text;
    out.push((i > 0 ? (b.kind === "li" && blocks[i - 1].kind === "li" ? "\n" : "\n\n") : "") + line);
  });
  // If the document only used one level of small headings, show them at full size.
  let text = out.join("");
  if (!/^## /m.test(text)) text = text.replace(/^### /gm, "## ");
  return { title, body: text, pictures: doc.getElementsByTagNameNS("*", "drawing").length + doc.getElementsByTagNameNS("*", "pict").length };
}

function fromText(src: string): Omit<Imported, "words" | "summary"> {
  let text = src.replace(/^﻿/, "").replace(/\r\n?/g, "\n").trim();
  let title = "";
  const first = text.split("\n", 1)[0];
  const rest = text.slice(first.length);
  if (/^#\s+\S/.test(first)) { title = first.replace(/^#\s+/, "").trim(); text = rest.trim(); }
  else if (first.length <= 140 && !/^(#|[-*>]\s|\d+[.)]\s)/.test(first) && /^\n\s*\n/.test(rest)) { title = first.trim(); text = rest.trim(); }
  return { title, body: text, pictures: 0 };
}

export async function importArticle(file: File): Promise<Imported> {
  const name = file.name.toLowerCase();
  let got: Omit<Imported, "words" | "summary">;
  if (name.endsWith(".docx")) {
    try { got = fromDocx(await unzip(await file.arrayBuffer(), ["word/document.xml", "word/_rels/document.xml.rels"])); }
    catch { throw new Error("That Word file couldn't be read. Save it again as .docx (Word document) and try once more."); }
  } else if (/\.(txt|md|markdown|text)$/.test(name) || file.type.startsWith("text/")) {
    got = fromText(await file.text());
  } else if (name.endsWith(".doc")) {
    throw new Error("That's the old Word format (.doc). Open it in Word, choose Save As, pick \"Word Document (.docx)\" and upload that.");
  } else if (name.endsWith(".pdf")) {
    throw new Error("PDFs can't be turned back into editable text. Upload the Word or text file it was made from.");
  } else {
    throw new Error("Upload a Word document (.docx) or a text file (.txt). From Google Docs, use File → Download → Microsoft Word.");
  }
  if (!got.body.trim()) throw new Error("That file doesn't seem to have any text in it.");
  const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*+/g, "");
  const firstPara = got.body.split(/\n{2,}/).find((b) => !/^(#|[-*>]\s|\d+[.)]\s)/.test(b)) ?? "";
  let summary = plain(firstPara).replace(/\s+/g, " ").trim();
  if (summary.length > 220) { const cut = summary.slice(0, 220); const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? ")); summary = stop > 80 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…"; }
  return { ...got, summary, words: plain(got.body).trim().split(/\s+/).length };
}
