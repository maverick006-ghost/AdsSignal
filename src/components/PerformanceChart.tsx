import React, { useMemo, useState } from 'react';
import { DailyPerformancePoint, ReportPeriod } from '../types/advertising';
import {
  formatINR,
  formatNumber,
  formatPercent,
  getPeriodLabel,
} from '../services/advertisingAnalytics';

interface PerformanceChartProps {
  data: DailyPerformancePoint[];
  period: ReportPeriod;
  dateRangeLabel: string;
  targetAcos: number;
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  data,
  period,
  dateRangeLabel,
  targetAcos,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showSpend, setShowSpend] = useState(true);
  const [showSales, setShowSales] = useState(true);

  const chartDimensions = {
    width: 860,
    height: 300,
    padTop: 20,
    padRight: 18,
    padBottom: 38,
    padLeft: 58,
  };

  const innerWidth = chartDimensions.width - chartDimensions.padLeft - chartDimensions.padRight;
  const innerHeight = chartDimensions.height - chartDimensions.padTop - chartDimensions.padBottom;

  const { maxVal, yTicks } = useMemo(() => {
    const rawMax = Math.max(
      1000,
      ...data.map((d) => Math.max(showSales ? d.sales : 0, showSpend ? d.spend : 0))
    );
    const step = rawMax <= 4000 ? 1000 : rawMax <= 8000 ? 2000 : 2500;
    const roundedMax = Math.ceil(rawMax / step) * step;
    const ticks: number[] = [];
    for (let v = 0; v <= roundedMax; v += step) {
      ticks.push(v);
    }
    return { maxVal: roundedMax, yTicks: ticks };
  }, [data, showSales, showSpend]);

  const slotWidth = data.length > 0 ? innerWidth / data.length : innerWidth;
  const barWidth = Math.max(4, Math.min(18, slotWidth * 0.32));
  const barGap = Math.max(2, Math.min(5, slotWidth * 0.08));

  const safeHovered =
    hoveredIndex !== null && hoveredIndex < data.length ? hoveredIndex : null;
  const activePoint = safeHovered !== null ? data[safeHovered] : data[data.length - 1];

  const labelInterval = data.length <= 7 ? 1 : data.length <= 14 ? 2 : 5;

  const formatAxisCurrency = (val: number) => {
    if (val === 0) return '₹0';
    if (val >= 1000) return `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    return `₹${val}`;
  };

  return (
    <section
      className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 sm:p-6"
      aria-label="Spend versus attributed sales performance chart"
    >
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-50">
            Ad Spend vs. Attributed Sales
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Daily Sponsored Products totals · {getPeriodLabel(period)} ({dateRangeLabel}) · Target ACoS {targetAcos}%
          </p>
        </div>

        {/* Interactive series toggles */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (showSales && !showSpend) return;
              setShowSales((prev) => !prev);
            }}
            aria-pressed={showSales}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
              showSales
                ? 'bg-blue-500/12 border-blue-500/30 text-slate-100'
                : 'bg-transparent border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-500 shrink-0" aria-hidden="true" />
            <span>Attributed Sales</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (showSpend && !showSales) return;
              setShowSpend((prev) => !prev);
            }}
            aria-pressed={showSpend}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
              showSpend
                ? 'bg-slate-800 border-slate-700 text-slate-100'
                : 'bg-transparent border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-400 shrink-0" aria-hidden="true" />
            <span>Ad Spend</span>
          </button>
        </div>
      </div>

      {/* Live day readout strip */}
      {activePoint && (
        <div className="mt-4 pt-3 border-t border-slate-800/70 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div className="text-slate-400">
            <span className="text-slate-200 font-medium">{activePoint.label}</span>
            <span className="ml-1.5 text-slate-500">
              {safeHovered === null ? '(Latest day)' : '(Selected day)'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Attributed Sales:</span>
            <span className="font-mono-tabular font-medium text-blue-400">
              {formatINR(activePoint.sales)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Ad Spend:</span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatINR(activePoint.spend)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Daily ACoS:</span>
            <span
              className={`font-mono-tabular font-medium ${
                activePoint.acos !== null && activePoint.acos <= targetAcos
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}
            >
              {activePoint.acos === null ? 'No sales' : formatPercent(activePoint.acos)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Clicks:</span>
            <span className="font-mono-tabular text-slate-200">
              {formatNumber(activePoint.clicks)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Orders:</span>
            <span className="font-mono-tabular text-slate-200">
              {formatNumber(activePoint.orders)}
            </span>
          </div>
        </div>
      )}

      {/* Responsive SVG Bar Comparison Chart */}
      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartDimensions.width} ${chartDimensions.height}`}
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label="Daily Ad Spend and Attributed Sales bar chart"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Horizontal gridlines and Y-axis labels */}
          {yTicks.map((tick) => {
            const y =
              chartDimensions.padTop +
              innerHeight -
              (tick / maxVal) * innerHeight;
            return (
              <g key={tick}>
                <line
                  x1={chartDimensions.padLeft}
                  x2={chartDimensions.width - chartDimensions.padRight}
                  y1={y}
                  y2={y}
                  stroke="#1E293B"
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={chartDimensions.padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {formatAxisCurrency(tick)}
                </text>
              </g>
            );
          })}

          {/* Bars per date */}
          {data.map((point, index) => {
            const slotX = chartDimensions.padLeft + index * slotWidth;
            const centerX = slotX + slotWidth / 2;
            const isHovered = safeHovered === index;

            const salesHeight = (point.sales / maxVal) * innerHeight;
            const spendHeight = (point.spend / maxVal) * innerHeight;
            const baselineY = chartDimensions.padTop + innerHeight;

            const bothVisible = showSales && showSpend;
            const salesX = bothVisible ? centerX - barWidth - barGap / 2 : centerX - barWidth / 2;
            const spendX = bothVisible ? centerX + barGap / 2 : centerX - barWidth / 2;

            const showXLabel = index % labelInterval === 0 || index === data.length - 1;

            return (
              <g
                key={point.date}
                onMouseEnter={() => setHoveredIndex(index)}
                onFocus={() => setHoveredIndex(index)}
                tabIndex={0}
                role="button"
                aria-label={`${point.label}: Sales ${formatINR(point.sales)}, Spend ${formatINR(
                  point.spend
                )}`}
                className="cursor-pointer focus:outline-none"
              >
                {/* Hover column highlight */}
                <rect
                  x={slotX + 1}
                  y={chartDimensions.padTop}
                  width={Math.max(1, slotWidth - 2)}
                  height={innerHeight}
                  rx="3"
                  fill={isHovered ? 'rgba(59, 130, 246, 0.08)' : 'transparent'}
                />

                {showSales && (
                  <rect
                    x={salesX}
                    y={baselineY - salesHeight}
                    width={barWidth}
                    height={point.sales > 0 ? Math.max(2, salesHeight) : 0}
                    rx="2"
                    fill={isHovered ? '#60A5FA' : '#3B82F6'}
                  />
                )}

                {showSpend && (
                  <rect
                    x={spendX}
                    y={baselineY - spendHeight}
                    width={barWidth}
                    height={point.spend > 0 ? Math.max(2, spendHeight) : 0}
                    rx="2"
                    fill={isHovered ? '#CBD5E1' : '#64748B'}
                  />
                )}

                {showXLabel && (
                  <text
                    x={centerX}
                    y={baselineY + 20}
                    textAnchor="middle"
                    fill={isHovered ? '#E2E8F0' : '#64748B'}
                    fontSize="11"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {point.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
