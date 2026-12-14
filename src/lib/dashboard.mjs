const normalize = (value) => String(value ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, "");

export function filterFavorites(items, query, sort) {
  const key = normalize(query);
  const matches = items.filter(item =>
    [item.name, item.region, item.universityName, item.collegeName].map(normalize).join("").includes(key)
    || normalize((item.universityName ?? "") + " " + item.name).includes(key)
  );
  if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  return matches;
}

export function comparisonHref(ids) {
  const distinct = [...new Set(ids)];
  if (distinct.length < 2 || distinct.length > 3) return null;
  const query = new URLSearchParams();
  for (const id of distinct) query.append("university", String(id));
  return "/mypage/compare/?" + query + "#favorite-comparison";
}

export function requestState(code) {
  if (code >= 200 && code < 300) return "success";
  return code === 422 ? "input" : "error";
}

// Filter before rendering so only the visible rows are sent to the browser.
export function requestPage(rows, status, order, page) {
  const matches = rows.filter(row => status === "all" || requestState(row.status_code) === status);
  if (order === "slow") matches.sort((a, b) => b.elapsed_ms - a.elapsed_ms);
  const size = 20;
  const last = Math.max(0, Math.ceil(matches.length / size) - 1);
  const current = Math.max(0, Math.min(page, last));
  return {
    total: matches.length, page: current, hasNext: current < last,
    items: matches.slice(current * size, (current + 1) * size),
  };
}
