# Fried Roll Cafe: setup

Static site (no build step). Orders and the menu are stored in **Firebase Firestore**, which has a
free plan (Spark) that needs no card. Hosting is also free. Payment is Cash on Delivery or a UPI
link/QR; there is no payment gateway.

Try it first: `npm run dev`, open http://localhost:3000. Until Firebase is connected the site runs in
**demo mode** (orders stay in your browser; admin password is `demo123`).

## 1. Put in your own details: `js/config.js`
- `whatsapp`: your WhatsApp number, 10 digits, no +91 (the site adds 91).
- `upiId`: your UPI ID, e.g. `name@okhdfcbank`. Until set, the UPI option is disabled.
- `phone`, `address`, `hours`, `deliveryFee`, `freeAbove`.

## 2. Create the free database
1. Go to https://console.firebase.google.com → **Add project** (turn Google Analytics off).
2. **Build → Firestore Database → Create database**. Pick a region near you (e.g. `asia-south1`
   Mumbai), start in **production mode**.
3. **Project settings (gear) → Your apps → `</>` Web** → register an app → copy the `firebaseConfig`
   values (`apiKey`, `authDomain`, `projectId`, `appId`) into `FIREBASE_CONFIG` in `js/config.js`.
   (These values are not secret; the rules below are what protect your data.)

## 3. Admin password
1. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
2. **Users → Add user**: your email and a strong password. This is your admin login.

## 4. Lock the database with rules
1. In Firebase **Authentication → Users**, copy your admin account's **User UID**.
2. In `firestore.rules`, replace `REPLACE_WITH_ADMIN_UID` with it, then run `npx firebase-tools deploy --only firestore:rules` (or paste the file into Firestore → Rules → Publish).
Result: anyone can read the menu and place a (validated) order; only your signed-in admin account can
read orders, confirm payments or edit the menu.

## 5. Put it online (free)
Upload this folder to Netlify Drop (https://app.netlify.com/drop), Cloudflare Pages, or GitHub Pages.
It is served over https, which "Use my current location" requires. Then in Firebase
**Authentication → Settings → Authorized domains**, add your site's domain.

## 6. Use it
Open `/admin.html` (also linked as "Staff login" in the footer), sign in, then:
- **Menu items → Load starter menu into database** to copy the sample menu, then edit, add (with photo
  upload) or delete items. Untick *Available* for "Sold out".
- **Orders** update live. UPI orders show **Payment pending** until you check your bank/UPI app and tap
  **Confirm payment received**.

## Notes
- Item prices are calculated in the customer's browser. Check the order total against the menu when
  confirming. A cheater could alter a price, and the rules cannot verify it without a paid backend.
- UPI deep links to a personal UPI ID are sometimes limited by apps like GPay/PhonePe. The QR and the
  copyable UPI ID work with any app. A merchant UPI ID works best.
- Free-plan limits (about 50k reads and 20k writes per day) are far above what a small cafe needs.
- Photos you upload are shrunk to about 480 px and stored inside the menu item, so no paid file storage
  is needed.
