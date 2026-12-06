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
  cut50: number | null;
  cut70: number | null;
  referenceCut: number;
  referenceBasis: string;
  sourceType: string;
  sourceName: string;
  positionLabel: string;
  positionTone: "ahead" | "behind" | "near" | "neutral";
  gap?: number | null;
  absoluteGap?: number | null;
  recruitmentGroup?: string;
  recruitmentCount?: number | null;
  competitionRate?: number | null;
  fitTier?: "SAFE" | "FIT" | "REACH" | "UPWARD" | "INFO";
  fitLabel?: string;
  singleInquiry?: boolean;
  selectiveTrack?: boolean;
};

export type GradeComparisonChart = {
  universityId: number;
  universityName: string;
  averageCut: number;
  sampleCount: number;
  referenceBasis: string;
  positionLabel: string;
  positionTone: "ahead" | "behind" | "near" | "neutral";
};

export type GradeComparison = {
  grade: number;
  selectedYear: number | null;
  availableYears: number[];
  mode?: "susi" | "jeongsi";
  schoolType?: "university" | "college";
  group?: "all" | "가" | "나" | "다";
  unit?: string;
  track: "student" | "holistic" | "csat";
  special: "exclude" | "all";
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
  recruitmentGroup?: string;
  sourceType: string;
  sourceUrl: string;
  recruitmentCount: number | null;
  competitionRate: number | null;
  metrics: AdmissionMetric[];
};

export type PortfolioBatchItem = {
  result: AdmissionResult;
  region: string | null;
  universityType: string | null;
  logoPath: string | null;
  avgTuition: number | null;
  employmentRate: number | null;
  dormitoryRate: number | null;
  scholarshipPerStudent: number | null;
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
