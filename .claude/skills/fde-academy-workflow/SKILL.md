---
name: fde-academy-workflow
description: 'Trigger: starting or resuming work on fde-academy, continue, seguimos, pick up issue #N, fix a bug. Enforce sync-with-main and issue-first work.'
license: Apache-2.0
metadata:
  author: 'Furiduri'
  version: '1.0'
---

## Activation Contract

Load when a session starts or resumes work on this repo: a new task, "continue", a numbered issue, or a bug report.

## Hard Rules

- Never assume state from memory: read git, the issue and the ADRs before acting.
- Never edit files on `main` or on a branch that belongs to another issue.
- Ask one question at a time, then stop.
- Verify before asserting; if you cannot verify, say so.
- Reproduce a bug with a failing test first when feasible.
- Every commit, push, PR and merge needs explicit confirmation. The agent never merges.
- A failing `All files viewed` check is expected until the maintainer reviews; never work around it.
- For UI or user-facing flows, browser smoke tests ("la bala") must inspect actual rendered screenshots (desktop + mobile) for UI/UX quality—not just functional DOM/HTTP checks. Look for visual defects, alignment, contrast, wrapping, and concrete UX improvements before opening the PR.

## Decision Gates

| Situation                                                            | Action                                                      |
| -------------------------------------------------------------------- | ----------------------------------------------------------- |
| Local `main` behind `origin/main`                                    | `git switch main && git pull --ff-only` before branching    |
| Work branch behind `origin/main`                                     | `git merge origin/main` (never rebase a pushed branch)      |
| No issue for the task                                                | Create it with `fde-academy-pr` (the request authorizes it) |
| Previous issue has open PR or unpushed commits                       | Finish it or get it parked by the maintainer first          |
| Finding outside the active issue                                     | Create a follow-up issue; never fold it in                  |
| Decision costs money, shapes the product, or changes an accepted ADR | Ask the maintainer                                          |
| Decision fits the ADR criterion                                      | Propose an ADR with `fde-academy-docs`                      |

## Execution Steps

1. Sync: `git fetch origin --prune`, `git status -sb`, `git branch --show-current`. Check `git rev-list --count HEAD..origin/main` is `0`; if not, apply the gate above.
2. Find the issue: `gh issue list --search "<keywords>"`, then `gh issue view <N> --comments`. If missing, create it (`fde-academy-pr`).
3. Branch from updated `main`: `git switch -c <type>/<N>-<short-desc>`.
4. Work task by task from the issue's closing criteria. After each completed task: run the relevant checks, then commit it alone (`fde-academy-pr`).
5. For UI or user-facing changes, run a live browser smoke test ("la bala") across desktop and mobile viewports: verify end-to-end functionality with zero console/CSP errors, **visually inspect captured screenshots**, fix visual/layout defects, and surface or apply high-value UX/UI improvements.
6. When every task is done: run full verification (`verify`), sync with `origin/main` again, then open the PR (`fde-academy-pr`).
7. Tell the user the PR is waiting for their file-by-file review (`Viewed`) and merge.

## Output Contract

Report: issue and branch, commits made, commands run with results, visual UI/UX inspection findings (for UI work), what was NOT verified, and the next action waiting on the user.

## References

- `AGENTS.md` — rules, verification commands, enforced checks.
