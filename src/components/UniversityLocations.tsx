import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { UniversityDetail } from "@/lib/types";

export function UniversityLocations({ university }: { university: UniversityDetail }) {
  const locations = university.campuses?.length ? university.campuses : university.address ? [{
    key: "campus-primary", universityId: university.id, universityName: university.name,
    label: "등록 소재지", address: university.address, region: university.region, sourceUrl: null,
  }] : [];
  return (
    <section className="panel university-locations" id="university-locations" aria-labelledby="university-locations-title">
      <div className="locations-heading">
        <div><p className="eyebrow">CAMPUS & LOCATION</p><h2 id="university-locations-title">캠퍼스 · 주소</h2></div>
        <span className="location-count">{locations.length}개 소재지</span>
      </div>
      <dl className="university-info-strip">
        <div><dt>설립 구분</dt><dd>{university.establishmentType || "정보 준비 중"}</dd></div>
        <div><dt>대학 유형</dt><dd>{university.universityType || "정보 준비 중"}</dd></div>
        <div><dt>대표 지역</dt><dd>{university.region || "정보 준비 중"}</dd></div>
      </dl>
      {locations.length ? <div className="campus-location-grid">
        {locations.map(location => {
          const current = location.universityId === university.id;
          return <article className={`campus-location ${current ? "is-current" : ""}`} key={location.key} id={location.key}>
            <Link className="campus-location-link" href={`/universities/${location.universityId}/#${location.key}`} aria-label={`${location.universityName} ${location.label} 대학 정보 보기`}>
              <span className="campus-location-heading"><strong>{location.label}</strong><span className={current ? "campus-current-label" : "campus-page-label"}>{current ? "현재 대학" : "대학 정보"}{!current && <Icon name="arrow" size={15}/>}</span></span>
              <span className="campus-university-name">{location.universityName}</span>
              <span className="campus-street-address"><Icon name="pin" size={17}/><span>{location.address}</span></span>
            </Link>
            {location.sourceUrl && /^https?:\/\//.test(location.sourceUrl) && <a className="campus-official-source" href={location.sourceUrl} target="_blank" rel="noopener noreferrer">공식 위치 안내 ↗</a>}
          </article>;
        })}
      </div> : <p className="campus-empty">등록된 주소 정보가 없습니다.</p>}
      <p className="campus-location-note">대학 목록에 따로 등록된 캠퍼스는 선택하면 해당 대학 정보로 이동합니다. 입시결과는 각 대학·캠퍼스 페이지에서 확인해 주세요.</p>
    </section>
  );
}
