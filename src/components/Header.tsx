import React from 'react';
import { Calendar, Menu, Upload } from 'lucide-react';
import { CsvUploadMetadata, NavSection, ReportPeriod } from '../types/advertising';
import { SAMPLE_DATASET_LAST_UPDATED } from '../data/sampleAdvertisingData';

interface HeaderProps {
  activeSection: NavSection;
  period: ReportPeriod;
  onPeriodChange: (period: ReportPeriod) => void;
  onOpenUpload: () => void;
  onOpenMobileNav: () => void;
  stagedCsv: CsvUploadMetadata | null;
}

const SECTION_CONTEXT: Record<NavSection, string> = {
  overview: 'Sponsored Products Summary',
  'search-terms': 'Search Term Analysis',
  recommendations: 'Advertising Intelligence & Action Queue',
  settings: 'Workspace Settings',
};

const PERIOD_OPTIONS: { value: ReportPeriod; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  period,
  onPeriodChange,
  onOpenUpload,
  onOpenMobileNav,
  stagedCsv,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0B0F17]/95 backdrop-blur-sm border-b border-slate-800/80">
      <div className="px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Left: Greeting + Metadata */}
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="lg:hidden mt-0.5 p-2 -ml-1 rounded-md border border-slate-800 bg-[#111827] text-slate-300 hover:text-white hover:border-slate-700 transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-50">
              Good morning, here&apos;s your advertising overview.
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
              <span className="text-slate-300 font-medium">{SECTION_CONTEXT[activeSection]}</span>
              <span aria-hidden="true">·</span>
              <span>Demonstration dataset</span>
              <span aria-hidden="true">·</span>
              <span>Last updated {SAMPLE_DATASET_LAST_UPDATED}</span>
              {stagedCsv && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-400">
                    Staged file: {stagedCsv.fileName} (previewing sample data)
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Period Selector + Primary CTA */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-md bg-[#111827] border border-slate-800 p-0.5"
            role="group"
            aria-label="Report period"
          >
            <span className="hidden sm:inline-flex items-center pl-2.5 pr-1.5 text-slate-500">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {PERIOD_OPTIONS.map((option) => {
              const active = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onPeriodChange(option.value)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-slate-800 text-slate-50 border border-slate-700/80'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F17]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
