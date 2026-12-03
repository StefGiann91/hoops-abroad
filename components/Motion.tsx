"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// One small client script for the whole site's motion:
// reveals content as it scrolls into view, counts numbers up, lights cards under the cursor,
// tilts cards marked .tilt, and draws the reading-progress bar. Nothing moves when the
// visitor has asked their system for reduced motion.

const REVEAL = [
  ".band h2", ".band .card", ".band .lede", ".results > *", ".clubgrid > *", ".tiles > *", ".posts > *",
  ".table tbody tr", ".mini li", ".postlist li", ".cups .cup", ".stats > *", ".statstrip > *", ".ladder > *",
  ".road > *", ".champs li", ".bars > *", "[data-reveal]",
].join(",");

export default function Motion() {
  const path = usePathname();

  // Reveal on scroll and count-ups. Re-scans after every navigation and whenever new content appears.
  useEffect(() => {
    const root = document.documentElement;
    (window as unknown as { __motion: boolean }).__motion = true;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { root.classList.remove("motion"); return; }
    root.classList.add("motion");

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add("in");
        if (el.dataset.count != null) countUp(el);
        el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
        io.unobserve(el);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    const scan = () => {
      document.querySelectorAll<HTMLElement>(`#main :is(${REVEAL}), #main [data-count]`).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.classList.add("rv");
        const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty("--d", `${Math.min(sib, 10) * 55}ms`);
        io.observe(el);
      });
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(scan); });
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); };
  }, [path]);

  // Cursor light, tilt, nav state and progress bar: delegated listeners, set up once.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    const bar = document.getElementById("progress");
    const nav = document.querySelector(".nav");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
        nav?.classList.toggle("scrolled", scrollY > 12);
        ticking = false;
      });
    };
    const onMove = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>(".glow, .tilt, .hero");
      if (!t) return;
      const r = t.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty("--mx", `${x * 100}%`);
      t.style.setProperty("--my", `${y * 100}%`);
      if (!still && t.classList.contains("tilt")) t.style.setProperty("--tilt", `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-3px)`);
    };
    const onLeave = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>(".tilt");
      if (t && !t.contains(e.relatedTarget as Node)) t.style.removeProperty("--tilt");
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (fine) { document.addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerout", onLeave, { passive: true }); }
    return () => { removeEventListener("scroll", onScroll); document.removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onLeave); };
  }, []);

  return null;
}

function countUp(el: HTMLElement) {
  if (el.dataset.counted) return;
  el.dataset.counted = "1";
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end)) return;
  const dec = (el.dataset.count!.split(".")[1] || "").length;
  const prefix = el.dataset.prefix ?? "";
  const t0 = performance.now(), dur = 1100;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    const v = end * (1 - Math.pow(1 - k, 3));
    el.textContent = prefix + v.toFixed(dec);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
