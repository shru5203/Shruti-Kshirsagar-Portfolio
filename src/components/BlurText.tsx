"use client";

import { useEffect, useRef, useState } from "react";

type BlurTextTag = "h1" | "h2" | "h3" | "p" | "span";

interface BlurTextProps {
  text: string;
  as?: BlurTextTag;
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Word-by-word slow-motion blur-to-sharp text reveal for headings and key copy.
 */
export function BlurText({
  text,
  as: Tag = "h2",
  id,
  className = "",
  delay = 0,
  stagger = 0.11,
  immediate = false,
}: BlurTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    if (immediate) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -80px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  const words = text.trim().split(/\s+/);

  return (
    <Tag
      ref={ref as never}
      id={id}
      aria-label={text}
      data-visible={visible ? "true" : "false"}
      className={className}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span
            className="slomo-blur-word"
            style={{
              transitionDelay: `${(delay + index * stagger).toFixed(3)}s`,
            }}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
