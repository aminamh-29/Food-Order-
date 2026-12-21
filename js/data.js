// art: roll | cutlet | samosa | fries | cupcake | coffee | juice
// photo: images/menu_item_NNN.jpg  (shown instead of the drawn art)
// Starter menu. Once the admin page is in use, the live menu comes from the database.
const DEFAULT_MENU = [

  // Lemon Items
  { id: "lemon-fresh-lime", name: "Fresh Lime", cat: "Lemon Items", price: 20, art: "juice", photo: "images/menu_item_001.jpg", desc: "" },
  { id: "lemon-mint-lime", name: "Mint Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_002.jpg", desc: "" },
  { id: "lemon-pineapple-lime", name: "Pineapple Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_003.jpg", desc: "" },
  { id: "lemon-grape-lime", name: "Grape Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_004.jpg", desc: "" },
  { id: "lemon-orange-lime", name: "Orange Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_005.jpg", desc: "" },
  { id: "lemon-oregano-lime", name: "Oregano Lime", cat: "Lemon Items", price: 40, art: "juice", photo: "images/menu_item_006.jpg", desc: "" },
  { id: "lemon-ginger-lime", name: "Ginger Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_007.jpg", desc: "" },
  { id: "lemon-ginger-mint", name: "Ginger Mint", cat: "Lemon Items", price: 40, art: "juice", photo: "images/menu_item_008.jpg", desc: "" },
  { id: "lemon-mango-lime", name: "Mango Lime", cat: "Lemon Items", price: 30, art: "juice", photo: "images/menu_item_009.jpg", desc: "" },
  { id: "lemon-blue-lime", name: "Blue Lime", cat: "Lemon Items", price: 40, art: "juice", photo: "images/menu_item_010.jpg", desc: "" },

  // Fresh Juice
  { id: "fresh-watermelon-juice", name: "Watermelon Juice", cat: "Fresh Juice", price: 50, art: "juice", photo: "images/menu_item_011.jpg", desc: "" },
  { id: "fresh-grape-juice", name: "Grape Juice", cat: "Fresh Juice", price: 60, art: "juice", photo: "images/menu_item_012.jpg", desc: "" },
  { id: "fresh-pineapple-juice", name: "Pineapple Juice", cat: "Fresh Juice", price: 60, art: "juice", photo: "images/menu_item_013.jpg", desc: "" },
  { id: "fresh-orange-juice", name: "Orange Juice", cat: "Fresh Juice", price: 70, art: "juice", photo: "images/menu_item_014.jpg", desc: "" },
  { id: "fresh-sarbath-juice", name: "Sarbath Juice", cat: "Fresh Juice", price: 30, art: "juice", photo: "images/menu_item_015.jpg", desc: "" },
  { id: "fresh-apple-juice", name: "Apple Juice", cat: "Fresh Juice", price: 80, art: "juice", photo: "images/menu_item_016.jpg", desc: "" },
  { id: "fresh-anar-juice", name: "Anar Juice", cat: "Fresh Juice", price: 80, art: "juice", photo: "images/menu_item_017.jpg", desc: "" },
  { id: "fresh-papaya-juice", name: "Papaya Juice", cat: "Fresh Juice", price: 60, art: "juice", photo: "images/menu_item_018.jpg", desc: "" },
  { id: "fresh-mango-juice", name: "Mango Juice", cat: "Fresh Juice", price: 70, art: "juice", photo: "images/menu_item_019.jpg", desc: "" },

  // Chocolate & Ice Cream
  { id: "chocolate-oreo", name: "Oreo", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_020.jpg", desc: "" },
  { id: "chocolate-snickers", name: "Snickers", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_021.jpg", desc: "" },
  { id: "chocolate-kitkat", name: "KitKat", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_022.jpg", desc: "" },
  { id: "chocolate-five-star", name: "Five Star", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_023.jpg", desc: "" },
  { id: "chocolate-galaxy", name: "Galaxy", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_024.jpg", desc: "" },
  { id: "chocolate-monster", name: "Monster", cat: "Chocolate & Ice Cream", price: 100, art: "cupcake", photo: "images/menu_item_025.jpg", desc: "" },
  { id: "chocolate-vanilla-ice-cream", name: "Vanilla Ice Cream", cat: "Chocolate & Ice Cream", price: 80, art: "cupcake", photo: "images/menu_item_027.jpg", desc: "" },
  { id: "chocolate-butter-scotch", name: "Butter Scotch", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_028.jpg", desc: "" },
  { id: "chocolate-strawberry-ice-cream", name: "Strawberry Ice Cream", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_029.jpg", desc: "" },
  { id: "chocolate-pista", name: "Pista", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_030.jpg", desc: "" },
  { id: "chocolate-chocolate", name: "Chocolate", cat: "Chocolate & Ice Cream", price: 90, art: "cupcake", photo: "images/menu_item_031.jpg", desc: "" },

  // Soda Sweet & Salt
  { id: "soda-lime", name: "Lime Soda", cat: "Soda Sweet & Salt", price: 20, art: "juice", photo: "images/menu_item_032.jpg", desc: "" },
  { id: "soda-sarbath-soda", name: "Sarbath Soda", cat: "Soda Sweet & Salt", price: 25, art: "juice", photo: "images/menu_item_033.jpg", desc: "" },
  { id: "soda-chilli", name: "Chilli Soda", cat: "Soda Sweet & Salt", price: 30, art: "juice", photo: "images/menu_item_034.jpg", desc: "" },
  { id: "soda-pineapple-soda", name: "Pineapple Soda", cat: "Soda Sweet & Salt", price: 60, art: "juice", photo: "images/menu_item_035.jpg", desc: "" },
  { id: "soda-orange-soda", name: "Orange Soda", cat: "Soda Sweet & Salt", price: 60, art: "juice", photo: "images/menu_item_036.jpg", desc: "" },
  { id: "soda-grape-soda", name: "Grape Soda", cat: "Soda Sweet & Salt", price: 60, art: "juice", photo: "images/menu_item_037.jpg", desc: "" },
  { id: "soda-watermelon-soda", name: "Watermelon Soda", cat: "Soda Sweet & Salt", price: 60, art: "juice", photo: "images/menu_item_038.jpg", desc: "" },
  { id: "soda-raw-mango", name: "Raw Mango Soda", cat: "Soda Sweet & Salt", price: 60, art: "juice", photo: "images/menu_item_039.jpg", desc: "" },

  // Avil Milk
  { id: "avil-normal", name: "Normal Avil Milk", cat: "Avil Milk", price: 40, art: "cupcake", photo: "images/menu_item_040.jpg", desc: "" },
  { id: "avil-special", name: "Special Avil Milk", cat: "Avil Milk", price: 50, art: "cupcake", photo: "images/menu_item_041.jpg", desc: "" },
  { id: "avil-special-fruit", name: "Special Fruit Avil Milk", cat: "Avil Milk", price: 60, art: "cupcake", photo: "images/menu_item_042.jpg", desc: "" },
  { id: "avil-fruit-and-nut", name: "Fruit & Nut Avil Milk", cat: "Avil Milk", price: 80, art: "cupcake", photo: "images/menu_item_043.jpg", desc: "" },

  // Mojito
  { id: "mojito-blue", name: "Blue Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_044.jpg", desc: "" },
  { id: "mojito-mint-and-lime", name: "Mint & Lime Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_045.jpg", desc: "" },
  { id: "mojito-green-apple", name: "Green Apple Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_046.jpg", desc: "" },
  { id: "mojito-watermelon-mojito", name: "Watermelon Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_047.jpg", desc: "" },
  { id: "mojito-strawberry-mojito", name: "Strawberry Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_048.jpg", desc: "" },
  { id: "mojito-passion-fruit", name: "Passion Fruit Mojito", cat: "Mojito", price: 70, art: "juice", photo: "images/menu_item_049.jpg", desc: "" },

  // Milk Shake
  { id: "milk-chikku", name: "Chikku", cat: "Milk Shake", price: 70, art: "coffee", photo: "images/menu_item_138.jpg", desc: "" },
  { id: "milk-mango-shake", name: "Mango Shake", cat: "Milk Shake", price: 80, art: "coffee", photo: "images/menu_item_139.jpg", desc: "" },
  { id: "milk-avocado", name: "Avocado", cat: "Milk Shake", price: 90, art: "coffee", photo: "images/menu_item_140.jpg", desc: "" },
  { id: "milk-papaya-shake", name: "Papaya Shake", cat: "Milk Shake", price: 70, art: "coffee", photo: "images/menu_item_141.jpg", desc: "" },
  { id: "milk-sharjah", name: "Sharjah", cat: "Milk Shake", price: 70, art: "coffee", photo: "images/menu_item_142.jpg", desc: "" },
  { id: "milk-apple-shake", name: "Apple Shake", cat: "Milk Shake", price: 90, art: "coffee", photo: "images/menu_item_143.jpg", desc: "" },
  { id: "milk-anar-shake", name: "Anar Shake", cat: "Milk Shake", price: 90, art: "coffee", photo: "images/menu_item_144.jpg", desc: "" },
  { id: "milk-tender", name: "Tender", cat: "Milk Shake", price: 80, art: "coffee", photo: "images/menu_item_145.jpg", desc: "" },
  { id: "milk-saudi", name: "Saudi", cat: "Milk Shake", price: 90, art: "coffee", photo: "images/menu_item_146.jpg", desc: "" },
  { id: "milk-fig", name: "Fig", cat: "Milk Shake", price: 90, art: "coffee", photo: "images/menu_item_147.jpg", desc: "" },
  { id: "milk-cold-coffee", name: "Cold Coffee", cat: "Milk Shake", price: 60, art: "coffee", photo: "images/menu_item_148.jpg", desc: "" },
  { id: "milk-cold-boost", name: "Cold Boost", cat: "Milk Shake", price: 60, art: "coffee", photo: "images/menu_item_149.jpg", desc: "" },
  { id: "milk-cold-horlicks", name: "Cold Horlicks", cat: "Milk Shake", price: 60, art: "coffee", photo: "images/menu_item_150.jpg", desc: "" },

  // Falooda
  { id: "falooda-salad-normal", name: "Salad Normal", cat: "Falooda", price: 70, art: "cupcake", photo: "images/menu_item_062.jpg", desc: "" },
  { id: "falooda-special-salad", name: "Special Salad", cat: "Falooda", price: 80, art: "cupcake", photo: "images/menu_item_063.jpg", desc: "" },
  { id: "falooda-vanilla-falooda", name: "Vanilla Falooda", cat: "Falooda", price: 100, art: "cupcake", photo: "images/menu_item_064.jpg", desc: "" },
  { id: "falooda-fancy", name: "Fancy", cat: "Falooda", price: 100, art: "cupcake", photo: "images/menu_item_065.jpg", desc: "" },
  { id: "falooda-queen", name: "Queen", cat: "Falooda", price: 110, art: "cupcake", photo: "images/menu_item_066.jpg", desc: "" },
  { id: "falooda-royal", name: "Royal", cat: "Falooda", price: 130, art: "cupcake", photo: "images/menu_item_067.jpg", desc: "" },
  { id: "falooda-special-falooda", name: "Special Falooda", cat: "Falooda", price: 150, art: "cupcake", photo: "images/menu_item_068.jpg", desc: "" },
  { id: "falooda-putt-ice-cream", name: "Putt Ice Cream", cat: "Falooda", price: 250, art: "cupcake", photo: "images/menu_item_069.jpg", desc: "" },

  // Burger
  { id: "chicken-burger", name: "Chicken Patty Burger", cat: "Burger", price: 89, art: "roll", photo: "images/menu_item_070.jpg", desc: "" },
  { id: "burger-chicken-patty-burger-big", name: "Chicken Patty Burger Big", cat: "Burger", price: 119, art: "roll", photo: "images/menu_item_071.jpg", desc: "" },
  { id: "burger-zinger-burger", name: "Zinger Burger", cat: "Burger", price: 99, art: "roll", photo: "images/menu_item_072.jpg", desc: "", fav: true },
  { id: "burger-zinger-burger-big", name: "Zinger Burger Big", cat: "Burger", price: 129, art: "roll", photo: "images/menu_item_073.jpg", desc: "" },

  // Shawarma
  { id: "shawarma-mini-roll-shawarma", name: "Mini Roll Shawarma", cat: "Shawarma", price: 90, art: "roll", photo: "images/menu_item_074.jpg", desc: "" },
  { id: "shawarma-shawarma-roll", name: "Shawarma Roll", cat: "Shawarma", price: 120, art: "roll", photo: "images/menu_item_075.jpg", desc: "", fav: true },
  { id: "shawarma-shawarma-cheese", name: "Shawarma Cheese", cat: "Shawarma", price: 140, art: "roll", photo: "images/menu_item_076.jpg", desc: "" },
  { id: "shawarma-shawarma-full-meat", name: "Shawarma Full Meat", cat: "Shawarma", price: 150, art: "roll", photo: "images/menu_item_077.jpg", desc: "" },

  // Fried Chicken
  { id: "fried-fried-chicken-full", name: "Fried Chicken Full", cat: "Fried Chicken", price: 579, art: "cutlet", photo: "images/menu_item_079.jpg", desc: "", fav: true },
  { id: "fried-fried-half", name: "Fried Half", cat: "Fried Chicken", price: 279, art: "cutlet", photo: "images/menu_item_078.jpg", desc: "" },
  { id: "fried-fried-quarter", name: "Fried Quarter", cat: "Fried Chicken", price: 149, art: "cutlet", photo: "images/menu_item_080.jpg", desc: "" },

  // Sandwich
  { id: "sandwich-chicken-samoona", name: "Chicken Samoona", cat: "Sandwich", price: 50, art: "roll", photo: "images/menu_item_082.jpg", desc: "" },
  { id: "sandwich-chicken-club", name: "Chicken Club", cat: "Sandwich", price: 120, art: "roll", photo: "images/menu_item_083.jpg", desc: "" },
  { id: "sandwich-fried-roll", name: "Fried Roll", cat: "Sandwich", price: 110, art: "roll", photo: "images/menu_item_084.jpg", desc: "" },
  { id: "sandwich-loaded-fries", name: "Loaded Fries", cat: "Sandwich", price: 190, art: "roll", photo: "images/menu_item_085.jpg", desc: "" },
  { id: "sandwich-fried-momos", name: "Fried Momos", cat: "Sandwich", price: 139, art: "roll", photo: "images/menu_item_086.jpg", desc: "" },

  // Starters
  { id: "starters-nugget-8-pcs", name: "Nugget 8 Pcs", cat: "Starters", price: 149, art: "cutlet", photo: "images/menu_item_087.jpg", desc: "" },
  { id: "starters-crab-lollipop-5-pcs", name: "Crab Lollipop 5 Pcs", cat: "Starters", price: 149, art: "cutlet", photo: "images/menu_item_088.jpg", desc: "" },
  { id: "starters-special-prawns-french-fries", name: "Special Prawns French Fries", cat: "Starters", price: 149, art: "cutlet", photo: "images/menu_item_089.jpg", desc: "" },
  { id: "starters-popcorn-chicken", name: "Popcorn Chicken", cat: "Starters", price: 149, art: "cutlet", photo: "images/menu_item_090.jpg", desc: "" },
  { id: "starters-french-fries", name: "French Fries", cat: "Starters", price: 90, art: "cutlet", photo: "images/menu_item_091.jpg", desc: "" }
];
