import React from "react";
import {continueRender, delayRender} from "remotion";
import "@fontsource/oswald/600.css";
import {SEGMENTS, Word} from "./timing";

type Chunk = {s: number; e: number; words: Word[]};
const chunks: Chunk[] = [];
for (const seg of SEGMENTS) {
  let cur: Word[] = [];
  const flush = () => { if (cur.length) { chunks.push({s: cur[0].s, e: cur[cur.length - 1].e, words: cur}); cur = []; } };
  seg.words.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (cur.length >= 4 || len > 21 || /[.!?,]$/.test(w.w)) flush();
  });
  flush();
}
export const Subtitles: React.FC<{t: number}> = ({t}) => {
  const [h] = React.useState(() => delayRender("fuente"));
  React.useEffect(() => { document.fonts.load("600 80px Oswald").then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
  const i = chunks.findIndex((c, k) => t >= c.s - 0.08 && t < Math.max(c.e + 0.25, chunks[k + 1] ? Math.min(chunks[k + 1].s - 0.08, c.e + 0.6) : c.e + 0.6));
  if (i < 0) return null;
  const c = chunks[i], fade = Math.min(1, (t - (c.s - 0.08)) / 0.12);
  return (
    <>
      <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(to top, rgba(8,10,28,0.62), rgba(8,10,28,0))"}} />
      <div style={{position: "absolute", left: 90, right: 90, top: 1330, height: 240, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: "0 22px", opacity: fade, transform: `translateY(${(1 - fade) * 14}px)`}}>
        {c.words.map((w, k) => {
          const on = t >= w.s && t < w.e + 0.05, done = t >= w.e;
          return <span key={k} style={{fontFamily: "Oswald, sans-serif", fontWeight: 600, fontSize: 86, lineHeight: 1.12, color: on ? "#FFD35E" : "#fff", opacity: done || on ? 1 : 0.92,
            WebkitTextStroke: "11px #1B1230", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(20,10,40,0.35)", display: "inline-block", transform: on ? "scale(1.07)" : "none"}}>{w.w}</span>;
        })}
      </div>
    </>
  );
};
