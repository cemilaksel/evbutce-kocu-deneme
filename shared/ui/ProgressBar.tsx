import React from 'react';
import { StatusLevel } from '../../core/engine/summary';

export interface ProgressBarProps {
  spentMinor: number;
  projectedMinor?: number;
  limitMinor: number;
  status: StatusLevel;
  ariaLabel: string;
}

const FILL_CLASSES: Record<StatusLevel, string> = {
  red: 'bg-red-600',
  amber: 'bg-amber-600',
  green: 'bg-teal-700',
  gray: 'bg-slate-400',
};

const PROJECTED_CLASSES: Record<StatusLevel, string> = {
  red: 'bg-red-200',
  amber: 'bg-amber-200',
  green: 'bg-teal-200',
  gray: 'bg-slate-200',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  spentMinor,
  projectedMinor,
  limitMinor,
  status,
  ariaLabel,
}) => {
  const maxVal = Math.max(limitMinor, projectedMinor ?? 0, spentMinor, 1);
  const spentPct = Math.min(100, Math.round((spentMinor / maxVal) * 100));
  const projectedPct =
    projectedMinor !== undefined
      ? Math.min(100, Math.round((projectedMinor / maxVal) * 100))
      : 0;
  const limitMarkerPct =
    limitMinor > 0 ? Math.min(100, Math.round((limitMinor / maxVal) * 100)) : null;

  return (
    <div
      className="relative w-full h-3.5 bg-slate-100 rounded-lg overflow-visible"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={spentMinor}
      aria-valuemin={0}
      aria-valuemax={maxVal}
    >
      <div className="relative w-full h-full rounded-lg overflow-hidden">
        {projectedMinor !== undefined && projectedPct > spentPct ? (
          <div
            className={`absolute inset-y-0 left-0 rounded-lg transition-all duration-200 ${PROJECTED_CLASSES[status]}`}
            style={{ width: `${projectedPct}%` }}
          />
        ) : null}
        <div
          className={`absolute inset-y-0 left-0 rounded-lg transition-all duration-200 ${FILL_CLASSES[status]}`}
          style={{ width: `${spentPct}%` }}
        />
      </div>
      {limitMarkerPct !== null && limitMarkerPct < 100 ? (
        <div
          className="absolute -top-1 -bottom-1 w-0.5 bg-slate-800 rounded-full"
          style={{ left: `${limitMarkerPct}%` }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
};
