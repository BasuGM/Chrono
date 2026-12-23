import { useState } from 'react';
import { ADAPTERS } from '../lib/adapters';
import { LibraryId } from '../lib/types';

interface MutabilityLabProps {
  activeLibraries: LibraryId[];
  baseIso: string;
}

export function MutabilityLab({
  activeLibraries,
  baseIso,
}: MutabilityLabProps) {
  const [daysStep, setDaysStep] = useState(7);
  const [runCount, setRunCount] = useState(1);

  const effectiveDays = daysStep * runCount;

  return (
    <section id="mutability" className="section section--ash">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Mutability Inspector</h2>
          <p className="section-subtitle">
            In React state and props, accidental in-place date mutation causes subtle render bugs. Trigger an addition step below and observe whether the original reference survives intact.
          </p>
        </div>

        <div
          className="preset-row"
          style={{
            justifyContent: 'space-between',
            backgroundColor: 'var(--color-white)',
            padding: '16px 20px',
            borderRadius: 'var(--radius-card)',
            marginBottom: 'var(--space-4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className="field__label">Step increment:</span>
            {[1, 7, 30].map((d) => (
              <button
                key={d}
                type="button"
                className={`toggle-pill ${daysStep === d ? 'toggle-pill--active' : ''}`}
                onClick={() => {
                  setDaysStep(d);
                  setRunCount(1);
                }}
              >
                +{d}d
              </button>
            ))}
            <span className="lib-card__meta">
              Applied total: +{effectiveDays} days ({runCount}x)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setRunCount((c) => c + 1)}
            >
              Execute +{daysStep} Days
            </button>
            <button
              type="button"
              className="btn btn--subtle"
              onClick={() => setRunCount(1)}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="mutability-panel">
          {activeLibraries.map((libId) => {
            const adapter = ADAPTERS[libId];
            const res = adapter.runMutabilityDemo(baseIso, effectiveDays);

            return (
              <article key={libId} className="lib-card">
                <div className="lib-card__head">
                  <h3 className="lib-card__name">{adapter.name}</h3>
                  <span
                    className={`mutability-status ${res.mutatedOriginal ? 'mutability-status--mutated' : ''}`}
                    data-testid={`mutability-badge-${libId}`}
                  >
                    {res.mutatedOriginal ? 'Mutated Original' : 'Immutable Safe'}
                  </span>
                </div>

                <div className="mutability-rows">
                  <div className="mutability-row">
                    <span className="mutability-row__label">Original before</span>
                    <span className="mutability-row__val">{res.before}</span>
                  </div>
                  <div className="mutability-row">
                    <span className="mutability-row__label">Original after</span>
                    <span className="mutability-row__val">{res.afterOriginal}</span>
                  </div>
                  <div className="mutability-row">
                    <span className="mutability-row__label">Derived result</span>
                    <span className="mutability-row__val">{res.afterDerived}</span>
                  </div>
                </div>

                <div className="lib-card__code-wrap">
                  <pre className="lib-card__code">
                    <code>{res.code}</code>
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
