# Open questions

| Question                                                  | Effect while open                                                                                          | Since      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------- |
| Production domain (a `gcatcode.com` subdomain or its own) | The build emits `noindex`, a closed `robots.txt`, and no canonical URLs or sitemap until `SITE_URL` is set | 2026-12-28 |
| Hosting                                                   | There is no deploy workflow                                                                                | 2026-12-28 |
| English version                                           | The site is Spanish only                                                                                   | 2026-12-28 |
| Social sharing image                                      | No `og:image`; it needs an absolute URL, so it depends on the domain                                       | 2026-12-28 |

## Known issues

- `npm audit` reports advisories in `css-what`, `css-select` and `domutils`,
  which Astro pulls in through `svgo`. They only affect the build, which
  processes this repository's own files. The suggested fix downgrades Astro to a
  previous major, so it is not applied. Check again on every Astro update.
- TypeScript stays below 6.1. `typescript-eslint` 8 requires `<6.1.0` and
  `@astrojs/check` 0.9 requires 5 or 6, so `.github/dependabot.yml` ignores later
  versions. Without that rule the npm run of Dependabot fails with
  `dependency_file_not_resolvable`. Remove the rule once both support
  TypeScript 7; check with `npm view typescript-eslint peerDependencies` and
  `npm view @astrojs/check peerDependencies`.
