export default function Header({
  user,
  userName,
  activeTab,
  setActiveTab,
  bookmarkCount,
  onLogout,
  onOpenAuth,
}) {
  return (
    <header className="app-header">
      <div className="header-top">
        <h1>🏥 우리 동네 약국 탐색 & 단골 보관함</h1>

        <div className="user-box">
          {user ? (
            <>
              <span className="welcome-text">
                <strong>{userName}</strong>님 환영합니다
              </span>
              <button className="btn-outline" onClick={onLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <button
                className="btn-sky-sm"
                onClick={() => onOpenAuth("login")}
              >
                로그인
              </button>
              <button
                className="btn-mint-sm"
                onClick={() => onOpenAuth("signup")}
              >
                회원가입
              </button>
            </>
          )}
        </div>
      </div>

      <nav className="tab-nav">
        <button
          className={activeTab === "search" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("search")}
        >
          🔍 약국 탐색
        </button>
        <button
          className={activeTab === "bookmarks" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("bookmarks")}
        >
          ⭐ 내 약국 보관함 ({user ? bookmarkCount : "로그인 필요"})
        </button>
      </nav>
    </header>
  );
}