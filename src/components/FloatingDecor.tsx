import { useEffect, useState, type CSSProperties } from "react";
import flower from "@/assets/clay-flower.png";
import sparkle from "@/assets/clay-sparkle.png";
import fairy1 from "@/assets/clay-fairy-1.png";
import fairy2 from "@/assets/clay-fairy-2.png";

type Item = {
  src: string;
  anim: string;
  size: number;
  style: CSSProperties;
  opacity?: number;
  hue?: number;
};

// A lush frame of small clay flora — hugging the edges and corners so the
// central content column stays clear. Sizes/hues varied for a dreamy feel.
const decorItems: Item[] = [
  // top edge
  { src: flower,  anim: "animate-float-slow",   size: 76, style: { top: "2%",  left: "2%"  }, opacity: 0.55 },
  { src: sparkle, anim: "animate-float-medium", size: 42, style: { top: "4%",  left: "18%", animationDelay: "0.4s" }, opacity: 0.5 },
  { src: flower,  anim: "animate-float-medium", size: 52, style: { top: "6%",  right: "16%", animationDelay: "1.1s" }, opacity: 0.5, hue: 40 },
  { src: sparkle, anim: "animate-float-slow",   size: 46, style: { top: "3%",  right: "3%",  animationDelay: "0.6s" }, opacity: 0.55 },

  // left edge
  { src: fairy1,  anim: "animate-float-slow",   size: 78, style: { top: "34%", left: "1.5%", animationDelay: "1.2s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-medium", size: 40, style: { top: "58%", left: "3%",   animationDelay: "0.9s" }, opacity: 0.45, hue: -30 },
  { src: sparkle, anim: "animate-float-slow",   size: 32, style: { top: "74%", left: "1%",   animationDelay: "1.6s" }, opacity: 0.45 },

  // right edge
  { src: fairy2,  anim: "animate-float-medium", size: 74, style: { top: "40%", right: "1.5%", animationDelay: "0.7s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-slow",   size: 44, style: { top: "62%", right: "3%",   animationDelay: "1.4s" }, opacity: 0.5, hue: 20 },
  { src: sparkle, anim: "animate-float-medium", size: 36, style: { top: "78%", right: "2%",   animationDelay: "0.3s" }, opacity: 0.5 },

  // bottom corners
  { src: flower,  anim: "animate-float-slow",   size: 72, style: { bottom: "4%",  left: "2%",  animationDelay: "1.8s" }, opacity: 0.55, hue: 60 },
  { src: sparkle, anim: "animate-float-medium", size: 34, style: { bottom: "18%", left: "16%", animationDelay: "0.9s" }, opacity: 0.45 },
  { src: flower,  anim: "animate-float-medium", size: 58, style: { bottom: "3%",  right: "3%", animationDelay: "1.5s" }, opacity: 0.55, hue: -20 },
  { src: sparkle, anim: "animate-float-slow",   size: 40, style: { bottom: "16%", right: "18%", animationDelay: "0.5s" }, opacity: 0.45 },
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
            filter: `drop-shadow(0 8px 16px rgba(180,150,220,0.22))${
              d.hue ? ` hue-rotate(${d.hue}deg)` : ""
            }`,
          }}
        />
      ))}
    </div>
  );
}
