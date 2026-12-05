"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header>
        <Link className="logo" href="/" aria-label="SHRUTI. Home">
          SHRUTI.
        </Link>
        <nav aria-label="Main">
          <Link href="/projects">Work</Link>
          <Link href="/about">About</Link>
          <Link href="/journey">Journey</Link>
          <Link className="pill" href="/contact">
            Let’s talk
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 flex flex-col justify-center gap-6 bg-black/95 px-8 md:hidden"
          style={{ pointerEvents: "auto" }}
          role="dialog"
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#f5efe2]/25"
          >
            <X size={18} />
          </button>
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="font-display text-4xl tracking-tight text-[#f5efe2]/75"
          >
            Home
          </Link>
          <Link
            href="/projects"
            onClick={() => setMobileOpen(false)}
            className="font-display text-4xl tracking-tight text-[#f5efe2]"
          >
            Work
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileOpen(false)}
            className="font-display text-4xl tracking-tight text-[#f5efe2]"
          >
            About
          </Link>
          <Link
            href="/journey"
            onClick={() => setMobileOpen(false)}
            className="font-display text-4xl tracking-tight text-[#f5efe2]"
          >
            Journey
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex w-fit items-center rounded-full bg-[#f5efe2] px-6 py-3 text-sm font-semibold uppercase tracking-widest text-[#151510]"
          >
            Let’s talk
          </Link>
        </div>
      )}
    </>
  );
}
