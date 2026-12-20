// Exporta cada plano del escenario y cada pieza del rig como PNG transparente (para animar en Remotion o editar en otro programa).
// Uso: REMOTION_BROWSER=/ruta/chromium node scripts/export_layers.mjs [A|B] [t]
import {bundle} from "@remotion/bundler";
import {renderStill, selectComposition} from "@remotion/renderer";
import {mkdirSync} from "fs";
import path from "path";
const scene = process.argv[2] ?? "A", t = Number(process.argv[3] ?? 5);
const LAYERS = ["sky", "far", "mid", "water", "ground", "cast", "flora", "fx"];
const PARTS = ["shadow", "legFar", "torso", "armFar", "staff", "legNear", "head", "armNear"];
const browserExecutable = process.env.REMOTION_BROWSER;
const serveUrl = await bundle({entryPoint: path.resolve("src/index.ts")});
mkdirSync("layers/escenario", {recursive: true}); mkdirSync("layers/pastor", {recursive: true});
for (const layer of LAYERS) {
  const comp = await selectComposition({serveUrl, id: "Capa", inputProps: {layer, scene, t}, browserExecutable});
  await renderStill({composition: comp, serveUrl, output: `layers/escenario/${scene}_${LAYERS.indexOf(layer)}_${layer}.png`, inputProps: {layer, scene, t}, imageFormat: "png", browserExecutable});
  console.log("capa", layer);
}
for (const part of PARTS) {
  const comp = await selectComposition({serveUrl, id: "ParteRig", inputProps: {part}, browserExecutable});
  await renderStill({composition: comp, serveUrl, output: `layers/pastor/${PARTS.indexOf(part)}_${part}.png`, inputProps: {part}, imageFormat: "png", browserExecutable});
  console.log("pieza", part);
}
