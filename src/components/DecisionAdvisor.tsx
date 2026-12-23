import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ADAPTERS } from '../lib/adapters';
import { scoreLibrariesForAdvisor } from '../lib/catalog';
import { AdvisorAnswers } from '../lib/types';

export function DecisionAdvisor() {
  const [answers, setAnswers] = useState<AdvisorAnswers>({
    bundleBudget: 'strict',
    timezoneNeeds: 'moderate',
    apiStyle: 'functional',
    legacyMigration: 'greenfield',
  });
  const [copied, setCopied] = useState(false);

  const ranked = useMemo(() => scoreLibrariesForAdvisor(answers), [answers]);
  const top = ranked[0];
  const topAdapter = ADAPTERS[top.id];

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(topAdapter.installCmd);
    } catch {
      // Fallback for non-clipboard environments
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="advisor" className="section section--ash">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Architecture Advisor</h2>
          <p className="section-subtitle">
            Configure your React application constraints to compute a transparent recommendation across all five options.
          </p>
        </div>

        <div className="advisor-layout">
          <div className="advisor-questions">
            <div className="advisor-q">
              <h3 className="advisor-q__title">1. JavaScript bundle budget</h3>
              <div className="advisor-options">
                {(
                  [
                    { id: 'strict', label: 'Strict (< 10 kB)' },
                    { id: 'balanced', label: 'Balanced (< 25 kB)' },
                    { id: 'relaxed', label: 'Flexible (Internal / Admin)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`toggle-pill ${answers.bundleBudget === opt.id ? 'toggle-pill--active' : ''}`}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, bundleBudget: opt.id }))
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="advisor-q">
              <h3 className="advisor-q__title">2. Timezone & DST complexity</h3>
              <div className="advisor-options">
                {(
                  [
                    { id: 'none', label: 'Local / UTC display only' },
                    { id: 'moderate', label: 'Occasional IANA conversion' },
                    { id: 'heavy', label: 'Heavy scheduling & intervals' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`toggle-pill ${answers.timezoneNeeds === opt.id ? 'toggle-pill--active' : ''}`}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, timezoneNeeds: opt.id }))
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="advisor-q">
              <h3 className="advisor-q__title">3. Preferred API ergonomics</h3>
              <div className="advisor-options">
                {(
                  [
                    { id: 'functional', label: 'Pure tree-shakable functions' },
                    { id: 'chainable', label: 'Chainable object methods' },
                    { id: 'native', label: 'Zero-dependency standard APIs' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`toggle-pill ${answers.apiStyle === opt.id ? 'toggle-pill--active' : ''}`}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, apiStyle: opt.id }))
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="advisor-q">
              <h3 className="advisor-q__title">4. Codebase context</h3>
              <div className="advisor-options">
                {(
                  [
                    { id: 'greenfield', label: 'New React project' },
                    { id: 'from-moment', label: 'Migrating off Moment.js' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`toggle-pill ${answers.legacyMigration === opt.id ? 'toggle-pill--active' : ''}`}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, legacyMigration: opt.id }))
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="advisor-result" aria-live="polite">
            <span className="advisor-result__kicker">
              Recommended Match · {top.score}% fit
            </span>
            <h3 className="advisor-result__name" data-testid="advisor-top-match">
              {topAdapter.name}
            </h3>
            <p className="section-subtitle">{top.reason}</p>

            <div className="lib-card__code-wrap">
              <pre className="lib-card__code">
                <code>{topAdapter.installCmd}</code>
              </pre>
              <button
                type="button"
                className="copy-btn"
                onClick={handleCopyInstall}
                aria-label="Copy install command"
              >
                {copied ? (
                  <Check size={14} strokeWidth={1.8} />
                ) : (
                  <Copy size={14} strokeWidth={1.6} />
                )}
              </button>
            </div>

            <div className="advisor-rankings">
              {ranked.map((entry) => (
                <div key={entry.id} className="advisor-rank-row">
                  <span style={{ color: 'var(--color-carbon)' }}>
                    {ADAPTERS[entry.id].name}
                  </span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      width: '55%',
                    }}
                  >
                    <div className="bar-track" style={{ height: '6px' }}>
                      <div
                        className={`bar-fill ${entry.id === top.id ? 'bar-fill--accent' : ''}`}
                        style={{ width: `${entry.score}%` }}
                      />
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        width: '36px',
                        textAlign: 'right',
                      }}
                    >
                      {entry.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
