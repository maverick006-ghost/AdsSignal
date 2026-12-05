import React, { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  IntelligenceFinding,
  PerformanceSegment,
  WorkspaceSettings,
} from '../types/advertising';
import { IntelligenceSection } from './IntelligenceSection';

interface RecommendationsViewProps {
  findings: IntelligenceFinding[];
  reviewedIds: string[];
  onToggleReviewed: (id: string) => void;
  onInspectSegment: (segment: PerformanceSegment) => void;
  settings: WorkspaceSettings;
  onUpdateTargetAcos: (targetAcos: number) => void;
}

type QueueFilter = 'all' | 'open' | 'reviewed';

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  findings,
  reviewedIds,
  onToggleReviewed,
  onInspectSegment,
  settings,
  onUpdateTargetAcos,
}) => {
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');

  const filteredFindings = useMemo(() => {
    if (queueFilter === 'open') {
      return findings.filter((f) => !reviewedIds.includes(f.id));
    }
    if (queueFilter === 'reviewed') {
      return findings.filter((f) => reviewedIds.includes(f.id));
    }
    return findings;
  }, [findings, reviewedIds, queueFilter]);

  const openCount = findings.filter((f) => !reviewedIds.includes(f.id)).length;
  const reviewedCount = findings.length - openCount;

  return (
    <div className="space-y-6">
      {/* Control bar */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-lg p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>
              <strong className="font-mono-tabular text-slate-100">{openCount}</strong> open findings
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono-tabular text-emerald-400">{reviewedCount}</strong> reviewed
            </span>
            <span aria-hidden="true">·</span>
            <span>Manual review workflow (no automatic campaign edits)</span>
          </div>
          <p className="text-xs text-slate-400">
            Adjust your Target ACoS threshold to recalibrate growth vs. conversion findings across your demonstration report.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
          {/* Target ACoS quick slider */}
          <div className="flex items-center gap-3 bg-[#0B0F17] border border-slate-800 rounded-md px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="rec-target-acos" className="text-xs text-slate-300 whitespace-nowrap">
              Target ACoS
            </label>
            <input
              id="rec-target-acos"
              type="range"
              min={15}
              max={45}
              step={1}
              value={settings.targetAcos}
              onChange={(e) => onUpdateTargetAcos(Number(e.target.value))}
              className="w-24 accent-blue-500 cursor-pointer"
            />
            <span className="font-mono-tabular text-xs font-semibold text-blue-400 w-10 text-right">
              {settings.targetAcos}%
            </span>
          </div>

          {/* Queue Filter Tabs */}
          <div
            className="inline-flex items-center gap-1 rounded-md bg-[#0B0F17] border border-slate-800 p-1"
            role="group"
            aria-label="Filter recommendations by review state"
          >
            {(
              [
                { value: 'all', label: `All (${findings.length})` },
                { value: 'open', label: `Open (${openCount})` },
                { value: 'reviewed', label: `Reviewed (${reviewedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setQueueFilter(tab.value)}
                aria-pressed={queueFilter === tab.value}
                className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors whitespace-nowrap ${
                  queueFilter === tab.value
                    ? 'bg-slate-800 text-slate-50 border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredFindings.length === 0 ? (
        <div className="bg-[#111827] border border-slate-800/90 rounded-lg p-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            {queueFilter === 'open'
              ? 'All intelligence findings have been marked as reviewed.'
              : 'No findings have been marked as reviewed yet.'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Switch the filter to All to revisit any finding or inspect underlying search terms.
          </p>
          <button
            type="button"
            onClick={() => setQueueFilter('all')}
            className="mt-4 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
          >
            Show all findings
          </button>
        </div>
      ) : (
        <IntelligenceSection
          findings={filteredFindings}
          reviewedIds={reviewedIds}
          onToggleReviewed={onToggleReviewed}
          onInspectSegment={onInspectSegment}
        />
      )}
    </div>
  );
};
