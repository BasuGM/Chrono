import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ADAPTERS } from '../lib/adapters';
import { LibraryId, PlaygroundTab } from '../lib/types';

interface HeroSectionProps {
  activeLibraries: LibraryId[];
  onExplorePlayground: (tab?: PlaygroundTab, presetIso?: string) => void;
  onJumpToBenchmarks: () => void;
}

const SLIDES = [
  {
    title: 'Date Libraries, Engineered',
    subtitle: 'Compare date-fns, Day.js, Luxon, Moment & Native live in React',
    meta: 'Real execution · Live bundle modeling · In-browser benchmarks',
    primaryLabel: 'Explore Playground',
    secondaryLabel: 'Run Benchmarks',
    targetTab: 'format' as PlaygroundTab,
    presetIso: undefined as string | undefined,
  },
  {
    title: 'Edge Cases Without Surprises',
    subtitle: 'Inspect Jan 31 overflow, DST transitions, and strict parsing side by side',
    meta: 'See how each library handles impossible dates and wall-clock jumps',
    primaryLabel: 'Test Edge Cases',
    secondaryLabel: 'Run Benchmarks',
    targetTab: 'parse' as PlaygroundTab,
    presetIso: '2026-01-31T15:30:00.000Z',
  },
  {
    title: 'Measured, Not Assumed',
    subtitle: 'Simulate tree-shaken bundle footprints and real browser throughput',
    meta: 'Every operation runs natively against your exact inputs',
    primaryLabel: 'Inspect Arithmetic',
    secondaryLabel: 'Run Benchmarks',
    targetTab: 'arithmetic' as PlaygroundTab,
    presetIso: '2026-03-08T06:30:00.000Z',
  },
];

export function HeroSection({
  activeLibraries,
  onExplorePlayground,
  onJumpToBenchmarks,
}: HeroSectionProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const current = SLIDES[slideIdx];
  const prevSlide = () =>
    setSlideIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % SLIDES.length);

  return (
    <section id="hero" className="hero" aria-label="Overview">
      <img
        src={`${import.meta.env.BASE_URL}hero-studio.jpg`}
        alt=""
        aria-hidden="true"
        className="hero__bg"
      />
      <div className="hero__scrim" aria-hidden="true" />

      <button
        type="button"
        className="hero__arrow hero__arrow--prev"
        onClick={prevSlide}
        aria-label="Previous showcase slide"
      >
        <ChevronLeft size={20} strokeWidth={1.6} />
      </button>

      <button
        type="button"
        className="hero__arrow hero__arrow--next"
        onClick={nextSlide}
        aria-label="Next showcase slide"
      >
        <ChevronRight size={20} strokeWidth={1.6} />
      </button>

      <div className="hero__top">
        <h1 className="hero__title">{current.title}</h1>
        <p className="hero__subtitle">{current.subtitle}</p>
        <p className="hero__meta-note">{current.meta}</p>
      </div>

      <div className="hero__bottom">
        <div
          className="hero__clock-strip"
          aria-label="Live formatted current timestamp across active libraries"
        >
          {activeLibraries.map((id) => {
            const adapter = ADAPTERS[id];
            const res = adapter.formatDate(nowIso, 'time24', 'en-US', 'UTC');
            return (
              <div key={id} className="hero__clock-cell">
                <div className="hero__clock-name">
                  {adapter.name} · UTC
                </div>
                <div className="hero__clock-val">{res.output}</div>
              </div>
            );
          })}
        </div>

        <div className="hero__cta-row">
          <button
            type="button"
            className="btn btn--primary btn--hero"
            onClick={() =>
              onExplorePlayground(current.targetTab, current.presetIso)
            }
          >
            {current.primaryLabel}
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--hero"
            onClick={onJumpToBenchmarks}
          >
            {current.secondaryLabel}
          </button>
        </div>

        <div className="hero__dots" role="tablist" aria-label="Hero slides">
          {SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={idx === slideIdx}
              aria-label={`Slide ${idx + 1}: ${s.title}`}
              className={`hero__dot ${idx === slideIdx ? 'hero__dot--active' : ''}`}
              onClick={() => setSlideIdx(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
