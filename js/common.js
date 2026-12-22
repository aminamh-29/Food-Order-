// Shared by every page: helpers, cart, and the data layer (Firebase or local demo).
const $ = s => document.querySelector(s);
const money = n => SHOP.currency + n;
const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const picture = m => m.photo ? `<img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.name)}">` : ART.draw(m.art || "roll");

// ---------- daily offers ----------
// An item can carry offerPrice plus offerDays (0 = Sunday ... 6 = Saturday; none ticked = every day).
// The day is the cafe's (India) day, whatever the customer's device is set to.
const shopDay = () => new Date(Date.now() + 5.5 * 3600000).getUTCDay();
const withOffer = m => m.offerPrice > 0 && m.offerPrice < m.price && (!m.offerDays?.length || m.offerDays.includes(shopDay()))
  ? { ...m, price: m.offerPrice, was: m.price } : m;
const priceHtml = m => m.was ? `<s>${money(m.was)}</s> ${money(m.price)}` : money(m.price);

const addButton = m => m.available === false
  ? `<button type="button" class="btn small" disabled>Sold out</button>`
  : `<button type="button" class="btn small" data-add="${escapeHtml(m.id)}">Add to Cart</button>`;
const offerCard = m => `
    <article class="offer">
      <span class="off-tag">${Math.round((1 - m.price / m.was) * 100) || 1}% off</span>
      <div class="pic">${picture(m)}</div>
      <h4>${escapeHtml(m.name)}</h4>
      <p class="offer-price">${priceHtml(m)}</p>
      ${addButton(m)}
    </article>`;

// ---------- "added to cart" notice ----------
let toastTimer;
function toast(html, kind) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.className = "toast" + (kind ? " " + kind : "");
  el.setAttribute("role", kind === "error" ? "alert" : "status");
  el.innerHTML = html;
  void el.offsetWidth; // restart the transition if it is already showing
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), kind === "error" ? 6000 : 2800);
}
// A short message in the site's own style: notify("Saved") or notify("Could not save", "error").
function notify(msg, kind = "success") {
  toast(`<span class="tick">${kind === "error" ? "!" : "✓"}</span><span>${escapeHtml(msg)}</span>`, kind);
}
// Put a button into (or out of) a "working" state with a spinner, so it can't be pressed twice.
function busy(btn, on, text) {
  if (!btn) return;
  if (on) {
    if (!btn.classList.contains("busy")) btn.dataset.label = btn.textContent;
    btn.classList.add("busy"); btn.disabled = true; btn.setAttribute("aria-busy", "true");
    if (text) btn.textContent = text;
  } else {
    btn.classList.remove("busy"); btn.disabled = false; btn.removeAttribute("aria-busy");
    if (btn.dataset.label) btn.textContent = btn.dataset.label;
  }
}
const addedToast = m => {
  const n = Cart.count();
  toast(`<span class="tick" aria-hidden="true">✓</span><span><b>${escapeHtml(m.name)}</b> added to your cart<br><small>${n} item${n === 1 ? "" : "s"} in cart</small></span><a href="cart.html">View cart</a>`);
};

// ---------- cart (kept in the browser; { itemId: quantity }) ----------
const Cart = {
  get() {
    try {
      const c = JSON.parse(localStorage.getItem("frc-cart")) || {};
      return Object.fromEntries(Object.entries(c).filter(([, q]) => q > 0));
    } catch { return {}; }
  },
  save(c) { localStorage.setItem("frc-cart", JSON.stringify(c)); Cart.badge(); },
  change(id, delta) {
    const c = Cart.get(), q = (c[id] || 0) + delta;
    if (q > 0) c[id] = Math.min(q, 99); else delete c[id];
    Cart.save(c);
  },
  remove(id) { const c = Cart.get(); delete c[id]; Cart.save(c); },
  clear() { localStorage.removeItem("frc-cart"); Cart.badge(); },
  count: () => Object.values(Cart.get()).reduce((t, q) => t + q, 0),
  badge() { document.querySelectorAll("[data-cart-count]").forEach(el => el.textContent = Cart.count()); },
  // Lines for items still on the menu and in stock, plus totals.
  lines(menu) {
    const byId = Object.fromEntries(menu.map(m => [m.id, m]));
    const lines = Object.entries(Cart.get())
      .filter(([id]) => byId[id] && byId[id].available !== false)
      .map(([id, qty]) => ({ item: byId[id], qty }));
    const subtotal = lines.reduce((t, l) => t + l.item.price * l.qty, 0);
    const deliveryFee = !subtotal || subtotal >= SHOP.freeAbove ? 0 : SHOP.deliveryFee;
    return { lines, subtotal, deliveryFee, total: subtotal + deliveryFee };
  }
};

// ---------- data layer ----------
// Firebase (free Spark plan) when FIREBASE_CONFIG is filled in, otherwise a
// browser-only demo mode so the site can be tried before setup.
const Store = (() => {
  const live = !!(FIREBASE_CONFIG.apiKey && window.firebase);
  let db, auth;
  if (live) {
    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.firestore();
    if (firebase.auth) auth = firebase.auth();
  }
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const authListeners = [];
  const byPos = (a, b) => (a.pos ?? 0) - (b.pos ?? 0);

  const S = {
    live,
    usingDefaults: false,
    DEMO_PASSWORD: "demo123",

    // Customers get today's prices; the admin page passes raw = true to edit the stored ones.
    async getMenu(raw) {
      let items;
      if (live) items = (await db.collection("menu").get()).docs.map(d => ({ ...d.data(), id: d.id }));
      else items = read("frc-menu", []);
      S.usingDefaults = !items.length;
      const list = S.usingDefaults ? DEFAULT_MENU.map((m, i) => ({ ...m, pos: i })) : items.sort(byPos);
      return raw ? list : list.map(withOffer);
    },
    async saveMenuItem(item) {
      if (live) return db.collection("menu").doc(item.id).set(item);
      const items = read("frc-menu", []).filter(m => m.id !== item.id);
      write("frc-menu", [...items, item]);
    },
    async deleteMenuItem(id) {
      if (live) return db.collection("menu").doc(id).delete();
      write("frc-menu", read("frc-menu", []).filter(m => m.id !== id));
    },
    async seedMenu() {
      const items = DEFAULT_MENU.map((m, i) => ({ ...m, pos: i, available: true }));
      if (live) {
        const batch = db.batch();
        items.forEach(m => batch.set(db.collection("menu").doc(m.id), m));
        return batch.commit();
      }
      write("frc-menu", items);
    },

    async saveOrder(order) {
      if (live) return db.collection("orders").doc(order.id)
        .set({ ...order, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      write("frc-orders", [{ ...order, createdAt: Date.now() }, ...read("frc-orders", [])]);
    },
    // Calls cb(orders) now and on every change. Returns an unsubscribe function.
    watchOrders(cb, onError) {
      if (live) {
        return db.collection("orders").orderBy("createdAt", "desc").limit(300).onSnapshot(
          snap => cb(snap.docs.map(d => {
            const o = d.data();
            return { ...o, id: d.id, createdAt: o.createdAt ? o.createdAt.toMillis() : Date.now() };
          })),
          onError);
      }
      const push = () => cb(read("frc-orders", []));
      addEventListener("storage", push);
      const t = setInterval(push, 3000);
      push();
      return () => { removeEventListener("storage", push); clearInterval(t); };
    },
    async updateOrder(id, patch) {
      if (live) return db.collection("orders").doc(id).update(patch);
      write("frc-orders", read("frc-orders", []).map(o => o.id === id ? { ...o, ...patch } : o));
      dispatchEvent(new Event("storage"));   // refresh this tab right away
    },

    // Admin sign-in: Firebase email + password, or a fixed demo password in demo mode.
    onAuth(cb) {
      if (live) return auth.onAuthStateChanged(u => cb(u ? { uid: u.uid, email: u.email, name: u.displayName, phone: u.phoneNumber } : null));
      authListeners.push(cb);
      cb(sessionStorage.getItem("frc-admin") ? { uid: "demo", email: "demo admin" } : null);
    },
    async signIn(email, password) {
      if (live) return auth.signInWithEmailAndPassword(email, password);
      if (password !== S.DEMO_PASSWORD) throw { code: "auth/wrong-password" };
      sessionStorage.setItem("frc-admin", "1");
      authListeners.forEach(f => f({ uid: "demo", email: "demo admin" }));
    },
    // ---- customer / admin sign-in methods (Firebase only) ----
    get canAuth() { return live && !!auth; },
    uid: () => (live && auth && auth.currentUser ? auth.currentUser.uid : null),
    signInGoogle() { return auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); },
    signUpEmail(email, password) { return auth.createUserWithEmailAndPassword(email, password); },
    resetPassword(email) { return auth.sendPasswordResetEmail(email); },
    // Phone: call phoneStart(number10, "container-id") then phoneConfirm(code).
    async phoneStart(number10, containerId) {
      if (S._verifier) { try { S._verifier.clear(); } catch {} }
      S._verifier = new firebase.auth.RecaptchaVerifier(containerId, { size: "invisible" });
      S._confirm = await auth.signInWithPhoneNumber("+91" + number10, S._verifier);
    },
    phoneConfirm(code) { return S._confirm.confirm(code); },
    watchMyOrders(uid, cb, onError) {
      return db.collection("orders").where("uid", "==", uid).onSnapshot(
        snap => cb(snap.docs.map(d => { const o = d.data(); return { ...o, id: d.id, createdAt: o.createdAt ? o.createdAt.toMillis() : Date.now() }; })
          .sort((a, b) => b.createdAt - a.createdAt)), onError);
    },
    async signOut() {
      if (live) return auth.signOut();
      sessionStorage.removeItem("frc-admin");
      authListeners.forEach(f => f(null));
    }
  };
  return S;
})();

// Notice shown on every page while Firebase isn't configured.
if (!Store.live) {
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.className = "demo-banner";
    b.textContent = FIREBASE_CONFIG.apiKey
      ? "Can’t reach Firebase (blocked by an extension, offline, or an old cached page). Orders are saved in this browser only. Try Ctrl+F5."
      : "Demo mode: orders are saved in this browser only. Connect Firebase to receive real orders.";
    document.body.prepend(b);
  });
}
document.addEventListener("DOMContentLoaded", Cart.badge);
// "Call" button in the header: the first number in SHOP.phone.
document.addEventListener("DOMContentLoaded", () => {
  const first = SHOP.phone.split("|")[0].trim();
  document.querySelectorAll("[data-call]").forEach(el => {
    el.href = "tel:" + first.replace(/[^+\d]/g, "");
    el.querySelector("b").textContent = first;
    el.setAttribute("aria-label", "Call " + first);
  });
});
