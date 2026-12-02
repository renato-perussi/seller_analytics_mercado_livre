
const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric value into Brazilian Real currency (e.g. "R$ 1.234,56").
 */
export function formatCurrencyBRL(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'R$ 0,00';
  }
  const normalized = Object.is(value, -0) ? 0 : value;
  return brlFormatter.format(normalized).replace(/\u00A0/g, ' ');
}

/**
 * Formats a numeric value for compact chart axes in BRL (e.g. "R$ 9,5 mil" or "R$ 850").
 */
export function formatCompactCurrencyBRL(value: number): string {
  if (Number.isNaN(value)) return 'R$ 0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}R$ ${(abs / 1_000_000).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} mi`;
  }
  if (abs >= 1_000) {
    return `${sign}R$ ${(abs / 1_000).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} mil`;
  }
  return `${sign}R$ ${abs.toLocaleString('pt-BR', {
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Formats a percentage value (already in 0-100 scale) using pt-BR decimal comma (e.g. "74,6%").
 */
export function formatPercentBR(
  value: number | null | undefined,
  fractionDigits = 1,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0,0%';
  }
  const normalized = Object.is(value, -0) ? 0 : value;
  return `${normalized.toLocaleString('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`;
}

/**
 * Formats an integer value with pt-BR thousand separators.
 */
export function formatIntegerBR(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0';
  }
  return integerFormatter.format(Math.round(value));
}

/**
 * Formats a decimal number with pt-BR comma separator.
 */
export function formatDecimalBR(
  value: number | null | undefined,
  fractionDigits = 1,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0,0';
  }
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/**
 * Formats lead-time days in pt-BR (e.g. "7,1 dias"), returning "—" when null (such as canceled orders).
 */
export function formatDaysBR(
  value: number | null | undefined,
  fractionDigits = 1,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return `${formatDecimalBR(value, fractionDigits)} d`;
}

/**
 * Parses a Brazilian date ("DD/MM/YYYY", digits with or without slashes)
 * into ISO ("YYYY-MM-DD"). Returns null for incomplete or invalid dates.
 */
export function parseBrDateToIso(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length !== 8) return null;
  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4, 8));
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Applies the DD/MM/YYYY mask to a digit string (e.g. "24012023" → "24/01/2023").
 */
export function maskBrDate(value: string | null | undefined): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Formats an ISO date ("YYYY-MM-DD" or "YYYY-MM-DD HH:MM:SS") into Brazilian "DD/MM/YYYY".
 */
export function formatDateBR(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const clean = dateStr.trim();
  const datePart = clean.split(' ')[0];
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return clean;
}

/**
 * Formats an ISO datetime ("YYYY-MM-DD HH:MM:SS") into Brazilian "DD/MM/YYYY HH:mm".
 */
export function formatDateTimeBR(dateTimeStr: string | null | undefined): string {
  if (!dateTimeStr) return '—';
  const clean = dateTimeStr.trim();
  const [datePart, timePart] = clean.split(' ');
  const brDate = formatDateBR(datePart);
  if (!timePart) return brDate;
  const hhmm = timePart.slice(0, 5);
  return `${brDate} às ${hhmm}`;
}

export type SemanticTone = 'emerald' | 'amber' | 'red' | 'slate';

export interface StatusDisplayMeta {
  shortLabel: string;
  fullLabel: string;
  tone: SemanticTone;
}

/**
 * Maps Mercado Livre order status strings to semantic tokens and user-friendly pt-BR labels.
 */
export function getStatusDisplayMeta(status: string): StatusDisplayMeta {
  const normalized = (status || '').trim().toLowerCase();

  if (normalized === 'entregue') {
    return {
      shortLabel: 'Entregue',
      fullLabel: 'Entregue ao comprador',
      tone: 'emerald',
    };
  }

  if (normalized.includes('mediação') || normalized.includes('mediacao')) {
    return {
      shortLabel: 'Mediação ganha',
      fullLabel: 'Mediação finalizada (favorável ao vendedor)',
      tone: 'amber',
    };
  }

  if (normalized.includes('cancelada')) {
    return {
      shortLabel: 'Cancelada',
      fullLabel: 'Cancelada pelo comprador',
      tone: 'red',
    };
  }

  return {
    shortLabel: status || 'Desconhecido',
    fullLabel: status || 'Status não informado',
    tone: 'slate',
  };
}

