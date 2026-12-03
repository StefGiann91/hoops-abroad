"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const L = [["/admin", "Overview"], ["/admin/posts/new", "New update"], ["/admin/results", "Results"], ["/admin/clubs", "Clubs & sync"], ["/admin/subscribers", "Subscribers"]] as const;

export default function AdminNav() {
  const p = usePathname();
  return <nav className="adnav" aria-label="Admin">{L.map(([h, l]) => <Link key={h} href={h} aria-current={p === h ? "page" : undefined}>{l}</Link>)}</nav>;
}
