import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    setText(formatDateBR(value));
  }, [value]);

  const clamp = (iso: string): string => {
    if (min && iso < min) return min;
    if (max && iso > max) return max;
    return iso;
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
      onChange(clamp(iso));
    }
  };

  const handleBlur = () => {
    if (text !== '' && !parseBrDateToIso(text)) {
      setText(formatDateBR(value));
    }
  };

  return (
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
  );
};

function maskedOrEmpty(text: string): string {
  return text === '—' ? '' : text;
}
