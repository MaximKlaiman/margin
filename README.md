# Margin

An AI-powered reading companion that turns highlighted passages into contextual scene illustrations. Margin combines a local PDF reader, Chrome side panel, browser-local image gallery, and a server-side image generation service.

**Stack:** JavaScript · Node.js · Manifest V3 · PDF.js · IndexedDB · OpenAI image API · Node test runner

## Product preview

![Margin PDF reader with the sample passage loaded in the scene panel](docs/reader.jpg)

*The PDF reader and scene panel, shown with the bundled fictional sample.*

![Sample scene generated from The Lantern House](docs/generated-scene.jpg)

*An existing generated illustration from the same passage, the lakeside house at dusk.*

## What it does

- Read a local PDF or import text in the web reader, or capture selected text from a webpage through the Chrome extension.
- Choose an illustration style and optionally supply character appearance or earlier-story context.
- Generate an image on demand. Highlighting alone never triggers a paid request.
- Save, view, download, delete, and reuse generated scenes in a browser-local gallery.
- Use the available hosted reader build or the local helper without placing an API key in the browser extension.

## Architecture

```mermaid
flowchart LR
    A[PDF or webpage] --> B[Text selection and scene panel]
    B --> C{Matching local scene?}
    C -->|Yes| D[IndexedDB gallery]
    C -->|No, explicit generate| E[Local Node helper or hosted API]
    E --> F[Server-side image generation]
    F --> D
    D --> B
```

PDF.js parses local PDFs in the browser. The application submits only the selected passage and optional notes for image generation rather than uploading the entire PDF. Reuse matching considers passage text, illustration style, character notes, context, and generation mode.

| Engineering concern | Approach |
|---|---|
| API key protection | Image requests are sent through a server-side handler; the extension never receives the key. |
| Browser permissions | Manifest V3 uses active-tab capture and requests additional PDF URL access only when necessary. |
| Paid request control | Explicit generation, local reuse, no automatic paid retries, and concurrent-request prevention in the helper. |
| Local data | IndexedDB stores generated images in the current browser; no account system or cross-device sync. |
| Deployment | Shared reader assets are bundled for the extension and hosted Worker; deployment configuration is private and optional for local builds. |

## Run locally

Requires Node.js 22 or later and npm. Install dependencies and build the reader:

```sh
npm ci
npm run build
npm run validate
npm run dev
```

Open http://localhost:4173. Start from the bundled two-page **The Lantern House** sample PDF or use your own text. Live generation requires an OpenAI API key and may incur API charges. To enable it, supply your own key in a local `.env.local` copied from `.env.example` and run:

```sh
MARGIN_ENV_FILE="$PWD/.env.local" npm run dev
```

Do not commit keys, private deployment configuration, or the local helper configuration. [Chrome extension installation instructions](extension/INSTALL.md) explain the unpacked extension workflow. The hosted reader bundle can be previewed locally with `node scripts/preview-hosted.mjs` (GET-only, no image generation).

## Tests

```sh
npm test
```

The existing suite covers PDF extraction, browser selection capture, origin restrictions, image request construction, server error handling, hosted reader routes, and scene reuse. **23 tests passed** in a local build with mocked image responses and no paid API calls. Live image generation, model availability, and Chrome's installed native sidebar are not covered by these tests.

## Project structure

```text
extension/       Chrome extension, PDF reader, scene panel, and reuse logic
worker/          Server-side page and image generation handlers
scripts/         Local helper, build, preview, and validation scripts
tests/           Node unit and integration tests
```

## Current limitations

- Scanned PDFs require OCR before text can be selected.
- Image generation uses a maximum scene passage of 8,000 characters; character consistency is guided by text notes rather than image references.
- Saved-scene reuse requires exact normalized passage text and matching scene settings.
- Canceling a request does not guarantee cancellation upstream. Model-specific errors may occur; the app reports failures without automatic paid retries.
- Images are saved locally, so galleries do not sync between devices or the extension and hosted reader.

This is a portfolio version of a personal prototype. Private hosting identifiers and local credentials are intentionally excluded.

**Maxim Klaiman** · Computer Science & Business Administration, University of Southern California
