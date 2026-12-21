// Cart page: change quantity, remove, total, proceed to checkout.
ART.install();
let MENU = [];

function render() {
  const { lines, subtotal, deliveryFee, total } = Cart.lines(MENU);
  if (!lines.length) {
    $("#cartItems").innerHTML = `<p class="empty">Your cart is empty.</p>`;
    $("#cartFoot").innerHTML = `<a class="btn full primary" href="index.html#menu">Browse the menu</a>`;
    return;
  }
  $("#cartItems").innerHTML = lines.map(({ item, qty }) => `
    <div class="line">
      <div class="thumb">${picture(item)}</div>
      <div><b>${escapeHtml(item.name)}</b><small>${money(item.price)} each &middot; ${money(item.price * qty)}</small></div>
      <div class="qty">
        <button type="button" data-dec="${escapeHtml(item.id)}" aria-label="One less ${escapeHtml(item.name)}">−</button>
        <span>${qty}</span>
        <button type="button" data-inc="${escapeHtml(item.id)}" aria-label="One more ${escapeHtml(item.name)}">+</button>
      </div>
      <button type="button" class="rm" data-rm="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
    </div>`).join("");

  const toFree = SHOP.freeAbove - subtotal;
  $("#cartFoot").innerHTML = `
    <div class="sum"><span>Subtotal</span><span>${money(subtotal)}</span></div>
    <div class="sum"><span>Delivery</span><span>${deliveryFee ? money(deliveryFee) : "Free"}</span></div>
    ${toFree > 0 ? `<p class="hint">Add ${money(toFree)} more for free delivery.</p>` : ""}
    <div class="sum big"><span>Total</span><span>${money(total)}</span></div>
    <button type="button" class="btn full primary" id="proceed">Proceed to Checkout</button>`;
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.inc) Cart.change(b.dataset.inc, 1);
  else if (b.dataset.dec) Cart.change(b.dataset.dec, -1);
  else if (b.dataset.rm) Cart.remove(b.dataset.rm);
  else if (b.id === "proceed") {
    // Checkout only opens when reached from here.
    sessionStorage.setItem("frc-from-cart", "1");
    location.href = "checkout.html";
    return;
  }
  else return;
  render();
});

Store.getMenu().then(items => { MENU = items; render(); })
  .catch(() => { $("#cartItems").innerHTML = `<p class="empty">Could not load the menu. Check your connection and refresh.</p>`; });
