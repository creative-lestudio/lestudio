import React from "react";
import {C} from "../style/tokens";
import {rng, easeOutBack, clamp} from "../style/rng";
import {limbB} from "../style/geom";

const O = C.ink;
/** Árbol frutal que crece (grow 0..1) con mecido suave. */
export const Tree: React.FC<{x: number; y: number; s?: number; grow: number; f: number; seed?: number; fruit?: boolean; hue?: number}> = ({x, y, s = 1, grow, f, seed = 1, fruit, hue = 0}) => {
  const g = easeOutBack(clamp(grow));
  if (g <= 0.01) return null;
  const r = rng(seed * 17);
  const blobs = Array.from({length: 9}, (_, i) => ({cx: (i % 3 - 1) * 62 + (r() - 0.5) * 30, cy: -250 - Math.floor(i / 3) * 52 + (r() - 0.5) * 20, r: 60 + r() * 26}));
  const sway = Math.sin(f * 0.03 + seed) * 2;
  const tr = limbB({x: 0, y: 0}, {x: 8, y: -230}, 30, 17, 1.0, 0.4);
  return (
    <g transform={`translate(${x},${y}) scale(${s * g}) rotate(${sway},0,0)`} filter="url(#ink)">
      <ellipse cx={0} cy={4} rx={110} ry={14} fill={C.violetDark} opacity={0.3} />
      <path d={tr} fill={O} stroke={O} strokeWidth={9} strokeLinejoin="round" /><path d={tr} fill="#8A5A3A" />
      <path d="M-6,-30 q10,-60 4,-170" stroke="#5E3A22" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
      <g transform={`rotate(${sway * 1.5},0,-230)`}>
        {blobs.map((b, i) => <circle key={"o" + i} cx={b.cx} cy={b.cy} r={b.r} fill={O} stroke={O} strokeWidth={9} />)}
        {blobs.map((b, i) => <circle key={"f" + i} cx={b.cx} cy={b.cy} r={b.r} fill={hue ? "#5FB35A" : "url(#g-leaf)"} />)}
        {blobs.map((b, i) => <path key={"h" + i} d={`M${b.cx - b.r * 0.5},${b.cy - b.r * 0.2} q${b.r * 0.3},-${b.r * 0.5} ${b.r * 0.8},-${b.r * 0.2}`} stroke="#C8F0A0" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />)}
        {fruit && blobs.filter((_, i) => i % 2 === 0).map((b, i) => <circle key={"p" + i} cx={b.cx + 12} cy={b.cy + 22} r={9} fill="#E2503A" stroke={O} strokeWidth={3.5} />)}
      </g>
    </g>
  );
};
export const Flowers: React.FC<{x: number; y: number; grow: number; f: number; seed?: number}> = ({x, y, grow, f, seed = 1}) => {
  const g = easeOutBack(clamp(grow));
  if (g <= 0.01) return null;
  const cols = ["#FF8FA3", "#FFD35E", "#B58CFF", "#FFFFFF"];
  return <g transform={`translate(${x},${y}) scale(${g})`}>{Array.from({length: 6}, (_, i) => {
    const h = 50 + ((i * 37 + seed * 13) % 40), dx = (i - 3) * 16, sw = Math.sin(f * 0.05 + i + seed) * 3;
    return <g key={i}><path d={`M${dx},0 q${sw},${-h / 2} ${sw * 1.5},${-h}`} stroke={C.leaf} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform={`translate(${dx + sw * 1.5},${-h})`}>{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={0} cy={-9} rx={6} ry={10} fill={cols[(i + seed) % 4]} stroke={O} strokeWidth={2.5} transform={`rotate(${k * 72})`} />)}<circle r={5} fill="#FFE9A8" stroke={O} strokeWidth={2.5} /></g></g>;
  })}</g>;
};
