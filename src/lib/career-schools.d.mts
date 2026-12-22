type Detail = { group: string | null; owner: string | null; type: string | null };
type Index = Map<string, Detail | null>;
export function careerIndex(rows: unknown[]): Index;
export function careerMatch(index: Index, school: {
  name: string; region: string | null; establishmentType: string | null; universityType: string | null;
}): Detail | null;
