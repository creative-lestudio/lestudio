import React from "react";
import {C} from "../style/tokens";

/** Hoja curva que se mece (pivote en la base). */
const Leaf: React.FC<{len: number; w: number; rot: number; sway: number; fill: string; vein: string; curl?: number}> = ({len, w, rot, sway, fill, vein, curl = 1}) => (
  <g transform={`rotate(${rot + sway})`}>
    <path d={`M0,0 C${-w * 1.3},${-len * 0.35} ${-w * 1.2 * curl},${-len * 0.78} ${w * 1.6 * curl},${-len} C${w * 0.3},${-len * 0.66} ${w * 1.1},${-len * 0.3} ${w * 0.6},0 Z`} fill={fill} stroke={C.violetDark} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${w * 0.1},-10 C${-w * 0.6},${-len * 0.4} ${-w * 0.4 * curl},${-len * 0.74} ${w * 1.4 * curl},${-len * 0.97}`} fill="none" stroke={vein} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
  </g>
);
export const Agave: React.FC<{x: number; y: number; s: number; frame: number; ph: number; flip?: boolean}> = ({x, y, s, frame, ph, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {[-72, -50, -28, -8, 14, 36, 58, 76].map((a, i) => (
      <Leaf key={i} len={340 + (i % 3) * 70} w={34 + (i % 2) * 8} rot={a} curl={i % 2 ? 1 : -1} sway={Math.sin(frame * 0.035 + ph + i * 0.6) * 2.6} fill="url(#g-violet)" vein={C.vein} />
    ))}
    <circle cx={0} cy={0} r={26} fill={C.violetDark} />
    {[[-40, -160], [30, -240], [-90, -90]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={7} fill="#CFF6FF" opacity={0.85} stroke={C.violetDark} strokeWidth={2} />)}
  </g>
);
export const Palm: React.FC<{x: number; y: number; s: number; frame: number; ph: number; flip?: boolean; lean?: number}> = ({x, y, s, frame, ph, flip, lean = 0}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d={`M-30,0 C-26,-160 ${20 + lean},-300 ${70 + lean},-420 L${100 + lean},-410 C${50 + lean},-290 ${40},-150 30,0 Z`} fill="url(#g-violet)" stroke={C.violetDark} strokeWidth={5} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${-26 + i * 1.4},${-i * 42} q30,-8 52,-2`} stroke={C.violetDark} strokeWidth={4} fill="none" opacity={0.55} transform={`translate(${i * 4.5 + lean * i * 0.08},0)`} />)}
    <g transform={`translate(${85 + lean},-415)`}>
      {[-120, -90, -60, -30, 0, 30, 60, 90].map((a, i) => (
        <Leaf key={i} len={190 + (i % 3) * 30} w={22} rot={a} curl={a < 0 ? -1 : 1} sway={Math.sin(frame * 0.04 + ph + i * 0.9) * 3.4} fill="url(#g-leaf)" vein={C.vein} />
      ))}
    </g>
  </g>
);
export const Reeds: React.FC<{x: number; y: number; frame: number; n?: number}> = ({x, y, frame, n = 7}) => (
  <g transform={`translate(${x},${y})`}>
    {[...Array(n)].map((_, i) => {
      const h = 120 + (i * 37) % 80, a = (i - n / 2) * 7 + Math.sin(frame * 0.05 + i) * 3;
      return <path key={i} d={`M${i * 9},0 q${a * 0.8},${-h * 0.55} ${a * 1.6},${-h}`} stroke={i % 2 ? C.leafLit : C.leaf} strokeWidth={7} strokeLinecap="round" fill="none" />;
    })}
  </g>
);
