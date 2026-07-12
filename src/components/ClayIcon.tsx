import love from "@/assets/clay-love.png";
import home from "@/assets/clay-home.png";
import money from "@/assets/clay-money.png";
import career from "@/assets/clay-career.png";
import health from "@/assets/clay-health.png";
import travel from "@/assets/clay-travel.png";
import family from "@/assets/clay-family.png";
import magic from "@/assets/clay-magic.png";

const MAP: Record<string, string> = {
  love, home, money, career, health, travel, family, magic,
};

/**
 * Clay category icon for manifestations. Falls back to the provided emoji
 * when the category has no bespoke clay art.
 */
export function ClayIcon({
  category,
  fallback,
  size = 96,
  className = "",
}: {
  category?: string;
  fallback?: string;
  size?: number;
  className?: string;
}) {
  const src = category ? MAP[category.toLowerCase()] : undefined;
  if (!src) {
    return (
      <span
        aria-hidden
        className={className}
        style={{ fontSize: size * 0.85, lineHeight: 1, display: "inline-block" }}
      >
        {fallback ?? "✨"}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      loading="lazy"
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        filter: "drop-shadow(0 6px 14px rgba(180,150,220,0.35))",
      }}
    />
  );
}
