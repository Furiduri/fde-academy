# Agents and project skills

Guide for AI agents working on this repository. Claude Code loads it through
`CLAUDE.md`; other agents read it directly.

## Project summary

Interactive learning site in Spanish (es-MX) that teaches go-to-market concepts
to engineers preparing for a Forward Deployed Engineer (FDE) role: prospecting,
Sales Ops vs. RevOps and MEDDIC / MEDDPICC, plus the supporting topics they need.
It uses the GCatcode brand. There is no backend: progress lives in the browser.

- **Stack.** Astro 7 (static), Vue 3 islands, Tailwind CSS 4, Fontsource fonts, Vitest. Node >= 22.23.4
- **Repository.** `Furiduri/fde-academy`, base branch `main`.
- **Hosting.** Firebase Hosting, project `fde-academy-gctacode`, at `https://fde-academy.gcatcode.com`. Every push to `main` deploys to production.

## Language rules

| Artifact                                               | Language                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Code, identifiers, code comments                       | English                                                                        |
| Commits, branch names (ASCII only)                     | English                                                                        |
| Issues, pull requests, review comments                 | English                                                                        |
| `AGENTS.md`, `CLAUDE.md`, skills, `README.md`, `docs/` | English                                                                        |
| ADRs (`docs/adr/`)                                     | Spanish                                                                        |
| UI copy                                                | Neutral Spanish (es-MX), with "tú"; English sales terms are kept and explained |

Reply to the user in the user's language.

## Workflow

Every change follows this sequence (details in `fde-academy-workflow` and `fde-academy-pr`):

1. **Sync with `main`.** `git fetch origin`, then confirm the branch is not behind `origin/main`.
2. **Issue first.** Find the issue for the task; if none exists, create it with the template that matches its `type:*`.
3. **Branch per issue.** `type/N-short-desc` from updated `main`, created before the first edit.
4. **One commit per completed task.** Conventional Commits, closed scope list.
5. **PR when the issue is complete.** `Closes #N` when every closing criterion is met. `Refs #N` when something remains: then comment on the issue explaining why and what is left.
6. **Human review gate.** CI fails on purpose until the maintainer marks every changed file as **Viewed** on GitHub. That red check is expected; never try to make it pass.

## Non-negotiable rules

- **Never assume project state from memory.** Read the repo, the issue and the ADRs first.
- **No commit, push, PR, or merge without explicit user confirmation** for that specific action.
- **The agent never merges** and never marks files as viewed (no `markFileAsViewed`, no re-running the review gate).
- **Stage explicit paths.** Never `git add .` / `-A`. Never stage `.atl/`, `.env*`, logs, `dist/`.
- **No AI attribution**: no `Co-Authored-By`, no "Generated with" lines anywhere.
- **Finish the current issue before starting the next one** (merged, or parked by the maintainer).
- **Findings outside the active issue get their own issue**, never folded into the current branch.
- **A guard never seen failing is an assumption.** Break it, confirm the error, restore.
- **Report what was NOT verified.**
- **An accepted ADR is immutable**; supersede it with a new one (`fde-academy-docs`).
- **Never invent facts.** Every factual claim cites a source from `src/content/sources.json` (policy in `docs/product/brief.md`). Without a trustworthy source, remove it or present it as our own advice.
- **Distribuidora Norte is fictional.** Its figures come from `src/content/case.json`, and pages say it is a made-up case.
- **No personal data and no third-party requests** on the site.
- Record open questions in `docs/product/open-questions.md`.

## Sources of truth

- `docs/adr/README.md`: ADR index and states.
- GitHub issues in `Furiduri/fde-academy`: scope and closing criteria.
- `package.json` and `.github/workflows/`: what actually runs.

## Verification commands

| Command                | What it checks                        |
| ---------------------- | ------------------------------------- |
| `npm run verify`       | Everything CI runs, in the same order |
| `npm run lint`         | ESLint                                |
| `npm run format:check` | Prettier                              |
| `npm run typecheck`    | `astro check` and `vue-tsc --noEmit`  |
| `npm test`             | Vitest                                |
| `npm run build`        | Production build                      |

Report every command you ran and every one you did not.

## Architecture

- `src/lib/`: pure logic, no Vue, Astro or browser globals. Tested with Vitest.
- `src/content/`: all the site's data as `.json`, one file per topic. No texts of an exercise inside a component.
- `src/data/`: typed access to `src/content/`, plus derived values. Never imports components.
- What a result means is decided in `src/lib` (a function returns the id of a reading) and written in the lab's `.json`; the component only shows it with `ui/FeedbackBox.vue`.
- `src/components/ui/` pieces do one job each and know no exercise: reuse them before writing markup for a button group, a set of number fields or a result.
- Never link a glossary term by hand. Wrap static text in `ui/TermLinks.astro` and island text in `ui/TermText.vue`; new wordings go to `aliases` in `glossary.json`. Every dialog uses `ui/ModalDialog.vue`.
- A lab receives its content as a prop from the page. Same interaction with other content means another `.json`, never a copied component.
- `src/composables/useStore.ts`: the only place that touches the progress in `localStorage`. The light or dark choice has its own key (`src/lib/theme.ts`). Changing the stored shape requires a new `STORE_VERSION`.
- `src/components/labs/`: Vue islands. Content outside them must be readable without JavaScript.
- `src/styles/global.css`: brand tokens and section themes. Components use the semantic names (`surface`, `fg`, `muted`, `accent`), never a fixed color for text or backgrounds: light and dark mode change the value behind each name.

## Skill index

| Skill                  | Path                                           | Use when                                       |
| ---------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `fde-academy-workflow` | `.claude/skills/fde-academy-workflow/SKILL.md` | Starting or resuming work, picking up an issue |
| `fde-academy-pr`       | `.claude/skills/fde-academy-pr/SKILL.md`       | Creating an issue, branch, commit or PR        |
| `fde-academy-docs`     | `.claude/skills/fde-academy-docs/SKILL.md`     | Writing an ADR or a doc under `docs/`          |

## What is enforced

| Rule                                                                                      | Check                                                          |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| PR links an issue (`Closes`/`Refs #N`; Dependabot exempt) and has one `type:*` label      | `.github/workflows/pr-policy.yml`                              |
| Every changed file reviewed by the maintainer                                             | `.github/workflows/review-gate.yml` (`All files viewed`)       |
| Lint, format, types, tests, build                                                         | `.github/workflows/ci.yml` (`npm run verify`)                  |
| Secrets                                                                                   | `.github/workflows/secrets.yml` (gitleaks)                     |
| `src/lib` stays free of the framework and the browser; `src/data` never imports the UI    | ESLint `no-restricted-imports` and `no-restricted-globals`     |
| Cited sources exist, are listed by their module and are not from a blocked domain         | `src/data/data.test.ts` and the `Cite` component at build time |
| Every `.json` in `src/content` matches its schema                                         | `src/data/content.test.ts`                                     |
| Every acronym in the texts is in the glossary                                             | `src/data/data.test.ts`                                        |
| Quizzes have one correct answer; the simulator has no dead ends and reaches every outcome | `src/data/data.test.ts`                                        |
| Titles and descriptions fit in search results                                             | `src/lib/seo.ts`, at build time                                |
| No ADR left in Propuesta on `main`                                                        | `.github/workflows/adr-status.yml`                             |

Not enforced: no check that source URLs stay online (several publishers block
automated requests), and no automated accessibility or browser test. The preview
workflow has a path filter: never mark it as a required check. Rules without a
check are validated manually; say so when you do.
