import type { AdmissionPage, AdmissionResult } from "./types";
export function paginateCampus(
  first: AdmissionPage,
  fetchPage: (page: number) => Promise<AdmissionPage | null>,
  matches: (item: AdmissionResult) => boolean,
  page: number,
): Promise<AdmissionPage | null>;
