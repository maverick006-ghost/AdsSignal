import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { KpiSummary, ReportPeriod } from '../types/advertising';
import {
  formatINR,
  formatNumber,
  formatPercent,
  formatRoas,
  getPeriodLabel,
} from '../services/advertisingAnalytics';

interface KpiGridProps {
  summary: KpiSummary;
  period: ReportPeriod;
  targetAcos: number;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ summary, period, targetAcos }) => {
  const periodLabel = getPeriodLabel(period).toLowerCase();
  const acosAboveTarget = summary.acos !== null && summary.acos > targetAcos;

  const formatDelta = (val: number | null, suffix: string) => {
    if (val === null) return 'No prior baseline';
    return `${val > 0 ? '+' : ''}${val.toFixed(1)}${suffix} vs prior`;
  };

  const acosTrendText = (() => {
    if (summary.acos === null) return 'No attributed sales';
    if (acosAboveTarget) {
      return `${(summary.acos - targetAcos).toFixed(1)} pts above target`;
    }
    if (summary.acosDeltaPts === null) return `Within ${targetAcos}% target`;
    return `${Math.abs(summary.acosDeltaPts).toFixed(1)} pts ${
      summary.acosDeltaPts <= 0 ? 'lower' : 'higher'
    } vs prior`;
  })();

  const cards = [
    {
      id: 'spend',
      title: 'Total Ad Spend',
      value: formatINR(summary.spend),
      description: `Sponsored Products click cost (${formatNumber(summary.clicks)} clicks · ${summary.dateRangeLabel})`,
      trendText: formatDelta(summary.spendDeltaPct, '%'),
      trendPositive: summary.spendDeltaPct === null ? true : summary.spendDeltaPct <= 0,
      direction: (summary.spendDeltaPct ?? 0) >= 0 ? 'up' : 'down',
      hasDelta: summary.spendDeltaPct !== null,
    },
    {
      id: 'sales',
      title: 'Attributed Sales',
      value: formatINR(summary.sales),
      description: `7-day attributed sales (${formatNumber(summary.orders)} orders)`,
      trendText: formatDelta(summary.salesDeltaPct, '%'),
      trendPositive: summary.salesDeltaPct === null ? true : summary.salesDeltaPct >= 0,
      direction: (summary.salesDeltaPct ?? 0) >= 0 ? 'up' : 'down',
      hasDelta: summary.salesDeltaPct !== null,
    },
    {
      id: 'acos',
      title: 'ACoS',
      value: summary.acos === null ? '—' : formatPercent(summary.acos),
      description: `Total Spend / Attributed Sales · Target ${targetAcos.toFixed(1)}%`,
      trendText: acosTrendText,
      trendPositive:
        summary.acos !== null && !acosAboveTarget && (summary.acosDeltaPts ?? 0) <= 0,
      direction: (summary.acosDeltaPts ?? 0) <= 0 ? 'down' : 'up',
      hasDelta: summary.acos !== null,
    },
    {
      id: 'roas',
      title: 'ROAS',
      value: formatRoas(summary.roas),
      description: `Attributed Sales / Total Spend (${periodLabel})`,
      trendText: formatDelta(summary.roasDeltaPct, '%'),
      trendPositive: summary.roasDeltaPct === null ? true : summary.roasDeltaPct >= 0,
      direction: (summary.roasDeltaPct ?? 0) >= 0 ? 'up' : 'down',
      hasDelta: summary.roasDeltaPct !== null,
    },
  ];

  return (
    <section aria-label="Key advertising performance metrics" className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.direction === 'up' ? ArrowUpRight : ArrowDownRight;
          return (
            <div
              key={card.id}
              className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-medium text-slate-400 tracking-wide">
                    {card.title}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium font-mono-tabular ${
                      !card.hasDelta
                        ? 'text-slate-400'
                        : card.trendPositive
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {card.hasDelta && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    <span>{card.trendText}</span>
                  </span>
                </div>

                <p className="mt-3 font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-50 font-mono-tabular">
                  {card.value}
                </p>
              </div>

              <p className="mt-3 pt-3 border-t border-slate-800/70 text-xs text-slate-400 leading-relaxed">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Reconciled efficiency metrics strip derived from the same dataset */}
      <div className="bg-[#0E131D] border border-slate-800/80 rounded-lg px-5 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
          <div>
            <span className="text-slate-400">Impressions: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatNumber(summary.impressions)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Clicks: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatNumber(summary.clicks)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Orders: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatNumber(summary.orders)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Avg. CPC: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatINR(summary.cpc, 2)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">CTR: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatPercent(summary.ctr, 2)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Conv. Rate: </span>
            <span className="font-mono-tabular font-medium text-slate-200">
              {formatPercent(summary.cvr, 1)}
            </span>
          </div>
        </div>
        <span className="text-[11px] text-slate-500">
          Reconciled to search term totals · {summary.dateRangeLabel}
        </span>
      </div>
    </section>
  );
};
