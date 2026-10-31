# ChemBond Engineering Services

Website for ChemBond Engineering Services (industrial water treatment, New Delhi). Built on Next.js 16 as a
static export, from the Cairn/Ember landing recreation in `../wayfern`, with ChemBond's content.

## Run

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # static export in out/
```

## Where things live

- `src/components/chembond/config.js`: every word on the page (services, projects, contact details).
- `src/components/chembond/*.jsx`: the sections (hero, program/equipment, call player, stats, footer…).
- `src/app/chembond.css`: the template styles; `src/app/chembond-extra.css`: ChemBond additions.
- `public/images/`: hero, call and CTA photographs (generated with Codex; originals in `design/generated-images/`).

## Project location map

The projects section uses a flat dotted India map, with a Delhi NCR view for nearby cities.
Select a city label or use the previous/next buttons to see its clients. All twelve featured
projects remain in `config.js`; `locationIds` connect each project to its city or cities.
The map uses approximate city centres, not facility coordinates.

- `src/components/chembond/project-map.tsx`: city coordinates, selection and project details.
- `src/components/ui/location-map.tsx`: responsive map, geographic projection and accessible labels.
- `src/app/project-map.css`: map styles using the existing ChemBond colour and type tokens.
- `src/components/ui/map-data/`: simplified, locally bundled India and Delhi outlines.
- `public/maps/LICENSE.txt`: map data attribution and licenses.

Tailwind CSS, TypeScript and shadcn are already configured. The shared UI directory is
`src/components/ui` (the `@/components/ui` alias in `components.json`), following this project's
`src/` layout. `src/app/globals.css` is the global stylesheet. No additional providers or API
keys are required. The supplied COBE globe and demo are available in `cobe-globe.tsx` and
`demo.tsx`; the live projects section uses the flat adaptation.

## Service cards ("What we do")

The eight services from `config.js` appear as text-only cards in React Bits' CardSwap.
`src/components/chembond/services-swap.jsx` connects the service content, responsive card sizing,
previous/next controls and slideshow pause button. `src/components/ui/card-swap.jsx` contains
the shared component; `src/app/services-swap.css` matches the stack to the ChemBond palette.
Cards support dragging and arrow keys. Autoplay pauses during interaction, off screen, in a
hidden browser tab and for reduced-motion preferences. The upstream license is included in
`public/licenses/react-bits.txt`.

## Equipment models ("From our sites")

The four turning isometric models are built from ChemBond site photos with the anatomy kit
(`anatomy/kit/`, 3D turning mode). Each model is one script:

| Script | Figure |
|---|---|
| `anatomy/uf.mjs` | Ultrafiltration skid |
| `anatomy/ro.mjs` | RO membrane skid |
| `anatomy/pumps.mjs` | Pump house |
| `anatomy/hdpe.mjs` | HDPE pipeline |

```sh
npm run anatomy                      # rebuild all four into public/anatomy/*.json
node anatomy/uf.mjs --audit --quick  # geometry + orbit audit (fast, undersampled)
node anatomy/uf.mjs --audit          # full orbit audit (slow; run in the background)
```

Each build also writes preview pages to `anatomy/out/` (light and dark) for the kit's capture,
line and turn checks. The site loads the JSON bundles lazily in
`src/components/chembond/anatomy/equipment-stage.jsx`, where one smoothed scroll value turns each
model, slides it in and out (carousel style) and drives the step bars. The moving layer is painted
to a canvas by the kit's canvas painter (`turn.js` + `canvas-painter.js`); rewriting the SVG paths
every frame was too slow in Safari.

On desktop, the pinned section fills the viewport and centres its content vertically. The model
panel scales down on shorter screens; below 640px viewport height the section remains unpinned.
Drag a model horizontally to rotate it, or focus the panel and use the arrow keys (Home resets
the view). Touch users can still scroll vertically over the model. Manual rotation stops idle
drift and works alongside the desktop scroll rotation, including with reduced motion enabled.
On phones and tablets, compact model buttons sit above the drawing and its description.

## Mobile layouts

`src/app/mobile.css` contains the touch layouts, spacing and type adjustments. The navigation
uses a native modal dialog with scroll locking, Escape to close and keyboard focus containment.
The projects map scales with the viewport, and selected clients use two compact columns.
The About contact card provides direct phone and email links with ChemBond branding.

Hero scenario tabs always reveal the full conversation. Hover and focus only pause automatic
cycling; selecting a tab keeps that scenario visible until the next manual selection.

## Call audio ("Listen in")

The example call uses a local 38-second MP3 generated through the animation repo's
LiveKit Inference setup: Inworld TTS 2, Arjun for Vikram and Priya for the engineer
(Indian English voices). Click play to listen; playback pauses off screen or in a
hidden tab. Seeking, transcript word highlights and the site file follow the audio clock.

- `public/audio/chembond-night-shift.mp3`: the final recording.
- `src/components/chembond/data/call-audio.json`: generated line and word timings.
- `scripts/generate-call-audio.py`: generation and loudness normalization, adapted from
  `../animation/reels-3d/tools/voice/tts.py`.

After changing `CALL.data.lines` in `config.js`, regenerate both assets:

```sh
../animation/reel-workflow/.venv/bin/python scripts/generate-call-audio.py
```

This uses the existing Python environment (`livekit-agents`, `aiohttp`) and ffmpeg.
Credentials are read from `../animation/.env`, or a supplied `--env-file`; they are
never included in the site. Source takes are cached under the ignored `build/call-audio/`.
The deployed site only serves static audio and makes no TTS API requests.

## Contact form

"Get a quote" submits directly from the browser to Web3Forms. Set `WEB3FORM_KEY`
in `.env` and in the hosting build environment; rebuild after changing it. This is
a public form access key, included in the static export by `next.config.ts`.
Without a key, the form opens an email draft addressed to chembond@gmail.com.

The form uses `@hcaptcha/react-hcaptcha` with Web3Forms' shared site key, sends the
verified token as `h-captcha-response`, and resets it after each submission. Select
**hCaptcha** under **Block Spam** in the Web3Forms dashboard for this form so the
service also rejects requests that omit verification. No private hCaptcha secret
belongs in this site. See the [Web3Forms hCaptcha guide](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha).

For local captcha testing, use `http://chembond.localhost:3100` (or the port printed
by `next dev`) instead of bare `localhost`. Chrome resolves this hostname to the
local machine, and Next.js allows localhost subdomains. hCaptcha warns on bare
`localhost` and `127.0.0.1`; see its [local development guide](https://docs.hcaptcha.com/#local-development).
