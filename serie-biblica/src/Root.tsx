import React from "react";
import {Composition, Still} from "remotion";
import {Pilot} from "./Pilot";
import {Defs} from "./style/Defs";
import {World, LayerId} from "./world/World";
import {Shepherd, Part, PARTS} from "./character/Shepherd";
import {idle} from "./character/pose";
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

export const Root: React.FC = () => (
  <>
    <Composition id="Piloto" component={Pilot} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(T.end * FPS)} />
    <Still id="Capa" component={LayerStill as any} width={1800} height={1920} defaultProps={{layer: "sky" as LayerId, scene: "A" as const, t: 5}} />
    <Still id="ParteRig" component={PartStill as any} width={900} height={900} defaultProps={{part: PARTS[1] as Part}} />
  </>
);
