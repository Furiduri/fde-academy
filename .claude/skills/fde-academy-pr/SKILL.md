---
name: fde-academy-pr
description: 'Trigger: create issue, branch, commit, pull request, PR, Closes/Refs, follow-up issue on fde-academy. Apply issue, commit and PR conventions.'
license: Apache-2.0
metadata:
  author: 'Furiduri'
  version: '1.0'
---

## Activation Contract

Load before creating an issue, a branch, a commit, or a pull request in this repo.

## Hard Rules

- Everything here is written in English.
- Issues use the section headings of the matching form in `.github/ISSUE_TEMPLATE/` and exactly one `type:*` label.
- Branch: `<type>/<N>-<short-desc>`, lowercase ASCII, `type` from `feat fix docs refactor test chore ci perf`.
- Commit header: `<type>(<scope>): <imperative summary>`, max 72 chars. Scopes: `content`, `prospecting`, `revops`, `meddpicc`, `fde`, `ui`, `lib`, `seo`, `ci`, `docs`, `deps`. One commit per completed task.
- Stage explicit paths only. No AI attribution, no `Co-Authored-By`.
- One PR per issue. The PR body follows `.github/PULL_REQUEST_TEMPLATE.md`; its title uses the commit header format.
- `Closes #N` only when every closing criterion is met; otherwise `Refs #N` plus an issue comment (see gates).
- Never mark files as viewed, never re-run `Review Gate`, never merge.
- Ask confirmation before each commit, push, PR and issue comment that records a decision.

## Decision Gates

| Case                                     | Issue form    | Label                                                       |
| ---------------------------------------- | ------------- | ----------------------------------------------------------- |
| New capability or visible improvement    | `feature.yml` | `type:feat`                                                 |
| Broken behavior                          | `bug.yml`     | `type:fix`                                                  |
| Docs, refactor, tests, tooling, CI, perf | `task.yml`    | `type:docs` / `refactor` / `test` / `chore` / `ci` / `perf` |

| PR state                      | Body        | Extra                                                                                                                                                        |
| ----------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All closing criteria met      | `Closes #N` | —                                                                                                                                                            |
| Something left for a later PR | `Refs #N`   | Before opening the PR, comment on #N starting with `## Pending work`: why it stops here, what remains (checklist), follow-up plan. `pr-policy.yml` checks it |

## Execution Steps

1. Issue: `gh issue create --title "<type>(<scope>): <summary>" --label type:<t> --body-file <file>` with the form's sections (Context, Closing criteria as checkboxes, Dependencies).
2. Branch: from updated `main` (`fde-academy-workflow`).
3. Commit per task: `git add <paths>`, `git commit -m "<header>"`; read `git show --stat HEAD` after.
4. Before the PR: `npm run verify`; `git fetch origin && git merge origin/main` if behind; `git push -u origin HEAD`.
5. If `Refs #N`: first `gh issue comment <N> --body-file <file>` with the `## Pending work` comment.
6. PR: `gh pr create --base main --title "<header>" --label type:<t> --body-file <file>`. Fill Verification with commands run and the "Not verified" list.
7. Read the PR back (`gh pr view --json body,labels`) and tell the user it awaits their `Viewed` review; `All files viewed` stays red until then.

## Output Contract

Return the issue/PR URLs, branch, commits (hash + header), checks run, and anything left pending with its issue.

## References

- `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/` — body formats.
- `.github/workflows/pr-policy.yml`, `review-gate.yml` — what CI enforces.
