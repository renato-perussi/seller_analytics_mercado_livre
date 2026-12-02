import React, { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';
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

/**
 * Date input fixed to the Brazilian DD/MM/AAAA format (native
 * <input type="date"> follows the browser locale). Digits auto-mask
 * as the user types; a complete, valid date is emitted as ISO.
 * Out-of-range values clamp to min/max; invalid input reverts on blur.
 * The calendar icon opens the native picker (hidden input) so the
 * user can also pick a date by clicking.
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
  const nativeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(formatDateBR(value));
  }, [value]);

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

  const openPicker = () => {
    const el = nativeRef.current as (HTMLInputElement & { showPicker?: () => void }) | null;
    try {
      el?.showPicker?.();
    } catch {
      el?.focus();
    }
  };

  return (
    <div className="relative">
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
        className={className}
      />
      <button
        type="button"
        aria-label="Escolher data no calendário"
        title="Escolher data no calendário"
        onClick={openPicker}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-ml-blue transition-colors hover:text-ml-blue-hover"
      >
        <Calendar className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        ref={nativeRef}
        type="date"
        aria-hidden="true"
        tabIndex={-1}
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          if (e.target.value) emitIso(e.target.value);
        }}
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />
    </div>
  );
};

function maskedOrEmpty(text: string): string {
  return text === '—' ? '' : text;
}
