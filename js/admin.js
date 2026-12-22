// Admin: sign in, watch orders live, confirm payments, manage the menu.
ART.install();

let orders = [], menu = [], stopOrders = null, editing = null, photoData = "", openId = null, knownIds = null;
const F = { q: "", status: "all", pay: "all", date: "all" };

// "new" is what the database stores for a just-placed order; the admin sees it as Pending.
const STATUS = [["new", "Pending"], ["confirmed", "Confirmed"], ["preparing", "Preparing"], ["ready", "Ready for Pickup"],
                ["out", "Out for Delivery"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];
const STATUS_LABEL = Object.fromEntries(STATUS);
const PAY_LABEL = { cod: "Cash on delivery", pending: "Payment pending", paid: "Paid" };
const PAY_METHOD = { cod: "Cash on delivery", upi: "UPI" };
const when = ms => new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const isToday = ms => new Date(ms).toDateString() === new Date().toDateString();
const safeMaps = u => /^https:\/\/www\.google\.com\/maps/.test(u || "") ? u : "#";

// ---------- sign in ----------
$("#demoHint").hidden = Store.live;
$("#adminGoogle").hidden = !Store.canAuth;
$("#adminGoogle").addEventListener("click", async () => {
  try { await Store.signInGoogle(); } catch (err) { $("#loginErr").textContent = err.code === "auth/popup-closed-by-user" ? "" : "Google sign-in failed: " + (err.code || err.message); }
});
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("#loginErr").textContent = "";
  const sb = e.submitter; busy(sb, true, "Signing in…");
  try { await Store.signIn($("#email").value.trim(), $("#password").value); notify("Signed in"); }
  catch (err) {
    $("#loginErr").textContent = /too-many/.test(err.code) ? "Too many attempts. Wait a few minutes and try again."
      : /network/.test(err.code) ? "Network problem. Check your connection." : "Wrong email or password.";
  }
  finally { busy(sb, false); }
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
  knownIds = null;
  stopOrders = Store.watchOrders(list => {
    orders = list; $("#ordersErr").textContent = "";
    // Tell the admin when a new order arrives (not for the first load).
    if (knownIds) {
      const fresh = list.filter(o => !knownIds.has(o.id));
      if (fresh.length) toast(`<b>New order</b> ${escapeHtml(fresh[0].id)} · ${money(fresh[0].total)}`);
    }
    knownIds = new Set(list.map(o => o.id));
    renderOrders();
  },
    err => { $("#ordersErr").textContent = err.code === "permission-denied"
      ? "This account is not allowed to read orders. Check the admin ID in your Firestore rules." : "Couldn't load orders: " + err.message; });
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
$("#fStatus").innerHTML = `<option value="all">All statuses</option>` + STATUS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
$("#orderSearch").addEventListener("input", e => { F.q = e.target.value.trim().toLowerCase(); renderOrders(); });
for (const [id, key] of [["#fStatus", "status"], ["#fPay", "pay"], ["#fDate", "date"]])
  $(id).addEventListener("change", e => { F[key] = e.target.value; renderOrders(); });

function stats() {
  const live = orders.filter(o => o.status !== "cancelled");
  const sales = orders.filter(o => o.status === "delivered").reduce((t, o) => t + o.total, 0);
  const pend = live.filter(o => o.paymentStatus === "pending");
  const cards = [
    ["Today's orders", orders.filter(o => isToday(o.createdAt)).length, ""],
    ["Total orders", orders.length, ""],
    ["Total sales", money(sales), "delivered orders"],
    ["Pending payments", pend.length, money(pend.reduce((t, o) => t + o.total, 0))],
    ["Completed orders", orders.filter(o => o.status === "delivered").length, ""]
  ];
  $("#stats").innerHTML = cards.map(([l, v, n]) => `<div class="stat"><small>${l}</small><b>${v}</b>${n ? `<span>${n}</span>` : ""}</div>`).join("");
}

function visible(o) {
  return (F.status === "all" || o.status === F.status) &&
  (F.pay === "all" || o.payment === F.pay) &&
  (F.date === "all" || isToday(o.createdAt)) &&
  (!F.q || o.id.toLowerCase().includes(F.q) || (o.name || "").toLowerCase().includes(F.q));
}

function renderOrders() {
  const pending = orders.filter(o => o.status === "new").length;
  $("#newCount").textContent = pending;
  document.title = (pending ? `(${pending}) ` : "") + "Admin | Fried Roll Cafe";
  stats();
  const list = orders.filter(visible);
  $("#orderCount").textContent = `Showing ${list.length} of ${orders.length} orders`;
  $("#orders").innerHTML = list.map(orderRow).join("") || `<tr><td colspan="12" class="empty">No orders match.</td></tr>`;
  if (openId) showDetail(openId, false);
}

function itemsText(o) { return o.items.map(i => `<div>${i.qty} × ${escapeHtml(i.name)}</div>`).join(""); }
function locationLinks(o) { return `<a href="${escapeHtml(safeMaps(o.mapsUrl))}" target="_blank" rel="noopener">${o.lat != null ? "GPS location" : "Find on map"}</a>` +
  (/^https:\/\//.test(o.mapsLink || "") ? `<br><a href="${escapeHtml(o.mapsLink)}" target="_blank" rel="noopener">Customer's map link</a>` : ""); }
function statusSelect(o) { return `<select data-status="${escapeHtml(o.id)}" aria-label="Order status">${STATUS.map(([v, l]) => `<option value="${v}"${v === o.status ? " selected" : ""}>${l}</option>`).join("")}</select>`; }
function canPay(o) { return o.paymentStatus !== "paid" && o.status !== "cancelled"; }
function payBtn(o) { return canPay(o) ? `<button type="button" class="btn small gold" data-pay="${escapeHtml(o.id)}">${o.payment === "upi" ? "Confirm payment" : "Mark cash received"}</button>` : ""; }
function decideBtns(o) { return o.status === "new"
  ? `<button type="button" class="btn small" data-accept="${escapeHtml(o.id)}">Accept</button><button type="button" class="btn small danger" data-reject="${escapeHtml(o.id)}">Reject</button>` : ""; }

function orderRow(o) {
  return `<tr class="st-${o.status}" data-id="${escapeHtml(o.id)}">
    <td data-label="Order ID"><b>${escapeHtml(o.id)}</b></td>
    <td data-label="Date &amp; time">${when(o.createdAt)}</td>
    <td data-label="Customer">${escapeHtml(o.name)}</td>
    <td data-label="Mobile"><a href="tel:+91${escapeHtml(o.phone)}">${escapeHtml(o.phone)}</a></td>
    <td class="addr" data-label="Address">${escapeHtml(o.address)}${o.landmark ? `, ${escapeHtml(o.landmark)}` : ""} – ${escapeHtml(o.pincode)}</td>
    <td data-label="Location">${locationLinks(o)}</td>
    <td class="its" data-label="Items">${itemsText(o)}</td>
    <td data-label="Total"><b>${money(o.total)}</b></td>
    <td data-label="Payment">${PAY_METHOD[o.payment] || escapeHtml(o.payment || "")}</td>
    <td data-label="Payment status"><span class="pill ${o.paymentStatus}">${PAY_LABEL[o.paymentStatus] || escapeHtml(o.paymentStatus || "")}</span></td>
    <td data-label="Order status">${statusSelect(o)}</td>
    <td class="acts"><button type="button" class="btn small" data-detail="${escapeHtml(o.id)}">Details</button>${decideBtns(o)}${payBtn(o)}</td>
  </tr>`;
}

// Details panel: refreshes by itself while open, as orders change.
function showDetail(id, open = true) {
  const o = orders.find(x => x.id === id);
  if (!o) { $("#orderDialog").open && $("#orderDialog").close(); openId = null; return; }
  openId = id;
  const wa = `https://wa.me/91${o.phone}?text=${encodeURIComponent(`Hello ${o.name}, this is ${SHOP.name} about your order ${o.id}.`)}`;
  $("#orderDetail").innerHTML = `
    <h3>Order ${escapeHtml(o.id)}</h3>
    <p class="hint">${when(o.createdAt)} · <span class="pill ${o.paymentStatus}">${PAY_LABEL[o.paymentStatus] || ""}</span> · ${PAY_METHOD[o.payment] || ""}</p>
    <ul class="items">${o.items.map(i => `<li>${i.qty} × ${escapeHtml(i.name)} <span>${money(i.price * i.qty)}</span></li>`).join("")}
      <li>Subtotal <span>${money(o.subtotal)}</span></li>
      <li>Delivery <span>${o.deliveryFee ? money(o.deliveryFee) : "Free"}</span></li>
      <li class="tot">Total <span>${money(o.total)}</span></li></ul>
    <p><b>${escapeHtml(o.name)}</b> · <a href="tel:+91${escapeHtml(o.phone)}">${escapeHtml(o.phone)}</a> · <a href="${wa}" target="_blank" rel="noopener">WhatsApp customer</a></p>
    <p>${escapeHtml(o.address)}${o.landmark ? `, Landmark: ${escapeHtml(o.landmark)}` : ""} – ${escapeHtml(o.pincode)}</p>
    <p>${locationLinks(o).replace("<br>", " · ")}</p>
    ${o.note ? `<p class="hint">Delivery instructions: ${escapeHtml(o.note)}</p>` : ""}
    <div class="order-actions">${decideBtns(o)}${payBtn(o)}${statusSelect(o)}</div>`;
  if (open && !$("#orderDialog").open) $("#orderDialog").showModal();
}
$("#closeOrder").addEventListener("click", () => $("#orderDialog").close());
$("#orderDialog").addEventListener("close", () => { openId = null; });

async function update(id, patch, btn, done) {
  busy(btn, true);
  try { await Store.updateOrder(id, patch); notify(done || "Order updated"); }
  catch (err) { notify("Could not update: " + err.message, "error"); renderOrders(); }
  finally { busy(btn, false); }
}

document.addEventListener("click", e => {
  const d = e.target.closest("[data-detail]");
  if (d) return showDetail(d.dataset.detail);
  const find = key => { const b = e.target.closest(`[data-${key}]`); return b && { b, o: orders.find(x => x.id === b.dataset[key]) }; };
  let m;
  if ((m = find("accept")) && m.o) return update(m.o.id, { status: "confirmed" }, m.b, `Order ${m.o.id} accepted`);
  if ((m = find("reject")) && m.o) { if (confirm(`Reject and cancel order ${m.o.id}?`)) update(m.o.id, { status: "cancelled" }, m.b, `Order ${m.o.id} rejected`); return; }
  if ((m = find("pay")) && m.o) { if (confirm(`Mark ${m.o.id} (${money(m.o.total)}) as paid?`)) update(m.o.id, { paymentStatus: "paid" }, m.b, `Payment for ${m.o.id} marked as received`); }
});
document.addEventListener("change", e => {
  const s = e.target.closest("[data-status]");
  if (s) update(s.dataset.status, { status: s.value }, null, `Order ${s.dataset.status}: ${STATUS_LABEL[s.value]}`);
});

// ---------- menu ----------
async function loadMenu() {
  try { menu = await Store.getMenu(true); } catch (err) { $("#menuList").innerHTML = `<p class="err">Couldn't load menu: ${escapeHtml(err.message)}</p>`; return; }
  $("#seed").hidden = $("#seedHint").hidden = !Store.usingDefaults;
  $("#cats").innerHTML = [...new Set(menu.map(m => m.cat))].map(c => `<option value="${escapeHtml(c)}">`).join("");
  $("#menuList").innerHTML = menu.map(m => `
    <div class="mrow${m.available === false ? " off" : ""}">
      <div class="thumb">${picture(m)}</div>
      <div><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.cat || "")} · ${money(m.price)}${m.offerPrice ? ` · Offer ${money(m.offerPrice)}` : ""}${m.available === false ? " · Sold out" : ""}${m.fav ? " · ★" : ""}</small></div>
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
    } catch (err) { notify("Could not delete: " + err.message, "error"); }
  }
});

function openItem(m) {
  editing = m; photoData = "";
  const f = $("#itemForm");
  f.reset();
  $("#itemTitle").textContent = m ? "Edit item" : "Add item";
  $("#itemErr").textContent = "";
  f.name.value = m?.name || ""; f.cat.value = m?.cat || ""; f.price.value = m?.price ?? "";
  f.offerPrice.value = m?.offerPrice ?? "";
  f.querySelectorAll('[name="day"]').forEach(c => c.checked = !!m?.offerDays?.includes(Number(c.value)));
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
  const offerPrice = Math.round(Number(f.offerPrice.value));
  if (f.offerPrice.value && !(offerPrice > 0 && offerPrice < price)) { $("#itemErr").textContent = "The offer price must be above zero and below the normal price."; return; }
  const name = f.name.value.trim();
  const id = editing?.id || (name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item") + "-" + Date.now().toString(36).slice(-4);
  const item = {
    id, name, cat: f.cat.value.trim(), price, desc: f.desc.value.trim(),
    photo: photoData || f.photo.value.trim(),
    available: f.available.checked, fav: f.fav.checked,
    pos: editing?.pos ?? (menu.reduce((mx, m) => Math.max(mx, m.pos ?? 0), 0) + 1)
  };
  if (f.offerPrice.value) {
    item.offerPrice = offerPrice;
    item.offerDays = [...f.querySelectorAll('[name="day"]:checked')].map(c => Number(c.value));
  }
  if (!item.photo) item.art = editing?.art || "roll";   // illustration if there is no photo
  try {
    if (Store.usingDefaults) await Store.seedMenu();   // first edit copies the starter menu into the database
    await Store.saveMenuItem(item);
    $("#itemDialog").close();
    loadMenu();
  } catch (err) { $("#itemErr").textContent = "Could not save: " + err.message; }
});
