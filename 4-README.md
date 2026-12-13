# EngLine PWA

The EngLine app (a single self-contained HTML file) published as an installable web app.

- `index.html` - the app, unchanged except for the manifest/icon links in `<head>` and the service-worker registration before `</body>`.
- `manifest.webmanifest` - install metadata (name, standalone, RTL Arabic, theme #1B2A41).
- `sw.js` - caches the app shell so lessons and book pages open offline. Videos need a connection.
- `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png` - from the EngLine logo.

Open the site in Chrome on Android and choose Install app, or on iPhone: Share > Add to Home Screen.
