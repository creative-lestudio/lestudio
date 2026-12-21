import React from "react";
import {Composition, Still} from "remotion";
import {Pilot} from "./Pilot";
import {Episodio} from "./Episodio";
import {TOTAL} from "./episode/timing";
import {Defs} from "./style/Defs";
import {World, LayerId} from "./world/World";
import {Shepherd, Part, PARTS} from "./character/Shepherd";
import {idle, mix, POSES, REST} from "./character/pose";
import {FPS} from "./style/tokens";
import {T} from "./timing";

const LayerStill: React.FC<{layer: LayerId; scene: "A" | "B"; t: number}> = ({layer, scene, t}) => (
  <div style={{width: 1800, height: 1920, position: "relative"}}>
    <Defs />
    <World scene={scene} t={t} frame={Math.round(t * FPS)} only={layer} raw cam={{cx: 900, cy: 960, z: 1}} />
  </div>
);
const PartStill: React.FC<{part: Part}> = ({part}) => (
  <svg width={900} height={900} viewBox="-450 -700 900 900"><Defs /><Shepherd pose={idle(0, {nSh: 14, fSh: 24})} only={[part]} /></svg>
);

const FaceStill: React.FC = () => (
  <svg width={1800} height={700} viewBox="0 0 1800 700" style={{background: "#F3EDE2"}}>
    <Defs />
    {Object.keys(POSES).map((n, i) => (
      <g key={n} transform={`translate(${150 + i * 290},${340 + 484 * 2.2}) scale(2.2)`}>
        <Shepherd pose={mix(idle(1.3), {...POSES[n], lean: 0, head: (POSES[n].head ?? 0) * 0.6}, 1)} only={["head"]} frame={40 + i * 7} />
      </g>
    ))}
  </svg>
);
const NAMES = Object.keys(POSES);
const SheetStill: React.FC<{zoom?: number; face?: boolean}> = ({zoom = 1, face}) => (
  <svg width={1800} height={face ? 1000 : 1000} viewBox="0 0 1800 1000" style={{background: "#F3EDE2"}}>
    <Defs />
    {NAMES.map((n, i) => {
      const p = mix(idle(1.3), POSES[n], 1);
      return face
        ? <g key={n} transform={`translate(${150 + i * 300},${120 + 330 * 2.0}) scale(1)`}><g transform={`translate(0,0)`}><g transform="translate(-70,-1000) scale(2.0)"><Shepherd pose={p} x={70} y={1000 / 2 + 0} frame={40} /></g></g></g>
        : <Shepherd key={n} pose={p} x={170 + i * 290} y={900} frame={40 + i * 7} scale={1.15} flip={i % 2 === 1 && false} />;
    })}
  </svg>
);
export const Root: React.FC = () => (
  <>
    <Composition id="Piloto" component={Pilot} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(T.end * FPS)} />
    <Composition id="Episodio" component={Episodio} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} />
    <Composition id="EpisodioSinSubs" component={Episodio} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} defaultProps={{subs: false}} />
    <Still id="Capa" component={LayerStill as any} width={1800} height={1920} defaultProps={{layer: "sky" as LayerId, scene: "A" as const, t: 5}} />
    <Still id="HojaPastor" component={SheetStill as any} width={1800} height={1000} />
    <Still id="CarasPastor" component={FaceStill as any} width={1800} height={700} />
    <Still id="ParteRig" component={PartStill as any} width={900} height={900} defaultProps={{part: PARTS[1] as Part}} />
  </>
);
