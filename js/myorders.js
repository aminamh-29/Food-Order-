// A signed-in customer's own orders (the database rules only allow reading your own).
const STATUS_TEXT = { new: "Received", confirmed: "Confirmed", preparing: "Preparing", ready: "Ready for pickup", out: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const PAY_TEXT = { cod: "Cash on delivery", pending: "Payment pending", paid: "Paid" };
let stop = null;

Store.onAuth(user => {
  if (stop) { stop(); stop = null; }
  if (!Store.canAuth || !user) {
    $("#list").innerHTML = `<p class="empty">Please <a href="login.html?next=orders.html">sign in</a> to see your orders.</p>`;
    return;
  }
  stop = Store.watchMyOrders(user.uid, orders => {
    $("#list").innerHTML = orders.map(o => `
      <article class="order ${o.status}">
        <div class="order-top"><b>${escapeHtml(o.id)}</b>
          <span>${new Date(o.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
          <span class="pill ${o.paymentStatus}">${PAY_TEXT[o.paymentStatus] || ""}</span></div>
        <ul class="items">${o.items.map(i => `<li>${i.qty} × ${escapeHtml(i.name)} <span>${money(i.price * i.qty)}</span></li>`).join("")}
          <li class="tot">Total <span>${money(o.total)}</span></li></ul>
        <p><b>${STATUS_TEXT[o.status] || o.status}</b></p>
      </article>`).join("") || `<p class="empty">No orders yet.</p>`;
  }, err => { $("#list").innerHTML = `<p class="err">Couldn't load your orders: ${escapeHtml(err.message)}</p>`; });
});
