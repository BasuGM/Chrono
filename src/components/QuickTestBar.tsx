import { FormEvent, useState } from 'react';
import { ArrowUp, Compass, Terminal } from 'lucide-react';

interface QuickTestBarProps {
  onQuickParse: (raw: string) => void;
  onJumpToAdvisor: () => void;
}

export function QuickTestBar({
  onQuickParse,
  onJumpToAdvisor,
}: QuickTestBarProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onQuickParse(trimmed);
    setValue('');
  };

  return (
    <div className="quick-dock" role="region" aria-label="Quick date parser bar">
      <div className="quick-dock__inner">
        <form className="quick-dock__form" onSubmit={handleSubmit}>
          <Terminal size={16} strokeWidth={1.6} color="var(--color-pewter)" />
          <input
            type="text"
            className="quick-dock__input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Quick Parse — try '2026-02-30' or '2026-12-23T18:30:00Z'"
            aria-label="Quick date string to parse across all libraries"
          />
          <button
            type="submit"
            className="quick-dock__send"
            aria-label="Parse date in playground"
            title="Test across all libraries"
          >
            <ArrowUp size={15} strokeWidth={1.8} />
          </button>
        </form>

        <button
          type="button"
          className="quick-dock__cta"
          onClick={onJumpToAdvisor}
        >
          <Compass
            size={16}
            strokeWidth={1.6}
            className="quick-dock__icon-accent"
          />
          <span>Find Your Library</span>
        </button>
      </div>
    </div>
  );
}
