export function ClayGift({ size = 64, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <defs>
        <radialGradient id="cg-box" cx="30%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fff7ef" />
          <stop offset="55%" stopColor="#ffc9e1" />
          <stop offset="100%" stopColor="#c9b8ff" />
        </radialGradient>
        <linearGradient id="cg-ribbon" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffd88a" />
          <stop offset="55%" stopColor="#ffb6d5" />
          <stop offset="100%" stopColor="#b79dff" />
        </linearGradient>
        <radialGradient id="cg-shine" cx="30%" cy="25%" r="30%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* soft ground shadow */}
      <ellipse cx="50" cy="88" rx="30" ry="4" fill="#c9b8ff" opacity="0.35" />
      {/* box body */}
      <rect
        x="16"
        y="38"
        width="68"
        height="46"
        rx="10"
        fill="url(#cg-box)"
        stroke="#ffffff"
        strokeWidth="2"
      />
      {/* lid */}
      <rect
        x="12"
        y="30"
        width="76"
        height="18"
        rx="8"
        fill="url(#cg-box)"
        stroke="#ffffff"
        strokeWidth="2"
      />
      {/* shine */}
      <ellipse cx="34" cy="42" rx="16" ry="6" fill="url(#cg-shine)" />
      {/* vertical ribbon */}
      <rect x="46" y="30" width="8" height="54" fill="url(#cg-ribbon)" />
      {/* horizontal ribbon */}
      <rect x="12" y="36" width="76" height="8" fill="url(#cg-ribbon)" />
      {/* bow left */}
      <path
        d="M50 34 C 34 20, 30 32, 46 38 Z"
        fill="url(#cg-ribbon)"
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      {/* bow right */}
      <path
        d="M50 34 C 66 20, 70 32, 54 38 Z"
        fill="url(#cg-ribbon)"
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      {/* knot */}
      <circle cx="50" cy="36" r="4.5" fill="#ffb6d5" stroke="#ffffff" strokeWidth="1.5" />
      {/* sparkles */}
      <g fill="#fff2c2">
        <path d="M18 22 L20 26 L24 28 L20 30 L18 34 L16 30 L12 28 L16 26 Z" />
      </g>
      <g fill="#ffe3f1">
        <path d="M82 18 L83.5 21 L86.5 22.5 L83.5 24 L82 27 L80.5 24 L77.5 22.5 L80.5 21 Z" />
      </g>
      <circle cx="86" cy="52" r="1.6" fill="#fff2c2" />
      <circle cx="14" cy="60" r="1.4" fill="#e9e3ff" />
    </svg>
  );
}
