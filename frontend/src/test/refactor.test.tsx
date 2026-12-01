import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildFilterSearchParams } from '../api/client';
import { SegmentedControl } from '../components/SegmentedControl';
import { CHART_AXIS_COLOR, CHART_GRID_COLOR } from '../utils/chart-theme';
import { calcNetShipping } from '../utils/finance';
import {
  formatCompactCurrencyBRL,
  formatDateBR,
  formatIntegerBR,
  formatPercentBR,
  getStatusDisplayMeta,
} from '../utils/formatters';

describe('Chart theme tokens', () => {
  it('uses Mercado Livre design system colors for axes and grids', () => {
    expect(CHART_AXIS_COLOR).toBe('#999999');
    expect(CHART_GRID_COLOR).toBe('#EEEEEE');
  });
});

describe('calcNetShipping', () => {
  it('combines shipping revenue and fee deduction rounding to cents', () => {
    expect(calcNetShipping(0, -25.74)).toBe(-25.74);
    expect(calcNetShipping(60.59, -6.11)).toBe(54.48);
    expect(calcNetShipping(10, 0)).toBe(10);
  });
});

describe('SegmentedControl', () => {
  const options = [
    { value: 'month', label: 'Mensal' },
    { value: 'week', label: 'Semanal' },
    { value: 'day', label: 'Diário' },
  ] as const;

  it('renders options with active state and notifies on change', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        ariaLabel="Granularidade"
        options={options}
        value="month"
        onChange={onChange}
      />,
    );

    expect(
      screen.getByRole('group', { name: 'Granularidade' }),
    ).toBeInTheDocument();
    const active = screen.getByRole('button', { name: 'Mensal' });
    expect(active.className).toContain('bg-ml-blue');
    expect(active).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Semanal' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Diário' }));
    expect(onChange).toHaveBeenCalledWith('day');
  });
});

describe('buildFilterSearchParams', () => {
  it('omits inactive filters, trims search, and always sends granularity', () => {
    const params = buildFilterSearchParams(
      { state: 'all', sku: 'PEANUT', search: '  choc  ', granularity: 'month' },
      { page: 2 },
    );
    expect(params.get('state')).toBeNull();
    expect(params.get('sku')).toBe('PEANUT');
    expect(params.get('search')).toBe('choc');
    expect(params.get('granularity')).toBe('month');
    expect(params.get('page')).toBe('2');
  });

  it('omits blank search', () => {
    const params = buildFilterSearchParams({ search: '   ' });
    expect(params.get('search')).toBeNull();
  });
});

describe('Formatter edge cases', () => {
  it('formats compact currency with mil/mi suffixes and negatives', () => {
    expect(formatCompactCurrencyBRL(1500)).toBe('R$ 1,5 mil');
    expect(formatCompactCurrencyBRL(2500000)).toBe('R$ 2,5 mi');
    expect(formatCompactCurrencyBRL(-500)).toBe('-R$ 500');
    expect(formatCompactCurrencyBRL(Number.NaN)).toBe('R$ 0');
  });

  it('handles nullish and invalid inputs gracefully', () => {
    expect(formatPercentBR(null)).toBe('0,0%');
    expect(formatIntegerBR(undefined)).toBe('0');
    expect(formatDateBR('not-a-date')).toBe('not-a-date');
    expect(formatDateBR(null)).toBe('—');
  });

  it('falls back to slate tone for unknown statuses, case-insensitively', () => {
    expect(getStatusDisplayMeta('ENTREGUE').tone).toBe('emerald');
    expect(getStatusDisplayMeta('Em Trânsito').tone).toBe('slate');
    expect(getStatusDisplayMeta('').tone).toBe('slate');
  });
});
