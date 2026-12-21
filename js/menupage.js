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

function render() {
  const q = query.trim().toLowerCase();
  const shown = MENU.filter(m => !q || `${m.name} ${m.desc || ""} ${m.cat || ""}`.toLowerCase().includes(q));
  const cats = [...new Set(shown.map(m => m.cat || "Other"))];
  $("#catJump").innerHTML = cats.map(c => `<a href="#${slug(c)}">${escapeHtml(c)}</a>`).join("");
  $("#menuList").innerHTML = cats.map(c => `
    <section class="menu-cat" id="${slug(c)}">
      <h2><small>Our</small>${escapeHtml(c)}</h2>
      ${shown.filter(m => (m.cat || "Other") === c).map((m, i) => `
        <article class="menu-item${i % 2 ? " flip" : ""}${m.available === false ? " off" : ""}">
          <div class="pic">${picture(m)}</div>
          <div class="info"><h4>${escapeHtml(m.name)}</h4>${m.fav ? `<span class="tag">Signature</span>` : ""}<p>${escapeHtml(m.desc || "")}</p>
            <div class="buy"><b>${money(m.price)}</b>${control(m)}</div></div>
        </article>`).join("")}
    </section>`).join("") || `<p class="empty">No dishes match “${escapeHtml(query)}”.</p>`;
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
Store.getMenu().then(items => { MENU = items; render(); })
  .catch(() => { $("#menuList").innerHTML = `<p class="empty">Could not load the menu. Check your connection and refresh.</p>`; });
