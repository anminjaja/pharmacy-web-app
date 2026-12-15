import { useEffect, useRef } from "react";

export default function PharmacyMap({ pharmacies }) {
  const mapContainerRef = useRef(null);

  useEffect(() => {
    if (!window.kakao || !window.kakao.maps || !mapContainerRef.current) return;

    window.kakao.maps.load(() => {
      const { kakao } = window;
      const defaultCenter = new kakao.maps.LatLng(37.5634, 127.0369); // 기본 중심(성동구)
      const map = new kakao.maps.Map(mapContainerRef.current, {
        center: defaultCenter,
        level: 5,
      });

      const validPharmacies = pharmacies.filter(
        (p) => p.wgs84Lat && p.wgs84Lon && !isNaN(Number(p.wgs84Lat)) && !isNaN(Number(p.wgs84Lon))
      );

      if (validPharmacies.length === 0) return;

      const bounds = new kakao.maps.LatLngBounds();
      let activeInfoWindow = null;

      validPharmacies.forEach((pharmacy) => {
        const position = new kakao.maps.LatLng(
          Number(pharmacy.wgs84Lat),
          Number(pharmacy.wgs84Lon)
        );

        const marker = new kakao.maps.Marker({
          map,
          position,
          title: pharmacy.dutyName,
        });

        const infoWindow = new kakao.maps.InfoWindow({
          content: `
            <div style="padding:10px 12px; min-width:190px; font-size:12px; line-height:1.45; color:#1f2937;">
              <strong style="display:block; font-size:13px; color:#183a28; margin-bottom:4px;">${pharmacy.dutyName}</strong>
              <span style="display:block; color:#475569;">${pharmacy.dutyAddr}</span>
              <span style="display:block; color:#0f4c68; margin-top:2px;">📞 ${pharmacy.dutyTel1}</span>
            </div>
          `,
          removable: true,
        });

        kakao.maps.event.addListener(marker, "click", () => {
          if (activeInfoWindow) activeInfoWindow.close();
          infoWindow.open(map, marker);
          activeInfoWindow = infoWindow;
        });

        bounds.extend(position);
      });

      map.setBounds(bounds);
    });
  }, [pharmacies]);

  return (
    <section className="map-section">
      <div className="map-header">
        <h3>🗺️ 검색 지역 약국 위치 지도</h3>
        <span>마커를 클릭하면 약국명과 연락처를 바로 확인할 수 있습니다.</span>
      </div>
      <div ref={mapContainerRef} className="map-container" />
    </section>
  );
}