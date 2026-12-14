import React, { useState } from 'react';
import { StatusLevel } from '../../core/engine/summary';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';

export interface ProgressBarProps {
  spentMinor: number;
  projectedMinor?: number;
  limitMinor: number;
  status: StatusLevel;
  ariaLabel: string;
  showLimitLabel?: boolean;
  showTooltip?: boolean;
}

const FILL_CLASSES: Record<StatusLevel, string> = {
  red: 'bg-red-700',
  amber: 'bg-amber-700',
  green: 'bg-teal-700',
  gray: 'bg-slate-600',
};

const HATCHED_CLASSES: Record<StatusLevel, string> = {
  red: 'bar-hatched-red',
  amber: 'bar-hatched-amber',
  green: 'bar-hatched-green',
  gray: 'bar-hatched-gray',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  spentMinor,
  projectedMinor,
  limitMinor,
  status,
  ariaLabel,
  showLimitLabel = true,
  showTooltip = true,
}) => {
  const [hovered, setHovered] = useState(false);

  const scale = Math.max(limitMinor, projectedMinor ?? 0, spentMinor, 1);
  const spentPct = Math.min(100, (spentMinor / scale) * 100);
  const projectedPct =
    projectedMinor !== undefined
      ? Math.min(100, (projectedMinor / scale) * 100)
      : 0;
  const hasLimitLine = limitMinor > 0;
  const limitMarkerPct = hasLimitLine
    ? Math.min(100, (limitMinor / scale) * 100)
    : null;

  const limitLabelAlignClass =
    limitMarkerPct !== null && limitMarkerPct > 86
      ? '-translate-x-full'
      : limitMarkerPct !== null && limitMarkerPct < 14
      ? 'translate-x-0'
      : '-translate-x-1/2';

  const diffMinor =
    projectedMinor !== undefined
      ? projectedMinor - limitMinor
      : spentMinor - limitMinor;

  return (
    <div
      className={`relative ${hasLimitLine && showLimitLabel ? 'pt-5' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={showTooltip ? 0 : undefined}
    >
      {showTooltip && hovered ? (
        <div
          role="tooltip"
          className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white shadow-xl text-sm tabular-nums whitespace-nowrap pointer-events-none"
        >
          <p className="font-bold border-b border-slate-700 pb-1 mb-1">
            {ariaLabel}
          </p>
          <div className="space-y-0.5">
            <p>
              {t('dashboard.spentLabel')}: <strong>{formatMoney(spentMinor)}</strong>
            </p>
            {projectedMinor !== undefined ? (
              <p>
                {t('dashboard.categoriesLegendProjected')}:{' '}
                <strong>{formatMoney(projectedMinor)}</strong>
              </p>
            ) : null}
            {limitMinor > 0 ? (
              <p>
                {t('dashboard.limitMarkerLabel')}:{' '}
                <strong>{formatMoney(limitMinor)}</strong>
              </p>
            ) : null}
            {limitMinor > 0 ? (
              <p className={diffMinor > 0 ? 'text-red-300 font-bold' : 'text-emerald-300 font-bold'}>
                {diffMinor > 0
                  ? `${t('dashboard.tooltipOverrun')}: ${formatMoney(diffMinor)}`
                  : `${t('dashboard.tooltipRemaining')}: ${formatMoney(Math.abs(diffMinor))}`}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        className="relative w-full h-4 bg-slate-200 border border-slate-300 rounded-lg overflow-visible"
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuenow={spentMinor}
        aria-valuemin={0}
        aria-valuemax={scale}
      >
        <div className="relative w-full h-full rounded-md overflow-hidden">
          {projectedMinor !== undefined && projectedPct > spentPct ? (
            <div
              className={`absolute inset-y-0 left-0 transition-all duration-200 ${HATCHED_CLASSES[status]}`}
              style={{ width: `${projectedPct}%` }}
            />
          ) : null}
          <div
            className={`absolute inset-y-0 left-0 transition-all duration-200 ${FILL_CLASSES[status]}`}
            style={{ width: `${spentPct}%` }}
          />
        </div>

        {limitMarkerPct !== null ? (
          <>
            {showLimitLabel ? (
              <span
                className={`absolute -top-5 text-[13px] font-bold text-slate-900 whitespace-nowrap leading-none ${limitLabelAlignClass}`}
                style={{ left: `${limitMarkerPct}%` }}
              >
                {t('dashboard.limitMarkerLabel')}
              </span>
            ) : null}
            <div
              className="absolute -top-1 -bottom-1 w-[3px] bg-slate-900 rounded-full -translate-x-1/2"
              style={{ left: `${limitMarkerPct}%` }}
              aria-hidden="true"
            />
          </>
        ) : null}
      </div>
    </div>
  );
};
