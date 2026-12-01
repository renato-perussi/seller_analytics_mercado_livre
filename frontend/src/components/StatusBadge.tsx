import React from 'react';
import { CheckCircle2, Scale, XCircle, HelpCircle } from 'lucide-react';
import { getStatusDisplayMeta } from '../utils/formatters';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
  showFullLabel?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
  showFullLabel = false,
}) => {
  const meta = getStatusDisplayMeta(status);
  const label = showFullLabel ? meta.fullLabel : meta.shortLabel;

  const toneClasses: Record<typeof meta.tone, string> = {
    emerald:
      'bg-[#EAF8E6] text-ml-success border-ml-success/30',
    amber:
      'bg-[#FFF3CD] text-[#A6600A] border-[#E6A817]/40',
    red: 'bg-[#FCE4E8] text-[#F23D4F] border-[#F23D4F]/30',
    slate:
      'bg-[#F5F5F5] text-[#333] border-[#E0E0E0]',
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs gap-1.5'
      : 'px-3 py-1 text-xs sm:text-sm gap-1.5';

  const iconSize = size === 'sm' ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0';

  const renderIcon = () => {
    switch (meta.tone) {
      case 'emerald':
        return <CheckCircle2 className={iconSize} aria-hidden="true" />;
      case 'amber':
        return <Scale className={iconSize} aria-hidden="true" />;
      case 'red':
        return <XCircle className={iconSize} aria-hidden="true" />;
      default:
        return <HelpCircle className={iconSize} aria-hidden="true" />;
    }
  };

  return (
    <span
      title={meta.fullLabel}
      className={`inline-flex items-center font-medium rounded-full border ${sizeClasses} ${toneClasses[meta.tone]}`}
    >
      {renderIcon()}
      <span className="truncate">{label}</span>
    </span>
  );
};
