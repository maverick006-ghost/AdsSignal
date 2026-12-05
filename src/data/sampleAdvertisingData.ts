import { DailySearchTermFact, MatchType, WorkspaceSettings } from '../types/advertising';

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  sellerName: 'Aarav Mehta',
  storeName: 'Kora Living India',
  marketplace: 'Amazon.in',
  targetAcos: 28,
  minWastedClicks: 12,
  minWastedSpend: 250,
  minConcernClicks: 15,
};

export const SAMPLE_DATASET_LAST_UPDATED = '05 Dec 2026, 09:30 IST';

interface TermProfile {
  id: string;
  searchTerm: string;
  campaign: string;
  adGroup: string;
  matchType: MatchType;
  baseImpressionsPerDay: number;
  baseClicksPerDay: number;
  avgCpc: number;
  avgOrderValue: number;
  baseOrdersPerDay: number;
  /** Controls sparse/low-volume appearance so low-volume zero-order terms stay realistic */
  activeEveryNDays?: number;
  /** Trend multiplier applied smoothly from older 30d window to recent 30d window */
  recentMomentum: number;
}

const TERM_PROFILES: TermProfile[] = [
  // Efficient Growth Candidates
  {
    id: 'st-01',
    searchTerm: 'wooden desk organizer for office',
    campaign: 'SP · Desk Organizer · Exact',
    adGroup: 'Desk Organizer Core',
    matchType: 'EXACT',
    baseImpressionsPerDay: 490,
    baseClicksPerDay: 8.2,
    avgCpc: 13.0,
    avgOrderValue: 825,
    baseOrdersPerDay: 0.9,
    recentMomentum: 1.12,
  },
  {
    id: 'st-02',
    searchTerm: 'insulated steel water bottle 1 litre',
    campaign: 'SP · Insulated Bottle 1L · Exact',
    adGroup: 'Bottle 1000ml Exact',
    matchType: 'EXACT',
    baseImpressionsPerDay: 640,
    baseClicksPerDay: 10.4,
    avgCpc: 13.8,
    avgOrderValue: 790,
    baseOrdersPerDay: 1.15,
    recentMomentum: 1.15,
  },
  {
    id: 'st-03',
    searchTerm: 'bamboo serving tray for bed',
    campaign: 'SP · Bamboo Tray · Phrase',
    adGroup: 'Serving Trays',
    matchType: 'PHRASE',
    baseImpressionsPerDay: 330,
    baseClicksPerDay: 5.6,
    avgCpc: 12.8,
    avgOrderValue: 870,
    baseOrdersPerDay: 0.6,
    recentMomentum: 1.08,
  },
  {
    id: 'st-04',
    searchTerm: 'under desk cable management tray',
    campaign: 'SP · Cable Kit · Exact',
    adGroup: 'Cable Tray Core',
    matchType: 'EXACT',
    baseImpressionsPerDay: 375,
    baseClicksPerDay: 6.5,
    avgCpc: 13.5,
    avgOrderValue: 890,
    baseOrdersPerDay: 0.65,
    recentMomentum: 1.1,
  },
  {
    id: 'st-05',
    searchTerm: 'office table pen stand wooden',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 260,
    baseClicksPerDay: 4.5,
    avgCpc: 12.0,
    avgOrderValue: 845,
    baseOrdersPerDay: 0.45,
    recentMomentum: 1.14,
  },
  {
    id: 'st-06',
    searchTerm: 'hot and cold thermos flask 1000ml',
    campaign: 'SP · Insulated Bottle 1L · Broad',
    adGroup: 'Bottle Broad Discovery',
    matchType: 'BROAD',
    baseImpressionsPerDay: 350,
    baseClicksPerDay: 5.9,
    avgCpc: 14.2,
    avgOrderValue: 790,
    baseOrdersPerDay: 0.68,
    recentMomentum: 1.09,
  },

  // Healthy Baseline Terms (near target ACoS)
  {
    id: 'st-07',
    searchTerm: 'desk organizer with drawer',
    campaign: 'SP · Desk Organizer · Exact',
    adGroup: 'Desk Organizer Core',
    matchType: 'EXACT',
    baseImpressionsPerDay: 410,
    baseClicksPerDay: 6.2,
    avgCpc: 15.8,
    avgOrderValue: 825,
    baseOrdersPerDay: 0.5,
    recentMomentum: 1.02,
  },
  {
    id: 'st-08',
    searchTerm: 'gym water bottle stainless steel',
    campaign: 'SP · Insulated Bottle 1L · Broad',
    adGroup: 'Bottle Broad Discovery',
    matchType: 'BROAD',
    baseImpressionsPerDay: 525,
    baseClicksPerDay: 7.4,
    avgCpc: 16.4,
    avgOrderValue: 790,
    baseOrdersPerDay: 0.6,
    recentMomentum: 1.03,
  },
  {
    id: 'st-09',
    searchTerm: 'wire organizer box for desk',
    campaign: 'SP · Cable Kit · Auto',
    adGroup: 'Cable Auto',
    matchType: 'AUTO',
    baseImpressionsPerDay: 280,
    baseClicksPerDay: 4.7,
    avgCpc: 15.5,
    avgOrderValue: 890,
    baseOrdersPerDay: 0.34,
    recentMomentum: 1.0,
  },
  {
    id: 'st-10',
    searchTerm: 'wooden breakfast tray with handles',
    campaign: 'SP · Bamboo Tray · Phrase',
    adGroup: 'Serving Trays',
    matchType: 'PHRASE',
    baseImpressionsPerDay: 245,
    baseClicksPerDay: 4.0,
    avgCpc: 16.0,
    avgOrderValue: 870,
    baseOrdersPerDay: 0.3,
    recentMomentum: 1.01,
  },

  // Conversion Watch Candidates (high clicks, weak conversion / high ACoS)
  {
    id: 'st-11',
    searchTerm: 'study table accessories for students',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 540,
    baseClicksPerDay: 5.5,
    avgCpc: 17.0,
    avgOrderValue: 825,
    baseOrdersPerDay: 0.14,
    recentMomentum: 0.96,
  },
  {
    id: 'st-12',
    searchTerm: 'water bottle 1 litre steel',
    campaign: 'SP · Insulated Bottle 1L · Broad',
    adGroup: 'Bottle Broad Discovery',
    matchType: 'BROAD',
    baseImpressionsPerDay: 710,
    baseClicksPerDay: 7.3,
    avgCpc: 17.2,
    avgOrderValue: 790,
    baseOrdersPerDay: 0.2,
    recentMomentum: 0.98,
  },
  {
    id: 'st-13',
    searchTerm: 'computer wire holder clip',
    campaign: 'SP · Cable Kit · Auto',
    adGroup: 'Cable Auto',
    matchType: 'AUTO',
    baseImpressionsPerDay: 320,
    baseClicksPerDay: 3.7,
    avgCpc: 16.0,
    avgOrderValue: 890,
    baseOrdersPerDay: 0.08,
    recentMomentum: 0.94,
  },
  {
    id: 'st-14',
    searchTerm: 'gift items for office colleagues',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 445,
    baseClicksPerDay: 4.3,
    avgCpc: 18.1,
    avgOrderValue: 825,
    baseOrdersPerDay: 0.11,
    recentMomentum: 0.95,
  },
  {
    id: 'st-15',
    searchTerm: 'kitchen serving tray set of 3',
    campaign: 'SP · Bamboo Tray · Phrase',
    adGroup: 'Serving Trays',
    matchType: 'PHRASE',
    baseImpressionsPerDay: 295,
    baseClicksPerDay: 3.2,
    avgCpc: 17.2,
    avgOrderValue: 870,
    baseOrdersPerDay: 0.08,
    recentMomentum: 0.97,
  },

  // Wasted Spend Investigation Candidates (meaningful clicks & spend, 0 orders)
  {
    id: 'st-16',
    searchTerm: 'plastic desk organizer under 200',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 280,
    baseClicksPerDay: 2.3,
    avgCpc: 20.8,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    recentMomentum: 0.92,
  },
  {
    id: 'st-17',
    searchTerm: 'copper water bottle 1 litre pure',
    campaign: 'SP · Insulated Bottle 1L · Broad',
    adGroup: 'Bottle Broad Discovery',
    matchType: 'BROAD',
    baseImpressionsPerDay: 375,
    baseClicksPerDay: 2.8,
    avgCpc: 22.1,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    recentMomentum: 0.9,
  },
  {
    id: 'st-18',
    searchTerm: 'laptop stand adjustable aluminium',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 265,
    baseClicksPerDay: 2.1,
    avgCpc: 22.5,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    recentMomentum: 0.93,
  },
  {
    id: 'st-19',
    searchTerm: 'milton thermosteel bottle 1000ml',
    campaign: 'SP · Insulated Bottle 1L · Broad',
    adGroup: 'Bottle Broad Discovery',
    matchType: 'BROAD',
    baseImpressionsPerDay: 320,
    baseClicksPerDay: 2.4,
    avgCpc: 22.8,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    recentMomentum: 0.91,
  },
  {
    id: 'st-20',
    searchTerm: 'tv wall cable cover concealment',
    campaign: 'SP · Cable Kit · Auto',
    adGroup: 'Cable Auto',
    matchType: 'AUTO',
    baseImpressionsPerDay: 210,
    baseClicksPerDay: 1.9,
    avgCpc: 19.8,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    recentMomentum: 0.94,
  },

  // Low-volume zero-order exploratory terms (intentionally below thresholds—should NOT be blindly labeled wasted)
  {
    id: 'st-21',
    searchTerm: 'plastic tea tray small size',
    campaign: 'SP · Bamboo Tray · Phrase',
    adGroup: 'Serving Trays',
    matchType: 'PHRASE',
    baseImpressionsPerDay: 110,
    baseClicksPerDay: 1.0,
    avgCpc: 17.5,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    activeEveryNDays: 3,
    recentMomentum: 0.98,
  },
  {
    id: 'st-22',
    searchTerm: 'usb extension board 5 meter',
    campaign: 'SP · Cable Kit · Auto',
    adGroup: 'Cable Auto',
    matchType: 'AUTO',
    baseImpressionsPerDay: 95,
    baseClicksPerDay: 1.0,
    avgCpc: 18.0,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    activeEveryNDays: 4,
    recentMomentum: 0.98,
  },
  {
    id: 'st-23',
    searchTerm: 'minimalist desk accessories gift box',
    campaign: 'SP · Desk Organizer · Auto',
    adGroup: 'Auto Discovery',
    matchType: 'AUTO',
    baseImpressionsPerDay: 85,
    baseClicksPerDay: 1.0,
    avgCpc: 19.0,
    avgOrderValue: 0,
    baseOrdersPerDay: 0,
    activeEveryNDays: 5,
    recentMomentum: 1.0,
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDateMeta(offsetFromEnd: number): { date: string; label: string; dayOfWeek: number } {
  // End date is 2026-12-05 (UTC safe calculation)
  const endMs = Date.UTC(2026, 11, 5);
  const current = new Date(endMs - offsetFromEnd * 24 * 60 * 60 * 1000);
  const year = current.getUTCFullYear();
  const monthIdx = current.getUTCMonth();
  const day = current.getUTCDate();

  const date = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const label = `${String(day).padStart(2, '0')} ${MONTHS[monthIdx]}`;
  return { date, label, dayOfWeek: current.getUTCDay() };
}

/**
 * Generates 60 consecutive days (2026-10-07 to 2026-12-05) of deterministic,
 * internally consistent daily search-term facts. Every dashboard total reconciles
 * directly to this single source of truth.
 */
function generateAllDailySearchTermFacts(): DailySearchTermFact[] {
  const TOTAL_DAYS = 60;
  const facts: DailySearchTermFact[] = [];

  for (let dayIndex = 0; dayIndex < TOTAL_DAYS; dayIndex++) {
    const offsetFromEnd = TOTAL_DAYS - 1 - dayIndex;
    const { date, label, dayOfWeek } = formatDateMeta(offsetFromEnd);
    const isRecentWindow = dayIndex >= 30;
    const weekendMultiplier = dayOfWeek === 0 || dayOfWeek === 6 ? 1.14 : 0.96;
    const dayWave = 0.92 + ((dayIndex * 7) % 5) * 0.04; // deterministic 0.92..1.08

    TERM_PROFILES.forEach((profile, profileIdx) => {
      if (profile.activeEveryNDays && (dayIndex + profileIdx) % profile.activeEveryNDays !== 0) {
        return;
      }

      const momentum = isRecentWindow ? profile.recentMomentum : 1.0;
      const factor = weekendMultiplier * dayWave * momentum;

      const impressions = Math.max(20, Math.round(profile.baseImpressionsPerDay * factor));
      const clicks = profile.activeEveryNDays
        ? 1
        : Math.max(1, Math.round(profile.baseClicksPerDay * factor));

      // Deterministic integer spend in INR
      const cpcJitter = 0.95 + (((dayIndex + profileIdx) % 3) * 0.05);
      const spend = Math.max(10, Math.round(clicks * profile.avgCpc * cpcJitter));

      // Deterministic order accumulation so low-rate terms still produce accurate orders over 7/14/30d
      let orders = 0;
      if (profile.baseOrdersPerDay > 0) {
        const prevAcc = Math.floor((dayIndex * profile.baseOrdersPerDay * momentum) + (profileIdx * 0.17));
        const currAcc = Math.floor(((dayIndex + 1) * profile.baseOrdersPerDay * momentum) + (profileIdx * 0.17));
        orders = Math.max(0, currAcc - prevAcc);
      }

      const sales = orders * profile.avgOrderValue;

      facts.push({
        date,
        label,
        termId: profile.id,
        searchTerm: profile.searchTerm,
        campaign: profile.campaign,
        adGroup: profile.adGroup,
        matchType: profile.matchType,
        impressions,
        clicks,
        spend,
        sales,
        orders,
      });
    });
  }

  return facts;
}

export const ALL_DAILY_SEARCH_TERM_FACTS: DailySearchTermFact[] = generateAllDailySearchTermFacts();

export const SAMPLE_CSV_TEMPLATE = [
  'Date,Campaign Name,Ad Group Name,Customer Search Term,Match Type,Impressions,Clicks,Spend,7 Day Total Sales,7 Day Total Orders (#)',
  '2026-12-01,SP · Desk Organizer · Exact,Desk Organizer Core,wooden desk organizer for office,EXACT,520,9,117.00,825.00,1',
  '2026-12-01,SP · Insulated Bottle 1L · Broad,Bottle Broad Discovery,copper water bottle 1 litre pure,BROAD,390,3,66.00,0.00,0',
  '2026-12-02,SP · Bamboo Tray · Phrase,Serving Trays,bamboo serving tray for bed,PHRASE,340,6,78.00,870.00,1',
].join('\n');
