// art: roll | cutlet | samosa | fries | cupcake | coffee | juice
// To use a real photo instead, add e.g.  photo: "images/chicken-roll.jpg"
// Starter menu. Once the admin page is in use, the live menu comes from the database.
// Prices are starting values: change them here, or from the admin page once it is set up.
const DEFAULT_MENU = [
  // Shawarma
  { id: "shawarma",        name: "Chicken Shawarma",            cat: "Shawarma",      price: 100, art: "roll",   photo: "images/shawarma-wrap.jpg",        desc: "Grilled chicken, crunchy veg and garlic sauce in a toasted wrap.", fav: true },
  { id: "cheese-shawarma", name: "Cheese Shawarma",             cat: "Shawarma",      price: 120, art: "roll",   photo: "images/shawarma.jpg",             desc: "Our classic shawarma with melted cheese and extra sauce." },

  // Fried chicken
  { id: "fried-chicken-6", name: "Fried Chicken (6 pcs)",       cat: "Fried Chicken", price: 180, art: "cutlet", photo: "images/fried-chicken.jpg",        desc: "Juicy chicken in a spiced, extra-crunchy coating.", fav: true },
  { id: "fried-chicken-12", name: "Fried Chicken (12 pcs)",     cat: "Fried Chicken", price: 340, art: "cutlet", photo: "images/fried-chicken.jpg",        desc: "The sharing bucket: twelve pieces, fried to order." },

  // Rolls
  { id: "chicken-roll",    name: "Chicken Fried Roll",          cat: "Rolls",         price: 90,  art: "roll",   photo: "images/chicken-roll.jpg",         desc: "Spiced chicken in a crisp golden crumb." },
  { id: "egg-roll",        name: "Egg Fried Roll",              cat: "Rolls",         price: 60,  art: "roll",   photo: "images/egg-roll.jpg",             desc: "Boiled egg and onion masala, fried crisp." },
  { id: "veg-roll",        name: "Veg Spring Roll",             cat: "Rolls",         price: 70,  art: "roll",   photo: "images/veg-roll.jpg",             desc: "Crunchy vegetables in a light wrapper." },

  // French fries
  { id: "french-fries",    name: "French Fries",               cat: "French Fries",  price: 80,  art: "fries",  photo: "images/french-fries.jpg",         desc: "Golden and crisp outside, fluffy inside, served with ketchup." },
  { id: "fries",           name: "Masala Fries",               cat: "French Fries",  price: 90,  art: "fries",  photo: "images/fries.jpg",                desc: "Hot fries tossed in house masala." },

  // Burgers
  { id: "burger",          name: "Smash Cheese Burger",         cat: "Burgers",       price: 140, art: "roll",   photo: "images/burger.jpg",               desc: "Juicy smashed patty, melted cheese and a toasted bun." },
  { id: "chicken-burger",  name: "Crispy Chicken Burger",       cat: "Burgers",       price: 160, art: "roll",   photo: "images/chicken-burger.jpg",       desc: "Crunchy fried chicken, cheese, pickles and mayo on a sesame bun." },
  { id: "chicken-sandwich", name: "Fried Chicken Sandwich",     cat: "Burgers",       price: 150, art: "roll",   photo: "images/chicken-sandwich.jpg",     desc: "Fried chicken with creamy herb slaw in a soft bun." },

  // Loaded fries
  { id: "cheese-loaded-fries", name: "Chicken Cheese Loaded Fries", cat: "Loaded Fries", price: 150, art: "fries", photo: "images/loaded-cheese-fries.jpg", desc: "Fries piled with crispy chicken bites and poured-over cheese sauce.", fav: true },
  { id: "loaded-fries",    name: "Loaded Fries",               cat: "Loaded Fries",  price: 130, art: "fries",  photo: "images/loaded-fries.jpg",         desc: "Crispy fries topped with cheese sauce and meat bites." },

  // Everything else on the old menu
  { id: "cutlet",          name: "Chicken Cutlet",              cat: "Snacks",        price: 40,  art: "cutlet", photo: "images/cutlet.jpg",               desc: "Crumb-coated patty with a soft centre." },
  { id: "samosa",          name: "Samosa (2 pcs)",              cat: "Snacks",        price: 35,  art: "samosa", photo: "images/samosa.jpg",               desc: "Potato and pea filling, flaky pastry." },
  { id: "cupcake",         name: "Choco Cupcake",               cat: "Sweets",        price: 50,  art: "cupcake", photo: "images/cupcake.jpg",             desc: "Soft chocolate sponge with cream." },
  { id: "coffee",          name: "Cappuccino",                  cat: "Drinks",        price: 70,  art: "coffee", photo: "images/coffee.jpg",               desc: "Strong coffee with velvety foam." },
  { id: "lime",            name: "Fresh Lime Juice",            cat: "Drinks",        price: 40,  art: "juice",  photo: "images/lime.jpg",                 desc: "Sweet, salted or mixed." }
];
