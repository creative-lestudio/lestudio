import {lerp, noise} from "../style/rng";
/** Ángulos en grados; 0 = colgando hacia abajo, + = hacia delante. */
export type Pose = {
  bob: number; lean: number; head: number;
  nSh: number; nEl: number; fSh: number; fEl: number; // brazo cercano / lejano
  nHip: number; nKnee: number; fHip: number; fKnee: number;
  brow: number; browTilt: number; mouth: number; smile: number; eye: number; lookX: number; lookY: number;
  staff: number; sway: number;
};
export const REST: Pose = {
  bob: 0, lean: 0, head: 0, nSh: 6, nEl: 14, fSh: 22, fEl: 38, nHip: 2, nKnee: 2, fHip: -3, fKnee: 3,
  brow: 0, browTilt: 0, mouth: 0, smile: 0.5, eye: 1, lookX: 0.3, lookY: 0, staff: 0, sway: 0,
};
export function mix(a: Pose, b: Partial<Pose>, k: number): Pose {
  const o: any = {...a};
  for (const key of Object.keys(b) as (keyof Pose)[]) o[key] = lerp(a[key], b[key] as number, k);
  return o;
}
/** Respiración y micro-movimiento de reposo. */
export function idle(t: number, base: Partial<Pose> = {}): Pose {
  const p = {...REST, ...base};
  return {...p, bob: p.bob + Math.sin(t * 2.2) * 1.6, lean: p.lean + Math.sin(t * 1.1) * 0.8, head: p.head + noise(t, 1) * 1.6,
    nSh: p.nSh + Math.sin(t * 2.2 + 1) * 1.2, fSh: p.fSh + Math.sin(t * 2.2 + 2) * 1.2, sway: Math.sin(t * 1.6) * 0.5};
}
/** Ciclo de marcha. phase en radianes (derivada de la distancia recorrida → sin patinar). */
export function walk(phase: number, amp: number, base: Pose): Pose {
  const s = Math.sin(phase), c = Math.cos(phase);
  const nH = 30 * s * amp, fH = -30 * s * amp;
  const nK = 4 + 42 * Math.max(0, c) * amp, fK = 4 + 42 * Math.max(0, -c) * amp;
  return {...base,
    nHip: nH, fHip: fH, nKnee: nK, fKnee: fK,
    nSh: base.nSh + (-nH * 0.9) * amp, fSh: base.fSh + (-fH * 0.45) * amp,
    nEl: base.nEl + 14 * amp, bob: base.bob - Math.abs(s) * 9 * amp + 4 * amp,
    lean: base.lean + 4 * amp, head: base.head + Math.sin(phase * 2) * 1.2 * amp, sway: Math.sin(phase - 0.6) * amp};
}
