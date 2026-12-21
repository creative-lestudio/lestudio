import React from "react";
import {Layer, Cam} from "./Layer";
import {Sky} from "../art/Sky";
import {FarRocks, MidRocks, Ground} from "../art/Rocks";
import {Water} from "../art/Water";
import {Agave, Palm, Reeds} from "../art/Flora";
import {Sheep} from "../art/Sheep";
import {Motes, Rays, Birds} from "../art/Particles";
import {Shepherd} from "../character/Shepherd";
import {idle, mix, walk, REST} from "../character/pose";
import {clamp, easeInOut, keys, noise, sstep} from "../style/rng";

export type LayerId = "sky" | "far" | "mid" | "water" | "ground" | "cast" | "flora" | "fx";
export const LAYER_IDS: LayerId[] = ["sky", "far", "mid", "water", "ground", "cast", "flora", "fx"];
export const PARALLAX: Record<LayerId, number> = {sky: 0.05, far: 0.25, mid: 0.5, water: 0.7, ground: 0.85, cast: 0.85, flora: 1.35, fx: 1.1};

const GROUND_Y = 1600;
const STRIDE = 460; // px por ciclo de marcha → sin patinar

/** Trayectoria del pastor en la escena A: entra por la izquierda, camina y se detiene junto al estanque. */
const shepX = (t: number) => 250 + 720 * easeInOut(clamp((t - 1.8) / 2.8));

export function cameraA(t: number): Cam {
  return {cx: keys(t, [[0, 1040], [3, 980], [6.4, 930]]) + noise(t, 3) * 3, cy: keys(t, [[0, 940], [6.4, 1010]]) + noise(t, 8) * 2, z: 1 + 0.2 * easeInOut(clamp(t / 7))};
}
export function cameraB(t: number): Cam {
  return {cx: 990 + noise(t, 2) * 3, cy: keys(t, [[0, 1290], [4.5, 1190]]) + noise(t, 5) * 2, z: 2.2 + 0.45 * easeInOut(clamp(t / 5))};
}

const Cast: React.FC<{scene: "A" | "B"; t: number; frame: number; only?: string}> = ({scene, t, frame}) => {
  if (scene === "A") {
    const x = shepX(t), dx = (shepX(t + 0.02) - shepX(t - 0.02)) / 0.04; // px/s
    const amp = sstep(10, 190, Math.abs(dx));
    const phase = ((x - 250) / STRIDE) * Math.PI * 2;
    let p = idle(t);
    p = walk(phase, amp, p);
    // asombro: mira al arco y señala
    const w = sstep(4.7, 5.5, t) * (1 - sstep(6.8, 7.2, t));
    p = mix(p, {lookY: -1, lookX: 0.7, head: -9, brow: 7, browTilt: -6, mouth: 0.55 * sstep(5.0, 5.6, t), smile: 0.9, fSh: 118 + Math.sin(t * 7) * 2, fEl: 4, eye: 1.15, lean: -3}, w);
    const sx = shepX(t - 0.6) - 190, sdx = (shepX(t - 0.58) - shepX(t - 0.62)) / 0.04;
    const sph = ((sx - 60) / 300) * Math.PI * 2;
    return <>
      <Sheep x={sx} y={GROUND_Y + 38} s={0.9} phase={sph} amp={sstep(10, 190, Math.abs(sdx))} head={sstep(5.2, 5.9, t) * 0.55} frame={frame} />
      <Shepherd pose={p} x={x} y={GROUND_Y} frame={frame} />
    </>;
  }
  // Escena B: plano de asombro y risa, la oveja le empuja con el hocico
  const ex = sstep(0.2, 0.9, t);
  const laugh = sstep(2.0, 2.4, t) * (0.5 + 0.5 * Math.sin(t * 14));
  const p = idle(t + 0.3, {lookY: keys(t, [[0, -1], [1.8, -0.9], [2.4, 0.2]]), lookX: 0.6, head: keys(t, [[0, -10], [1.8, -8], [2.4, 4]]), brow: 6 * (1 - sstep(2, 2.5, t)), browTilt: -5,
    mouth: 0.15 + 0.5 * ex * (1 - sstep(1.9, 2.1, t)) + 0.55 * laugh, smile: 1, eye: keys(t, [[0, 1.1], [2.0, 1.1], [2.5, 0.55]]), fSh: keys(t, [[0, 10], [0.8, 150], [3.0, 155], [3.8, 20]]) + Math.sin(t * 9) * 3 * sstep(0.8, 1.2, t) * (1 - sstep(3, 3.6, t)), fEl: 8, lean: keys(t, [[0, -2], [2.2, -5], [2.7, 4]])});
  return <>
    <Sheep x={780} y={GROUND_Y + 38} s={0.95} frame={frame} head={sstep(1.6, 2.4, t) * 0.2} />
    <Shepherd pose={p} x={960} y={GROUND_Y} frame={frame} />
  </>;
};

export const World: React.FC<{scene: "A" | "B"; t: number; frame: number; cam?: Cam; only?: LayerId; raw?: boolean}> = ({scene, t, frame, cam, only, raw}) => {
  const c = cam ?? (scene === "A" ? cameraA(t) : cameraB(t));
  const on = (id: LayerId) => !only || only === id;
  const P = PARALLAX;
  const warm = scene === "B";
  return (
    <div style={{position: "absolute", inset: 0, overflow: "hidden", width: raw ? 1800 : undefined, height: raw ? 1920 : undefined}}>
      {on("sky") && <Layer p={P.sky} cam={c} raw={raw}><Sky frame={frame + (scene === "B" ? 400 : 0)} /><Birds frame={frame} /></Layer>}
      {on("far") && <Layer p={P.far} cam={c} raw={raw}><FarRocks /></Layer>}
      {on("mid") && <Layer p={P.mid} cam={c} raw={raw}><MidRocks /></Layer>}
      {on("water") && <Layer p={P.water} cam={c} raw={raw}><Water frame={frame} /></Layer>}
      {on("ground") && <Layer p={P.ground} cam={c} raw={raw}><Ground /><Reeds x={1180} y={1570} frame={frame} /><Reeds x={620} y={1568} frame={frame} n={5} /></Layer>}
      {on("cast") && <Layer p={P.ground} cam={c} raw={raw}><Cast scene={scene} t={t} frame={frame} /></Layer>}
      {on("flora") && <Layer p={P.flora} cam={c} raw={raw} blur>
        <Agave x={110} y={1960} s={1.25} frame={frame} ph={0} />
        <Palm x={1560} y={1990} s={1.1} frame={frame} ph={2} lean={-30} flip />
        <Agave x={1500} y={2030} s={0.9} frame={frame} ph={4} flip />
        <Palm x={820} y={2060} s={0.8} frame={frame} ph={5} lean={20} />
      </Layer>}
      {on("fx") && <Layer p={P.fx} cam={c} raw={raw}><Rays frame={frame} k={warm ? 1.4 : 1} /><Motes frame={frame} n={warm ? 90 : 60} /></Layer>}
    </div>
  );
};
