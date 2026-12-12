import type { CSSProperties } from "react";

// The towers from the EICAD logo, as vertical strokes [x, top, bottom].
// Base line is y = 250; strokes that end above it hang from the top.
const TOWERS: Array<[number, number, number]> = [
  // low block, left
  [4, 168, 250], [11, 158, 250], [18, 150, 250], [25, 144, 250],
  // main tower
  [44, 40, 250], [51, 32, 250], [58, 25, 250], [65, 18, 250], [72, 12, 250], [79, 7, 250],
  // upper cut-away, hangs from the top
  [90, 2, 92], [97, 0, 100], [104, 4, 108],
  // right block
  [118, 116, 250], [125, 112, 250], [132, 110, 250], [139, 113, 250], [146, 118, 250], [153, 124, 250],
];

type Props = {
  className?: string;
  /** Unique per page: two copies (intro + footer) can be on screen together */
  gradientId: string;
  strokeWidth?: number;
  /** Per-line style, e.g. a staggered animation delay */
  lineStyle?: (index: number) => CSSProperties | undefined;
};

/** The logo's tower drawing. Lines run from the ground up, so they can be drawn in. */
export default function BrandTowers({ className, gradientId, strokeWidth = 2.2, lineStyle }: Props) {
  return (
    <svg className={className} viewBox="0 0 157 252" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="252" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e8cc95" />
          <stop offset="1" stopColor="#b48a4b" />
        </linearGradient>
      </defs>
      {TOWERS.map(([x, top, bottom], i) => {
        const hangs = bottom < 250;
        return (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={hangs ? top : bottom}
            y2={hangs ? bottom : top}
            pathLength={1}
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            style={lineStyle?.(i)}
          />
        );
      })}
    </svg>
  );
}
