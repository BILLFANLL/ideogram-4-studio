<div align="center">

# Ideogram 4 Studio

### Design prompts spatially. Generate with precision.

A Figma-inspired AI image studio that turns a visual canvas into an official Ideogram 4 structured prompt, injects it into a locked ComfyUI workflow, and returns real generated images.

[![CI](https://github.com/BILLFANLL/ideogram-4-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/BILLFANLL/ideogram-4-studio/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![ComfyUI](https://img.shields.io/badge/ComfyUI-Ready-111827)

</div>

## Why Ideogram 4 Studio?

Most image tools reduce composition to one text box. Ideogram 4 Studio treats the prompt as a visual document: image regions, in-image text, backgrounds, logos, stickers, shapes, and frames are positioned on an infinite canvas, edited as layers, and compiled into model-safe structured JSON.

- **Spatial prompt authoring** — position and resize regions on a Figma-style infinite canvas.
- **Official structured prompting** — deterministic `obj`, `text`, and `background` output with normalized bboxes.
- **Real typography direction** — ten typography templates plus weight, alignment, case, spacing, orientation, and effects with live canvas preview.
- **Exact workflow integrity** — only Prompt, Resolution, Seed, and Quality are changed in the bundled ComfyUI workflow.
- **Real generation pipeline** — queue, poll, preview, download, regenerate, and retain generation history without mock results.
- **Production workspace UX** — undo/redo, multi-select, groups, layers, clipboard shortcuts, autosave, JSON import/export, and Light/Dark themes.
- **Provider-ready architecture** — a shared `ImageProvider` contract with explicit extension points for Flux, GPT Image, Imagen, and Seedream.

## Technology

React 19 · Vite 8 · strict TypeScript · Tailwind CSS · Zustand · TanStack Query · React DnD · React Hook Form · Framer Motion · Axios · Lucide

## Quick start

Requirements: Node.js 20+ and a reachable ComfyUI server with the nodes/models referenced by `image_ideogram4_t2i.json`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:4173`.

For a production compilation:

```bash
npm run build
npm run preview
```

## ComfyUI configuration

The browser can call a ComfyUI instance directly when that server allows the studio origin through CORS. For servers without CORS, the included Vite development/preview proxy keeps credentials out of the browser bundle.

```dotenv
VITE_COMFY_SERVER_URL=https://comfy.example.com
VITE_COMFY_PROXY=/comfy-api
COMFY_PROXY_TARGET=https://username:password@comfy.example.com
```

- `VITE_COMFY_SERVER_URL` is the public display URL used by Settings.
- `VITE_COMFY_PROXY` is the browser-side proxy base path. Leave it blank for direct requests.
- `COMFY_PROXY_TARGET` is server-side Vite configuration and may contain Basic Auth credentials. Keep it only in `.env.local`, which is ignored by Git.
- An optional API key can be entered in Settings. It is stored only in this browser.

The Settings page exposes a persistent Light/Dark appearance switch alongside Server URL, API Key, timeout, reconnect, retry count, history limit, and proxy. **Test Connection** performs a real `GET /system_stats` call and reports latency or the server error.

For a deployed static build, configure an equivalent reverse proxy at `/comfy-api`, or enable CORS on ComfyUI and clear the Proxy field.

## Deployment

The frontend is a static Vite application, but generation still requires a reachable ComfyUI server. Never place credentials in a `VITE_*` variable: Vite embeds those values in the public browser bundle.

### Option 1 — Vercel, Netlify, or Cloudflare Pages

Use these build settings:

| Setting          | Value           |
| ---------------- | --------------- |
| Build command    | `npm run build` |
| Output directory | `dist`          |
| Node.js          | 20 or newer     |

Configure public build variables only:

```dotenv
VITE_COMFY_SERVER_URL=https://comfy.example.com
VITE_COMFY_PROXY=
```

This direct-browser configuration requires ComfyUI to allow the deployed site origin through CORS. If ComfyUI must remain private or uses Basic Auth, deploy a server-side reverse proxy and set `VITE_COMFY_PROXY` to that proxy path. `COMFY_PROXY_TARGET` powers only the local Vite development/preview proxy; it is not bundled into a static deployment.

### Option 2 — GitHub Pages

The repository includes `.github/workflows/deploy-pages.yml`.

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Optionally add repository variables `VITE_COMFY_SERVER_URL` and `VITE_COMFY_PROXY` under **Settings → Secrets and variables → Actions → Variables**.
4. Run **Deploy to GitHub Pages** from the Actions tab, or push to `main`.

The workflow automatically builds with the repository subpath and publishes `dist`. GitHub Pages is static, so the same CORS or external reverse-proxy requirement applies.

### Self-hosted static server

```bash
npm ci
npm run build
npx serve -s dist
```

Serve the `dist` directory from any HTTPS-capable web server. If that server also proxies `/comfy-api`, keep ComfyUI credentials exclusively in the server-side proxy configuration.

### Deployment checklist

- Run `npm run lint`, `npm test`, and `npm run build`.
- Confirm `/system_stats` succeeds from the deployed origin.
- Confirm `POST /prompt`, history polling, and `/view` image loading are allowed.
- Keep `.env.local`, Basic Auth credentials, and API keys out of Git.
- Use HTTPS for both the studio and ComfyUI/proxy to avoid mixed-content failures.

## Editor workflow

1. On first launch, choose an API-native aspect ratio, megapixel target, and node multiple before creating the canvas. **New** repeats this flow; the resolution badge resizes the current canvas.
2. Open **Inspector → Canvas** and enter the overall creative brief for the main image. Optionally configure aesthetics, lighting, medium, photography or art direction, global palette, composition, white balance, and scene density. Photography and art direction are mutually exclusive.
3. Drag a component from the left library onto the canvas, or click it to add it at the canvas center.
4. Move, resize, multi-select, group, hide, lock, or reorder layers.
5. Select **Inspector → Layer** and edit the selected layer's prompt, bbox, rotation, opacity, and visual details. Fill and Stroke use visual color pickers and can reuse colors from the element palette.
6. For Text Regions, enter the literal text that should appear **inside the generated image**, then choose from 10 typography templates (including bold centered hero, editorial, condensed poster, mono, script, and vertical treatments) or refine weight, alignment, orientation, effects, visual direction, and an optional element palette. Typography changes are previewed live on the main canvas.
7. Inspect the live Raw, JSON, or Rendered prompt in the Preview rail.
8. Choose Turbo, Default, or Quality and click **Generate**.
9. Inspect, zoom, download, regenerate, or copy the Prompt/Workflow from generation history.

### Component model support

The bundled workflow is text-to-image. Its Ideogram caption schema has only `obj`, `text`, and `background`, so the draggable library exposes only components that compile to one of those native fields.

| Native field | Components                                 | Behavior                                                                                        |
| ------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `obj`        | Image Region, Logo, Sticker, Shape, Frame  | Compiles to a positioned visual object with an optional palette of up to five colors.           |
| `text`       | Text Region; visible Logo and Sticker copy | Preserves literal in-image copy, typography description, optional palette, and normalized bbox. |
| `background` | Background                                 | Compiles to the scene-shell background field.                                                   |

Reference Image, Mask, Prompt Block, Negative Prompt Block, ControlNet Block, Image Reference Block, Style Reference Block, and Character Reference Block are not exposed because this workflow has no matching model input. Group remains an editor command for layer hierarchy only: it is not a draggable component and is never serialized into the Structured Prompt. Overall Prompt, global exclusions, official style controls, and bundled compatibility presets live in the Canvas Inspector rather than as pseudo-components.

Negative prompts become explicit `Exclude …` prose because the attachment uses `ConditioningZeroOut` rather than a negative text encoder. Per-element Weight, rotation, and opacity are descriptive guidance, not native conditioning parameters. Locking affects editing only; hidden layers are excluded from compilation.

### Canvas shortcuts

| Action                    | macOS                   | Windows/Linux             |
| ------------------------- | ----------------------- | ------------------------- |
| Copy / Paste              | `⌘C` / `⌘V`             | `Ctrl+C` / `Ctrl+V`       |
| Duplicate                 | `⌘D`                    | `Ctrl+D`                  |
| Undo / Redo               | `⌘Z` / `⌘⇧Z`            | `Ctrl+Z` / `Ctrl+Shift+Z` |
| Group / Ungroup           | `⌘G` / `⌘⇧G`            | `Ctrl+G` / `Ctrl+Shift+G` |
| Select all                | `⌘A`                    | `Ctrl+A`                  |
| Delete                    | `Delete` or `Backspace` | `Delete` or `Backspace`   |
| Save / Open restore point | `⌘S` / `⌘O`             | `Ctrl+S` / `Ctrl+O`       |

Hold Space and drag to pan. Use `⌘/Ctrl + wheel` or the canvas controls to zoom. Grid, guides, and snapping can be toggled independently.

## Official prompt schema and workflow integrity

The attachment is copied verbatim to `src/assets/ideogram4-workflow.json`; the original root file is never modified.

Schema references: [Ideogram 4.0 Technical Details](https://ideogram.ai/blog/ideogram-4.0/) and the official [Structured Prompting Guide](https://github.com/ideogram-oss/ideogram4/blob/main/docs/prompting.md).

- `PromptCompiler` follows the official Ideogram 4 caption schema. Its top level contains optional `high_level_description`, optional `style_description`, and required `compositional_deconstruction`; `aspect_ratio` is not part of the Structured Prompt.
- When present, `style_description` contains exactly one of `photo` or `art_style`. The serializer preserves the official orders: `aesthetics`, `lighting`, `photo`, `medium`, `color_palette` for photography; or `aesthetics`, `lighting`, `medium`, `art_style`, `color_palette` for non-photographic art. The palette is optional.
- The Canvas Inspector exposes optional controls for aesthetics, photography, art style, medium, lighting, global palette, composition, white balance, and scene density. `auto` and empty values are UI-only and are not serialized.
- Global palettes contain at most 16 colors. Element palettes contain at most five. Colors are serialized as uppercase full hexadecimal values such as `#1A2B3C`.
- Bboxes are converted from canvas coordinates to normalized `[y1, x1, y2, x2]` values in the `0…1000` range.
- Text-layer typography, orientation, and effects are compiled into the text element's visual description rather than invented as unsupported JSON keys.
- Workflow injection clones the attachment and changes only Prompt, Resolution, Seed, and Quality inputs.
- Node ids, node classes, links, model names, samplers, and all other workflow inputs remain intact.

The bundled System Prompt is read directly from node `134:114` and is never rewritten; its Rendered view replaces only `{{original_prompt}}`, `{{width}}`, and `{{height}}`. That view is retained as a compatibility preview of the attachment, not as the model input. The attachment's System Prompt chain terminates at `PreviewAny`; no captioning LLM node is connected to the sampler. The production sampler consumes the official Structured Prompt JSON written to `CLIPTextEncode` node `98:24`, so the deterministic front-end `PromptCompiler` is the active caption compiler.

Canvas format is stored as the exact ResolutionSelector input triplet: `aspect_ratio`, `megapixels`, and `multiple`. The studio reproduces ComfyUI's `MP × 1024²` formula and Python ties-to-even rounding, then applies this workflow's final ceil-to-16/minimum-256 expressions. Canvas pixels, rendered compatibility-preview dimensions, latent dimensions, and the generated PNG therefore share one size. Resolution and aspect ratio are injected only into the workflow; they are intentionally absent from the official Structured Prompt JSON.

These invariants are covered by unit tests.

## Real generation sequence

```text
Canvas snapshot
  → Structured Prompt
  → cloned Workflow with allowed input replacements
  → POST /prompt
  → GET /history/{prompt_id} polling
  → GET /view image download
  → Preview + persisted History
```

No generated-image mocks are used. Empty states are shown until ComfyUI returns a real result.

## Workspace persistence

- Canvas, workflow settings, connection preferences, prompt preview, and generation history use versioned Zustand persistence.
- **Save** writes a named browser restore point; **Open** restores it.
- **Export** downloads a complete `.ideogram.json` workspace.
- **Import** validates and restores a compatible workspace JSON file.
- Version 1 workspaces are upgraded to schema 2: retired components are removed from the active canvas, their source records are kept in an inert compatibility archive, and safe written guidance is transferred to the Canvas Inspector. URLs and image payloads are never injected into the prompt.
- Generated image data, prompt, workflow, seed, API-native canvas format, final dimensions, quality, and timestamp are stored with each history record. Large image histories are subject to the browser's storage quota; use History Limit to control it.

## Architecture

```text
src/
├── components/
│   ├── Canvas/       infinite canvas, elements, guides, transform controls
│   ├── Sidebar/      draggable component library and layers
│   ├── Toolbar/      project, canvas, quality, and generation actions
│   ├── Inspector/    React Hook Form property editor
│   ├── Prompt/       Raw / JSON / Rendered prompt preview
│   ├── Preview/      current result and real generation history
│   ├── Settings/     ComfyUI connection page
│   └── ui/           shadcn-style atomic primitives
├── hooks/            keyboard, generation, prompt sync, workspace actions
├── pages/            Studio and Settings surfaces
├── providers/        common ImageProvider adapters
├── services/         ComfyUI, workflow, prompt, history, settings
├── store/            six independent Zustand stores
├── types/            shared strict TypeScript contracts
└── utils/            PromptCompiler and file helpers
```

`IdeogramProvider` implements the complete common `ImageProvider` interface. Flux, GPT Image, Imagen, and Seedream adapters are typed extension points that currently fail explicitly rather than silently routing through an incompatible workflow.

## Quality checks

```bash
npm run lint
npm test
npm run build
```

The tests cover all eight API aspect ratios, ResolutionSelector rounding and alignment, the seven-component Ideogram contract, retired-component migration, official structured-prompt ordering, style exclusivity, palette validation, bbox normalization, byte-preservation of the System Prompt, allowed-only workflow mutation, explicit canvas creation, undo/redo, grouping, clipboard parent remapping, and history limits.
