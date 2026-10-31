# Validation

Release validation performed on 2026-10-30 with Node.js v24.13.0 and npm 11.6.2.

## Commands and results

```bash
npm ci
npm run typecheck
npm test
npm run build
npm pack --dry-run
npm audit --omit=dev --audit-level=low
```

- TypeScript type check: exit 0.
- Vitest 4.1.12: 1 test file passed; 14 tests passed.
- Build: ESM 6.74 KB, CJS 8.15 KB, and both type declaration formats generated.
- Package preview: 7 files, including bundles, declarations, README, license, and manifest.
- Production dependency audit: zero reported vulnerabilities.

The tests cover open/closed rendering, ARIA attributes, Escape and backdrop dismissal, initial focus, Tab/Shift+Tab wrapping, focus restoration, scroll locking, background hiding, render-prop children, and useModal state changes. The labelled dialog fixture passes its axe-core smoke check.

## Dependency audit and limits

Compatible lockfile updates reduced the full dependency audit from 10 findings (1 low, 3 moderate, 6 high) to one low-severity esbuild development dependency finding, GHSA-g7r4-m6w7-qqqr. A second `npm audit fix` did not resolve that remaining finding. This is not a clean full dependency audit.

Tests use React 18.3.1 and jsdom. Manual VoiceOver/NVDA testing and a real-browser keyboard walkthrough were not performed. These checks do not establish accessibility compliance for a consuming application. Nested modal stacks are unsupported.
