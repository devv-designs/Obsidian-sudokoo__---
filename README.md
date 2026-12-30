# Obsidian Sudoku

A free, monochrome-grey Sudoku Progressive Web App.

## Test on your computer
Open `index.html` in a browser. For install/offline testing, serve the folder from a local web server (service workers need localhost or HTTPS).

## Publish free with GitHub Pages
1. Create a GitHub account (if required, with parent/guardian help).
2. Create a new **public** repository named `obsidian-sudoku`.
3. Upload all files from this folder to the repository root.
4. Open repository **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. Open the Pages URL on your Android phone in Chrome.
7. In Chrome, tap ⋮ → **Install app** or **Add to Home screen**.

The game stores its current puzzle locally in the browser. Keep the same browser profile to retain local progress.

## Files
- `index.html` — app layout and monochrome theme
- `app.js` — Sudoku generation and game interactions
- `manifest.webmanifest` — installable app metadata
- `sw.js` — offline cache
- `icon.svg`, `icon-192.png`, `icon-512.png` — app icons

No paid APIs, database, or Play Store publishing required.
