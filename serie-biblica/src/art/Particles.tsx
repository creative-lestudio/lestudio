import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";

export const Motes: React.FC<{frame: number; n?: number; seed?: number; color?: string}> = ({frame, n = 70, seed = 9, color = C.stroke}) => {
  const r = rng(seed);
  return <g>{Array.from({length: n}, (_, i) => {
    const x0 = r() * 1800, y0 = r() * 1920, sp = 0.2 + r() * 0.6, sz = 2 + r() * 5, ph = r() * 9;
    const x = x0 + Math.sin(frame * 0.015 * sp + ph) * 40 + frame * 0.25 * sp;
    const y = ((y0 - frame * 0.7 * sp) % 1920 + 1920) % 1920;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.05 * sp + ph));
    return <circle key={i} cx={((x % 1800) + 1800) % 1800} cy={y} r={sz} fill={color} opacity={tw * 0.85} />;
  })}</g>;
};
export const Rays: React.FC<{frame: number; k?: number}> = ({frame, k = 1}) => (
  <g style={{mixBlendMode: "screen"}} opacity={0.55 * k}>
    {[0, 1, 2, 3, 4].map((i) => {
      const x = 1500 - i * 190 + Math.sin(frame * 0.012 + i) * 30;
      return <path key={i} d={`M${x},-80 L${x + 70},-80 L${x - 560 + i * 40},1800 L${x - 760 + i * 40},1800 Z`} fill="url(#g-ray)" opacity={0.45 + 0.35 * Math.sin(frame * 0.02 + i * 1.7) ** 2} />;
    })}
  </g>
);
export const Birds: React.FC<{frame: number}> = ({frame}) => (
  <g>{[[0, 560, 1], [60, 610, 0.8], [-80, 640, 0.7]].map(([dx, y, s], i) => {
    const x = ((frame * 2.4 + 200 + dx * 3) % 2300) - 250;
    const f = Math.sin(frame * 0.28 + i) ;
    return <path key={i} transform={`translate(${x},${y + Math.sin(frame * 0.03 + i) * 16}) scale(${s * 1.8})`} d={`M-18,0 Q-9,${-14 * f - 4} 0,2 Q9,${-14 * f - 4} 18,0`} fill="none" stroke={C.inkSoft} strokeWidth={3.4} strokeLinecap="round" />;
  })}</g>
);

/** Bandada de aves (mundo 1800 px): t0 = inicio del cruce. */
export const Flock: React.FC<{frame: number; t: number; t0: number; y0?: number}> = ({frame, t, t0, y0 = 520}) => {
  const k = (t - t0) / 3.6;
  if (k < 0 || k > 1.2) return null;
  return <g>{Array.from({length: 16}, (_, i) => {
    const row = i % 4, col = Math.floor(i / 4);
    const x = -250 + k * 2400 - col * 70 - row * 30, y = y0 + row * 46 - k * 160 + Math.sin(frame * 0.06 + i) * 12 + col * 14;
    const f = Math.sin(frame * 0.3 + i * 0.9);
    return <path key={i} transform={`translate(${x},${y}) scale(${1.8 - row * 0.15})`} d={`M-20,0 Q-10,${-16 * f - 4} 0,2 Q10,${-16 * f - 4} 20,0`} fill="none" stroke={C.inkSoft} strokeWidth={3.6} strokeLinecap="round" />;
  })}</g>;
};
export const Petals: React.FC<{frame: number; n?: number}> = ({frame, n = 40}) => {
  const r = rng(12);
  return <g>{Array.from({length: n}, (_, i) => {
    const x0 = r() * 1080, sp = 0.6 + r() * 1.2, ph = r() * 9, sz = 8 + r() * 9;
    const y = ((frame * sp * 1.6 + r() * 1920) % 2100) - 100, x = x0 + Math.sin(frame * 0.03 * sp + ph) * 70;
    return <ellipse key={i} cx={0} cy={0} rx={sz} ry={sz * 0.55} transform={`translate(${x},${y}) rotate(${frame * 2 * sp + ph * 40})`} fill={["#FFD3E0", "#FFFFFF", "#FFE9A8"][i % 3]} stroke={C.ink} strokeWidth={2} opacity={0.9} />;
  })}</g>;
};
