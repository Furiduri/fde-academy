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

## Deploy

**Hosting and domain are not decided yet**, so there is no deploy workflow, no
staging and no production ([open questions](docs/product/open-questions.md)).
The output is plain static files:

1. Set the domain, without a trailing slash, and build:

   ```bash
   SITE_URL=https://example.com npm run build
   ```

2. Publish `dist/` on any static host. Serve `404.html` for unknown paths.
3. Check that `/robots.txt` allows indexing, `/sitemap-index.xml` exists, pages
   have a canonical URL and no `noindex`.

| Variable   | Required      | Effect                                       |
| ---------- | ------------- | -------------------------------------------- |
| `SITE_URL` | In production | Enables canonical URLs, sitemap and indexing |

The site has no database, secrets or connections to other services.
