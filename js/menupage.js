// Full menu page: grouped by category, searchable, with quantity steppers.
ART.install();
for (const [k, v] of Object.entries({ ...SHOP, freeAbove: money(SHOP.freeAbove) }))
  document.querySelectorAll(`[data-bind="${k}"]`).forEach(el => el.textContent = v);

let MENU = [], query = "";
const slug = c => "cat-" + String(c).toLowerCase().replace(/[^a-z0-9]+/g, "-");

function control(m) {
  if (m.available === false) return `<button type="button" class="btn small" disabled>Sold out</button>`;
  const q = Cart.get()[m.id] || 0;
  return q
    ? `<div class="stepper"><button type="button" data-dec="${escapeHtml(m.id)}" aria-label="Remove one">&minus;</button><span>${q}</span><button type="button" data-add="${escapeHtml(m.id)}" aria-label="Add one">+</button></div>`
    : `<button type="button" class="btn small" data-add="${escapeHtml(m.id)}">Add to Cart</button>`;
}

const PREVIEW = 3;
const only = new URLSearchParams(location.search).get("cat");

function render() {
  const q = query.trim().toLowerCase();
  const matches = MENU.filter(m => !q || `${m.name} ${m.desc || ""} ${m.cat || ""}`.toLowerCase().includes(q));
  const allCats = [...new Set(MENU.map(m => m.cat || "Other"))];
  // One category on its own page (menu.html?cat=...), unless the visitor is searching.
  const single = !q && only && allCats.includes(only) ? only : null;
  const cats = single ? [single] : [...new Set(matches.map(m => m.cat || "Other"))];
  const catUrl = c => `menu.html?cat=${encodeURIComponent(c)}`;
  $("#catJump").innerHTML = single
    ? `<a href="menu.html">All categories</a>` + allCats.map(c => `<a href="${catUrl(c)}"${c === single ? ' class="on"' : ''}>${escapeHtml(c)}</a>`).join("")
    : cats.map(c => `<a href="#${slug(c)}">${escapeHtml(c)}</a>`).join("");
  const card = (m, i) => `
        <article class="menu-item${i % 2 ? " flip" : ""}${m.available === false ? " off" : ""}">
          <div class="pic">${picture(m)}</div>
          <div class="info"><h4>${escapeHtml(m.name)}</h4>${m.fav ? `<span class="tag">Signature</span>` : ""}<p>${escapeHtml(m.desc || "")}</p>
            <div class="buy"><b>${money(m.price)}</b>${control(m)}</div></div>
        </article>`;
  $("#menuList").innerHTML = cats.map(c => {
    const items = matches.filter(m => (m.cat || "Other") === c);
    const preview = !single && !q && items.length > PREVIEW;
    return `
    <section class="menu-cat" id="${slug(c)}">
      <h2><small>Our</small>${escapeHtml(c)}</h2>
      ${(preview ? items.slice(0, PREVIEW) : items).map(card).join("")}
      ${preview ? `<p class="view-all"><a class="btn" href="${catUrl(c)}">View all ${items.length} in ${escapeHtml(c)} &rarr;</a></p>` : ""}
    </section>`;
  }).join("") || `<p class="empty">No dishes match “${escapeHtml(query)}”.</p>`;
  $("#viewCart").hidden = Cart.count() === 0;
}

document.addEventListener("click", e => {
  const el = e.target.closest("button");
  if (!el) return;
  if (el.dataset.add) {
    Cart.change(el.dataset.add, 1);
    const item = MENU.find(m => m.id === el.dataset.add);
    if (item) addedToast(item);
  } else if (el.dataset.dec) Cart.change(el.dataset.dec, -1);
  else return;
  render();
});
$("#search").addEventListener("input", e => { query = e.target.value; render(); });

Cart.badge();
if (location.hash === "#search") $("#search").focus();
Store.getMenu().then(items => { MENU = items; render(); })
  .catch(() => { $("#menuList").innerHTML = `<p class="empty">Could not load the menu. Check your connection and refresh.</p>`; });
