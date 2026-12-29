# Product brief

| Fact                                                                                                                                          | Source          | Date       |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- |
| Interactive learning site about prospecting methods, Sales Ops vs. RevOps and MEDDIC / MEDDPICC, seen from the Forward Deployed Engineer role | Owner's request | 2026-12-28 |
| It uses the GCatcode brand, and Astro + Tailwind + Vue when needed                                                                            | Owner's request | 2026-12-28 |
| Extra topics and teaching resources are welcome when they help to learn the key topics                                                        | Owner's request | 2026-12-28 |
| Sources must be shown and must come from trustworthy sites                                                                                    | Owner's request | 2026-12-28 |

## Decisions made while building

- Two supporting modules: the FDE role, and the path from pilot to contract.
- One fictional case, Distribuidora Norte, runs through every module. Its
  figures live in `src/content/case.json` and are labelled as fictional on the site.
- UI copy in Spanish (es-MX) with English terms kept, plus English phrases to
  practice out loud.

## Source policy

Every factual claim cites an id from `src/content/sources.json`, which records the
publisher, the kind (primary, secondary, disputed) and the trust level:

- `official`: laws, courts, regulators, service documentation, or a company
  describing itself.
- `reference`: established publishers, companies and authors in the field.
- `vendor`: data from a company with a commercial interest. Citations show the
  label next to the claim.

Claims without a trustworthy source are removed or presented as our own advice.
Tests reject unknown ids, unused sources and a list of blocked domains.
