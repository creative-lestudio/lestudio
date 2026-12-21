import tr from "../../audio/transcripcion.json";
export type Word = {w: string; s: number; e: number};
export const SEGMENTS = tr as {start: number; end: number; text: string; words: {w: string; s: number; e: number}[]}[];
export const WORDS: Word[] = SEGMENTS.flatMap((s) => s.words);
/** Escenas: `start` = inicio de la transición de entrada (el trazo luminoso empieza en el silencio entre frases). */
export const TW = 0.9; // duración de la transición
export const SCENES = [
  {id: "vacio", start: 0}, {id: "planeta", start: 5.74}, {id: "oceano", start: 9.4}, {id: "dia1", start: 19.18},
  {id: "dia2", start: 22.88}, {id: "dia3", start: 26.0}, {id: "dia4", start: 31.96}, {id: "dia5", start: 35.66},
  {id: "dia6", start: 39.58}, {id: "falta", start: 42.44}, {id: "humanos", start: 44.86}, {id: "hombremujer", start: 48.46},
  {id: "bueno", start: 50.44}, {id: "cierre", start: 54.62},
] as const;
export const AUDIO_DUR = 60.84;
export const TOTAL = 61.0;
/** Tiempo de la primera palabra que coincide (tras `after`). */
export const wordT = (re: string, after = 0) => WORDS.find((w) => w.s >= after && new RegExp(re, "i").test(w.w))?.s ?? after;
