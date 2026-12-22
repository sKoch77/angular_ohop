---
description: 'Conventions for the Docker build, runtime configuration and GitHub Actions workflows'
applyTo: 'docker/**,.github/workflows/**,src/environments/**,src/assets/env-config.js'
---

# Docker, Runtime Configuration and CI

## Docker Image (`docker/`)

- `docker/Dockerfile` is the production image (used by the workflow); `docker/Dockerfile.env` is a variant for local use.
- Both Dockerfiles include the security headers from `docker/security-headers.conf` in the `server` block and again in every `location` block that sets its own `add_header` (nginx does not inherit `add_header` into such blocks); `server_tokens` stays `off`.
- Values from environment variables are written into `env-config.js` only through `js_escape` in `docker/env-config.sh`.
- Multi-stage build: `node:26-alpine` (Node.js version of `.nvmrc`) builds with `npm ci` and `npm run build -- --configuration production`, `nginx:alpine` serves `dist/angular/browser`.
- The build stage copies only the build inputs (`package*.json`, `angular.json`, `tsconfig.json`, `tsconfig.app.json`, `src/`) – never `COPY . .`: in the release workflow `.git/config` holds the push credentials of the GitHub App. `.dockerignore` (committed) additionally keeps `.git`, `node_modules`, `.env*` and build output out of the build context.
- nginx must support SPA routing (`try_files $uri $uri/ /index.html`); cache only static assets (`public, max-age=31536000, immutable`), not `index.html` and `assets/env-config.js`. `index.html` and scripts without a content hash in the file name (`theme-init.js`, `silent-refresh.js`, `assets/env-config.js`) get `Cache-Control: no-cache`.
- The server must not mount its own nginx configuration into the frontend container; it would replace the security headers and the CSP of the image.
- The CSP is enforced (`Content-Security-Policy`; `docker/csp.conf`, written again at runtime by `docker/env-config.sh` – keep both in sync) and allows scripts only via `script-src 'self'`. A violation blocks the resource, so check new external origins and inline code against the policy before release. No inline `<script>` blocks or `on…` event handlers in `src/index.html` or `src/silent-refresh.html` – put the code into a separate `.js` file under `src/` and add it to the `assets` in `angular.json`. Critical CSS inlining stays off (`inlineCritical: false`), because it emits an inline script.
- Keep changes consistent across both Dockerfiles if they affect both.

## Runtime Configuration

Configuration is set **at runtime**, not at build time – one image runs in every environment.

1. `docker/env-config.sh` runs as `/docker-entrypoint.d/40-env-config.sh` on container start and writes `assets/env-config.js` with `window.__env`.
2. `src/index.html` loads `assets/env-config.js` before the app.
3. `src/environments/environment.ts` merges `window.__env` with the development defaults.

A new configuration value is always added in **all** places:

| Location                                | Change                                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/environments/environment.model.ts` | Property in the `Environment` interface                                                  |
| `src/environments/environment.ts`       | Type in `Window.__env`, default in `defaults`, merge in `environment`                    |
| `docker/env-config.sh`                  | Assignment `window.__env.<name> = '$(js_escape "${ENV_VAR}")'` (lists via `.split(',')`) |

The server-side `docker-compose.yml` is **not** part of this repository and must never be added under `src/` (everything in `src/assets` is publicly served). Mention new environment variables in the pull request so they can be added to the server configuration.

- Environment variables in `UPPER_SNAKE_CASE`, properties in `window.__env` in `camelCase`.
- `src/assets/env-config.js` in the repository stays an empty placeholder for development.
- **No secrets** in frontend code or `env-config.js` – everything there is publicly visible in the browser. Only public values (URLs, realm, client ID, locales).
- `env-config.sh` must keep LF line endings (the Dockerfile additionally strips CRLF via `sed`).

## Branching Model

- `develop` is the integration branch. No direct commits: changes come only from feature branches (`feat/...`, `fix/...`) via pull request, and CI (`lint`, `test`, `build`, `hidden-unicode`) must pass.
- `master` only receives changes from the release workflow. No direct commits and no pull requests into `master`.
- A release merges the latest `develop` into `master` with a merge commit; this merge commit is the release base and gets the tag `vX.Y.Z`.
- Afterwards `develop` is fast-forwarded to `master`; if `develop` received new commits in the meantime, `master` is merged back into `develop`. History of `develop` and `master` is never rewritten (no rebase, no force push).

## GitHub Actions (`.github/workflows/`)

| Workflow                   | Trigger                                                                       | Purpose                                                                                |
| -------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `ci.yml`                   | Pull requests into and pushes to `develop`                                    | Jobs `lint`, `test` (skipped while there are no `*.spec.ts` files), `build`            |
| `check-hidden-unicode.yml` | All pull requests, pushes to `develop`/`master`                               | Fails on invisible characters (zero-width, bidi overrides, BOM)                        |
| `release.yml`              | **Manual only** (`workflow_dispatch`) from `master`, input `version` (SemVer) | Merge `develop` → `master`, Docker image to GHCR, tag + GitHub release, sync `develop` |

- Do not add automatic triggers to `release.yml` unless explicitly requested.
- `release.yml` runs in the `release` environment (deployment branch restricted to `master`). Pushes to the protected branches use a GitHub App token (`vars.RELEASE_APP_CLIENT_ID`, `secrets.RELEASE_APP_PRIVATE_KEY`) created with `actions/create-github-app-token`; the app is the only bypass actor of the branch rulesets.
- Image target: `ghcr.io/<owner>/<repo>/angular-ohop`; tags via `docker/metadata-action` with `context: git` (`{{version}}`, `{{major}}.{{minor}}`, `{{major}}`, `sha` of the merge commit).
- Authenticate to GHCR only via `secrets.GITHUB_TOKEN`; keep job permissions minimal (`contents: read`, `packages: write`); use `persist-credentials: false` for checkouts that do not push.
- Never interpolate user input (`inputs.*`) directly in `run` steps; pass it via `env:` instead (protection against script injection).
- Reference actions with a pinned major version (e.g. `actions/checkout@v4`).
- Do not weaken or bypass `check-hidden-unicode.yml`; remove such characters from the affected files instead.

## Repository Protection

- `.github/CODEOWNERS` assigns everything under `.github/` (Copilot instructions, skills, workflows) to the repository owner. Keep new Copilot customization files (instructions, skills, prompts, agents) inside `.github/` so they stay covered.
