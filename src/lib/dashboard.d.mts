export function filterFavorites<T extends {name: string}>(items: T[], query: string, sort: string): T[];
export function comparisonHref(ids: number[]): string | null;
export function requestState(code: number): "success" | "input" | "error";
export function requestPage<T extends {status_code: number; elapsed_ms: number}>(
  rows: T[], status: string, order: string, page: number,
): {total: number; page: number; hasNext: boolean; items: T[]};
