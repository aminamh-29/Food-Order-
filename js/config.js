// ============================================================
//  EDIT THIS FILE: it holds everything specific to your shop.
// ============================================================
const SHOP = {
  name: "Fried Roll Cafe",
  currency: "₹",
  phone: "+91 96336 26749  |  +91 90371 57279",
  address: "Your street, your town",
  hours: "Open daily 10 AM – 10 PM",
  deliveryFee: 40,
  freeAbove: 400,

  // Orders are sent to this WhatsApp number: 10 digits, WITHOUT +91.
  whatsapp: "8089957854",

  // UPI payments go to this ID.
  upiId: "aminamh2920-1@oksbi",
  upiName: "Fried Roll Cafe"       // name shown in the customer's UPI app
};

// Paste your Firebase web config here (see README-SETUP.md, step 3).
// While apiKey is empty the site runs in DEMO MODE: orders stay in this browser only.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC6cZgDDgPtAvn73DLnZc0AKp2qcDvh6RI",
  authDomain: "fried-roll-cafe-fayiz.firebaseapp.com",
  projectId: "fried-roll-cafe-fayiz",
  appId: "1:401624860807:web:f8ff537c4b9f2a764f5022"
};
