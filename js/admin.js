// Admin: sign in, watch orders live, confirm payments, manage the menu.
ART.install();

let orders = [], menu = [], filter = "all", stopOrders = null, editing = null, photoData = "";

const STATUS = [["new", "New"], ["preparing", "Preparing"], ["out", "Out for delivery"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];
const PAY_LABEL = { cod: "Cash on delivery", pending: "Payment pending", paid: "Paid" };
const FILTERS = [["all", "All"], ["new", "New"], ["pending", "Payment pending"], ["active", "In progress"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];
const match = {
  all: () => true,
  new: o => o.status === "new",
  pending: o => o.paymentStatus === "pending" && o.status !== "cancelled",
  active: o => ["new", "preparing", "out"].includes(o.status),
  delivered: o => o.status === "delivered",
  cancelled: o => o.status === "cancelled"
};
const when = ms => new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// ---------- sign in ----------
$("#demoHint").hidden = Store.live;
$("#adminGoogle").hidden = !Store.canAuth;
$("#adminGoogle").addEventListener("click", async () => {
  try { await Store.signInGoogle(); } catch (err) { $("#loginErr").textContent = err.code === "auth/popup-closed-by-user" ? "" : "Google sign-in failed: " + (err.code || err.message); }
});
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("#loginErr").textContent = "";
  try { await Store.signIn($("#email").value.trim(), $("#password").value); }
  catch (err) {
    $("#loginErr").textContent = /too-many/.test(err.code) ? "Too many attempts. Wait a few minutes and try again."
      : /network/.test(err.code) ? "Network problem. Check your connection." : "Wrong email or password.";
  }
});
$("#signOut").addEventListener("click", () => Store.signOut());

Store.onAuth(user => {
  $("#loginView").hidden = !!user;
  $("#app").hidden = !user;
  $("#signOut").hidden = !user;
  if (stopOrders) { stopOrders(); stopOrders = null; }
  if (user) { $("#password").value = ""; start(); }
  else { orders = []; }
});

function start() {
  stopOrders = Store.watchOrders(list => { orders = list; $("#ordersErr").textContent = ""; renderOrders(); },
    err => { $("#ordersErr").textContent = err.code === "permission-denied"
      ? "This account is not allowed to read orders. Check the admin email in your Firestore rules." : "Couldn't load orders: " + err.message; });
  loadMenu();
}

// ---------- tabs ----------
document.addEventListener("click", e => {
  const t = e.target.closest("[data-view]");
  if (!t) return;
  document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b === t));
  $("#ordersView").hidden = t.dataset.view !== "orders";
  $("#menuView").hidden = t.dataset.view !== "menu";
});

// ---------- orders ----------
function renderOrders() {
  $("#newCount").textContent = orders.filter(match.new).length;
  document.title = (orders.filter(match.new).length ? `(${orders.filter(match.new).length}) ` : "") + "Admin | Fried Roll Cafe";
  $("#filters").innerHTML = FILTERS.map(([k, label]) =>
    `<button type="button" class="tab${k === filter ? " active" : ""}" data-filter="${k}">${label} (${orders.filter(match[k]).length})</button>`).join("");
  const list = orders.filter(match[filter]);
  $("#orders").innerHTML = list.map(orderCard).join("") || `<p class="empty">No orders here.</p>`;
}

function orderCard(o) {
  const wa = `https://wa.me/91${o.phone}?text=${encodeURIComponent(`Hello ${o.name}, this is ${SHOP.name} about your order ${o.id}.`)}`;
  const canConfirm = o.paymentStatus !== "paid" && o.status !== "cancelled";
  return `
  <article class="order ${o.status}" data-id="${escapeHtml(o.id)}">
    <div class="order-top">
      <b>${escapeHtml(o.id)}</b><span>${when(o.createdAt)}</span>
      <span class="pill ${o.paymentStatus}">${PAY_LABEL[o.paymentStatus] || o.paymentStatus}${o.payment === "upi" ? " · UPI" : ""}</span>
    </div>
    <ul class="items">${o.items.map(i => `<li>${i.qty} × ${escapeHtml(i.name)} <span>${money(i.price * i.qty)}</span></li>`).join("")}
      <li>Delivery <span>${o.deliveryFee ? money(o.deliveryFee) : "Free"}</span></li>
      <li class="tot">Total <span>${money(o.total)}</span></li></ul>
    <p><b>${escapeHtml(o.name)}</b> · <a href="tel:+91${escapeHtml(o.phone)}">${escapeHtml(o.phone)}</a> · <a href="${wa}" target="_blank" rel="noopener">WhatsApp customer</a></p>
    <p>${escapeHtml(o.address)}${o.landmark ? `, Landmark: ${escapeHtml(o.landmark)}` : ""} – ${escapeHtml(o.pincode)}
      · <a href="${escapeHtml(/^https:\/\/www\.google\.com\/maps/.test(o.mapsUrl) ? o.mapsUrl : "#")}" target="_blank" rel="noopener">${o.lat != null ? "Open GPS location" : "Find on map"}</a></p>
    ${/^https:\/\//.test(o.mapsLink || "") ? `<p class="hint">Customer's map link: <a href="${escapeHtml(o.mapsLink)}" target="_blank" rel="noopener">Open in Google Maps</a></p>` : ""}
    ${o.note ? `<p class="hint">Delivery instructions: ${escapeHtml(o.note)}</p>` : ""}
    <div class="order-actions">
      ${canConfirm ? `<button type="button" class="btn small gold" data-pay="${escapeHtml(o.id)}">${o.payment === "upi" ? "Confirm payment received" : "Mark cash received"}</button>` : ""}
      <select data-status="${escapeHtml(o.id)}" aria-label="Order status">
        ${STATUS.map(([v, l]) => `<option value="${v}"${v === o.status ? " selected" : ""}>${l}</option>`).join("")}
      </select>
    </div>
  </article>`;
}

document.addEventListener("click", async e => {
  const f = e.target.closest("[data-filter]");
  if (f) { filter = f.dataset.filter; renderOrders(); return; }
  const p = e.target.closest("[data-pay]");
  if (p) {
    const o = orders.find(x => x.id === p.dataset.pay);
    if (!o || !confirm(`Mark ${o.id} (${money(o.total)}) as paid?`)) return;
    p.disabled = true;
    try { await Store.updateOrder(o.id, { paymentStatus: "paid" }); }
    catch (err) { alert("Could not update: " + err.message); p.disabled = false; }
  }
});
document.addEventListener("change", async e => {
  const s = e.target.closest("[data-status]");
  if (!s) return;
  try { await Store.updateOrder(s.dataset.status, { status: s.value }); }
  catch (err) { alert("Could not update: " + err.message); renderOrders(); }
});

// ---------- menu ----------
async function loadMenu() {
  try { menu = await Store.getMenu(); } catch (err) { $("#menuList").innerHTML = `<p class="err">Couldn't load menu: ${escapeHtml(err.message)}</p>`; return; }
  $("#seed").hidden = $("#seedHint").hidden = !Store.usingDefaults;
  $("#cats").innerHTML = [...new Set(menu.map(m => m.cat))].map(c => `<option value="${escapeHtml(c)}">`).join("");
  $("#menuList").innerHTML = menu.map(m => `
    <div class="mrow${m.available === false ? " off" : ""}">
      <div class="thumb">${picture(m)}</div>
      <div><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.cat || "")} · ${money(m.price)}${m.available === false ? " · Sold out" : ""}${m.fav ? " · ★" : ""}</small></div>
      <button type="button" class="btn small" data-edit="${escapeHtml(m.id)}">Edit</button>
      <button type="button" class="rm" data-del="${escapeHtml(m.id)}">Delete</button>
    </div>`).join("");
}

$("#seed").addEventListener("click", async () => { await Store.seedMenu(); loadMenu(); });
$("#addItem").addEventListener("click", () => openItem(null));
$("#closeItem").addEventListener("click", () => $("#itemDialog").close());

document.addEventListener("click", async e => {
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if (ed) openItem(menu.find(m => m.id === ed.dataset.edit));
  if (del) {
    const m = menu.find(x => x.id === del.dataset.del);
    if (!confirm(`Delete “${m.name}” from the menu?`)) return;
    try {
      if (Store.usingDefaults) await Store.seedMenu();
      await Store.deleteMenuItem(m.id); loadMenu();
    } catch (err) { alert("Could not delete: " + err.message); }
  }
});

function openItem(m) {
  editing = m; photoData = "";
  const f = $("#itemForm");
  f.reset();
  $("#itemTitle").textContent = m ? "Edit item" : "Add item";
  $("#itemErr").textContent = "";
  f.name.value = m?.name || ""; f.cat.value = m?.cat || ""; f.price.value = m?.price ?? "";
  f.desc.value = m?.desc || ""; f.photo.value = m?.photo || "";
  f.available.checked = m ? m.available !== false : true; f.fav.checked = !!m?.fav;
  showPreview();
  $("#itemDialog").showModal();
}
function showPreview() {
  const src = photoData || $("#itemForm").photo.value.trim();
  $("#photoPreview").innerHTML = src ? `<img src="${escapeHtml(src)}" alt="Preview">` : "";
}
$("#itemForm").photo.addEventListener("input", () => { photoData = ""; showPreview(); });

// Uploaded photos are shrunk to a small JPEG and stored with the item (no paid file storage needed).
$("#itemForm").photoFile.addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file);
    const side = Math.min(bmp.width, bmp.height, 480);
    const c = Object.assign(document.createElement("canvas"), { width: side, height: side });
    const sx = (bmp.width - Math.min(bmp.width, bmp.height)) / 2, sy = (bmp.height - Math.min(bmp.width, bmp.height)) / 2, s = Math.min(bmp.width, bmp.height);
    c.getContext("2d").drawImage(bmp, sx, sy, s, s, 0, 0, side, side);
    photoData = c.toDataURL("image/jpeg", 0.8);
    $("#itemForm").photo.value = "";
    showPreview();
  } catch { $("#itemErr").textContent = "That image couldn't be read. Try a JPG or PNG."; }
});

$("#itemForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target;
  const price = Math.round(Number(f.price.value));
  if (!(price > 0)) { $("#itemErr").textContent = "Enter a price above zero."; return; }
  const name = f.name.value.trim();
  const id = editing?.id || (name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item") + "-" + Date.now().toString(36).slice(-4);
  const item = {
    id, name, cat: f.cat.value.trim(), price, desc: f.desc.value.trim(),
    photo: photoData || f.photo.value.trim(),
    available: f.available.checked, fav: f.fav.checked,
    pos: editing?.pos ?? (menu.reduce((mx, m) => Math.max(mx, m.pos ?? 0), 0) + 1)
  };
  if (!item.photo) item.art = editing?.art || "roll";   // illustration if there is no photo
  try {
    if (Store.usingDefaults) await Store.seedMenu();   // first edit copies the starter menu into the database
    await Store.saveMenuItem(item);
    $("#itemDialog").close();
    loadMenu();
  } catch (err) { $("#itemErr").textContent = "Could not save: " + err.message; }
});
