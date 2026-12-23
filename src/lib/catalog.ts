import {
  BundleFeature,
  FormatPreset,
  LibraryId,
  MatrixRow,
  AdvisorAnswers,
} from './types';

export const LIBRARY_ORDER: LibraryId[] = [
  'date-fns',
  'dayjs',
  'luxon',
  'moment',
  'native',
];

export const TIMEZONE_OPTIONS = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'America/New_York (ET)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (CET/CEST)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST +05:30)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST +09:00)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT)' },
];

export const LOCALE_OPTIONS = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'de-DE', label: 'Deutsch (DE)' },
  { value: 'fr-FR', label: 'Français (FR)' },
  { value: 'ja-JP', label: '日本語 (JP)' },
  { value: 'hi-IN', label: 'हिन्दी (IN)' },
];

export const FORMAT_PRESETS: { id: FormatPreset; label: string; example: string }[] = [
  { id: 'iso', label: 'ISO 8601', example: '2026-12-23T18:00:00Z' },
  { id: 'long', label: 'Long Date', example: 'December 23, 2026' },
  { id: 'short', label: 'Short Date + Time', example: '12/23/2026, 6:00 PM' },
  { id: 'time24', label: '24h Timestamp', example: '2026-12-23 18:00:00' },
  { id: 'weekday', label: 'Weekday + Month', example: 'Wed, Dec 23, 2026' },
];

export const DATE_SCENARIO_PRESETS = [
  {
    id: 'now',
    label: 'Live Now',
    iso: '',
    hint: 'Current system instant',
  },
  {
    id: 'eom',
    label: 'Jan 31 (End of Month)',
    iso: '2026-01-31T15:30:00.000Z',
    hint: 'Test +1 month clamping behavior',
  },
  {
    id: 'dst',
    label: 'DST Spring Forward',
    iso: '2026-03-08T06:30:00.000Z',
    hint: 'US Eastern jumps 01:59 EST → 03:00 EDT',
  },
  {
    id: 'leap',
    label: 'Leap Day (Feb 29)',
    iso: '2024-02-29T12:00:00.000Z',
    hint: 'Test +1 year across a leap year',
  },
  {
    id: 'yearend',
    label: 'Year End (Dec 31)',
    iso: '2026-12-31T23:45:00.000Z',
    hint: 'Observe cross-year timezone shifts',
  },
];

export const PARSE_TEST_STRINGS = [
  { label: 'Valid ISO', value: '2026-12-23T18:30:00Z' },
  { label: 'Impossible Date', value: '2026-02-30' },
  { label: 'US Slash Format', value: '12/23/2026' },
  { label: 'Partial Date', value: '2026-07' },
  { label: 'Invalid String', value: 'not-a-valid-date' },
];

export const BASE_BUNDLE_KB: Record<LibraryId, number> = {
  'date-fns': 0.8,
  dayjs: 2.0,
  luxon: 23.2,
  moment: 72.1,
  native: 0,
};

export const BUNDLE_FEATURES: BundleFeature[] = [
  {
    id: 'format',
    name: 'Date Formatting',
    description: 'Token-based or localized date formatting',
    costsKb: { 'date-fns': 4.2, dayjs: 0.0, luxon: 0.0, moment: 0.0, native: 0.0 },
  },
  {
    id: 'arithmetic',
    name: 'Add & Subtract',
    description: 'Calendar-aware date math (years, months, days)',
    costsKb: { 'date-fns': 1.6, dayjs: 0.0, luxon: 0.0, moment: 0.0, native: 0.0 },
  },
  {
    id: 'relative',
    name: 'Relative Time',
    description: 'Humanized strings ("3 days ago", "in 2 months")',
    costsKb: { 'date-fns': 2.8, dayjs: 0.7, luxon: 0.0, moment: 0.0, native: 0.0 },
  },
  {
    id: 'timezone',
    name: 'IANA Timezones',
    description: 'DST-aware zone conversion (e.g. America/New_York)',
    costsKb: { 'date-fns': 2.1, dayjs: 1.5, luxon: 0.0, moment: 29.4, native: 0.0 },
  },
  {
    id: 'locales',
    name: 'Multi-Locale i18n (4 locales)',
    description: 'Localized month/weekday names beyond English',
    costsKb: { 'date-fns': 3.4, dayjs: 2.2, luxon: 0.0, moment: 14.0, native: 0.0 },
  },
  {
    id: 'customParse',
    name: 'Custom Strict Parsing',
    description: 'Parsing non-ISO formats with strict calendar checks',
    costsKb: { 'date-fns': 4.9, dayjs: 1.4, luxon: 0.0, moment: 0.0, native: 0.0 },
  },
  {
    id: 'durations',
    name: 'Duration & Intervals',
    description: 'Structured duration objects and interval math',
    costsKb: { 'date-fns': 1.9, dayjs: 1.6, luxon: 0.0, moment: 0.0, native: 0.0 },
  },
];

export const FEATURE_MATRIX_ROWS: MatrixRow[] = [
  {
    feature: 'API Paradigm',
    category: 'Architecture',
    values: {
      'date-fns': 'Pure functions on native Date',
      dayjs: 'Chainable wrapper (Moment-like)',
      luxon: 'Immutable DateTime / Duration / Interval classes',
      moment: 'Mutable chainable wrapper',
      native: 'Mutable Date + Intl formatters',
    },
  },
  {
    feature: 'Immutability',
    category: 'Architecture',
    values: {
      'date-fns': 'Immutable (returns new Date)',
      dayjs: 'Immutable (returns new instance)',
      luxon: 'Immutable (returns new DateTime)',
      moment: 'Mutable in place (bug-prone)',
      native: 'Mutable in place (.setDate mutates)',
    },
  },
  {
    feature: 'Tree-Shaking',
    category: 'Architecture',
    values: {
      'date-fns': 'Full per-function ESM tree-shaking',
      dayjs: 'Core + opt-in micro-plugins',
      luxon: 'Partial (class methods bundled together)',
      moment: 'None (monolithic bundle)',
      native: '0 kB built into runtime',
    },
  },
  {
    feature: 'IANA Timezones',
    category: 'Timezones & i18n',
    values: {
      'date-fns': 'First-class via @date-fns/tz (Intl)',
      dayjs: 'Via utc + timezone plugins (Intl)',
      luxon: 'Built-in via browser Intl API',
      moment: 'Requires moment-timezone (~29 kB+)',
      native: 'Display via Intl.DateTimeFormat only',
    },
  },
  {
    feature: 'Locale Data Source',
    category: 'Timezones & i18n',
    values: {
      'date-fns': 'Importable locale modules',
      dayjs: 'Importable locale files',
      luxon: 'Zero-byte browser Intl API',
      moment: 'Bundled locale modules',
      native: 'Zero-byte browser Intl API',
    },
  },
  {
    feature: 'TypeScript Experience',
    category: 'Developer Experience',
    values: {
      'date-fns': 'Written in TypeScript',
      dayjs: 'Built-in .d.ts (plugin augmentation)',
      luxon: 'DefinitelyTyped (@types/luxon)',
      moment: 'Built-in legacy .d.ts',
      native: 'Built-in lib.dom.d.ts',
    },
  },
  {
    feature: 'Maintenance Status',
    category: 'Developer Experience',
    values: {
      'date-fns': 'Actively maintained (v4)',
      dayjs: 'Actively maintained (v1)',
      luxon: 'Actively maintained (v3)',
      moment: 'Maintenance mode (legacy only)',
      native: 'ECMAScript standard',
    },
  },
];

export const BENCHMARK_WORKLOADS: {
  id: 'parse' | 'format' | 'add' | 'diff' | 'timezone';
  label: string;
  description: string;
}[] = [
  {
    id: 'parse',
    label: 'Parse ISO String',
    description: 'Parse "2026-12-23T18:30:00.000Z" into a date value',
  },
  {
    id: 'format',
    label: 'Format Timestamp',
    description: 'Format a date into "YYYY-MM-DD HH:mm:ss"',
  },
  {
    id: 'add',
    label: 'Add 30 Days',
    description: 'Perform calendar arithmetic (+30 days)',
  },
  {
    id: 'diff',
    label: 'Difference in Days',
    description: 'Calculate elapsed whole days between two instants',
  },
  {
    id: 'timezone',
    label: 'Timezone Conversion',
    description: 'Convert UTC instant into America/New_York wall clock',
  },
];

export function scoreLibrariesForAdvisor(answers: AdvisorAnswers): {
  id: LibraryId;
  score: number;
  reason: string;
}[] {
  const scores: Record<LibraryId, number> = {
    'date-fns': 50,
    dayjs: 50,
    luxon: 50,
    moment: 15,
    native: 45,
  };

  if (answers.bundleBudget === 'strict') {
    scores.native += 30;
    scores.dayjs += 26;
    scores['date-fns'] += 22;
    scores.luxon -= 8;
    scores.moment -= 30;
  } else if (answers.bundleBudget === 'balanced') {
    scores['date-fns'] += 18;
    scores.dayjs += 18;
    scores.luxon += 14;
    scores.native += 8;
  } else {
    scores.luxon += 20;
    scores['date-fns'] += 15;
    scores.dayjs += 10;
  }

  if (answers.timezoneNeeds === 'heavy') {
    scores.luxon += 30;
    scores['date-fns'] += 20;
    scores.dayjs += 10;
    scores.native -= 18;
    scores.moment += 5;
  } else if (answers.timezoneNeeds === 'moderate') {
    scores['date-fns'] += 18;
    scores.luxon += 18;
    scores.dayjs += 15;
    scores.native += 5;
  } else {
    scores.native += 22;
    scores.dayjs += 16;
    scores['date-fns'] += 16;
  }

  if (answers.apiStyle === 'functional') {
    scores['date-fns'] += 28;
    scores.native += 6;
  } else if (answers.apiStyle === 'chainable') {
    scores.dayjs += 22;
    scores.luxon += 24;
    scores.moment += 10;
  } else {
    scores.native += 32;
    scores['date-fns'] += 12;
  }

  if (answers.legacyMigration === 'from-moment') {
    scores.dayjs += 30;
    scores.luxon += 12;
    scores.moment += 15;
  } else {
    scores['date-fns'] += 10;
    scores.luxon += 10;
    scores.dayjs += 8;
    scores.moment -= 10;
  }

  const reasons: Record<LibraryId, string> = {
    'date-fns':
      'Ideal for modern React + TypeScript apps wanting tree-shakable pure functions, native Date compatibility, and first-class @date-fns/tz support.',
    dayjs:
      'Best drop-in replacement for Moment.js with a ~2 kB core, immutable chainable API, and small opt-in plugins.',
    luxon:
      'Top choice for timezone-heavy scheduling, durations, and intervals using zero-byte browser Intl data with an expressive immutable API.',
    moment:
      'In maintenance mode with a heavy mutable bundle; keep only when maintaining legacy codebases before migrating to Day.js or date-fns.',
    native:
      'Zero dependencies and fastest runtime when your app only needs display formatting via Intl.DateTimeFormat and basic timestamp math.',
  };

  return LIBRARY_ORDER.map((id) => ({
    id,
    score: Math.max(5, Math.min(99, scores[id])),
    reason: reasons[id],
  })).sort((a, b) => b.score - a.score);
}
