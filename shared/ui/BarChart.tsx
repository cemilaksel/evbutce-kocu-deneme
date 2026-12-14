import React, { useState } from 'react';
import { formatMoney } from '../../core/money';
import { t } from '../../i18n/t';

export interface BarChartDatum {
  label: string;
  detail?: string;
  valueMinor: number;
  highlight?: boolean;
}

export interface BarChartProps {
  data: BarChartDatum[];
  ariaLabel: string;
  emptyText: string;
}

export const BarChart: React.FC<BarChartProps> = ({ data, ariaLabel, emptyText }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxMinor = data.reduce((m, d) => Math.max(m, d.valueMinor), 0);

  if (data.length === 0 || maxMinor === 0) {
    return (
      <div className="py-10 text-center text-slate-700 text-base">
        {emptyText}
      </div>
    );
  }

  const width = 660;
  const height = 240;
  const padTop = 32;
  const padBottom = 38;
  const padLeft = 12;
  const padRight = 12;
  const chartHeight = height - padTop - padBottom;
  const chartWidth = width - padLeft - padRight;
  const slotWidth = chartWidth / data.length;
  const barWidth = Math.min(46, slotWidth * 0.58);

  const activeDatum = hoveredIdx !== null ? data[hoveredIdx] : null;
  const tooltipLeftPct =
    hoveredIdx !== null
      ? Math.min(82, Math.max(18, ((hoveredIdx + 0.5) / data.length) * 100))
      : 50;

  return (
    <div className="relative w-full">
      {activeDatum ? (
        <div
          role="tooltip"
          className="absolute z-20 -top-2 -translate-y-full -translate-x-1/2 px-3 py-2 rounded-xl bg-slate-900 text-white shadow-xl text-sm tabular-nums whitespace-nowrap pointer-events-none"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <p className="font-bold">{activeDatum.detail ?? activeDatum.label}</p>
          <p>
            {t('dashboard.spentLabel')}:{' '}
            <strong>{formatMoney(activeDatum.valueMinor)}</strong>
          </p>
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel}
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartHeight * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke={ratio === 0 ? '#475569' : '#94a3b8'}
              strokeWidth={ratio === 0 ? '1.5' : '1'}
              strokeDasharray={ratio === 0 ? undefined : '4 4'}
            />
          );
        })}

        {data.map((d, idx) => {
          const ratio = d.valueMinor / maxMinor;
          const barH = Math.max(d.valueMinor > 0 ? 5 : 0, Math.round(ratio * chartHeight));
          const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = padTop + chartHeight - barH;
          const isLast = idx === data.length - 1;
          const isHovered = hoveredIdx === idx;
          const fill = isHovered
            ? '#115e59'
            : d.highlight || isLast
            ? '#0f766e'
            : '#475569';

          return (
            <g
              key={`${d.label}-${idx}`}
              tabIndex={0}
              className="cursor-pointer outline-none"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
            >
              <title>{`${d.detail ?? d.label}: ${formatMoney(d.valueMinor)}`}</title>
              {/* Invisible full-column hit target for easy hover */}
              <rect
                x={padLeft + idx * slotWidth}
                y={padTop}
                width={slotWidth}
                height={chartHeight}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={6}
                fill={fill}
              />
              {d.valueMinor > 0 ? (
                <text
                  x={x + barWidth / 2}
                  y={Math.max(16, y - 8)}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="13"
                  fontWeight="700"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatMoney(d.valueMinor)}
                </text>
              ) : null}
              <text
                x={x + barWidth / 2}
                y={height - 10}
                textAnchor="middle"
                fill="#334155"
                fontSize="13"
                fontWeight="600"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
