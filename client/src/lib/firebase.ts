import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase Web config is public client configuration. Provider keys stay on the server.
const firebaseConfig = {
  apiKey: "AIzaSyDw8ZEgoMtJluo6-7b0XucwQ6_-_HCLJ7g",
  authDomain: "hersey-dahil-ba45c.firebaseapp.com",
  projectId: "hersey-dahil-ba45c",
  storageBucket: "hersey-dahil-ba45c.firebasestorage.app",
  messagingSenderId: "479089642654",
  appId: "1:479089642654:web:4d29ffe5f11b018788ff8f",
  measurementId: "G-2HFVKTP5YG",
};

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
