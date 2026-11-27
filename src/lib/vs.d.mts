export type AdmissionReference = { year: number | null; cuts: Array<{label:string;unit:string;value50:number|null;value70:number|null}> };
export type VsSchool = {
  id: number;
  name: string;
  logo_path: string | null;
  region: string | null;
  school_kind?: string | null;
  category_badge?: string | null;
  admissionReference?: AdmissionReference | null;
};
export type VsMatch = {
  board: { slug: string; name: string };
  pair: [VsSchool, VsSchool];
  challenge: string;
  voteCount: number;
};
export declare function vsVoteRequest(pair: VsMatch, selectedId: number | null): {
  university_a: number;
  university_b: number;
  selected_university: number | null;
  skipped: boolean;
  challenge: string;
};
