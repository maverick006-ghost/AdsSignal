import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  TrendingUp,
} from 'lucide-react';
import {
  FindingCategory,
  IntelligenceFinding,
  PerformanceSegment,
} from '../types/advertising';

interface IntelligenceSectionProps {
  findings: IntelligenceFinding[];
  reviewedIds: string[];
  onToggleReviewed: (id: string) => void;
  onInspectSegment: (segment: PerformanceSegment) => void;
  onViewAllRecommendations?: () => void;
  compact?: boolean;
}

const SEVERITY_META: Record<
  FindingCategory,
  {
    label: string;
    textColor: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  wasted_spend: {
    label: 'High Priority · Investigation Candidate',
    textColor: 'text-amber-400',
    icon: AlertTriangle,
  },
  growth_opportunity: {
    label: 'Opportunity · Below Target ACoS',
    textColor: 'text-emerald-400',
    icon: TrendingUp,
  },
  conversion_concern: {
    label: 'Medium Priority · Conversion Watch',
    textColor: 'text-amber-400',
    icon: AlertCircle,
  },
};

export const IntelligenceSection: React.FC<IntelligenceSectionProps> = ({
  findings,
  reviewedIds,
  onToggleReviewed,
  onInspectSegment,
  onViewAllRecommendations,
  compact = false,
}) => {
  return (
    <section aria-labelledby="intelligence-section-heading">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
        <div>
          <h2
            id="intelligence-section-heading"
            className="font-display text-lg font-semibold text-slate-50"
          >
            Your Advertising Intelligence
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Explainable findings calculated directly from the active reporting period · Review evidence and limitations before making manual console changes
          </p>
        </div>

        {compact && onViewAllRecommendations && (
          <button
            type="button"
            onClick={onViewAllRecommendations}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open action queue</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {findings.map((finding) => {
          const meta = SEVERITY_META[finding.category];
          const SeverityIcon = meta.icon;
          const isReviewed = reviewedIds.includes(finding.id);

          return (
            <article
              key={finding.id}
              className={`bg-[#111827] border rounded-lg p-5 flex flex-col justify-between transition-colors ${
                isReviewed
                  ? 'border-slate-800/60 opacity-80'
                  : 'border-slate-800/90'
              }`}
            >
              <div>
                {/* Severity metadata (unboxed text + icon) */}
                <div className="flex items-center justify-between gap-2">
                  <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textColor}`}>
                    <SeverityIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{meta.label}</span>
                  </div>
                  {isReviewed && (
                    <span className="text-[11px] font-medium text-emerald-400">
                      Reviewed
                    </span>
                  )}
                </div>

                {/* Finding Title & Headline Stat */}
                <h3 className="mt-2.5 font-display text-base font-semibold text-slate-50">
                  {finding.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-slate-200 font-mono-tabular">
                  {finding.summaryMetric}
                </p>

                {/* Supporting Metrics Grid */}
                <dl className="mt-4 pt-3.5 border-t border-slate-800/80 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {finding.supportingMetrics.map((metric) => (
                    <div key={metric.label}>
                      <dt className="text-[11px] text-slate-500">{metric.label}</dt>
                      <dd className="text-xs font-medium text-slate-200 font-mono-tabular mt-0.5">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* 5-Part Recommendation Transparency Framework */}
                <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-3 text-xs leading-relaxed">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      What happened?
                    </p>
                    <p className="mt-0.5 text-slate-200">{finding.whatHappened}</p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      What evidence supports this?
                    </p>
                    <p className="mt-0.5 text-slate-300">{finding.supportingEvidence}</p>
                    {finding.affectedTermsPreview.length > 0 && (
                      <p className="mt-1 text-[11px] text-slate-400">
                        <span className="text-slate-500">Top terms: </span>
                        {finding.affectedTermsPreview.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      Why does it matter?
                    </p>
                    <p className="mt-0.5 text-slate-300">{finding.whyItMatters}</p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      What should you investigate next?
                    </p>
                    <p className="mt-0.5 text-slate-200">{finding.nextInvestigationSteps}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/60">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Limitations to consider
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{finding.limitations}</p>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="mt-5 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onInspectSegment(finding.category)}
                  disabled={finding.affectedTermIds.length === 0}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <span>Inspect {finding.affectedTermIds.length} terms</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleReviewed(finding.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                    isReviewed
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/15'
                      : 'bg-slate-800/70 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isReviewed ? 'Reviewed' : 'Mark reviewed'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
