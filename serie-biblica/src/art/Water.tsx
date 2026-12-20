import React from "react";
import {C} from "../style/tokens";
import {rng} from "../style/rng";

export const Water: React.FC<{frame: number}> = ({frame}) => {
  const r = rng(31);
  const dashes = Array.from({length: 26}, () => ({x: r() * 1800, y: 1240 + r() * 280, w: 40 + r() * 90, s: 0.2 + r() * 0.6, p: r() * 6}));
  return (
    <g>
      <g filter="url(#paint)">
        <path d="M-60,1250 C200,1190 520,1230 800,1210 C1100,1190 1400,1230 1700,1200 C1800,1200 1880,1230 1880,1260 L1880,1580 L-60,1580 Z" fill="url(#g-water)" stroke={C.waterDeep} strokeWidth={5} />
        {/* reflejo de la roca */}
        <path d="M380,1250 C500,1330 620,1420 700,1500 C560,1480 420,1420 340,1330 Z" fill={C.rockDeep} opacity={0.28} />
        <path d="M1100,1240 C1250,1330 1400,1400 1560,1440 C1420,1480 1240,1420 1090,1300 Z" fill={C.rock} opacity={0.25} />
        <path d="M900,1270 C940,1340 1000,1400 1040,1450 C980,1450 900,1390 860,1320 Z" fill={C.sand} opacity={0.35} />
      </g>
      {/* destellos móviles */}
      {dashes.map((d, i) => {
        const o = 0.35 + 0.5 * Math.max(0, Math.sin(frame * 0.07 * d.s + d.p));
        const dx = Math.sin(frame * 0.02 * d.s + d.p) * 14;
        return <path key={i} d={`M${d.x + dx},${d.y} q${d.w / 2},-6 ${d.w},0`} stroke={C.foam} strokeWidth={5} strokeLinecap="round" fill="none" opacity={o} />;
      })}
      {/* ondas que se expanden */}
      {[[560, 1330], [1180, 1390], [880, 1460]].map(([x, y], j) =>
        [0, 1, 2].map((k) => {
          const t = ((frame * 0.011 + k / 3 + j * 0.31) % 1);
          return <ellipse key={j + "-" + k} cx={x} cy={y} rx={24 + t * 130} ry={(24 + t * 130) * 0.22} fill="none" stroke={C.foam} strokeWidth={4 * (1 - t) + 1} opacity={(1 - t) * 0.7} />;
        })
      )}
      {/* espuma de orilla */}
      <path d="M-60,1560 C200,1530 520,1560 900,1540 C1300,1566 1620,1536 1880,1556" fill="none" stroke={C.foam} strokeWidth={9} strokeLinecap="round" opacity={0.85} strokeDasharray="60 28" strokeDashoffset={-frame * 0.4} />
    </g>
  );
};
