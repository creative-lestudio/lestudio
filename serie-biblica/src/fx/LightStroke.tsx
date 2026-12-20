import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";

type Pt = [number, number];
const ROUTE: Pt[] = [[-160, 1820], [180, 1500], [90, 1120], [520, 900], [430, 520], [880, 360], [1060, 90], [1260, -220]];
/** Catmull-Rom → polilínea densa (determinista, permite conocer la posición exacta de la punta). */
function sample(pts: Pt[], per = 28): Pt[] {
  const out: Pt[] = [];
  const g = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, t2 = t * t, t3 = t2 * t, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
              0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const PATH = sample(ROUTE);
const N = PATH.length - 1;

function ribbon(from: number, to: number, W: number) {
  from = Math.max(0, Math.min(N, from)); to = Math.max(0, Math.min(N, to));
  if (to - from < 3) return "M0,0";
  const a: Pt[] = [], b: Pt[] = [];
  const n = Math.max(2, Math.floor(to - from));
  for (let k = 0; k <= n; k++) {
    const i = Math.max(0, Math.min(N, from + (k / n) * (to - from)));
    const i0 = Math.floor(i), i1 = Math.min(N, i0 + 1), f = i - i0;
    const x = PATH[i0][0] * (1 - f) + PATH[i1][0] * f, y = PATH[i0][1] * (1 - f) + PATH[i1][1] * f;
    const j0 = Math.max(0, i0 - 1), j1 = Math.min(N, i0 + 2);
    let dx = PATH[j1][0] - PATH[j0][0], dy = PATH[j1][1] - PATH[j0][1];
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const u = k / n, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.05)), 0.7) * (0.35 + 0.65 * u);
    a.push([x - dy * w, y + dx * w]); b.push([x + dy * w, y - dx * w]);
  }
  return "M" + a.map((p) => p.join(",")).join(" L") + " L" + b.reverse().map((p) => p.join(",")).join(" L") + " Z";
}
export const strokeHead = (k: number): Pt => { const i = Math.min(N, Math.max(0, k * N)); const i0 = Math.floor(i); return PATH[Math.min(N, i0)]; };

/** Máscara de revelado (data-URL SVG) para CSS mask-image: el trazo "pinta" la escena siguiente. */
export function revealMask(k: number, seed = 1) {
  const head = Math.min(N, k * N * 1.02);
  const d = "M" + PATH.slice(0, Math.max(2, Math.floor(head))).map((p) => p.join(",")).join(" L");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1920' viewBox='0 0 1080 1920'><defs><filter id='f' filterUnits='userSpaceOnUse' x='-400' y='-400' width='1880' height='2720'><feTurbulence type='fractalNoise' baseFrequency='0.012' numOctaves='3' seed='${seed}'/><feDisplacementMap in='SourceGraphic' scale='120'/></filter></defs><g filter='url(#f)'><path d='${d}' fill='none' stroke='white' stroke-width='1050' stroke-linecap='round' stroke-linejoin='round'/></g></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

/** Trazo luminoso característico de la serie: pincelada dorada con estela, brillo y chispas. k: 0→1. */
export const LightStroke: React.FC<{k: number; frame: number}> = ({k, frame}) => {
  if (k <= 0 || k >= 1.35) return null;
  const head = Math.min(N, k * N * 1.02);
  const tail = Math.max(0, (k - 0.42) / 0.58) * N;
  if (head - tail < 3) return null;
  const r = rng(5);
  const hp = strokeHead(Math.min(1, k));
  const fade = Math.min(1, (1.3 - k) / 0.3);
  return (
    <svg width={1080} height={1920} style={{position: "absolute", inset: 0, mixBlendMode: "screen", opacity: fade}}>
      <path d={ribbon(tail, head, 70)} fill={C.strokeGlow} opacity={0.75} filter="url(#glow)" />
      <path d={ribbon(tail, head, 44)} fill={C.stroke} />
      <path d={ribbon(tail, head, 16)} fill="#fff" />
      {/* hebras de pincel */}
      {[-26, 20].map((o, i) => <path key={i} d={ribbon(tail + 4 + i * 6, head - 4, 9)} transform={`translate(${o},${o * -0.5})`} fill={C.stroke} opacity={0.7} />)}
      {Array.from({length: 40}, (_, i) => {
        const at = tail + r() * (head - tail), idx = Math.floor(at), dd = (frame * (0.6 + r()) + r() * 80) % 80;
        const [x, y] = PATH[Math.min(N, idx)];
        const a = r() * 6.28, life = 1 - dd / 80;
        return <circle key={i} cx={x + Math.cos(a) * dd * 1.4} cy={y + Math.sin(a) * dd * 1.4 - dd * 0.6} r={2 + r() * 5 * life} fill="#fff6c8" opacity={life * 0.9} />;
      })}
      <circle cx={hp[0]} cy={hp[1]} r={46 + Math.sin(frame * 0.5) * 6} fill="#fff" opacity={0.9} filter="url(#glow)" />
    </svg>
  );
};
