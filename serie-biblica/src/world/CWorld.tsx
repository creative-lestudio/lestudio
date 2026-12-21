import React from "react";
import {Layer, Cam} from "./Layer";
import {Sky} from "../art/Sky";
import {FarRocks, MidRocks, Ground} from "../art/Rocks";
import {Water} from "../art/Water";
import {Agave, Palm, Reeds} from "../art/Flora";
import {Motes, Rays} from "../art/Particles";
import {Stars} from "../art/Cosmos";
import {easeOutBack, clamp} from "../style/rng";
import {PARALLAX as P} from "./World";

export type CWProps = {
  f: number; cam: Cam; rise?: number; night?: number; dusk?: number; grow?: number; rays?: number; stars?: number;
  skyX?: React.ReactNode; waterX?: React.ReactNode; groundX?: React.ReactNode; castX?: React.ReactNode; frontX?: React.ReactNode;
};
const FLORA = [
  {k: "agave", x: 110, y: 1960, s: 1.25, ph: 0, flip: false}, {k: "palm", x: 1560, y: 1990, s: 1.1, ph: 2, flip: true, lean: -30},
  {k: "agave", x: 1500, y: 2030, s: 0.9, ph: 4, flip: true}, {k: "palm", x: 820, y: 2060, s: 0.8, ph: 5, flip: false, lean: 20},
];
/** Mundo de la creación: mismos planos que el piloto, con elevación del terreno, ciclo de cielo y ranuras para añadir elementos. */
export const CWorld: React.FC<CWProps> = ({f, cam, rise = 1, night = 0, dusk = 0, grow = 1, rays = 1, stars = 0, skyX, waterX, groundX, castX, frontX}) => {
  const up = (k: number) => `translate(0,${(1 - rise) * k})`;
  const gg = easeOutBack(clamp(grow));
  return (
    <div style={{position: "absolute", inset: 0, overflow: "hidden"}}>
      <Layer p={P.sky} cam={cam}>
        <Sky frame={f} />
        <rect width={1800} height={1920} fill="url(#g-night)" opacity={night} />
        <rect width={1800} height={1920} fill="#FF8A3C" opacity={dusk * 0.28} style={{mixBlendMode: "multiply"}} />
        <Stars f={f} n={150} w={1800} h={1300} op={stars} seed={9} />
        {skyX}
      </Layer>
      <Layer p={P.far} cam={cam}><g transform={up(1100)}><FarRocks /></g></Layer>
      <Layer p={P.mid} cam={cam}><g transform={up(1300)}><MidRocks /></g></Layer>
      <Layer p={P.water} cam={cam}>
        <rect y={1215} width={1800} height={900} fill="url(#g-water)" opacity={1 - rise} />
        <Water frame={f} />
        {waterX}
      </Layer>
      <Layer p={P.ground} cam={cam}>
        <g transform={up(700)}><Ground /><Reeds x={1180} y={1570} frame={f} /><Reeds x={620} y={1568} frame={f} n={5} /></g>
        {groundX}
      </Layer>
      <Layer p={P.ground} cam={cam}>{castX}</Layer>
      <Layer p={P.flora} cam={cam} blur>
        {FLORA.map((o, i) => (o.k === "agave"
          ? <Agave key={i} x={o.x} y={o.y} s={o.s * gg} frame={f} ph={o.ph} flip={o.flip} />
          : <Palm key={i} x={o.x} y={o.y} s={o.s * gg} frame={f} ph={o.ph} flip={o.flip} lean={(o as any).lean} />))}
        {frontX}
      </Layer>
      <Layer p={P.fx} cam={cam}><Rays frame={f} k={rays} /><Motes frame={f} n={60} /></Layer>
    </div>
  );
};
