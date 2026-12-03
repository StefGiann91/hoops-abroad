// A small, safe text formatter for admin-written posts.
// Supports: ## and ### headings, - lists, 1. lists, > quotes, **bold**, *italic*, [links](https://...).
const esc = (s: string) => s.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]!);

function inline(s: string) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => `<a href="${u}" rel="noopener noreferrer">${t}</a>`);
}

export function renderText(src: string) {
  const out: string[] = [];
  for (const block of src.replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = block.split("\n").filter((l) => l.trim() !== "");
    if (!lines.length) continue;
    const first = lines[0];
    if (/^###\s/.test(first)) out.push(`<h3>${inline(first.slice(4))}</h3>`, ...para(lines.slice(1)));
    else if (/^##\s/.test(first)) out.push(`<h2>${inline(first.slice(3))}</h2>`, ...para(lines.slice(1)));
    else if (lines.every((l) => /^\s*[-*]\s/.test(l))) out.push(`<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*]\s/, ""))}</li>`).join("")}</ul>`);
    else if (lines.every((l) => /^\s*\d+[.)]\s/.test(l))) out.push(`<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)]\s/, ""))}</li>`).join("")}</ol>`);
    else if (lines.every((l) => /^>\s?/.test(l))) out.push(`<blockquote>${lines.map((l) => inline(l.replace(/^>\s?/, ""))).join("<br>")}</blockquote>`);
    else out.push(...para(lines));
  }
  return out.join("\n");
}

function para(lines: string[]) {
  return lines.length ? [`<p>${lines.map(inline).join("<br>")}</p>`] : [];
}
