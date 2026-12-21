import {rng} from "./rng";
export type P = {x: number; y: number};
export const dir = (deg: number): P => ({x: Math.sin((deg * Math.PI) / 180), y: Math.cos((deg * Math.PI) / 180)});
export const add = (p: P, d: P, l: number): P => ({x: p.x + d.x * l, y: p.y + d.y * l});
const f = (n: number) => n.toFixed(1);
/** Cápsula cónica (miembros con grosor variable). */
export function limb(a: P, b: P, r0: number, r1: number) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  const d = {x: dx / l, y: dy / l}, n = {x: -d.y, y: d.x};
  return `M${f(a.x + n.x * r0)},${f(a.y + n.y * r0)} L${f(b.x + n.x * r1)},${f(b.y + n.y * r1)} A${r1},${r1} 0 0 0 ${f(b.x - n.x * r1)},${f(b.y - n.y * r1)} L${f(a.x - n.x * r0)},${f(a.y - n.y * r0)} A${r0},${r0} 0 0 0 ${f(a.x + n.x * r0)},${f(a.y + n.y * r0)} Z`;
}
/** Polígono con rugosidad orgánica (subdivide aristas y las desplaza con ruido sembrado). */
export function rough(pts: [number, number][], seed: number, amt = 10, levels = 2, closed = true) {
  const r = rng(seed);
  let p = pts.slice();
  for (let l = 0; l < levels; l++) {
    const out: [number, number][] = [];
    const n = closed ? p.length : p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      out.push(a);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = (amt / (l + 1)) * Math.min(1, len / 80);
      out.push([mx + (r() - 0.5) * 2 * k, my + (r() - 0.5) * 2 * k]);
    }
    if (!closed) out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}
export const poly = (p: [number, number][], close = true) => "M" + p.map((q) => `${f(q[0])},${f(q[1])}`).join(" L") + (close ? " Z" : "");
/** Curva suave (cuadráticas entre puntos medios). */
export function smooth(p: [number, number][], closed = true) {
  const m = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    let s = m(p[p.length - 1], p[0]);
    let d = `M${f(s[0])},${f(s[1])}`;
    for (let i = 0; i < p.length; i++) { const e = m(p[i], p[(i + 1) % p.length]); d += ` Q${f(p[i][0])},${f(p[i][1])} ${f(e[0])},${f(e[1])}`; }
    return d + " Z";
  }
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) { const e = m(p[i], p[i + 1]); d += ` Q${f(p[i][0])},${f(p[i][1])} ${f(e[0])},${f(e[1])}`; }
  const L = p[p.length - 1];
  return d + ` L${f(L[0])},${f(L[1])}`;
}

/** Miembro con músculo: bordes curvos que pasan por un radio intermedio (bulge) → pantorrilla/antebrazo con forma. */
export function limbB(a: P, b: P, r0: number, r1: number, bulge = 1.15, at = 0.38) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  const d = {x: dx / l, y: dy / l}, n = {x: -d.y, y: d.x};
  const m = {x: a.x + dx * at, y: a.y + dy * at};
  const rm = (r0 + (r1 - r0) * at) * bulge;
  const side = (sg: number) => {
    const A = {x: a.x + n.x * r0 * sg, y: a.y + n.y * r0 * sg}, B = {x: b.x + n.x * r1 * sg, y: b.y + n.y * r1 * sg}, M = {x: m.x + n.x * rm * sg, y: m.y + n.y * rm * sg};
    const t = at, c = {x: (M.x - (1 - t) * (1 - t) * A.x - t * t * B.x) / (2 * t * (1 - t)), y: (M.y - (1 - t) * (1 - t) * A.y - t * t * B.y) / (2 * t * (1 - t))};
    return {A, B, c};
  };
  const L = side(1), R = side(-1);
  return `M${f(L.A.x)},${f(L.A.y)} Q${f(L.c.x)},${f(L.c.y)} ${f(L.B.x)},${f(L.B.y)} A${r1},${r1} 0 0 0 ${f(R.B.x)},${f(R.B.y)} Q${f(R.c.x)},${f(R.c.y)} ${f(R.A.x)},${f(R.A.y)} A${r0},${r0} 0 0 0 ${f(L.A.x)},${f(L.A.y)} Z`;
}
