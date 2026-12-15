import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./config/firebaseConfig";
import { logoutUser } from "./services/authService";
import {
  addBookmark,
  getBookmarks,
  getUserProfile,
  removeBookmark,
  saveFavoriteRegion,
  updateBookmarkMemo,
} from "./services/firestoreService";
import { fetchPharmacies } from "./api/pharmacyApi";
import AuthForm from "./components/AuthForm";
import Header from "./components/Header";
import SearchFilter from "./components/SearchFilter";
import PharmacyMap from "./components/PharmacyMap";
import PharmacyCard from "./components/PharmacyCard";
import BookmarkList from "./components/BookmarkList";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState("");
  const [authModalMode, setAuthModalMode] = useState(null);

  const [activeTab, setActiveTab] = useState("search");
  const [sido, setSido] = useState("서울특별시");
  const [sigungu, setSigungu] = useState("성동구");
  const [selectedDays, setSelectedDays] = useState([]); // 복수 요일 배열
  const [targetTime, setTargetTime] = useState(""); // 방문 희망 시간
  const [qn, setQn] = useState("");

  // 현재 화면(지도 + 카드)에 동기화되어 표시 중인 검색 기준 정보
  const [searchedLabel, setSearchedLabel] = useState("서울특별시 성동구");

  const [favoriteRegion, setFavoriteRegion] = useState(null);
  const [pharmacies, setPharmacies] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 공공데이터 약국 조회 및 지도·카드 목록 동기화
  const handleSearch = async (overrideParams = {}) => {
    const querySido = overrideParams.sido ?? sido;
    const querySigungu = overrideParams.sigungu ?? sigungu;
    const queryDays = overrideParams.selectedDays ?? selectedDays;
    const queryTime = overrideParams.targetTime ?? targetTime;
    const queryQn = overrideParams.qn ?? qn;

    setLoading(true);
    setErrorMsg("");
    try {
      const list = await fetchPharmacies({
        sido: querySido,
        sigungu: querySigungu,
        selectedDays: queryDays,
        targetTime: queryTime,
        qn: queryQn,
      });
      setPharmacies(list);
      setSearchedLabel(`${querySido} ${querySigungu || "전체"}`);

      if (list.length === 0) {
        setErrorMsg("선택한 지역·요일·시간 조건에 맞는 약국이 없습니다.");
      }
    } catch (err) {
      setErrorMsg(err.message);
      setPharmacies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const profile = await getUserProfile(currentUser.uid);
        setUserName(profile?.name || currentUser.displayName || "사용자");

        const savedBookmarks = await getBookmarks(currentUser.uid);
        setBookmarks(savedBookmarks);

        if (profile?.favoriteRegion) {
          const { sido: favSido, sigungu: favSigungu } = profile.favoriteRegion;
          setFavoriteRegion(profile.favoriteRegion);
          setSido(favSido);
          setSigungu(favSigungu);
          handleSearch({ sido: favSido, sigungu: favSigungu });
        } else {
          handleSearch({ sido: "서울특별시", sigungu: "성동구" });
        }
      } else {
        setUserName("");
        setBookmarks([]);
        setFavoriteRegion(null);
        setActiveTab("search");
        handleSearch({ sido: "서울특별시", sigungu: "성동구" });
      }
    });

    return () => unsubscribe();
  }, []);

  const requireLogin = (actionName) => {
    alert(`[${actionName}] 기능은 로그인 후 이용할 수 있습니다.`);
    setAuthModalMode("login");
  };

  const handleTabChange = (tab) => {
    if (tab === "bookmarks" && !user) {
      requireLogin("내 약국 보관함");
      return;
    }
    setActiveTab(tab);
  };

  // 관심 지역 저장 시 해당 지역으로 지도·목록도 함께 동기화
  const handleSaveRegion = async () => {
    if (!user) {
      requireLogin("관심 지역 저장");
      return;
    }
    await saveFavoriteRegion(user.uid, sido, sigungu);
    setFavoriteRegion({ sido, sigungu });
    await handleSearch({ sido, sigungu });
    alert(`관심 지역이 [${sido} ${sigungu || "전체"}]로 저장 및 조회되었습니다!`);
  };

  const handleToggleBookmark = async (pharmacy) => {
    if (!user) {
      requireLogin("단골 약국 찜하기");
      return;
    }
    const exists = bookmarks.some((b) => b.hpid === pharmacy.hpid);
    if (exists) {
      await removeBookmark(user.uid, pharmacy.hpid);
      setBookmarks(bookmarks.filter((b) => b.hpid !== pharmacy.hpid));
    } else {
      await addBookmark(user.uid, pharmacy);
      setBookmarks([...bookmarks, { ...pharmacy, memo: "" }]);
    }
  };

  const handleUpdateMemo = async (hpid, memo) => {
    if (!user) return;
    await updateBookmarkMemo(user.uid, hpid, memo);
    setBookmarks(
      bookmarks.map((b) => (b.hpid === hpid ? { ...b, memo } : b))
    );
    alert("메모가 저장되었습니다.");
  };

  const handleRemoveBookmark = async (hpid) => {
    if (!user) return;
    await removeBookmark(user.uid, hpid);
    setBookmarks(bookmarks.filter((b) => b.hpid !== hpid));
  };

  return (
    <div className="app-container">
      <Header
        user={user}
        userName={userName}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        bookmarkCount={bookmarks.length}
        onLogout={logoutUser}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
      />

      {!user && (
        <div className="guest-banner">
          <span>
            💡 비로그인 상태에서도 약국 탐색이 가능하며, <strong>로그인</strong> 시 관심 지역 저장 및 단골 약국 메모 기능을 이용할 수 있습니다.
          </span>
        </div>
      )}

      <main className="main-content">
        {activeTab === "search" ? (
          <>
            <SearchFilter
              sido={sido}
              setSido={setSido}
              sigungu={sigungu}
              setSigungu={setSigungu}
              selectedDays={selectedDays}
              setSelectedDays={setSelectedDays}
              targetTime={targetTime}
              setTargetTime={setTargetTime}
              qn={qn}
              setQn={setQn}
              onSearch={() => handleSearch()}
              onSaveRegion={handleSaveRegion}
              favoriteRegion={favoriteRegion}
              loading={loading}
            />

            <PharmacyMap pharmacies={pharmacies} />

            {/* 지도와 카드 목록 동기화 상태 표시 바 */}
            <div className="result-sync-bar">
              <span>
                📍 <strong>{searchedLabel}</strong>
                {targetTime && ` · ${targetTime} 운영`} 약국 검색 결과
              </span>
              <span className="result-count-badge">총 {pharmacies.length}곳</span>
            </div>

            {errorMsg && <p className="error-msg">{errorMsg}</p>}

            <section className="card-grid">
              {pharmacies.map((pharmacy) => (
                <PharmacyCard
                  key={pharmacy.hpid}
                  pharmacy={pharmacy}
                  selectedDays={selectedDays}
                  isBookmarked={bookmarks.some((b) => b.hpid === pharmacy.hpid)}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </section>
          </>
        ) : (
          <BookmarkList
            bookmarks={bookmarks}
            onUpdateMemo={handleUpdateMemo}
            onRemoveBookmark={handleRemoveBookmark}
          />
        )}
      </main>

      {authModalMode && (
        <AuthForm
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
        />
      )}
    </div>
  );
}