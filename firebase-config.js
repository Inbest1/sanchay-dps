// Firebase config — Sanchay DPS
// Project: invest-54303 (Spark plan, Google account: omorfarukmuse@gmail.com)
// ---------------------------------------------------------------------------
// ⚠️ IMPORTANT — DO NOT invent keys here. Fill these values from the real
// Firebase console, or the site will keep working in localStorage demo mode:
//   Firebase Console → https://console.firebase.google.com/project/invest-54303/overview
//   → Project settings (gear icon) → Your apps → Web app (</>) → Register app
//   → copy the firebaseConfig object and paste the real values below.
// Until FIREBASE_ENABLED is true AND the apiKey below is replaced with a real
// key, app.js uses localStorage only and never calls Firebase.
// ---------------------------------------------------------------------------
window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "invest-54303.firebaseapp.com",
  projectId: "invest-54303",
  storageBucket: "invest-54303.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID_HERE",
  appId: "YOUR_APP_ID_HERE"
};

// Set to true only after the real config above is pasted in.
// When false, the site works fully offline with localStorage (demo mode).
window.FIREBASE_ENABLED = false;

// Optional: uncomment the two SDK script tags in index.html only after
// enabling Firebase above, e.g.:
// <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script>
//
// Then in app.js, initFirebase() will initialise firebase and Firestore
// collections: users, dpsAccounts, transactions, plans, notices.
// Firestore rules must be set in the console before going live with real money.
