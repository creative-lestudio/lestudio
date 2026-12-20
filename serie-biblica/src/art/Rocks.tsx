import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";
import {poly, rough} from "../style/geom";

type Pt = [number, number];
/** Masa rocosa pintada: cuerpo, cara iluminada (derecha), cara en sombra (izquierda), estratos y vetas de luz. */
const Rock: React.FC<{body: Pt[]; lit: Pt[]; shade: Pt[]; seed: number; streaks?: number; far?: boolean; ink?: boolean}> = ({body, lit, shade, seed, streaks = 9, far, ink = true}) => {
  const r = rng(seed);
  const b = rough(body, seed, far ? 14 : 12, 2);
  const l = rough(lit, seed + 1, 8, 2), s = rough(shade, seed + 2, 8, 2);
  const xs = body.map((p) => p[0]), ys = body.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const lines = Array.from({length: streaks}, () => {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0) * 0.8 + 30, len = 40 + r() * 90, a = -0.9 + r() * 0.5;
    return `M${x},${y} q${len * 0.4 * Math.cos(a) },${len * 0.5 * Math.sin(a) - 20} ${len},${len * 0.25}`;
  });
  const cid = `rc${seed}`;
  return (
    <g>
      <clipPath id={cid}><path d={poly(b)} /></clipPath>
      <path d={poly(b)} fill={far ? "url(#g-rock-far)" : "url(#g-rock)"} stroke={far ? "none" : C.rockDark} strokeWidth={ink ? 6 : 0} strokeLinejoin="round" />
      <g clipPath={`url(#${cid})`}>
      <path d={poly(s)} fill={far ? "#B27D86" : C.rockShade} opacity={far ? 0.35 : 0.5} />
      <path d={poly(l)} fill={far ? "#F8DDB6" : C.sandLit} opacity={far ? 0.7 : 0.9} />
      {lines.map((d, i) => <path key={i} d={d} fill="none" stroke={far ? "#FBE7BF" : C.sand} strokeWidth={far ? 5 : 8} strokeLinecap="round" opacity={0.65} />)}
      {!far && lines.slice(0, 4).map((d, i) => <path key={"d" + i} d={d} transform="translate(-12,20)" fill="none" stroke={C.rockShade} strokeWidth={7} strokeLinecap="round" opacity={0.4} />)}
      </g>
    </g>
  );
};

/** Plano lejano: mesetas con bruma, arco natural de arenisca y roca en equilibrio. */
export const FarRocks: React.FC = () => (
  <g filter="url(#paint)">
    <Rock far seed={11} body={[[-100, 1200], [60, 980], [180, 900], [260, 760], [340, 880], [470, 960], [620, 1200]]} lit={[[260, 760], [340, 880], [470, 960], [560, 1060], [400, 940], [300, 850]]} shade={[[260, 760], [180, 900], [60, 980], [-100, 1200], [100, 1060]]} />
    <Rock far seed={12} body={[[1180, 1200], [1260, 960], [1330, 860], [1400, 940], [1520, 880], [1640, 1000], [1900, 1200]]} lit={[[1330, 860], [1400, 940], [1520, 880], [1560, 960], [1440, 990]]} shade={[[1260, 960], [1330, 860], [1300, 1000], [1200, 1150]]} />
    {/* arco natural */}
    <path d="M520,1070 C700,860 1100,800 1560,720 L1580,800 C1120,880 880,940 700,1130 Z" fill="url(#g-sand)" stroke="#D9A070" strokeWidth={4} strokeLinejoin="round" />
    <path d="M700,1130 C880,940 1120,880 1580,800 L1570,830 C1140,920 930,990 770,1140 Z" fill={C.rock} opacity={0.55} />
    <path d="M620,1020 C800,880 1100,830 1500,750" fill="none" stroke="#FFF1C4" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    {/* roca en equilibrio */}
    <g>
      <path d="M980,1180 L960,1000 C950,960 1060,950 1070,1000 L1100,1180 Z" fill="url(#g-sand)" stroke="#D9A070" strokeWidth={4} />
      <path d="M930,980 C920,940 1020,920 1100,950 C1130,960 1110,1000 1060,1000 C1000,1004 940,1000 930,980 Z" fill="#F7D98E" stroke="#D9A070" strokeWidth={4} />
      <path d="M960,900 C950,860 1040,840 1080,870 C1100,890 1080,930 1030,930 C990,930 966,920 960,900 Z" fill="#FFE7A6" stroke="#D9A070" strokeWidth={4} />
      <path d="M990,885 c15,-14 40,-10 38,6 c-2,12 -22,10 -20,0 M1000,965 c20,-10 50,-4 44,10" fill="none" stroke="#C98C5A" strokeWidth={4} strokeLinecap="round" />
    </g>
    <rect x={0} y={1100} width={1800} height={120} fill="#F4D6C2" opacity={0.35} filter="url(#soft)" />
  </g>
);

/** Plano medio: dos grandes masas que enmarcan el estanque. */
export const MidRocks: React.FC = () => (
  <g filter="url(#paint)">
    <Rock seed={21} streaks={14}
      body={[[-160, 1420], [-100, 1050], [60, 840], [200, 640], [320, 480], [410, 640], [480, 780], [600, 900], [740, 1040], [860, 1200], [900, 1340]]}
      lit={[[320, 480], [410, 640], [480, 780], [600, 900], [740, 1040], [800, 1130], [640, 1020], [520, 880], [440, 720]]}
      shade={[[320, 480], [200, 640], [60, 840], [-100, 1050], [-160, 1420], [80, 1260], [160, 980], [260, 760]]} />
    <Rock seed={22} streaks={16}
      body={[[1020, 1380], [1050, 1160], [1150, 980], [1250, 820], [1380, 600], [1520, 380], [1660, 220], [1820, 160], [1960, 140], [1960, 1380]]}
      lit={[[1520, 380], [1660, 220], [1820, 160], [1900, 160], [1900, 420], [1700, 440], [1600, 560], [1500, 700], [1400, 820], [1300, 960], [1400, 740], [1480, 560]]}
      shade={[[1020, 1380], [1050, 1160], [1150, 980], [1250, 820], [1380, 600], [1330, 840], [1240, 1040], [1180, 1200]]} />
    {/* vetas verticales de luz, como en la referencia */}
    {[[1560, 520, 210], [1630, 560, 260], [1710, 640, 240], [1480, 700, 200], [1780, 760, 280]].map(([x, y, h], i) => (
      <path key={i} d={`M${x},${y} q14,${h / 2} -6,${h}`} stroke={C.sand} strokeWidth={14 - i} strokeLinecap="round" fill="none" opacity={0.85} />
    ))}
    {/* cantos en la orilla */}
    <path d="M700,1370 C720,1320 830,1300 900,1350 C930,1380 880,1410 800,1410 C740,1410 690,1400 700,1370 Z" fill="#B49A8C" stroke={C.rockDark} strokeWidth={5} />
    <path d="M730,1350 C780,1330 850,1330 890,1352" stroke="#E7D3C2" strokeWidth={6} strokeLinecap="round" fill="none" />
  </g>
);

/** Suelo de la orilla (donde pisan los personajes). */
export const Ground: React.FC = () => (
  <g filter="url(#paint)">
    <path d={poly(rough([[-60, 1560], [200, 1530], [520, 1560], [900, 1540], [1300, 1566], [1620, 1536], [1880, 1556], [1880, 1980], [-60, 1980]], 5, 10, 2))} fill="url(#g-ground)" stroke={C.violetDark} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-60,1560 C200,1530 520,1560 900,1540 C1300,1566 1620,1536 1880,1556" fill="none" stroke="#C99A78" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    {[[260, 1630, 130, 22], [740, 1680, 180, 26], [1180, 1650, 150, 22], [1500, 1720, 200, 28], [420, 1790, 220, 30]].map(([x, y, w, h], i) => (
      <ellipse key={i} cx={x} cy={y} rx={w} ry={h} fill={i % 2 ? "#2D1F3B" : "#4B3560"} opacity={0.75} />
    ))}
    {[[300, 1612], [980, 1602], [1400, 1620]].map(([x, y], i) => (
      <g key={i}>{[-14, 0, 14].map((dx, j) => <path key={j} d={`M${x + dx},${y} q${j * 6 - 6},-34 ${j * 8 - 8},-${46 + j * 4}`} stroke={C.leafLit} strokeWidth={5} strokeLinecap="round" fill="none" />)}</g>
    ))}
  </g>
);
