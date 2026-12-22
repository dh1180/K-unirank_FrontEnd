import { regionLabel } from "./regions.mjs";

// Only match an exact campus name and region. Never match a campus to
// its parent by dropping words from the school's name.
function key(name, region) {
  if (!name?.trim() || !region?.trim()) return "";
  return name.replace(/\s/g, "") + "|" + regionLabel(region.trim());
}
export function careerIndex(rows) {
  const index = new Map();
  for (const row of rows) {
    if (typeof row.schoolName !== "string" || typeof row.region !== "string") continue;
    const id = key(row.schoolName, row.region);
    if (!id) continue;
    const distinctCampus = row.campusName && !/^(본교|본캠퍼스|제1캠퍼스)$/.test(row.campusName.trim())
      && !row.schoolName.includes(row.campusName.trim());
    if (index.has(id) || distinctCampus) {
      index.set(id, null);
      continue;
    }
    const group = ["대학(4년제)", "전문대학"].includes(row.schoolGubun) ? row.schoolGubun : null;
    const owner = ["국립", "공립", "사립"].includes(row.estType) ? row.estType : null;
    const type = /^[가-힣]{2,16}$/.test(row.schoolType ?? "") ? row.schoolType : null;
    if (group || owner || type) index.set(id, { group, owner, type });
  }
  return index;
}
export function careerMatch(index, school) {
  const match = index.get(key(school.name, school.region));
  if (!match) return null;
  const owner = school.establishmentType;
  if (owner && match.owner && !owner.startsWith(match.owner)) return null;
  const college = /전문|기능|전공대학/.test(school.universityType || "");
  if (school.universityType && match.group && college !== (match.group === "전문대학")) return null;
  return match;
}
