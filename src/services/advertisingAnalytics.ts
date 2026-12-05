import {
  AggregateMetrics,
  CsvUploadMetadata,
  DailyPerformancePoint,
  DailySearchTermFact,
  IntelligenceFinding,
  KpiSummary,
  PerformanceSegment,
  ReportPeriod,
  SearchTermRecord,
  SortDirection,
  SortKey,
  WorkspaceSettings,
} from '../types/advertising';

export function formatINR(amount: number | null, decimals = 0): string {
  if (amount === null || !Number.isFinite(amount)) {
    return '—';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(decimals === 0 ? Math.round(amount) : amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.round(value));
}

export function formatPercent(value: number | null, decimals = 1): string {
  if (value === null || !Number.isFinite(value)) {
    return '—';
  }
  return `${value.toFixed(decimals)}%`;
}

export function formatRoas(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return '—';
  }
  return `${value.toFixed(2)}x`;
}

export function getPeriodDays(period: ReportPeriod): number {
  switch (period) {
    case '7d':
      return 7;
    case '14d':
      return 14;
    case '30d':
      return 30;
  }
}

export function getPeriodLabel(period: ReportPeriod): string {
  switch (period) {
    case '7d':
      return 'Last 7 days';
    case '14d':
      return 'Last 14 days';
    case '30d':
      return 'Last 30 days';
  }
}

/**
 * Computes all derived efficiency ratios from raw totals with zero-denominator safety.
 */
export function computeAggregateMetrics(totals: {
  impressions: number;
  clicks: number;
  spend: number;
  sales: number;
  orders: number;
}): AggregateMetrics {
  const { impressions, clicks, spend, sales, orders } = totals;

  const acos = sales > 0 ? Number(((spend / sales) * 100).toFixed(1)) : null;
  const roas = spend > 0 ? Number((sales / spend).toFixed(2)) : null;
  const cpc = clicks > 0 ? Number((spend / clicks).toFixed(2)) : null;
  const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : null;
  const cvr = clicks > 0 ? Number(((orders / clicks) * 100).toFixed(1)) : null;

  return {
    impressions,
    clicks,
    spend,
    sales,
    orders,
    acos,
    roas,
    cpc,
    ctr,
    cvr,
  };
}

function getOrderedUniqueDates(facts: DailySearchTermFact[]): string[] {
  return Array.from(new Set(facts.map((f) => f.date))).sort((a, b) => a.localeCompare(b));
}

export function sliceFactsByPeriod(
  facts: DailySearchTermFact[],
  period: ReportPeriod
): {
  currentFacts: DailySearchTermFact[];
  priorFacts: DailySearchTermFact[];
  dateRangeLabel: string;
} {
  const allDates = getOrderedUniqueDates(facts);
  const days = getPeriodDays(period);
  const currentDates = allDates.slice(-days);
  const priorDates =
    allDates.length >= days * 2 ? allDates.slice(-(days * 2), -days) : [];

  const currentSet = new Set(currentDates);
  const priorSet = new Set(priorDates);

  const currentFacts = facts.filter((f) => currentSet.has(f.date));
  const priorFacts = priorDates.length > 0 ? facts.filter((f) => priorSet.has(f.date)) : [];

  const firstLabel = currentFacts[0]?.label ?? '';
  const lastLabel = currentFacts[currentFacts.length - 1]?.label ?? '';
  const dateRangeLabel =
    firstLabel && lastLabel ? `${firstLabel} – ${lastLabel}` : getPeriodLabel(period);

  return { currentFacts, priorFacts, dateRangeLabel };
}

export function aggregateDailyPerformance(
  facts: DailySearchTermFact[]
): DailyPerformancePoint[] {
  const byDate = new Map<string, DailyPerformancePoint>();

  for (const fact of facts) {
    const existing = byDate.get(fact.date);
    if (existing) {
      existing.impressions += fact.impressions;
      existing.clicks += fact.clicks;
      existing.spend += fact.spend;
      existing.sales += fact.sales;
      existing.orders += fact.orders;
    } else {
      byDate.set(fact.date, {
        date: fact.date,
        label: fact.label,
        impressions: fact.impressions,
        clicks: fact.clicks,
        spend: fact.spend,
        sales: fact.sales,
        orders: fact.orders,
        acos: null,
      });
    }
  }

  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((point) => ({
      ...point,
      acos: point.sales > 0 ? Number(((point.spend / point.sales) * 100).toFixed(1)) : null,
    }));
}

export function aggregateSearchTerms(facts: DailySearchTermFact[]): SearchTermRecord[] {
  const byTerm = new Map<
    string,
    {
      id: string;
      searchTerm: string;
      campaign: string;
      adGroup: string;
      matchType: DailySearchTermFact['matchType'];
      impressions: number;
      clicks: number;
      spend: number;
      sales: number;
      orders: number;
    }
  >();

  for (const fact of facts) {
    const existing = byTerm.get(fact.termId);
    if (existing) {
      existing.impressions += fact.impressions;
      existing.clicks += fact.clicks;
      existing.spend += fact.spend;
      existing.sales += fact.sales;
      existing.orders += fact.orders;
    } else {
      byTerm.set(fact.termId, {
        id: fact.termId,
        searchTerm: fact.searchTerm,
        campaign: fact.campaign,
        adGroup: fact.adGroup,
        matchType: fact.matchType,
        impressions: fact.impressions,
        clicks: fact.clicks,
        spend: fact.spend,
        sales: fact.sales,
        orders: fact.orders,
      });
    }
  }

  return Array.from(byTerm.values()).map((row) => {
    const metrics = computeAggregateMetrics(row);
    return {
      id: row.id,
      searchTerm: row.searchTerm,
      campaign: row.campaign,
      adGroup: row.adGroup,
      matchType: row.matchType,
      ...metrics,
    };
  });
}

export function summarizeSearchTermRecords(records: SearchTermRecord[]): AggregateMetrics {
  const totals = records.reduce(
    (acc, r) => ({
      impressions: acc.impressions + r.impressions,
      clicks: acc.clicks + r.clicks,
      spend: acc.spend + r.spend,
      sales: acc.sales + r.sales,
      orders: acc.orders + r.orders,
    }),
    { impressions: 0, clicks: 0, spend: 0, sales: 0, orders: 0 }
  );

  return computeAggregateMetrics(totals);
}

export function computeKpiSummary(
  allFacts: DailySearchTermFact[],
  period: ReportPeriod
): KpiSummary {
  const { currentFacts, priorFacts, dateRangeLabel } = sliceFactsByPeriod(allFacts, period);
  const currentTerms = aggregateSearchTerms(currentFacts);
  const current = summarizeSearchTermRecords(currentTerms);

  if (priorFacts.length === 0) {
    return {
      ...current,
      spendDeltaPct: null,
      salesDeltaPct: null,
      acosDeltaPts: null,
      roasDeltaPct: null,
      hasPriorPeriod: false,
      dateRangeLabel,
    };
  }

  const priorTerms = aggregateSearchTerms(priorFacts);
  const prior = summarizeSearchTermRecords(priorTerms);

  const spendDeltaPct =
    prior.spend > 0 ? Number((((current.spend - prior.spend) / prior.spend) * 100).toFixed(1)) : null;
  const salesDeltaPct =
    prior.sales > 0 ? Number((((current.sales - prior.sales) / prior.sales) * 100).toFixed(1)) : null;
  const acosDeltaPts =
    current.acos !== null && prior.acos !== null
      ? Number((current.acos - prior.acos).toFixed(1))
      : null;
  const roasDeltaPct =
    current.roas !== null && prior.roas !== null && prior.roas > 0
      ? Number((((current.roas - prior.roas) / prior.roas) * 100).toFixed(1))
      : null;

  return {
    ...current,
    spendDeltaPct,
    salesDeltaPct,
    acosDeltaPts,
    roasDeltaPct,
    hasPriorPeriod: true,
    dateRangeLabel,
  };
}

/**
 * Classifies a search term conservatively from actual period metrics and seller thresholds.
 * Low-volume zero-order terms remain 'neutral' so they are not prematurely flagged as wasted.
 */
export function classifySearchTerm(
  term: SearchTermRecord,
  settings: WorkspaceSettings
): Exclude<PerformanceSegment, 'all'> | 'neutral' {
  // 1. Wasted spend investigation candidate: 0 orders AND meaningful clicks AND meaningful spend
  if (
    term.orders === 0 &&
    term.clicks >= settings.minWastedClicks &&
    term.spend >= settings.minWastedSpend
  ) {
    return 'wasted_spend';
  }

  // 2. Growth opportunity: attributed orders present and ACoS strictly below seller's target
  if (term.orders >= 2 && term.acos !== null && term.acos < settings.targetAcos) {
    return 'growth_opportunity';
  }

  // 3. Conversion watch: high-click term with weak CVR (< 4.5%) or ACoS above 1.25x target
  if (
    term.clicks >= settings.minConcernClicks &&
    ((term.cvr !== null && term.cvr < 4.5) ||
      (term.acos !== null && term.acos >= settings.targetAcos * 1.25))
  ) {
    return 'conversion_concern';
  }

  return 'neutral';
}

export function generateIntelligenceFindings(
  terms: SearchTermRecord[],
  settings: WorkspaceSettings,
  period: ReportPeriod
): IntelligenceFinding[] {
  const periodText = getPeriodLabel(period).toLowerCase();
  const overall = summarizeSearchTermRecords(terms);

  // 1. Wasted spend candidates vs low-volume zero-order exclusions
  const wastedTerms = terms.filter((t) => classifySearchTerm(t, settings) === 'wasted_spend');
  const lowVolumeZeroOrderTerms = terms.filter(
    (t) => t.orders === 0 && classifySearchTerm(t, settings) !== 'wasted_spend'
  );

  const wastedTotals = summarizeSearchTermRecords(wastedTerms);
  const wastedSharePct =
    overall.spend > 0 ? ((wastedTotals.spend / overall.spend) * 100).toFixed(1) : '0.0';

  // 2. Growth opportunity candidates (orders >= 2 & ACoS < target)
  const growthTerms = terms.filter((t) => classifySearchTerm(t, settings) === 'growth_opportunity');
  const growthTotals = summarizeSearchTermRecords(growthTerms);
  const lowOrderGrowthTerms = growthTerms.filter((t) => t.orders < 5);
  const discoveryGrowthTerms = growthTerms.filter(
    (t) => t.matchType === 'AUTO' || t.matchType === 'BROAD' || t.matchType === 'PHRASE'
  );

  // 3. Conversion watch candidates (high-click weak conversion / high ACoS)
  const concernTerms = terms.filter((t) => classifySearchTerm(t, settings) === 'conversion_concern');
  const concernTotals = summarizeSearchTermRecords(concernTerms);

  return [
    {
      id: 'finding-wasted-spend',
      category: 'wasted_spend',
      title: 'Wasted Spend Candidates',
      severity: 'High',
      summaryMetric:
        wastedTerms.length > 0
          ? `${formatINR(wastedTotals.spend)} across ${wastedTerms.length} terms`
          : 'No terms above threshold',
      supportingMetrics: [
        { label: 'Candidate Spend', value: formatINR(wastedTotals.spend) },
        { label: 'Share of Period Spend', value: `${wastedSharePct}%` },
        { label: 'Zero-Order Clicks', value: formatNumber(wastedTotals.clicks) },
        { label: 'Flagged Terms', value: `${wastedTerms.length}` },
      ],
      whatHappened:
        wastedTerms.length > 0
          ? `Over the ${periodText}, ${wastedTerms.length} search terms accumulated ${formatNumber(
              wastedTotals.clicks
            )} clicks and ${formatINR(
              wastedTotals.spend
            )} in ad spend without recording an attributed order.`
          : `No zero-order search terms met both your click floor (${settings.minWastedClicks} clicks) and spend floor (${formatINR(
              settings.minWastedSpend
            )}) in the ${periodText}.`,
      supportingEvidence:
        wastedTerms.length > 0
          ? `These ${wastedTerms.length} candidates account for ${wastedSharePct}% of total period spend (${formatINR(
              overall.spend
            )}) at an average CPC of ${formatINR(
              wastedTotals.cpc,
              2
            )}. Separately, ${lowVolumeZeroOrderTerms.length} other zero-order terms had too few clicks or spend to flag.`
          : `${lowVolumeZeroOrderTerms.length} zero-order terms remain below your investigation threshold and were intentionally left unflagged.`,
      whyItMatters:
        'Unchecked non-converting clicks consume daily campaign budgets that could otherwise fund higher-converting exact-match queries, raising overall ACoS.',
      nextInvestigationSteps:
        wastedTerms.length > 0
          ? 'Inspect the flagged candidates in Search Term Analysis to check whether queries reflect wrong material, budget-tier mismatch, or competitor brands before considering Negative Exact exclusion.'
          : 'Continue monitoring low-volume Auto and Broad discovery terms until they accumulate enough clicks to evaluate fairly.',
      limitations:
        `Amazon Sponsored Products uses a 7-day attribution window, so recent clicks may still convert. Flagging depends on your configured floors (${settings.minWastedClicks}+ clicks and ${formatINR(
          settings.minWastedSpend
        )}+ spend); low-volume zero-order terms are excluded to avoid premature negative matching.`,
      affectedTermIds: wastedTerms.map((t) => t.id),
      affectedTermsPreview: wastedTerms.slice(0, 3).map((t) => t.searchTerm),
    },
    {
      id: 'finding-growth-opportunity',
      category: 'growth_opportunity',
      title: 'Growth Opportunity Candidates',
      severity: 'Opportunity',
      summaryMetric:
        growthTerms.length > 0
          ? `${formatPercent(growthTotals.acos)} blended ACoS · ${formatNumber(
              growthTotals.orders
            )} orders`
          : 'No terms below target ACoS',
      supportingMetrics: [
        { label: 'Attributed Sales', value: formatINR(growthTotals.sales) },
        { label: 'Blended ACoS', value: formatPercent(growthTotals.acos) },
        { label: 'Blended ROAS', value: formatRoas(growthTotals.roas) },
        { label: 'Orders (Terms)', value: `${formatNumber(growthTotals.orders)} (${growthTerms.length})` },
      ],
      whatHappened:
        growthTerms.length > 0
          ? `${growthTerms.length} search terms generated ${formatNumber(
              growthTotals.orders
            )} orders and ${formatINR(growthTotals.sales)} in sales at ${formatPercent(
              growthTotals.acos
            )} blended ACoS—below your ${settings.targetAcos}% target.`
          : `No search terms with at least 2 attributed orders achieved an ACoS below your ${settings.targetAcos}% target during the ${periodText}.`,
      supportingEvidence:
        growthTerms.length > 0
          ? `Blended ROAS across these terms is ${formatRoas(growthTotals.roas)} with a ${formatPercent(
              growthTotals.cvr
            )} conversion rate on ${formatNumber(growthTotals.clicks)} clicks. ${
              discoveryGrowthTerms.length
            } of these terms currently run in Auto, Broad, or Phrase campaigns.`
          : `Review terms near your ${settings.targetAcos}% target in Search Term Analysis to identify emerging winners.`,
      whyItMatters:
        'Efficient search terms running inside shared Auto or Broad ad groups often compete for budget against weaker queries and can lose impression share.',
      nextInvestigationSteps:
        growthTerms.length > 0
          ? 'Review top-converting terms in Search Term Analysis. For terms with consistent order volume in Auto/Broad campaigns, consider testing exact-match isolation and check whether daily budgets are capping impressions before making modest bid adjustments.'
          : 'Check whether raising your Target ACoS or extending the reporting window to 30 days surfaces additional converting terms.',
      limitations:
        `${
          lowOrderGrowthTerms.length > 0
            ? `${lowOrderGrowthTerms.length} flagged term(s) have fewer than 5 orders in this window, so sample size is small. `
            : ''
        }Historical ACoS does not guarantee future margin if higher bids raise CPCs or push ads into less relevant placements; avoid aggressive bid increases without sustained order volume.`,
      affectedTermIds: growthTerms.map((t) => t.id),
      affectedTermsPreview: growthTerms.slice(0, 3).map((t) => t.searchTerm),
    },
    {
      id: 'finding-conversion-concern',
      category: 'conversion_concern',
      title: 'Conversion Watch',
      severity: 'Medium',
      summaryMetric:
        concernTerms.length > 0
          ? `${formatPercent(concernTotals.cvr)} CVR · ${formatPercent(concernTotals.acos)} ACoS`
          : 'No conversion alerts',
      supportingMetrics: [
        { label: 'Watched Spend', value: formatINR(concernTotals.spend) },
        { label: 'Clicks', value: formatNumber(concernTotals.clicks) },
        { label: 'Conversion Rate', value: formatPercent(concernTotals.cvr) },
        { label: 'Blended ACoS', value: formatPercent(concernTotals.acos) },
      ],
      whatHappened:
        concernTerms.length > 0
          ? `${concernTerms.length} high-click search terms attracted ${formatNumber(
              concernTotals.clicks
            )} clicks (${formatINR(concernTotals.spend)} spend) but converted at only ${formatPercent(
              concernTotals.cvr
            )}, resulting in ${formatPercent(concernTotals.acos)} ACoS.`
          : `No search terms with at least ${settings.minConcernClicks} clicks showed weak conversion (<4.5% CVR) or elevated ACoS in the ${periodText}.`,
      supportingEvidence:
        concernTerms.length > 0
          ? `These terms produced ${formatNumber(
              concernTotals.orders
            )} orders (${formatINR(concernTotals.sales)} sales) at an average CPC of ${formatINR(
              concernTotals.cpc,
              2
            )}, well above your ${settings.targetAcos}% ACoS target.`
          : `All high-click converting terms currently remain within acceptable conversion and ACoS thresholds.`,
      whyItMatters:
        'When shoppers click an ad but do not purchase, it usually signals a disconnect between search intent and your product detail page, price, or review rating—simply cutting bids may miss listing-level fixes.',
      nextInvestigationSteps:
        'Audit the linked ASIN listing relevance (title, bullets, main image), compare Amazon.in selling price and Prime/delivery speed against top organic results for these queries, and evaluate gradual bid moderation.',
      limitations:
        'Search Term Reports do not include competitor pricing, Buy Box percentage, out-of-stock intervals, or review counts. Weak conversion in shorter windows (7d) can also reflect normal purchase-consideration lag.',
      affectedTermIds: concernTerms.map((t) => t.id),
      affectedTermsPreview: concernTerms.slice(0, 3).map((t) => t.searchTerm),
    },
  ];
}

export interface SearchTermFilterOptions {
  query: string;
  campaign: string;
  segment: PerformanceSegment;
  sortKey: SortKey;
  sortDirection: SortDirection;
}

export function filterAndSortSearchTerms(
  terms: SearchTermRecord[],
  options: SearchTermFilterOptions,
  settings: WorkspaceSettings
): SearchTermRecord[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = terms.filter((term) => {
    if (options.campaign !== 'all' && term.campaign !== options.campaign) {
      return false;
    }

    if (options.segment !== 'all') {
      const classification = classifySearchTerm(term, settings);
      if (classification !== options.segment) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const matchTerm = term.searchTerm.toLowerCase().includes(normalizedQuery);
      const matchCampaign = term.campaign.toLowerCase().includes(normalizedQuery);
      const matchAdGroup = term.adGroup.toLowerCase().includes(normalizedQuery);
      if (!matchTerm && !matchCampaign && !matchAdGroup) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const dir = options.sortDirection === 'asc' ? 1 : -1;

    switch (options.sortKey) {
      case 'searchTerm':
        return a.searchTerm.localeCompare(b.searchTerm) * dir;
      case 'campaign':
        return a.campaign.localeCompare(b.campaign) * dir;
      case 'clicks':
        return (a.clicks - b.clicks) * dir;
      case 'spend':
        return (a.spend - b.spend) * dir;
      case 'sales':
        return (a.sales - b.sales) * dir;
      case 'orders':
        return (a.orders - b.orders) * dir;
      case 'acos': {
        const aVal = a.acos ?? Number.MAX_SAFE_INTEGER;
        const bVal = b.acos ?? Number.MAX_SAFE_INTEGER;
        return (aVal - bVal) * dir;
      }
      case 'roas': {
        const aVal = a.roas ?? -1;
        const bVal = b.roas ?? -1;
        return (aVal - bVal) * dir;
      }
    }
  });

  return sorted;
}

export function exportSearchTermsToCsv(terms: SearchTermRecord[]): string {
  const headers = [
    'Customer Search Term',
    'Campaign',
    'Ad Group',
    'Match Type',
    'Impressions',
    'Clicks',
    'CTR (%)',
    'Avg CPC (INR)',
    'Spend (INR)',
    'Sales (INR)',
    'Orders',
    'Conversion Rate (%)',
    'ACoS (%)',
    'ROAS',
  ];

  const rows = terms.map((t) => [
    `"${t.searchTerm.replace(/"/g, '""')}"`,
    `"${t.campaign.replace(/"/g, '""')}"`,
    `"${t.adGroup.replace(/"/g, '""')}"`,
    t.matchType,
    t.impressions,
    t.clicks,
    t.ctr !== null ? t.ctr.toFixed(2) : 'N/A',
    t.cpc !== null ? t.cpc.toFixed(2) : 'N/A',
    t.spend,
    t.sales,
    t.orders,
    t.cvr !== null ? t.cvr.toFixed(1) : 'N/A',
    t.acos !== null ? t.acos.toFixed(1) : 'N/A',
    t.roas !== null ? t.roas.toFixed(2) : 'N/A',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export async function inspectCsvFile(file: File): Promise<CsvUploadMetadata> {
  const MAX_BYTES = 15 * 1024 * 1024;
  const lowerName = file.name.toLowerCase();

  if (!lowerName.endsWith('.csv')) {
    throw new Error('Unsupported file type. Please upload a .csv Search Term Report exported from Amazon Ads.');
  }

  if (file.size === 0) {
    throw new Error('The selected CSV file is empty.');
  }

  if (file.size > MAX_BYTES) {
    throw new Error('File exceeds the 15 MB preview limit. Please upload a smaller search term report.');
  }

  const text = await file.text();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error('The CSV file must contain a header row and at least one data row.');
  }

  const detectedHeaders = lines[0]
    .split(',')
    .map((h) => h.replace(/^"|"$/g, '').trim())
    .filter(Boolean);

  if (detectedHeaders.length < 3) {
    throw new Error('Unable to detect valid comma-separated columns in the uploaded file.');
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    detectedHeaders,
    rowCountEstimate: Math.max(0, lines.length - 1),
    stagedAt: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
