// Offers page: everything with an offer price today.
ART.install();
for (const [k, v] of Object.entries({ ...SHOP, freeAbove: money(SHOP.freeAbove) }))
  document.querySelectorAll(`[data-bind="${k}"]`).forEach(el => el.textContent = v);

let MENU = [];
$("#today").textContent = "Today is " + new Date().toLocaleDateString("en-IN", { weekday: "long", timeZone: "Asia/Kolkata" }) + ".";

document.addEventListener("click", e => {
  const el = e.target.closest("button[data-add]");
  if (!el) return;
  Cart.change(el.dataset.add, 1);
  const item = MENU.find(m => m.id === el.dataset.add);
  if (item) addedToast(item);
});

Store.getMenu().then(items => {
  MENU = items;
  const offers = MENU.filter(m => m.was && m.available !== false);
  $("#offerRow").innerHTML = offers.map(offerCard).join("");
  $("#offerRow").removeAttribute("aria-busy");
  $("#noOffers").hidden = offers.length > 0;
}).catch(() => { $("#offerRow").innerHTML = `<p>Could not load the offers. Check your connection and refresh.</p>`; });
