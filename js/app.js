// ============================================================
//  iPay අවුරුදු 26 — Shared Auth & App Utilities
// ============================================================

// ── Auth State ───────────────────────────────────────────────
let currentUser  = null;
let isAdmin      = false;
let userVotes    = {};   // { male: participantId | null, female: participantId | null }
let unsubVotes   = null;

// ── Star Background ──────────────────────────────────────────
function initStars() {
  const container = document.querySelector('.stars-bg');
  if (!container) return;
  const count = 60;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 3 + 1;
    star.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      animation-duration:${Math.random()*4+2}s;
      animation-delay:${Math.random()*3}s;
    `;
    container.appendChild(star);
  }
}

// ── Navbar Scroll ─────────────────────────────────────────────
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Hamburger menu
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.classList.toggle('open');
    });
    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach(l =>
      l.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
      })
    );
  }

  // Mobile sidebar toggle for admin
  const sidebarToggle  = document.getElementById('sidebar-toggle');
  const adminSidebar   = document.querySelector('.admin-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  if (sidebarToggle && adminSidebar) {
    sidebarToggle.addEventListener('click', () => {
      const isOpen = adminSidebar.classList.toggle('open');
      if (sidebarOverlay) sidebarOverlay.classList.toggle('open', isOpen);
    });
  }
}

// Close admin sidebar (used by overlay click)
function closeSidebar() {
  const adminSidebar   = document.querySelector('.admin-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  if (adminSidebar)   adminSidebar.classList.remove('open');
  if (sidebarOverlay) sidebarOverlay.classList.remove('open');
}

// ── Dark Mode ─────────────────────────────────────────────────
function initDarkMode() {
  const toggle = document.querySelector('.dark-toggle');
  const stored = localStorage.getItem('ipay-theme');
  if (stored === 'light') document.body.classList.add('light-mode');
  updateDarkIcon();
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      localStorage.setItem('ipay-theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
      updateDarkIcon();
    });
  }
}
function updateDarkIcon() {
  const toggle = document.querySelector('.dark-toggle');
  if (!toggle) return;
  toggle.innerHTML = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
  toggle.title = document.body.classList.contains('light-mode') ? 'Switch to Dark Mode' : 'Switch to Light Mode';
}

// ── Auth State Observer ───────────────────────────────────────
function initAuth(onStateChange) {
  auth.onAuthStateChanged(async user => {
    if (user) {
      currentUser = user;
      // Check admin status
      const snap = await db.collection('users').doc(user.uid).get().catch(() => null);
      isAdmin = ADMIN_EMAILS.includes(user.email) || (snap && snap.data()?.isAdmin === true);
      updateNavUser(user);
      // Load vote state
      await loadUserVotes(user.uid);
    } else {
      currentUser = null;
      isAdmin     = false;
      userVotes   = {};
      if (unsubVotes) { unsubVotes(); unsubVotes = null; }
      updateNavUser(null);
    }
    if (typeof onStateChange === 'function') onStateChange(user, isAdmin);
  });
}

async function loadUserVotes(uid) {
  const snap = await db.collection('votes')
    .where('voterId', '==', uid)
    .get().catch(() => null);
  if (!snap) return;
  userVotes = {};
  snap.forEach(doc => {
    const d = doc.data();
    userVotes[d.category] = d.participantId;
  });
}

// ── Nav User Display ──────────────────────────────────────────
function updateNavUser(user) {
  const loginBtns  = document.querySelectorAll('.nav-login-btn');
  const userWidget = document.querySelector('.nav-user-widget');
  const avatarEl   = document.querySelector('.nav-avatar-letter');
  const nameEl     = document.querySelector('.nav-user-name');
  const adminLinks = document.querySelectorAll('.admin-only-link');

  if (user) {
    loginBtns.forEach(b => b.classList.add('hidden'));
    if (userWidget) userWidget.classList.remove('hidden');
    if (avatarEl) avatarEl.textContent = (user.displayName || user.email || '?')[0].toUpperCase();
    if (nameEl) nameEl.textContent = user.displayName || user.email;
    adminLinks.forEach(l => l.classList.toggle('hidden', !isAdmin));
  } else {
    loginBtns.forEach(b => b.classList.remove('hidden'));
    if (userWidget) userWidget.classList.add('hidden');
    adminLinks.forEach(l => l.classList.add('hidden'));
  }
}

// ── Logout ─────────────────────────────────────────────────────
async function logout() {
  await auth.signOut();
  window.location.href = 'index.html';
}

// ── Toast Notifications ───────────────────────────────────────
function showToast(title, msg = '', type = 'info', duration = 4000) {
  const container = document.querySelector('.toast-container') || createToastContainer();
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <div class="toast-body">
      <div class="toast-title">${escHtml(title)}</div>
      ${msg ? `<div class="toast-msg">${escHtml(msg)}</div>` : ''}
    </div>
  `;
  toast.addEventListener('click', () => removeToast(toast));
  container.appendChild(toast);
  if (duration > 0) setTimeout(() => removeToast(toast), duration);
  return toast;
}
function createToastContainer() {
  const c = document.createElement('div');
  c.className = 'toast-container';
  document.body.appendChild(c);
  return c;
}
function removeToast(toast) {
  if (!toast.parentNode) return;
  toast.classList.add('removing');
  toast.addEventListener('animationend', () => toast.remove(), { once: true });
}

// ── Loading Overlay ───────────────────────────────────────────
function showLoading() {
  const el = document.querySelector('.loading-overlay');
  if (el) el.classList.remove('hidden');
}
function hideLoading() {
  const el = document.querySelector('.loading-overlay');
  if (el) el.classList.add('hidden');
}

// ── Utility: Sanitize / Escape ────────────────────────────────
function escHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeText(str, maxLen = 200) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

// ── Utility: Format Numbers ───────────────────────────────────
function fmtNum(n) {
  if (typeof n !== 'number') n = Number(n) || 0;
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

// ── Utility: Relative Time ────────────────────────────────────
function relTime(ts) {
  const now  = Date.now();
  const then = ts?.toMillis ? ts.toMillis() : Number(ts);
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60)     return 'just now';
  if (diff < 3600)   return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400)  return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

// ── Countdown Timer ───────────────────────────────────────────
function startCountdown(endDate, daysEl, hoursEl, minsEl, secsEl) {
  function tick() {
    const now  = new Date();
    const diff = endDate - now;
    if (diff <= 0) {
      if (daysEl)  daysEl.textContent  = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minsEl)  minsEl.textContent  = '00';
      if (secsEl)  secsEl.textContent  = '00';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);
    const fmt = n => String(n).padStart(2, '0');
    const update = (el, val) => {
      if (!el) return;
      if (el.textContent !== val) {
        el.classList.add('flip');
        el.textContent = val;
        el.addEventListener('animationend', () => el.classList.remove('flip'), { once: true });
      }
    };
    update(daysEl,  fmt(d));
    update(hoursEl, fmt(h));
    update(minsEl,  fmt(m));
    update(secsEl,  fmt(s));
  }
  tick();
  return setInterval(tick, 1000);
}

// ── Participant Card Builder ──────────────────────────────────
function buildParticipantCard(p, rank, showVotes, voted) {
  const pct = p.maxVotes > 0 ? Math.round((p.voteCount / p.maxVotes) * 100) : 0;
  const rankBadge = rank <= 3
    ? `<div class="card-rank rank-${rank}">${rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}</div>`
    : (rank <= 10 ? `<div class="card-rank rank-other">#${rank}</div>` : '');
  const catBadge = p.category === 'male'
    ? `<span class="card-badge badge-male">♂ Male</span>`
    : `<span class="card-badge badge-female">♀ Female</span>`;
  const topBadge  = rank === 1 ? `<span class="badge badge-gold">🏆 Top Voted</span>` : '';
  const trendBadge= rank <= 3 ? `<span class="badge badge-orange">🔥 Trending</span>` : '';
  const votedThisOne = voted === p.id;

  const voteBtn = (() => {
    if (votedThisOne) return `<button class="vote-btn voted" disabled>✓ Voted</button>`;
    if (voted && voted !== p.id) return `<button class="vote-btn" disabled title="You already voted in this category">🗳️ Vote</button>`;
    return `<button class="vote-btn" onclick="castVote('${escHtml(p.id)}','${escHtml(p.category)}',this)">🗳️ Vote</button>`;
  })();

  const imgSrc = p.photoURL
    ? escHtml(p.photoURL)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=FF8C00&color=fff&size=200`;

  return `
    <div class="participant-card page-enter" data-id="${escHtml(p.id)}" data-category="${escHtml(p.category)}">
      <div class="card-img-wrap">
        <img src="${imgSrc}" alt="${escHtml(p.name)}" loading="lazy" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=FF8C00&color=fff&size=200'">
        ${catBadge}
        ${rankBadge}
      </div>
      <div class="card-body">
        <div class="card-name">${escHtml(p.name)}</div>
        <div class="card-category">${p.category === 'male' ? '👑 අවුරුදු කුමාරා' : '👸 අවුරුදු කුමරිය'}</div>
        ${showVotes ? `
          <div class="card-votes">🗳️ <span class="vote-count-${escHtml(p.id)}">${fmtNum(p.voteCount)}</span> votes
            ${topBadge} ${trendBadge}
          </div>
          <div class="vote-bar-wrap">
            <div class="vote-bar" style="width:${pct}%"></div>
          </div>
        ` : ''}
      </div>
      <div class="card-footer">${voteBtn}</div>
    </div>`;
}

// ── Cast Vote ────────────────────────────────────────────────
async function castVote(participantId, category, btnEl) {
  if (!currentUser) {
    showToast('Login Required', 'Please login to vote.', 'error');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }
  if (userVotes[category]) {
    showToast('Already Voted', `You already voted for ${category === 'male' ? 'කුමාරා' : 'කුමරිය'}.`, 'warning');
    return;
  }

  // Check voting is open
  const settingsSnap = await db.collection('settings').doc('event').get().catch(() => null);
  if (!settingsSnap?.data()?.votingEnabled) {
    showToast('Voting Closed', 'Voting is not currently active.', 'warning');
    return;
  }

  if (btnEl) { btnEl.disabled = true; btnEl.textContent = '⏳ Voting…'; }

  try {
    const batch = db.batch();
    // Add vote document
    const voteRef = db.collection('votes').doc();
    batch.set(voteRef, {
      voterId:       currentUser.uid,
      voterEmail:    currentUser.email,
      participantId: participantId,
      category:      category,
      createdAt:     firebase.firestore.FieldValue.serverTimestamp(),
    });
    // Increment participant vote count
    const partRef = db.collection('participants').doc(participantId);
    batch.update(partRef, { voteCount: firebase.firestore.FieldValue.increment(1) });

    await batch.commit();
    userVotes[category] = participantId;
    showToast('Vote Cast! 🎉', `Your vote for ${category === 'male' ? 'කුමාරා' : 'කුමරිය'} has been recorded.`, 'success');

    // Update all cards in that category
    if (typeof refreshParticipantsUI === 'function') refreshParticipantsUI();
    else if (btnEl) {
      btnEl.className = 'vote-btn voted';
      btnEl.textContent = '✓ Voted';
    }
  } catch (err) {
    console.error(err);
    showToast('Vote Failed', 'Something went wrong. Please try again.', 'error');
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = '🗳️ Vote'; }
  }
}

// ── Global Init ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initStars();
  initNavbar();
  initDarkMode();
});
