const $ = s => document.querySelector(s);
const money = n => SHOP.currency + n;
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const byId = Object.fromEntries(MENU.map(m => [m.id, m]));
const picture = m => m.photo
  ? `<img src="${m.photo}" alt="${m.name}">`
  : ART.draw(m.art);

// ---------- page content ----------
ART.install();
document.querySelectorAll("[data-photo]").forEach(el => el.innerHTML = picture(byId[el.dataset.photo]));
const bound = { ...SHOP, freeAbove: money(SHOP.freeAbove) };
document.querySelectorAll("[data-bind]").forEach(el => el.textContent = bound[el.dataset.bind]);

const addButton = m => `<button type="button" class="btn small" data-add="${m.id}">Add +</button>`;

$("#favRow").innerHTML = MENU.filter(m => m.fav).map(m => `
  <figure>
    <div class="pic">${picture(m)}</div>
    <figcaption>${m.name}<span>${money(m.price)}</span>${addButton(m)}</figcaption>
  </figure>`).join("");

function renderMenu(cat) {
  const cats = ["All", ...new Set(MENU.map(m => m.cat))];
  $("#tabs").innerHTML = cats.map(c =>
    `<button type="button" class="tab${c === cat ? " active" : ""}" data-cat="${c}">${c}</button>`).join("");
  $("#grid").innerHTML = MENU.filter(m => cat === "All" || m.cat === cat).map(m => `
    <article class="card">
      <h4>${m.name}</h4>
      <div class="pic">${picture(m)}</div>
      <p>${m.desc}</p>
      <div class="row"><b>${money(m.price)}</b>${addButton(m)}</div>
    </article>`).join("");
}
renderMenu("All");

// ---------- cart ----------
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("frc-cart")) || {};
    // drop anything that is no longer on the menu
    return Object.fromEntries(Object.entries(saved).filter(([id, q]) => byId[id] && q > 0));
  } catch { return {}; }
}

function totals() {
  const sub = Object.entries(cart).reduce((t, [id, q]) => t + byId[id].price * q, 0);
  const fee = sub === 0 || sub >= SHOP.freeAbove ? 0 : SHOP.deliveryFee;
  return { sub, fee, total: sub + fee };
}

function changeQty(id, delta) {
  const q = (cart[id] || 0) + delta;
  if (q > 0) cart[id] = q; else delete cart[id];
  localStorage.setItem("frc-cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cart);
  $("#cartCount").textContent = entries.reduce((t, [, q]) => t + q, 0);

  if (!entries.length) {
    $("#cartItems").innerHTML = `<p class="empty">Your cart is empty.</p>`;
    $("#cartFoot").innerHTML = "";
    return;
  }

  $("#cartItems").innerHTML = entries.map(([id, q]) => `
    <div class="line">
      <div class="thumb">${picture(byId[id])}</div>
      <div><b>${byId[id].name}</b><small>${money(byId[id].price * q)}</small></div>
      <div class="qty">
        <button type="button" data-dec="${id}" aria-label="Remove one">−</button>
        <span>${q}</span>
        <button type="button" data-add="${id}" aria-label="Add one">+</button>
      </div>
    </div>`).join("");

  const t = totals();
  $("#cartFoot").innerHTML = `
    <div class="sum"><span>Subtotal</span><span>${money(t.sub)}</span></div>
    <div class="sum"><span>Delivery</span><span>${t.fee ? money(t.fee) : "Free"}</span></div>
    <div class="sum big"><span>Total</span><span>${money(t.total)}</span></div>
    <button type="button" class="btn full" id="toCheckout">Checkout</button>`;
}

function setDrawer(open) {
  $("#drawer").classList.toggle("open", open);
  $("#drawer").inert = !open;
  $("#overlay").hidden = !open;
}

// ---------- events ----------
document.addEventListener("click", e => {
  const el = e.target.closest("button, #overlay");
  if (!el) return;
  if (el.dataset.add) {
    changeQty(el.dataset.add, 1);
    if (el.classList.contains("small")) {
      el.textContent = "Added ✓";
      setTimeout(() => el.textContent = "Add +", 900);
    }
  }
  else if (el.dataset.dec) changeQty(el.dataset.dec, -1);
  else if (el.dataset.cat) renderMenu(el.dataset.cat);
  else if (el.id === "openCart") setDrawer(true);
  else if (el.id === "overlay" || el.hasAttribute("data-close")) setDrawer(false);
  else if (el.id === "closeCheckout") $("#checkout").close();
  else if (el.id === "toCheckout") {
    setDrawer(false);
    $("#orderForm").hidden = false;
    $("#done").hidden = true;
    $("#checkoutTotal").textContent = `Amount to pay: ${money(totals().total)}`;
    $("#checkout").showModal();
  }
});

document.addEventListener("keydown", e => { if (e.key === "Escape") setDrawer(false); });

// ---------- ordering ----------
$("#orderForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return;

  const form = new FormData(e.target);
  const data = Object.fromEntries(form);
  const orderNo = "FRC" + Date.now().toString().slice(-6);
  const t = totals();
  const message = [
    `New order ${orderNo}`,
    ...Object.entries(cart).map(([id, q]) => `${q} x ${byId[id].name} = ${money(byId[id].price * q)}`),
    `Delivery: ${money(t.fee)}`,
    `Total: ${money(t.total)} (${data.payment})`,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Address: ${data.address}`,
    data.note && `Note: ${data.note}`
  ].filter(Boolean).join("\n");

  // With a WhatsApp number set, the customer sends the order from their own phone.
  // Without one, this is a demo: nothing is sent to the shop.
  const link = SHOP.whatsapp && `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;

  $("#done").innerHTML = link
    ? `<h3>One last step</h3>
       <p>Thanks, ${escapeHtml(data.name)}. Order <b>${orderNo}</b> is ready. Send it to us on WhatsApp to confirm.</p>
       <a class="btn full" href="${link}" target="_blank" rel="noopener">Send on WhatsApp</a>`
    : `<h3>Demo order complete</h3>
       <p>Thanks, ${escapeHtml(data.name)}. Order <b>${orderNo}</b> for <b>${money(t.total)}</b>.</p>
       <p><small>Online ordering is not connected yet, so this order was not sent. Please call ${escapeHtml(SHOP.phone)}.</small></p>`;

  e.target.hidden = true;
  $("#done").hidden = false;
  e.target.reset();
  cart = {};
  localStorage.removeItem("frc-cart");
  renderCart();
});

renderCart();
