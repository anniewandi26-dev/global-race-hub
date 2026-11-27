import clsx from "clsx";
import { RacePhoto } from "@/components/race-photo";
import type { RacingImage } from "@/lib/racing-images";

export function PersonAvatar({
  name,
  initials,
  photo,
  className,
  sizes = "48px",
}: {
  name: string;
  initials: string;
  photo?: string;
  className?: string;
  sizes?: string;
}) {
  if (photo) {
    const image: RacingImage = { src: photo, alt: name };
    return (
      <RacePhoto
        image={image}
        alt={name}
        className={clsx("shrink-0 rounded-full ring-1 ring-line", className)}
        sizes={sizes}
      />
    );
  }

  return (
    <div
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-full bg-turf/10 font-display font-semibold text-turf ring-1 ring-line",
        className,
      )}
      aria-label={name}
    >
      <span className="text-[0.65em] tracking-wide">{initials}</span>
    </div>
  );
}
