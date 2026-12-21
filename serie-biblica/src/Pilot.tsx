import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {Defs} from "./style/Defs";
import {World} from "./world/World";
import {LightStroke, revealMask} from "./fx/LightStroke";
import {FPS} from "./style/tokens";
import {easeInOut, clamp, sstep} from "./style/rng";
import {T} from "./timing";

export const Grade: React.FC<{warm: number}> = ({warm}) => (
  <svg width={1080} height={1920} style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
    <rect width={1080} height={1920} fill="#FF9A3C" opacity={0.1 + 0.22 * warm} style={{mixBlendMode: "soft-light"}} />
    <rect width={1080} height={1920} fill="url(#g-vig)" />
    <rect width={1080} height={1920} filter="url(#grain)" opacity={0.1} style={{mixBlendMode: "overlay"}} />
  </svg>
);

export const Pilot: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = clamp((t - T.strokeStart) / (T.strokeEnd - T.strokeStart));
  const showB = t >= T.strokeStart;
  const warm = sstep(T.strokeStart, T.strokeEnd, t);
  return (
    <AbsoluteFill style={{background: "#0B1020"}}>
      <Defs seed={1 + (Math.floor(frame / 3) % 4)} />
      <AbsoluteFill><World scene="A" t={t} frame={frame} /></AbsoluteFill>
      {showB && (
        <AbsoluteFill style={{WebkitMaskImage: k < 1 ? revealMask(easeInOut(k), 2) : undefined, WebkitMaskSize: "1080px 1920px"}}>
          <World scene="B" t={t - T.strokeStart} frame={frame} />
        </AbsoluteFill>
      )}
      <Grade warm={warm} />
      <LightStroke k={easeInOut(k) * (k > 0 ? 1 : 0) + (k >= 1 ? (t - T.strokeEnd) * 0.25 : 0)} frame={frame} />
    </AbsoluteFill>
  );
};
