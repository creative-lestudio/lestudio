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
  bob: 0, lean: 0, head: 0, nSh: 16, nEl: 34, fSh: 5, fEl: 12, nHip: 2, nKnee: 2, fHip: -3, fKnee: 3,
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
    nSh: p.nSh + Math.sin(t * 2.2 + 1) * 0.8, fSh: p.fSh + Math.sin(t * 2.2 + 2) * 1.6, sway: Math.sin(t * 1.6) * 0.5};
}
/** Ciclo de marcha. phase en radianes (derivada de la distancia recorrida → sin patinar). */
export function walk(phase: number, amp: number, base: Pose): Pose {
  const s = Math.sin(phase), c = Math.cos(phase);
  const nH = 30 * s * amp, fH = -30 * s * amp;
  const nK = 4 + 42 * Math.max(0, c) * amp, fK = 4 + 42 * Math.max(0, -c) * amp;
  return {...base,
    nHip: nH, fHip: fH, nKnee: nK, fKnee: fK,
    nSh: base.nSh + (-nH * 0.22) * amp, fSh: base.fSh + nH * 0.95 * amp,
    fEl: base.fEl + 16 * amp * Math.max(0, -s) + 6 * amp, bob: base.bob - Math.abs(s) * 9 * amp + 4 * amp,
    lean: base.lean + 4 * amp, head: base.head + Math.sin(phase * 2) * 1.2 * amp, sway: Math.sin(phase - 0.6) * amp};
}

/** Poses de actuación para la hoja de personaje y los episodios. */
export const POSES: Record<string, Partial<Pose>> = {
  neutral: {},
  laugh: {head: 8, lean: -6, brow: 4, mouth: 0.9, smile: 1, eye: 0.35, fSh: 36, fEl: 50, bob: 2},
  scared: {head: -4, lean: -10, brow: 9, browTilt: 12, mouth: 0.7, smile: -0.6, eye: 1.3, fSh: 80, fEl: 55, nSh: 40, nEl: 50, nHip: 14, nKnee: 20, fHip: -10, fKnee: 25, lookX: -0.2},
  determined: {head: 3, lean: 10, brow: -3, browTilt: -16, mouth: 0.15, smile: -0.2, eye: 0.85, fSh: 165, fEl: 45, nHip: 24, nKnee: 8, fHip: -26, fKnee: 22, bob: 6, lookX: 0.9},
  wonder: {head: -10, lean: -3, brow: 8, browTilt: -6, mouth: 0.5, smile: 0.9, eye: 1.2, lookY: -1, lookX: 0.6, fSh: 118, fEl: 4},
  sad: {head: 12, lean: 6, brow: 3, browTilt: 14, mouth: 0, smile: -0.8, eye: 0.7, lookY: 0.9, nSh: 8, nEl: 16, fSh: 4, bob: 3},
  cheer: {head: -6, lean: -4, brow: 6, mouth: 0.8, smile: 1, eye: 0.7, nSh: 168, nEl: 10, fSh: 160, fEl: 10, staff: 6},
};
