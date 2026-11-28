"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

export type HeroSlide = {
  src: string;
  alt: string;
};

const INTERVAL_MS = 3000;

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const total = slides.length;

  useEffect(() => {
    if (total < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [total]);

  // Prefetch only the next frame (static public URL — no /_next/image queue).
  useEffect(() => {
    if (total < 2) return;
    const src = slides[(index + 1) % total]?.src;
    if (!src) return;
    const img = new window.Image();
    img.decoding = "async";
    img.src = src;
  }, [index, slides, total]);

  if (total === 0) return null;

  const slide = slides[index] ?? slides[0];

  return (
    <div className="absolute inset-0" aria-roledescription="carousel">
      {/* Only one frame in DOM — keeps first paint light over the tunnel. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={slide.src}
        src={slide.src}
        alt={slide.alt}
        decoding="async"
        fetchPriority="high"
        className={
          slide.src.endsWith(".png")
            ? "absolute inset-0 h-full w-full object-contain object-[center_30%] opacity-95"
            : "absolute inset-0 h-full w-full object-cover"
        }
      />

      <div className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1 sm:right-6 sm:gap-1.5">
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Slide ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => setIndex(i)}
            className={clsx(
              "w-1.5 rounded-full transition-all touch-manipulation",
              i === index ? "h-5 bg-gold sm:h-6" : "h-1.5 bg-foam/45 hover:bg-foam/70",
            )}
          />
        ))}
      </div>
    </div>
  );
}
