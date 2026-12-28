# Margin for Chrome — personal MVP

This extension adds a scene sidebar for websites and a PDF reader with a scene panel beside the PDF. No API key is stored in the extension. The local helper uses your existing key file and must be running when you generate an image.

## Install once

From the project root, run `npm ci` and `npm run build:extension` before loading the extension. For live generation, create `.env.local` from `.env.example`, add your own API key, and start the helper with `MARGIN_ENV_FILE="$PWD/.env.local" npm run helper`.

1. In Chrome, open `chrome://extensions`.
2. Turn on **Developer mode** in the top-right corner.
3. Select **Load unpacked** and choose this `extension` folder (the folder containing manifest.json).
4. Pin **Margin — Reading Companion** from Chrome's puzzle-piece Extensions menu.
5. Start the local helper using the command above and leave its Terminal window open. The macOS launcher is optional for a machine with an existing local key-file configuration.

The helper can read a key from the local environment file you configure. It does not copy or reveal the key. If port 4173 is already in use, an existing helper may already be running.

## Read a PDF

Click the Margin toolbar icon, then **Open PDF reader**. Select **Open PDF** and choose a PDF from your Mac. The PDF opens locally; its contents are not uploaded. Highlight a passage and it appears in the panel. Click **Generate scene** only when you want an image. PDF page navigation, zoom, password-protected files, and direct PDF URLs are supported. Remote PDF links request access only to the chosen website; authenticated or protected links may need to be downloaded and opened as local files instead.

**Scanned/image-only PDFs need OCR first.** This version extracts existing PDF text and does not run OCR. It does not directly inject into Chrome's built-in PDF viewer; reopen that PDF in Margin's reader using Open PDF or Open URL.

## Read a webpage

Click the Margin toolbar icon while on the page. This temporarily enables selection capture on that page. Highlight text and it appears in the sidebar. Alternatively, highlight text, right-click, and choose **Send passage to Margin**. Neither action generates an image. After navigating to a different website, click the toolbar icon again. Restricted browser pages and some special readers may block capture; use copy/paste as a fallback.

## Use and costs

- Only **Generate scene** sends the selected passage and optional character/context notes to OpenAI.
- No automatic generation, automatic retries, or generation on highlight.
- Only one request is allowed at a time by the helper. Canceling a request may not stop a generation that has already reached OpenAI.
- Prices depend on the image model and settings. The default matches the existing app: gpt-image-2.6-flare, low quality, 1536×1024 JPEG.
- Images are saved in this extension's browser storage. Download favorites for a backup. Uninstalling the extension removes its local collection.
- This gallery is separate from the hosted Margin app's gallery.

## Local helper

The helper binds only to 127.0.0.1:4173. It accepts API requests from the extension's fixed origin and local Margin pages; other website origins are denied. The extension has no default permission to read all websites. It uses activeTab and only attaches selection capture after you invoke it.

Start from Terminal, if needed:

```sh
node scripts/bridge.mjs
```

Run from the parent project folder. `.margin-helper.json` contains the path to your existing key file; the file itself contains no key. Alternatively set MARGIN_ENV_FILE to an absolute env-file path. Never put your OpenAI key in manifest.json or extension scripts.

The helper requires Node 22 or later. PDF.js is bundled locally, with its Apache 2.0 license in vendor/LICENSE. No PDF library code is downloaded at runtime.

## Verification

The PDF reader was checked in the browser with the bundled two-page sample, including actual text selection into the panel. Automated tests cover selection capture, PDF extraction, origin restrictions, request forwarding, and duplicate-request prevention with mocked image responses. No paid image calls were made for this extension build. Native Chrome installation and its real sidebar still need to be checked after loading the unpacked extension.
