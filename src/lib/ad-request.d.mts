export function requestDisplayAd(
  ad: HTMLElement | null,
  queue: Record<string, unknown>[],
): boolean;
export function watchDisplayAd(
  ad: HTMLElement,
  queue: Record<string, unknown>[],
): () => void;
