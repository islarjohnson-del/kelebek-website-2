import { getAnalytics } from "firebase/analytics";
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ✅ Make sure this bucket matches your Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyBG6cEoHawyaGrAH6v5UujD9v_9f4UE-44",
  authDomain: "kelebek-f0a2c.firebaseapp.com",
  projectId: "kelebek-f0a2c",
  storageBucket: "kelebek-f0a2c.firebasestorage.app",
  messagingSenderId: "238141396558",
  appId: "1:238141396558:web:d4b2bc9352a855c9f8551f",
  measurementId: "G-DPHDKPPPQX"
};

// ✅ Initialize app only once
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// ✅ Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); // <-- used for uploading images

// ✅ Analytics may fail in Expo Go, so we catch it
let analytics;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.log("Analytics not supported in Expo Go");
}

// ✅ Export for use throughout app
export { analytics, app, auth, db, firebaseConfig, storage };

