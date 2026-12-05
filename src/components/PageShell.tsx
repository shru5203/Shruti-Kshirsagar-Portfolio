import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#161124] text-[#F5F1FC]">
      {/* Zero-blur lavender ambient glow over deep obsidian-violet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(680px circle at 20% 15%, rgba(205,184,255,0.14), transparent 70%), radial-gradient(640px circle at 82% 45%, rgba(169,141,255,0.1), transparent 70%), radial-gradient(600px circle at 48% 92%, rgba(205,184,255,0.08), transparent 70%)",
        }}
      />

      <Navbar />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
    </div>
  );
}
