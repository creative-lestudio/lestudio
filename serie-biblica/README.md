# Serie bíblica — proyecto Remotion (piloto)

Estilo 2D ilustrado por capas, basado en `reference/`. Ver `docs/BIBLIA_DE_ESTILO.md`.

```bash
npm install
export REMOTION_BROWSER=/ruta/a/chromium   # solo si Remotion no encuentra navegador
npm run studio                              # previsualizar
npm run render                              # out/piloto.mp4 (1080x1920, 30 fps)
npm run layers                              # PNG transparentes por capa y por pieza → layers/
```
Estructura: `src/style` (paleta, filtros, geometría) · `src/art` (cielo, rocas, agua, flora, oveja, partículas) · `src/character` (rig del pastor + poses)
· `src/fx/LightStroke.tsx` (transición) · `src/world` (capas con paralaje) · `src/timing.ts` (marcadores; se sustituyen por los de la voz ElevenLabs).
Para un nuevo episodio: crear escenas nuevas en `src/world` reutilizando `Layer`, `Defs`, el rig y la transición.

## Episodio 1 — La Creación
```bash
python3 scripts/make_audio.py                      # música + efectos + mezcla (necesita audio/voz.mp3)
# render en 3 tramos en paralelo (CPU sin GPU):
for r in "0 609" "610 1219" "1220 1829"; do set -- $r; npx remotion render src/index.ts Episodio out/parts/p$1.mp4 --frames=$1-$2 --concurrency 1 & done; wait
# unir y mezclar con la voz:
printf "file 'parts/p0.mp4'\nfile 'parts/p610.mp4'\nfile 'parts/p1220.mp4'\n" > out/list.txt
ffmpeg -f concat -safe 0 -i out/list.txt -vf format=yuv420p -c:v libx264 -crf 17 -r 30 out/video_mudo.mp4
ffmpeg -i out/video_mudo.mp4 -i audio/mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/Creacion.mp4
```
Composición `Episodio` (con subtítulos) y `EpisodioSinSubs`. Subtítulos `.srt` en `audio/subtitulos.srt`.
