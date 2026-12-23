export type LibraryId = 'date-fns' | 'dayjs' | 'luxon' | 'moment' | 'native';

export type FormatPreset =
  | 'iso'
  | 'long'
  | 'short'
  | 'time24'
  | 'weekday';

export type PlaygroundTab = 'format' | 'arithmetic' | 'parse' | 'timezone';

export interface DurationDelta {
  years: number;
  months: number;
  days: number;
  hours: number;
}

export interface OperationResult {
  output: string;
  code: string;
  note?: string;
  isError?: boolean;
}

export interface MutabilityResult {
  before: string;
  afterOriginal: string;
  afterDerived: string;
  mutatedOriginal: boolean;
  code: string;
}

export interface DateLibraryAdapter {
  id: LibraryId;
  name: string;
  version: string;
  tagline: string;
  immutable: boolean;
  treeShakable: boolean;
  installCmd: string;
  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string): OperationResult;
  parseInput(raw: string, strict: boolean): OperationResult;
  addDuration(iso: string, delta: DurationDelta, tz: string): OperationResult;
  diffDates(isoA: string, isoB: string, locale: string): OperationResult;
  convertTimezone(iso: string, targetTz: string): OperationResult;
  runMutabilityDemo(iso: string, addDays: number): MutabilityResult;
}

export type BundleFeatureId =
  | 'format'
  | 'arithmetic'
  | 'relative'
  | 'timezone'
  | 'locales'
  | 'customParse'
  | 'durations';

export interface BundleFeature {
  id: BundleFeatureId;
  name: string;
  description: string;
  costsKb: Record<LibraryId, number>;
}

export interface MatrixRow {
  feature: string;
  category: 'Architecture' | 'Timezones & i18n' | 'Developer Experience';
  values: Record<LibraryId, string>;
}

export type BenchmarkWorkloadId =
  | 'parse'
  | 'format'
  | 'add'
  | 'diff'
  | 'timezone';

export interface BenchmarkEntry {
  libraryId: LibraryId;
  name: string;
  totalMs: number;
  opsPerSec: number;
  relativeFactor: number;
}

export interface AdvisorAnswers {
  bundleBudget: 'strict' | 'balanced' | 'relaxed';
  timezoneNeeds: 'none' | 'moderate' | 'heavy';
  apiStyle: 'functional' | 'chainable' | 'native';
  legacyMigration: 'greenfield' | 'from-moment';
}
