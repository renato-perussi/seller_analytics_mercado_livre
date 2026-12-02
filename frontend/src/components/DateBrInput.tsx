import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateBR, maskBrDate, parseBrDateToIso } from '../utils/formatters';

interface DateBrInputProps {
  id: string;
  /** ISO date (YYYY-MM-DD) or '' */
  value: string;
  /** ISO min/max bounds (same semantics as native min/max) */
  min?: string;
  max?: string;
  placeholder?: string;
  className?: string;
  onChange: (isoDate: string) => void;
}

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

const WEEKDAY_LABELS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

function parseIsoYearMonth(iso?: string): { year: number; month: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m] = iso.split('-').map(Number);
  if (!y || m < 1 || m > 12) return null;
  return { year: y, month: m - 1 };
}

function buildIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Date input fixed to the Brazilian DD/MM/AAAA format with an anchored
 * pt-BR calendar popover right below the input box.
 */
export const DateBrInput: React.FC<DateBrInputProps> = ({
  id,
  value,
  min,
  max,
  placeholder = 'DD/MM/AAAA',
  className,
  onChange,
}) => {
  const [text, setText] = useState<string>(formatDateBR(value));
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initialYm =
    parseIsoYearMonth(value) ||
    parseIsoYearMonth(min) ||
    parseIsoYearMonth(max) || {
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
    };

  const [viewYear, setViewYear] = useState<number>(initialYm.year);
  const [viewMonth, setViewMonth] = useState<number>(initialYm.month);

  useEffect(() => {
    setText(formatDateBR(value));
    const ym = parseIsoYearMonth(value);
    if (ym) {
      setViewYear(ym.year);
      setViewMonth(ym.month);
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;
    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const clamp = (iso: string): string => {
    if (min && iso < min) return min;
    if (max && iso > max) return max;
    return iso;
  };

  const emitIso = (iso: string) => {
    onChange(clamp(iso));
  };

  const handleChange = (raw: string) => {
    const masked = maskBrDate(raw);
    setText(masked);
    if (masked === '') {
      onChange('');
      return;
    }
    const iso = parseBrDateToIso(masked);
    if (iso) {
      emitIso(iso);
    }
  };

  const handleBlur = () => {
    if (text !== '' && !parseBrDateToIso(text)) {
      setText(formatDateBR(value));
    }
  };

  const toggleCalendar = () => {
    if (!isOpen) {
      const ym =
        parseIsoYearMonth(value) ||
        parseIsoYearMonth(min) ||
        parseIsoYearMonth(max);
      if (ym) {
        setViewYear(ym.year);
        setViewMonth(ym.month);
      }
    }
    setIsOpen((prev) => !prev);
  };

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
  ];

  const isDayDisabled = (iso: string): boolean => {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        maxLength={10}
        value={maskedOrEmpty(text)}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className={`${className ?? ''} pr-8`}
      />
      <button
        type="button"
        aria-label="Escolher data no calendário"
        title="Escolher data no calendário"
        aria-expanded={isOpen}
        onClick={toggleCalendar}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-ml-blue transition-colors hover:bg-ml-blue-light hover:text-ml-blue-hover"
      >
        <Calendar className="h-4 w-4" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Calendário"
          className="absolute top-full left-0 z-50 mt-1 w-64 rounded border border-[#E0E0E0] bg-white p-3 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={goPrevMonth}
              className="rounded p-1 text-[#666] transition-colors hover:bg-[#F5F5F5] hover:text-[#333]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-bold text-[#333]">
              {MONTH_NAMES_PT[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              aria-label="Próximo mês"
              onClick={goNextMonth}
              className="rounded p-1 text-[#666] transition-colors hover:bg-[#F5F5F5] hover:text-[#333]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-[#999]">
            {WEEKDAY_LABELS_PT.map((wd) => (
              <span key={wd} className="py-0.5">
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
            {cells.map((day, idx) => {
              if (day === null) {
                return <span key={`empty-${idx}`} className="h-7" />;
              }
              const iso = buildIso(viewYear, viewMonth, day);
              const brLabel = formatDateBR(iso);
              const isSelected = iso === value;
              const disabled = isDayDisabled(iso);
              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={brLabel}
                  disabled={disabled}
                  onClick={() => {
                    emitIso(iso);
                    setIsOpen(false);
                  }}
                  className={`flex h-7 w-full items-center justify-center rounded text-[11px] font-medium transition-colors ${
                    isSelected
                      ? 'bg-ml-blue font-bold text-white'
                      : disabled
                        ? 'cursor-not-allowed text-[#BDBDBD]'
                        : 'text-[#333] hover:bg-ml-blue-light hover:text-ml-blue'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function maskedOrEmpty(text: string): string {
  return text === '—' ? '' : text;
}
