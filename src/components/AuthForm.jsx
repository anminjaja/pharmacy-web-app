import { useEffect, useState } from "react";
import { isValidEmail, loginUser, registerUser } from "../services/authService";

export default function AuthForm({ initialMode = "login", onClose }) {
  const [isSignup, setIsSignup] = useState(initialMode === "signup");

  useEffect(() => {
    setIsSignup(initialMode === "signup");
  }, [initialMode]);

  const [emailId, setEmailId] = useState("");
  const [emailDomain, setEmailDomain] = useState("naver.com");
  const [loginEmail, setLoginEmail] = useState("");
  const [emailChecked, setEmailChecked] = useState(null);

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fullSignupEmail = `${emailId.trim()}@${emailDomain.trim()}`;

  const handleCheckEmail = () => {
    if (!emailId.trim() || !emailDomain.trim() || !isValidEmail(fullSignupEmail)) {
      setEmailChecked("invalid");
    } else {
      setEmailChecked("valid");
    }
  };

  const passwordStatus =
    password.length === 0
      ? null
      : password.length < 6
      ? { ok: false, text: "6자 이상의 비밀번호를 입력해 주세요" }
      : { ok: true, text: "사용 가능한 비밀번호입니다" };

  const confirmStatus =
    passwordConfirm.length === 0
      ? null
      : password !== passwordConfirm
      ? { ok: false, text: "비밀번호가 일치하지 않습니다" }
      : { ok: true, text: "비밀번호가 일치합니다" };

  const resetForm = () => {
    setEmailId("");
    setEmailDomain("naver.com");
    setEmailChecked(null);
    setPassword("");
    setPasswordConfirm("");
    setName("");
    setPhone("");
    setBirthYear("");
    setBirthMonth("");
    setBirthDay("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup) {
      if (!isValidEmail(fullSignupEmail)) {
        setEmailChecked("invalid");
        setError("올바른 이메일 주소를 입력해 주세요.");
        return;
      }
      if (password !== passwordConfirm) {
        setError("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
        return;
      }
      setLoading(true);
      try {
        const birthDate =
          birthYear && birthMonth && birthDay
            ? `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`
            : "";
        await registerUser(fullSignupEmail, password, name, { phone, birthDate });
        if (onClose) onClose();
      } catch (err) {
        if (err.code === "auth/email-already-in-use") {
          setError("이미 가입된 이메일 주소입니다.");
        } else {
          setError(err.message || "회원가입 중 오류가 발생했습니다.");
        }
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        await loginUser(loginEmail, password);
        if (onClose) onClose();
      } catch (err) {
        setError("이메일 또는 비밀번호가 올바르지 않습니다.");
      } finally {
        setLoading(false);
      }
    }
  };

  const years = Array.from({ length: 60 }, (_, i) => String(2010 - i));
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

  return (
    <div className="auth-modal-backdrop" onClick={onClose}>
      <div
        className={isSignup ? "auth-card signup-card" : "auth-card"}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-title-box">
          <div className="auth-title-top">
            <h2>{isSignup ? "회원가입" : "로그인"}</h2>
            {onClose && (
              <button type="button" className="btn-close-modal" onClick={onClose}>
                ✕ 메인으로
              </button>
            )}
          </div>
          <p className="auth-desc">
            {isSignup
              ? "회원이 되어 내 관심 동네와 단골 약국 메모를 관리해 보세요!"
              : "로그인하고 우리 동네 운영 약국과 단골 보관함을 확인하세요."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup ? (
            <>
              <div className="form-group">
                <div className="label-row">
                  <label>이메일 주소 (로그인 ID)</label>
                  {emailChecked === "invalid" && (
                    <span className="val-msg invalid">사용할 수 없는 이메일 형식입니다</span>
                  )}
                  {emailChecked === "valid" && (
                    <span className="val-msg valid">사용 가능한 이메일 형식입니다</span>
                  )}
                </div>
                <div className="email-split-row">
                  <input
                    type="text"
                    placeholder="이메일 아이디"
                    value={emailId}
                    onChange={(e) => {
                      setEmailId(e.target.value);
                      setEmailChecked(null);
                    }}
                    required
                  />
                  <span className="at-sign">@</span>
                  <input
                    type="text"
                    placeholder="naver.com"
                    value={emailDomain}
                    onChange={(e) => {
                      setEmailDomain(e.target.value);
                      setEmailChecked(null);
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="btn-inline-check"
                    onClick={handleCheckEmail}
                  >
                    형식 확인
                  </button>
                </div>
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>비밀번호</label>
                  {passwordStatus && (
                    <span className={`val-msg ${passwordStatus.ok ? "valid" : "invalid"}`}>
                      {passwordStatus.text}
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  placeholder="비밀번호 입력 (6자 이상)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>비밀번호 확인</label>
                  {confirmStatus && (
                    <span className={`val-msg ${confirmStatus.ok ? "valid" : "invalid"}`}>
                      {confirmStatus.text}
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  placeholder="비밀번호 재입력"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>이름</label>
                </div>
                <input
                  type="text"
                  placeholder="이름을 입력해 주세요 (예: 안민아)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>전화번호 (선택)</label>
                </div>
                <input
                  type="tel"
                  placeholder="휴대폰 번호 입력 ('-' 제외 11자리 입력)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>생년월일 (선택)</label>
                </div>
                <div className="birth-row">
                  <select value={birthYear} onChange={(e) => setBirthYear(e.target.value)}>
                    <option value="">년도</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}년
                      </option>
                    ))}
                  </select>
                  <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}>
                    <option value="">월</option>
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {m}월
                      </option>
                    ))}
                  </select>
                  <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)}>
                    <option value="">일</option>
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {d}일
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && <p className="error-msg">{error}</p>}

              <div className="signup-btn-group">
                <button type="submit" className="btn-mint-main" disabled={loading}>
                  {loading ? "가입 처리 중..." : "가입하기"}
                </button>
                <button
                  type="button"
                  className="btn-sky-cancel"
                  onClick={() => {
                    resetForm();
                    if (onClose) onClose();
                  }}
                >
                  가입취소
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <div className="label-row">
                  <label>이메일 ID</label>
                </div>
                <input
                  type="email"
                  placeholder="example@naver.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>비밀번호</label>
                </div>
                <input
                  type="password"
                  placeholder="비밀번호 입력 (6자 이상)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && <p className="error-msg">{error}</p>}

              <button type="submit" className="btn-mint-main full-btn" disabled={loading}>
                {loading ? "로그인 중..." : "로그인"}
              </button>

              <div className="auth-switch-box">
                <span>아직 회원이 아니신가요?</span>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    resetForm();
                    setIsSignup(true);
                  }}
                >
                  회원가입하기
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}