export type CampusOption = { id: string; label: string };
export function getCampusOptions(universityName: string): CampusOption[];
export function classifyCampus(universityName: string, unitName: string): string | null;
