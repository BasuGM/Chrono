import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LibrarySelectorBar } from './components/LibrarySelectorBar';
import { OperationsPlayground } from './components/OperationsPlayground';
import { MutabilityLab } from './components/MutabilityLab';
import { BundleEstimator } from './components/BundleEstimator';
import { BenchmarkRunner } from './components/BenchmarkRunner';
import { FeatureMatrix } from './components/FeatureMatrix';
import { DecisionAdvisor } from './components/DecisionAdvisor';
import { QuickTestBar } from './components/QuickTestBar';
import { LIBRARY_ORDER } from './lib/catalog';
import { LibraryId, PlaygroundTab } from './lib/types';

const DEFAULT_ISO = '2026-01-31T15:30:00.000Z';

export function App() {
  const [activeLibraries, setActiveLibraries] = useState<LibraryId[]>([
    ...LIBRARY_ORDER,
  ]);
  const [playgroundTab, setPlaygroundTab] = useState<PlaygroundTab>('format');
  const [baseIso, setBaseIso] = useState<string>(DEFAULT_ISO);
  const [parseRaw, setParseRaw] = useState<string>('2026-02-30');
  const [timezone, setTimezone] = useState<string>('America/New_York');
  const [locale, setLocale] = useState<string>('en-US');

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleLibrary = (id: LibraryId) => {
    setActiveLibraries((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return LIBRARY_ORDER.filter((lib) => lib === id || prev.includes(lib));
    });
  };

  const handleResetAll = () => {
    setActiveLibraries([...LIBRARY_ORDER]);
    setPlaygroundTab('format');
    setBaseIso(DEFAULT_ISO);
    setParseRaw('2026-02-30');
    setTimezone('America/New_York');
    setLocale('en-US');
  };

  const handleExplorePlayground = (tab?: PlaygroundTab, presetIso?: string) => {
    if (tab) setPlaygroundTab(tab);
    if (presetIso) setBaseIso(presetIso);
    scrollToSection('playground');
  };

  const handleQuickParse = (raw: string) => {
    setParseRaw(raw);
    setPlaygroundTab('parse');
    scrollToSection('playground');
  };

  return (
    <>
      <Navbar
        activeCount={activeLibraries.length}
        totalCount={LIBRARY_ORDER.length}
        onResetAll={handleResetAll}
        onJumpToSection={scrollToSection}
      />

      <main>
        <HeroSection
          activeLibraries={activeLibraries}
          onExplorePlayground={handleExplorePlayground}
          onJumpToBenchmarks={() => scrollToSection('benchmarks')}
        />

        <LibrarySelectorBar
          activeLibraries={activeLibraries}
          onToggleLibrary={handleToggleLibrary}
          onSelectPreset={setActiveLibraries}
        />

        <OperationsPlayground
          activeLibraries={activeLibraries}
          activeTab={playgroundTab}
          onTabChange={setPlaygroundTab}
          baseIso={baseIso}
          onBaseIsoChange={setBaseIso}
          parseRaw={parseRaw}
          onParseRawChange={setParseRaw}
          timezone={timezone}
          onTimezoneChange={setTimezone}
          locale={locale}
          onLocaleChange={setLocale}
        />

        <MutabilityLab
          activeLibraries={activeLibraries}
          baseIso={baseIso}
        />

        <BundleEstimator activeLibraries={activeLibraries} />

        <BenchmarkRunner activeLibraries={activeLibraries} />

        <FeatureMatrix activeLibraries={activeLibraries} />

        <DecisionAdvisor />
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>CHRONO — Interactive React Date Library Workbench</span>
          <span>
            Live engines: date-fns v4 · Day.js v1 · Luxon v3 · Moment.js v2 · Native Date/Intl
          </span>
        </div>
      </footer>

      <QuickTestBar
        onQuickParse={handleQuickParse}
        onJumpToAdvisor={() => scrollToSection('advisor')}
      />
    </>
  );
}

export default App;
