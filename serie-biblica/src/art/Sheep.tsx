import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";

const O = C.ink;
const wool = (() => { const r = rng(77); return Array.from({length: 22}, (_, i) => { const a = (i / 22) * Math.PI * 2; return {x: Math.cos(a) * (62 + r() * 12), y: Math.sin(a) * (40 + r() * 8), r: 26 + r() * 10}; }); })();

/** Oveja de lana larga. Los pasos se calculan a partir de `phase`; `head` baja la cabeza (pastar/acariciar). */
export const Sheep: React.FC<{x: number; y: number; s?: number; flip?: boolean; phase?: number; amp?: number; head?: number; frame?: number}> = ({x, y, s = 1, flip, phase = 0, amp = 0, head = 0, frame = 0}) => {
  const hop = Math.abs(Math.sin(phase)) * 7 * amp;
  const leg = (off: number, back: boolean) => {
    const a = Math.sin(phase + off) * 22 * amp;
    return <g key={off} transform={`translate(${off * 14 - 10},-6) rotate(${a})`}>
      <path d="M-6,0 L-5,62 L6,62 L7,0 Z" fill={back ? "#8E7A63" : C.sheepFace} stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-7,60 L8,60 L9,70 L-8,70 Z" fill="#4A3A34" stroke={O} strokeWidth={4} strokeLinejoin="round" />
    </g>;
  };
  const blink = (frame % 130) > 125;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} filter="url(#ink)">
      <ellipse cx={0} cy={2} rx={92} ry={11} fill={C.violetDark} opacity={0.35} />
      <g transform={`translate(0,${-hop})`}>
        <g transform="translate(-48,-70)">{[0, 3].map((o) => <g key={o} transform={`translate(${o * 8 - 4},0)`}>{leg(o + 0.0, true)}</g>)}</g>
        <g transform="translate(52,-70)">{[1.6, 4.6].map((o) => <g key={o}>{leg(o, false)}</g>)}</g>
        {/* lana: pasada de tinta + pasada de color */}
        <g transform="translate(0,-102)">
          <circle cx={0} cy={0} r={58} fill={O} stroke={O} strokeWidth={9} />
          {wool.map((w, i) => <circle key={"o" + i} cx={w.x} cy={w.y} r={w.r} fill={O} stroke={O} strokeWidth={9} />)}
          <circle cx={0} cy={0} r={58} fill="url(#g-wool)" />
          {wool.map((w, i) => <circle key={"f" + i} cx={w.x} cy={w.y} r={w.r} fill="url(#g-wool)" />)}
          {wool.filter((_, i) => i % 2 === 0).map((w, i) => <path key={"c" + i} d={`M${w.x - w.r * 0.5},${w.y + w.r * 0.2} q${w.r * 0.4},${w.r * 0.6} ${w.r},0`} stroke={C.woolShade} strokeWidth={4} fill="none" strokeLinecap="round" />)}
          <path d="M-46,-6 q18,-20 38,-8 M10,-24 q22,-12 40,6" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
        {/* cabeza */}
        <g transform={`translate(78,-118) rotate(${head * 38},-14,14)`}>
          <path d="M-16,-10 C-4,-26 26,-22 36,-2 C42,14 40,30 30,40 C16,46 -2,40 -12,24 C-18,12 -20,0 -16,-10 Z" fill={C.sheepFace} stroke={O} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-10,-6 C-16,-18 -32,-12 -36,-2 C-34,8 -22,10 -12,6 Z" fill="#9C8467" stroke={O} strokeWidth={4.5} strokeLinejoin="round" transform={`rotate(${Math.sin(frame * 0.06) * 5},-10,-4)`} />
          <ellipse cx={26} cy={30} rx={11} ry={9} fill="#E7B7A4" stroke={O} strokeWidth={3.5} />
          <circle cx={31} cy={30} r={2.4} fill={O} /><circle cx={22} cy={31} r={2.1} fill={O} />
          {blink ? <path d="M8,4 q6,4 12,0" stroke={O} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : <><ellipse cx={14} cy={4} rx={6.5} ry={6} fill="#FFF3D6" stroke={O} strokeWidth={3} /><ellipse cx={16} cy={5} rx={3.6} ry={4.4} fill={O} /><circle cx={17} cy={3.5} r={1.4} fill="#fff" /></>}
          {/* mechón de lana en la frente */}
          {[[-6, -22, 13], [8, -28, 14], [22, -22, 11]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="url(#g-wool)" stroke={O} strokeWidth={4.5} />)}
        </g>
        <circle cx={-84} cy={-100} r={15} fill="url(#g-wool)" stroke={O} strokeWidth={5} />
      </g>
    </g>
  );
};
