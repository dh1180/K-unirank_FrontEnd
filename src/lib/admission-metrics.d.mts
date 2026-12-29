import type { AdmissionMetric, AdmissionResult } from './types';
export declare function publicMetricValid(metric: AdmissionMetric): boolean;
export declare function previousMetricComparison(metric: AdmissionMetric): { previous: string; delta: string } | null;
export declare function summaryMetrics(row: Pick<AdmissionResult,'phase'|'metrics'>): AdmissionMetric[];
export declare function heldScore(row: AdmissionResult): boolean;
export declare function confirmedShift(rawGroup?: string | null): string;
