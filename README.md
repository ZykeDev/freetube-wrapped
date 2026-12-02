# FreeTube Wrapped

Your year in watching, built from your own [FreeTube](https://freetubeapp.io/) history.

FreeTube lets you watch YouTube without an account, so YouTube never gives you an end-of-year
recap. This project closes that gap: drop in your FreeTube history and get a slide-style,
animated recap of your own watching habits.

## Privacy

Everything runs in your browser, on your machine.

- No backend, no database, no telemetry, no third-party scripts.
- Your history file is never uploaded — it is read locally and stays in the tab.
- No accounts, no sign-in, nothing stored after you close the page.

## Status

Early days. Right now this is the deployment skeleton: a static page that proves the bundle is
served correctly from the GitHub Pages sub-path.

## Run locally

The page is plain ES modules, so it needs to be served over HTTP (opening `index.html` from disk
will fail on module loading):

```sh
python3 -m http.server 8080
# then open http://localhost:8080/
```

Any static server works.

## Deploy

Pushing to `main` triggers `.github/workflows/deploy-pages.yml`, which publishes the repository
root to GitHub Pages. The site is served from `https://<user>.github.io/<repo>/`, so all asset URLs
must stay relative (`./src/main.js`, never `/src/main.js`).

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Layout

```
index.html                 entry point
src/main.js                app bootstrap
src/styles/base.css        base styles
.github/workflows/         Pages deployment
```

## License

[MIT](./LICENSE) © 2026 Marco Vincenzi
