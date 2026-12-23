import { useState } from 'react';
import { Check, Copy, Minus, Plus } from 'lucide-react';
import { ADAPTERS } from '../lib/adapters';
import {
  DATE_SCENARIO_PRESETS,
  FORMAT_PRESETS,
  LOCALE_OPTIONS,
  PARSE_TEST_STRINGS,
  TIMEZONE_OPTIONS,
} from '../lib/catalog';
import {
  DurationDelta,
  FormatPreset,
  LibraryId,
  OperationResult,
  PlaygroundTab,
} from '../lib/types';

interface OperationsPlaygroundProps {
  activeLibraries: LibraryId[];
  activeTab: PlaygroundTab;
  onTabChange: (tab: PlaygroundTab) => void;
  baseIso: string;
  onBaseIsoChange: (iso: string) => void;
  parseRaw: string;
  onParseRawChange: (val: string) => void;
  timezone: string;
  onTimezoneChange: (tz: string) => void;
  locale: string;
  onLocaleChange: (loc: string) => void;
}

function isoToDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2026-12-23T18:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function datetimeLocalToIso(val: string): string {
  if (!val) return new Date().toISOString();
  const parsed = new Date(`${val}:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

export function OperationsPlayground({
  activeLibraries,
  activeTab,
  onTabChange,
  baseIso,
  onBaseIsoChange,
  parseRaw,
  onParseRawChange,
  timezone,
  onTimezoneChange,
  locale,
  onLocaleChange,
}: OperationsPlaygroundProps) {
  const [formatPreset, setFormatPreset] = useState<FormatPreset>('long');
  const [strictParse, setStrictParse] = useState(true);
  const [delta, setDelta] = useState<DurationDelta>({
    years: 0,
    months: 1,
    days: 0,
    hours: 0,
  });
  const [compareIso, setCompareIso] = useState('2027-01-15T18:00:00.000Z');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const updateDelta = (field: keyof DurationDelta, nextVal: number) => {
    setDelta((prev) => ({ ...prev, [field]: nextVal }));
  };

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const computeResult = (libId: LibraryId): OperationResult => {
    const adapter = ADAPTERS[libId];
    switch (activeTab) {
      case 'format':
        return adapter.formatDate(baseIso, formatPreset, locale, timezone);
      case 'arithmetic':
        return adapter.addDuration(baseIso, delta, timezone);
      case 'parse':
        return adapter.parseInput(parseRaw, strictParse);
      case 'timezone':
        return {
          ...adapter.convertTimezone(baseIso, timezone),
          note: `Diff vs target: ${adapter.diffDates(baseIso, compareIso, locale).output}`,
        };
    }
  };

  return (
    <section id="playground" className="section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Live Operations Playground</h2>
          <p className="section-subtitle">
            Every card below executes the real installed library in your browser against your current inputs, timezone, and locale.
          </p>
        </div>

        {/* Operation Tabs */}
        <div className="tab-strip" role="tablist" aria-label="Date operation category">
          {(
            [
              { id: 'format', label: 'Format' },
              { id: 'arithmetic', label: 'Arithmetic' },
              { id: 'parse', label: 'Parse & Validate' },
              { id: 'timezone', label: 'Timezones & Diff' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'tab-btn--active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Global Base Inputs (shown for Format, Arithmetic, Timezone) */}
        {activeTab !== 'parse' && (
          <>
            <div className="preset-row" aria-label="Date scenario presets">
              {DATE_SCENARIO_PRESETS.map((preset) => {
                const isSelected = preset.iso !== '' && baseIso === preset.iso;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-chip ${isSelected ? 'preset-chip--active' : ''}`}
                    title={preset.hint}
                    onClick={() =>
                      onBaseIsoChange(
                        preset.iso || new Date().toISOString()
                      )
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="control-grid">
              <label className="field">
                <span className="field__label">Base Instant (UTC)</span>
                <input
                  type="datetime-local"
                  className="field__input"
                  value={isoToDatetimeLocal(baseIso)}
                  onChange={(e) => onBaseIsoChange(datetimeLocalToIso(e.target.value))}
                />
              </label>

              <label className="field">
                <span className="field__label">Target Timezone</span>
                <select
                  className="field__select"
                  value={timezone}
                  onChange={(e) => onTimezoneChange(e.target.value)}
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field__label">Locale</span>
                <select
                  className="field__select"
                  value={locale}
                  onChange={(e) => onLocaleChange(e.target.value)}
                >
                  {LOCALE_OPTIONS.map((loc) => (
                    <option key={loc.value} value={loc.value}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </label>

              {activeTab === 'timezone' && (
                <label className="field">
                  <span className="field__label">Comparison Target (Diff)</span>
                  <input
                    type="datetime-local"
                    className="field__input"
                    value={isoToDatetimeLocal(compareIso)}
                    onChange={(e) =>
                      setCompareIso(datetimeLocalToIso(e.target.value))
                    }
                  />
                </label>
              )}
            </div>
          </>
        )}

        {/* Tab-specific controls */}
        {activeTab === 'format' && (
          <div className="preset-row" aria-label="Format presets">
            {FORMAT_PRESETS.map((fp) => (
              <button
                key={fp.id}
                type="button"
                className={`toggle-pill ${formatPreset === fp.id ? 'toggle-pill--active' : ''}`}
                onClick={() => setFormatPreset(fp.id)}
              >
                {fp.label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'arithmetic' && (
          <div className="stepper-grid" aria-label="Duration arithmetic sliders">
            {(
              [
                { key: 'years', label: 'Years', min: -5, max: 5 },
                { key: 'months', label: 'Months', min: -12, max: 12 },
                { key: 'days', label: 'Days', min: -31, max: 31 },
                { key: 'hours', label: 'Hours', min: -48, max: 48 },
              ] as const
            ).map((item) => (
              <div key={item.key} className="stepper-box">
                <div className="stepper-box__head">
                  <span className="field__label">{item.label}</span>
                  <span className="stepper-box__val">
                    {delta[item.key] >= 0 ? `+${delta[item.key]}` : delta[item.key]}
                  </span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label={`Decrease ${item.label}`}
                    onClick={() =>
                      updateDelta(
                        item.key,
                        Math.max(item.min, delta[item.key] - 1)
                      )
                    }
                  >
                    <Minus size={14} strokeWidth={1.6} />
                  </button>
                  <input
                    type="range"
                    className="range-slider"
                    aria-label={`${item.label} delta`}
                    min={item.min}
                    max={item.max}
                    value={delta[item.key]}
                    onChange={(e) =>
                      updateDelta(item.key, Number(e.target.value))
                    }
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    aria-label={`Increase ${item.label}`}
                    onClick={() =>
                      updateDelta(
                        item.key,
                        Math.min(item.max, delta[item.key] + 1)
                      )
                    }
                  >
                    <Plus size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'parse' && (
          <>
            <div className="preset-row" aria-label="Sample date strings to parse">
              {PARSE_TEST_STRINGS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className={`preset-chip ${parseRaw === sample.value ? 'preset-chip--active' : ''}`}
                  onClick={() => onParseRawChange(sample.value)}
                >
                  {sample.label}: {sample.value}
                </button>
              ))}
            </div>

            <div className="control-grid">
              <label className="field" style={{ gridColumn: 'span 2' }}>
                <span className="field__label">Raw Input String</span>
                <input
                  type="text"
                  className="field__input"
                  value={parseRaw}
                  onChange={(e) => onParseRawChange(e.target.value)}
                  placeholder="Enter any date string, e.g. 2026-02-30"
                />
              </label>

              <div className="field">
                <span className="field__label">Validation Mode</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className={`toggle-pill ${strictParse ? 'toggle-pill--active' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setStrictParse(true)}
                  >
                    Strict
                  </button>
                  <button
                    type="button"
                    className={`toggle-pill ${!strictParse ? 'toggle-pill--active' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setStrictParse(false)}
                  >
                    Lenient
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Live Result Cards */}
        <div className="cards-grid">
          {activeLibraries.map((libId) => {
            const adapter = ADAPTERS[libId];
            const res = computeResult(libId);
            const copyKey = `${activeTab}-${libId}`;
            const copied = copiedId === copyKey;

            return (
              <article key={libId} className="lib-card">
                <div className="lib-card__head">
                  <h3 className="lib-card__name">{adapter.name}</h3>
                  <span className="lib-card__meta">{adapter.version}</span>
                </div>

                <div
                  className={`lib-card__output ${res.isError ? 'lib-card__output--error' : ''}`}
                  data-testid={`output-${libId}`}
                >
                  {res.output}
                </div>

                <div className="lib-card__code-wrap">
                  <pre className="lib-card__code">
                    <code>{res.code}</code>
                  </pre>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy(copyKey, res.code)}
                    aria-label={`Copy ${adapter.name} code snippet`}
                    title={copied ? 'Copied' : 'Copy snippet'}
                  >
                    {copied ? (
                      <Check size={14} strokeWidth={1.8} />
                    ) : (
                      <Copy size={14} strokeWidth={1.6} />
                    )}
                  </button>
                </div>

                {res.note && <p className="lib-card__note">{res.note}</p>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
