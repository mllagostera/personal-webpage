# AGENTS.md

How this repository works and the rules for changing it, for any coding agent or person contributing to it. Tool-specific files point here rather than repeat it: `CLAUDE.md` only imports this file.

## The project

Miquel Llagostera's personal site, live at **https://mllagostera.com**: a digital CV and portfolio that doubles as a sandbox for trying out current web tooling. It is one small site with four sections — profile, experience and education, projects, contact — plus a page per case study, in three languages.

**Nuxt 4 with SSR, deployed to AWS Amplify compute.** The nitro preset is `aws-amplify` and `srcDir` is `app/`, so this is server-rendered, not a static export: anything that must reach a crawler has to be rendered on the server. Styling is Tailwind 4: utilities, plus `app/assets/css/main.css` for theme tokens and the few global rules utilities cannot express, UI comes from Headless UI and `@nuxt/icon`, i18n from `@nuxtjs/i18n`, and reactivity helpers from VueUse.

Two external integrations, both behind server routes: the GitHub REST API feeds the open source section, and the Telegram Bot API receives contact form submissions.

The site owner reads Spanish; the repository is written in English (see [Language](#language)).

## Repository layout

```
app/                      srcDir — everything Vue
  app.vue                 root component: global head, font preloads, route loader
  error.vue               error page for every status; 404 gets its own treatment
  app.config.ts           untranslated identity: name, email, social links, navbar menus
  pages/                  one file per route (index, experience, projects/, contact)
    projects/[slug].vue   one page per case study, validated against SITE_ROUTES
  layouts/page.vue        the only layout: skip link, navbar, <main>, footer
  components/             navbar, language selector, back-to-top
    nerv/                 pieces only the NERV theme shows (MagiVote on the 404)
    curriculumVitae/      one component per CV section
    contact/              form, contact details
  composables/            useSiteSeo, useProfileJsonLd, useCareer, useCaseStudies, useSocialLinks
  utils/                  TypeScript interfaces for the CV data and layout config
  plugins/                legacy-hash.client.ts — client-side hop for old #anchors
                          nerv-theme.client.ts — the passphrase that toggles the NERV theme
  assets/css/main.css     Tailwind theme tokens, fonts and global styles
  assets/css/nerv-theme.css  the secret NERV theme: token overrides under html[data-theme="nerv"]
i18n/locales/             es-ES.ts, es-CA.ts, en-US.ts — UI strings *and* all CV content
shared/site.ts            SEO single source of truth, imported by both Vue and Nitro
shared/nerv-theme.ts      storage key and head script that restore the NERV theme before paint
server/
  routes/                 sitemap.xml
  api/                    contact form, GitHub repos, health
  middleware/             noindex on non-production hosts
public/                   favicon, robots.txt, social thumbnail
icon-collections.config.ts  trims icon collections down to what the app uses
.nuxtrc                   typescript.includeWorkspace: keeps server/ and root config files in the type project
nuxt.config.ts            modules, routeRules (legacy 301s), i18n, runtimeConfig
amplify.yml               Amplify build settings
.github/workflows/        ESLint on pull requests
```

Generated and never committed: `.nuxt/`, `.amplify-hosting/`, `node_modules/`.

## Language

**Everything written into the repository is in English**: documentation and Markdown files, commit messages, PR titles and bodies, branch names, code, identifiers, and comments. Chat replies to the repository owner are in Spanish.

The exception is site content, which is user-facing copy and lives in the locale files (`es-ES`, `es-CA`, `en-US`). SEO copy in `shared/site.ts` (titles, descriptions) is deliberately Spanish-only: it is not localised per request.

## Branches and commits

Branch from `main`, and name the branch for the kind of work it carries:

| Prefix | For |
|---|---|
| `feature/` | New or changed behaviour a visitor can see — a page, a section, a redesign, a bug fix to any of it |
| `chore/` | Maintenance with no visible change — dependency updates, CI, tooling, refactors, documentation |
| `hotfix/` | An urgent repair of something broken in production, kept as small as the fix requires |

Use a short kebab-case description after the prefix: `feature/custom-404-page`, `chore/update-eslint`, `hotfix/contact-form-rate-limit`.

Everything goes from `main` back to `main`: branch off it, and open the pull request against it. CI runs ESLint on every pull request.

Commit messages explain **why** the change exists, not just what changed — the diff already says what. One concern per commit: a dependency bump and a feature belong in separate commits.

## Commands

```sh
npm run dev        # dev server
npm run build      # production build -> .amplify-hosting/
npm run preview    # serve the build
npm run lint       # eslint (also runs in CI on every pull request)
npm run lint:fix
```

There is **no test suite**. Verify changes by building and exercising the built server:

```sh
npm run build && node .amplify-hosting/compute/default/server.js   # listens on :3000
```

`npm run build` currently emits **7 warnings**, all from dependencies rather than this code. That is the expected baseline; only warnings beyond those are new:

- 5 Tailwind `SOURCEMAP_BROKEN` notices — one per CSS source: `main.css` and each component `<style>` block (`TheRouteLoader`, `NervAlert`, `NervMagiVote`, `error.vue`).
- 2 `css.devSourcemap option is deprecated`, set internally by `@nuxt/vite-builder` and `@tailwindcss/vite`. `PLUGIN_TIMINGS` warnings are timing-based and appear nondeterministically.

Amplify installs with `npm ci --legacy-peer-deps` (see `amplify.yml`); CI uses plain `npm ci`. Both need `package-lock.json` to be in sync with `package.json` — when it is not, `npm ci` falls back to a resolving install, `vite` stops being hoisted, and the `postinstall` (`nuxt prepare`) fails to resolve it from `@tailwindcss/vite`.

## Architecture

### Content lives in the locale files, not in components

All CV data — personal info, work experience, education, skills, impact metrics, case studies — is in `i18n/locales/{es-ES,es-CA,en-US}.ts` under the `cv` key. Components read it with `tm()` and unwrap each value with `rt()`; they hold no content of their own.

Consequences worth remembering:

- A content fix must be applied to **all three locales**, which have to stay structurally identical.
- Adding or removing a field means touching the three locales, the interface in `app/utils/curriculumVitae.ts`, and the component that renders it.

`app/app.config.ts` holds identity that is not translated: name, email, social links, and the navbar menu definitions.

### Visual language

The site reads as a CI pipeline in a terminal: the career is six stages, the case studies are `artifacts/`, headings are `# comments`. Colours are tokens in `app/assets/css/main.css` (`ink-950`, `panel`, `line`, `muted`, `chip`, `running`, `primary-*`) — use them rather than raw hex. Three type roles: Outfit for display, Plus Jakarta Sans for prose, and the system monospace for everything else. The terminal decoration (`$ deploy …`, `stage 6/6`, `deps`) is `aria-hidden` wherever it would only be noise to a screen reader, with a plain-language equivalent beside it.

### The secret NERV theme

Typing `nerv` anywhere outside a form field swaps the palette for one adapted from [EVA-UI](https://www.ff.bio/ui/evangelion) (MIT); typing it again swaps it back. On touch devices (`(hover: none) and (pointer: coarse)`), which have no keyboard, `?theme=nerv` turns it on instead; elsewhere the parameter is ignored. Either way it is then dropped from the address. EVA-UI itself is a React library, so none of its components are used — only its tokens.

- It is pure CSS: `nerv-theme.css` redefines the `--color-*` tokens (stock ones like `--color-white` and `--color-slate-*` included) under `html[data-theme="nerv"]`. Every colour utility compiles to `var(--color-*)`, so the whole site follows without touching a template. **This only holds while colours are utilities or tokens**: a raw hex in a component will not follow the theme.
- State lives in `useNervTheme()` (`useState`) and is mirrored to `sessionStorage`, so it survives reloads and navigation but ends with the tab. The server cannot know it and always renders the default — crawlers never see the theme — so an inline head script (`shared/nerv-theme.ts`, registered in `nuxt.config.ts`) sets `data-theme` before the first paint, and the plugin adopts that attribute into `isNerv` once Nuxt is ready, silently. The plugin owns the attribute: it is set by hand, not through `useHead`, which would strip it on hydration.
- Because the theme is only known after hydration, anything rendered from `isNerv` appears a moment late. Where that would flash visible content, render both variants and let CSS pick one with `.theme-default-only` / `.theme-nerv-only` (end of `nerv-theme.css`), which follow the attribute from the first paint.
- Alternative terminal decoration (`MAGI>` instead of `$`) is swapped with `isNerv` only on `aria-hidden` text. Real content never changes.
- `NervAlert` confirms each toggle: the plate is decoration, a permanent live region says the same in words.
- Contrast keeps the default theme's bar: every text colour in the NERV palette clears 4.5:1 on `panel`.

### SEO has a single source of truth

`shared/site.ts` is imported by both the Vue app and Nitro, and owns the canonical domain, the social image, the X handle, and `SITE_ROUTES` — every indexable route with its own title and description.

- **Adding a page means adding it to `SITE_ROUTES`.** The sitemap and the page metadata both read from there, so they cannot drift.
- Case studies are the one dynamic route. `/projects/[slug]` 404s on any path missing from `SITE_ROUTES`, so a new case study needs its entry there *and* in `cv.caseStudies` in all three locales, with the same slug.
- Pages call `useSiteSeo('/path')`, which derives title, description, canonical and the whole Open Graph / Twitter block. **Never hand-write meta tags in a component** — that is what this replaced.
- `useProfileJsonLd()` builds the schema.org `ProfilePage` from the same i18n messages and `app.config.ts` links. It belongs on `/` only.

The error page is the deliberate exception: it is `noindex`, so it stays out of `SITE_ROUTES` and takes its titles from the `ERROR_*` constants in the same file.

### The error page

`app/error.vue` replaces `app.vue` for every unhandled error, on the server and on the client. Anything `app.vue` provides has to be repeated there — which is why it mounts its own route loader and sets `lang` and `theme-color` itself.

Only 404 carries the Star Wars line; every other status renders the same layout with neutral copy. The real HTTP status is preserved in both cases.

Under the NERV theme the 404 has its own joke instead: a "pattern orange" alert, the three MAGI voting the route down (`NervMagiVote`), a bent Shinji line, and a hex grid in place of the starfield. Both versions are in the server HTML and the theme classes choose one, so there is no flash. Other statuses only swap the lightsaber for hazard tape; their copy stays neutral.

### Server routes

| Path | Purpose |
|---|---|
| `server/routes/sitemap.xml.ts` | Sitemap generated from `SITE_ROUTES` |
| `server/api/github/repos.get.ts` | Public repos, cached 1 h; returns `[]` on failure so the section hides |
| `server/api/contact.post.ts` | Contact form → Telegram, with honeypot, timing check and rate limiting |
| `server/api/health.ts` | GET/HEAD: liveness plus the commit (written to `.env` by `amplify.yml`) and build time, baked in at build; `no-store` |
| `server/middleware/noindex-non-production.ts` | `X-Robots-Tag: noindex` on preview and local hosts |

The noindex middleware matches non-production hosts **explicitly** rather than negating production. Keep it that way: a detection slip should leave a preview indexable, never de-index the live site.

`public/` shadows Nitro routes, so a file there wins over a route of the same name — `sitemap.xml` must not exist in both.

### Legacy anchors

The site used to be one page with `#anchor` navigation. Two mechanisms keep those links alive:

- `routeRules` in `nuxt.config.ts` — real 301s for the old ids in path form (`/workExperience` → `/experience`).
- `app/plugins/legacy-hash.client.ts` — a client-side hop for the hash form.

A URL fragment never reaches the server, so `/#workExperience` **cannot** be answered with a 301. The client plugin is the only option, and it runs on `app:mounted`: redirecting earlier, while plugins are still initialising, happens before the router is ready and is silently dropped.

## Constraints

- **No new dependencies** unless they are official Nuxt modules, and justify them first.
- SEO and content work must not change the visual design.
- Dependency updates stay inside the ranges in `package.json`. A major — or a transitive major that moves the build toolchain, like vite or TypeScript — is its own change, proposed before it is applied.
- Dependabot (`.github/dependabot.yml`) groups minor and patch updates into one PR for version updates and one for security updates; majors arrive one per package. Every update rewrites `package-lock.json`, so when several dependency PRs are open, apply them together on one `chore/` branch with npm 11.8.0 rather than merging them one by one.
- `overrides` in `package.json` forces `tar` 8 under `@mapbox/node-pre-gyp`, which still asks for the vulnerable 7.x. `tar` 8 dropped the streaming `extract()` that `node-pre-gyp install` uses, so that command fails; nothing here runs it (`@vercel/nft` only uses its binary lookup), but check before adding a native dependency. Remove the override once `node-pre-gyp` supports a patched `tar`.
- A second entry in `overrides` forces `minimatch` 11 under `readdir-glob` 3 (Nitro's `archiver`, only loaded by its Azure preset), which asks for the vulnerable 10.x. `readdir-glob` 4 has the same code and asks for `minimatch` 11 itself: remove the override once `archiver` moves to it.
- `.env` is committed and `.gitignore` has its entry commented out. The Search Console token in it is public by design, but do not add real secrets to that file.
