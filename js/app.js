// Menu page.
ART.install();
for (const [k, v] of Object.entries({ ...SHOP, freeAbove: money(SHOP.freeAbove) }))
  document.querySelectorAll(`[data-bind="${k}"]`).forEach(el => el.textContent = v);

let MENU = [], category = "All";

const addButton = m => m.available === false
  ? `<button type="button" class="btn small" disabled>Sold out</button>`
  : `<button type="button" class="btn small" data-add="${escapeHtml(m.id)}">Add to Cart</button>`;

function renderMenu() {
  const cats = ["All", ...new Set(MENU.map(m => m.cat).filter(Boolean))];
  $("#tabs").innerHTML = cats.map(c =>
    `<button type="button" class="tab${c === category ? " active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  // The home page shows a taste of the menu; the full list lives on menu.html.
  const shown = category === "All"
    ? cats.slice(1).map(c => MENU.find(m => m.cat === c)).slice(0, 12)
    : MENU.filter(m => m.cat === category).slice(0, 3);
  const total = MENU.filter(m => m.cat === category).length;
  const more = $("#moreLink");
  if (category === "All" || total <= 3) { more.textContent = "View full menu"; more.href = "menu.html"; }
  else { more.textContent = `View all ${total} in ${category} →`; more.href = `menu.html?cat=${encodeURIComponent(category)}`; }
  $("#grid").innerHTML = shown.map(m => `
    <article class="card${m.available === false ? " off" : ""}">
      <h4>${escapeHtml(m.name)}</h4>
      <div class="pic">${picture(m)}</div>
      <p>${escapeHtml(m.desc || "")}</p>
      <div class="row"><b>${priceHtml(m)}</b>${addButton(m)}</div>
    </article>`).join("") || `<p class="empty">Nothing here yet.</p>`;
}

function renderCategories() {
  const cats = [...new Set(MENU.map(m => m.cat).filter(Boolean))];
  $("#cats").innerHTML = cats.map(c =>
    `<a href="menu.html?cat=${encodeURIComponent(c)}"><span class="ring">${categoryIcon(c)}</span>${escapeHtml(c)}</a>`).join("");
  $("#categories").hidden = !cats.length;
}

function renderOffers() {
  const offers = MENU.filter(m => m.was && m.available !== false);
  $("#offers").hidden = !offers.length;
  $("#offerRow").innerHTML = offers.map(m => `
    <article class="offer">
      <span class="off-tag">${Math.round((1 - m.price / m.was) * 100) || 1}% off</span>
      <div class="pic">${picture(m)}</div>
      <h4>${escapeHtml(m.name)}</h4>
      <p class="offer-price">${priceHtml(m)}</p>
      ${addButton(m)}
    </article>`).join("");
}

function renderPage() {
  renderCategories();
  renderOffers();
  document.querySelectorAll("[data-price]").forEach(el => {
    const m = MENU.find(x => x.id === el.dataset.price);
    el.hidden = !m || m.available === false;
    if (m) el.querySelector("b").textContent = money(m.price);
  });
  const byId = Object.fromEntries(MENU.map(m => [m.id, m]));
  document.querySelectorAll("[data-photo]").forEach(el => {
    const m = byId[el.dataset.photo];
    el.innerHTML = m ? picture(m) : "";
  });
  const favs = MENU.filter(m => m.fav && m.available !== false).slice(0, 3);
  $("#favourites").hidden = !favs.length;
  $("#favRow").innerHTML = favs.map(m => `
    <figure>
      <div class="pic">${picture(m)}</div>
      <figcaption>${escapeHtml(m.name)}<span>${priceHtml(m)}</span>${addButton(m)}</figcaption>
    </figure>`).join("");
  renderMenu();
}

function updateCartBar() { $("#viewCart").hidden = Cart.count() === 0; }

document.addEventListener("click", e => {
  const el = e.target.closest("button");
  if (!el) return;
  if (el.dataset.add) {
    Cart.change(el.dataset.add, 1);
    updateCartBar();
    const item = MENU.find(m => m.id === el.dataset.add);
    if (item) addedToast(item);
    el.textContent = "Added ✓";
    setTimeout(() => el.textContent = "Add to Cart", 900);
  } else if (el.dataset.cat) {
    category = el.dataset.cat;
    renderMenu();
  }
});

Store.getMenu().then(items => { MENU = items; renderPage(); updateCartBar(); })
  .catch(() => { $("#grid").innerHTML = `<p class="empty">Could not load the menu. Check your connection and refresh.</p>`; });
