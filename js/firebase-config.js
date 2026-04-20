// ============================================================
//  iPay අවුරුදු 26 — Firebase Configuration
//  Replace the values below with your Firebase project details.
//  See README.md for step-by-step instructions.
// ============================================================

const firebaseConfig = {
  apiKey:            "AIzaSyDoH-CuYMpUTgY-baOn23AWQI6iwKwIxv4",
  authDomain:        "ipayavurudu2026.firebaseapp.com",
  projectId:         "ipayavurudu2026",
  storageBucket:     "ipayavurudu2026.firebasestorage.app",
  messagingSenderId: "1051999380328",
  appId:             "1:1051999380328:web:ae5243eab5e5c681f16cdd"
};

// Admin email addresses (users with these emails get admin access)
const ADMIN_EMAILS = [
  "admin@ipay.lk",
  // Add more admin emails here
];

// Event configuration
const EVENT_CONFIG = {
  name:      "iPay අවුරුදු 26",
  nameEn:    "iPay Avurudu 26",
  // Event end date — set your actual event end date/time here
  endDate:   new Date("2026-04-26T06:00:00+05:30"),
  company:   "iPay",
};

// ── Cloudinary Configuration ─────────────────────────────────
const CLOUDINARY_CLOUD_NAME   = "dipbinxal";
const CLOUDINARY_UPLOAD_PRESET = "unsigned_preset";

// ── Firebase Initialization ──────────────────────────────────
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db   = firebase.firestore();

// Enable Firestore offline persistence
db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
