import React from "react";
export type Cam = {cx: number; cy: number; z: number};
/** Un plano del mundo (1800×1920). p = paralaje: 0 lejano (casi fijo) … 1 plano de acción … >1 primer plano. */
export const Layer: React.FC<{p: number; cam: Cam; raw?: boolean; blur?: boolean; children: React.ReactNode}> = ({p, cam, raw, blur, children}) => {
  const s = 1 + (cam.z - 1) * p;
  const cx = 900 + (cam.cx - 900) * p, cy = 960 + (cam.cy - 960) * p;
  return (
    <svg width={1800} height={1920} viewBox="0 0 1800 1920"
      style={{position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", filter: blur ? "url(#defocus)" : undefined,
        transform: raw ? undefined : `translate(${540 - cx * s}px, ${960 - cy * s}px) scale(${s})`}}>
      {children}
    </svg>
  );
};
