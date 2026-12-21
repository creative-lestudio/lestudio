import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {Defs} from "./style/Defs";
import {Grade} from "./Pilot";
import {LightStroke, revealMask} from "./fx/LightStroke";
import {FPS} from "./style/tokens";
import {clamp, easeInOut, sstep} from "./style/rng";
import {SCENES, TW, TOTAL} from "./episode/timing";
import {SCENE_MAP} from "./episode/scenes";
import {Subtitles} from "./episode/Subtitles";

export const Episodio: React.FC<{subs?: boolean}> = ({subs = true}) => {
  const f = useCurrentFrame(), t = f / FPS;
  let i = 0;
  SCENES.forEach((s, k) => { if (t >= s.start) i = k; });
  const nxt = SCENES[i + 1], inTr = nxt && t >= nxt.start && t < nxt.start + TW;
  const k = inTr ? clamp((t - nxt.start) / TW) : 0;
  // la escena i+1 ya es la actual cuando t ≥ start; mientras dure la transición, la anterior sigue debajo
  const cur = SCENES[i], prev = i > 0 && t < cur.start + TW ? SCENES[i - 1] : null;
  const kk = prev ? clamp((t - cur.start) / TW) : 1;
  const Cur = SCENE_MAP[cur.id], Prev = prev ? SCENE_MAP[prev.id] : null;
  const fadeIn = sstep(0, 0.5, t), fadeOut = 1 - sstep(TOTAL - 0.6, TOTAL, t);
  const warm = 0.3;
  return (
    <AbsoluteFill style={{background: "#05060F"}}>
      <Defs seed={1 + (Math.floor(f / 3) % 4)} />
      {Prev && <AbsoluteFill><Prev t={t} f={f} /></AbsoluteFill>}
      <AbsoluteFill style={prev && kk < 1 ? {WebkitMaskImage: revealMask(easeInOut(kk), 2 + (i % 3), i), WebkitMaskSize: "1080px 1920px"} : undefined}>
        <Cur t={t} f={f} />
      </AbsoluteFill>
      <Grade warm={warm} />
      {prev && kk < 1.3 && <LightStroke k={easeInOut(Math.min(1, kk)) + Math.max(0, kk - 1)} frame={f} variant={i} />}
      {subs && <Subtitles t={t} />}
      <AbsoluteFill style={{background: "#000", opacity: Math.max(1 - fadeIn, 1 - fadeOut)}} />
    </AbsoluteFill>
  );
};
