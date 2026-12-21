import React from "react";
import {C} from "./tokens";

const lg = (id: string, stops: [number, string, number?][], x2 = 0, y2 = 1, x1 = 0, y1 = 0) => (
  <linearGradient key={id} id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([o, c, op], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />)}
  </linearGradient>
);
/** Filtros y degradados compartidos. Se monta UNA vez por documento. `seed` cambia el "temblor" del trazo (línea viva). */
export const Defs: React.FC<{seed?: number}> = ({seed = 1}) => (
  <svg width={0} height={0} style={{position: "absolute"}}>
    <defs>
      {/* Contorno orgánico: desplaza la silueta con ruido → trazo de tinta "vivo" */}
      <filter id="ink" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* Pincelada de fondo: borde irregular muy sutil, tipo pintura digital */}
      <filter id="paint" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={3} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="B" />
      </filter>
      <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6" /></filter>
      <filter id="defocus" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.2" /></filter>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" result="b1" />
        <feGaussianBlur stdDeviation="5" result="b2" />
        <feMerge><feMergeNode in="b1" /><feMergeNode in="b1" /><feMergeNode in="b2" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      {lg("g-sky", [[0, C.sky[0]], [0.45, C.sky[1]], [0.8, C.sky[2]], [1, C.sky[3]]])}
      {lg("g-rock", [[0, C.rockLit], [0.55, C.rock], [1, C.rockDeep]], 0.5, 1)}
      {lg("g-rock-far", [[0, "#F0C4A8"], [1, "#D79B8C"]])}
      {lg("g-sand", [[0, "#FFE7A6"], [1, C.sand]])}
      {lg("g-water", [[0, C.water], [0.5, C.waterMid], [1, C.waterDeep]])}
      {lg("g-violet", [[0, C.violet], [0.6, C.violetMid], [1, C.violetDark]], 0.4, 1)}
      {lg("g-ground", [[0, C.groundLit], [1, C.violetDark]])}
      {lg("g-leaf", [[0, C.leafLit], [1, C.leaf]], 0.3, 1)}
      {lg("g-skin", [[0, C.skinLit], [0.6, C.skin], [1, C.skinShade]], 0.6, 1)}
      {lg("g-tunic", [[0, "#F1F2E6"], [0.55, C.tunic], [1, C.tunicShade]], 0.7, 1)}
      {lg("g-sash", [[0, "#7C987F"], [1, C.sashShade]])}
      {lg("g-wool", [[0, "#FFF7E6"], [0.6, C.wool], [1, C.woolShade]], 0.5, 1)}
      {lg("g-cloth-a", [[0, "#C2A674"], [1, "#7C6A3E"]], 0.5, 1)}
      {lg("g-cloth-b", [[0, "#F2D9B8"], [1, "#C98F66"]], 0.5, 1)}
      {lg("g-night", [[0, "#03040B"], [0.6, "#0A1233"], [1, "#16205A"]])}
      {lg("g-ray", [[0, "#FFF3C4", 0.55], [1, "#FFF3C4", 0]])}
      <radialGradient id="g-sun"><stop offset="0" stopColor="#FFF6D0" stopOpacity="0.95" /><stop offset="0.35" stopColor="#FFE9A8" stopOpacity="0.4" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
      <radialGradient id="g-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#1A1030" stopOpacity="0" /><stop offset="1" stopColor="#1A1030" stopOpacity="0.55" /></radialGradient>
    </defs>
  </svg>
);
