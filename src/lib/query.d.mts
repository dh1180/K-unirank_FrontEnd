export declare function toQuery(
  params: Record<string, string | number | boolean | null | undefined>
): string;
export declare function positivePage(input: string | undefined): number;
export declare const ADMISSION_YEARS: readonly number[];
export declare function admissionYear(input?: string): number;
export declare function gradeIsValid(input: string | undefined): boolean;
