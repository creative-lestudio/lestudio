import React from "react";
import {Defs} from "../style/Defs";
import {C} from "../style/tokens";
import {easeInOut, easeOut, easeOutBack, keys, lerp, noise, sstep, clamp} from "../style/rng";
import {Stars, Nebula, Planet, Ocean, Sun, Moon, mixHex} from "../art/Cosmos";
import {Wisp, Burst} from "../fx/LightStroke";
import {Cloud} from "../art/Sky";
import {Animal, Fish, Splash} from "../art/Creatures";
import {Tree, Flowers} from "../art/Trees";
import {Sheep} from "../art/Sheep";
import {Flock, Petals} from "../art/Particles";
import {Shepherd} from "../character/Shepherd";
import {idle, mix, walk, POSES} from "../character/pose";
import {CWorld} from "../world/CWorld";
import {wordT} from "./timing";

export type SP = {t: number; f: number};
const Screen: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", inset: 0, background: bg}}>{children}</svg>
);
const zoomG = (z: number, cx = 540, cy = 960, dx = 0, dy = 0) => `translate(${cx + dx},${cy + dy}) scale(${z}) translate(${-cx},${-cy})`;

/* 1 · Antes de que existieran las estrellas… Dios ya existía */
const VOID_ROUTE: [number, number][] = [[-120, 1740], [260, 1330], [720, 1520], [940, 1020], [330, 820], [180, 420], [700, 200], [1240, 120]];
export const SceneVacio: React.FC<SP> = ({t, f}) => {
  const head = easeOut(clamp((t - 0.5) / 5.0)), bloom = sstep(4.5, 5.6, t);
  return <Screen bg="#05060F"><rect width={1080} height={1920} fill="url(#g-night)" />
    <g transform={zoomG(1 + 0.12 * (t / 6.5))}><Nebula f={f} /><Stars f={f} />
      <Wisp route={VOID_ROUTE} head={head} tail={0} w={26 + 14 * bloom} frame={f} opacity={0.35 + 0.65 * sstep(0.4, 2.5, t)} glowK={1 + bloom} />
      <circle cx={540} cy={960} r={30 + 380 * bloom} fill="url(#g-sun)" opacity={0.65 * bloom} /></g></Screen>;
};

/* 2 · En el principio, Dios creó los cielos y la tierra */
export const ScenePlaneta: React.FC<SP> = ({t, f}) => {
  const p = easeOut(clamp((t - 5.9) / 4.2)), r = lerp(110, 360, p), cy = lerp(1000, 900, p);
  const form = sstep(8.0, 9.6, t);
  const ring = (a: number) => { const pts: [number, number][] = []; for (let i = 0; i <= 14; i++) { const q = a + (i / 14) * Math.PI * 2; pts.push([540 + Math.cos(q) * r * 1.55, cy + Math.sin(q) * r * 0.45 - Math.sin(q) * 0]); } return pts; };
  return <Screen bg="#05060F"><rect width={1080} height={1920} fill="url(#g-night)" />
    <Nebula f={f + 200} op={0.9} /><Stars f={f} />
    <Planet cx={540} cy={cy} r={r} f={f} form={form} glow={form} />
    <g transform={`rotate(-14,540,${cy})`}><Wisp route={ring(f * 0.01)} head={easeOut(clamp((t - 6.3) / 2.2))} tail={sstep(8.4, 10.0, t) * 0.85} w={22} frame={f} opacity={0.95} /></g></Screen>;
};

/* 3 · Oscuro y vacío; el Espíritu se movía sobre las aguas · ¡Sea la luz! */
export const SceneOceano: React.FC<SP> = ({t, f}) => {
  const burstK = sstep(16.95, 17.5, t) * (1 - sstep(17.6, 19.4, t)), flash = sstep(16.95, 17.4, t) * (1 - sstep(17.5, 18.5, t));
  const light = sstep(17.2, 18.8, t), hz = 1000;
  const wh = easeInOut(clamp((t - 10.0) / 4.8)), wt = sstep(11.5, 14.9, t);
  const bob = Math.sin(f * 0.04) * 14;
  const route: [number, number][] = [[-150, 840], [250, 760], [560, 850], [850, 740], [1230, 830]];
  const antic = sstep(15.3, 17.0, t);
  return <Screen bg="#02030a">
    <g transform={zoomG(1 + 0.07 * clamp((t - 9.4) / 10) + 0.05 * sstep(15.3, 17.0, t), 540, 1000, 0, -20 * sstep(15, 17, t))}>
      <Ocean f={f} light={light} horizon={hz} calm={1 + 0.5 * antic} />
      {/* Espíritu sobre las aguas: cinta + reflejo */}
      <g transform={`translate(0,${bob})`}><Wisp route={route} head={wh} tail={wt} w={20} frame={f} opacity={1 - 0.7 * light} /></g>
      <g transform={`translate(0,${2 * hz + 40 - bob}) scale(1,-1)`} opacity={0.28 * (1 - light)}><Wisp route={route} head={wh} tail={wt} w={20} frame={f} /></g>
      <rect y={hz - 120} width={1080} height={240} fill="url(#g-ray)" opacity={0.12} />
      <circle cx={540} cy={hz} r={10 + 120 * antic} fill="url(#g-sun)" opacity={0.9 * antic * (1 - flash)} />
      <Burst cx={540} cy={hz} k={burstK + 0.35 * light} frame={f} />
    </g>
    <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.9} />
  </Screen>;
};

/* 4 · Primer día: separó la luz de las tinieblas */
export const SceneDia1: React.FC<SP> = ({t, f}) => {
  const e = easeInOut(sstep(19.6, 21.4, t)), sx = lerp(1350, 520, e) + Math.sin(f * 0.05) * 6;
  const poly = (o: number) => `${sx + 200 + o},0 1600,0 1600,1920 ${sx - 200 + o},1920`;
  const edge: [number, number][] = Array.from({length: 9}, (_, i) => [sx + 200 - (i / 8) * 400 + Math.sin(i + f * 0.05) * 10, (i / 8) * 1920 - 0]);
  return <Screen bg="#02030a">
    <Ocean f={f} light={1} horizon={1050} />
    <Burst cx={120} cy={300} k={0.35} frame={f} />
    <clipPath id="nightc"><polygon points={poly(0)} /></clipPath>
    <g clipPath="url(#nightc)"><rect width={1080} height={1920} fill="url(#g-night)" /><Ocean f={f} light={0} horizon={1050} /><Stars f={f} n={120} op={sstep(19.9, 21.0, t)} />
      <Moon cx={860} cy={420} r={0} k={0} /></g>
    <Wisp route={edge} head={1} w={16} frame={f} opacity={sstep(19.5, 20.2, t)} />
  </Screen>;
};

/* 5 · Segundo día: formó el cielo y separó las aguas */
export const SceneDia2: React.FC<SP> = ({t, f}) => {
  const e = easeInOut(sstep(23.0, 25.6, t)), hz = lerp(900, 1260, e);
  const clouds = [[200, 0.0, 1.8], [620, 0.25, 2.1], [930, 0.5, 1.6], [380, 0.75, 1.5], [780, 1.0, 1.9]];
  return <Screen>
    <Ocean f={f} light={1} horizon={hz} calm={0.8} />
    <rect width={1080} height={hz} fill="url(#g-sky)" opacity={0.75 * sstep(23.2, 24.4, t)} />
    {clouds.map(([x, d, s], i) => { const k = easeOut(clamp((t - 23.3 - (d as number) * 0.9) / 2.2)); return <g key={i} opacity={Math.min(1, k * 2)}><Cloud x={(x as number) + Math.sin(f * 0.01 + i) * 18} y={lerp(hz + 40, 260 + i * 190, k)} s={(s as number) * 1.15} seed={i + 3} /></g>; })}
    <Wisp route={[[-100, 880], [220, 420], [540, 230], [860, 420], [1180, 880]]} head={easeOut(clamp((t - 23.6) / 1.6))} tail={sstep(25.4, 26.6, t) * 0.9} w={18} frame={f} />
    <Burst cx={540} cy={hz} k={0.18} frame={f} />
  </Screen>;
};

/* 6 · Tercer día: tierra, mares, árboles y plantas */
const TREES = [{x: 330, t0: 30.4, y: 1585}, {x: 1420, t0: 30.7, y: 1590}, {x: 120, t0: 31.0, y: 1592}, {x: 1640, t0: 31.25, y: 1588}];
const treesAt = (t: number, f: number) => TREES.map((o, i) => <Tree key={i} x={o.x} y={o.y} s={0.62} grow={(t - o.t0) / 0.9} f={f} seed={i + 2} fruit={i % 2 === 0} />);
const flowersAt = (t: number, f: number) => [[250, 1650, 31.5], [520, 1668, 31.65], [1180, 1660, 31.8], [1500, 1652, 31.95], [900, 1690, 32.1]].map(([x, y, t0], i) => <Flowers key={i} x={x as number} y={y as number} grow={(t - (t0 as number)) / 0.8} f={f} seed={i} />);
export const SceneDia3: React.FC<SP> = ({t, f}) => {
  const rise = easeInOut(sstep(26.5, 29.0, t)), grow = sstep(31.2, 32.4, t);
  const splash = (t0: number, x: number) => <Splash x={x} y={1300} k={(t - t0) / 1.4} />;
  return <><CWorld f={f} cam={{cx: 900 + noise(t, 4) * 3, cy: keys(t, [[26, 1000], [32.7, 940]]), z: lerp(1.04, 1.16, sstep(26, 33, t))}} rise={rise} grow={grow} rays={0.8 * sstep(28, 30, t)}
    waterX={<>{splash(26.7, 700)}{splash(27.1, 1250)}{splash(27.5, 420)}{splash(28.0, 1500)}</>} groundX={<>{treesAt(t, f)}{flowersAt(t, f)}</>} /></>;
};

/* 7 · Cuarto día: sol, luna y estrellas */
const SUN = wordT("^sol", 32), MOON = wordT("^luna", 33), STAR = wordT("^estrellas", 34);
export const SceneDia4: React.FC<SP> = ({t, f}) => {
  const sunUp = easeInOut(sstep(SUN - 0.7, SUN + 0.7, t)), sunDown = easeInOut(sstep(MOON - 0.3, MOON + 0.8, t));
  const sy = lerp(1200, 380, sunUp) + sunDown * 800, moonK = easeOut(sstep(MOON - 0.1, MOON + 1.1, t)), stars = sstep(STAR - 0.4, STAR + 0.7, t);
  const night = sstep(MOON - 0.2, STAR + 0.6, t), dusk = sstep(SUN, MOON + 0.4, t) * (1 - night * 0.5);
  return <CWorld f={f} cam={{cx: 900, cy: keys(t, [[31.9, 1060], [35.8, 780]]), z: 1.12}} night={night * 0.95} dusk={dusk} stars={stars} rays={1.2 * (1 - night)} grow={1}
    groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>}
    skyX={<>
      <Sun cx={1010} cy={sy} r={120} f={f} k={sunUp * (1 - sunDown)} />
      <Moon cx={620} cy={lerp(1150, 330, moonK)} r={92} k={moonK} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const tt = (t - (STAR + i * 0.09)) / 0.6; return tt > 0 && tt < 1 ? <g key={i} transform={`translate(${300 + i * 190},${250 + (i * 137) % 600})`} opacity={1 - tt}><path d="M0,-50 L9,-9 L50,0 L9,9 L0,50 L-9,9 L-50,0 L-9,-9 Z" fill="#FFF6C8" transform={`scale(${0.5 + tt * 1.2}) rotate(${tt * 60})`} /></g> : null; })}
    </>} /> ;
};

/* 8 · Quinto día: criaturas en los mares y aves en el cielo */
const JUMPS = [[36.3, 640, "orange", 250, 330], [36.75, 1090, "blue", -240, 380], [37.25, 820, "silver", 260, 300], [37.7, 1230, "orange", -260, 350], [38.1, 560, "blue", 280, 390], [38.55, 980, "silver", -250, 320], [39.0, 760, "orange", 240, 360], [39.4, 1150, "blue", -230, 340]] as const;
export const SceneDia5: React.FC<SP> = ({t, f}) => {
  const fish = JUMPS.map(([t0, x, col, dx, h], i) => { const tt = (t - t0) / 1.0, y0 = 1400 + (i % 3) * 36; return <g key={i}><Splash x={x} y={y0} k={(t - t0) / 1.4} /><Splash x={x + dx} y={y0} k={(tt - 1) / 1.4 * 1.0} /><Fish x={x} y={y0} tt={tt} dx={dx} h={h} s={1.6} col={col as any} /></g>; });
  return <CWorld f={f} cam={{cx: 880 + noise(t, 2) * 4, cy: keys(t, [[35.6, 1180], [40.5, 1130]]), z: lerp(1.3, 1.22, sstep(35.6, 40.5, t))}} groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>}
    waterX={<>{fish}</>} skyX={<><Flock frame={f} t={t} t0={38.3} y0={620} /><Flock frame={f} t={t} t0={39.0} y0={420} /></>} rays={1} />;
};

/* 9 · Sexto día: animales de la tierra (desfile) */
const PARADE = [
  {k: "giraffe", e: 39.7, x0: 90, y: 1588, s: 0.85, v: 175}, {k: "lion", e: 40.2, x0: 70, y: 1606, s: 0.95, v: 175},
  {k: "deer", e: 40.7, x0: 70, y: 1620, s: 0.95, v: 175}, {k: "sheep", e: 41.2, x0: 70, y: 1636, s: 1.0, v: 175},
] as const;
const parade = (t: number, f: number, off = 0) => PARADE.map((a, i) => {
  const dist = Math.max(0, t - a.e) * a.v, x = a.x0 + dist + off;
  const ph = (dist / 105) * Math.PI * 2, amp = 1;
  return a.k === "sheep" ? <Sheep key={i} x={x} y={a.y} s={a.s} phase={ph} amp={amp} frame={f} /> : <Animal key={i} kind={a.k as any} x={x} y={a.y} s={a.s} phase={ph} amp={amp} f={f} />;
});
export const SceneDia6: React.FC<SP> = ({t, f}) => (
  <CWorld f={f} cam={{cx: lerp(760, 1020, sstep(39.6, 43.4, t)), cy: 1230, z: 1.18}} groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>} castX={parade(t, f)} rays={1} />
);

/* 10 · Pero aún faltaba algo muy especial */
export const SceneFalta: React.FC<SP> = ({t, f}) => {
  const beam = easeInOut(sstep(42.9, 44.6, t)), dim = 0.5 * sstep(42.6, 44.2, t);
  const gather: [number, number][] = Array.from({length: 9}, (_, i) => [900 + Math.cos(i * 0.9) * (260 - i * 26), 1180 + Math.sin(i * 0.9) * (130 - i * 10) - i * 14]);
  return <div style={{position: "absolute", inset: 0}}>
    <CWorld f={f} cam={{cx: lerp(1000, 900, sstep(42.4, 45.5, t)), cy: lerp(1180, 1260, sstep(42.4, 45.5, t)), z: lerp(1.15, 1.45, easeInOut(sstep(42.4, 45.6, t)))}} dusk={0.35} grow={1}
      groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>}
      castX={<><ellipse cx={900} cy={1596} rx={170 * beam} ry={28 * beam} fill="#FFF3C4" opacity={0.85 * beam} filter="url(#soft)" />
        <polygon points="780,-100 1020,-100 1120,1600 680,1600" fill="url(#g-ray)" opacity={beam} style={{mixBlendMode: "screen"}} />
        <ellipse cx={900} cy={900} rx={160} ry={520} fill="#fff" opacity={0.25 * beam} filter="url(#soft)" />
        <Wisp route={gather} head={easeOut(sstep(43.2, 44.8, t))} tail={0} w={14} frame={f} opacity={beam} /></>} />
    <svg width={1080} height={1920} style={{position: "absolute", inset: 0}}><rect width={1080} height={1920} fill="#0B1020" opacity={dim} /></svg>
  </div>;
};

/* 11 · Dios creó al ser humano a su imagen y semejanza */
const HUM = wordT("^humano", 45), IMG = wordT("^imagen", 46);
const personPose = (t: number, look: number) => mix(idle(t, {lookX: 0.4 * look}), {...POSES.wonder, fSh: 8, fEl: 14, head: 0, lookY: 0.1, lean: 0, smile: 0.9, mouth: 0, eye: 1, nSh: 14, nEl: 24}, 0.6);
const People: React.FC<{t: number; f: number; tIn: number; ax?: number; ex?: number}> = ({t, f, tIn, ax = 830, ex = 1050}) => {
  const op = sstep(tIn, tIn + 1.1, t), glow = (1 - sstep(tIn + 0.9, tIn + 2.2, t));
  return <>
    <ellipse cx={(ax + ex) / 2} cy={1596} rx={260} ry={34} fill="#FFF3C4" opacity={0.7 * op} filter="url(#soft)" />
    <Shepherd pose={personPose(t, 1)} x={ax} y={1600} outfit="adam" frame={f} opacity={op} staff={false} />
    <Shepherd pose={personPose(t + 0.7, 1)} x={ex} y={1600} outfit="eve" flip frame={f + 9} opacity={op} staff={false} />
    <ellipse cx={(ax + ex) / 2} cy={1330} rx={260} ry={400} fill="#fff" opacity={0.75 * glow * op} filter="url(#soft)" style={{mixBlendMode: "screen"}} />
  </>;
};
export const SceneHumanos: React.FC<SP> = ({t, f}) => {
  const ring = easeOut(clamp((t - IMG) / 1.2));
  return <div style={{position: "absolute", inset: 0}}>
    <CWorld f={f} cam={{cx: 940, cy: lerp(1260, 1190, sstep(44.8, 49, t)), z: lerp(1.45, 1.9, easeInOut(sstep(44.8, 49.0, t)))}} dusk={0.2} groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>}
      castX={<><polygon points="800,-200 1100,-200 1260,1620 640,1620" fill="url(#g-ray)" opacity={0.65} style={{mixBlendMode: "screen"}} />
        <People t={t} f={f} tIn={HUM - 0.4} />
        {ring > 0 && ring < 1 && <ellipse cx={940} cy={1350} rx={120 + 460 * ring} ry={(120 + 460 * ring) * 0.9} fill="none" stroke={C.stroke} strokeWidth={14 * (1 - ring) + 2} opacity={1 - ring} filter="url(#glow)" />}</>}
      rays={1.4} />
  </div>;
};

/* 12 · Hombre y mujer los creó */
export const SceneHM: React.FC<SP> = ({t, f}) => (
  <div style={{position: "absolute", inset: 0}}>
    <CWorld f={f} cam={{cx: keys(t, [[48.4, 940], [51, 960]]) + noise(t, 6) * 3, cy: keys(t, [[48.4, 1220], [51, 1170]]), z: lerp(2.05, 2.35, easeInOut(sstep(48.4, 51.3, t)))}} dusk={0.15} groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>}
      castX={<People t={t} f={f} tIn={0} />} rays={1.5} />
    <svg width={1080} height={1920} style={{position: "absolute", inset: 0}}><Petals frame={f} n={26} /></svg>
  </div>
);

/* 13 · Y vio Dios que todo era bueno en gran manera */
const BUENO = wordT("^bueno", 52);
export const SceneBueno: React.FC<SP> = ({t, f}) => {
  const pulse = Math.exp(-Math.pow((t - BUENO - 0.1) / 0.5, 2)), s2 = sstep(50.5, 55.5, t);
  const jump = [[51.0, 560, "orange", 240, 330], [52.0, 1180, "blue", -230, 360], [53.1, 740, "silver", 250, 320]] as const;
  const fish = jump.map(([t0, x, col, dx, h], i) => <g key={i}><Splash x={x} y={1400} k={(t - t0) / 1.4} /><Splash x={x + dx} y={1400} k={(t - t0 - 1) / 1.4} /><Fish x={x} y={1400} tt={(t - t0) / 1} dx={dx} h={h} s={1.1} col={col as any} /></g>);
  return <div style={{position: "absolute", inset: 0}}>
    <CWorld f={f} cam={{cx: 900, cy: lerp(1200, 940, easeInOut(s2)), z: lerp(1.38, 1.0, easeInOut(s2))}} grow={1} rays={1.3 + pulse}
      groundX={<>{treesAt(99, f)}{flowersAt(99, f)}</>} waterX={fish}
      skyX={<><Flock frame={f} t={t} t0={50.8} y0={560} /><Flock frame={f} t={t} t0={52.4} y0={380} /></>}
      castX={<>
        <Animal kind="giraffe" x={250} y={1588} s={0.85} phase={f * 0.04} amp={0.04} f={f} />
        <Animal kind="lion" x={520} y={1606} s={0.95} phase={0} amp={0} f={f} />
        <Animal kind="deer" x={1330} y={1620} s={0.95} phase={0} amp={0} f={f} flip />
        <Sheep x={1560} y={1640} s={1.0} frame={f} flip />
        <Shepherd pose={personPose(t, 1)} x={840} y={1600} outfit="adam" frame={f} staff={false} />
        <Shepherd pose={personPose(t + 0.7, 1)} x={1040} y={1600} outfit="eve" flip frame={f + 9} staff={false} />
      </>} />
    <svg width={1080} height={1920} style={{position: "absolute", inset: 0, mixBlendMode: "screen"}}><rect width={1080} height={1920} fill="#FFE9A8" opacity={0.4 * pulse} />
      {pulse > 0.05 && Array.from({length: 14}, (_, i) => { const a = i * 1.7, d = 140 + (1 - pulse) * 520; return <circle key={i} cx={540 + Math.cos(a) * d * (0.6 + (i % 4) * 0.2)} cy={820 + Math.sin(a) * d} r={6 + (i % 3) * 3} fill="#FFF6C8" opacity={pulse} />; })}</svg>
  </div>;
};

/* 14 · Así comienza nuestra historia… un Dios creador y una creación llena de propósito */
const PROP = wordT("^propósito", 59);
export const SceneCierre: React.FC<SP> = ({t, f}) => {
  const p = easeInOut(clamp((t - 54.6) / 3.2)), r = lerp(230, 330, p), cy = lerp(1000, 880, p);
  const orbit = (a: number) => { const pts: [number, number][] = []; for (let i = 0; i <= 14; i++) { const q = a + (i / 14) * Math.PI * 2; pts.push([540 + Math.cos(q) * r * 1.6, cy + Math.sin(q) * r * 0.5]); } return pts; };
  const bloom = Math.exp(-Math.pow((t - PROP - 0.2) / 0.6, 2));
  return <Screen bg="#05060F"><rect width={1080} height={1920} fill="url(#g-night)" />
    <Nebula f={f + 400} /><Stars f={f} n={200} />
    <Planet cx={540} cy={cy} r={r} f={f} form={1} glow={0.8 + bloom} />
    <g transform={`rotate(-16,540,${cy})`}><Wisp route={orbit(f * 0.012)} head={easeOut(clamp((t - 55.2) / 2.0))} tail={0} w={20 + 10 * bloom} frame={f} glowK={1 + bloom} /></g>
    <circle cx={540} cy={cy} r={r * (1.5 + 0.6 * bloom)} fill="url(#g-sun)" opacity={0.55 * bloom} /></Screen>;
};

export const SCENE_MAP: Record<string, React.FC<SP>> = {
  vacio: SceneVacio, planeta: ScenePlaneta, oceano: SceneOceano, dia1: SceneDia1, dia2: SceneDia2, dia3: SceneDia3, dia4: SceneDia4,
  dia5: SceneDia5, dia6: SceneDia6, falta: SceneFalta, humanos: SceneHumanos, hombremujer: SceneHM, bueno: SceneBueno, cierre: SceneCierre,
};
