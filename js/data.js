// Edit this file to change shop details, prices and menu items.
const SHOP = {
  currency: "₹",
  phone: "+91 00000 00000",
  address: "Your street, your town",
  hours: "Open daily 10 AM – 10 PM",
  whatsapp: "",          // e.g. "919812345678" to receive orders on WhatsApp
  deliveryFee: 40,
  freeAbove: 400
};

// art: roll | cutlet | samosa | fries | cupcake | coffee | juice
// To use a real photo instead, add e.g.  photo: "images/chicken-roll.jpg"
const MENU = [
  { id: "chicken-roll", name: "Chicken Fried Roll", cat: "Rolls",  price: 90,  art: "roll", photo: "images/chicken-roll.jpg",    desc: "Spiced chicken in a crisp golden crumb.", fav: true },
  { id: "egg-roll",     name: "Egg Fried Roll",     cat: "Rolls",  price: 60,  art: "roll", photo: "images/egg-roll.jpg",    desc: "Boiled egg and onion masala, fried crisp." },
  { id: "veg-roll",     name: "Veg Spring Roll",    cat: "Rolls",  price: 70,  art: "roll", photo: "images/veg-roll.jpg",    desc: "Crunchy vegetables in a light wrapper." },
  { id: "shawarma",     name: "Chicken Shawarma",   cat: "Rolls",  price: 100, art: "roll", photo: "images/shawarma.jpg", desc: "Juicy chicken, veggies and garlic sauce, rolled fresh." },
  { id: "cutlet",       name: "Chicken Cutlet",     cat: "Snacks", price: 40,  art: "cutlet", photo: "images/cutlet.jpg",  desc: "Crumb-coated patty with a soft centre.", fav: true },
  { id: "samosa",       name: "Samosa (2 pcs)",     cat: "Snacks", price: 35,  art: "samosa", photo: "images/samosa.jpg",  desc: "Potato and pea filling, flaky pastry." },
  { id: "fries",        name: "Masala Fries",       cat: "Snacks", price: 80,  art: "fries", photo: "images/fries.jpg",   desc: "Hot fries tossed in house masala." },
  { id: "loaded-fries", name: "Loaded Fries",       cat: "Snacks", price: 130, art: "fries", photo: "images/loaded-fries.jpg", desc: "Crispy fries topped with cheese sauce and meat bites." },
  { id: "cupcake",      name: "Choco Cupcake",      cat: "Sweets", price: 50,  art: "cupcake", photo: "images/cupcake.jpg", desc: "Soft chocolate sponge with cream.", fav: true },
  { id: "coffee",       name: "Cappuccino",         cat: "Drinks", price: 70,  art: "coffee", photo: "images/coffee.jpg",  desc: "Strong coffee with velvety foam." },
  { id: "lime",         name: "Fresh Lime Juice",   cat: "Drinks", price: 40,  art: "juice", photo: "images/lime.jpg",   desc: "Sweet, salted or mixed." }
];
