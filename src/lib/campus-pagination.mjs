/**
 * Build an exact campus page from the university endpoint's sorted pages.
 * If pages are missing or inconsistent, return null rather than a partial count.
 */
export async function paginateCampus(first, fetchPage, matches, page) {
  const { size, totalCount } = first;
  if (!Number.isSafeInteger(size) || size < 1 ||
      !Number.isSafeInteger(totalCount) || totalCount < 0) return null;

  const pageCount = Math.max(1, Math.ceil(totalCount / size));
  const seen = new Set();
  const items = [];
  let total = 0;
  const start = page * size;
  const consume = (response, index) => {
    if (!response || response.page !== index || response.size !== size ||
        response.totalCount !== totalCount ||
        response.items.length !== Math.min(size, totalCount - index * size)) return false;
    for (const item of response.items) {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      if (!matches(item)) continue;
      if (total >= start && total < start + size) items.push(item);
      total++;
    }
    return true;
  };

  if (!consume(first, 0)) return null;
  try {
    // Fetch in bounded batches and consume in endpoint order, not arrival order.
    const batchSize = 4;
    for (let base = 1; base < pageCount; base += batchSize) {
      const responses = await Promise.all(
        Array.from({ length: Math.min(batchSize, pageCount - base) },
          (_, offset) => fetchPage(base + offset)),
      );
      if (responses.some((response, offset) => !consume(response, base + offset))) return null;
    }
  } catch {
    return null;
  }
  return {
    ...first, items, page, size, totalCount: total,
    totalPages: Math.max(1, Math.ceil(total / size)),
    hasNext: start + size < total,
  };
}
