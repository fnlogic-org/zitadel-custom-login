# Themed Login

This fork of Zitadel's Login V2 gives each OIDC app its own look. Registration is controlled by the app registry. It tracks upstream tag `v4.20.4` on `main`.

Design: `fnlogic-org/infra`, `docs/superpowers/specs/2026-12-05-themed-login-design.md`.

How it works, in short:

- The proxy reads the OIDC client id from the auth request and picks an app entry, then a theme.
- The theme supplies a `Frame` (page shell) and one component per screen. Screens receive three slots: `intro`, `form`, `logo`.
- Copy and colour tokens can be set per theme and per app.
- The `zitadel` theme renders stock markup. Apps without an entry get it.

New code is in `apps/login/src/themes/` and `apps/login/public/themes/<name>/`.

## Upstream files we touched

Everything else under `apps/login` that is not listed here is new, or untouched upstream code.

| File | Why |
| --- | --- |
| `apps/login/src/app/(login)/layout.tsx` | Renders the request's theme `Frame`, loads its stylesheet, writes the app's tokens and passes the theme's `colorScheme` as the provider's forced theme. Replaces the stock page shell. |
| `apps/login/src/app/(login)/loginname/page.tsx` | Passes the theme's `placeRegistrationAfterIdp` flag and the IdP block as `UsernameForm` children, so a theme can place the registration action after the IdP block in DOM order; stamps `data-entry` (`first`/`accounts`) on the form container so a theme can scope first-entry-only styling; passes the theme's `idpLabelsFromCopy` flag to `SignInWithIdp`. |
| `apps/login/src/app/(login)/accounts/page.tsx` | The "Add another account" link appends `from=accounts`, marking the account-selection entry for the loginname screen. |
| `apps/login/src/components/theme-wrapper.tsx` | Skips the branding theme-mode side effects (`.dark` toggling and the `cp-theme` write) while a theme forces a colour scheme via next-themes. |
| `apps/login/src/components/user-avatar.tsx` | The account-switch link gets the localized `common.useDifferentAccount` accessible label. |
| `apps/login/locales/en.json` | Adds `common.useDifferentAccount`; other locales fall back to the English text through the merge order. |
| `apps/login/src/components/username-form.tsx` | Optional `children` (rendered after the form) and `placeRegistrationAfterIdp`, which renders the existing registration action after them; default placement inside the form is unchanged. |
| `apps/login/src/components/sign-in-with-idp.tsx` | Optional `labelsFromCopy`: the Google provider button ignores the ZITADEL IdP name and uses the `signInWithGoogle` copy instead; every other provider keeps its configured ZITADEL name, and the default is unchanged. |
| `apps/login/src/app/(login)/register/page.tsx` | Passes the theme's `idpLabelsFromCopy` flag to `SignInWithIdp`. |
| `apps/login/src/app/(login)/idp/page.tsx` | Passes the theme's `idpLabelsFromCopy` flag to `SignInWithIdp`. |
| `apps/login/src/app/(login)/authenticator/set/page.tsx` | Passes the theme's `idpLabelsFromCopy` flag to `SignInWithIdp` (the account-linking entry). |
| `apps/login/src/components/back-button.tsx` | Forwards its props to `Button`, so callers' `data-testid="back-button"` reaches the rendered button. |
| `apps/login/src/components/theme-provider.tsx` | Optional `forcedTheme` forwarded to next-themes, leaving the saved preference untouched. |
| `apps/login/src/components/dynamic-theme.tsx` | Now a server component. Hands the page's children to the theme's screen instead of choosing the layout itself. |
| `apps/login/src/proxy.ts` | Looks up the app by client id and sets the theme headers and cookie for the request. |
| `apps/login/src/i18n/request.ts` | Merges theme and app copy between the inherited hosted texts and the instance's and organisation's own texts. |
| `apps/login/src/lib/server/zitadel.ts` | `getAuthRequest` and `getHostedLoginTranslation` take extra optional arguments: an abort signal for the proxy's client id lookup, and `ignoreInheritance` for the own-text fetches. |
| `apps/login/eslint.config.mjs` | Adds the lint zones: themes cannot import sign-in logic or other themes. |
| `apps/login/package.json` | Adds the `test-themes` script. |

New files outside `src/themes`: `apps/login/Dockerfile.themed`, `apps/login/Dockerfile.themed.dockerignore`, `apps/login/docker-compose.themed.yml`, `apps/login/docker-compose.themed.local.yml`, `.github/workflows/themed-login.yml`, `apps/login/public/themes/`, `apps/login/src/components/sign-in-with-idp.test.tsx`.

## Commands

Run everything natively on Windows, from the repository root:

```powershell
pnpm install --frozen-lockfile
pnpm nx run-many --target generate --projects @zitadel/proto @zitadel/client
pnpm nx run @zitadel/client:build
```

Then, in `apps/login`:

```powershell
pnpm vitest --run
pnpm eslint .
```

Theme tests alone: `pnpm test-themes`. The image build runs the same gates (see [Image](#image)).

`corepack enable` fails here with EPERM. Skip it; `pnpm` is already on the PATH.

`src/lib/server/api.test.ts` needs a POSIX shell and `openssl`, so it can fail on Windows. Run the full suite from the repository root in the Linux container (Task 9 used this):

```powershell
docker run --rm -v ${PWD}:/src:ro node:22-bookworm bash -lc "mkdir /work && tar -C /src --exclude=node_modules --exclude=.nx --exclude=.git -cf - . | tar -C /work -xf - && cd /work && corepack enable && pnpm install --frozen-lockfile && pnpm nx run-many --target generate --projects @zitadel/proto @zitadel/client && pnpm nx run @zitadel/client:build && cd apps/login && pnpm vitest --run"
```

Last result: 95 files, 1352 tests passed.

## Add an app

Edit `apps/login/src/themes/apps.ts` and add an entry keyed by the exact Zitadel application name:

- `registration`: enable public sign-up for this app.
- `theme`: a name from `registry.ts`.
- `label`: required. Shown by the theme's `Frame`.
- `siteUrl`: production address shown by the theme's `Frame`.
- `tokens` (optional): light and dark colours, logo URLs, plus CSS `vars` for the theme's stylesheet. See `HIGHRANK_TOKENS`. Each field is checked by its type, and a value that fails is ignored (the organisation's branding stays): colours must be hex, `rgb()`/`hsl()` or a plain colour name; `vars` values may use only `#`, letters, digits, whitespace and `. , ( ) % _ / -`. Allowed logo sources: an `https://` URL, or a path served by this app (relative or absolute, no scheme, no `//host`, no backslash, no `..`). `http:`, `data:` and `javascript:` are rejected.
- `copy` (optional): message overrides per locale. Every key must exist in `locales/en.json`. App copy wins over theme copy.

`apps.test.ts` checks the app names and public registration flags. `copy.test.ts` checks the copy keys.

Copy applies only to the locale it is written for. A locale without a copy file shows the stock texts for that locale (a French page stays French); copy is never used as an English fallback in another locale. To theme another locale, add `<locale>.json` and register it under `copy`.

Merge order: stock `en`, stock locale, inherited hosted texts, theme copy, app copy, the instance's own texts, the organisation's own texts. The own layers apply only as a pair, and only when there is theme or app copy. If either own-text fetch fails, no theme or app copy is applied at all: the result is stock `en`, stock locale, inherited hosted texts, exactly as upstream, so an administrator's text in the inherited catalogue cannot be hidden by theme copy. "Own" texts are what an admin saved in Zitadel: `request.ts` asks `GetHostedLoginTranslation` with `ignore_inheritance: true` once for the instance and, when `x-zitadel-i18n-organization` is set, once for the organisation. Zitadel then returns only the saved texts, not the default catalogue, so an admin text wins over theme and app copy even when it equals the stock wording. Keys named `__proto__`, `constructor` or `prototype` are skipped when merging.

## Add a theme

1. Create `apps/login/src/themes/<name>/theme.tsx` and export `theme`, which satisfies `Theme` in `contract.ts`: a `Frame`, a component for every name in `SCREEN_NAMES`, and optionally `stylesheet` and `copy`.
2. Register it in `registry.ts`.
3. Put the stylesheet at `apps/login/public/themes/<name>/theme.css`. Set `stylesheet: "themes/<name>/theme.css"`. Fonts go next to it, with their licence.
4. For copy overrides, put the JSON in `apps/login/src/themes/<name>/messages/<locale>.json` and register a loader in the theme: `copy: { en: () => import("./messages/en.json") }`. A file that is not listed under `copy` is never loaded.
5. Run `pnpm test-themes`. `contract.test.tsx` runs every registered theme, and it fails if a slot is missing or rendered twice.

Rules the linter enforces (`lint-zones.test.ts` checks them):

- A theme cannot import `src/app`, `src/lib/server`, `src/lib/actions`, `src/i18n`, `src/proxy.ts` or any component that calls actions.
- A theme cannot import another theme. It may import `contract.ts`.
- Code outside `src/themes` reaches a theme only through `registry.ts`.

Test files are exempt from these zones.

## Upgrade to a new upstream version

Replace `vX.Y.Z` with the new version.

```powershell
git fetch upstream --tags
git switch -c update-login-vX.Y.Z main
git merge --no-ff vX.Y.Z
```

Resolve conflicts in the touched files above. Then run the install, generate, build, test and lint commands from [Commands](#commands).

What fails, and what it means:

| Upstream change | Failing test | Fix |
| --- | --- | --- |
| A page is added, removed or moved under `src/app/(login)`, the root `page.tsx` included | `src/themes/screens.test.ts` | Update the route table in `screens.ts`. For a new screen, also add it to `SCREEN_NAMES` in `contract.ts` and to every theme. The root page is a named exception in the test: it only redirects, and the test fails if it starts to render. |
| A theme is missing a screen or slot | `src/themes/contract.test.tsx` | Add the screen component, or render each slot once. |
| A locale key used by a theme or app copy override is renamed or removed | `src/themes/copy.test.ts` | Update the key in that copy. Keys that no override uses are not checked. |
| A component starts importing `@/lib/actions` | `src/themes/lint-zones.test.ts` | Add it to `actionComponents` in `eslint.config.mjs`. |
| Upstream changes the markup of a screen | none reliably | `stock-markup.test.tsx` compares the fork's own `zitadel` theme with a saved snapshot, not with current upstream markup, so an upstream change can pass unnoticed. On upgrade, diff upstream's `dynamic-theme.tsx` and the page markup against the `zitadel` theme by hand. If the snapshot changes, review the diff, including the side-by-side case, before you update it. |

Then tag the result `vX.Y.Z-themed.1` (for a rebuild without an upstream change, `-themed.2` and so on) as a named point in history. Pushing to `main` auto-deploys development; pushing a tag runs the CI verification workflow (build gates and smoke check, no image push):

```powershell
git push origin vX.Y.Z-themed.1
```

Pushing needs the owner's go-ahead.

## Image

`apps/login/Dockerfile.themed` builds the image. The Dokploy stack builds it on the server from `main`, and `.github/workflows/themed-login.yml` runs the same build and smoke check on tags `v*-themed.*` without pushing anywhere. The Docker build stage runs, in order: `pnpm install --frozen-lockfile`, proto generation and the `@zitadel/client` build, lint (`eslint .`), the full login unit suite (`vitest --run`) and `test-themes`, then the Next build, then `checks/app-mapping.mjs`. Any failure stops the build, so a failing gate leaves the running container in place, and a local `docker build` is gated the same way. The mapping check fails if an app name from `src/themes/apps.ts` is missing from the compiled output, which is what a stale build cache leaves behind. The workflow then starts the built image and runs `apps/login/checks/themed-smoke.mjs` in it: `/healthy` must answer (it needs no Zitadel; `/ready` would fail in CI without a signing secret and an API), and `/themes/highrank/theme.css` (`text/css`) and one highrank font must return 200. The Dockerfile copies `public/` to `apps/login/public` because the server runs from there; the upstream build script only copies it to `/app/public`, which would leave the theme assets as 404s.

The server exits at start-up without API credentials, so the container needs dummy ones: `ZITADEL_API_URL=http://127.0.0.1:1`, `ZITADEL_SERVICE_USER_TOKEN=dummy` and a 32-character `ZITADEL_SESSION_COOKIE_SECRET` (the workflow sets all three). With these the container stays up and the three checks pass without a Zitadel.

To run the same check against a running container (it needs no published port):

```powershell
Get-Content -Raw apps\login\checks\themed-smoke.mjs | docker exec -i <container> node --input-type=module - http://localhost:3000/ui/v2/themed
```

The image serves under `/ui/v2/themed`.

Local build, from the repo root:

```powershell
docker build -f apps\login\Dockerfile.themed -t login-themed:local .
```

Local run against the local Zitadel stack (`internal-network` and `zitadel_bootstrap`):

```powershell
docker compose -p zcl-local -f apps/login/docker-compose.themed.yml -f apps/login/docker-compose.themed.local.yml --env-file <env-file> up -d --build
```

The build context excludes every `.env` file, `apps/login/.env` included, so local environment files and secrets never reach the image or its cache. Upstream tracks `apps/login/.env` and its build script removes it from the standalone output, so `Dockerfile.themed` writes the tracked defaults itself (`NEXT_PUBLIC_BASE_PATH`, `EMAIL_VERIFICATION`, `ZITADEL_API_URL`, `ZITADEL_SERVICE_USER_TOKEN_FILE`). If upstream changes that file on upgrade, update the `printf` in the Dockerfile to match.

## Deploy

- **Stack:** `zitadel-custom-login`, its own Dokploy compose stack in the same project and environment as the Zitadel stack it serves, built on the server. Source: the GitHub provider (Dokploy's `fnlogic-org` GitHub app), repo `fnlogic-org/zitadel-custom-login`, branch `main`, compose path `./apps/login/docker-compose.themed.yml`.
- **Capacity:** before the first deploy on a server, check free memory and disk. If free memory is under 4 GB or free disk is under 15 GB, stop and decide with the owner (another build host or a bigger server) instead of deploying.
- **Environment:** `ZITADEL_SESSION_COOKIE_SECRET` (same value as the Zitadel stack; rotate both together), `ZITADEL_EXTERNALDOMAIN` (for example `dev-auth.fnroot.com`), and `ZITADEL_BOOTSTRAP_VOLUME` (the Zitadel stack's bootstrap volume name). All three are required (`:?`).
- **Domain:** `dev-auth.fnroot.com`, path `/ui/v2/themed` → `zitadel-custom-login:3000`, HTTPS Let's Encrypt, `stripPath` off.
- **Auto-deploy:** development tracks `main` with auto-deploy on push. Production deploys by hand (never auto-deploys).
- **Health:** a deploy counts as good only when the container reaches `healthy` and `/ui/v2/themed/ready` and `theme.css` answer 200 through the domain.
- **Rollback:** turn auto-deploy off, then stop the stack. Per-app rollback sets the OIDC app's `loginVersion.loginV2.baseUri` back to `/ui/v2/login`.

## Known differences from stock

- **Loading skeleton.** While the page loads, the skeleton uses the stock 440px column. The language and colour switch row sits in the `Frame` row (`px-4`, full width from `md`). Stock puts it under the 440px column. This shows only during loading.

## Release checklist (Task 12, G4)

Run these on dev against the deployed fork commit (not a tag). Local runs used a public-assets workaround and no real Zitadel flows for some of them.

- The full stock-versus-themed matrix: every screen with an app that has an entry and one without.
- A real expired auth request (not a simulated one): the themed error screen and the way back.
- Google sign-in, if dev has it configured.
- Look and isolation: the highrank look on its app, the stock look elsewhere, and no leak of one app's theme into another's flow or into a cookie-only request.

## Release record

| Tag | Upstream commit | Fork commit | Dokploy deployment | Tested against | Evidence |
| --- | --- | --- | --- | --- | --- |
| `v4.20.4-themed.1` | `384bb9ec96b501ad39dc232ee2061a40fe180bbd` | `71b182f0c4da1c4347c4d7e3f75aff32090eac1c` | none (GHCR image unused) | Local isolated stack (Task 11b); dev release checks pending (G4) | [CI run 47627146214](https://github.com/fnlogic-org/zitadel-custom-login/actions/runs/47627146214) |

## Registration

The registry uses Zitadel application names. The proxy resolves the name for the
auth request's OIDC client ID. Unknown apps use the stock theme and are private.

Set LOGIN_REGISTRATION_HIGHRANK_WEB_TOKEN in Dokploy to the project-scoped
highrank-registration PAT. For another public app, use LOGIN_REGISTRATION_<APP_NAME>_TOKEN,
with uppercase letters and underscores in place of hyphens.

The login service account creates the person. The registration account grants
the user role on its project before a session is created. If the grant write
fails after account creation, registration stops and the account may need its
grant repaired before retrying.
