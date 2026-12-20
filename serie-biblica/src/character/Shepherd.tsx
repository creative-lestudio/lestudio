import React from "react";
import {C} from "../style/tokens";
import {P, add, dir, limb} from "../style/geom";
import {Pose} from "./pose";

export type Part = "legFar" | "torso" | "armFar" | "staff" | "legNear" | "head" | "armNear" | "shadow";
export const PARTS: Part[] = ["shadow", "legFar", "torso", "armFar", "staff", "legNear", "head", "armNear"];

const O = C.ink, SW = 5;
const U = {arm: 88, fore: 82, thigh: 122, shin: 124};

/** Miembro con contorno: pasada de tinta + pasada de color. */
const Limb: React.FC<{a: P; b: P; r0: number; r1: number; fill: string; ink?: string}> = ({a, b, r0, r1, fill, ink = O}) => {
  const d = limb(a, b, r0 * 1.18, r1 * 1.18);
  return <g><path d={d} fill={ink} stroke={ink} strokeWidth={SW * 1.6} strokeLinejoin="round" /><path d={d} fill={fill} /></g>;
};

const Sandal: React.FC<{p: P; rot: number}> = ({p, rot}) => (
  <g transform={`translate(${p.x},${p.y}) rotate(${rot})`}>
    <path d="M-12,-8 C-4,-16 14,-14 22,-6 C34,-4 40,2 38,10 L-12,12 Z" fill="url(#g-skin)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-14,10 L40,8 C42,18 36,22 24,22 L-10,22 C-16,20 -16,14 -14,10 Z" fill={C.sandal} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M2,-12 L6,10 M16,-8 L18,9" stroke={C.sandalDark} strokeWidth={4} strokeLinecap="round" />
    <path d="M-12,-9 C-12,-2 -12,4 -12,8" stroke={C.band} strokeWidth={9} strokeLinecap="round" />
  </g>
);

const Hand: React.FC<{p: P; rot?: number; open?: number}> = ({p, rot = 0, open = 0}) => (
  <g transform={`translate(${p.x},${p.y}) rotate(${rot})`}>
    <ellipse cx={0} cy={9} rx={11} ry={13 + open * 3} fill="url(#g-skin)" stroke={O} strokeWidth={SW - 1} />
    <path d={`M7,5 C${15 + open * 4},${8} ${15 + open * 5},${18} 8,${19}`} fill={C.skin} stroke={O} strokeWidth={SW - 2} strokeLinecap="round" />
  </g>
);

export const Shepherd: React.FC<{
  pose: Pose; x?: number; y?: number; scale?: number; flip?: boolean; frame?: number; only?: Part[];
}> = ({pose: p, x = 0, y = 0, scale = 1, flip = false, frame = 0, only}) => {
  const show = (k: Part) => !only || only.includes(k);
  const hip: P = {x: 0, y: -246 + p.bob};
  // piernas (en espacio de cadera, sin inclinar con el torso)
  const leg = (hipA: number, kneeA: number) => {
    const k = add({x: 0, y: 0}, dir(hipA), U.thigh);
    const sa = hipA - kneeA;
    const f = add(k, dir(sa), U.shin);
    return {k, f, sa};
  };
  const nl = leg(p.nHip, p.nKnee), fl = leg(p.fHip, p.fKnee);
  // torso (espacio inclinado)
  const nS: P = {x: 7, y: -167}, fS: P = {x: -9, y: -172};
  const arm = (s: P, a: number, el: number, r = 1) => {
    const e = add(s, dir(a), U.arm);
    const h = add(e, dir(a + el), U.fore);
    return {e, h, ha: a + el};
  };
  const na = arm(nS, p.nSh, p.nEl), fa = arm(fS, p.fSh, p.fEl);
  const sway = p.sway;
  const boil = Math.floor(frame / 3);
  const hemW = (i: number) => Math.sin(frame * 0.12 + i * 1.7) * 2.2;
  const hL = -44 + sway * -5 - (nl.f.x + fl.f.x) * 0.05, hR = 46 + sway * 6 + (nl.f.x + fl.f.x) * 0.05;
  const tunic = `M-27,-165 Q-10,-183 2,-179 Q14,-183 30,-163 L28,-68 Q36,20 ${hR},${112 + hemW(1)} Q${hR / 2},${126 + hemW(2)} ${2},${118 + hemW(3)} Q${hL / 2},${128 + hemW(4)} ${hL},${114 + hemW(5)} Q-36,20 -26,-68 Z`;
  const hand = p.staff;
  const sx = fa.h.x, sy = fa.h.y;
  const eyeY = 0;
  const blink = (() => { const t = frame % 96; return t > 90 ? Math.abs(t - 93) / 3 : 1; })();
  const eyeO = Math.max(0.08, p.eye * blink);
  const ix = p.lookX * 3.2, iy = p.lookY * 2.6;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`} filter="url(#ink)">
      {show("shadow") && <ellipse cx={8} cy={4} rx={120} ry={16} fill={C.violetDark} opacity={0.35} />}
      <g transform={`translate(${hip.x},${hip.y})`}>
        {show("legFar") && <g>
          <Limb a={{x: -4, y: 0}} b={fl.k} r0={21} r1={15} fill={C.skinShade} />
          <Limb a={fl.k} b={fl.f} r0={16} r1={11} fill={C.skinShade} />
          <Limb a={add(fl.f, dir(fl.sa), -26)} b={add(fl.f, dir(fl.sa), -4)} r0={12} r1={12} fill={C.band} />
          <Sandal p={{x: fl.f.x, y: fl.f.y - 6}} rot={fl.sa * 0.4} />
        </g>}
        <g transform={`rotate(${p.lean})`}>
          {show("torso") && <g transform="scale(1.22,1)">
            <Limb a={{x: 3, y: -174}} b={{x: 6, y: -196}} r0={12} r1={11} fill={C.skinShade} />
            <path d={tunic} fill="url(#g-tunic)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M30,-163 L28,-68 Q36,20 ${hR},${112 + hemW(1)} Q${hR - 14},70 ${hR - 22},${30} Q10,-40 -2,-170 Z`} fill={C.tunicShade} opacity={0.35} />
            <path d="M-10,-178 L3,-150 L15,-178 Z" fill={C.skinShade} stroke={O} strokeWidth={SW - 1.5} strokeLinejoin="round" />
            <path d="M-12,-50 Q-16,10 -22,70 M6,-52 Q4,20 10,76 M-2,-120 Q-8,-90 -12,-70" stroke={C.tunicTrim} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.8} />
            <path d="M-27,-150 Q2,-136 30,-150" stroke={C.tunicTrim} strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* faja y cola */}
            <path d="M-27,-84 Q2,-70 30,-86 L29,-60 Q2,-46 -26,-62 Z" fill="url(#g-sash)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M16,-66 Q${28 + sway * 8},-30 ${22 + sway * 14},12 L${40 + sway * 14},4 Q${40 + sway * 8},-40 28,-70 Z`} fill={C.sash} stroke={O} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M${hL},${114 + hemW(5)} l-8,12 M${hL + 18},${90 + hemW(4)} l-4,14 M${hR},${112 + hemW(1)} l8,12 M${hR - 20},${90 + hemW(2)} l5,13`} stroke={C.fringe} strokeWidth={5} strokeLinecap="round" />
          </g>}
          {show("armFar") && <g>
            <Limb a={fS} b={fa.e} r0={15} r1={12} fill={C.skinShade} />
            <Limb a={fa.e} b={fa.h} r0={11.5} r1={9.5} fill={C.skinShade} />
            <Limb a={add(fa.e, dir(fa.ha), U.fore - 22)} b={add(fa.e, dir(fa.ha), U.fore - 6)} r0={11} r1={11} fill={C.band} />
            <Hand p={fa.h} rot={-fa.ha} />
            <Limb a={fS} b={add(fS, dir(p.fSh), 30)} r0={19} r1={16} fill={C.tunicShade} />
          </g>}
          {show("staff") && <g transform={`rotate(${p.staff},${sx},${sy})`}>
            <Limb a={{x: sx + 4, y: sy + 150}} b={{x: sx - 2, y: sy - 215}} r0={6.5} r1={5} fill="#7A5638" />
            <path d={`M${sx - 2},${sy - 215} C${sx - 26},${sy - 240} ${sx - 16},${sy - 270} ${sx + 4},${sy - 268} C${sx + 24},${sy - 262} ${sx + 18},${sy - 236} ${sx + 2},${sy - 232}`} fill="none" stroke="#7A5638" strokeWidth={6} strokeLinecap="round" />
            {[[-8, -110, -40], [6, -150, 35], [-6, -190, -30], [4, -60, 40]].map(([dx, dy, r], i) => (
              <path key={i} d="M0,0 C10,-14 26,-12 32,0 C20,8 8,6 0,0 Z" transform={`translate(${sx + dx},${sy + dy}) rotate(${r + Math.sin(frame * 0.09 + i) * 5})`} fill="url(#g-leaf)" stroke={O} strokeWidth={3.5} strokeLinejoin="round" />
            ))}
            <Hand p={{x: sx, y: sy}} rot={-(fa.ha)} />
          </g>}
        </g>
      </g>
      <g transform={`translate(${hip.x},${hip.y})`}>
        {show("legNear") && <g>
          <Limb a={{x: 6, y: 0}} b={nl.k} r0={22} r1={16} fill="url(#g-skin)" />
          <Limb a={nl.k} b={nl.f} r0={17} r1={11.5} fill="url(#g-skin)" />
          <Limb a={add(nl.f, dir(nl.sa), -26)} b={add(nl.f, dir(nl.sa), -4)} r0={12.5} r1={12.5} fill={C.band} />
          <Sandal p={{x: nl.f.x, y: nl.f.y - 6}} rot={nl.sa * 0.4} />
        </g>}
        <g transform={`rotate(${p.lean})`}>
          {show("head") && <Head p={p} frame={frame} eyeO={eyeO} ix={ix} iy={iy} boil={boil} eyeY={eyeY} />}
          {show("armNear") && <g>
            <Limb a={nS} b={na.e} r0={16} r1={12.5} fill="url(#g-skin)" />
            <Limb a={na.e} b={na.h} r0={12} r1={9.8} fill="url(#g-skin)" />
            <Limb a={add(na.e, dir(na.ha), U.fore - 24)} b={add(na.e, dir(na.ha), U.fore - 6)} r0={11.5} r1={11.5} fill={C.band} />
            <Hand p={na.h} rot={-na.ha} open={Math.max(0, (p.nSh - 60) / 60)} />
            <Limb a={nS} b={add(nS, dir(p.nSh), 34)} r0={20} r1={17} fill="url(#g-tunic)" />
          </g>}
        </g>
      </g>
    </g>
  );
};

const Head: React.FC<{p: Pose; frame: number; eyeO: number; ix: number; iy: number; boil: number; eyeY: number}> = ({p, frame, eyeO, ix, iy}) => {
  const sw = Math.sin(frame * 0.07) * 1.5;
  const mo = p.mouth, sm = p.smile;
  const browN = `M-4,-16 Q8,${-22 - p.brow} 22,-17`;
  const browF = `M26,-17 Q35,${-22 - p.brow} 44,-15`;
  const mouthW = 15 + sm * 5;
  return (
    <g transform={`translate(8,-236) rotate(${p.head},-4,48) scale(1.2)`}>
      {/* pelo trasero */}
      <path d={`M-40,-8 C-50,-40 -34,-66 -6,-66 C16,-74 52,-64 50,-30 C58,-6 50,16 34,30 C26,16 22,4 18,0 C0,12 -22,18 -36,10 C-44,4 -42,-2 -40,-8 Z`} fill={C.hair} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      {/* orejas y cabeza */}
      <ellipse cx={-26} cy={4} rx={8} ry={12} fill={C.skinShade} stroke={O} strokeWidth={SW - 1.5} />
      <path d="M-34,-6 C-34,-38 36,-40 42,-8 C46,10 36,34 18,44 C8,48 -8,46 -20,36 C-32,26 -34,10 -34,-6 Z" fill="url(#g-skin)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-34,-6 C-34,16 -26,34 -10,42 C-22,30 -22,8 -18,-12 Z" fill={C.skinShade} opacity={0.4} />
      {/* ojos */}
      {[{x: 8, w: 15, h: 13}, {x: 31, w: 11, h: 12}].map((e, i) => (
        <g key={i} transform={`translate(${e.x},0)`}>
          <ellipse cx={0} cy={0} rx={e.w / 2 + 1} ry={(e.h / 2) * eyeO + 0.5} fill={C.eyeWhite} stroke={O} strokeWidth={2.5} />
          <clipPath id={`eye${i}`}><ellipse cx={0} cy={0} rx={e.w / 2 + 1} ry={(e.h / 2) * eyeO + 0.5} /></clipPath>
          <g clipPath={`url(#eye${i})`}>
            <circle cx={ix + (i ? 1 : 0)} cy={iy} r={i ? 5 : 6.2} fill={C.iris} />
            <circle cx={ix + (i ? 1 : 0)} cy={iy} r={i ? 2.6 : 3.2} fill={O} />
            <circle cx={ix - 1.6} cy={iy - 2.2} r={1.7} fill="#fff" />
          </g>
          <path d={`M${-e.w / 2 - 1},${-1 * eyeO} Q0,${-e.h * 0.75 * eyeO - 2} ${e.w / 2 + 2},${-1}`} fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <path d={browN} stroke={C.hair} strokeWidth={5.5} strokeLinecap="round" fill="none" transform={`rotate(${-p.browTilt},8,-18)`} />
      <path d={browF} stroke={C.hair} strokeWidth={5} strokeLinecap="round" fill="none" transform={`rotate(${-p.browTilt * 0.8},36,-18)`} />
      {/* nariz */}
      <path d="M26,0 Q34,12 38,16 Q33,21 27,18" fill="none" stroke={C.skinShade} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* boca */}
      {mo > 0.08 ? (
        <g>
          <path d={`M${20 - mouthW / 2 + 4},26 Q${20 + 4},${26 + 4 * sm} ${20 + mouthW / 2 + 4},24 Q${20 + mouthW / 2 + 2},${24 + 8 + mo * 16} ${22},${28 + 8 + mo * 18} Q${20 - mouthW / 2 + 2},${26 + 8 + mo * 12} ${20 - mouthW / 2 + 4},26 Z`} fill="#5A1F2A" stroke={O} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M${20 - mouthW / 2 + 6},27.5 Q${24},${28 + 3 * sm} ${20 + mouthW / 2 + 2},26 L${20 + mouthW / 2 + 1},${31} Q24,${33} ${20 - mouthW / 2 + 6},31 Z`} fill="#FFF6E8" />
          <ellipse cx={24} cy={26 + 12 + mo * 12} rx={7} ry={3 + mo * 3} fill="#D9566A" />
        </g>
      ) : (
        <path d={`M${20 - 8},${27 - sm * 1} Q${22},${27 + 9 * sm} ${20 + 13},${24 - sm * 4}`} fill="none" stroke={O} strokeWidth={3.8} strokeLinecap="round" />
      )}
      {sm > 0.3 && <path d="M38,23 Q41,25 40,29" stroke={C.skinShade} strokeWidth={2.5} fill="none" strokeLinecap="round" />}
      {/* flequillo rizado y rizos */}
      <g transform={`rotate(${sw},0,-40)`}>
        <path d="M-38,-10 C-46,-44 -22,-62 4,-58 C26,-60 46,-46 42,-20 C36,-30 26,-32 22,-40 C14,-26 -6,-30 -12,-40 C-18,-26 -30,-24 -38,-10 Z" fill={C.hair} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-30,-46 C-20,-58 -6,-58 4,-52 M10,-56 C24,-56 36,-48 38,-38" stroke={C.hairHi} strokeWidth={4} strokeLinecap="round" fill="none" />
        {[[-34, -46, -60], [-16, -56, -25], [8, -58, 10], [30, -50, 40], [46, -28, 80]].map(([x, y, r], i) => (
          <path key={i} d="M0,0 C-10,-10 -4,-24 8,-20 C16,-16 12,-6 4,-8" transform={`translate(${x},${y}) rotate(${r + Math.sin(frame * 0.08 + i * 1.3) * 6}) scale(0.62)`} fill={C.hair} stroke={O} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
    </g>
  );
};
