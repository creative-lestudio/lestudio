import React from "react";
import {C} from "../style/tokens";
import {P, limbB} from "../style/geom";

const O = C.ink;
const Leg: React.FC<{x: number; top: number; len: number; ang: number; col: string; w?: number}> = ({x, top, len, ang, col, w = 11}) => {
  const a: P = {x, y: top}, b: P = {x: x + Math.sin(ang * Math.PI / 180) * len, y: top + Math.cos(ang * Math.PI / 180) * len};
  const d = limbB(a, b, w, w * 0.62, 1.1, 0.3);
  return <g><path d={d} fill={O} stroke={O} strokeWidth={7} strokeLinejoin="round" /><path d={d} fill={col} />
    <ellipse cx={b.x + 3} cy={b.y + 3} rx={w * 0.8} ry={6} fill="#3A2A22" stroke={O} strokeWidth={3} /></g>;
};

export type Kind = "deer" | "lion" | "giraffe";
const SPEC = {
  deer: {body: "#C98A52", belly: "#F3DDBB", leg: 100, neck: 70, rx: 66, ry: 34, head: "#D7995F"},
  lion: {body: "#E0A74E", belly: "#F6DDA0", leg: 80, neck: 40, rx: 76, ry: 40, head: "#E7B65F"},
  giraffe: {body: "#EBB94A", belly: "#F8E3A0", leg: 150, neck: 190, rx: 70, ry: 40, head: "#EBB94A"},
};
/** Cuadrúpedo ilustrado, mira a la derecha, pies en y=0. phase/amp = marcha. */
export const Animal: React.FC<{kind: Kind; x: number; y: number; s?: number; flip?: boolean; phase?: number; amp?: number; f?: number}> = ({kind, x, y, s = 1, flip, phase = 0, amp = 0, f = 0}) => {
  const k = SPEC[kind];
  const by = -(k.leg + k.ry - 6), bob = Math.abs(Math.sin(phase)) * 5 * amp;
  const sw = (o: number) => Math.sin(phase + o) * 24 * amp;
  const hx = 40 + k.rx * 0.5 + (kind === "giraffe" ? 40 : 18), hy = by - k.neck - (kind === "lion" ? 6 : 20);
  const neck = limbB({x: k.rx * 0.55, y: by - 4}, {x: hx - 6, y: hy + 6}, kind === "giraffe" ? 24 : 26, kind === "giraffe" ? 15 : 17, 1.05, 0.5);
  const blink = f % 140 > 134;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} filter="url(#ink)">
      <ellipse cx={10} cy={4} rx={k.rx * 1.3} ry={13} fill={C.violetDark} opacity={0.35} />
      <g transform={`translate(0,${-bob})`}>
        <Leg x={-k.rx * 0.6} top={by + 14} len={k.leg} ang={sw(0)} col={k.body} />
        <Leg x={k.rx * 0.55} top={by + 14} len={k.leg} ang={sw(Math.PI)} col={k.body} />
        {/* cola */}
        {kind === "lion"
          ? <g><path d={`M${-k.rx + 6},${by - 8} q-40,10 -36,${50 + Math.sin(f * 0.1) * 6}`} stroke={O} strokeWidth={11} fill="none" strokeLinecap="round" /><path d={`M${-k.rx + 6},${by - 8} q-40,10 -36,${50 + Math.sin(f * 0.1) * 6}`} stroke={k.body} strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={-k.rx - 32} cy={by + 46 + Math.sin(f * 0.1) * 6} r={11} fill="#8A4A1E" stroke={O} strokeWidth={4} /></g>
          : <path d={`M${-k.rx + 4},${by - 6} q-22,8 -16,${26 + Math.sin(f * 0.12) * 4} q14,-2 18,-20 Z`} fill={kind === "deer" ? "#fff" : k.body} stroke={O} strokeWidth={4.5} strokeLinejoin="round" />}
        <ellipse cx={0} cy={by} rx={k.rx} ry={k.ry} fill={k.body} stroke={O} strokeWidth={6} />
        <path d={`M${-k.rx * 0.8},${by + k.ry * 0.45} Q0,${by + k.ry * 1.05} ${k.rx * 0.8},${by + k.ry * 0.45}`} fill="none" stroke={k.belly} strokeWidth={14} strokeLinecap="round" opacity={0.9} />
        <path d={`M${-k.rx * 0.6},${by - k.ry * 0.7} q${k.rx * 0.6},-12 ${k.rx * 1.2},0`} stroke="#fff" strokeWidth={6} opacity={0.35} fill="none" strokeLinecap="round" />
        {kind === "deer" && [[-30, -14], [-8, 6], [18, -12], [36, 8], [-44, 8]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={by + dy} r={5} fill="#fff" opacity={0.85} />)}
        {kind === "giraffe" && [[-34, -12, 14], [-6, 8, 12], [22, -10, 15], [42, 10, 10], [-52, 10, 10]].map(([dx, dy, r], i) => <path key={i} d={`M${dx - r},${by + dy} q${r},-${r * 1.3} ${r * 2},0 q-${r * 0.3},${r * 1.2} -${r * 2},0 Z`} fill="#A9622B" stroke="#6B3A1C" strokeWidth={2.5} />)}
        <Leg x={-k.rx * 0.3} top={by + 14} len={k.leg} ang={sw(Math.PI * 0.5)} col={k.belly} />
        <Leg x={k.rx * 0.8} top={by + 14} len={k.leg} ang={sw(Math.PI * 1.5)} col={k.belly} />
        <path d={neck} fill={O} stroke={O} strokeWidth={7} strokeLinejoin="round" /><path d={neck} fill={k.body} />
        {kind === "giraffe" && [[0.2, 0], [0.45, 1], [0.7, 0]].map(([t, j], i) => <ellipse key={i} cx={k.rx * 0.55 + (hx - 6 - k.rx * 0.55) * (t as number)} cy={by - 4 + (hy + 6 - by + 4) * (t as number)} rx={9} ry={12} fill="#A9622B" opacity={0.9} />)}
        {kind === "lion" && <g>{Array.from({length: 14}, (_, i) => { const a = (i / 14) * 6.283; return <circle key={i} cx={hx + Math.cos(a) * 34} cy={hy + Math.sin(a) * 32} r={17} fill="#8A4A1E" stroke={O} strokeWidth={4.5} />; })}<circle cx={hx} cy={hy} r={32} fill="#A25B26" /></g>}
        {/* cabeza */}
        <g transform={`translate(${hx},${hy}) rotate(${kind === "giraffe" ? 14 : 6})`}>
          {kind === "deer" && <g stroke={O} fill="none" strokeWidth={9} strokeLinecap="round"><path d="M-6,-16 q-14,-40 -2,-66 M-8,-46 q-18,-10 -24,-26 M-4,-60 q10,-14 8,-28" /><path d="M-6,-16 q-14,-40 -2,-66 M-8,-46 q-18,-10 -24,-26 M-4,-60 q10,-14 8,-28" stroke="#8A5A32" strokeWidth={4.5} /></g>}
          <ellipse cx={kind === "lion" ? 6 : 10} cy={0} rx={kind === "lion" ? 28 : 30} ry={kind === "giraffe" ? 17 : 20} fill={k.head} stroke={O} strokeWidth={5.5} />
          <ellipse cx={kind === "lion" ? 22 : 34} cy={8} rx={kind === "lion" ? 17 : 19} ry={13} fill={k.belly} stroke={O} strokeWidth={4.5} />
          <ellipse cx={kind === "lion" ? 33 : 48} cy={2} rx={6} ry={5} fill="#3A2A22" />
          {kind === "giraffe" && <g><path d="M-8,-18 l-6,-26 M10,-20 l6,-24" stroke={O} strokeWidth={6} strokeLinecap="round" /><circle cx={-14} cy={-46} r={7} fill="#6B3A1C" stroke={O} strokeWidth={3} /><circle cx={16} cy={-46} r={7} fill="#6B3A1C" stroke={O} strokeWidth={3} /></g>}
          <path d="M-14,-12 q-18,-14 -22,2 q8,10 20,6 Z" fill={k.head} stroke={O} strokeWidth={4.5} strokeLinejoin="round" transform={`rotate(${Math.sin(f * 0.07) * 6})`} />
          {blink ? <path d="M6,-6 q6,4 12,0" stroke={O} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : <><ellipse cx={14} cy={-6} rx={6} ry={6.4} fill="#FFF3D6" stroke={O} strokeWidth={3} /><circle cx={16} cy={-5} r={3.7} fill={O} /><circle cx={17.4} cy={-6.6} r={1.4} fill="#fff" /></>}
        </g>
      </g>
    </g>
  );
};

const FCOL = {orange: ["#FFB347", "#E8742B"], blue: ["#7FD8F6", "#2E86D6"], silver: ["#E8EEF4", "#8FA3B8"]} as const;
/** Pez que salta: tt 0..1 recorre un arco; rota según la tangente. */
export const Fish: React.FC<{x: number; y: number; tt: number; dx?: number; h?: number; s?: number; col?: keyof typeof FCOL}> = ({x, y, tt, dx = 260, h = 300, s = 1, col = "orange"}) => {
  if (tt <= 0 || tt >= 1) return null;
  const px = x + dx * tt, py = y - h * 4 * tt * (1 - tt);
  const ang = Math.atan2(-h * 4 * (1 - 2 * tt), dx) * 180 / Math.PI;
  const [a, b] = FCOL[col];
  const wag = Math.sin(tt * 40) * 10;
  return (
    <g transform={`translate(${px},${py}) rotate(${ang}) scale(${s})`} filter="url(#ink)">
      <path d={`M-52,0 L-84,${-24 + wag} L-76,0 L-84,${24 + wag} Z`} fill={b} stroke={O} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-40,-4 C-30,-40 30,-40 56,-4 C30,34 -30,34 -40,-4 Z" fill={a} stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-10,-30 q14,-26 32,-4 Z" fill={b} stroke={O} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-20,8 C0,26 30,22 50,2 C34,32 -10,36 -30,12 Z" fill="#fff" opacity={0.55} />
      <path d="M-4,-22 q-8,22 0,44 M14,-22 q-8,22 0,44" stroke={b} strokeWidth={4} fill="none" opacity={0.7} />
      <circle cx={34} cy={-6} r={6.5} fill="#fff" stroke={O} strokeWidth={3} /><circle cx={36} cy={-6} r={3.2} fill={O} />
    </g>
  );
};
export const Splash: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k <= 0 || k >= 1 ? null : (
  <g opacity={1 - k}>
    <ellipse cx={x} cy={y} rx={20 + 120 * k} ry={(20 + 120 * k) * 0.22} fill="none" stroke={C.foam} strokeWidth={6 * (1 - k) + 1} />
    {Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI + 0.1; return <circle key={i} cx={x + Math.cos(a) * 90 * k * (1 + (i % 3) * 0.3)} cy={y - Math.sin(a) * 140 * k * (1 - k * 0.6)} r={7 * (1 - k) + 2} fill={C.foam} />; })}
  </g>
);
