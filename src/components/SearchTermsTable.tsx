import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  PerformanceSegment,
  SearchTermRecord,
  SortDirection,
  SortKey,
  WorkspaceSettings,
} from '../types/advertising';
import {
  classifySearchTerm,
  exportSearchTermsToCsv,
  filterAndSortSearchTerms,
  formatINR,
  formatNumber,
  formatPercent,
  formatRoas,
  summarizeSearchTermRecords,
} from '../services/advertisingAnalytics';

interface SearchTermsTableProps {
  terms: SearchTermRecord[];
  settings: WorkspaceSettings;
  segment: PerformanceSegment;
  onSegmentChange: (segment: PerformanceSegment) => void;
  title?: string;
  subtitle?: string;
  showExport?: boolean;
}

const SEGMENT_TABS: { value: PerformanceSegment; label: string }[] = [
  { value: 'all', label: 'All Terms' },
  { value: 'wasted_spend', label: 'Wasted Spend Candidates' },
  { value: 'growth_opportunity', label: 'Growth Candidates' },
  { value: 'conversion_concern', label: 'Conversion Watch' },
];

export const SearchTermsTable: React.FC<SearchTermsTableProps> = ({
  terms,
  settings,
  segment,
  onSegmentChange,
  title = 'Search Term Performance',
  subtitle = 'Customer search queries triggering Sponsored Products ads across active campaigns',
  showExport = true,
}) => {
  const [query, setQuery] = useState('');
  const [campaign, setCampaign] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('spend');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  const campaigns = useMemo(() => {
    const unique = Array.from(new Set(terms.map((t) => t.campaign)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [terms]);

  const filteredTerms = useMemo(
    () =>
      filterAndSortSearchTerms(
        terms,
        {
          query,
          campaign,
          segment,
          sortKey,
          sortDirection,
        },
        settings
      ),
    [terms, query, campaign, segment, sortKey, sortDirection, settings]
  );

  const totals = useMemo(
    () => summarizeSearchTermRecords(filteredTerms),
    [filteredTerms]
  );

  const selectedTerm = useMemo(
    () => filteredTerms.find((t) => t.id === selectedTermId) ?? null,
    [filteredTerms, selectedTermId]
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'searchTerm' || key === 'campaign' ? 'asc' : 'desc');
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setCampaign('all');
    onSegmentChange('all');
  };

  const handleDownloadCsv = () => {
    const csv = exportSearchTermsToCsv(filteredTerms);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'adssignal-search-terms-demo.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters = query.trim() !== '' || campaign !== 'all' || segment !== 'all';

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
    );
  };

  const columns: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
    { key: 'searchTerm', label: 'Customer Search Term', align: 'left' },
    { key: 'campaign', label: 'Campaign', align: 'left' },
    { key: 'clicks', label: 'Clicks', align: 'right' },
    { key: 'spend', label: 'Spend', align: 'right' },
    { key: 'sales', label: 'Sales', align: 'right' },
    { key: 'orders', label: 'Orders', align: 'right' },
    { key: 'acos', label: 'ACoS', align: 'right' },
    { key: 'roas', label: 'ROAS', align: 'right' },
  ];

  return (
    <section
      className="bg-[#111827] border border-slate-800/90 rounded-lg overflow-hidden"
      aria-labelledby="search-terms-table-heading"
    >
      {/* Table Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-800/80 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2
              id="search-terms-table-heading"
              className="font-display text-base font-semibold text-slate-50"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          </div>

          {showExport && (
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredTerms.length === 0}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-xs font-medium text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 self-start"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Segment Filter Tabs */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[#0B0F17] border border-slate-800 p-1"
            role="group"
            aria-label="Filter search terms by performance signal"
          >
            {SEGMENT_TABS.map((tab) => {
              const active = segment === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onSegmentChange(tab.value)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-800 text-slate-50 border border-slate-700/80'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search + Campaign Dropdown */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative min-w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customer terms..."
                aria-label="Search customer search terms"
                className="w-full rounded-md bg-[#0B0F17] border border-slate-800 pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <select
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              aria-label="Filter by campaign"
              className="rounded-md bg-[#0B0F17] border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">All Campaigns ({campaigns.length})</option>
              {campaigns.map((camp) => (
                <option key={camp} value={camp}>
                  {camp}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 text-xs text-slate-400 hover:text-slate-100 hover:border-slate-700 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filtered summary metadata (reconciled using computeAggregateMetrics) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <span>
            Showing <strong className="font-mono-tabular text-slate-200">{filteredTerms.length}</strong> of{' '}
            <span className="font-mono-tabular">{terms.length}</span> search terms
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Spend: <span className="font-mono-tabular text-slate-200">{formatINR(totals.spend)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Sales: <span className="font-mono-tabular text-slate-200">{formatINR(totals.sales)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Orders: <span className="font-mono-tabular text-slate-200">{formatNumber(totals.orders)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Avg. CPC: <span className="font-mono-tabular text-slate-200">{formatINR(totals.cpc, 2)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            CTR: <span className="font-mono-tabular text-slate-200">{formatPercent(totals.ctr, 2)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            CVR: <span className="font-mono-tabular text-slate-200">{formatPercent(totals.cvr, 1)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            ACoS: <span className="font-mono-tabular text-slate-200">{formatPercent(totals.acos)}</span>
          </span>
        </div>
      </div>

      {/* Data Table */}
      {filteredTerms.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">
            No search terms match your current filters.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing the search query or switching back to All Terms.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0E131D]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 text-[11px] font-medium text-slate-400 whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1.5 hover:text-slate-100 transition-colors focus:outline-none focus-visible:text-blue-400 ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      {renderSortIcon(col.key)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredTerms.map((term) => {
                const classification = classifySearchTerm(term, settings);
                const isSelected = selectedTermId === term.id;
                const acosColor =
                  term.acos === null
                    ? 'text-amber-400'
                    : term.acos < settings.targetAcos
                    ? 'text-emerald-400'
                    : term.acos <= settings.targetAcos * 1.2
                    ? 'text-slate-200'
                    : 'text-amber-400';

                return (
                  <React.Fragment key={term.id}>
                    <tr
                      onClick={() =>
                        setSelectedTermId((prev) => (prev === term.id ? null : term.id))
                      }
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-500/10'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-3 text-xs font-medium text-slate-100 max-w-[260px]">
                        <div className="truncate" title={term.searchTerm}>
                          {term.searchTerm}
                        </div>
                        <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                          {term.matchType} · {term.adGroup}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-300 whitespace-nowrap">
                        {term.campaign}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-200 text-right font-mono-tabular whitespace-nowrap">
                        {formatNumber(term.clicks)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-200 text-right font-mono-tabular whitespace-nowrap">
                        {formatINR(term.spend)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-100 text-right font-mono-tabular font-medium whitespace-nowrap">
                        {formatINR(term.sales)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-200 text-right font-mono-tabular whitespace-nowrap">
                        {formatNumber(term.orders)}
                      </td>
                      <td
                        className={`px-4 py-3 text-xs text-right font-mono-tabular font-medium whitespace-nowrap ${acosColor}`}
                      >
                        {term.acos === null ? 'No sales' : formatPercent(term.acos)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-200 text-right font-mono-tabular whitespace-nowrap">
                        {formatRoas(term.roas)}
                      </td>
                    </tr>

                    {isSelected && selectedTerm && (
                      <tr className="bg-[#0D131F]">
                        <td colSpan={8} className="px-4 py-3.5 border-t border-slate-800/60">
                          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                              <div>
                                <span className="text-slate-500">Impressions: </span>
                                <span className="font-mono-tabular text-slate-200">
                                  {formatNumber(selectedTerm.impressions)}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">CTR: </span>
                                <span className="font-mono-tabular text-slate-200">
                                  {formatPercent(selectedTerm.ctr, 2)}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">Avg. CPC: </span>
                                <span className="font-mono-tabular text-slate-200">
                                  {formatINR(selectedTerm.cpc, 2)}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-500">Conversion Rate: </span>
                                <span className="font-mono-tabular text-slate-200">
                                  {formatPercent(selectedTerm.cvr, 1)}
                                </span>
                              </div>
                            </div>

                            <div className="text-xs">
                              {classification === 'wasted_spend' && (
                                <span className="text-amber-400 font-medium">
                                  Investigation candidate: {selectedTerm.clicks} clicks &amp;{' '}
                                  {formatINR(selectedTerm.spend)} spend with 0 orders
                                </span>
                              )}
                              {classification === 'growth_opportunity' && (
                                <span className="text-emerald-400 font-medium">
                                  Growth candidate: {formatPercent(selectedTerm.acos)} ACoS below{' '}
                                  {settings.targetAcos}% target ({selectedTerm.orders} orders)
                                </span>
                              )}
                              {classification === 'conversion_concern' && (
                                <span className="text-amber-400 font-medium">
                                  Conversion watch: {formatPercent(selectedTerm.cvr)} CVR on{' '}
                                  {selectedTerm.clicks} clicks — audit listing relevance &amp; price
                                </span>
                              )}
                              {classification === 'neutral' && (
                                <span className="text-slate-400">
                                  {selectedTerm.orders === 0
                                    ? `Insufficient data: ${selectedTerm.clicks} clicks (below ${settings.minWastedClicks}-click investigation floor)`
                                    : `Baseline performance near ${settings.targetAcos}% target ACoS`}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-700/80 bg-[#0E131D] text-xs font-semibold text-slate-100">
                <td className="px-4 py-3 whitespace-nowrap">
                  {hasActiveFilters ? 'Filtered Total' : 'Period Total (Reconciled)'}
                </td>
                <td className="px-4 py-3 text-slate-400 font-normal whitespace-nowrap">
                  {filteredTerms.length} terms
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {formatNumber(totals.clicks)}
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {formatINR(totals.spend)}
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {formatINR(totals.sales)}
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {formatNumber(totals.orders)}
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {totals.acos === null ? '—' : formatPercent(totals.acos)}
                </td>
                <td className="px-4 py-3 text-right font-mono-tabular whitespace-nowrap">
                  {formatRoas(totals.roas)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};
