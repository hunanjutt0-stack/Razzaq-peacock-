import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDg0nNNHfkHLZ6DOHjBugZekUlWBIwZZWg",
  authDomain: "razzaq-jathool-birds-cab94.firebaseapp.com",
  projectId: "razzaq-jathool-birds-cab94",
  storageBucket: "razzaq-jathool-birds-cab94.firebasestorage.app",
  messagingSenderId: "962475415852",
  appId: "1:962475415852:web:ac0c8fd026e7bd1ec37489",
  measurementId: "G-6E72HSMSKT",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
