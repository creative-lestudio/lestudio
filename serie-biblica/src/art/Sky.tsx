import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";

export const Cloud: React.FC<{x: number; y: number; s: number; seed: number}> = ({x, y, s, seed}) => {
  const r = rng(seed);
  const blobs = Array.from({length: 7}, (_, i) => ({cx: (i - 3) * 38 + (r() - 0.5) * 20, cy: -Math.abs(i - 3) * 8 + (r() - 0.5) * 12, r: 42 - Math.abs(i - 3) * 5 + r() * 12}));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {blobs.map((b, i) => <circle key={"s" + i} cx={b.cx + 6} cy={b.cy + 14} r={b.r} fill={C.cloudShade} opacity={0.85} />)}
      {blobs.map((b, i) => <circle key={"l" + i} cx={b.cx} cy={b.cy} r={b.r} fill={C.cloudLight} />)}
      {blobs.map((b, i) => <path key={"h" + i} d={`M${b.cx - b.r * 0.6},${b.cy + b.r * 0.3} Q${b.cx},${b.cy + b.r * 0.85} ${b.cx + b.r * 0.7},${b.cy + b.r * 0.25}`} stroke="#BFE3F3" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />)}
    </g>
  );
};
export const Sky: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <rect width={1800} height={1920} fill="url(#g-sky)" />
    <circle cx={1460} cy={260} r={520} fill="url(#g-sun)" />
    <g filter="url(#paint)">
      {[[260, 360, 1.5, 1], [900, 180, 1.1, 2], [1340, 520, 1.3, 3], [520, 760, 0.9, 4], [1600, 880, 1.0, 5]].map(([x, y, s, sd], i) => (
        <Cloud key={i} x={((x + frame * (0.35 + i * 0.12) + 400) % 2400) - 300} y={y} s={s} seed={sd} />
      ))}
    </g>
  </g>
);
