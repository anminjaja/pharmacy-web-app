import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";

// 이메일 형식 유효성 검증
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 회원가입 (이메일, 비밀번호, 이름 + 선택 프로필 저장)
export async function registerUser(email, password, name, extra = {}) {
  if (!isValidEmail(email)) {
    throw new Error("올바른 이메일 형식을 입력해 주세요.");
  }
  if (!name || !name.trim()) {
    throw new Error("이름을 입력해 주세요.");
  }
  if (password.length < 6) {
    throw new Error("비밀번호는 6자 이상 입력해 주세요.");
  }

  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: name.trim() });
  await setDoc(
    doc(db, "users", user.uid),
    {
      name: name.trim(),
      email: email.trim(),
      phone: extra.phone || "",
      birthDate: extra.birthDate || "",
      createdAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return user;
}

// 로그인
export async function loginUser(email, password) {
  if (!isValidEmail(email)) {
    throw new Error("올바른 이메일 형식을 입력해 주세요.");
  }
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

// 로그아웃
export async function logoutUser() {
  await signOut(auth);
}