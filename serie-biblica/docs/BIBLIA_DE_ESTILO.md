# Serie bíblica — Biblia de estilo (v0.1)

Referencias principales: `reference/personaje-hoja.webp` (hoja de personaje) y `reference/escenario-canon-oasis.webp` (escenario).
Público: niños y adolescentes, también atractivo para adultos. Mezcla: novela gráfica + aventura cinematográfica + ilustración contemporánea.

## 1. Qué se toma de cada referencia
**Personaje (hoja):** proporciones de adolescente (cabeza ligeramente grande, ~6,5 cabezas), pelo oscuro ondulado y despeinado,
túnica corta de manga corta en crema-salvia, faja verde con cola, muñequeras de cuero, sandalias, cayado con brote vivo; poses con
mucha **actuación** (risa, susto, esfuerzo, ternura con el animal); bordes deshilachados lavanda en la ropa; contorno suave que
cambia de grosor, sombras pintadas, sin línea negra dura.
**Escenario (cañón/oasis):** cielo azul saturado, rocas rojo-naranja con **facetas amarillas de luz** y vetas, arco natural y roca en
equilibrio al fondo, agua turquesa luminosa, plantas violeta-azuladas en primer plano que enmarcan, suelo violeta oscuro. Gran escala,
profundidad por planos (lejano claro y brumoso → primer plano oscuro y desenfocado).

## 2. Paleta (en `src/style/tokens.ts`)
| Uso | Colores |
|---|---|
| Cielo | #4FB0E8 → #76C6EF → #A9DDF2 → #D6EEF4 |
| Roca | luz #F6D78C / #F0B873 · medio #E59A62 / #C4766B · profundo #B2524C · sombra #7A3446 · #56202F |
| Agua | #7FE3F2 · #36C3E6 · #1E8FC4 · espuma #EAFBFF |
| Primer plano | violeta #6A3FB0 → #2D1F3B, hojas verdes #79C96A / #2F6B3F |
| Piel/pelo | #B07650 (luz #C98E64, sombra #865E4F) · pelo #2A1C1A |
| Ropa | túnica #DADDCD (sombra #A9B19D) · faja #617D66 · cuero #7A4A38 |
| Contorno | #2B1B22 (marrón-violeta; nunca negro puro) |
| **Trazo luminoso** | núcleo #FFE9A8 · brillo #FFC857 · centro blanco |

Reglas de luz: luz cálida desde arriba-derecha (sol alto a la derecha); caras iluminadas en amarillo-arena, sombras en granate-violeta (no gris).

## 3. Trazo y acabado
- **Contorno orgánico**: filtro `#ink` (ruido + desplazamiento) → línea irregular "viva"; cambia de semilla cada 3 fotogramas ("línea que hierve").
- **Pincelada de fondo**: filtro `#paint` (bordes ligeramente irregulares) en rocas, suelo y agua.
- Sombras **pintadas**: degradados suaves + facetas planas de luz/sombra; nada de sombreado vectorial plano.
- Grano de papel y viñeta en pantalla (`Grade`). Primer plano desenfocado (`#defocus`) para profundidad.

## 4. Transición firma: el trazo luminoso
Una pincelada dorada con estela, hebras, chispas y punta brillante recorre la pantalla en S; **su recorrido pinta la escena siguiente** (máscara
con borde pintado). Duración 1,4–1,8 s. Componente: `src/fx/LightStroke.tsx`. Úsala en cada cambio de escenario, nunca como adorno suelto.

## 5. Personajes (rig `src/character/`)
Original, no copia: joven pastor. Rig 2D articulado en SVG con cinemática directa: cadera, torso, cabeza, brazos de 2 segmentos, piernas de 2 segmentos.
Cara: ojos con iris/brillo y parpadeo, cejas (alzar/inclinar), boca con 3 estados (cerrada/sonrisa/abierta con dientes y lengua), mirada X/Y.
Ropa: túnica con vuelo, faja con cola que se mece, flecos. Marcha por **distancia recorrida** (sin patinar). Poses en `pose.ts` (`idle`, `walk`, `mix`).
Cada pieza se puede exportar sola (`only=["head"]`…). Nuevos personajes: misma escala (520 u de alto), mismos grosores de contorno y paleta de piel/ropa ampliada.
Animales: `Sheep.tsx` (lana por círculos con doble pasada de tinta, patas por fase, parpadeo, oreja).

**v0.2 del pastor** — túnica que cubre los muslos (con pliegues, sombra y flecos), miembros con volumen (pantorrilla/antebrazo), manos con dedos, ojos grandes con brillo doble,
pelo de mechones redondeados (no pinchos), cayado en la **mano cercana** y mano lejana libre para gesticular (señalar, saludar, celebrar). Poses de actuación en `POSES`
(`neutral, laugh, scared, determined, wonder, sad, cheer`). Hojas de control: `npx remotion still src/index.ts HojaPastor` y `CarasPastor`.
Limitación conocida: el cuerpo es de perfil (3/4 solo en cabeza); las poses frontales/de espaldas y agachado/sentado están pendientes.

## 6. Capas por escena (1800×1920 px, mismo encuadre → alinean siempre)
`0 sky · 1 far · 2 mid · 3 water · 4 ground · 5 cast · 6 flora · 7 fx` con paralaje 0.05 / 0.25 / 0.5 / 0.7 / 0.85 / 0.85 / 1.35 / 1.1.
`npm run layers` exporta PNG transparentes de cada plano y de cada pieza del pastor a `layers/`.

## 7. Cámara y ritmo
Planos largos → medios → cerrados; cámara con Hermite suave, ligero movimiento de mano, empuje lento; paralaje real (no zoom sobre imagen fija).
Un cambio visible cada 2–3 s (personaje, cámara, agua, partículas, pájaros).
Vertical 1080×1920: zona segura 100 px laterales, 240 px arriba, 370 px abajo (reservar para subtítulos Oswald/Archivo si se añaden).

## 8. Fidelidad bíblica (guía editorial)
- Texto de referencia: se cita el pasaje y se narra **sin añadir milagros, diálogos doctrinales ni hechos** que no estén en el texto; si se dramatiza (gestos, paisaje, expresiones), se marca como ambientación.
- Cristocéntrico y ligeramente evangélico: Dios como protagonista, gracia y fe; cierre con la aplicación al niño ("Dios cuida / Dios es fiel").
- Violencia: sin sangre ni crueldad explícita (p. ej. David y Goliat: honda, piedra, caída; nunca la decapitación en pantalla).
- Dios Padre y Jesús **no se representan** con rostro; luz, nube, voz o el trazo luminoso como presencia/guía.
- Personajes con rasgos mediterráneo-oriente medio, ropa de la época simplificada.
- Revisión de cada guion con el texto bíblico antes de animar.

## 9. Evitar
Estética preescolar, formas vectoriales simples y planas, imágenes estáticas con zoom, brillos de neón/plástico, iconos de stock, sangre, rostros de Dios/Jesús.

## 10. Episodio 1 — «La Creación» (Génesis 1)
Voz: ElevenLabs "Mauricio" (60,84 s, −17,9 LUFS). Transcripción por palabra en `audio/transcripcion.json`; marcadores en `src/episode/timing.ts`; cada escena se ancla a una palabra
(`wordT("^sol")`…). 14 escenas, cada cambio con el **trazo luminoso** que pinta la escena siguiente (empieza en el silencio entre frases):
vacío cósmico → planeta informe → océano oscuro + Espíritu (cinta de luz) → «¡Sea la luz!» (estallido) → día 1 (luz/tinieblas) → día 2 (cielo/aguas) → día 3 (tierra, mares, árboles)
→ día 4 (sol, luna, estrellas) → día 5 (peces y aves) → día 6 (animales) → «algo muy especial» → ser humano (Adán y Eva, sin rostro de Dios; solo luz) → «hombre y mujer» → «bueno en gran manera» → cierre.
Reglas de fidelidad aplicadas: Dios solo como **luz, cinta luminosa y voz** (nunca figura); sin añadir hechos al texto; humanos sin desnudez, con túnicas simples.
Música y efectos: síntesis propia (`scripts/make_audio.py`), música −15 dB y efectos −17 dB bajo la voz, con ducking suave; la voz no se modifica.
Render rápido en CPU: tres procesos `--frames=A-B --concurrency 1` en paralelo (≈15 min) y unir con ffmpeg; **no** usar `--concurrency` >1 en un mismo proceso (fotogramas corruptos).
Pendiente de mejora: poses frontales/sentado del rig; rostros de Adán y Eva casi idénticos (diferenciar por pelo/corona); continentes del planeta más pulidos; animales más grandes en el plano final.
