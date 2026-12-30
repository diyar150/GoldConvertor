# MyTools

A static multi-page collection of useful tools, including the Gold Calculator and Invoice Maker.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000> for the MyTools home page. Open <http://localhost:8000/tools/gold-calculator/> for the calculator. Serve the built `dist/` directory over HTTP; opening the HTML directly as a `file://` URL may prevent browser features from working consistently.

For stylesheet development, run `npm run watch:css` in a separate terminal.

## Add another tool

1. Create a page under `tools/<tool-name>/index.html`.
2. Link it to `../../styles.css` and `../../site.css` when it needs the shared styles; use paths relative to its page directory.
3. Add a card linking to `./tools/<tool-name>/` in the tools grid in `index.html`.
4. Run `npm run check` and verify the new route from the local static server. The build automatically copies all tool pages and assets from `tools/`.

## Invoice Maker

Open <http://localhost:8000/tools/invoice-maker/> to create invoices in Sorani Kurdish, Arabic, or English. Shop details and the logo are stored only in the browser's local storage. Save PDF exports an A4 PDF, and Save image creates a high-resolution PNG. If a browser blocks the automatic download, an on-page link lets the user start the download directly. The PDF is rendered from the invoice image to preserve Kurdish/Arabic fonts and layout, so its text is not selectable. On browsers that support file sharing, Send via WhatsApp opens the native share sheet with the invoice image attached; otherwise it opens a pre-filled WhatsApp message and prompts the user to attach the downloaded image. The PDF/image renderer is bundled locally in the build, so invoice data is not sent to a third party.

## Test and release check

- `npm test` runs the calculator unit tests.
- `npm run check` runs the tests and production build.

GitHub Actions runs the same release check on pushes and pull requests.

## Publish

Build with `npm ci && npm run build`, then publish the contents of `dist/` to a static web host. For the Cloudflare Workers Builds setup, use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. `wrangler.jsonc` configures `dist/` as Workers static assets. Do not combine this Workers deploy command with the Pages-only `pages_build_output_dir` setting. If using Cloudflare Pages instead, configure the Pages project with build command `npm run build` and output directory `dist`. The invoice export bundle is included under `tools/invoice-maker/vendor/` and copied into `dist/`, so the route has the renderer whether the host serves the source tree or the build output. After deploying, verify that `/tools/invoice-maker/vendor/html2pdf.bundle.min.js` returns JavaScript rather than a 404 or the site's HTML fallback.

The app fetches USD gold spot prices from Gold-API, so live pricing needs an internet connection. If the feed is unavailable, the calculator preserves the current value and shows the last successful quote time. Gold weight supports grams and modern Iraqi mithqal (1 mithqal = 5 g); workmanship is calculated per gram.

## Accessibility smoke test

Use Tab and Shift+Tab to reach the karat and weight-unit button groups, and Space or Enter to change a selection. Confirm the selected button is announced as pressed. With VoiceOver on macOS or NVDA on Windows, verify that each group name, button label, and pressed state is announced, then move focus to the gold-weight field.
