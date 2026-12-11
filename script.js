import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  increment,
  serverTimestamp,
  writeBatch,
  arrayUnion,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import {
  getMessaging,
  getToken,
  isSupported as isMessagingSupported,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js";

// ===== GANTI DENGAN FIREBASE CONFIG MILIKMU DARI FIREBASE CONSOLE =====
const firebaseConfig = {
  apiKey: "AIzaSyDWRIQOum9Oz-SdpbbnejpTmxffBo_jkoA",
  authDomain: "peerly-e72e6.firebaseapp.com",
  projectId: "peerly-e72e6",
  storageBucket: "peerly-e72e6.firebasestorage.app",
  messagingSenderId: "473711111563",
  appId: "1:473711111563:web:35670b1a1d039869e1138e",
  measurementId: "G-4MVND5FS96"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
const FCM_VAPID_KEY = "BP0DO3qf2ebl_OgG65UJwQaVFAGqWPJkm6Lnp8xIA97GXALvHhGnYPNteceoaOdtvcetgAr8sxJ_D4UX_24fQv0";
googleProvider.setCustomParameters({ prompt: "select_account" });

const STORAGE_KEYS = {
  CUSTOM_UNIV: "peerly_custom_universities",
};

let UNIVERSITIES = [
  "Universitas Nasional (UNAS)",
  "Universitas Indonesia (UI)",
  "Universitas Gadjah Mada (UGM)",
  "Institut Teknologi Bandung (ITB)",
  "Institut Pertanian Bogor (IPB)",
  "Universitas Airlangga (UNAIR)",
  "Universitas Padjadjaran (UNPAD)",
  "Universitas Diponegoro (UNDIP)",
  "Universitas Brawijaya (UB)",
  "Institut Teknologi Sepuluh Nopember (ITS)",
  "Universitas Sebelas Maret (UNS)",
  "Universitas Hasanuddin (UNHAS)",
  "Universitas Sumatera Utara (USU)",
  "Universitas Negeri Yogyakarta (UNY)",
  "Universitas Negeri Jakarta (UNJ)",
  "Universitas Negeri Malang (UM)",
  "Universitas Negeri Semarang (UNNES)",
  "Universitas Negeri Surabaya (UNESA)",
  "Universitas Pendidikan Indonesia (UPI)",
  "UIN Syarif Hidayatullah Jakarta",
  "UIN Sunan Kalijaga Yogyakarta",
  "UIN Sunan Gunung Djati Bandung",
  "UIN Maulana Malik Ibrahim Malang",
  "Universitas Terbuka (UT)",
  "Universitas Gunadarma",
  "Telkom University",
  "BINUS University",
  "Universitas Trisakti",
  "Universitas Tarumanagara (UNTAR)",
  "Universitas Mercu Buana",
  "Universitas Esa Unggul",
  "Universitas Pancasila",
  "Universitas Pembangunan Nasional Veteran Jakarta (UPNVJ)",
  "Universitas Pembangunan Nasional Veteran Yogyakarta (UPNVY)",
  "Universitas Pembangunan Nasional Veteran Jawa Timur (UPNVJT)",
  "Universitas Muhammadiyah Jakarta (UMJ)",
  "Universitas Muhammadiyah Prof. Dr. Hamka (UHAMKA)",
  "Universitas Muhammadiyah Yogyakarta (UMY)",
  "Universitas Muhammadiyah Malang (UMM)",
  "Universitas Muhammadiyah Surakarta (UMS)",
  "Universitas Islam Indonesia (UII)",
  "Universitas Pelita Harapan (UPH)",
  "Universitas Multimedia Nusantara (UMN)",
  "Universitas Bunda Mulia (UBM)",
  "Universitas Al-Azhar Indonesia (UAI)",
  "Universitas Budi Luhur",
  "Universitas Pamulang (UNPAM)",
  "Universitas Indraprasta PGRI (UNINDRA)",
  "Universitas Bakrie",
  "Universitas Paramadina",
  "Universitas YARSI",
  "Universitas Kristen Indonesia (UKI)",
  "Universitas Atma Jaya Jakarta",
  "Universitas Atma Jaya Yogyakarta",
  "Universitas Katolik Parahyangan (UNPAR)",
  "Universitas Kristen Maranatha",
  "Universitas Kristen Petra",
  "Universitas Surabaya (UBAYA)",
  "Universitas Dian Nuswantoro (UDINUS)",
  "Universitas Andalas (UNAND)",
  "Universitas Sriwijaya (UNSRI)",
  "Universitas Lampung (UNILA)",
  "Universitas Riau (UNRI)",
  "Universitas Jember (UNEJ)",
  "Universitas Jenderal Soedirman (UNSOED)",
  "Universitas Udayana (UNUD)",
  "Universitas Mataram (UNRAM)",
  "Universitas Syiah Kuala (USK)",
  "Universitas Lambung Mangkurat (ULM)",
  "Universitas Mulawarman (UNMUL)",
  "Universitas Sam Ratulangi (UNSRAT)",
  "Universitas Tanjungpura (UNTAN)",
  "Politeknik STMI Jakarta",
  "Politeknik APP Jakarta",
  "Politeknik AKA Bogor",
  "Politeknik Negeri Jakarta (PNJ)",
  "Politeknik Negeri Bandung (POLBAN)",
  "Politeknik Negeri Media Kreatif (Polimedia)",
  "Politeknik Negeri Semarang (POLINES)",
  "Politeknik Negeri Malang (POLINEMA)",
  "Politeknik Negeri Medan (POLMED)",
  "Politeknik Negeri Sriwijaya (POLSRI)",
  "Politeknik Negeri Batam (Polibatam)",
  "Politeknik Elektronika Negeri Surabaya (PENS)",
  "Politeknik Keuangan Negara STAN (PKN STAN)",
  "Politeknik Statistika STIS",
  "Politeknik Perkapalan Negeri Surabaya (PPNS)",
  "Politeknik Manufaktur Bandung (POLMAN)",
  "Politeknik Kesehatan Kemenkes Jakarta",
  "Institut Teknologi PLN (ITPLN)",
  "Institut Teknologi Kalimantan (ITK)",
  "Institut Teknologi Sumatera (ITERA)",
  "Institut Sains dan Teknologi Nasional (ISTN)",
  "Universitas Bina Sarana Informatika (UBSI)",
  "Universitas Sahid Jakarta",
  "Universitas Jayabaya",
  "Universitas Borobudur",
  "Universitas Krisnadwipayana (UNKRIS)",
  "Universitas Bhayangkara Jakarta Raya (UBHARA)",
  "Universitas Darma Persada (UNSADA)",
  "Universitas Muhammadiyah Tangerang (UMT)",
  "Universitas Islam As-Syafi'iyah (UIA)",
  "Universitas Persada Indonesia Y.A.I",
  "STIE Indonesia Banking School",
  "Perbanas Institute",
  "LSPR Institute of Communication and Business",
  "President University",
  "Swiss German University (SGU)",
  "Prasetiya Mulya University",
];

async function loadMoreIndonesianUniversities() {
  const existingLower = new Set();
  UNIVERSITIES = UNIVERSITIES.filter((u) => {
    const key = u.trim().toLowerCase();
    if (!key || existingLower.has(key)) return false;
    existingLower.add(key);
    return true;
  });

  const mergeList = (names) => {
    names.forEach((raw) => {
      const name =
        typeof raw === "string"
          ? raw.trim()
          : (raw?.nama_pt || raw?.nama || raw?.name || "").trim();

      if (name && !existingLower.has(name.toLowerCase())) {
        UNIVERSITIES.push(name);
        existingLower.add(name.toLowerCase());
      }
    });
  };

  try {
    const localRes = await fetch("./kampus.json");
    if (localRes.ok) {
      const localData = await localRes.json();
      if (Array.isArray(localData)) mergeList(localData);
    }
  } catch {}

  try {
    const res = await fetch(
      "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json"
    );
    if (res.ok) {
      const allData = await res.json();
      const indoNames = allData
        .filter((item) => item.country === "Indonesia")
        .map((item) => item.name);
      mergeList(indoNames);
    }
  } catch {}

  UNIVERSITIES.sort((a, b) => a.localeCompare(b, "en"));
}
loadMoreIndonesianUniversities();

// ===== APP STATE (REAL-TIME FROM FIRESTORE) =====
let currentAuthUser = null;
let activeUser = null;
let registeredAccounts = [];
let usersByUid = new Map();
let allVisits = [];
let activeNotifications = [];
let hasLoadedInitialNotifs = false;
const seenNotifIds = new Set();

let unsubUsers = null;
let unsubVisits = null;
let unsubNotifs = null;

let currentFilter = "all";
let searchQuery = "";
let currentGachaAccount = null;

// ===== DOM ELEMENTS =====
const onboardingView = document.getElementById("onboardingView");
const dashboardView = document.getElementById("dashboardView");
const authSubtitle = document.getElementById("authSubtitle");
const authLoadingStep = document.getElementById("authLoadingStep");
const googleAuthStep = document.getElementById("googleAuthStep");
const profileSetupStep = document.getElementById("profileSetupStep");
const btnGoogleSignIn = document.getElementById("btnGoogleSignIn");
const googleAuthError = document.getElementById("googleAuthError");
const signedEmailLabel = document.getElementById("signedEmailLabel");
const btnSwitchGoogleAccount = document.getElementById("btnSwitchGoogleAccount");

const onboardingForm = document.getElementById("onboardingForm");
const usernameInput = document.getElementById("usernameInput");
const nicknameInput = document.getElementById("nicknameInput");
const universityInput = document.getElementById("universityInput");
const universityDropdown = document.getElementById("universityDropdown");
const linkedinInput = document.getElementById("linkedinInput");
const formError = document.getElementById("formError");
const btnCreateProfile = document.getElementById("btnCreateProfile");

const avatarUploadTrigger = document.getElementById("avatarUploadTrigger");
const activeUserAvatar = document.getElementById("activeUserAvatar");
const activeUserHandle = document.getElementById("activeUserHandle");
const activeUserUniversity = document.getElementById("activeUserUniversity");
const activeUserRank = document.getElementById("activeUserRank");
const statVisits = document.getElementById("statVisits");
const statFollowed = document.getElementById("statFollowed");
const statTotal = document.getElementById("statTotal");

const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const mutualGrid = document.getElementById("mutualGrid");

const btnNotifications = document.getElementById("btnNotifications");
const notifBadge = document.getElementById("notifBadge");
const notificationsModal = document.getElementById("notificationsModal");
const notificationsList = document.getElementById("notificationsList");

const btnLeaderboard = document.getElementById("btnLeaderboard");
const btnProfileVisits = document.getElementById("btnProfileVisits");
const btnRandomMutual = document.getElementById("btnRandomMutual");
const btnEditAccount = document.getElementById("btnEditAccount");
const btnLogout = document.getElementById("btnLogout");

const editModal = document.getElementById("editModal");
const editAccountForm = document.getElementById("editAccountForm");
const editUsernameInput = document.getElementById("editUsernameInput");
const editLinkedinInput = document.getElementById("editLinkedinInput");
const editFormError = document.getElementById("editFormError");

const gachaModal = document.getElementById("gachaModal");
const gachaContent = document.getElementById("gachaContent");
const btnRerollGacha = document.getElementById("btnRerollGacha");
const btnGachaFollow = document.getElementById("btnGachaFollow");

const leaderboardModal = document.getElementById("leaderboardModal");
const leaderboardList = document.getElementById("leaderboardList");

const visitorsModal = document.getElementById("visitorsModal");
const visitorsSummary = document.getElementById("visitorsSummary");
const visitorsList = document.getElementById("visitorsList");

const toastEl = document.getElementById("toast");
let toastTimer = null;

// ===== UTILITIES =====
function sanitizeUsername(raw) {
  let clean = (raw || "").trim();
  clean = clean.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  clean = clean.split(/[/?#]/)[0];
  clean = clean.replace(/^@+/, "");
  clean = clean.replace(/\s+/g, "");
  return clean;
}

function isValidInstagramUsername(username) {
  return /^[a-zA-Z0-9._]{1,30}$/.test(username);
}

function buildInstagramUrl(username) {
  const safeName = username || "username";
  return `https://www.instagram.com/${safeName}/`;
}

function sanitizeLinkedinUsername(raw) {
  let clean = (raw || "").trim();
  if (/linkedin\.com\/in\//i.test(clean)) {
    clean = clean.replace(/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\//i, "");
    clean = clean.split(/[/?#]/)[0];
    return clean.trim();
  }
  clean = clean.replace(/^@+/, "").replace(/\s+/g, " ");
  return clean;
}

function isValidLinkedinUsername(input) {
  return /^[a-zA-Z0-9._,\-\s]{2,100}$/.test(input);
}

function buildLinkedinUrl(input) {
  const value = (input || "").trim();
  if (value.includes(" ")) {
    return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(value)}`;
  }
  return `https://www.linkedin.com/in/${encodeURIComponent(value)}/`;
}

function openInstagramPopup(url) {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }

  const width = 460;
  const height = 680;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

  const popup = window.open(
    url,
    "PeerlyIGPopup",
    `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );

  if (!popup || popup.closed || typeof popup.closed === "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    popup.focus();
  }
}

function formatTime(ts) {
  if (!ts) return "Just now";
  const date = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name) {
  return (name || "U").trim().slice(0, 2).toUpperCase();
}

const MALE_HAIR_LIST = Array.from(
  { length: 19 },
  (_, i) => `short${String(i + 1).padStart(2, "0")}`
);

const FEMALE_HAIR_LIST = Array.from(
  { length: 26 },
  (_, i) => `long${String(i + 1).padStart(2, "0")}`
);

const MALE_HAIRSTYLES = MALE_HAIR_LIST.join(",");
const FEMALE_HAIRSTYLES = FEMALE_HAIR_LIST.join(",");

let localDiceBear = null;

async function initLocalAvatarEngine() {
  try {
    const [{ createAvatar }, adventurerMod] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/@dicebear/core@9.2.2/+esm"),
      import("https://cdn.jsdelivr.net/npm/@dicebear/adventurer@9.2.2/+esm"),
    ]);
    localDiceBear = {
      createAvatar,
      style: adventurerMod.default || adventurerMod,
    };
    if (activeUser) {
      renderActiveUserBanner();
      renderMutualGrid();
    }
  } catch (err) {
    console.warn("Local DiceBear fallback to HTTP API:", err);
  }
}
initLocalAvatarEngine();

function buildAvatarUrl(acc) {
  const seed = acc.avatarSeed || acc.username || "user";
  const gender = acc.gender === "female" ? "female" : "male";

  if (localDiceBear) {
    const avatar = localDiceBear.createAvatar(localDiceBear.style, {
      seed,
      hair: gender === "female" ? FEMALE_HAIR_LIST : MALE_HAIR_LIST,
      backgroundColor: ["eef0f5"],
    });
    return avatar.toDataUri();
  }

  const hairParam = gender === "female" ? FEMALE_HAIRSTYLES : MALE_HAIRSTYLES;
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
    seed
  )}&hair=${hairParam}&backgroundColor=eef0f5`;
}

function createAvatarMarkup(acc) {
  const initials = getInitials(acc.nickname || acc.username);
  const avatarUrl = buildAvatarUrl(acc);
  return `<span>${initials}</span><img src="${avatarUrl}" alt="@${acc.username} avatar" onerror="this.style.display='none';" />`;
}

function createGenderBadgeMarkup(gender, isLarge = false) {
  const isFemale = gender === "female";
  const typeClass = isFemale ? "female" : "male";
  const sizeClass = isLarge ? "lg" : "";
  const iconSize = isLarge ? 14 : 12;
  const label = isFemale ? "Female" : "Male";

  const svgIcon = isFemale
    ? `<svg viewBox="0 0 24 24" width="${iconSize}" height="${iconSize}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
         <circle cx="12" cy="9" r="5.2"></circle>
         <path d="M12 14.2v7.3"></path>
         <path d="M8.8 18.2h6.4"></path>
       </svg>`
    : `<svg viewBox="0 0 24 24" width="${iconSize}" height="${iconSize}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
         <circle cx="9.8" cy="14.2" r="5.2"></circle>
         <path d="M13.5 10.5L19.5 4.5"></path>
         <path d="M14.5 4.5h5v5"></path>
       </svg>`;

  return `
    <span class="gender-badge ${typeClass} ${sizeClass}" title="${label}" aria-label="${label}">
      ${svgIcon}
    </span>
  `;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2400);
}

// ===== SEARCHABLE UNIVERSITY DROPDOWN =====
function loadCustomUniversities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_UNIV);
    const saved = raw ? JSON.parse(raw) : [];
    saved.forEach((name) => {
      if (!UNIVERSITIES.some((u) => u.toLowerCase() === name.toLowerCase())) {
        UNIVERSITIES.push(name);
      }
    });
  } catch {}
}
loadCustomUniversities();

function saveCustomUniversity(name) {
  if (!UNIVERSITIES.some((u) => u.toLowerCase() === name.toLowerCase())) {
    UNIVERSITIES.push(name);
    UNIVERSITIES.sort((a, b) => a.localeCompare(b, "en"));
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_UNIV);
      const saved = raw ? JSON.parse(raw) : [];
      saved.push(name);
      localStorage.setItem(STORAGE_KEYS.CUSTOM_UNIV, JSON.stringify(saved));
    } catch {}
  }
}

function renderUniversityOptions(keyword = "") {
  const raw = keyword.trim();
  const q = raw.toLowerCase();
  const filtered = UNIVERSITIES.filter((univ) => univ.toLowerCase().includes(q));

  universityDropdown.innerHTML = "";

  if (filtered.length > 0) {
    filtered.slice(0, 50).forEach((univ) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.dataset.univ = univ;
      li.textContent = univ;
      universityDropdown.appendChild(li);
    });
  } else if (raw) {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.dataset.customUniv = raw;
    li.textContent = `+ Use "${raw}"`;
    universityDropdown.appendChild(li);
  }

  universityDropdown.classList.remove("hidden");
}

universityInput.addEventListener("focus", () => {
  renderUniversityOptions(universityInput.value);
});

universityInput.addEventListener("input", () => {
  formError.textContent = "";
  renderUniversityOptions(universityInput.value);
});

universityDropdown.addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (!item) return;

  if (item.dataset.univ) {
    universityInput.value = item.dataset.univ;
  } else if (item.dataset.customUniv) {
    const customName = item.dataset.customUniv;
    saveCustomUniversity(customName);
    universityInput.value = customName;
  }

  universityDropdown.classList.add("hidden");
  formError.textContent = "";
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".dropdown-wrapper")) {
    universityDropdown.classList.add("hidden");
  }
});

// ===== FIRESTORE RELATIONSHIP HELPERS =====
function getActiveFollowedSet() {
  if (!activeUser || !Array.isArray(activeUser.following)) return new Set();
  return new Set(activeUser.following);
}

function isFollowingActiveUser(otherUid) {
  if (!activeUser) return false;
  const other = usersByUid.get(otherUid);
  return Array.isArray(other?.following) && other.following.includes(activeUser.uid);
}

function getFollowerCount(targetUid) {
  let count = 0;
  registeredAccounts.forEach((acc) => {
    if (acc.uid !== targetUid && Array.isArray(acc.following) && acc.following.includes(targetUid)) {
      count += 1;
    }
  });
  return count;
}

function getVisitData(targetUid) {
  const matching = allVisits
    .filter((v) => v.targetUid === targetUid)
    .sort((a, b) => (b.lastVisitedMs || 0) - (a.lastVisitedMs || 0));

  const total = matching.reduce((sum, v) => sum + (v.visitCount || 1), 0);
  return { total, visitors: matching };
}

async function setActiveFollowed(targetUid, shouldFollow) {
  if (!activeUser || !targetUid || targetUid === activeUser.uid) return;
  const set = getActiveFollowedSet();
  if (shouldFollow) {
    set.add(targetUid);
  } else {
    set.delete(targetUid);
  }

  await updateDoc(doc(db, "users", activeUser.uid), {
    following: [...set],
    updatedAt: serverTimestamp(),
  });
}

async function recordProfileVisit(targetUid) {
  if (!activeUser || !targetUid || targetUid === activeUser.uid) return;
  const visitId = `${targetUid}_${activeUser.uid}`;
  await setDoc(
    doc(db, "visits", visitId),
    {
      targetUid,
      visitorUid: activeUser.uid,
      visitCount: increment(1),
      lastVisited: serverTimestamp(),
    },
    { merge: true }
  );
}

async function addFollowNotification(targetUid, isFollowBack = false) {
  if (!activeUser || !targetUid || targetUid === activeUser.uid) return;
  const notifId = `${targetUid}_${activeUser.uid}`;
  await setDoc(doc(db, "notifications", notifId), {
    targetUid,
    fromUid: activeUser.uid,
    type: isFollowBack ? "follow_back" : "follow",
    read: false,
    createdAt: serverTimestamp(),
  });
}

async function addFollowNotification(targetUid, isFollowBack = false) {
  if (!activeUser || !targetUid || targetUid === activeUser.uid) return;
  const notifId = `${targetUid}_${activeUser.uid}`;
  await setDoc(doc(db, "notifications", notifId), {
    targetUid,
    fromUid: activeUser.uid,
    type: isFollowBack ? "follow_back" : "follow",
    read: false,
    createdAt: serverTimestamp(),
  });
  triggerServerPush(targetUid, isFollowBack);
}

async function removeFollowNotification(targetUid) {
  if (!activeUser || !targetUid) return;
  const notifId = `${targetUid}_${activeUser.uid}`;
  try {
    await deleteDoc(doc(db, "notifications", notifId));
  } catch {}
}

async function markAllNotificationsRead() {
  if (!activeUser) return;
  const unread = activeNotifications.filter((n) => !n.read);
  if (unread.length === 0) return;

  const batch = writeBatch(db);
  unread.forEach((n) => {
    batch.update(doc(db, "notifications", n.id), { read: true });
  });
  await batch.commit();
}

// ===== NATIVE APP BADGE & SYSTEM NOTIFICATIONS =====
function updateAppBadge(unreadCount) {
  if (!("setAppBadge" in navigator)) return;
  if (unreadCount > 0) {
    navigator.setAppBadge(unreadCount).catch(() => {});
  } else if ("clearAppBadge" in navigator) {
    navigator.clearAppBadge().catch(() => {});
  }
}

async function requestNotificationPermission() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

async function showSystemNotification(title, body) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const options = {
    body,
    icon: "./icon.svg",
    badge: "./icon.svg",
    vibrate: [120, 60, 120],
    tag: "peerly-follow-notif",
    renotify: true,
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && reg.showNotification) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch (err) {
    console.warn("System notification error:", err);
  }
}

async function registerPushToken() {
  if (!currentAuthUser || !FCM_VAPID_KEY || FCM_VAPID_KEY.startsWith("PASTE_")) return;
  try {
    const supported = await isMessagingSupported();
    if (!supported || !("serviceWorker" in navigator)) return;

    const granted = await requestNotificationPermission();
    if (!granted) return;

    const registration = await navigator.serviceWorker.ready;
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (token) {
      await updateDoc(doc(db, "users", currentAuthUser.uid), {
        fcmTokens: arrayUnion(token),
      });
    }
  } catch (err) {
    console.warn("FCM token registration skipped:", err);
  }
}

async function triggerServerPush(targetUid, isFollowBack = false) {
  if (!currentAuthUser || !targetUid || targetUid === currentAuthUser.uid) return;
  // Lewati saat tes di Live Server lokal karena /api hanya aktif di Vercel
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;

  try {
    const idToken = await currentAuthUser.getIdToken();
    await fetch("/api/send-push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        targetUid,
        type: isFollowBack ? "follow_back" : "follow",
      }),
    });
  } catch (err) {
    console.warn("Server push request failed:", err);
  }
}

// ===== REAL-TIME FIRESTORE LISTENERS =====
function detachFirestoreListeners() {
  if (unsubUsers) {
    unsubUsers();
    unsubUsers = null;
  }
  if (unsubVisits) {
    unsubVisits();
    unsubVisits = null;
  }
  if (unsubNotifs) {
    unsubNotifs();
    unsubNotifs = null;
  }
}

function attachFirestoreListeners(uid) {
  detachFirestoreListeners();

  unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
    const list = [];
    const map = new Map();

    snapshot.forEach((docSnap) => {
      const data = { uid: docSnap.id, ...docSnap.data() };
      list.push(data);
      map.set(docSnap.id, data);
    });

    list.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });

    registeredAccounts = list;
    usersByUid = map;
    activeUser = map.get(uid) || null;

    if (activeUser) {
      showDashboardView();
      renderActiveUserBanner();
      renderMutualGrid();
      if (!leaderboardModal.classList.contains("hidden")) renderLeaderboard();
      if (!visitorsModal.classList.contains("hidden")) renderVisitorsModal();
      if (!notificationsModal.classList.contains("hidden")) renderNotificationsModal();
    }
  });

  unsubVisits = onSnapshot(collection(db, "visits"), (snapshot) => {
    allVisits = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        lastVisitedMs: data.lastVisited?.toMillis?.() || Date.now(),
      };
    });

    if (activeUser) {
      renderActiveUserBanner();
      renderMutualGrid();
      if (!visitorsModal.classList.contains("hidden")) renderVisitorsModal();
      if (!leaderboardModal.classList.contains("hidden")) renderLeaderboard();
    }
  });

  hasLoadedInitialNotifs = false;
seenNotifIds.clear();

const notifQuery = query(
  collection(db, "notifications"),
  where("targetUid", "==", uid)
);
unsubNotifs = onSnapshot(notifQuery, (snapshot) => {
  activeNotifications = snapshot.docs
    .map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdMs: data.createdAt?.toMillis?.() || Date.now(),
      };
    })
    .sort((a, b) => b.createdMs - a.createdMs);

  if (!hasLoadedInitialNotifs) {
    activeNotifications.forEach((n) => seenNotifIds.add(n.id));
    hasLoadedInitialNotifs = true;
  } else {
    activeNotifications.forEach((n) => {
      if (!seenNotifIds.has(n.id) && !n.read) {
        seenNotifIds.add(n.id);
        const sender = usersByUid.get(n.fromUid);
        const senderLabel = sender
          ? `${sender.nickname} (@${sender.username})`
          : "Someone";
        const bodyText =
          n.type === "follow_back"
            ? `${senderLabel} followed you back on Peerly!`
            : `${senderLabel} started following your account!`;
        showSystemNotification("Peerly", bodyText);
      }
    });
  }

  const unreadCount = activeNotifications.filter((n) => !n.read).length;
  updateAppBadge(unreadCount);

  if (activeUser) {
    renderActiveUserBanner();
    if (!notificationsModal.classList.contains("hidden")) {
      renderNotificationsModal();
    }
  }
});
}

// ===== VIEW CONTROLLERS =====
function showAuthLoading() {
  onboardingView.classList.remove("hidden");
  dashboardView.classList.add("hidden");
  authLoadingStep.classList.remove("hidden");
  googleAuthStep.classList.add("hidden");
  profileSetupStep.classList.add("hidden");
  authSubtitle.textContent = "Connect with peers across Instagram & LinkedIn";
}

function showGoogleSignInStep() {
  onboardingView.classList.remove("hidden");
  dashboardView.classList.add("hidden");
  authLoadingStep.classList.add("hidden");
  googleAuthStep.classList.remove("hidden");
  profileSetupStep.classList.add("hidden");
  googleAuthError.textContent = "";
  authSubtitle.textContent = "Sign in with Google to start connecting";
}

function showProfileSetupStep(firebaseUser) {
  onboardingView.classList.remove("hidden");
  dashboardView.classList.add("hidden");
  authLoadingStep.classList.add("hidden");
  googleAuthStep.classList.add("hidden");
  profileSetupStep.classList.remove("hidden");

  authSubtitle.textContent = "Complete your Peerly profile to join";
  signedEmailLabel.textContent = firebaseUser.email || "Signed in with Google";
  if (!nicknameInput.value && firebaseUser.displayName) {
    nicknameInput.value = firebaseUser.displayName.split(" ")[0];
  }
  formError.textContent = "";
}

function showDashboardView() {
  onboardingView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
}

// ===== FIREBASE AUTH LISTENER =====
onAuthStateChanged(auth, async (user) => {
  currentAuthUser = user;

  if (!user) {
    detachFirestoreListeners();
    activeUser = null;
    registeredAccounts = [];
    usersByUid = new Map();
    allVisits = [];
    activeNotifications = [];
    usernameInput.value = "";
    nicknameInput.value = "";
    universityInput.value = "";
    linkedinInput.value = "";
    document.querySelectorAll('input[name="gender"]').forEach((el) => (el.checked = false));
    showGoogleSignInStep();
    return;
  }

  showAuthLoading();

  try {
    const userDocSnap = await getDoc(doc(db, "users", user.uid));
    if (userDocSnap.exists()) {
      activeUser = { uid: user.uid, ...userDocSnap.data() };
      attachFirestoreListeners(user.uid);
      showDashboardView();
      if ("Notification" in window && Notification.permission === "granted") {
        registerPushToken();
      }
    } else {
      showProfileSetupStep(user);
    }
  } catch (err) {
    console.error("Auth init error:", err);
    showGoogleSignInStep();
    googleAuthError.textContent =
      "Failed to connect to Firebase. Check your firebaseConfig and Firestore Rules.";
  }
});

// ===== GOOGLE SIGN-IN & SWITCH ACCOUNT =====
btnGoogleSignIn.addEventListener("click", async () => {
  googleAuthError.textContent = "";
  btnGoogleSignIn.disabled = true;

  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    if (err.code !== "auth/popup-closed-by-user") {
      googleAuthError.textContent = "Google Sign-In failed. Please try again.";
    }
  } finally {
    btnGoogleSignIn.disabled = false;
  }
});

btnSwitchGoogleAccount.addEventListener("click", async () => {
  await signOut(auth);
});

// ===== UI RENDERING =====
function getAllAccounts() {
  return registeredAccounts.map((acc) => ({
    ...acc,
    isSelf: activeUser ? acc.uid === activeUser.uid : false,
  }));
}

function getRankedAccounts() {
  return getAllAccounts()
    .map((acc) => ({
      ...acc,
      followersCount: getFollowerCount(acc.uid),
      visitsCount: getVisitData(acc.uid).total,
    }))
    .sort((a, b) => {
      if (b.followersCount !== a.followersCount) return b.followersCount - a.followersCount;
      return b.visitsCount - a.visitsCount;
    });
}

function renderActiveUserBanner() {
  if (!activeUser) return;

  activeUserAvatar.innerHTML = createAvatarMarkup(activeUser);
  document.getElementById("activeUserGenderBadge").innerHTML = createGenderBadgeMarkup(
    activeUser.gender,
    true
  );
  activeUserHandle.textContent = `Helo! ${activeUser.nickname}`;
  activeUserUniversity.textContent = activeUser.university;

  const rankedAccounts = getRankedAccounts();
  const myRankIndex = rankedAccounts.findIndex((a) => a.uid === activeUser.uid);
  const myRank = myRankIndex >= 0 ? myRankIndex + 1 : rankedAccounts.length;
  const rankIcon = myRank === 1 ? "solar:crown-bold" : "solar:cup-star-bold";

  activeUserRank.className = `user-rank-badge ${myRank <= 3 ? `rank-${myRank}` : ""}`;
  activeUserRank.innerHTML = `
    <iconify-icon icon="${rankIcon}" width="14"></iconify-icon>
    <span>Rank #${myRank} of ${rankedAccounts.length} on Leaderboard</span>
  `;

  const followedSet = getActiveFollowedSet();
  const allAccounts = getAllAccounts();
  const otherAccounts = allAccounts.filter((a) => !a.isSelf);
  const validFollowedCount = otherAccounts.filter((a) => followedSet.has(a.uid)).length;
  const myVisits = getVisitData(activeUser.uid);

  statVisits.textContent = myVisits.total;
  statFollowed.textContent = validFollowedCount;
  statTotal.textContent = allAccounts.length;

  const unreadCount = activeNotifications.filter((n) => !n.read).length;
  if (unreadCount > 0) {
    notifBadge.textContent = unreadCount;
    notifBadge.classList.remove("hidden");
  } else {
    notifBadge.classList.add("hidden");
  }
}

function renderMutualGrid() {
  if (!activeUser) return;

  const followedSet = getActiveFollowedSet();
  const accounts = getAllAccounts().filter((acc) => {
    const matchesSearch =
      acc.username.toLowerCase().includes(searchQuery) ||
      acc.nickname.toLowerCase().includes(searchQuery) ||
      acc.university.toLowerCase().includes(searchQuery);

    if (!matchesSearch) return false;
    const isFollowed = followedSet.has(acc.uid);
    if (currentFilter === "followed") return !acc.isSelf && isFollowed;
    if (currentFilter === "unfollowed") return !acc.isSelf && !isFollowed;
    return true;
  });

  if (accounts.length === 0) {
    mutualGrid.innerHTML = `
      <div class="empty-state">
        No registered accounts found for this filter yet.
      </div>
    `;
    return;
  }

  mutualGrid.innerHTML = accounts
    .map((acc) => {
      const igUrl = buildInstagramUrl(acc.username);
      const isFollowed = followedSet.has(acc.uid);
      const followsMe = !acc.isSelf && isFollowingActiveUser(acc.uid);
      const isMutual = isFollowed && followsMe;
      const followersCount = getFollowerCount(acc.uid);
      const visitsCount = getVisitData(acc.uid).total;

      const linkedinBtn = acc.linkedin
        ? `
          <a
            href="${buildLinkedinUrl(acc.linkedin)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-linkedin"
            title="Open LinkedIn Profile"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
            </svg>
          </a>
        `
        : "";

      const followLabel = acc.isSelf
        ? `<iconify-icon icon="solar:user-circle-linear" width="16"></iconify-icon> Open My Profile`
        : isMutual
        ? `
          <span class="label-default">
            <iconify-icon icon="solar:users-group-two-rounded-bold" width="16"></iconify-icon> Mutual
          </span>
          <span class="label-hover">
            <iconify-icon icon="solar:close-circle-linear" width="16"></iconify-icon> Unfollow
          </span>
        `
        : isFollowed
        ? `
          <span class="label-default">
            <iconify-icon icon="solar:check-circle-bold" width="16"></iconify-icon> Followed
          </span>
          <span class="label-hover">
            <iconify-icon icon="solar:close-circle-linear" width="16"></iconify-icon> Unfollow
          </span>
        `
        : followsMe
        ? `<iconify-icon icon="solar:user-plus-bold" width="16"></iconify-icon> Follow Back`
        : `<iconify-icon icon="solar:user-plus-linear" width="16"></iconify-icon> Follow on Instagram`;

      const followBtnClass =
        isFollowed && !acc.isSelf
          ? "followed"
          : followsMe && !acc.isSelf
          ? "follow-back-card"
          : "";

      return `
        <article class="mutual-card ${acc.isSelf ? "is-self" : ""}">
          <div class="card-top">
            <div class="avatar-wrap">
              <div class="avatar-circle">
                ${createAvatarMarkup(acc)}
              </div>
              ${createGenderBadgeMarkup(acc.gender)}
            </div>
            <div class="card-identity">
              <div class="card-handle">${acc.nickname} <span style="opacity:0.7;font-weight:500;">@${acc.username}</span></div>
              <div class="card-tag">
                <iconify-icon icon="solar:square-academic-cap-linear" width="15"></iconify-icon>
                <span>${acc.university}</span>
              </div>
            </div>
          </div>

          <div class="card-metrics">
            <span class="metric-item">
              <iconify-icon icon="solar:users-group-rounded-linear" width="15"></iconify-icon>
              <strong>${followersCount}</strong> Followers
            </span>
            <span class="metric-item">
              <iconify-icon icon="solar:eye-linear" width="15"></iconify-icon>
              <strong>${visitsCount}</strong> Visits
            </span>
          </div>

          <div class="card-actions">
            <a
              href="${igUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-follow ${followBtnClass}"
              data-follow-uid="${acc.uid}"
              data-self="${acc.isSelf}"
            >
              ${followLabel}
            </a>
            ${linkedinBtn}
            <button
              type="button"
              class="btn-copy"
              title="Copy Instagram Link"
              data-copy="${igUrl}"
            >
              <iconify-icon icon="solar:copy-linear" width="18"></iconify-icon>
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

// ===== LEADERBOARD MODAL =====
function renderLeaderboard() {
  const ranked = getRankedAccounts();

  if (ranked.length === 0) {
    leaderboardList.innerHTML = `<div class="visitors-empty">No accounts registered yet.</div>`;
    return;
  }

  leaderboardList.innerHTML = ranked
    .map((acc, index) => {
      const rank = index + 1;
      const rankClass = rank <= 3 ? `rank-${rank}` : "";
      const rankContent =
        rank === 1
          ? `<iconify-icon icon="solar:crown-bold" width="16"></iconify-icon>`
          : `#${rank}`;

      return `
        <div class="leaderboard-item ${acc.isSelf ? "is-self" : ""}">
          <div class="rank-badge ${rankClass}">${rankContent}</div>
          <div class="avatar-wrap">
            <div class="avatar-circle">${createAvatarMarkup(acc)}</div>
            ${createGenderBadgeMarkup(acc.gender)}
          </div>
          <div class="lb-info">
            <div class="lb-name">${acc.nickname} <span style="opacity:0.7;font-weight:500;">@${acc.username}</span></div>
            <div class="lb-sub">${acc.university}</div>
          </div>
          <div class="lb-score" title="${acc.followersCount} Followers">
            <iconify-icon icon="solar:users-group-rounded-bold" width="15"></iconify-icon>
            <span>${acc.followersCount}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

btnLeaderboard.addEventListener("click", () => {
  renderLeaderboard();
  leaderboardModal.classList.remove("hidden");
});

activeUserRank.addEventListener("click", () => {
  renderLeaderboard();
  leaderboardModal.classList.remove("hidden");
});

// ===== PROFILE VISITORS MODAL =====
function renderVisitorsModal() {
  if (!activeUser) return;
  const data = getVisitData(activeUser.uid);
  const validVisitors = data.visitors
    .map((v) => ({ ...v, profile: usersByUid.get(v.visitorUid) }))
    .filter((v) => v.profile);

  const uniqueCount = validVisitors.length;
  visitorsSummary.textContent = `Your profile has been visited ${data.total} time${
    data.total === 1 ? "" : "s"
  } by ${uniqueCount} unique account${uniqueCount === 1 ? "" : "s"}.`;

  if (validVisitors.length === 0) {
    visitorsList.innerHTML = `
      <div class="visitors-empty">
        No one has visited your profile yet. Share Peerly so others can discover and follow your account!
      </div>
    `;
    return;
  }

  visitorsList.innerHTML = validVisitors
    .map(({ profile, visitCount, lastVisited }) => `
      <div class="leaderboard-item">
        <div class="avatar-wrap">
          <div class="avatar-circle">${createAvatarMarkup(profile)}</div>
          ${createGenderBadgeMarkup(profile.gender)}
        </div>
        <div class="lb-info">
          <div class="lb-name">${profile.nickname} <span style="opacity:0.7;font-weight:500;">@${profile.username}</span></div>
          <div class="lb-sub">${profile.university} • Last seen ${formatTime(lastVisited)}</div>
        </div>
        <div class="lb-score" title="Total visits from this user">
          <iconify-icon icon="solar:eye-linear" width="15"></iconify-icon>
          <span>${visitCount || 1}x</span>
        </div>
      </div>
    `)
    .join("");
}

btnProfileVisits.addEventListener("click", () => {
  renderVisitorsModal();
  visitorsModal.classList.remove("hidden");
});

// ===== NOTIFICATIONS MODAL =====
function renderNotificationsModal() {
  const followedSet = getActiveFollowedSet();
  const validItems = activeNotifications
    .map((n) => ({ ...n, sender: usersByUid.get(n.fromUid) }))
    .filter((n) => n.sender);

  if (validItems.length === 0) {
    notificationsList.innerHTML = `
      <div class="visitors-empty">
        No notifications yet. When someone follows your account, it will appear here.
      </div>
    `;
    return;
  }

  notificationsList.innerHTML = validItems
    .map((n) => {
      const { sender } = n;
      const alreadyFollowedBack = followedSet.has(sender.uid);
      const messageText =
        n.type === "follow_back"
          ? "followed you back"
          : "started following your account";

      const actionHtml = alreadyFollowedBack
        ? `
          <span class="pill-mutual">
            <iconify-icon icon="solar:check-circle-bold" width="15"></iconify-icon>
            <span>Mutual</span>
          </span>
        `
        : `
          <button
            type="button"
            class="btn-follow-back"
            data-follback-uid="${sender.uid}"
          >
            <iconify-icon icon="solar:user-plus-bold" width="15"></iconify-icon>
            <span>Follow Back</span>
          </button>
        `;

      return `
        <div class="notif-item ${n.read ? "" : "unread"}">
          <div class="avatar-wrap">
            <div class="avatar-circle">${createAvatarMarkup(sender)}</div>
            ${createGenderBadgeMarkup(sender.gender)}
          </div>
          <div class="lb-info">
            <div class="lb-name">${sender.nickname} <span style="opacity:0.7;font-weight:500;">@${sender.username}</span></div>
            <div class="lb-sub">${messageText} • ${formatTime(n.createdAt)}</div>
          </div>
          ${actionHtml}
        </div>
      `;
    })
    .join("");
}

btnNotifications.addEventListener("click", async () => {
  registerPushToken();
  renderNotificationsModal();
  notificationsModal.classList.remove("hidden");
  await markAllNotificationsRead();
  updateAppBadge(0);
});

notificationsList.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-follback-uid]");
  if (!btn) return;

  const targetUid = btn.dataset.follbackUid;
  const targetUser = usersByUid.get(targetUid);
  if (!targetUser) return;

  const igUrl = buildInstagramUrl(targetUser.username);
  openInstagramPopup(igUrl);

  await setActiveFollowed(targetUid, true);
  await recordProfileVisit(targetUid);
  await addFollowNotification(targetUid, true);
  showToast(`Followed @${targetUser.username} back!`);
});

// ===== EVENT LISTENERS: PROFILE SETUP FORM =====
usernameInput.addEventListener("input", () => {
  formError.textContent = "";
});

nicknameInput.addEventListener("input", () => {
  formError.textContent = "";
});

onboardingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentAuthUser) return;

  const cleanedUsername = sanitizeUsername(usernameInput.value);
  const nickname = nicknameInput.value.trim();
  const university = universityInput.value.trim();
  const cleanedLinkedin = sanitizeLinkedinUsername(linkedinInput.value);
  const gender = document.querySelector('input[name="gender"]:checked')?.value || "";

  if (!cleanedUsername) {
    formError.textContent = "Instagram username is required.";
    return;
  }

  if (!isValidInstagramUsername(cleanedUsername)) {
    formError.textContent = "Username may only contain letters, numbers, periods (.), or underscores (_).";
    return;
  }

  if (!nickname) {
    formError.textContent = "Nickname is required.";
    return;
  }

  if (!university) {
    formError.textContent = "Please select or enter your university.";
    return;
  }

  if (cleanedLinkedin && !isValidLinkedinUsername(cleanedLinkedin)) {
    formError.textContent = "Invalid LinkedIn format.";
    return;
  }

  if (!gender) {
    formError.textContent = "Please select your gender.";
    return;
  }

  btnCreateProfile.disabled = true;
  try {
    const newProfile = {
      uid: currentAuthUser.uid,
      email: currentAuthUser.email || "",
      username: cleanedUsername,
      usernameLower: cleanedUsername.toLowerCase(),
      nickname,
      university,
      linkedin: cleanedLinkedin,
      gender,
      avatarSeed: `${cleanedUsername}-${gender}`,
      following: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, "users", currentAuthUser.uid), newProfile);
    activeUser = newProfile;
    attachFirestoreListeners(currentAuthUser.uid);
    showDashboardView();
    showToast(`Helo! ${nickname}`);
  } catch (err) {
    console.error("Create profile error:", err);
    formError.textContent = "Failed to save profile. Please try again.";
  } finally {
    btnCreateProfile.disabled = false;
  }
});

// ===== EVENT LISTENERS: DASHBOARD =====
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderMutualGrid();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderMutualGrid();
  });
});

mutualGrid.addEventListener("click", async (e) => {
  const followLink = e.target.closest("[data-follow-uid]");
  if (followLink) {
    e.preventDefault();
    const targetUid = followLink.dataset.followUid;
    const isSelf = followLink.dataset.self === "true";
    const targetUser = usersByUid.get(targetUid);
    if (!targetUser) return;

    const igUrl = buildInstagramUrl(targetUser.username);
    if (isSelf) {
      openInstagramPopup(igUrl);
      return;
    }

    const followedSet = getActiveFollowedSet();
    if (followedSet.has(targetUid)) {
      await setActiveFollowed(targetUid, false);
      await removeFollowNotification(targetUid);
      showToast(`Unmarked @${targetUser.username}`);
    } else {
      const isFollback = isFollowingActiveUser(targetUid);
      openInstagramPopup(igUrl);
      await setActiveFollowed(targetUid, true);
      await recordProfileVisit(targetUid);
      await addFollowNotification(targetUid, isFollback);
      showToast(
        isFollback
          ? `Followed @${targetUser.username} back!`
          : `Opening @${targetUser.username} in popup...`
      );
    }
    return;
  }

  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) {
    const linkToCopy = copyBtn.dataset.copy;
    navigator.clipboard
      .writeText(linkToCopy)
      .then(() => showToast("Instagram link copied!"))
      .catch(() => showToast("Failed to copy link."));
  }
});

// ===== UPDATE ACCOUNT MODAL =====
btnEditAccount.addEventListener("click", () => {
  if (!activeUser) return;
  editUsernameInput.value = activeUser.username;
  editLinkedinInput.value = activeUser.linkedin || "";
  editFormError.textContent = "";
  editModal.classList.remove("hidden");
  editUsernameInput.focus();
});

editUsernameInput.addEventListener("input", () => {
  editFormError.textContent = "";
});

editAccountForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser) return;

  const cleaned = sanitizeUsername(editUsernameInput.value);
  const cleanedLinkedin = sanitizeLinkedinUsername(editLinkedinInput.value);

  if (!cleaned) {
    editFormError.textContent = "Username cannot be empty.";
    return;
  }

  if (!isValidInstagramUsername(cleaned)) {
    editFormError.textContent = "Invalid Instagram username format.";
    return;
  }

  if (cleanedLinkedin && !isValidLinkedinUsername(cleanedLinkedin)) {
    editFormError.textContent = "Invalid LinkedIn format.";
    return;
  }

  const duplicate = registeredAccounts.some(
    (acc) => acc.uid !== activeUser.uid && acc.username.toLowerCase() === cleaned.toLowerCase()
  );
  if (duplicate) {
    editFormError.textContent = "This Instagram username is already registered.";
    return;
  }

  try {
    await updateDoc(doc(db, "users", activeUser.uid), {
      username: cleaned,
      usernameLower: cleaned.toLowerCase(),
      linkedin: cleanedLinkedin,
      updatedAt: serverTimestamp(),
    });
    editModal.classList.add("hidden");
    showToast(`Profile updated to @${cleaned}`);
  } catch (err) {
    console.error("Update error:", err);
    editFormError.textContent = "Failed to update profile. Please try again.";
  }
});

// ===== RANDOM MUTUAL MODAL =====
function rollRandomMutual() {
  const followedSet = getActiveFollowedSet();
  const candidates = getAllAccounts().filter((a) => !a.isSelf);

  if (candidates.length === 0) {
    showToast("No other registered accounts yet.");
    return false;
  }

  const unfollowed = candidates.filter((a) => !followedSet.has(a.uid));
  if (unfollowed.length === 0) {
    gachaModal.classList.add("hidden");
    showToast("You have already followed all accounts!");
    return false;
  }

  const pool =
    unfollowed.length > 1 && currentGachaAccount
      ? unfollowed.filter((a) => a.uid !== currentGachaAccount.uid)
      : unfollowed;

  currentGachaAccount = pool[Math.floor(Math.random() * pool.length)];
  const igUrl = buildInstagramUrl(currentGachaAccount.username);

  gachaContent.innerHTML = `
    <div class="avatar-wrap">
      <div class="avatar-circle lg">
        ${createAvatarMarkup(currentGachaAccount)}
      </div>
      ${createGenderBadgeMarkup(currentGachaAccount.gender, true)}
    </div>
    <h4>${currentGachaAccount.nickname} (@${currentGachaAccount.username})</h4>
    <p class="card-tag">
      <iconify-icon icon="solar:square-academic-cap-linear" width="15"></iconify-icon>
      <span>${currentGachaAccount.university}</span>
    </p>
  `;

  btnGachaFollow.href = igUrl;
  return true;
}

btnRandomMutual.addEventListener("click", () => {
  if (rollRandomMutual()) {
    gachaModal.classList.remove("hidden");
  }
});

btnRerollGacha.addEventListener("click", rollRandomMutual);

btnGachaFollow.addEventListener("click", async (e) => {
  if (!currentGachaAccount) return;
  e.preventDefault();

  const target = currentGachaAccount;
  const igUrl = buildInstagramUrl(target.username);
  const isFollback = isFollowingActiveUser(target.uid);

  gachaModal.classList.add("hidden");
  openInstagramPopup(igUrl);

  await setActiveFollowed(target.uid, true);
  await recordProfileVisit(target.uid);
  await addFollowNotification(target.uid, isFollback);
  showToast(`Opening @${target.username} in popup...`);
});

// ===== REGENERATE AVATAR =====
avatarUploadTrigger.addEventListener("click", async () => {
  if (!activeUser) return;
  const newSeed = `${activeUser.username}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  activeUser.avatarSeed = newSeed;
  const selfInList = registeredAccounts.find((a) => a.uid === activeUser.uid);
  if (selfInList) selfInList.avatarSeed = newSeed;
  renderActiveUserBanner();
  renderMutualGrid();
  showToast("New avatar generated!");

  try {
    await updateDoc(doc(db, "users", activeUser.uid), {
      avatarSeed: newSeed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to save avatar seed:", err);
  }
});

// ===== CLOSE MODALS & LOG OUT =====
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).classList.add("hidden");
  });
});

[editModal, gachaModal, leaderboardModal, visitorsModal, notificationsModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

btnLogout.addEventListener("click", async () => {
  await signOut(auth);
  showToast("Successfully logged out.");
});

// ===== PWA INSTALL & SERVICE WORKER =====
const btnInstallApp = document.getElementById("btnInstallApp");
let deferredInstallPrompt = null;

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => console.warn("Service worker registration failed:", err));
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (btnInstallApp) {
    btnInstallApp.classList.remove("hidden");
  }
});

if (btnInstallApp) {
  btnInstallApp.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === "accepted") {
      btnInstallApp.classList.add("hidden");
      showToast("Installing Peerly...");
    }
    deferredInstallPrompt = null;
  });
}

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (btnInstallApp) {
    btnInstallApp.classList.add("hidden");
  }
  showToast("Peerly installed on your device!");
});