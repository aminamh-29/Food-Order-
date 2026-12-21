// Checkout: delivery details -> payment -> save order -> WhatsApp.
ART.install();

const FLAG = "frc-from-cart", LAST = "frc-last-order", ME = "frc-customer";
const upiOk = /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(SHOP.upiId) && !/YOUR/i.test(SHOP.upiId);
const waOk = /^[6-9]\d{9}$/.test(SHOP.whatsapp);

let cartInfo = null;          // { lines, subtotal, deliveryFee, total }
let orderId = null;
let geo = null;               // { lat, lng, accuracy }
let details = null;

const show = id => { for (const s of ["#detailsForm", "#payStep", "#doneStep"]) $(s).hidden = s !== id; scrollTo(0, 0); };
const setStep = n => {
  $("#stepDetails").className = n === 1 ? "on" : "done";
  $("#stepPay").className = n === 2 ? "on" : n > 2 ? "done" : "";
};
// Unique Order ID: current time (base 36) plus random characters, e.g. FRCLX3K9Q2M7P4.
const newId = () => {
  const r = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6, "0").slice(-5);
  return "FRC" + Date.now().toString(36).toUpperCase() + r;
};

// ---------- validation ----------
const isMapsLink = v => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && (/^(www\.|maps\.)?google\.(com|co\.in)$/i.test(u.hostname) && /\/maps|^\/?$/i.test(u.pathname) || /^(maps\.app\.goo\.gl|goo\.gl)$/i.test(u.hostname));
  } catch { return false; }
};
const cleanPhone = v => {
  let d = String(v).replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
};
const RULES = {
  name:    v => v.trim().length >= 2 || "Please enter your name.",
  phone:   v => /^[6-9]\d{9}$/.test(cleanPhone(v)) || "Enter a valid 10-digit mobile number.",
  address: v => v.trim().length >= 8 || "Please enter your full address.",
  pincode: v => /^[1-9]\d{5}$/.test(v.trim()) || "Enter a valid 6-digit pincode.",
  mapsLink: v => !v.trim() || isMapsLink(v.trim()) || "Paste a Google Maps link, or leave this empty."
};
function validate() {
  let first = null;
  for (const [field, rule] of Object.entries(RULES)) {
    const res = rule($("#" + field).value);
    document.querySelector(`[data-for="${field}"]`).textContent = res === true ? "" : res;
    $("#" + field).setAttribute("aria-invalid", res !== true);
    if (res !== true && !first) first = $("#" + field);
  }
  if (first) first.focus();
  return !first;
}

$("#phone").addEventListener("input", e => { e.target.value = e.target.value.replace(/[^\d+ ]/g, "").slice(0, 15); });
$("#phone").addEventListener("blur", e => { const p = cleanPhone(e.target.value); if (p) e.target.value = p; });
$("#pincode").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); });

// ---------- location ----------
const mapsUrl = () => geo
  ? `https://www.google.com/maps?q=${geo.lat},${geo.lng}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([details.address, details.landmark, details.pincode].filter(Boolean).join(", "))}`;

function geoStatus(html) { $("#geoStatus").innerHTML = html; }
$("#locate").addEventListener("click", () => {
  if (!navigator.geolocation) return geoStatus("Your browser can't share location. Please type your address below.");
  if (!isSecureContext) return geoStatus("Location needs a secure (https) page. Please type your address below.");
  const btn = $("#locate");
  btn.disabled = true; btn.textContent = "Finding you…"; geoStatus("");
  navigator.geolocation.getCurrentPosition(pos => {
    geo = { lat: +pos.coords.latitude.toFixed(6), lng: +pos.coords.longitude.toFixed(6), accuracy: Math.round(pos.coords.accuracy) };
    btn.disabled = false; btn.textContent = "Update my location";
    geoStatus(`✓ Location saved (about ${geo.accuracy} m). <a href="https://www.google.com/maps?q=${geo.lat},${geo.lng}" target="_blank" rel="noopener">Check on map</a> · <button type="button" class="linkish" id="clearGeo">Remove</button><br>Please still fill in your address so the rider can find the door.`);
  }, err => {
    btn.disabled = false; btn.textContent = "Use my current location";
    geoStatus(err.code === 1 ? "Location permission was denied. Allow it in your browser settings, or type your address below."
      : err.code === 3 ? "Finding your location took too long. Try again, or type your address below."
      : "Couldn't find your location. Please type your address below.");
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
});
$("#geoStatus").addEventListener("click", e => {
  if (e.target.id === "clearGeo") { geo = null; geoStatus(""); $("#locate").textContent = "Use my current location"; }
});

// ---------- step 1 -> 2 ----------
$("#detailsForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!validate()) return;
  details = {
    name: $("#name").value.trim(), phone: cleanPhone($("#phone").value),
    address: $("#address").value.trim(), landmark: $("#landmark").value.trim(),
    pincode: $("#pincode").value.trim(), note: $("#note").value.trim(),
    mapsLink: $("#mapsLink").value.trim()
  };
  localStorage.setItem(ME, JSON.stringify(details));
  preparePayment();
  setStep(2); show("#payStep");
});
$("#backToDetails").addEventListener("click", () => { setStep(1); show("#detailsForm"); });

// ---------- payment ----------
const payMode = () => document.querySelector('input[name="pay"]:checked').value;
const upiLink = () => `upi://pay?pa=${encodeURIComponent(SHOP.upiId)}&pn=${encodeURIComponent(SHOP.upiName)}` +
  `&am=${cartInfo.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Order " + orderId)}`;

function preparePayment() {
  orderId = orderId || newId();
  $("#payTotal").textContent = money(cartInfo.total);
  $("#orderErr").textContent = "";
  if (upiOk) {
    const q = qrcode(0, "M"); q.addData(upiLink()); q.make();
    $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
    $("#upiLink").href = upiLink();
    $("#upiId").textContent = SHOP.upiId;
  }
  syncPayUi();
}
function syncPayUi() {
  const upi = payMode() === "upi";
  $("#upiBox").hidden = !upi;
  $("#place").textContent = upi ? "I have paid, place order" : "Place order";
}
document.querySelectorAll('input[name="pay"]').forEach(r => r.addEventListener("change", syncPayUi));
$("#copyUpi").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText(SHOP.upiId); e.target.textContent = "Copied ✓"; }
  catch { e.target.textContent = "Select and copy the ID"; }
});

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

$("#place").addEventListener("click", async () => {
  const btn = $("#place"), label = btn.textContent;
  const upi = payMode() === "upi";
  const order = {
    id: orderId,
    uid: Store.uid(),
    items: cartInfo.lines.map(({ item, qty }) => ({ id: item.id, name: item.name, price: item.price, qty })),
    subtotal: cartInfo.subtotal, deliveryFee: cartInfo.deliveryFee, total: cartInfo.total,
    ...details,
    lat: geo ? geo.lat : null, lng: geo ? geo.lng : null,
    mapsUrl: mapsUrl(),
    payment: upi ? "upi" : "cod",
    paymentStatus: upi ? "pending" : "cod",
    status: "new"
  };
  if (!order.mapsLink) delete order.mapsLink;   // only sent when the customer pasted a link
  busy(btn, true, "Saving your order…"); $("#orderErr").textContent = "";
  try {
    await withTimeout(Store.saveOrder(order), 20000);
  } catch (err) {
    console.error(err);
    busy(btn, false);
    $("#orderErr").textContent = "We couldn't save your order. Check your connection and try again. Your cart is safe.";
    notify("Order not saved. Please try again.", "error");
    return;
  }
  sessionStorage.setItem(LAST, JSON.stringify(order));
  sessionStorage.removeItem(FLAG);
  Cart.clear();
  showDone(order);
});

// ---------- step 3: saved, send on WhatsApp ----------
function whatsappText(o) {
  const cur = n => SHOP.currency + n;
  return [
    `*New order ${o.id}*`,
    ...o.items.map(i => `${i.qty} x ${i.name} = ${cur(i.price * i.qty)}`),
    `Subtotal: ${cur(o.subtotal)}`,
    `Delivery: ${o.deliveryFee ? cur(o.deliveryFee) : "Free"}`,
    `*Total: ${cur(o.total)}*`,
    `Payment: ${o.payment === "upi" ? "UPI (payment pending, will confirm)" : "Cash on Delivery"}`,
    "",
    `Name: ${o.name}`,
    `Mobile: ${o.phone}`,
    `Address: ${o.address}`,
    o.landmark ? `Landmark: ${o.landmark}` : null,
    `Pincode: ${o.pincode}`,
    `Map: ${o.mapsUrl}`,
    o.mapsLink ? `Customer's map link: ${o.mapsLink}` : null,
    o.note ? `Delivery instructions: ${o.note}` : null
  ].filter(x => x !== null).join("\n");
}

function showDone(o) {
  setStep(3);
  $("#summary").hidden = true;
  const wa = `https://wa.me/91${SHOP.whatsapp}?text=${encodeURIComponent(whatsappText(o))}`;
  const signedIn = Store.canAuth && Store.uid();
  const payNote = o.payment === "upi" ? "Payment pending: we'll confirm once your UPI payment is received" : "Cash on Delivery: pay when it arrives";
  $("#doneStep").innerHTML = `
    <div class="done-tick" aria-hidden="true">✓</div>
    <h2 class="script">Order placed</h2>
    <p class="done-sub">Thank you, ${escapeHtml(o.name)}. Your order has been saved.</p>
    <p class="big-id" id="orderIdText">${escapeHtml(o.id)}</p>
    <button type="button" class="linkish center" id="copyId">Copy Order ID</button>

    <div class="done-card">
      <h3>Your order</h3>
      ${o.items.map(i => `<div class="sum"><span>${i.qty} × ${escapeHtml(i.name)}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
      <div class="sum"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>
      <div class="sum"><span>Delivery</span><span>${o.deliveryFee ? money(o.deliveryFee) : "Free"}</span></div>
      <div class="sum big"><span>Total</span><span>${money(o.total)}</span></div>
    </div>
    <div class="done-card">
      <h3>Delivering to</h3>
      <p><b>${escapeHtml(o.name)}</b> · ${escapeHtml(o.phone)}</p>
      <p>${escapeHtml(o.address)}${o.landmark ? `, ${escapeHtml(o.landmark)}` : ""} – ${escapeHtml(o.pincode)}</p>
      ${o.note ? `<p class="hint">Instructions: ${escapeHtml(o.note)}</p>` : ""}
    </div>
    <p class="pill ${o.paymentStatus}">${payNote}</p>
    ${waOk
      ? `<a class="btn full wa" id="waBtn" href="${wa}" target="_blank" rel="noopener">Send order on WhatsApp</a>
         <p class="hint">Tap the button to send the order details and your map location straight to the cafe.</p>`
      : `<p class="err">The cafe's WhatsApp number isn't set up yet, so the message can't be prepared. Please call ${escapeHtml(SHOP.phone)} to confirm.</p>`}
    ${signedIn ? `<a class="btn full" href="orders.html">Track in My orders</a>` : `<p class="hint">Keep your Order ID. You can quote it if you call us about this order.</p>`}
    <a class="btn full" href="index.html">Back to the menu</a>`;
  $("#copyId").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(o.id); notify("Order ID copied"); }
    catch { notify("Press and hold the Order ID to copy it", "error"); }
  });
  show("#doneStep");
  notify("Order placed. Thank you!");
}

// ---------- start ----------
function reveal() { $("#loading").hidden = true; $("#main").hidden = false; }

(async function init() {
  let menu;
  try { menu = await Store.getMenu(); }
  catch { $("#loading").classList.remove("loading"); $("#loading").textContent = "Could not load the menu. Check your connection and refresh."; return; }

  cartInfo = Cart.lines(menu);
  const last = (() => { try { return JSON.parse(sessionStorage.getItem(LAST)); } catch { return null; } })();

  if (sessionStorage.getItem(FLAG) && cartInfo.lines.length) {
    sessionStorage.removeItem(LAST);
  } else if (last && !Cart.count()) {
    reveal(); $("#summary").hidden = true; showDone(last); return;   // page refreshed after ordering
  } else {
    location.replace("cart.html");   // checkout is only reachable from the cart step
    return;
  }

  $("#summary").innerHTML = `
    <summary>Order summary &middot; ${(n => n + (n === 1 ? " item" : " items"))(cartInfo.lines.reduce((t, l) => t + l.qty, 0))} &middot; <b>${money(cartInfo.total)}</b></summary>
    ${cartInfo.lines.map(({ item, qty }) => `<div class="sum"><span>${qty} × ${escapeHtml(item.name)}</span><span>${money(item.price * qty)}</span></div>`).join("")}
    <div class="sum"><span>Delivery</span><span>${cartInfo.deliveryFee ? money(cartInfo.deliveryFee) : "Free"}</span></div>`;

  try {
    const me = JSON.parse(localStorage.getItem(ME)) || {};
    for (const k of ["name", "phone", "address", "landmark", "pincode", "mapsLink"]) if (me[k]) $("#" + k).value = me[k];
  } catch {}

  if (!upiOk) {
    $("#upiOpt").classList.add("off");
    $("#upiOpt input").disabled = true;
    $("#upiOpt small").textContent = "UPI isn't set up yet. Please choose Cash on Delivery.";
  }
  reveal();

  // Optional account: shows who is signed in and fills in what we know.
  if (Store.canAuth) Store.onAuth(user => {
    $("#accountBar").innerHTML = user
      ? `<span>Signed in as <b>${escapeHtml(user.name || user.email || user.phone)}</b></span><a href="orders.html">My orders</a>`
      : `<span>Have an account? Sign in is optional.</span><a href="login.html?next=checkout.html">Sign in</a>`;
    if (!user) return;
    if (user.name && !$("#name").value) $("#name").value = user.name;
    const ph = cleanPhone(user.phone || "");
    if (ph && !$("#phone").value) $("#phone").value = ph;
  }); else $("#accountBar").hidden = true;
})();
