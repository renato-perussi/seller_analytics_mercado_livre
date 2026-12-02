import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildFilterSearchParams } from '../api/client';
import { DateBrInput } from '../components/DateBrInput';
import { SegmentedControl } from '../components/SegmentedControl';
import { CHART_AXIS_COLOR, CHART_GRID_COLOR } from '../utils/chart-theme';
import { calcNetShipping } from '../utils/finance';
import {
  formatCompactCurrencyBRL,
  formatDateBR,
  formatIntegerBR,
  formatPercentBR,
  getStatusDisplayMeta,
  maskBrDate,
  parseBrDateToIso,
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

describe('DateBrInput', () => {
  it('shows ISO value as DD/MM/AAAA and emits ISO on complete input', () => {
    const onChange = vi.fn();
    render(
      <DateBrInput
        id="d1"
        value="2023-01-24"
        onChange={onChange}
        className="x"
      />,
    );
    const input = screen.getByPlaceholderText('DD/MM/AAAA');
    expect(input).toHaveValue('24/01/2023');

    fireEvent.change(input, { target: { value: '13/09/2023' } });
    expect(onChange).toHaveBeenCalledWith('2023-09-13');
  });

  it('reverts invalid input on blur and clamps to min/max', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DateBrInput
        id="d2"
        value="2023-01-24"
        min="2023-01-24"
        max="2023-09-13"
        onChange={onChange}
        className="x"
      />,
    );
    const input = screen.getByPlaceholderText('DD/MM/AAAA');

    fireEvent.change(input, { target: { value: '31/02/2023' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(input).toHaveValue('24/01/2023');

    fireEvent.change(input, { target: { value: '01/01/2020' } });
    expect(onChange).toHaveBeenCalledWith('2023-01-24');

    rerender(
      <DateBrInput
        id="d2"
        value="2023-09-13"
        min="2023-01-24"
        max="2023-09-13"
        onChange={onChange}
        className="x"
      />,
    );
    expect(screen.getByPlaceholderText('DD/MM/AAAA')).toHaveValue('13/09/2023');
  });

  it('opens the calendar popover in pt-BR on icon click and emits the picked ISO date', () => {
    const onChange = vi.fn();
    render(
      <DateBrInput
        id="d3"
        value="2023-01-24"
        min="2023-01-10"
        max="2023-09-13"
        onChange={onChange}
        className="x"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Escolher data no calendário' }));
    const dialog = screen.getByRole('dialog', { name: 'Calendário' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Janeiro 2023')).toBeInTheDocument();

    // Days before min (10/01/2023) should be disabled
    expect(screen.getByRole('button', { name: '09/01/2023' })).toBeDisabled();

    // Pick 15/01/2023
    fireEvent.click(screen.getByRole('button', { name: '15/01/2023' }));
    expect(onChange).toHaveBeenCalledWith('2023-01-15');
    expect(screen.queryByRole('dialog', { name: 'Calendário' })).not.toBeInTheDocument();

    // Reopen and navigate months
    fireEvent.click(screen.getByRole('button', { name: 'Escolher data no calendário' }));
    fireEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));
    expect(screen.getByText('Fevereiro 2023')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '10/02/2023' }));
    expect(onChange).toHaveBeenCalledWith('2023-02-10');
  });

  describe('BR date helpers', () => {
    it('parses DD/MM/YYYY to ISO and rejects invalid dates', () => {
    expect(parseBrDateToIso('24/01/2023')).toBe('2023-01-24');
    expect(parseBrDateToIso('24012023')).toBe('2023-01-24');
    expect(parseBrDateToIso('13/09/2023')).toBe('2023-09-13');
    expect(parseBrDateToIso('31/02/2023')).toBeNull();
    expect(parseBrDateToIso('99/99/9999')).toBeNull();
    expect(parseBrDateToIso('24/01/23')).toBeNull();
    expect(parseBrDateToIso('')).toBeNull();
    expect(parseBrDateToIso(null)).toBeNull();
  });

  it('applies the DD/MM/YYYY mask progressively', () => {
    expect(maskBrDate('2')).toBe('2');
    expect(maskBrDate('24')).toBe('24');
    expect(maskBrDate('2401')).toBe('24/01');
    expect(maskBrDate('24012023')).toBe('24/01/2023');
    expect(maskBrDate('2401202399')).toBe('24/01/2023');
    expect(maskBrDate('')).toBe('');
  });
});

});
