# GoldConvertor

A static Kurdish, Arabic, and English gold price calculator.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Serve the built `dist/` directory over HTTP; opening the HTML directly as a `file://` URL may prevent browser features from working consistently.

For stylesheet development, run `npm run watch:css` in a separate terminal.

## Test and release check

- `npm test` runs the calculator unit tests.
- `npm run check` runs the tests and production build.

GitHub Actions runs the same release check on pushes and pull requests.

## Publish

Build with `npm ci && npm run build`, then publish the contents of `dist/` to a static web host. Configure the host's build command as `npm ci && npm run build` and its publish directory as `dist`.

The app fetches USD gold spot prices from Gold-API, so live pricing needs an internet connection. If the feed is unavailable, the calculator preserves the current value and shows the last successful quote time. Gold weight supports grams and modern Iraqi mithqal (1 mithqal = 5 g); workmanship is calculated per gram.

## Accessibility smoke test

Use Tab and Shift+Tab to reach the karat and weight-unit button groups, and Space or Enter to change a selection. Confirm the selected button is announced as pressed. With VoiceOver on macOS or NVDA on Windows, verify that each group name, button label, and pressed state is announced, then move focus to the gold-weight field.
