import React from "react";

interface WaxSealProps {
  monogram?: string;
  tone?: "crimson" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function WaxSeal({
  monogram = "LK",
  tone = "crimson",
  size = "md",
  className = "",
}: WaxSealProps) {
  const sizePx = size === "sm" ? 44 : size === "lg" ? 84 : 60;
  const outerFill = tone === "gold" ? "#B89352" : "#8B2626";
  const innerFill = tone === "gold" ? "#9F7B3B" : "#701C1C";
  const ringStroke = tone === "gold" ? "#F7E7C4" : "#D4AF67";
  const letter = (monogram || "LK").slice(0, 2).toUpperCase();

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 100 100"
      className={`select-none drop-shadow-md ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`waxGrad-${tone}-${size}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={tone === "gold" ? "#D7B472" : "#B23838"} />
          <stop offset="65%" stopColor={outerFill} />
          <stop offset="100%" stopColor={innerFill} />
        </radialGradient>
      </defs>
      {/* Organic uneven wax rim */}
      <path
        d="M50 4 C61 3, 72 8, 80 15 C89 22, 95 33, 96 45 C97 58, 93 71, 84 81 C75 90, 62 96, 49 96 C36 96, 24 91, 16 82 C7 72, 3 59, 4 46 C5 33, 12 21, 21 14 C30 7, 40 5, 50 4 Z"
        fill={`url(#waxGrad-${tone}-${size})`}
      />
      {/* Embossed inner ring */}
      <circle
        cx="50"
        cy="50"
        r="34"
        fill={innerFill}
        stroke={ringStroke}
        strokeOpacity="0.55"
        strokeWidth="1.75"
      />
      <circle
        cx="50"
        cy="50"
        r="29"
        fill="none"
        stroke={ringStroke}
        strokeOpacity="0.3"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <text
        x="50"
        y="57"
        textAnchor="middle"
        fill="#FBF5E9"
        fontFamily="Georgia, serif"
        fontSize={letter.length > 1 ? "22" : "28"}
        fontWeight="600"
        letterSpacing="1"
      >
        {letter}
      </text>
    </svg>
  );
}
