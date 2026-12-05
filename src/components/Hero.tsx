import Link from "next/link";

interface HeroProps {
  onArrowEnter: () => void;
  onArrowLeave: () => void;
}

export function Hero({ onArrowEnter, onArrowLeave }: HeroProps) {
  return (
    <section className="hero">
      <h1>Hi, I&apos;m Shruti, a Developer.</h1>
      <p className="cap">
        Curious by nature.
        <br />
        Developer by passion.
      </p>
      <Link
        className="go"
        href="#work"
        id="go"
        aria-label="Explore my work"
        onPointerEnter={onArrowEnter}
        onPointerLeave={onArrowLeave}
      >
        <svg viewBox="0 0 24 24">
          <path d="M4 12h16M14 6l6 6-6 6" />
        </svg>
      </Link>
    </section>
  );
}
