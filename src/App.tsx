import { useMemo, useState } from 'react';
import {
  ALL_DAILY_SEARCH_TERM_FACTS,
  DEFAULT_WORKSPACE_SETTINGS,
} from './data/sampleAdvertisingData';
import {
  aggregateDailyPerformance,
  aggregateSearchTerms,
  computeKpiSummary,
  generateIntelligenceFindings,
  sliceFactsByPeriod,
} from './services/advertisingAnalytics';
import {
  CsvUploadMetadata,
  NavSection,
  PerformanceSegment,
  ReportPeriod,
  WorkspaceSettings,
} from './types/advertising';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { PerformanceChart } from './components/PerformanceChart';
import { IntelligenceSection } from './components/IntelligenceSection';
import { SearchTermsTable } from './components/SearchTermsTable';
import { RecommendationsView } from './components/RecommendationsView';
import { SettingsView } from './components/SettingsView';
import { CsvUploadModal } from './components/CsvUploadModal';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [period, setPeriod] = useState<ReportPeriod>('30d');
  const [settings, setSettings] = useState<WorkspaceSettings>(DEFAULT_WORKSPACE_SETTINGS);
  const [tableSegment, setTableSegment] = useState<PerformanceSegment>('all');
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [stagedCsv, setStagedCsv] = useState<CsvUploadMetadata | null>(null);

  // Single source of truth: slice daily search-term facts once for the active reporting period
  const { currentFacts, dateRangeLabel } = useMemo(
    () => sliceFactsByPeriod(ALL_DAILY_SEARCH_TERM_FACTS, period),
    [period]
  );

  const dailySeries = useMemo(
    () => aggregateDailyPerformance(currentFacts),
    [currentFacts]
  );

  const searchTerms = useMemo(
    () => aggregateSearchTerms(currentFacts),
    [currentFacts]
  );

  const kpiSummary = useMemo(
    () => computeKpiSummary(ALL_DAILY_SEARCH_TERM_FACTS, period),
    [period]
  );

  const intelligenceFindings = useMemo(
    () => generateIntelligenceFindings(searchTerms, settings, period),
    [searchTerms, settings, period]
  );

  const openFindingCount = useMemo(
    () => intelligenceFindings.filter((f) => !reviewedIds.includes(f.id)).length,
    [intelligenceFindings, reviewedIds]
  );

  const handleToggleReviewed = (id: string) => {
    setReviewedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleInspectSegment = (segment: PerformanceSegment) => {
    setTableSegment(segment);
    setActiveSection('search-terms');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        settings={settings}
        openFindingCount={openFindingCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeSection={activeSection}
          period={period}
          onPeriodChange={setPeriod}
          onOpenUpload={() => setUploadModalOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          stagedCsv={stagedCsv}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-8">
          {activeSection === 'overview' && (
            <>
              <KpiGrid
                summary={kpiSummary}
                period={period}
                targetAcos={settings.targetAcos}
              />

              <PerformanceChart
                data={dailySeries}
                period={period}
                dateRangeLabel={dateRangeLabel}
                targetAcos={settings.targetAcos}
              />

              <IntelligenceSection
                findings={intelligenceFindings}
                reviewedIds={reviewedIds}
                onToggleReviewed={handleToggleReviewed}
                onInspectSegment={handleInspectSegment}
                onViewAllRecommendations={() => setActiveSection('recommendations')}
                compact
              />

              <SearchTermsTable
                terms={searchTerms}
                settings={settings}
                segment={tableSegment}
                onSegmentChange={setTableSegment}
                subtitle={`Customer search queries for ${dateRangeLabel} · Totals reconcile directly with Overview KPIs`}
              />
            </>
          )}

          {activeSection === 'search-terms' && (
            <SearchTermsTable
              terms={searchTerms}
              settings={settings}
              segment={tableSegment}
              onSegmentChange={setTableSegment}
              title="Search Term Analysis"
              subtitle={`Click any search term row to inspect impressions, CTR, average CPC, and CVR (${dateRangeLabel})`}
            />
          )}

          {activeSection === 'recommendations' && (
            <RecommendationsView
              findings={intelligenceFindings}
              reviewedIds={reviewedIds}
              onToggleReviewed={handleToggleReviewed}
              onInspectSegment={handleInspectSegment}
              settings={settings}
              onUpdateTargetAcos={(targetAcos) =>
                setSettings((prev) => ({ ...prev, targetAcos }))
              }
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={setSettings}
              onOpenUpload={() => setUploadModalOpen(true)}
              stagedCsv={stagedCsv}
            />
          )}
        </main>
      </div>

      <CsvUploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadStaged={setStagedCsv}
        existingStaged={stagedCsv}
      />
    </div>
  );
}
