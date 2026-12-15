import { getSelectedDaysHours } from "../api/pharmacyApi";

export default function PharmacyCard({
  pharmacy,
  selectedDays,
  isBookmarked,
  onToggleBookmark,
}) {
  const kakaoMapUrl =
    pharmacy.wgs84Lat && pharmacy.wgs84Lon
      ? `https://map.kakao.com/link/map/${encodeURIComponent(
          pharmacy.dutyName
        )},${pharmacy.wgs84Lat},${pharmacy.wgs84Lon}`
      : `https://map.kakao.com/link/search/${encodeURIComponent(
          pharmacy.dutyAddr
        )}`;

  const hoursList = getSelectedDaysHours(pharmacy, selectedDays);

  return (
    <article className="pharmacy-card">
      <div className="card-header">
        <h3>{pharmacy.dutyName}</h3>
        <button
          className={isBookmarked ? "btn-bookmarked" : "btn-bookmark"}
          onClick={() => onToggleBookmark(pharmacy)}
        >
          {isBookmarked ? "⭐ 찜 완료" : "☆ 단골 찜하기"}
        </button>
      </div>

      <p className="card-info">📍 {pharmacy.dutyAddr}</p>
      <p className="card-info">📞 {pharmacy.dutyTel1}</p>

      <div className="card-hours">
        {hoursList.map((item) => (
          <div key={item.code} className="hour-line">
            🕒 <strong>[{item.label}]</strong> {item.text}
          </div>
        ))}
      </div>

      <div className="card-footer">
        <a
          href={kakaoMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-map"
        >
          🗺️ 카카오맵 길찾기 보기
        </a>
      </div>
    </article>
  );
}