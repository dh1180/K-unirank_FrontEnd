import Link from "next/link";
import { Icon } from "@/components/Icon";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { translateServerText, translateServerUniversity } from "@/lib/seo-server";
import type { UniversityDetail } from "@/lib/types";

export function UniversityLocations({
  university,
  locale = "ko",
}: {
  university: UniversityDetail;
  locale?: SiteLocale;
}) {
  const t = (text: string) => translateServerText(text, locale);
  const locations = university.campuses?.length ? university.campuses : university.address ? [{
    key: "campus-primary", universityId: university.id, universityName: university.name,
    label: "등록 소재지", address: university.address, region: university.region, sourceUrl: null,
  }] : [];
  const firstCurrentIndex = locations.findIndex((location) => location.universityId === university.id);
  const locationCountText =
    locale === "en"
      ? `${locations.length} ${locations.length === 1 ? "Location" : "Locations"}`
      : locale === "ja"
        ? `${locations.length}か所`
        : locale === "zh"
          ? `${locations.length}处校区`
          : `${locations.length}개 소재지`;
  return (
    <section className="panel university-locations" id="university-locations" aria-labelledby="university-locations-title">
      <div className="locations-heading">
        <h2 id="university-locations-title">{t("캠퍼스 · 주소")}</h2>
        {locations.length > 0 && (
          <span className={locations.length === 1 ? "sr-only" : "location-count"}>{locationCountText}</span>
        )}
      </div>
      {locations.length ? <div className={`campus-location-grid ${locations.length === 1 ? "is-single" : locations.length === 2 ? "is-pair" : "is-multi"}`}>
        {locations.map((location, index) => {
          const sameUniversity = location.universityId === university.id;
          const isPrimaryCurrent = sameUniversity && index === firstCurrentIndex;
          const badgeText = t(isPrimaryCurrent ? "현재 대학" : sameUniversity ? "소속 캠퍼스" : "대학 정보");
          const badgeClass = isPrimaryCurrent ? "campus-current-label" : sameUniversity ? "campus-sibling-label" : "campus-page-label";
          const school = translateServerUniversity(location.universityName, locale);
          const label = t(location.label);
          return <article className={`campus-location ${isPrimaryCurrent ? "is-current" : sameUniversity ? "is-same-school" : "is-linked-school"}`} key={location.key} id={location.key}>
            <Link className="campus-location-link" href={`${localizePath(`/universities/${location.universityId}/`, locale)}#${location.key}`} aria-label={`${school} ${label} ${location.address}`}>
              <span className="campus-location-heading">
                <strong>{label}</strong>
                {(locations.length > 1 || !sameUniversity) && (
                  <span className={badgeClass}>
                    {badgeText}{!sameUniversity && <Icon name="arrow" size={15} />}
                  </span>
                )}
              </span>
              {(!sameUniversity || location.universityName !== university.name) && (
                <span className="campus-university-name">{school}</span>
              )}
              <span className="campus-street-address"><Icon name="pin" size={17}/><span>{location.address}</span></span>
            </Link>
            {location.sourceUrl && /^https?:\/\//.test(location.sourceUrl) && <a className="campus-official-source" href={location.sourceUrl} target="_blank" rel="noopener noreferrer">{t("공식 위치 안내 ↗")}</a>}
          </article>;
        })}
      </div> : <p className="campus-empty">{t("등록된 주소 정보가 없습니다.")}</p>}
      {locations.some(location => location.universityId !== university.id) && (
        <p className="campus-location-note">{t("대학 목록에 따로 등록된 캠퍼스는 선택하면 해당 대학 정보로 이동합니다. 입시결과는 각 대학·캠퍼스 페이지에서 확인해 주세요.")}</p>
      )}
    </section>
  );
}
