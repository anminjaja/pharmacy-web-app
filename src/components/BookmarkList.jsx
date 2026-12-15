import { useState } from "react";
import { getSelectedDaysHours } from "../api/pharmacyApi";

export default function BookmarkList({
  bookmarks,
  onUpdateMemo,
  onRemoveBookmark,
}) {
  const [memos, setMemos] = useState({});

  if (bookmarks.length === 0) {
    return (
      <div className="empty-state">
        <p>아직 찜한 단골 약국이 없습니다. 약국 탐색 탭에서 ☆ 단골 찜하기를 눌러 추가해 보세요!</p>
      </div>
    );
  }

  return (
    <section className="card-grid">
      {bookmarks.map((item) => {
        const currentMemo =
          memos[item.hpid] !== undefined ? memos[item.hpid] : item.memo || "";
        const hoursList = getSelectedDaysHours(item, []);

        return (
          <article key={item.hpid} className="pharmacy-card">
            <div className="card-header">
              <h3>{item.dutyName}</h3>
              <button
                className="btn-danger"
                onClick={() => onRemoveBookmark(item.hpid)}
              >
                삭제
              </button>
            </div>

            <p className="card-info">📍 {item.dutyAddr}</p>
            <p className="card-info">📞 {item.dutyTel1}</p>

            <div className="card-hours">
              {hoursList.map((h) => (
                <div key={h.code} className="hour-line">
                  🕒 <strong>[{h.label}]</strong> {h.text}
                </div>
              ))}
            </div>

            <div className="memo-box">
              <label>📝 나만의 한 줄 메모</label>
              <div className="memo-row">
                <input
                  type="text"
                  placeholder="예: 야간 운영, 감기약 친절 상담"
                  value={currentMemo}
                  onChange={(e) =>
                    setMemos({ ...memos, [item.hpid]: e.target.value })
                  }
                />
                <button
                  className="btn-primary-sm"
                  onClick={() => onUpdateMemo(item.hpid, currentMemo)}
                >
                  저장
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}