# CHRONO

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Vitest 3](https://img.shields.io/badge/Vitest-3-6E9F18?logo=vitest&logoColor=white)
[![Chrono CI](https://github.com/BasuGM/Chrono/actions/workflows/ci.yml/badge.svg)](https://github.com/BasuGM/Chrono/actions/workflows/ci.yml)

**Date libraries, engineered.** CHRONO is an interactive React workbench for comparing JavaScript date manipulation libraries side by side — executing **date-fns v4**, **Day.js**, **Luxon**, **Moment.js**, and **Native `Date` + `Intl`** live in the browser against your exact inputs.

- **Run real library engines live.** Compare formatting, calendar arithmetic, strict vs. lenient parsing, IANA timezone conversion, and relative diffs with copyable syntax snippets.
- **Expose subtle React footguns.** Test in-place reference mutation, Jan 31 end-of-month clamping vs. overflow, and impossible dates like `2026-02-30` interactively.
- **Measure footprint and speed.** Model tree-shaken gzipped bundle sizes by capability, run real in-browser performance benchmarks, and get a transparent library recommendation for your stack.

**[Explore the live app →](https://basugm.github.io/Chrono/)**

![CHRONO full-viewport hero showing a minimalist titanium chronograph backdrop, transparent navigation bar, live UTC timestamps across all five date engines, Electric Blue primary CTA, and persistent bottom quick-parse bar](docs/images/hero.png)

**Hero & Live Clock Strip.** A full-viewport studio landing view ticking live UTC timestamps across all five active engines, paired with a showcase carousel and a persistent bottom quick-parse bar accessible from anywhere on the page.

## Quick start

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [CHRONO in development](http://127.0.0.1:5173). Build and preview the production bundle locally with:

```sh
npm run build
npm run preview
```

## Screens

![Live Operations Playground comparing date-fns, Day.js, Luxon, Moment.js, and Native Date + Intl outputs with copyable code snippets and frosted sticky navigation](docs/images/playground.png)

**Live Operations Playground.** Switch between **Format**, **Arithmetic**, **Parse & Validate**, and **Timezones & Diff** tabs. Use quick edge-case presets (`Jan 31 End of Month`, `DST Spring Forward`, `Leap Day`, `Year End`) and watch every library's live computed output and exact equivalent code update instantaneously.

![Mutability Inspector demonstrating Immutable Safe badges for date-fns, Day.js, and Luxon alongside Mutated Original for Moment.js and Native Date](docs/images/mutability.png)

**Mutability Inspector.** Trigger repeated `+1d`, `+7d`, or `+30d` mutations on a shared base date object to see why `Moment.js` and `Native Date` silently mutate original React state references while `date-fns`, `Day.js`, and `Luxon` preserve immutability.

![Bundle and Tree-Shaking Estimator showing interactive feature checkboxes and live gzipped kB proportional bars](docs/images/bundle.png)

**Bundle & Tree-Shaking Estimator.** Check off only the features your React app actually needs — formatting, arithmetic, relative time, IANA timezones, multi-locale i18n, custom strict parsing, or durations — and watch tree-shakable vs. monolithic gzipped footprints recalculate dynamically.

![In-Browser Performance Benchmark displaying live ops/sec, elapsed milliseconds, and relative speed comparisons across all five engines](docs/images/benchmarks.png)

**In-Browser Performance Benchmark.** Pick a real workload (`Parse ISO String`, `Format Timestamp`, `Add 30 Days`, `Difference in Days`, `Timezone Conversion`) and iteration count (`2,000`–`25,000`), then execute live timed loops with JIT warmup directly in your browser.

![Architecture Advisor with four interactive project constraint selectors and a live Recommended Match card showing fit percentages and install command](docs/images/advisor.png)

**Architecture Advisor.** Dial in your bundle budget, timezone complexity, API preference, and migration context to compute weighted fit scores across all five options with a one-click copyable install command.

## Architecture

### Application & Adapter Layer

Every interactive section delegates execution through a single `DateLibraryAdapter` contract (`src/lib/types.ts`), keeping live outputs, edge-case behavior, and displayed code snippets strictly synchronized with the real installed packages.

```mermaid
flowchart TD
    Shell["App Shell · Sticky Frosted Nav · Persistent Quick-Parse Dock"]
    Filter["Global Active Library Filter (1–5 Engines)"]

    Shell --> Hero["Hero Section & Live UTC Clock Strip"]
    Shell --> Filter
    Filter --> Playground["Live Operations Playground (Format · Arithmetic · Parse · Timezones)"]
    Filter --> Mutability["Mutability Inspector"]
    Filter --> Bundle["Bundle & Tree-Shaking Estimator"]
    Filter --> Bench["In-Browser Performance Benchmark"]
    Filter --> Matrix["Technical Capability Matrix"]
    Shell --> Advisor["Architecture Advisor"]

    Playground --> Registry["Unified DateLibraryAdapter Registry"]
    Mutability --> Registry
    Hero --> Registry
    Bench --> Harness["Async Benchmark Harness (JIT Warmup + performance.now)"]
    Bundle --> Catalog["Catalog & Bundle Cost Model"]
    Matrix --> Catalog
    Advisor --> Catalog

    Registry --> DateFns["date-fns v4 + @date-fns/tz"]
    Registry --> DayJs["Day.js + utc / timezone / relativeTime / customParseFormat"]
    Registry --> Luxon["Luxon v3 (Intl-powered)"]
    Registry --> Moment["Moment.js + moment-timezone"]
    Registry --> Native["Native Date + Intl APIs"]
    Harness --> DateFns
    Harness --> DayJs
    Harness --> Luxon
    Harness --> Moment
    Harness --> Native
```

### Live Playground & Quick-Parse Flow

```mermaid
flowchart LR
    Input["User Input: Base Instant · Timezone · Locale · Delta · Raw Date String"] --> State["Shared React State (App.tsx)"]
    Dock["Persistent Bottom Quick-Parse Bar"] -->|Submit raw string| State
    State --> Dispatch["Active Adapters Loop"]
    Dispatch --> Exec["Real In-Browser Execution (No Mocked Outputs)"]
    Exec --> Result["Live Formatted Output + Error/Overflow Flag"]
    Exec --> Snippet["Synchronized Copyable Code Snippet"]
```

### CI & GitHub Pages Delivery Pipeline

```mermaid
flowchart LR
    Trigger["Push / PR to main"] --> Matrix["Chrono CI Matrix"]
    Matrix --> Root["Origin Root Build (VITE_BASE_PATH='')"]
    Matrix --> Subpath["Pages Path Build (VITE_BASE_PATH='/Chrono')"]
    Root --> Checks["tsc -b · vitest run · vite build"]
    Subpath --> Checks
    Checks -->|Push on main| PagesBuild["Deploy Workflow · configure-pages"]
    PagesBuild --> Artifact["Upload dist/ Pages Artifact"]
    Artifact --> Live["Live at basugm.github.io/Chrono/"]
```

## Technology stack

| Area | Technologies |
| --- | --- |
| Application framework | React 19, Vite 6, Node.js 22 |
| Language & styling | TypeScript 5 (strict mode), CSS Custom Properties (Tesla-inspired monochrome-plus-one design system), Lucide React |
| Live date engines | `date-fns` v4 + `@date-fns/tz`, `Day.js` (+ 4 official plugins), `Luxon` v3, `Moment.js` + `moment-timezone`, Native ES2022 `Date` + `Intl` |
| Benchmarking & modeling | Browser `performance.now()` JIT-warmed runner, per-capability gzipped bundle estimator, weighted advisor scoring |
| Testing & verification | Vitest 3, React Testing Library, jsdom, TypeScript project references (`tsc -b`) |
| Delivery & automation | GitHub Actions CI matrix, GitHub Pages (`actions/deploy-pages`) |

## Methodology & engineering notes

- **End-of-month arithmetic:** Adding `+1 month` to `2026-01-31` clamps cleanly to `2026-02-28` in `date-fns`, `Day.js`, `Luxon`, and `Moment.js`, whereas Native `Date.prototype.setUTCMonth` overflows into `2026-03-03`.
- **Strict vs. lenient parsing:** Impossible calendar dates like `2026-02-30` are rejected in strict mode across all libraries; switching to lenient mode illustrates how `Day.js` and Native `Date` silently roll the date into March.
- **Mutability:** In `MutabilityLab`, each engine runs its idiomatic addition API against a base object; `Moment.js` (`.add()`) and Native `Date` (`.setUTCDate()`) mutate the original reference in place unless explicitly cloned.
- **Benchmarking:** Each library runs a short JIT warmup pass before timing, yielding back to the browser event loop (`16 ms`) between engines so the UI stays responsive. Results reflect the visitor's actual CPU and JavaScript engine.
- **Bundle estimates:** Footprint figures represent estimated minified + gzipped kB for base cores plus opt-in functions/plugins/locale data, highlighting tree-shaking economics rather than total `node_modules` disk size.

## Verification

```sh
npm run typecheck
npm run test:run
npm run build
```

- `adapters.test.ts` verifies formatting, strict parsing of `2026-02-30`, end-of-month clamping vs. native overflow, `America/New_York` timezone conversions, relative diffs, and immutability vs. mutation across all five engines.
- `App.test.tsx` verifies live rendering, global library toggles, operation tab switching, bundle estimator updates, mutability badges, and advisor recommendations.

## GitHub Actions and Pages

[Chrono CI](.github/workflows/ci.yml) runs type checks, Vitest unit/component tests, and production builds on every push and pull request to `main` across both origin-root (`VITE_BASE_PATH=''`) and GitHub Pages project-path (`VITE_BASE_PATH=/Chrono`) targets.

[Deploy Chrono to Pages](.github/workflows/pages.yml) builds `dist/` using GitHub Pages' configured base path (`actions/configure-pages@v5`) and deploys through the `github-pages` environment on pushes to `main` or manual dispatch.

To preview the GitHub Pages subpath build locally:

```sh
VITE_BASE_PATH=/Chrono npm run build
VITE_BASE_PATH=/Chrono npm run preview
```
