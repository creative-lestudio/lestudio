import React from "react";
import {C} from "../style/tokens";
import {rng, lerp, clamp} from "../style/rng";
import {poly, rough, smooth} from "../style/geom";

export const mixHex = (a: string, b: string, k: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join("");
};

export const Stars: React.FC<{f: number; n?: number; seed?: number; op?: number; w?: number; h?: number}> = ({f, n = 170, seed = 3, op = 1, w = 1080, h = 1920}) => {
  const r = rng(seed);
  return <g opacity={op}>{Array.from({length: n}, (_, i) => {
    const x = r() * w, y = r() * h, s = r() < 0.12 ? 3 + r() * 3 : 1 + r() * 2, ph = r() * 9, sp = 0.03 + r() * 0.06;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * sp + ph));
    return <g key={i} opacity={tw}>
      <circle cx={x} cy={y} r={s} fill={r() < 0.2 ? "#FFE9A8" : "#EAF2FF"} />
      {s > 3 && <path d={`M${x - s * 3},${y} H${x + s * 3} M${x},${y - s * 3} V${y + s * 3}`} stroke="#fff" strokeWidth={1.6} opacity={0.7} />}
    </g>;
  })}</g>;
};

export const Nebula: React.FC<{f: number; op?: number}> = ({f, op = 1}) => (
  <g opacity={op} style={{mixBlendMode: "screen"}}>
    <defs>{[["#4B35A8", 0.55], ["#2A62C0", 0.5], ["#7A48C8", 0.45], ["#C0605A", 0.32]].map(([c, o], i) => (
      <radialGradient key={i} id={`nb${i}`}><stop offset="0" stopColor={c as string} stopOpacity={o as number} /><stop offset="1" stopColor={c as string} stopOpacity="0" /></radialGradient>
    ))}</defs>
    {[[260, 520, 520], [820, 980, 560], [380, 1500, 480], [900, 300, 380]].map(([x, y, r], i) => (
      <ellipse key={i} cx={(x as number) + Math.sin(f * 0.006 + i) * 40} cy={(y as number) + Math.cos(f * 0.005 + i) * 30} rx={r as number} ry={(r as number) * 0.6} fill={`url(#nb${i})`} transform={`rotate(${i * 30 + f * 0.02},${x},${y})`} />
    ))}
  </g>
);

const land = (() => { const r = rng(41); return Array.from({length: 7}, (_, i) => rough([[0, 0], [90 + r() * 80, -30 - r() * 50], [180 + r() * 90, 10 + r() * 40], [120 + r() * 60, 90 + r() * 50], [20, 70 + r() * 30]], 50 + i, 20, 2)); })();

/** Planeta: form 0 = "desordenada y vacía" (océano oscuro) → 1 = tierra con continentes, nubes y atmósfera. */
export const Planet: React.FC<{cx: number; cy: number; r: number; f: number; form: number; glow?: number}> = ({cx, cy, r, f, form, glow = 0.6}) => {
  const rot = f * 0.35;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.22} fill="url(#g-sun)" opacity={0.25 + 0.45 * glow} />
      <clipPath id="plc"><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill={mixHex("#0A1530", C.waterDeep, form)} />
      <g clipPath="url(#plc)">
        <circle cx={cx - r * 0.2} cy={cy - r * 0.25} r={r * 0.95} fill={mixHex("#101C3C", C.waterMid, form)} opacity={0.8} />
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${cx - r + ((rot + k * r * 2.6) % (r * 5.2)) - r * 1.8},${cy - r * 0.9})`} opacity={form}>
            {land.map((l, i) => <path key={i} d={smooth(l)} transform={`translate(${i * 120},${(i * 97) % (r * 1.4)}) scale(${1.2 + (i % 3) * 0.3})`} fill={i % 2 ? C.leafLit : "#C99A5A"} stroke={C.leaf} strokeWidth={4} />)}
          </g>
        ))}
        <g opacity={form * 0.85}>
          {[[-0.3, -0.35, 0.5], [0.25, 0.1, 0.6], [-0.15, 0.45, 0.45], [0.35, -0.5, 0.35]].map(([dx, dy, w], i) => (
            <ellipse key={i} cx={cx + (dx as number) * r + Math.sin(f * 0.01 + i) * 20} cy={cy + (dy as number) * r} rx={(w as number) * r * 0.5} ry={r * 0.07} fill="#fff" opacity={0.75} />
          ))}
        </g>
        <circle cx={cx + r * 0.45} cy={cy + r * 0.4} r={r * 1.25} fill="url(#g-vig)" opacity={0.0} />
        <ellipse cx={cx - r * 0.55} cy={cy + r * 0.3} rx={r * 0.9} ry={r * 1.4} fill="#050816" opacity={0.55} transform={`rotate(20,${cx},${cy})`} />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.water} strokeWidth={6} opacity={0.25 + 0.6 * form} filter="url(#soft)" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={6} opacity={0.5} />
    </g>
  );
};

/** Mar con olas: light 0 = noche total, 1 = amanecer luminoso. */
export const Ocean: React.FC<{f: number; light: number; horizon?: number; calm?: number}> = ({f, light, horizon = 980, calm = 1}) => {
  const wave = (y0: number, A: number, k: number, sp: number, ph: number) => {
    let d = `M0,1920 L0,${y0}`;
    for (let x = 0; x <= 1080; x += 30) d += ` L${x},${(y0 + A * Math.sin(x * k + f * sp + ph) + A * 0.4 * Math.sin(x * k * 2.3 + f * sp * 1.4)).toFixed(1)}`;
    return d + " L1080,1920 Z";
  };
  const skyTop = mixHex("#03040B", "#4FB0E8", light), skyBot = mixHex("#0A1233", "#FFE9B8", light);
  return (
    <g>
      <defs><linearGradient id="oc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBot} /></linearGradient></defs>
      <rect width={1080} height={horizon + 40} fill="url(#oc-sky)" />
      <ellipse cx={540} cy={horizon} rx={700} ry={260} fill="#FFE9A8" opacity={0.55 * light} filter="url(#soft)" />
      {[0, 1, 2, 3, 4, 5].map((j) => {
        const k = j / 5;
        const col = mixHex(mixHex("#060D24", "#0F2A5C", k), mixHex("#7FE3F2", "#1E8FC4", k), light);
        return <path key={j} d={wave(horizon + j * 110, (8 + j * 5) * calm, 0.008 - j * 0.0008, 0.03 + j * 0.01, j * 1.7)} fill={col} stroke={mixHex("#1A2B5C", "#EAFBFF", light)} strokeWidth={j === 0 ? 4 : 3} strokeOpacity={0.35 + 0.4 * light} />;
      })}
      <g opacity={0.25 + 0.6 * light}>{Array.from({length: 22}, (_, i) => {
        const y = horizon + 30 + ((i * 53) % 700), x = (i * 211 + f * (0.3 + (i % 4) * 0.2)) % 1180 - 50, w = 40 + (i % 5) * 26;
        return <path key={i} d={`M${x},${y} q${w / 2},-6 ${w},0`} stroke={light > 0.4 ? C.foam : "#6D86C8"} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />;
      })}</g>
    </g>
  );
};

export const Sun: React.FC<{cx: number; cy: number; r: number; f: number; k?: number}> = ({cx, cy, r, f, k = 1}) => (
  <g opacity={k}>
    <circle cx={cx} cy={cy} r={r * 4.2} fill="url(#g-sun)" />
    <g transform={`translate(${cx},${cy}) rotate(${f * 0.3})`}>
      {Array.from({length: 16}, (_, i) => <path key={i} d={`M${r * 1.25},-8 L${r * (1.7 + (i % 2) * 0.35)},0 L${r * 1.25},8 Z`} transform={`rotate(${i * 22.5})`} fill="#FFD35E" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />)}
    </g>
    <circle cx={cx} cy={cy} r={r} fill="#FFE27A" stroke={C.ink} strokeWidth={6} />
    <circle cx={cx - r * 0.2} cy={cy - r * 0.2} r={r * 0.72} fill="#FFF3B0" opacity={0.8} />
  </g>
);
export const Moon: React.FC<{cx: number; cy: number; r: number; k?: number}> = ({cx, cy, r, k = 1}) => (
  <g opacity={k}>
    <circle cx={cx} cy={cy} r={r * 3.2} fill="#BFD8FF" opacity={0.18} filter="url(#soft)" />
    <clipPath id="mnc"><circle cx={cx} cy={cy} r={r} /></clipPath>
    <circle cx={cx} cy={cy} r={r} fill="#F3F0E4" stroke={C.ink} strokeWidth={6} />
    <g clipPath="url(#mnc)">
      {[[-0.3, -0.25, 0.22], [0.25, 0.1, 0.3], [-0.1, 0.45, 0.16], [0.4, -0.4, 0.14]].map(([dx, dy, rr], i) => <circle key={i} cx={cx + (dx as number) * r} cy={cy + (dy as number) * r} r={(rr as number) * r} fill="#D4D0C0" stroke="#B9B4A0" strokeWidth={3} />)}
      <circle cx={cx + r * 0.55} cy={cy + r * 0.1} r={r * 1.05} fill="#1B2350" opacity={0.35} />
    </g>
  </g>
);
