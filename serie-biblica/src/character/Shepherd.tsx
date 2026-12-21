import React from "react";
import {C} from "../style/tokens";
import {P, add, dir, limbB} from "../style/geom";
import {Pose} from "./pose";

export type Part = "legFar" | "legNear" | "armFar" | "torso" | "head" | "staff" | "armNear" | "shadow";
export type Outfit = "pastor" | "adam" | "eve";
const OUT = {
  pastor: {tunic: "url(#g-tunic)", shade: "#A9B19D", sash: "url(#g-sash)", tail: "#617D66", hy: 104, long: false},
  adam: {tunic: "url(#g-cloth-a)", shade: "#6B5A33", sash: "url(#g-sash)", tail: "#617D66", hy: 96, long: false},
  eve: {tunic: "url(#g-cloth-b)", shade: "#B07A55", sash: "url(#g-sash)", tail: "#8A5A7A", hy: 176, long: true},
} as const;
export const PARTS: Part[] = ["shadow", "legFar", "legNear", "armFar", "torso", "head", "staff", "armNear"];

const O = C.ink, SW = 5;
const U = {arm: 88, fore: 82, thigh: 122, shin: 124};

/** Miembro con músculo, contorno de tinta y sombra pintada en el lado opuesto a la luz. */
const Limb: React.FC<{a: P; b: P; r0: number; r1: number; fill: string; shade?: string; bulge?: number; at?: number}> = ({a, b, r0, r1, fill, shade, bulge = 1.12, at = 0.4}) => {
  const d = limbB(a, b, r0, r1, bulge, at);
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, n = {x: -dy / l, y: dx / l};
  // sombra: copia desplazada hacia el lado de sombra, recortada por el miembro
  const id = `lm${Math.round(a.x * 7 + a.y * 13 + b.x * 3 + b.y * 5 + r0)}`;
  return (
    <g>
      <path d={d} fill={O} stroke={O} strokeWidth={SW * 1.5} strokeLinejoin="round" />
      <path d={d} fill={fill} />
      {shade && <>
        <clipPath id={id}><path d={d} /></clipPath>
        <g clipPath={`url(#${id})`}><path d={d} transform={`translate(${n.x * -r0 * 0.75},${n.y * -r0 * 0.75})`} fill="none" /><path d={limbB({x: a.x - n.x * r0 * 1.0, y: a.y - n.y * r0 * 1.0}, {x: b.x - n.x * r1 * 1.0, y: b.y - n.y * r1 * 1.0}, r0 * 0.7, r1 * 0.7)} fill={shade} opacity={0.55} /></g>
      </>}
    </g>
  );
};

const Sandal: React.FC<{p: P; rot: number}> = ({p, rot}) => (
  <g transform={`translate(${p.x},${p.y}) rotate(${rot})`}>
    <path d="M-12,-8 C-4,-16 14,-14 22,-6 C34,-4 40,2 38,10 L-12,12 Z" fill="url(#g-skin)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-14,10 L40,8 C42,18 36,22 24,22 L-10,22 C-16,20 -16,14 -14,10 Z" fill={C.sandal} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M2,-12 L6,10 M16,-8 L18,9" stroke={C.sandalDark} strokeWidth={4} strokeLinecap="round" />
    <path d="M-12,-9 C-12,-2 -12,4 -12,8" stroke={C.band} strokeWidth={9} strokeLinecap="round" />
    <path d="M30,-2 q6,2 7,8" stroke={C.skinShade} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </g>
);

/** Mano con pulgar y dedos (agarre o abierta). */
const Hand: React.FC<{p: P; rot?: number; open?: number; fist?: boolean}> = ({p, rot = 0, open = 0, fist}) => (
  <g transform={`translate(${p.x},${p.y}) rotate(${rot})`}>
    <path d={`M-9,-2 C-12,8 -10,22 -2,25 C8,27 14,18 13,6 C12,-2 4,-6 -9,-2 Z`} fill="url(#g-skin)" stroke={O} strokeWidth={SW - 1} strokeLinejoin="round" />
    {!fist && [0, 1, 2].map((i) => (
      <path key={i} d={`M${-4 + i * 5.5},${20} q${1 + open * 2},${8 + open * 6} ${open * (3 + i)},${12 + open * 7}`} stroke={O} strokeWidth={SW - 0.5} strokeLinecap="round" fill="none" />
    ))}
    {!fist && [0, 1, 2].map((i) => (
      <path key={"f" + i} d={`M${-4 + i * 5.5},${20} q${1 + open * 2},${8 + open * 6} ${open * (3 + i)},${12 + open * 7}`} stroke={C.skin} strokeWidth={SW - 2.8} strokeLinecap="round" fill="none" />
    ))}
    <path d={`M10,2 C${17 + open * 4},${5} ${17 + open * 6},${14} 10,${15}`} fill={C.skin} stroke={O} strokeWidth={SW - 1.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// mechón ondulado de punta redondeada (rizo suave, no pincho)
const lock = (len: number, w: number, curl: number) => `M${-w},0 C${-w * 1.5},${-len * 0.4} ${-w * 1.0 + curl},${-len * 0.92} ${curl * 1.3},${-len} C${w * 1.0 + curl * 1.6},${-len * 1.02} ${w * 1.5 + curl},${-len * 0.45} ${w},0 Z`;

export const Shepherd: React.FC<{
  pose: Pose; x?: number; y?: number; scale?: number; flip?: boolean; frame?: number; only?: Part[]; outfit?: Outfit; opacity?: number; staff?: boolean;
}> = ({pose: p, x = 0, y = 0, scale = 1, flip = false, frame = 0, only, outfit = "pastor", opacity = 1, staff = true}) => {
  const OF = OUT[outfit];
  const show = (k: Part) => !only || only.includes(k);
  const hip: P = {x: 0, y: -246 + p.bob};
  const leg = (ox: number, hipA: number, kneeA: number) => {
    const h = {x: ox, y: 0};
    const k = add(h, dir(hipA), U.thigh);
    const sa = hipA - kneeA;
    return {h, k, f: add(k, dir(sa), U.shin), sa};
  };
  const nl = leg(7, p.nHip, p.nKnee), fl = leg(-8, p.fHip, p.fKnee);
  const nS: P = {x: 9, y: -167}, fS: P = {x: -13, y: -171};
  const arm = (s: P, a: number, el: number) => {
    const e = add(s, dir(a), U.arm), h = add(e, dir(a + el), U.fore);
    return {e, h, ha: a + el};
  };
  const na = arm(nS, p.nSh, p.nEl), fa = arm(fS, p.fSh, p.fEl);
  const sway = p.sway;
  const hemW = (i: number) => Math.sin(frame * 0.12 + i * 1.7) * 2.2;
  const spread = (nl.f.x + fl.f.x) * 0.06;
  const hL = -50 + sway * -6 - spread, hR = 54 + sway * 7 + spread;
  const HY = OF.hy;
  const tunic = `M-30,-164 Q-12,-184 2,-179 Q16,-184 33,-162 L31,-70 Q38,20 ${hR},${HY + hemW(1)} Q${hR * 0.62},${HY + 16 + hemW(2)} ${hR * 0.28},${HY + 4 + hemW(3)} Q${(hL + hR) * 0.1},${HY + 18 + hemW(4)} ${hL * 0.35},${HY + 6 + hemW(5)} Q${hL * 0.7},${HY + 18 + hemW(6)} ${hL},${HY + 2 + hemW(7)} Q-40,20 -29,-70 Z`;
  const blink = (() => { const t = frame % 96; return t > 90 ? Math.abs(t - 93) / 3 : 1; })();
  const eyeO = Math.max(0.1, p.eye * blink);
  const ix = p.lookX * 3.6, iy = p.lookY * 3;
  const hs = nl.f;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`} filter="url(#ink)" opacity={opacity}>
      {show("shadow") && <ellipse cx={8} cy={4} rx={120} ry={16} fill={C.violetDark} opacity={0.35} />}
      <g transform={`translate(${hip.x},${hip.y})`}>
        {show("legFar") && <g>
          <Limb a={fl.h} b={fl.k} r0={20} r1={14} fill={C.skinShade} shade={C.rockDark} />
          <Limb a={fl.k} b={fl.f} r0={14} r1={9.5} fill={C.skinShade} shade={C.rockDark} bulge={1.3} at={0.3} />
          <Limb a={add(fl.f, dir(fl.sa), -24)} b={add(fl.f, dir(fl.sa), -4)} r0={11} r1={11} fill={C.band} bulge={1} />
          <Sandal p={{x: fl.f.x, y: fl.f.y - 6}} rot={fl.sa * 0.4} />
        </g>}
        {show("legNear") && <g>
          <Limb a={nl.h} b={nl.k} r0={22} r1={15} fill="url(#g-skin)" shade={C.skinShade} />
          <Limb a={nl.k} b={nl.f} r0={15} r1={10} fill="url(#g-skin)" shade={C.skinShade} bulge={1.3} at={0.3} />
          <circle cx={nl.k.x} cy={nl.k.y} r={13} fill="url(#g-skin)" stroke={O} strokeWidth={SW - 1.5} />
          <Limb a={add(nl.f, dir(nl.sa), -24)} b={add(nl.f, dir(nl.sa), -4)} r0={11.5} r1={11.5} fill={C.band} bulge={1} />
          <Sandal p={{x: nl.f.x, y: nl.f.y - 6}} rot={nl.sa * 0.4} />
        </g>}
        <g transform={`rotate(${p.lean})`}>
          {show("armFar") && <g>
            <Limb a={fS} b={fa.e} r0={13} r1={10.5} fill={C.skinShade} shade={C.rockDark} />
            <Limb a={fa.e} b={fa.h} r0={10.5} r1={8} fill={C.skinShade} shade={C.rockDark} bulge={1.2} at={0.3} />
            <Limb a={add(fa.e, dir(fa.ha), U.fore - 24)} b={add(fa.e, dir(fa.ha), U.fore - 6)} r0={10} r1={10} fill={C.band} bulge={1} />
            <Hand p={fa.h} rot={-fa.ha} open={Math.min(1, Math.max(0, (p.fSh - 60) / 60))} />
          </g>}
          {show("torso") && <g>
            <Limb a={{x: 3, y: -172}} b={{x: 6, y: -198}} r0={12} r1={11} fill={C.skinShade} bulge={0.95} />
            <g transform="scale(1.1,1)">
              {OF.long && <path d={`M-18,-186 C-58,-160 -60,-84 -40,-40 C-24,-30 -8,-50 -2,-80 Z`} fill={C.hair} stroke={O} strokeWidth={4} strokeLinejoin="round" />}
              <path d={tunic} fill={OF.tunic} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
              <path d={`M33,-162 L31,-70 Q38,20 ${hR},${HY + hemW(1)} Q${hR * 0.62},${HY + 16 + hemW(2)} ${hR * 0.28},${HY + 4 + hemW(3)} Q${hR * 0.2},-20 -4,-60 Q4,-120 -2,-172 Z`} fill={OF.shade} opacity={0.45} />
              <path d="M-12,-52 Q-18,20 -26,88 M8,-54 Q6,30 14,96 M-30,-60 Q-34,20 -42,84 M-4,-124 Q-10,-96 -14,-72" stroke={C.tunicTrim} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.85} />
              <path d="M-30,-152 Q2,-136 33,-150 M-28,-146 Q2,-130 31,-144" stroke={C.tunicTrim} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              <path d="M-10,-179 L3,-148 L16,-178 Z" fill={C.skinShade} stroke={O} strokeWidth={SW - 1.5} strokeLinejoin="round" />
              <path d="M-29,-86 Q2,-70 33,-88 L32,-60 Q2,-46 -29,-62 Z" fill={OF.sash} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M-26,-72 Q2,-56 30,-74" stroke={C.sashShade} strokeWidth={3} fill="none" opacity={0.7} />
              <path d={`M16,-66 Q${30 + sway * 8},-30 ${24 + sway * 14},18 L${44 + sway * 14},8 Q${44 + sway * 8},-40 30,-70 Z`} fill={OF.tail} stroke={O} strokeWidth={SW - 1} strokeLinejoin="round" />
              {[[hL, 2, -9], [hL * 0.62, 12, -5], [hR * 0.28, 4, 2], [hR * 0.62, 16, 6], [hR, 0, 10]].map(([fx, fy, fa2], i) => (
                <path key={i} d={`M${fx},${HY + fy + hemW(i + 1)} l${fa2},13`} stroke={C.fringe} strokeWidth={5} strokeLinecap="round" />
              ))}
            </g>
          </g>}
          {show("head") && <Head p={p} frame={frame} eyeO={eyeO} ix={ix} iy={iy} crown={outfit === "eve"} />}
          {staff && show("staff") && <g transform={`rotate(${p.staff},${na.h.x},${na.h.y})`}>
            <Limb a={{x: na.h.x + 4, y: na.h.y + 160}} b={{x: na.h.x - 2, y: na.h.y - 235}} r0={7} r1={5} fill="#7A5638" bulge={1} />
            <path d={`M${na.h.x - 2},${na.h.y - 235} C${na.h.x - 26},${na.h.y - 262} ${na.h.x - 16},${na.h.y - 292} ${na.h.x + 4},${na.h.y - 290} C${na.h.x + 24},${na.h.y - 284} ${na.h.x + 18},${na.h.y - 256} ${na.h.x + 2},${na.h.y - 252}`} fill="none" stroke={O} strokeWidth={11} strokeLinecap="round" />
            <path d={`M${na.h.x - 2},${na.h.y - 235} C${na.h.x - 26},${na.h.y - 262} ${na.h.x - 16},${na.h.y - 292} ${na.h.x + 4},${na.h.y - 290} C${na.h.x + 24},${na.h.y - 284} ${na.h.x + 18},${na.h.y - 256} ${na.h.x + 2},${na.h.y - 252}`} fill="none" stroke="#7A5638" strokeWidth={5.5} strokeLinecap="round" />
            {[[-8, -120, -40], [6, -165, 35], [-6, -205, -30], [4, -70, 40]].map(([dx, dy, r], i) => (
              <path key={i} d="M0,0 C10,-14 26,-12 32,0 C20,8 8,6 0,0 Z" transform={`translate(${na.h.x + dx},${na.h.y + dy}) rotate(${r + Math.sin(frame * 0.09 + i) * 5})`} fill="url(#g-leaf)" stroke={O} strokeWidth={3.5} strokeLinejoin="round" />
            ))}
          </g>}
          {show("armNear") && <g>
            <Limb a={nS} b={na.e} r0={14} r1={11} fill="url(#g-skin)" shade={C.skinShade} />
            <Limb a={na.e} b={na.h} r0={11} r1={8.5} fill="url(#g-skin)" shade={C.skinShade} bulge={1.2} at={0.3} />
            <Limb a={add(na.e, dir(na.ha), U.fore - 26)} b={add(na.e, dir(na.ha), U.fore - 6)} r0={10.5} r1={10.5} fill={C.band} bulge={1} />
            <Hand p={na.h} rot={-na.ha} open={Math.min(1, Math.max(0, (p.nSh - 60) / 60))} fist={p.nSh < 70} />
            <Limb a={add(nS, dir(p.nSh), -4)} b={add(nS, dir(p.nSh), 36)} r0={19} r1={16} fill={OF.tunic} bulge={1.05} at={0.3} />
          </g>}
        </g>
      </g>
    </g>
  );
};

const Head: React.FC<{p: Pose; frame: number; eyeO: number; ix: number; iy: number; crown?: boolean}> = ({p, frame, eyeO, ix, iy, crown}) => {
  const sw = (i: number) => Math.sin(frame * 0.07 + i * 1.3) * 3.5;
  const mo = p.mouth, sm = p.smile;
  const mouthW = 17 + sm * 5;
  const eyes = [{x: 6, w: 21, h: 19, r: 7.4}, {x: 31, w: 14, h: 16, r: 5.6}];
  const back = Array.from({length: 8}, (_, k) => {
    const a = (-205 + k * 22) * Math.PI / 180, cx = 0 + Math.cos(a) * 36, cy = -2 + Math.sin(a) * 38;
    return {cx, cy, rot: -205 + k * 22 + 90, len: 24 + (k % 3) * 6, w: 15, curl: (k % 2 ? 7 : -7)};
  });
  return (
    <g transform={`translate(8,-238) rotate(${p.head},-4,50) scale(1.22)`}>
      {/* pelo trasero */}
      {back.map((l, i) => <path key={i} d={lock(l.len, l.w, l.curl)} transform={`translate(${l.cx},${l.cy}) rotate(${l.rot + sw(i)})`} fill={C.hair} stroke={O} strokeWidth={3.2} strokeLinejoin="round" />)}
      <path d="M-36,-6 C-44,22 -34,40 -18,46 L10,18 Z" fill={C.hair} stroke={O} strokeWidth={3.2} strokeLinejoin="round" />
      {/* cuello ya dibujado en torso; cabeza */}
      <path d="M-34,-6 C-34,-38 36,-40 42,-8 C46,10 38,32 20,44 C10,49 -8,47 -20,37 C-32,26 -34,10 -34,-6 Z" fill="url(#g-skin)" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-34,-6 C-34,16 -26,34 -10,42 C-22,30 -22,8 -18,-12 Z" fill={C.skinShade} opacity={0.4} />
      <ellipse cx={34} cy={24} rx={9} ry={5} fill="#E0705A" opacity={0.28} />
      {/* oreja */}
      <path d="M-22,-4 C-34,-8 -36,10 -24,16 C-20,18 -16,14 -17,8 Z" fill={C.skin} stroke={O} strokeWidth={SW - 1.5} strokeLinejoin="round" />
      <path d="M-26,2 q-2,6 3,8" stroke={C.skinShade} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {/* ojos grandes expresivos */}
      {eyes.map((e, i) => (
        <g key={i} transform={`translate(${e.x},${-1})`}>
          <ellipse cx={0} cy={0} rx={e.w / 2} ry={(e.h / 2) * eyeO + 0.6} fill={C.eyeWhite} stroke={O} strokeWidth={2.6} />
          <clipPath id={`eye${i}`}><ellipse cx={0} cy={0} rx={e.w / 2} ry={(e.h / 2) * eyeO + 0.6} /></clipPath>
          <g clipPath={`url(#eye${i})`}>
            <circle cx={ix + (i ? 1.5 : 0)} cy={iy} r={e.r} fill={C.iris} />
            <circle cx={ix + (i ? 1.5 : 0)} cy={iy + 1.2} r={e.r * 0.55} fill="#2E3B18" />
            <circle cx={ix + (i ? 1.5 : 0)} cy={iy} r={e.r * 0.46} fill={O} />
            <circle cx={ix - 2} cy={iy - 2.6} r={2.1} fill="#fff" /><circle cx={ix + 2.4} cy={iy + 2.4} r={1.1} fill="#fff" opacity={0.8} />
          </g>
          <path d={`M${-e.w / 2 - 1},${1 * eyeO} Q0,${-e.h * 0.8 * eyeO - 3} ${e.w / 2 + 2},${-1}`} fill="none" stroke={O} strokeWidth={4.4} strokeLinecap="round" />
          <path d={`M${e.w / 2 + 1},-1 l5,-3`} stroke={O} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ))}
      <path d={`M-6,-18 Q8,${-25 - p.brow} 22,-19`} stroke={C.hair} strokeWidth={6.5} strokeLinecap="round" fill="none" transform={`rotate(${-p.browTilt},8,-19) translate(0,${-p.brow * 0.35})`} />
      <path d={`M26,-19 Q36,${-24 - p.brow} 46,-16`} stroke={C.hair} strokeWidth={5.6} strokeLinecap="round" fill="none" transform={`rotate(${-p.browTilt * 0.8},36,-19) translate(0,${-p.brow * 0.35})`} />
      {/* nariz */}
      <path d="M30,9 Q38,17 41,20 Q36,25 29,22" fill="none" stroke={C.skinShade} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      {/* boca */}
      {mo > 0.08 ? (
        <g>
          <clipPath id="mclip"><path d={`M${24 - mouthW / 2},29 Q${24},${29 + 5 * sm} ${24 + mouthW / 2},27 Q${24 + mouthW / 2 - 1},${27 + 9 + mo * 17} ${24},${31 + 9 + mo * 19} Q${24 - mouthW / 2 + 1},${29 + 9 + mo * 13} ${24 - mouthW / 2},29 Z`} /></clipPath>
          <path d={`M${24 - mouthW / 2},29 Q${24},${29 + 5 * sm} ${24 + mouthW / 2},27 Q${24 + mouthW / 2 - 1},${27 + 9 + mo * 17} ${24},${31 + 9 + mo * 19} Q${24 - mouthW / 2 + 1},${29 + 9 + mo * 13} ${24 - mouthW / 2},29 Z`} fill="#5A1F2A" stroke={O} strokeWidth={3.6} strokeLinejoin="round" />
          <path d={`M${24 - mouthW / 2 + 2},30.5 Q24,${31.5 + 4 * sm} ${24 + mouthW / 2 - 1},29 L${24 + mouthW / 2 - 2},${34} Q24,${36} ${24 - mouthW / 2 + 3},34 Z`} fill="#FFF6E8" />
          <ellipse clipPath="url(#mclip)" cx={26} cy={29 + 14 + mo * 13} rx={8} ry={4.4 + mo * 3} fill="#E0566C" />
        </g>
      ) : (
        <path d={`M${24 - 9},${30 - sm * 1} Q${24},${30 + 10 * sm} ${24 + 13},${27 - sm * 4}`} fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" />
      )}
      {sm > 0.3 && <path d="M40,26 Q43,28 42,32" stroke={C.skinShade} strokeWidth={2.6} fill="none" strokeLinecap="round" />}
      {/* casquete y flequillo en mechones */}
      <path d="M-36,-10 C-46,-46 -20,-64 6,-60 C30,-62 50,-44 44,-16 C40,-30 32,-38 24,-40 C10,-34 -6,-40 -20,-38 C-28,-32 -34,-22 -36,-10 Z" fill={C.hair} stroke={O} strokeWidth={4} strokeLinejoin="round" />
      {[[-24, -36, 166, 15, 9, -4], [-9, -40, 176, 19, 10, 5], [8, -41, 184, 17, 10, -5], [23, -39, 196, 14, 9, 4]].map(([lx, ly, r, len, w, c], i) => (
        <path key={i} d={lock(len, w, c)} transform={`translate(${lx},${ly}) rotate(${r + sw(i + 3) * 0.8})`} fill={C.hair} stroke={O} strokeWidth={3.2} strokeLinejoin="round" />
      ))}
      <path d="M-24,-52 C-12,-62 4,-62 16,-56 M20,-56 C30,-54 38,-48 40,-40" stroke={C.hairHi} strokeWidth={4.5} strokeLinecap="round" fill="none" />
      <path d="M-30,-40 C-26,-52 -14,-56 -4,-54 M14,-56 C24,-54 32,-48 36,-40 M-38,-20 C-42,-32 -38,-42 -30,-48" stroke={C.hairHi} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.8} />
      <path d="M-36,-6 C-40,6 -38,20 -30,28" stroke={O} strokeWidth={SW - 0.5} fill="none" strokeLinecap="round" />
      {crown && [[-24, -46, "#FF8FA3"], [-8, -56, "#FFE9A8"], [10, -58, "#fff"], [28, -50, "#FF8FA3"], [40, -36, "#FFE9A8"]].map(([cx, cy, c], i) => <g key={i} transform={`translate(${cx},${cy})`}>{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={0} cy={-5} rx={3.6} ry={5.5} fill={c as string} stroke={O} strokeWidth={1.8} transform={`rotate(${k * 72})`} />)}<circle r={3} fill="#E9AE45" stroke={O} strokeWidth={1.5} /></g>)}
    </g>
  );
};
