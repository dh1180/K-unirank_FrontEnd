import test from "node:test";
import assert from "node:assert/strict";
import { paginateCampus } from "../src/lib/campus-pagination.mjs";
import { classifyCampus } from "../src/lib/campus-filter.mjs";
const rows = (n) => Array.from({ length: n }, (_, i) => ({
  id: i + 1, recruitmentUnitName: i % 5 === 0 ? "상주캠퍼스 학과" : "전자공학부",
}));
const response = (items, page) => ({
  page, size: 20, totalCount: items.length, items: items.slice(page * 20, (page + 1) * 20),
});
const check = (campus) => (row) => classifyCampus("경북대학교", row.recruitmentUnitName) === campus;
test("includes a campus match beyond the previous 220-row cap", async () => {
  const input = rows(221);
  const result = await paginateCampus(response(input, 0), async (p) => response(input, p), (r) => r.id > 220, 0);
  assert.deepEqual(result.items.map((r) => r.id), [221]);
  assert.equal(result.totalCount, 1);
});
test("complementary campus totals cover every row and later pages keep endpoint ordering", async () => {
  const input = rows(406);
  const daegu = await paginateCampus(response(input, 0), async (p) => response(input, p), check("daegu"), 2);
  const sangju = await paginateCampus(response(input, 0), async (p) => response(input, p), check("sangju"), 0);
  assert.equal(daegu.totalCount + sangju.totalCount, 406);
  assert.deepEqual(daegu.items, input.filter(check("daegu")).slice(40, 60));
  assert.equal(daegu.hasNext, true);
});
test("refuses to advertise a partial page as a complete result", async () => {
  const input = rows(406);
  assert.equal(await paginateCampus(response(input, 0), async (p) => p === 8 ? null : response(input, p), check("daegu"), 0), null);
  assert.equal(await paginateCampus(response(input, 0), async (p) => p === 8 ? { ...response(input, p - 1), page: p } : response(input, p), check("daegu"), 0), null);
});
