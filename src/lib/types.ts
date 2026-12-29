export type University = {
  id: number;
  name: string;
  shortName: string | null;
  region: string | null;
  logoPath: string | null;
};

export type UniversityDetail = University & {
  address: string | null;
  homepageUrl: string | null;
  universityType: string | null;
  establishmentType: string | null;
  units: Array<{ id: number; name: string; collegeName: string }>;
  campuses?: Array<{
    key: string;
    universityId: number;
    universityName: string;
    label: string;
    address: string;
    region: string | null;
    sourceUrl: string | null;
  }>;
};

export type UniversityPage = {
  items: University[];
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

export type UniversityOverview = {
  indicators: Array<{
    slug: string;
    label: string;
    kind: string;
    year: number;
    value: number;
    sourceUrl: string | null;
  }>;
  admissions: {
    year: number | null;
    resultCount: number;
    susiCount: number;
    jeongsiCount: number;
    ranges: Array<{
      phase: string;
      category: string;
      code: string;
      unit: string;
      min: number;
      max: number;
      sampleCount: number;
    }>;
  };
};

export type GradeComparisonRow = {
  resultId: number;
  universityId: number;
  universityName: string;
  recruitmentUnitId: number;
  recruitmentUnitName: string;
  selectionCategory: string;
  selectionName: string;
  recruitmentCount?: number | null;
  competitionRate?: number | null;
  cut50: number | null;
  cut70: number | null;
  referenceCut: number;
  referenceBasis: string;
  sourceType: string;
  sourceName: string;
  positionLabel: string;
  positionTone: "ahead" | "behind" | "near";
};

export type GradeComparisonChart = {
  universityId: number;
  universityName: string;
  averageCut: number;
  sampleCount: number;
  referenceBasis: string;
  positionLabel: string;
  positionTone: "ahead" | "behind" | "near";
};

export type GradeComparison = {
  grade: number;
  selectedYear: number | null;
  availableYears: number[];
  track: "student" | "holistic";
  special: "exclude" | "balanced" | "balanceOnly" | "all";
  scope: "near" | "all";
  chartMin: number;
  totalCount: number;
  chartUniversityCount: number;
  page: number;
  size: number;
  hasNext: boolean;
  items: GradeComparisonRow[];
  charts: GradeComparisonChart[];
};

export type AdmissionMetric = {
  code: string;
  unit: string;
  value: number;
  previousValue?: number | null;
};

export type AdmissionResult = {
  id: number;
  admissionYear: number;
  universityId: number;
  universityName: string;
  recruitmentUnitId: number;
  recruitmentUnitName: string;
  phase: string;
  selectionCategory: string;
  selectionName: string;
  recruitmentGroup?: string | null;
  sourceType: string;
  sourceUrl: string;
  officialSupplement?: boolean;
  applicantCount?: number | null;
  reserveRank?: number | null;
  finalRank?: number | null;
  recruitmentCount: number | null;
  competitionRate: number | null;
  csatCompetitionRate?: number | null;
  schoolCompetitionRate?: number | null;
  supplementalSourceUrl?: string | null;
  sharedQuota?: boolean | null;
  metrics: AdmissionMetric[];
};

export type AdmissionPage = {
  selectedYear: number | null;
  items: AdmissionResult[];
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

export type RankingEntry = {
  rank: number;
  university_id: number;
  name: string;
  rating: number;
  match_count: number;
  win_count: number;
  loss_count: number;
  school_kind?: string;
  category_badge?: string;
};

export type RankingResult = {
  board: { slug: string; name: string };
  ranking: RankingEntry[];
};
