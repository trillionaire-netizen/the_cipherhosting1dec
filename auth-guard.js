// auth-guard.js — import this in every protected student page
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDAAUfOXKACQRsBN_oXrxTrLkJsMEjp-1o",
  authDomain: "cipher-bdfdc.firebaseapp.com",
  databaseURL: "https://cipher-bdfdc-default-rtdb.firebaseio.com",
  projectId: "cipher-bdfdc",
  storageBucket: "cipher-bdfdc.firebasestorage.app",
  messagingSenderId: "179323811306",
  appId: "1:179323811306:web:38aabade824a6236c4ae93",
  measurementId: "G-8TDQS0XZLQ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const keyOf = (email) => email.trim().toLowerCase().replace(/\./g, ',');

/**
 * Restores Firebase session, verifies the email is confirmed, and checks
 * that the student has been approved by the admin in `students/`.
 */
export function requireApproved(onReady, onFail = (m) => alert(m)) {
  let done = false;
  const fail = (msg) => { if (done) return; done = true; console.error(msg); onFail(msg); };

  setTimeout(() => fail("Timed out while checking access. Check your internet connection and Firebase Realtime Database rules."), 10000);

  onAuthStateChanged(auth, async (user) => {
    if (done) return;
    if (!user) {
      done = true;
      window.location.replace("login.html");
      return;
    }

    try {
      await user.reload();
      const snap = await get(ref(db, "students/" + keyOf(user.email)));
      if (done) return;

      const data = snap.exists() ? snap.val() : {};
      const approved = data.paid === true || data.status === "approved";

      // Block unverified emails unless manually enrolled by admin
      if (!user.emailVerified && !approved) {
        done = true;
        window.location.replace("login.html");
        return;
      }

      done = true;
      if (!approved) {
        window.location.replace("payment.html");
        return;
      }

      onReady({ user, data });
    } catch (err) {
      fail("Could not verify your access: " + (err.code || err.message));
    }
  });
}

export async function logout() {
  await signOut(auth);
  window.location.replace("login.html");
}