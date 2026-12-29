---
name: fde-academy-docs
description: 'Trigger: ADR, architecture decision, decisión, document, docs/, README, open questions on fde-academy. Write ADRs and repo docs in the project format.'
license: Apache-2.0
metadata:
  author: 'Furiduri'
  version: '1.0'
---

## Activation Contract

Load before writing or changing an ADR, a file under `docs/`, or the `README.md`.

## Hard Rules

- ADRs are written in Spanish; every other doc in English.
- ADR file: `docs/adr/NNNN-titulo-en-kebab-case.md`, next consecutive number, never reused.
- ADR sections: `Estado`, `Fecha`, `Contexto`, `Decisión`, `Alternativas consideradas`, `Consecuencias`.
- An ADR travels in the PR that implements it, as `Propuesta`, and is set to `Aceptada` in that same PR before merge. `adr-status.yml` fails while any ADR on the branch is `Propuesta`.
- An accepted ADR is immutable. Allowed edits: the `Estado` line, the link to the superseding ADR, typos and broken links. Any substantive change is a new ADR that supersedes it.
- ADRs hold technical/architectural decisions only. Business rules (prices, terms, deadlines) go to `docs/product/`.
- Business facts in `docs/product/brief.md` carry their source and date. Unknowns go to `docs/product/open-questions.md`; never invent them.
- Update `docs/adr/README.md` (index table and "Pendientes") in the same commit as the ADR.

## Decision Gates

| Content                                              | Destination                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Motive not evident from code and expensive to revert | New ADR                                                                   |
| Change to an accepted decision                       | New ADR that supersedes the old one; old one gets `Superada por ADR-NNNN` |
| Convention for agents                                | `AGENTS.md` or the relevant skill                                         |
| Client facts, content status, open questions         | `docs/product/`                                                           |
| Meeting notes                                        | `docs/meetings/YYYY-MM-DD-topic.md`                                       |

## Execution Steps

1. Read `docs/adr/README.md` and the ADRs the change touches.
2. Write the doc or ADR; for ADRs list real alternatives with why they lost.
3. Update the ADR index and any superseded ADR's `Estado` line.
4. Commit with scope `adr` or `docs` via `fde-academy-pr`.

## Output Contract

Return the files written, the ADR number and state, and any superseded ADR.

## References

- `docs/adr/0000-proceso-de-adr.md` — ADR process.
- `docs/adr/README.md` — index.
