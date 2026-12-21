// Customer sign-in: Google, email + password, phone (SMS code).
const next = (() => {
  const n = new URLSearchParams(location.search).get("next");
  return n && /^[a-z]+\.html$/.test(n) ? n : "index.html#menu";   // same-site pages only
})();
$("#continueBtn").href = next;
$("#demoNote").hidden = Store.canAuth;

const say = t => { $("#msg").textContent = t || ""; };
const ERR = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "No account with that email. Tap Create account.",
  "auth/email-already-in-use": "That email already has an account. Tap Sign in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "That email doesn't look right.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes.",
  "auth/popup-closed-by-user": "",
  "auth/cancelled-popup-request": "",
  "auth/unauthorized-domain": "This website's address isn't allowed yet. Add it under Firebase → Authentication → Settings → Authorized domains.",
  "auth/operation-not-allowed": "That sign-in method isn't turned on in Firebase yet.",
  "auth/invalid-phone-number": "Enter a valid 10-digit mobile number.",
  "auth/invalid-verification-code": "That code is wrong. Check the SMS and try again.",
  "auth/code-expired": "That code has expired. Request a new one.",
  "auth/captcha-check-failed": "Verification failed. Refresh and try again.",
  "auth/billing-not-enabled": "SMS sign-in isn't available on this Firebase plan. Use Google or email instead.",
  "auth/quota-exceeded": "SMS limit reached. Use Google or email instead.",
  "auth/network-request-failed": "Network problem. Check your connection."
};
const fail = e => say(ERR[e.code] ?? "Something went wrong: " + (e.message || e.code));
const run = async (fn, btn, ok) => {
  say(""); busy(btn, true);
  try { await fn(); if (ok) notify(ok); }
  catch (e) { fail(e); if (ERR[e.code] !== "") notify("That didn't work. See the message below.", "error"); }
  finally { busy(btn, false); }
};

$("#google").addEventListener("click", () => run(() => Store.signInGoogle(), $("#google"), "Signed in"));

let act = "in";
$("#emailForm").addEventListener("click", e => { if (e.target.dataset.act) act = e.target.dataset.act; });
$("#emailForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = $("#email").value.trim(), pw = $("#password").value;
  run(() => act === "up" ? Store.signUpEmail(email, pw) : Store.signIn(email, pw), e.submitter, act === "up" ? "Account created. You are signed in." : "Signed in");
});
$("#forgot").addEventListener("click", () => run(async () => {
  const email = $("#email").value.trim();
  if (!email) return say("Type your email above first.");
  await Store.resetPassword(email);
  say("Password reset email sent. Check your inbox.");
}));

$("#phoneForm").addEventListener("submit", e => {
  e.preventDefault();
  const n = $("#phoneNo").value.replace(/\D/g, "");
  if (!/^[6-9]\d{9}$/.test(n)) return say("Enter a valid 10-digit mobile number.");
  run(async () => {
    await Store.phoneStart(n, "recaptcha"); $("#phoneForm").hidden = true; $("#codeForm").hidden = false; $("#code").focus();
    notify("Code sent. Check your SMS.");
  }, $("#sendCode"));
});
$("#codeForm").addEventListener("submit", e => {
  e.preventDefault();
  run(() => Store.phoneConfirm($("#code").value.trim()), e.submitter, "Signed in");
});
$("#changeNo").addEventListener("click", () => { $("#codeForm").hidden = true; $("#phoneForm").hidden = false; say(""); });

$("#signOut").addEventListener("click", () => Store.signOut());

Store.onAuth(user => {
  $("#signedOut").hidden = !!user;
  $("#signedIn").hidden = !user;
  if (user) {
    $("#who").textContent = user.name || user.email || user.phone || "You are signed in";
    if (new URLSearchParams(location.search).get("next")) location.replace(next);
  }
});
