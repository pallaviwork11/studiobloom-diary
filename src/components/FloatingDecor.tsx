import { useEffect, useState, type CSSProperties } from "react";
import flower from "@/assets/clay-flower.webp";
import sparkle from "@/assets/clay-sparkle.webp";
import fairy1 from "@/assets/clay-fairy-1.webp";
import fairy2 from "@/assets/clay-fairy-2.webp";

type Item = {
  src: string;
  anim: string;
  size: number;
  style: CSSProperties;
  opacity?: number;
};

// Soft, matte red clay flowers framing the page edges. Sepia+saturate+hue-rotate
// colorizes the clay blooms into a gentle red (not pink) while keeping the
// handmade pastel feel; opacity is kept low so they stay background accents.
const RED_FLOWER_FILTER =
  "drop-shadow(0 8px 16px rgba(180,150,220,0.22)) sepia(0.65) saturate(1.6) hue-rotate(-45deg) brightness(1.05)";

const decorItems: Item[] = [
  // top edge
  { src: flower,  anim: "animate-float-slow",   size: 92, style: { top: "2%",  left: "2%"  }, opacity: 0.5 },
  { src: sparkle, anim: "animate-float-medium", size: 44, style: { top: "5%",  left: "17%", animationDelay: "0.4s" }, opacity: 0.45 },
  { src: flower,  anim: "animate-float-medium", size: 78, style: { top: "5%",  right: "15%", animationDelay: "1.1s" }, opacity: 0.48 },
  { src: sparkle, anim: "animate-float-slow",   size: 48, style: { top: "3%",  right: "3%",  animationDelay: "0.6s" }, opacity: 0.5 },
  { src: flower,  anim: "animate-float-slow",   size: 68, style: { top: "12%", right: "1.5%", animationDelay: "1.8s" }, opacity: 0.44 },

  // left edge — spaced, varied sizes
  { src: flower,  anim: "animate-float-medium", size: 90, style: { top: "26%", left: "1.5%", animationDelay: "0.7s" }, opacity: 0.48 },
  { src: fairy1,  anim: "animate-float-slow",   size: 84, style: { top: "44%", left: "1.5%", animationDelay: "1.2s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-medium", size: 80, style: { top: "62%", left: "2.5%", animationDelay: "0.9s" }, opacity: 0.46 },
  { src: sparkle, anim: "animate-float-slow",   size: 34, style: { top: "76%", left: "1%",   animationDelay: "1.6s" }, opacity: 0.45 },

  // right edge — spaced, varied sizes
  { src: flower,  anim: "animate-float-slow",   size: 86, style: { top: "28%", right: "2%",  animationDelay: "1.5s" }, opacity: 0.48 },
  { src: fairy2,  anim: "animate-float-medium", size: 80, style: { top: "46%", right: "1.5%", animationDelay: "0.7s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-slow",   size: 82, style: { top: "64%", right: "2.5%", animationDelay: "1.4s" }, opacity: 0.46 },
  { src: sparkle, anim: "animate-float-medium", size: 36, style: { top: "78%", right: "2%",  animationDelay: "0.3s" }, opacity: 0.5 },
  { src: flower,  anim: "animate-float-medium", size: 72, style: { top: "86%", right: "1.5%", animationDelay: "1.0s" }, opacity: 0.45 },

  // bottom corners — spaced apart, no overlap
  { src: flower,  anim: "animate-float-slow",   size: 86, style: { bottom: "4%",  left: "2%",  animationDelay: "1.8s" }, opacity: 0.5 },
  { src: sparkle, anim: "animate-float-medium", size: 36, style: { bottom: "20%", left: "16%", animationDelay: "0.9s" }, opacity: 0.45 },
  { src: flower,  anim: "animate-float-medium", size: 80, style: { bottom: "4%",  right: "3%", animationDelay: "1.5s" }, opacity: 0.5 },
  { src: sparkle, anim: "animate-float-slow",   size: 40, style: { bottom: "18%", right: "17%", animationDelay: "0.5s" }, opacity: 0.45 },
];


export function FloatingDecor() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVis = () => setPaused(document.visibilityState === "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div
      aria-hidden
      data-paused={paused ? "true" : "false"}
      className="decor-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {decorItems.map((d, i) => (
        <img
          key={i}
          src={d.src}
          alt=""
          loading="lazy"
          width={d.size}
          height={d.size}
          className={`absolute ${d.anim} select-none`}
          style={{
            ...d.style,
            width: d.size,
            height: d.size,
            opacity: d.opacity ?? 0.5,
            willChange: "transform",
            filter:
              d.src === flower
                ? RED_FLOWER_FILTER
                : "drop-shadow(0 8px 16px rgba(180,150,220,0.22))",
          }}
        />
      ))}
    </div>
  );
}
