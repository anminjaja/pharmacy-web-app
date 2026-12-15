import { PHARMACY_API_KEY, PHARMACY_BASE_URL } from "../config/apiConfig";

const DAY_LABELS = {
  "1": "월",
  "2": "화",
  "3": "수",
  "4": "목",
  "5": "금",
  "6": "토",
  "7": "일",
  "8": "공휴일",
};

// "0900" -> "09:00" 형태로 시간 포맷 변환
const formatTime = (timeStr) => {
  if (!timeStr || timeStr.length < 4) return null;
  return `${timeStr.slice(0, 2)}:${timeStr.slice(2, 4)}`;
};

// "HH:MM" -> 분(minute) 단위 숫자로 변환 (시간 비교용)
const toMinutes = (hhmm) => {
  if (!hhmm || !hhmm.includes(":")) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// 특정 요일 코드("1"~"8")에 지정 시간(targetTime: "HH:MM") 운영 여부 확인
const isOpenOnDayAndTime = (pharmacy, dayCode, targetTime) => {
  const startStr = pharmacy.hours?.[`s${dayCode}`];
  const endStr = pharmacy.hours?.[`c${dayCode}`];
  if (!startStr || !endStr) return false;

  if (!targetTime) return true;

  const targetMin = toMinutes(targetTime);
  const startMin = toMinutes(startStr);
  let endMin = toMinutes(endStr);

  if (targetMin === null || startMin === null || endMin === null) return false;

  // 자정 이후(예: 09:00 ~ 01:00)까지 운영하는 심야 약국 처리
  if (endMin <= startMin) {
    endMin += 24 * 60;
    const adjustedTarget = targetMin < startMin ? targetMin + 24 * 60 : targetMin;
    return startMin <= adjustedTarget && adjustedTarget <= endMin;
  }

  return startMin <= targetMin && targetMin <= endMin;
};

// 카드에 표시할 선택 요일별 운영시간 문자열 생성
export const getSelectedDaysHours = (pharmacy, selectedDays = []) => {
  const daysToShow = selectedDays.length > 0 ? selectedDays : ["1"];
  return daysToShow.map((code) => {
    const label = DAY_LABELS[code] || "월";
    const start = pharmacy.hours?.[`s${code}`];
    const end = pharmacy.hours?.[`c${code}`];
    return {
      code,
      label,
      text: start && end ? `${start} ~ ${end}` : "휴무 (정보 없음)",
    };
  });
};

export async function fetchPharmacies({
  sido,
  sigungu,
  selectedDays = [],
  targetTime = "",
  qn = "",
}) {
  const encodedKey = PHARMACY_API_KEY.includes("%")
    ? PHARMACY_API_KEY
    : encodeURIComponent(PHARMACY_API_KEY);

  // 요일이 1개만 선택된 경우 API 파라미터(QT)에도 전달, 복수 선택 시 전체 조회 후 정밀 필터링
  const apiQt = selectedDays.length === 1 ? selectedDays[0] : "";

  const params = [
    `serviceKey=${encodedKey}`,
    `Q0=${encodeURIComponent(sido || "")}`,
    `Q1=${encodeURIComponent(sigungu || "")}`,
    `QT=${encodeURIComponent(apiQt)}`,
    `QN=${encodeURIComponent(qn || "")}`,
    `pageNo=1`,
    `numOfRows=100`,
  ].join("&");

  const response = await fetch(`${PHARMACY_BASE_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`API 서버 응답 오류 (HTTP ${response.status})`);
  }

  const xmlText = await response.text();
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");

  const resultCode = xmlDoc.querySelector("resultCode")?.textContent;
  const resultMsg = xmlDoc.querySelector("resultMsg")?.textContent;
  if (resultCode && resultCode !== "00") {
    throw new Error(`공공데이터 API 오류: ${resultMsg || resultCode}`);
  }

  const items = Array.from(xmlDoc.querySelectorAll("item"));
  const parsedList = items.map((item, idx) => {
    const getText = (tag) => item.querySelector(tag)?.textContent?.trim() || "";
    const hours = {};
    for (let i = 1; i <= 8; i++) {
      hours[`s${i}`] = formatTime(getText(`dutyTime${i}s`));
      hours[`c${i}`] = formatTime(getText(`dutyTime${i}c`));
    }

    return {
      hpid: getText("hpid") || `pharm-${idx}-${getText("dutyName")}`,
      dutyName: getText("dutyName") || "이름 정보 없음",
      dutyAddr: getText("dutyAddr") || "주소 정보 없음",
      dutyTel1: getText("dutyTel1") || "-",
      wgs84Lat: getText("wgs84Lat"),
      wgs84Lon: getText("wgs84Lon"),
      hours,
    };
  });

  // 복수 선택된 요일 및 입력된 진료 시간 기준으로 클라이언트 정밀 필터링
  return parsedList.filter((pharmacy) => {
    if (selectedDays.length > 0) {
      // 선택한 모든 요일에 운영(및 입력 시간 포함)하는 약국 필터링
      return selectedDays.every((dayCode) =>
        isOpenOnDayAndTime(pharmacy, dayCode, targetTime)
      );
    }
    if (targetTime) {
      // 요일 미선택 + 시간만 입력한 경우 월요일(평일 기준) 운영 여부 확인
      return isOpenOnDayAndTime(pharmacy, "1", targetTime);
    }
    return true;
  });
}