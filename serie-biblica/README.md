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
