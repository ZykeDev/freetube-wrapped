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

## Branching

[Git-flow](https://nvie.com/posts/a-successful-git-branching-model/), driven by
[git-flow-next](https://git-flow.sh/). `develop` is the integration branch and the GitHub default;
`main` is production and only moves when a release or hotfix is finished.

| Branch | Role |
|---|---|
| `main` | production — the only branch GitHub Pages deploys |
| `develop` | integration, GitHub default — features land here first |
| `feature/*`, `bugfix/*` | cut from `develop`, merged back into `develop` |
| `release/*` | cut from `develop`, finished into `main` **and** `develop`, tagged |
| `hotfix/*` | cut from `main`, finished into `main` **and** `develop`, tagged |
| `support/*` | long-lived maintenance lines, only if they are ever needed |

```sh
git flow feature start import-history   # branch: feature/import-history
# ...work, commit...
git flow feature finish import-history  # merges into develop

git flow release start v0.1.0           # branch: release/v0.1.0
git flow release finish v0.1.0          # merges into main (= deploy), tags v0.1.0,
                                        # and merges back into develop
```

The branch layout is committed as `.gitflow`, so Nobara and Windows agree on prefixes and
strategies. Each clone needs one local setup step:

```sh
git flow init -d --shared
```

git-flow-next ships as a single `git-flow` binary on your `PATH`. Get the latest release from
<https://github.com/gittower/git-flow-next/releases> (on Nobara, the `linux-amd64.tar.gz` into
`~/.local/bin` is enough; on Windows, the `.zip` from the same page).

## Deploy

Publishing a release is the deploy: when `release/*` or `hotfix/*` is finished, the merge into
`main` triggers `.github/workflows/deploy-pages.yml`, which publishes the repository root to
GitHub Pages. `develop` and `feature/*` pushes never deploy.

The site is served from `https://<user>.github.io/<repo>/`, so all asset URLs must stay relative
(`./src/main.js`, never `/src/main.js`).

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**. With that
source there is no branch selector and no Jekyll — the workflow decides what and when.

## Layout

```
index.html                 entry point
src/main.js                app bootstrap
src/styles/base.css        base styles
.github/workflows/         Pages deployment
.gitflow                   shared git-flow branch configuration
```

## License

[MIT](./LICENSE) © 2026 Marco Vincenzi
