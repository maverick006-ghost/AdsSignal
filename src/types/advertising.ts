export type NavSection = 'overview' | 'search-terms' | 'recommendations' | 'settings';

export type ReportPeriod = '7d' | '14d' | '30d';

export type MatchType = 'EXACT' | 'PHRASE' | 'BROAD' | 'AUTO';

export type PerformanceSegment = 'all' | 'wasted_spend' | 'growth_opportunity' | 'conversion_concern';

export type FindingCategory = 'wasted_spend' | 'growth_opportunity' | 'conversion_concern';

export type FindingSeverity = 'High' | 'Medium' | 'Opportunity';

export type SortKey =
  | 'searchTerm'
  | 'campaign'
  | 'clicks'
  | 'spend'
  | 'sales'
  | 'orders'
  | 'acos'
  | 'roas';

export type SortDirection = 'asc' | 'desc';

/**
 * Atomic single-source-of-truth daily record for one search term on one date.
 * All KPIs, daily charts, search term tables, and recommendations derive from these facts.
 */
export interface DailySearchTermFact {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "05 Dec"
  termId: string;
  searchTerm: string;
  campaign: string;
  adGroup: string;
  matchType: MatchType;
  impressions: number;
  clicks: number;
  spend: number; // INR
  sales: number; // INR
  orders: number;
}

export interface DailyPerformancePoint {
  date: string;
  label: string;
  impressions: number;
  clicks: number;
  spend: number; // INR
  sales: number; // INR
  orders: number;
  acos: number | null;
}

export interface SearchTermRecord {
  id: string;
  searchTerm: string;
  campaign: string;
  adGroup: string;
  matchType: MatchType;
  impressions: number;
  clicks: number;
  spend: number; // INR
  sales: number; // INR
  orders: number;
  acos: number | null; // Spend / Sales * 100
  roas: number | null; // Sales / Spend
  cpc: number | null; // Spend / Clicks
  ctr: number | null; // Clicks / Impressions * 100
  cvr: number | null; // Orders / Clicks * 100
}

export interface AggregateMetrics {
  impressions: number;
  clicks: number;
  spend: number;
  sales: number;
  orders: number;
  acos: number | null;
  roas: number | null;
  cpc: number | null;
  ctr: number | null;
  cvr: number | null;
}

export interface KpiSummary extends AggregateMetrics {
  spendDeltaPct: number | null;
  salesDeltaPct: number | null;
  acosDeltaPts: number | null;
  roasDeltaPct: number | null;
  hasPriorPeriod: boolean;
  dateRangeLabel: string;
}

export interface SupportingMetric {
  label: string;
  value: string;
}

export interface IntelligenceFinding {
  id: string;
  category: FindingCategory;
  title: string;
  severity: FindingSeverity;
  summaryMetric: string;
  supportingMetrics: SupportingMetric[];
  whatHappened: string;
  supportingEvidence: string;
  whyItMatters: string;
  nextInvestigationSteps: string;
  limitations: string;
  affectedTermIds: string[];
  affectedTermsPreview: string[];
}

export interface WorkspaceSettings {
  sellerName: string;
  storeName: string;
  marketplace: string;
  targetAcos: number; // e.g. 28
  minWastedClicks: number; // e.g. 12
  minWastedSpend: number; // e.g. 250 INR
  minConcernClicks: number; // e.g. 15
}

export interface CsvUploadMetadata {
  fileName: string;
  fileSizeBytes: number;
  detectedHeaders: string[];
  rowCountEstimate: number;
  stagedAt: string;
}
