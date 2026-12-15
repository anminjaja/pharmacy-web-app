import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 본인의 Firebase 프로젝트 설정 객체를 붙여넣으세요.
const firebaseConfig = {
  apiKey: "AIzaSyCHfI1nyqws-7TR6E2Z8l5HjK0S5bl55DM",
  authDomain: "pharmacy-ee3c5.firebaseapp.com",
  projectId: "pharmacy-ee3c5",
  storageBucket: "pharmacy-ee3c5.firebasestorage.app",
  messagingSenderId: "889213488461",
  appId: "1:889213488461:web:f78abb765e1ce8dbd8fb04"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);