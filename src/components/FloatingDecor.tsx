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

// A lush frame of clay flora — hugging the edges and corners so the
// central content column stays clear. Varied sizes and pastel hues
// (pink, purple, red, yellow, orange) for a dreamy fairytale frame.
const decorItems: Item[] = [
  // top edge
  { src: flower,  anim: "animate-float-slow",   size: 88, style: { top: "2%",  left: "2%"  }, opacity: 0.6 },
  { src: sparkle, anim: "animate-float-medium", size: 44, style: { top: "5%",  left: "17%", animationDelay: "0.4s" }, opacity: 0.5 },
  { src: flower,  anim: "animate-float-medium", size: 72, style: { top: "5%",  right: "15%", animationDelay: "1.1s" }, opacity: 0.55, hue: 50 },  // yellow
  { src: sparkle, anim: "animate-float-slow",   size: 48, style: { top: "3%",  right: "3%",  animationDelay: "0.6s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-slow",   size: 60, style: { top: "12%", right: "1.5%", animationDelay: "1.8s" }, opacity: 0.5, hue: -40 }, // purple

  // left edge — bigger, varied hues
  { src: flower,  anim: "animate-float-medium", size: 82, style: { top: "26%", left: "1.5%", animationDelay: "0.7s" }, opacity: 0.55, hue: -60 }, // purple
  { src: fairy1,  anim: "animate-float-slow",   size: 84, style: { top: "44%", left: "1.5%", animationDelay: "1.2s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-medium", size: 72, style: { top: "62%", left: "2.5%", animationDelay: "0.9s" }, opacity: 0.55, hue: 30 },  // orange
  { src: sparkle, anim: "animate-float-slow",   size: 34, style: { top: "76%", left: "1%",   animationDelay: "1.6s" }, opacity: 0.45 },
  { src: flower,  anim: "animate-float-slow",   size: 66, style: { top: "84%", left: "2%",   animationDelay: "1.3s" }, opacity: 0.5,  hue: -20 }, // pink→purple

  // right edge — bigger, varied hues
  { src: flower,  anim: "animate-float-slow",   size: 78, style: { top: "28%", right: "2%",  animationDelay: "1.5s" }, opacity: 0.55, hue: -100 }, // red
  { src: fairy2,  anim: "animate-float-medium", size: 80, style: { top: "46%", right: "1.5%", animationDelay: "0.7s" }, opacity: 0.55 },
  { src: flower,  anim: "animate-float-slow",   size: 74, style: { top: "64%", right: "2.5%", animationDelay: "1.4s" }, opacity: 0.55, hue: 60 },  // yellow
  { src: sparkle, anim: "animate-float-medium", size: 36, style: { top: "78%", right: "2%",  animationDelay: "0.3s" }, opacity: 0.5 },
  { src: flower,  anim: "animate-float-medium", size: 62, style: { top: "86%", right: "1.5%", animationDelay: "1.0s" }, opacity: 0.5,  hue: 30 },  // orange

  // bottom corners
  { src: flower,  anim: "animate-float-slow",   size: 82, style: { bottom: "3%",  left: "2%",  animationDelay: "1.8s" }, opacity: 0.6, hue: 40 },  // yellow
  { src: sparkle, anim: "animate-float-medium", size: 36, style: { bottom: "17%", left: "15%", animationDelay: "0.9s" }, opacity: 0.45 },
  { src: flower,  anim: "animate-float-medium", size: 78, style: { bottom: "3%",  right: "3%", animationDelay: "1.5s" }, opacity: 0.6, hue: -80 }, // red-purple
  { src: sparkle, anim: "animate-float-slow",   size: 40, style: { bottom: "16%", right: "17%", animationDelay: "0.5s" }, opacity: 0.45 },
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
