import Image from "next/image";
import clsx from "clsx";
import type { RacingImage } from "@/lib/racing-images";

export function RacePhoto({
  image,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  overlay = false,
  alt,
}: {
  image: RacingImage;
  className?: string;
  priority?: boolean;
  sizes?: string;
  overlay?: boolean;
  alt?: string;
}) {
  return (
    <div className={clsx("relative overflow-hidden bg-turf-deep", className)}>
      <Image
        src={image.src}
        alt={alt ?? image.alt}
        fill
        priority={priority}
        sizes={sizes}
        quality={70}
        // Local /public assets — avoid on-the-fly AVIF that stalls the tunnel.
        unoptimized
        className="object-cover"
      />
      {overlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-turf-deep/80 via-turf-deep/20 to-transparent" />
      )}
    </div>
  );
}

export function PageBanner({
  image,
  eyebrow,
  title,
  subtitle,
}: {
  image: RacingImage;
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative isolate min-h-[42vh] overflow-hidden bg-turf-deep text-canvas sm:min-h-[48vh]">
      <RacePhoto
        image={image}
        priority
        overlay
        className="absolute inset-0"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-turf-deep/85 via-turf-deep/45 to-turf-deep/25" />
      <div className="relative mx-auto flex min-h-[42vh] max-w-6xl flex-col justify-end px-4 pb-10 pt-24 sm:min-h-[48vh] sm:px-6 sm:pb-12">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-light">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          {title}
        </h1>
        {subtitle && <p className="mt-3 max-w-2xl text-canvas/85">{subtitle}</p>}
      </div>
    </section>
  );
}
