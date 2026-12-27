export type CohortMode = 'solo' | 'cohort' | 'hybrid';
export type CaseMode = 'conservative' | 'base' | 'breakout';
export type ScaleTier = '10k' | '50k' | '150k';

export interface RetentionSeries {
  id: CohortMode;
  label: string;
  summary: string;
  day90: number;
  streakAvg: string;
  points: { day: number; biras: number; industry: number }[];
}

export const RETENTION_SERIES: Record<CohortMode, RetentionSeries> = {
  solo: {
    id: 'solo',
    label: 'Solo Plan',
    summary: 'Adaptive daily workouts with 14-minute minimum habit floors.',
    day90: 41,
    streakAvg: '18 days',
    points: [
      { day: 1, biras: 100, industry: 100 },
      { day: 7, biras: 84, industry: 62 },
      { day: 14, biras: 72, industry: 46 },
      { day: 30, biras: 59, industry: 32 },
      { day: 60, biras: 48, industry: 23 },
      { day: 90, biras: 41, industry: 18 },
    ],
  },
  cohort: {
    id: 'cohort',
    label: 'Cohort',
    summary: 'Small 12-person accountability groups on shared 4-week milestones.',
    day90: 64,
    streakAvg: '34 days',
    points: [
      { day: 1, biras: 100, industry: 100 },
      { day: 7, biras: 91, industry: 62 },
      { day: 14, biras: 84, industry: 46 },
      { day: 30, biras: 76, industry: 32 },
      { day: 60, biras: 69, industry: 23 },
      { day: 90, biras: 64, industry: 18 },
    ],
  },
  hybrid: {
    id: 'hybrid',
    label: 'Hybrid',
    summary: 'Cohort momentum paired with weekly form and mindset check-ins.',
    day90: 71,
    streakAvg: '46 days',
    points: [
      { day: 1, biras: 100, industry: 100 },
      { day: 7, biras: 93, industry: 62 },
      { day: 14, biras: 88, industry: 46 },
      { day: 30, biras: 82, industry: 32 },
      { day: 60, biras: 76, industry: 23 },
      { day: 90, biras: 71, industry: 18 },
    ],
  },
};

export interface CaseMetrics {
  label: string;
  arpu: number;
  monthlyChurnPct: number;
  grossMarginPct: number;
  cac: number;
  cohortAttachPct: number;
}

export const CASE_MODELS: Record<CaseMode, CaseMetrics> = {
  conservative: {
    label: 'Conservative',
    arpu: 18,
    monthlyChurnPct: 7.4,
    grossMarginPct: 72,
    cac: 42,
    cohortAttachPct: 18,
  },
  base: {
    label: 'Base Case',
    arpu: 24,
    monthlyChurnPct: 4.8,
    grossMarginPct: 78,
    cac: 36,
    cohortAttachPct: 32,
  },
  breakout: {
    label: 'Breakout',
    arpu: 31,
    monthlyChurnPct: 3.4,
    grossMarginPct: 82,
    cac: 31,
    cohortAttachPct: 46,
  },
};

export const SCALE_TIERS: { id: ScaleTier; label: string; members: number }[] = [
  { id: '10k', label: '10k Members', members: 10000 },
  { id: '50k', label: '50k Members', members: 50000 },
  { id: '150k', label: '150k Members', members: 150000 },
];

export const ROUND_ALLOCATION = [
  {
    label: 'Product & Habit Engine',
    pct: 40,
    amount: '$480k',
    detail: 'Mobile apps, adaptive progression logic, and reflection workflows',
  },
  {
    label: 'Community & Acquisition',
    pct: 30,
    amount: '$360k',
    detail: 'Creator partnerships, run clubs, and cohort launch loops',
  },
  {
    label: 'Editorial & Coaching Studio',
    pct: 20,
    amount: '$240k',
    detail: 'Original training films, audio sessions, and program architecture',
  },
  {
    label: 'Operations & Reserve',
    pct: 10,
    amount: '$120k',
    detail: 'Legal, compliance, infrastructure, and 3-month buffer',
  },
];

export const REVENUE_STREAMS = [
  {
    index: '01.',
    name: 'Core Membership',
    price: '$19 / month',
    note: 'Daily adaptive workouts, habit tracking, and mindset prompts.',
  },
  {
    index: '02.',
    name: 'Cohort Challenges',
    price: '$89 / 6-week cycle',
    note: 'High-retention group programs led by verified Biras coaches.',
  },
  {
    index: '03.',
    name: 'Essentials & Gear',
    price: '38% target margin',
    note: 'Minimalist training kits unlocked by hitting 90-day milestones.',
  },
];

export function computeScenario(caseMode: CaseMode, scaleTier: ScaleTier) {
  const model = CASE_MODELS[caseMode];
  const members =
    SCALE_TIERS.find((tier) => tier.id === scaleTier)?.members ?? 50000;
  const arr = members * model.arpu * 12;
  const grossProfit = arr * (model.grossMarginPct / 100);
  const avgLifespanMonths = 100 / model.monthlyChurnPct;
  const ltv = model.arpu * (model.grossMarginPct / 100) * avgLifespanMonths;
  const ltvToCac = ltv / model.cac;
  const paybackMonths = model.cac / (model.arpu * (model.grossMarginPct / 100));

  return {
    model,
    members,
    arr,
    grossProfit,
    ltv,
    ltvToCac,
    paybackMonths,
  };
}

export function formatCurrencyCompact(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${Math.round(value)}`;
}

export interface CareerEntry {
  period: string;
  role: string;
  company: string;
}

export interface LeaderProfile {
  id: string;
  name: string;
  title: string;
  focus: string;
  bio: string;
  highlight: string;
  experience: CareerEntry[];
}

export const FOUNDER_PROFILE: LeaderProfile = {
  id: 'biras',
  name: 'Biras Gautam',
  title: 'Founder & Chief Executive Officer',
  focus: 'Habit Systems · Consumer Fitness · Product Strategy',
  bio: 'Built Fit by Biras after seven years coaching endurance athletes and leading consumer retention products. Combines behavioral psychology with practical strength programming to close the week-three drop-off gap across digital fitness.',
  highlight:
    'Scaled two subscription wellness pilots from zero to 14,000 paying members with sub-5% monthly churn.',
  experience: [
    {
      period: '2021–2025',
      role: 'VP of Retention Product',
      company: 'Kinetics Health (Series B)',
    },
    {
      period: '2018–2021',
      role: 'Head of Athlete Coaching',
      company: 'Northstar Performance Lab',
    },
    {
      period: '2016–2018',
      role: 'Senior Product Manager',
      company: 'StrideOS Connected Fitness',
    },
  ],
};

export const EXECUTIVE_TEAM: LeaderProfile[] = [
  {
    id: 'elena',
    name: 'Elena Morales',
    title: 'Head of Training & Performance',
    focus: 'Strength Programming · Curriculum',
    bio: 'Former Division I strength coach and digital curriculum lead who architected progressive home-and-gym blocks used by over 90,000 active members.',
    highlight: 'CSCS · 11 years athletic coaching',
    experience: [
      { period: '2020–2025', role: 'Director of Programming', company: 'Ironpath Studios' },
      { period: '2016–2020', role: 'Lead Strength Coach', company: 'PacWest Athletics' },
    ],
  },
  {
    id: 'devon',
    name: 'Devon Takahashi',
    title: 'Chief Product Officer',
    focus: 'Mobile Systems · Behavioral UX',
    bio: 'Consumer app veteran focused on streak architecture, low-friction logging, and wearable telemetry across high-frequency daily habit products.',
    highlight: '3 zero-to-one mobile launches',
    experience: [
      { period: '2019–2025', role: 'Head of Mobile Product', company: 'PulseTrack Labs (Acquired)' },
      { period: '2015–2019', role: 'Staff Product Designer', company: 'Tempo Interactive' },
    ],
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    title: 'Head of Growth & Community',
    focus: 'Cohorts · Creator Partnerships',
    bio: 'Scaled community-led acquisition loops and ambassador cohorts across consumer health brands, turning local run clubs into high-LTV digital pipelines.',
    highlight: '4.2× blended referral lift',
    experience: [
      { period: '2021–2025', role: 'VP of Community Growth', company: 'Form & Fuel Co.' },
      { period: '2017–2021', role: 'Growth Lead, Consumer', company: 'Daybreak Wellness' },
    ],
  },
];

export interface PressMention {
  id: string;
  outlet: string;
  wordmarkStyle: 'condensed' | 'mono' | 'serif' | 'bold' | 'editorial';
  format: string;
  date: string;
  headline: string;
  quote: string;
}

export const PRESS_MENTIONS: PressMention[] = [
  {
    id: 'runners-dispatch',
    outlet: "RUNNER'S DISPATCH",
    wordmarkStyle: 'condensed',
    format: 'Feature Profile',
    date: 'October 2026',
    headline: 'Why the 14-Minute Minimum Beats the 60-Minute Ideal',
    quote:
      'Fit by Biras strips away fitness-app clutter and focuses on the single metric most platforms ignore: whether members are still showing up in week twelve.',
  },
  {
    id: 'founder-conditioning',
    outlet: 'Founder Conditioning',
    wordmarkStyle: 'serif',
    format: 'Podcast · Ep. 48',
    date: 'November 2026',
    headline: 'Turning Habit Loops into Subscription Retention',
    quote:
      'A crisp teardown of how small six-week cohorts cut voluntary churn while keeping organic acquisition costs disciplined.',
  },
  {
    id: 'consumer-pulse',
    outlet: 'CONSUMER PULSE',
    wordmarkStyle: 'mono',
    format: 'Seed Watchlist',
    date: 'December 2026',
    headline: 'Ten Quietly Growing Wellness Platforms to Watch',
    quote:
      'Where legacy workout libraries chase endless video production, Biras bets on behavioral accountability and clean strength progression.',
  },
  {
    id: 'iron-and-habit',
    outlet: 'Iron & Habit',
    wordmarkStyle: 'bold',
    format: 'Podcast · Ep. 112',
    date: 'September 2026',
    headline: 'Designing Programs People Actually Finish',
    quote:
      'Rarely do you hear a consumer tech founder talk like a floor coach first and a growth strategist second.',
  },
  {
    id: 'stride-journal',
    outlet: 'Stride Journal',
    wordmarkStyle: 'editorial',
    format: 'Training Essay',
    date: 'August 2026',
    headline: 'The Quiet Rise of Cohort-Based Strength Clubs',
    quote:
      'Shared milestones give everyday athletes the same quiet accountability that keeps club runners on the track in winter.',
  },
  {
    id: 'human-output',
    outlet: 'HUMAN OUTPUT',
    wordmarkStyle: 'condensed',
    format: 'Quarterly Interview',
    date: 'November 2026',
    headline: 'Self-Improvement Without the Noise',
    quote:
      'Clean typography, zero gimmicks, and post-session check-ins built for people juggling real careers and real training goals.',
  },
];


