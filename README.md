# FDE Academy

Interactive site in Spanish that teaches go-to-market concepts to engineers who
work, or want to work, as Forward Deployed Engineers. A GCatcode project.

| Section                                | Path                       |
| -------------------------------------- | -------------------------- |
| The FDE role                           | `/rol-fde/`                |
| Prospecting                            | `/prospeccion/`            |
| Sales Ops vs. RevOps                   | `/revops/`                 |
| MEDDIC / MEDDPICC                      | `/meddpicc/`               |
| From pilot to contract                 | `/del-piloto-al-contrato/` |
| Deal simulator                         | `/simulador/`              |
| Flashcards and mixed exam              | `/repaso/`                 |
| Glossary                               | `/glosario/`               |
| Resources, disputed claims and sources | `/recursos/`               |

## Stack

Astro 7 (static output), Vue 3 islands, Tailwind CSS 4, self-hosted fonts
(Fontsource) and Vitest. There is no backend: progress is stored in the browser
([ADR-0001](docs/adr/0001-sitio-estatico-con-islas-vue.md)).

## Local development

Requires Node >= 22.23.4.

```bash
npm install
npm run dev      # http://localhost:4321
npm run verify   # everything CI runs
```

## Structure

```text
src/
├── lib/          pure logic (formulas, scoring, graph, Leitner), no Vue or DOM
├── content/      all the site's data, one .json file per topic
├── data/         typed access to content/, and values derived from it
├── composables/  browser state (progress, in one versioned localStorage key)
├── components/
│   ├── ui/       shared pieces
│   ├── module/   parts of a module page
│   └── labs/     interactive exercises
├── layouts/
├── pages/        lesson text and page composition
└── styles/       brand tokens, section themes, light and dark mode
```

### Changing content

- Cite with `<Cite in="module" ids={['source-id']} />`. The id must exist in
  `src/content/sources.json` and be listed in that module's `sourceIds`.
- Source policy: [docs/product/brief.md](docs/product/brief.md).
- Lesson ids and titles live in `src/content/modules/<slug>.json`; the page only
  renders them, in the same order.
- Exercises live in `src/content/labs/`. A page passes one to its component as a
  prop: `<SortLab client:visible lab={rolesLab} />`. A new sorting exercise is a
  new file, not a new component.
- What a result means (title, reason and color) is under `readings` in the same
  file. The rule that picks one is a tested function in `src/lib/`.
- Glossary terms link themselves: `TermLinks.astro` (pages) and `TermText.vue`
  (islands) mark every `term` and `aliases` of `src/content/glossary.json`, and
  `GlossaryDialog.vue` opens them in place. Add an alias to link another wording.
- Every file has a schema in `src/data/content.test.ts`; `npm test` names the
  field that does not match.

## CI

| Workflow                                   | What it does                                              |
| ------------------------------------------ | --------------------------------------------------------- |
| `ci.yml`                                   | `npm run verify` on every pull request and push to `main` |
| `secrets.yml`                              | Gitleaks on new commits, full history every week          |
| `pr-policy.yml`                            | Issue link (not for Dependabot) and one `type:*` label    |
| `review-gate.yml`, `review-gate-rerun.yml` | Red until the maintainer views every changed file         |
| `adr-status.yml`                           | Fails while an ADR is in `Propuesta`                      |
| `firebase-hosting-pull-request.yml`        | Preview per PR, only when the built site can change       |
| `firebase-hosting-merge.yml`               | Deploys `main` to production                              |

## Deploy

Static files on Firebase Hosting, project `fde-academy-gctacode`, served at
<https://fde-academy.gcatcode.com>
([ADR-0002](docs/adr/0002-firebase-hosting-en-subdominio-propio.md)). There is no
manual step: a push to `main` deploys to production and a pull request gets a
preview URL. To undo a deploy, use the release history in the Firebase console.

| Variable or secret                              | Where                        | Effect                                                        |
| ----------------------------------------------- | ---------------------------- | ------------------------------------------------------------- |
| `SITE_URL`                                      | `firebase-hosting-merge.yml` | Enables canonical URLs, sitemap, structured data and indexing |
| `FIREBASE_SERVICE_ACCOUNT_FDE_ACADEMY_GCTACODE` | GitHub Actions secret        | Lets the workflows deploy                                     |

Keep the `fde-academy` DNS record in Cloudflare as "DNS only". With the proxy on,
Cloudflare injects its analytics script, which breaks the "no tracking" promise,
and adds rules to `robots.txt` that block AI assistants.

Never set `SITE_URL` in previews: without it, every page is `noindex`.

To try the hosting rules locally: `npm run build`, then
`firebase emulators:start --only hosting --project demo-fde-academy`. It covers
redirects and the 404 page, but does not send the custom headers: check those on a
preview URL.

### Search engines

- `title` and `description` of a module live under `seo` in
  `src/content/modules/<slug>.json`; other pages pass them to `BaseLayout`. The
  build fails over 60 and 160 characters (`src/lib/seo.ts`).
- Pages that must stay out of search results pass `indexable={false}`.
- Social image: `public/og-image.png`, a 1200 × 630 screenshot of
  `docs/identity/og-image.html`.

The site has no database, secrets or connections to other services.
