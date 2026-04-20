# 🏆 iPay අවුරුදු 26 — Voting Web App

A modern, festive Sri Lankan New Year (Avurudu) themed voting web application for the **iPay** internal event. 

Vote for your favorite **අවුරුදු කුමාරා** (Avurudu King) and **අවුරුදු කුමරිය** (Avurudu Queen)!

---

## ✨ Features

- 🎨 **Festive Avurudu UI** — Gold, saffron & deep-purple Sinhala New Year theme
- 🔐 **Firebase Auth** — Email/password login & registration
- 🗳️ **Voting System** — One vote per category per user, duplicate prevention
- 👤 **Participant Registration** — With photo upload & profile cards
- 📊 **Admin Dashboard** — Real-time stats, vote tracking, CSV export
- 🏆 **Winners Page** — Confetti animation + floating flower petals
- 📱 **Fully Responsive** — Works on mobile, tablet, desktop
- 🌙 **Dark/Light Mode** — Toggle with preference saved
- ⏱️ **Countdown Timer** — Live countdown to event end date
- 📈 **Live Leaderboard** — Real-time rankings by category

---

## 📁 Project Structure

```
iPay Voting App/
├── index.html                  # Landing / home page
├── login.html                  # User login
├── register.html               # User registration
├── participants.html           # Participants listing + voting
├── register-participant.html   # Register as a contestant
├── admin.html                  # Admin dashboard
├── winners.html                # Winners announcement
├── css/
│   └── style.css               # Main stylesheet (Avurudu theme)
├── js/
│   ├── firebase-config.js      # Firebase config & constants
│   └── app.js                  # Shared app utilities
├── firebase.json               # Firebase hosting config
├── .firebaserc                 # Firebase project reference
├── firestore.rules             # Firestore security rules
├── storage.rules               # Storage security rules
└── README.md                   # This file
```

---

## 🚀 Setup Instructions (Firebase — Recommended)

> **For a working multi-user app with real-time data**, follow these steps.  
> Takes ~10 minutes. Hosting is **free** on Firebase Spark plan.

### Step 1 — Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add Project"** → Enter name: `iPay-Avurudu-26`
3. Disable Google Analytics (optional) → Click **Create Project**

### Step 2 — Enable Authentication

1. In your project → **Authentication** → **Get Started**
2. **Sign-in method** tab → Enable **Email/Password** → Save

### Step 3 — Create Firestore Database

1. **Firestore Database** → **Create Database**
2. Select **"Production mode"** (we deploy the rules)
3. Choose your region (e.g., `asia-south1` for Sri Lanka) → Done

### Step 4 — Enable Storage

1. **Storage** → **Get Started** → Continue → Done

### Step 5 — Get Your Firebase Config

1. **Project Settings** (⚙️ gear icon) → **General** tab
2. Scroll to **"Your apps"** → Click **Web** (`</>`) icon
3. Register app (nickname: `ipay-voting`) → Copy the config object

### Step 6 — Update `js/firebase-config.js`

Open `js/firebase-config.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey:            "AIzaSy...",         // ← Your API Key
  authDomain:        "ipay-avurudu.firebaseapp.com",
  projectId:         "ipay-avurudu",
  storageBucket:     "ipay-avurudu.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456:web:abc123",
};

// Set your admin email(s)
const ADMIN_EMAILS = [
  "admin@ipay.lk",   // ← Your admin email
];

// Set your event end date
const EVENT_CONFIG = {
  endDate: new Date("2026-05-01T18:00:00+05:30"),  // ← Change this!
  // ...
};
```

### Step 7 — Deploy Security Rules & Hosting

Install Firebase CLI (one time only):

```bash
npm install -g firebase-tools
```

Login & deploy:

```bash
cd "iPay Voting App"
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy
```

Your app will be live at: `https://YOUR_PROJECT_ID.web.app` 🎉

---

## 🔑 Admin Setup

1. First, **register** a normal account on the site using your admin email
2. Your email in `ADMIN_EMAILS` array → automatically gets admin access
3. Visit `/admin.html` to access the admin panel

**Admin can:**
- ▶️ Start / Stop voting
- 👁️ Toggle vote count visibility  
- 🏆 Select & crown the winners
- 📊 View all users, votes, participants
- 📥 Export data as CSV
- 🗑️ Remove participants

---

## 💻 Run Locally (Without Deployment)

Just open `index.html` in your browser. 

> ⚠️ **Note:** Features requiring Firebase (auth, voting, real-time data) won't work without the Firebase config set up. The site will load but show "configure Firebase" prompts.

**For local development with Firebase:**

```bash
npm install -g firebase-tools
firebase emulators:start --only hosting,firestore,auth,storage
```

---

## 📊 Database Schema (Firestore)

```
users/
  {userId}/
    name:       string
    email:      string
    isAdmin:    boolean
    createdAt:  timestamp

participants/
  {participantId}/
    name:       string
    email:      string
    category:   "male" | "female"
    dept:       string (optional)
    bio:        string (optional)
    photoURL:   string
    userId:     string
    voteCount:  number
    createdAt:  timestamp

votes/
  {voteId}/
    voterId:       string  (user UID)
    voterEmail:    string
    participantId: string
    category:      "male" | "female"
    createdAt:     timestamp

settings/
  event/
    votingEnabled:  boolean
    showVoteCounts: boolean
    maleWinner:     string | null  (participant ID)
    femaleWinner:   string | null  (participant ID)
```

---

## 🎨 Customization

| What to change | Where |
|---|---|
| Event end date | `js/firebase-config.js` → `EVENT_CONFIG.endDate` |
| Admin emails | `js/firebase-config.js` → `ADMIN_EMAILS` |
| Event name | `js/firebase-config.js` → `EVENT_CONFIG.name` |
| Colors / theme | `css/style.css` → `:root` CSS variables |
| Company name | `js/firebase-config.js` → `EVENT_CONFIG.company` |

---

## 🔐 Security Notes

- Firestore rules prevent duplicate voting (enforced server-side)
- Only admin emails can access the admin panel
- Image uploads are validated: type (JPG/PNG/WebP) and size (max 5MB)
- All user inputs are sanitized before display (XSS prevention)
- Passwords are handled entirely by Firebase Auth (never stored in plain text)

---

## 📦 Dependencies (All via CDN — no npm needed for frontend)

| Library | Version | Purpose |
|---|---|---|
| Firebase | 9.23.0 | Auth, Firestore, Storage |
| Font Awesome | 6.5.0 | Icons |
| Google Fonts | — | Poppins + Noto Serif Sinhala |
| canvas-confetti | 1.9.2 | Winner confetti effect |

---

## 🏮 Avurudu Theme Credits

Built with ❤️ for the iPay family. Celebrating Sri Lankan culture with a modern tech touch.

**සුභ අලුත් අවුරුද්දක් වේවා! 🌸**  
*Happy Sinhala & Tamil New Year!*
