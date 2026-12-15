import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";

// 사용자 프로필 및 저장된 관심 지역 불러오기
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

// 내 관심 지역 저장하기
export async function saveFavoriteRegion(uid, sido, sigungu) {
  await setDoc(
    doc(db, "users", uid),
    {
      favoriteRegion: { sido, sigungu },
    },
    { merge: true }
  );
}

// 단골 약국 찜하기(추가)
export async function addBookmark(uid, pharmacy) {
  const ref = doc(db, "users", uid, "bookmarks", pharmacy.hpid);
  await setDoc(ref, {
    ...pharmacy,
    memo: "",
    savedAt: new Date().toISOString(),
  });
}

// 찜한 약국 전체 목록 조회
export async function getBookmarks(uid) {
  const snap = await getDocs(collection(db, "users", uid, "bookmarks"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// 찜한 약국 한 줄 메모 수정/저장
export async function updateBookmarkMemo(uid, hpid, memo) {
  const ref = doc(db, "users", uid, "bookmarks", hpid);
  await updateDoc(ref, { memo });
}

// 찜한 약국 삭제
export async function removeBookmark(uid, hpid) {
  const ref = doc(db, "users", uid, "bookmarks", hpid);
  await deleteDoc(ref);
}