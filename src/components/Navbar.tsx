"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/journey", label: "Journey" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#CDB8FF]/15 bg-[#161124]/95">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6 sm:px-8">
        <Link
          href="/"
          className="text-xl font-medium tracking-tight text-[#F5F1FC] transition-opacity hover:text-[#CDB8FF]"
        >
          SHRUTI.
        </Link>

        <nav aria-label="Main Navigation" className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? "text-[#CDB8FF]"
                    : "text-[#F5F1FC]/80 hover:text-[#CDB8FF]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            className="inline-flex h-10 items-center rounded-full bg-[#CDB8FF] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC]"
          >
            Let’s talk
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#CDB8FF]/25 text-[#F5F1FC] md:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#CDB8FF]/15 bg-[#1D172D] px-6 py-6 md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="text-sm font-medium uppercase tracking-[0.16em] text-[#F5F1FC]/80"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium uppercase tracking-[0.16em] text-[#F5F1FC]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex h-10 w-fit items-center rounded-full bg-[#CDB8FF] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#161124]"
            >
              Let’s talk
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
