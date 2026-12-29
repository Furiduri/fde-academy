# Open questions

| Question                                                 | Effect while open                                            | Since      |
| -------------------------------------------------------- | ------------------------------------------------------------ | ---------- |
| DNS record and certificate of `fde-academy.gcatcode.com` | The production build names a domain that does not answer yet | 2026-12-28 |
| English version                                          | The site is Spanish only                                     | 2026-12-28 |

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
