export function parseSchoolIds(raw: string) {
  return [...new Set(raw.split(",").filter(s => /^[1-9]\d*$/.test(s)).map(Number).filter(Number.isSafeInteger))].slice(0, 3);
}
