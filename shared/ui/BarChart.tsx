import React from 'react';
import { formatMoney } from '../../core/money';

export interface BarChartDatum {
  label: string;
  valueMinor: number;
  highlight?: boolean;
}

export interface BarChartProps {
  data: BarChartDatum[];
  ariaLabel: string;
  emptyText: string;
}

export const BarChart: React.FC<BarChartProps> = ({ data, ariaLabel, emptyText }) => {
  const maxMinor = data.reduce((m, d) => Math.max(m, d.valueMinor), 0);

  if (data.length === 0 || maxMinor === 0) {
    return (
      <div className="py-10 text-center text-slate-600 text-base">
        {emptyText}
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padTop = 28;
  const padBottom = 34;
  const padLeft = 10;
  const padRight = 10;
  const chartHeight = height - padTop - padBottom;
  const chartWidth = width - padLeft - padRight;
  const slotWidth = chartWidth / data.length;
  const barWidth = Math.min(44, slotWidth * 0.58);

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel}
      >
        {/* Horizontal reference lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartHeight * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray={ratio === 0 ? undefined : '4 4'}
            />
          );
        })}

        {data.map((d, idx) => {
          const ratio = d.valueMinor / maxMinor;
          const barH = Math.max(d.valueMinor > 0 ? 4 : 0, Math.round(ratio * chartHeight));
          const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = padTop + chartHeight - barH;
          const isLast = idx === data.length - 1;
          const fill = d.highlight || isLast ? '#0f766e' : '#94a3b8';

          return (
            <g key={`${d.label}-${idx}`}>
              <title>{`${d.label}: ${formatMoney(d.valueMinor)}`}</title>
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
                  y={Math.max(14, y - 6)}
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {formatMoney(d.valueMinor)}
                </text>
              ) : null}
              <text
                x={x + barWidth / 2}
                y={height - 10}
                textAnchor="middle"
                fill="#475569"
                fontSize="12"
                fontWeight="500"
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
