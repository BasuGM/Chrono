import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('CHRONO Date Library Comparison App', () => {
  it('renders hero, playground, and all 5 active library outputs by default', () => {
    render(<App />);
    expect(screen.getByText('Date Libraries, Engineered')).toBeInTheDocument();
    expect(screen.getByTestId('output-date-fns')).toBeInTheDocument();
    expect(screen.getByTestId('output-dayjs')).toBeInTheDocument();
    expect(screen.getByTestId('output-luxon')).toBeInTheDocument();
    expect(screen.getByTestId('output-moment')).toBeInTheDocument();
    expect(screen.getByTestId('output-native')).toBeInTheDocument();
  });

  it('toggles libraries via the library filter bar', () => {
    render(<App />);
    const momentToggle = screen.getByRole('button', { name: 'Moment.js' });
    fireEvent.click(momentToggle);
    expect(screen.queryByTestId('output-moment')).not.toBeInTheDocument();
    expect(screen.getByTestId('output-date-fns')).toBeInTheDocument();
  });

  it('switches playground tabs and executes live strict parsing', () => {
    render(<App />);
    const parseTab = screen.getByRole('tab', { name: 'Parse & Validate' });
    fireEvent.click(parseTab);
    expect(screen.getByTestId('output-date-fns').textContent).toContain('Invalid');
    expect(screen.getByTestId('output-luxon').textContent).toContain('Invalid');
  });

  it('updates bundle estimates when feature checkboxes are toggled', () => {
    render(<App />);
    const initialDateFns = screen.getByTestId('bundle-kb-date-fns').textContent;
    const relativeCheckbox = screen.getByLabelText(/Relative Time/i);
    fireEvent.click(relativeCheckbox);
    const updatedDateFns = screen.getByTestId('bundle-kb-date-fns').textContent;
    expect(updatedDateFns).not.toEqual(initialDateFns);
  });

  it('shows mutated vs immutable badges in the Mutability Inspector', () => {
    render(<App />);
    expect(screen.getByTestId('mutability-badge-date-fns')).toHaveTextContent('Immutable Safe');
    expect(screen.getByTestId('mutability-badge-moment')).toHaveTextContent('Mutated Original');
    expect(screen.getByTestId('mutability-badge-native')).toHaveTextContent('Mutated Original');
  });

  it('updates advisor recommendation interactively', () => {
    render(<App />);
    const momentMigrationBtn = screen.getByRole('button', {
      name: 'Migrating off Moment.js',
    });
    const chainableBtn = screen.getByRole('button', {
      name: 'Chainable object methods',
    });
    fireEvent.click(momentMigrationBtn);
    fireEvent.click(chainableBtn);
    expect(screen.getByTestId('advisor-top-match')).toHaveTextContent('Day.js');
  });
});
