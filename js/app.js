(function () {
"use strict";

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

let products = [
  { id: "doll", name: "Crochet Doll – Pink Dress", price: 1200, category: "Dolls", image: "crochet-doll-pink-dress.png", label: "Dolls", description: "A soft, hand-crocheted doll wearing a beautiful pink dress. Made with love using premium quality yarn." },
  { id: "rose", name: "Rose Bouquet", price: 350, category: "Crochet Flowers", image: "rose-bouquet.png", label: "Crochet Flowers", description: "A cheerful bouquet of crocheted roses that stays in bloom all year." },
  { id: "keyring", name: "Cute Keyring", price: 150, category: "Keyrings", image: "cute-keyring.png", label: "Keyrings", description: "A small handmade keyring with warm gold details and a crocheted flower." },
  { id: "dress", name: "Crochet Dress – Pink", price: 800, category: "Dresses", image: "crochet-dress-pink.png", label: "Dresses", description: "A pretty pink crochet dress made for a special little wardrobe." },
  { id: "sweater", name: "Handmade Sweater", price: 1200, category: "Sweaters", image: "handmade-sweater.png", label: "Sweaters", description: "A cozy hand-crocheted sweater with a classic fair-isle inspired pattern." },
  { id: "cute-doll", name: "Crochet Doll – Cute Style", price: 1200, category: "Dolls", image: "crochet-doll-cute-style.png", label: "Dolls", description: "A sweet little doll made with care and a sunny pink crochet dress." },
  { id: "cherry", name: "Cherry Keyring", price: 150, category: "Keyrings", image: "cherry-keyring.png", label: "Keyrings", description: "A playful handmade keyring with cherry-red crocheted charms." },
  { id: "cardigan", name: "Crochet Cardigan", price: 1600, category: "Sweaters", image: "crochet-cardigan.png", label: "Sweaters", description: "A cream floral cardigan with a soft handmade finish and wooden buttons." }
];

// Public Supabase settings. These are safe in the browser because the database
// policies in supabase/migrations only expose active products.
const SUPABASE_URL = "https://dhtlrenjdupvitzvbzft.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8lwG8EIgOMsc3notkizqoA_dWSlSu-j";
const SUPABASE_HEADERS = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY
};

const asset = (path) => "./assets/" + path;
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const validPages = ["home", "shop", "product", "cart", "login", "about", "contact"];

const filters = ["All Products", "Dolls", "Crochet Flowers", "Keyrings", "Dresses", "Sweaters"];
const sampleCart = [
  { id: "doll", quantity: 1 },
  { id: "rose", quantity: 1 },
  { id: "keyring", quantity: 1 }
];

const heroSlides = [
  { type: "intro" },
  { type: "image", image: "hero-slide-bunny-bear.jpg", alt: "Knit & Knot, Handmade with Love. Crochet dolls, handmade clothes and cute accessories. A crochet bunny, bear and kitten beside a bouquet of crochet tulips.", cta: { left: 18.5, top: 63.2, width: 15.6, height: 7.5 } },
  { type: "image", image: "hero-slide-doll-bunny.jpg", alt: "Knit & Knot, Handmade with Love. Crochet dolls, handmade clothes and unique gifts. A curly-haired crochet doll in a pink hat holding a crochet bunny.", cta: { left: 21.8, top: 60.7, width: 14.7, height: 7.4 } }
];
const HERO_INTERVAL = 6000;


function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem("knit-knot-cart"));
    return Array.isArray(stored) ? stored : sampleCart;
  } catch {
    return sampleCart;
  }
}

function readLastOrder() {
  try { return JSON.parse(localStorage.getItem("knit-knot-last-order")) || null; } catch { return null; }
}

const state = {
  page: location.hash.replace("#", "").split("?")[0] || "home",
  selectedProduct: "doll",
  filter: "All Products",
  sort: "newest",
  detailQuantity: 1,
  cart: readCart(),
  favorites: new Set(),
  payment: "",
  payVia: "esewa",
  card: { number: "", name: "", expiry: "", cvv: "" },
  payError: "",
  processing: "",
  lastOrder: readLastOrder(),
  loadedConfirmationId: "",
  heroSlide: 0,
  detailTab: "description",
  previousPage: "home",
  lightbox: false
};


if (!validPages.includes(state.page)) state.page = "home";

const money = (value) => "Rs. " + value.toLocaleString("en-IN");
const productById = (id) => products.find((product) => product.id === id);
const picture = (product, className = "") => '<img class="' + className + '" src="' + asset("images/" + product.image) + '" alt="' + product.name + '">';
const cartCount = () => state.cart.reduce((count, item) => count + item.quantity, 0);
const cartRows = () => state.cart.map((item) => ({ ...productById(item.id), quantity: item.quantity })).filter(Boolean);
const subtotal = () => cartRows().reduce((total, product) => total + product.price * product.quantity, 0);
const shipping = () => cartRows().length ? 100 : 0;
const total = () => subtotal() + shipping();

function saveCart() {
  localStorage.setItem("knit-knot-cart", JSON.stringify(state.cart));
}

function icon(name) {
  const paths = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7"></circle><path d="m16 16 4.6 4.6"></path></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.3" r="3.7"></circle><path d="M4.6 21c.5-4.2 3.2-6.5 7.4-6.5s6.9 2.3 7.4 6.5"></path></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 8.3h14.8l-1 12H5.6l-1-12Z"></path><path d="M8.7 8.3V6.7a3.3 3.3 0 0 1 6.6 0v1.6"></path></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.3-8.8 10.3S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.8 1.8Z"></path></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 19 6v5.4c0 4.8-3.1 7.8-7 9.4-3.9-1.6-7-4.6-7-9.4V6l7-2.8Z"></path><path d="m8.7 12.1 2.1 2.1 4.4-4.5"></path></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9L12 3Z"></path></svg>'
  };
  return paths[name] || "";
}

function header() {
  const shopActive = state.page === "shop" || state.page === "product";
  const nav = [
    ["home", "Home", state.page === "home"],
    ["shop", "Shop", shopActive],
    ["about", "About Us", state.page === "about"],
    ["contact", "Contact", state.page === "contact"]
  ].map((item) => '<button data-page="' + item[0] + '" class="' + (item[2] ? "active" : "") + '">' + item[1] + '</button>').join("");

  return '<header class="site-header">' +
    '<button class="brand" data-page="home" aria-label="Knit and Knot home"><span class="brand-name">Knit &amp; Knot</span><span class="brand-tagline">Handcrafted with Love <span>♥</span></span></button>' +
    '<nav class="main-nav" aria-label="Main navigation">' + nav + '</nav>' +
    '<div class="header-actions"><button class="icon-button" data-action="search" aria-label="Search">' + icon("search") + '</button><button class="icon-button" data-page="login" aria-label="Your account">' + icon("user") + '</button><button class="icon-button" data-page="cart" aria-label="Shopping bag">' + icon("bag") + '<span class="bag-count">' + cartCount() + '</span></button></div>' +
    '</header>';
}

function footerBenefits() {
  return '<section class="benefits" aria-label="Why shop with us">' +
    benefit(icon("heart"), "Handmade Products", "Made with care") +
    benefit(icon("shield"), "Premium Quality", "Best materials") +
    benefit(icon("star"), "Unique Designs", "One of a kind") +
    benefit(icon("heart"), "Made with Love", "From the heart") +
    '</section>';
}

function benefit(symbol, title, copy) {
  return '<article class="benefit">' + symbol + '<div><strong>' + title + '</strong><small>' + copy + '</small></div></article>';
}

function productCard(product) {
  const loved = state.favorites.has(product.id);
  return '<article class="product-card">' +
    '<button class="product-image-button" data-action="choose-product" data-id="' + product.id + '" aria-label="View ' + product.name + '">' + picture(product) + '</button>' +
    '<div class="product-info"><button class="product-name" data-action="choose-product" data-id="' + product.id + '">' + product.name + '</button><p class="price">' + money(product.price) + '</p><button class="heart-button ' + (loved ? "loved" : "") + '" data-action="favorite" data-id="' + product.id + '" aria-label="Save ' + product.name + '">' + (loved ? "♥" : "♡") + '</button></div>' +
    '</article>';
}

function heroIntroSlide() {
  return '<section class="hero">' +
    '<div class="hero-copy"><h1 class="display">Handcrafted<br>with Love <span style="color:var(--coral)">♥</span></h1><p>Beautiful handmade dolls, crochet flowers, keyrings, dresses, sweaters and more.</p><button class="btn btn-primary" data-page="shop">Shop Now</button></div>' +
    '<div class="hero-art"><img src="' + asset("images/hero-dolls-and-flowers.png") + '" alt="Handmade crochet dolls and flowers in a basket"></div>' +
    '</section>';
}

function heroImageSlide(slide) {
  const c = slide.cta;
  return '<div class="hero-slide-art"><img src="' + asset("images/" + slide.image) + '" alt="' + slide.alt + '">' +
    '<button class="hero-cta" data-page="shop" aria-label="Shop Now" style="left:' + c.left + '%;top:' + c.top + '%;width:' + c.width + '%;height:' + c.height + '%"></button></div>';
}

function heroCarousel() {
  const slides = heroSlides.map((slide, index) =>
    '<div class="hero-slide" data-slide="' + index + '" aria-roledescription="slide" aria-label="Slide ' + (index + 1) + ' of ' + heroSlides.length + '"' + (index === state.heroSlide ? "" : " inert aria-hidden=\"true\"") + '>' +
    (slide.type === "intro" ? heroIntroSlide() : heroImageSlide(slide)) + '</div>'
  ).join("");
  const dots = heroSlides.map((_, index) =>
    '<button class="hero-dot ' + (index === state.heroSlide ? "active" : "") + '" data-action="hero-dot" data-index="' + index + '" aria-label="Go to slide ' + (index + 1) + '"></button>'
  ).join("");
  return '<section class="hero-carousel" aria-roledescription="carousel" aria-label="Featured handmade crochet">' +
    '<div class="hero-track" id="hero-track" style="transform:translateX(-' + (state.heroSlide * 100) + '%)">' + slides + '</div>' +
    '<button class="hero-arrow prev" data-action="hero-prev" aria-label="Previous slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"></path></svg></button>' +
    '<button class="hero-arrow next" data-action="hero-next" aria-label="Next slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"></path></svg></button>' +
    '<div class="hero-dots">' + dots + '</div>' +
    '</section>';
}

function homePage() {
  return '<main class="page page-home">' + heroCarousel() + footerBenefits() + '</main>';
}

function shopPage() {
  let shownProducts = state.filter === "All Products" ? [...products] : products.filter((product) => product.category === state.filter);
  if (state.sort === "low") shownProducts.sort((a, b) => a.price - b.price);
  if (state.sort === "high") shownProducts.sort((a, b) => b.price - a.price);

  return '<main class="page"><div class="shop-layout">' +
    '<aside class="sidebar"><h2 class="display">Categories</h2>' +
    filters.map((filter, index) => '<button class="category-filter ' + (state.filter === filter ? "active" : "") + '" data-action="filter" data-filter="' + filter + '"><span class="filter-icon">' + (index === 0 ? "▦" : ["♙", "✿", "⌁", "♙", "♧"][index - 1]) + '</span>' + filter + '</button>').join("") +
    '<div class="sidebar-callout"><h3 class="display">Handmade<br>with Love <span style="color:var(--coral)">♥</span></h3><p>Each piece is crafted with care and attention to detail.</p><img src="' + asset("images/hero-dolls-and-flowers.png") + '" alt=""></div>' +
    '</aside>' +
    '<section class="shop-content"><div class="shop-tools"><div><h1 class="display">Shop All Products</h1><p class="muted">Showing ' + shownProducts.length + ' of ' + products.length + ' products</p></div><div class="tool-controls"><select class="sort-select" data-action="sort" aria-label="Sort products"><option value="newest"' + (state.sort === "newest" ? " selected" : "") + '>Sort by: Newest</option><option value="low"' + (state.sort === "low" ? " selected" : "") + '>Price: Low to High</option><option value="high"' + (state.sort === "high" ? " selected" : "") + '>Price: High to Low</option></select></div></div>' +
    '<div class="product-grid">' + shownProducts.map(productCard).join("") + '</div>' +
    '<div class="pagination" aria-label="Product pages"><button class="page-number">‹</button><button class="page-number active">1</button><button class="page-number">2</button><button class="page-number">3</button><button class="page-number">›</button></div>' +
    '</section></div></main>';
}

function assurance() {
  const entries = [["▱", "Free Shipping", "On order above Rs. 3,000"], ["⟳", "Easy Returns", "7 days return policy"], ["♢", "Secure Payment", "100% secure checkout"], ["♡", "Made with Love", "Crafted by hand"]];
  return '<aside class="assurance">' + entries.map((entry) => '<div class="assurance-item"><span class="assurance-icon">' + entry[0] + '</span><strong>' + entry[1] + '</strong><small>' + entry[2] + '</small></div>').join("") + '</aside>';
}

// Extra details and sample customer reviews for each product.
// Edit the text here to match your real products and replace the sample reviews with real ones.
const productInfo = {
  doll: {
    about: "She comes in a pretty pink dress with a cute headband, soft auburn hair and a gentle stitched smile. A perfect companion for kids and a thoughtful gift for loved ones.",
    colors: "Pink dress, auburn hair, peach skin tone",
    material: "100% cotton yarn, soft polyester filling, safety eyes",
    size: "Approx. 28 cm tall",
    weight: "Approx. 150 g",
    care: "Hand wash gently in cold water, air dry",
    availability: "In stock · ships in 2–3 days",
    reviews: [
      { name: "Anjali S.", rating: 5, date: "October 2026", text: "Bought this for my niece’s birthday and she has not put her down since. The stitching is so neat and the dress is adorable." },
      { name: "Prerana T.", rating: 5, date: "September 2026", text: "Softer and bigger than I expected. You can really see the love that went into every stitch." },
      { name: "Bikash M.", rating: 4, date: "September 2026", text: "Lovely doll and it arrived well packed. The pink dress is even prettier in person." }
    ]
  },
  rose: {
    about: "Each rose is crocheted petal by petal and arranged in a small woven-style pot, so it stays beautiful all year without water or sunlight.",
    colors: "Rose pink, deep red, cream and green",
    material: "Cotton yarn, flexible wire stems, small pot",
    size: "Approx. 22 cm tall including pot",
    weight: "Approx. 200 g",
    care: "Dust gently, spot clean with a damp cloth",
    availability: "Made to order · ready in 4–5 days",
    reviews: [
      { name: "Sujata K.", rating: 5, date: "November 2026", text: "These roses look so real and they will never wilt! It sits on my study table and everyone asks where I got it." },
      { name: "Nisha P.", rating: 5, date: "October 2026", text: "Perfect gift for my mother. The colours are rich and the little pot is a lovely touch." },
      { name: "Aayush R.", rating: 4, date: "October 2026", text: "Gorgeous bouquet. I gave it on our anniversary and she loved it." }
    ]
  },
  keyring: {
    about: "A tiny handmade charm with a crocheted flower and warm gold details, perfect for bags, keys or as a small gift.",
    colors: "Antique gold, grey and peach",
    material: "Cotton yarn flower, metal ring and charms",
    size: "Approx. 9 cm including ring",
    weight: "Approx. 30 g",
    care: "Wipe clean with a damp cloth",
    availability: "In stock · ships in 2–3 days",
    reviews: [
      { name: "Roshni G.", rating: 5, date: "November 2026", text: "Tiny but so well made. It hangs from my bag and gets compliments every day." },
      { name: "Kabita D.", rating: 5, date: "October 2026", text: "The flower charm is adorable and the gold details feel sturdy." },
      { name: "Sandesh B.", rating: 4, date: "September 2026", text: "Cute and light. I bought two more as small gifts for friends." }
    ]
  },
  dress: {
    about: "Crocheted in soft pink yarn with a fitted top, a gently flared skirt and a pretty button, made to be treasured.",
    colors: "Dusty pink",
    material: "100% soft cotton yarn, one button",
    size: "Sizes 1–2, 3–4 and 5–6 years",
    weight: "Approx. 180 g",
    care: "Hand wash in cold water, dry flat",
    availability: "Made to order · ready in 5–7 days",
    reviews: [
      { name: "Mina L.", rating: 5, date: "October 2026", text: "The fit is lovely and the pink is soft and pretty. My daughter wore it to a family function." },
      { name: "Sabina R.", rating: 5, date: "October 2026", text: "Beautiful handwork. The stitches are even and the dress feels comfortable." },
      { name: "Pooja N.", rating: 4, date: "September 2026", text: "Such a sweet dress and great value for something handmade." }
    ]
  },
  sweater: {
    about: "Worked in a classic fair-isle inspired pattern, this sweater is warm, soft and made to last through many winters.",
    colors: "Burgundy, cream and olive green",
    material: "Soft cotton-blend yarn",
    size: "S, M, L and XL",
    weight: "Approx. 450 g",
    care: "Hand wash in cold water, dry flat",
    availability: "Made to order · ready in 7–10 days",
    reviews: [
      { name: "Rojina T.", rating: 5, date: "November 2026", text: "Warm and cosy without being heavy. The pattern is gorgeous and the colours match the photo." },
      { name: "Dipesh K.", rating: 5, date: "November 2026", text: "Got it for winter and it has been perfect. Great quality for the price." },
      { name: "Asmita P.", rating: 4, date: "October 2026", text: "Really soft, and it washed well. I would happily order another colour." }
    ]
  },
  "cute-doll": {
    about: "A sweet little doll with a sunny pink crochet dress, a bright stitched smile and soft auburn hair. Made with care and ready to be hugged.",
    colors: "Pink dress, auburn hair, peach skin tone",
    material: "100% cotton yarn, soft polyester filling, safety eyes",
    size: "Approx. 25 cm tall",
    weight: "Approx. 130 g",
    care: "Hand wash gently, air dry",
    availability: "In stock · ships in 2–3 days",
    reviews: [
      { name: "Samikshya A.", rating: 5, date: "November 2026", text: "Such a sweet little doll! The face is so cute and she sits perfectly on my shelf." },
      { name: "Rabin S.", rating: 5, date: "October 2026", text: "Bought it for my younger sister and she adores it. Lovely craftsmanship." },
      { name: "Trishna M.", rating: 4, date: "October 2026", text: "Adorable and well finished. The pink dress is a nice touch." }
    ]
  },
  cherry: {
    about: "Playful cherry-red crocheted charms on an antique-finish ring, a cheerful little accessory for your keys or bag.",
    colors: "Cherry red, silver and antique gold",
    material: "Cotton yarn charms, metal ring",
    size: "Approx. 10 cm including ring",
    weight: "Approx. 35 g",
    care: "Wipe clean with a damp cloth",
    availability: "In stock · ships in 2–3 days",
    reviews: [
      { name: "Ishani B.", rating: 5, date: "November 2026", text: "The little cherries are so cute! It looks great on my backpack." },
      { name: "Manisha C.", rating: 5, date: "October 2026", text: "Great little gift. The red is bright and cheerful and it feels well made." },
      { name: "Utsav G.", rating: 4, date: "September 2026", text: "Lovely keyring, light and sturdy. Friends keep asking where I got it." }
    ]
  },
  cardigan: {
    about: "A cream cardigan with delicate floral embroidery and wooden buttons, finished by hand for a soft, cosy feel.",
    colors: "Cream with rose pink and green florals",
    material: "Soft cotton yarn, wooden buttons",
    size: "S, M and L",
    weight: "Approx. 400 g",
    care: "Hand wash in cold water, dry flat",
    availability: "Made to order · ready in 7–10 days",
    reviews: [
      { name: "Sarita W.", rating: 5, date: "November 2026", text: "The floral embroidery is stunning and the wooden buttons are a perfect finishing touch." },
      { name: "Binita H.", rating: 5, date: "October 2026", text: "Soft, neat and so pretty. It looks even better in person." },
      { name: "Kritika Y.", rating: 4, date: "October 2026", text: "Gorgeous cardigan, perfect for chilly mornings. Very happy with it." }
    ]
  }
};

const stars = (value) => "★".repeat(Math.round(value)) + "☆".repeat(5 - Math.round(value));
const averageRating = (product) => {
  const list = (productInfo[product.id] || { reviews: [] }).reviews;
  return list.length ? list.reduce((sum, review) => sum + review.rating, 0) / list.length : 0;
};

function detailTabs(product) {
  const info = productInfo[product.id] || { about: product.description, colors: "Contact us for available colours", material: "Handmade yarn", size: "Contact us for sizing", weight: "Contact us for details", care: "Hand wash gently", availability: "Contact us for availability", reviews: [] };
  const tabs = [["description", "Description"], ["info", "Additional Information"], ["reviews", "Reviews (" + info.reviews.length + ")"]];
  let panel;
  if (state.detailTab === "info") {
    const rows = [["Category", product.category], ["Colors", info.colors], ["Material", info.material], ["Size", info.size], ["Weight", info.weight], ["Care", info.care], ["Availability", info.availability]];
    panel = '<table class="info-table"><tbody>' + rows.map((row) => '<tr><th scope="row">' + row[0] + '</th><td>' + esc(row[1]) + '</td></tr>').join("") + '</tbody></table>';
  } else if (state.detailTab === "reviews") {
    const average = averageRating(product);
    panel = '<div class="review-summary"><b>' + average.toFixed(1) + '</b><span><span class="stars">' + stars(average) + '</span><small>Based on ' + info.reviews.length + ' reviews</small></span></div>' +
      info.reviews.map((review) => '<article class="review"><div class="review-head"><strong>' + esc(review.name) + '</strong><span class="stars">' + stars(review.rating) + '</span><small>' + esc(review.date) + '</small></div><p>' + esc(review.text) + '</p></article>').join("");
  } else {
    panel = '<p class="tab-copy">' + esc(product.description) + '<br><br>' + esc(info.about) + '<br><br><b>Material:</b> ' + esc(info.material) + '<br><b>Care:</b> ' + esc(info.care) + '</p>';
  }
  return '<div class="tab-list" role="tablist">' + tabs.map((tab) => '<button role="tab" aria-selected="' + (state.detailTab === tab[0]) + '" class="' + (state.detailTab === tab[0] ? "active" : "") + '" data-action="detail-tab" data-tab="' + tab[0] + '">' + tab[1] + '</button>').join("") + '</div>' + panel;
}

function detailPage() {
  const product = productById(state.selectedProduct);
  if (!product) return '<main class="page"><section class="empty-cart"><h1 class="display">Product unavailable</h1><button class="btn btn-primary" data-page="shop">Back to shop</button></section></main>';
  const info = productInfo[product.id] || { reviews: [] };
  const related = products.filter((item) => item.id !== product.id).slice(0, 5);
  return '<main class="page"><p class="crumbs">Home <span>›</span> Shop <span>›</span> ' + product.category + ' <span>›</span> <b style="color:var(--coral)">' + product.name + '</b></p>' +
    '<section class="product-detail no-thumbs">' +
      '<div class="product-image-wrap">' + picture(product) + '</div>' +
      '<section class="product-main"><span class="product-label">' + product.label + '</span><h1 class="display">' + product.name + '</h1><p class="rating">' + stars(averageRating(product)) + ' <small>' + averageRating(product).toFixed(1) + ' · ' + info.reviews.length + ' reviews</small></p><p class="price">' + money(product.price) + '</p><p class="product-summary">' + product.description + '</p><ul class="detail-list"><li>Handmade with care</li><li>Premium quality cotton yarn</li><li>Safe for kids</li><li>Perfect for gifting</li></ul><div class="quantity-row"><b>Quantity:</b>' + quantityControl("detail", product.id, state.detailQuantity) + '</div><div class="product-actions"><button class="btn btn-primary btn-wide" data-action="add-to-cart" data-id="' + product.id + '">Add to Cart</button><button class="btn btn-ghost btn-wide" data-action="buy-now" data-id="' + product.id + '">Buy Now</button></div></section>' +
      assurance() +
      '<section class="detail-tabs">' + detailTabs(product) + '</section>' +
      '<section class="related-products"><h2 class="display">You may also like</h2><div class="related-row">' + related.map((item) => '<button class="related-card" data-action="choose-product" data-id="' + item.id + '">' + picture(item) + '<span>' + item.name + '<small>' + money(item.price) + '</small></span></button>').join("") + '</div></section>' +
    '</section></main>';
}

function quantityControl(kind, id, quantity) {
  return '<div class="quantity-control"><button data-action="quantity" data-kind="' + kind + '" data-id="' + id + '" data-change="-1" aria-label="Decrease quantity">−</button><span>' + quantity + '</span><button data-action="quantity" data-kind="' + kind + '" data-id="' + id + '" data-change="1" aria-label="Increase quantity">+</button></div>';
}

function cartItem(product) {
  return '<article class="cart-item">' +
    '<div class="cart-product">' + picture(product) + '<div><strong>' + product.name + '</strong><small>' + money(product.price) + '</small></div></div>' +
    '<div class="cart-value" data-label="Price: ">' + money(product.price) + '</div>' +
    quantityControl("cart", product.id, product.quantity) +
    '<div class="cart-value" data-label="Total: ">' + money(product.price * product.quantity) + '</div>' +
    '<button class="remove" data-action="remove-cart" data-id="' + product.id + '" aria-label="Remove ' + product.name + '">♧</button>' +
    '</article>';
}

function orderSummary(buttonText = "Proceed to Checkout") {
  return '<aside class="summary-card"><h2 class="display">Order Summary</h2><div class="summary-line"><span>Subtotal (' + cartCount() + ' items)</span><b>' + money(subtotal()) + '</b></div><div class="summary-line"><span>Shipping</span><b>' + money(shipping()) + '</b></div><div class="summary-total">Total <span>' + money(total()) + '</span></div><button class="btn btn-primary btn-wide" data-page="payment">' + buttonText + '</button><p class="secure-note">♢ 100% Secure Checkout</p><div class="cart-perks"><h3>Why you’ll love shopping with us</h3><ul><li>Free Shipping <small>On order above Rs. 3,000</small></li><li>Easy Returns <small>7 days return policy</small></li><li>Secure Payment <small>100% secure checkout</small></li><li>Made with Love <small>Crafted by hand</small></li></ul></div></aside>';
}

function cartPage() {
  const rows = cartRows();
  if (!rows.length) return '<main class="page"><h1 class="page-title display">Your Cart</h1><section class="cart-table empty-cart"><h2 class="display">Your bag is waiting</h2><p>Add a handmade piece to begin your order.</p><button class="btn btn-primary" data-page="shop">Continue Shopping</button></section></main>';
  return '<main class="page"><p class="crumbs">Home <span>›</span> <b style="color:var(--coral)">Cart</b></p><h1 class="page-title display">Your Cart <small style="font-family:inherit;font-size:.43em;color:var(--ink)">(' + cartCount() + ' Items)</small></h1><div class="cart-layout"><section><div class="cart-table"><div class="cart-header"><span>Product</span><span>Price</span><span>Quantity</span><span>Total</span><span>Remove</span></div>' + rows.map(cartItem).join("") + '</div><button class="btn btn-ghost small-button continue-button" data-page="shop">← Continue Shopping</button></section>' + orderSummary() + '</div><div class="cart-footer">' + footerBenefits() + '</div></main>';
}

function loginPage() {
  return '<main class="login-screen"><aside class="login-aside"><button class="brand" type="button" data-page="home" aria-label="Knit and Knot home"><span class="brand-name">Knit &amp; Knot</span><span class="brand-tagline">Handcrafted with Love ♡</span></button><div class="login-copy"><h1 class="display">Welcome<br>back, friend.</h1><p>Sign in to track your orders, save favorites, and keep shopping our handmade dolls, flowers and keepsakes.</p></div><ul class="login-points"><li>Handmade products</li><li>Premium quality</li><li>Made with love</li></ul></aside><section class="login-form-wrap"><form class="login-card" data-form="login"><button class="back-link" type="button" data-action="back">← Back</button><h2 class="display">Sign in</h2><p class="create-link">New here? <button type="button" data-action="create-account">Create an account</button></p><label class="form-field">Email address<input required type="email" name="email" placeholder="name@example.com"></label><label class="form-field">Password<input required type="password" name="password" placeholder="Enter your password"></label><div class="login-options"><label><input type="checkbox"> Remember me</label><button type="button" data-action="forgot-password">Forgot password?</button></div><button class="btn btn-primary btn-wide" type="submit">Sign in</button><div class="divider">or continue with</div><div class="social-buttons"><button class="btn" type="button" data-action="social-login">ⓖ &nbsp; Google</button><button class="btn" type="button" data-action="social-login">ⓕ &nbsp; Facebook</button></div></form></section></main>';
}

function orderRows() {
  const rows = cartRows();
  return rows.map((product) => '<div class="order-row">' + picture(product) + '<div><strong>' + product.name + '</strong><small>Qty: ' + product.quantity + '</small></div><b>' + money(product.price * product.quantity) + '</b></div>').join("");
}

function aboutPage() {
  const values = [
    [icon("heart"), "Handmade with care", "Every piece is crocheted stitch by stitch, never mass-produced."],
    [icon("shield"), "Soft, quality materials", "We choose gentle cotton yarn that is kind to little hands and skin."],
    [icon("star"), "One-of-a-kind designs", "Small batches mean each doll, flower and sweater has its own character."],
    [icon("heart"), "Made with love", "From the first loop to the final knot, every order gets a personal touch."]
  ];
  const steps = [
    ["1", "Browse", "Pick your favourite dolls, flowers, keyrings, dresses or sweaters."],
    ["2", "Order", "Pay online with a card, eSewa or bank QR, or choose Cash on Delivery with a small advance."],
    ["3", "We pack it", "Your handmade piece is checked and packed with care."],
    ["4", "Delivered", "It arrives at your door, ready to be loved."]
  ];
  return '<main class="page"><p class="crumbs">Home <span>›</span> <b style="color:var(--coral)">About Us</b></p>' +
    '<section class="about-intro"><div class="about-copy"><span class="eyebrow">Our story</span><h1 class="display">Handcrafted with love, one stitch at a time</h1>' +
    '<p>Knit &amp; Knot is a handmade crochet shop. We make soft dolls, everlasting crochet flowers, cheerful keyrings, pretty dresses and cosy sweaters, each one worked by hand.</p>' +
    '<p>We believe a handmade gift carries something a factory piece cannot: time, patience and a little bit of the maker. That is what we put into every order.</p>' +
    '<button class="btn btn-primary" data-page="shop">Shop Our Creations</button></div>' +
    '<div class="about-art"><img src="' + asset("images/hero-dolls-and-flowers.png") + '" alt="Handmade crochet dolls and flowers in a basket"></div></section>' +
    '<section class="section about-section"><div class="section-heading"><h2 class="display">What we stand for</h2></div><div class="value-grid">' +
    values.map((value) => '<article class="value-card">' + value[0] + '<h3>' + value[1] + '</h3><p>' + value[2] + '</p></article>').join("") + '</div></section>' +
    '<section class="section about-section"><div class="section-heading"><h2 class="display">How ordering works</h2></div><div class="step-grid">' +
    steps.map((step) => '<article class="step-card"><span class="step-number">' + step[0] + '</span><h3>' + step[1] + '</h3><p>' + step[2] + '</p></article>').join("") + '</div></section></main>';
}

function contactPage() {
  return '<main class="page"><p class="crumbs">Home <span>›</span> <b style="color:var(--coral)">Contact</b></p><h1 class="page-title display">Contact Us</h1>' +
    '<p class="muted" style="margin-top:-12px;margin-bottom:28px">Questions about an order, or want something made just for you? Send us a message.</p>' +
    '<div class="contact-layout"><aside class="contact-card"><h2 class="display">Get in touch</h2><ul class="contact-list">' +
    '<li><span>☎</span><div><strong>Phone</strong><small>+977 9800000000</small></div></li>' +
    '<li><span>✉</span><div><strong>Email</strong><small>support@knitandknot.com</small></div></li>' +
    '<li><span>⌖</span><div><strong>Location</strong><small>Kathmandu, Nepal</small></div></li>' +
    '<li><span>◷</span><div><strong>Hours</strong><small>Sun – Fri, 10:00 AM – 6:00 PM</small></div></li></ul>' +
    '<p class="contact-note">We usually reply within one working day.</p></aside>' +
    '<form class="contact-form" data-form="contact"><h2 class="display">Send us a message</h2>' +
    '<label class="form-field">Your name<input required name="name" autocomplete="name" placeholder="Your name"></label>' +
    '<label class="form-field">Email address<input required type="email" name="email" autocomplete="email" placeholder="name@example.com"></label>' +
    '<label class="form-field">Topic<select name="topic"><option>Order question</option><option>Custom order</option><option>Delivery</option><option>Something else</option></select></label>' +
    '<label class="form-field">Message<textarea required name="message" rows="5" placeholder="How can we help?"></textarea></label>' +
    '<button class="btn btn-primary btn-wide" type="submit" style="margin-top:22px">Send Message</button></form></div></main>';
}

function render() {
  const pages = {
    home: homePage,
    shop: shopPage,
    product: detailPage,
    cart: cartPage,
    login: loginPage,
    about: aboutPage,
    contact: contactPage
  };
  app.innerHTML = '<div class="site-shell">' + (state.page === "login" ? "" : header()) + pages[state.page]() + '</div>';
  syncHeroHeight();
  document.title = "Knit & Knot" + (state.page === "home" ? "" : " | " + state.page[0].toUpperCase() + state.page.slice(1));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function go(page) {
  if (!validPages.includes(page)) { showToast("This page is coming soon."); return; }
  if (page !== state.page) state.previousPage = state.page;
  state.page = page;
  location.hash = page;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addToCart(id, quantity = 1) {
  const found = state.cart.find((item) => item.id === id);
  if (found) found.quantity += quantity;
  else state.cart.push({ id, quantity });
  saveCart();
  render();
  showToast("Added to your bag.");
}

function changeCart(id, amount) {
  const item = state.cart.find((cartItem) => cartItem.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity < 1) state.cart = state.cart.filter((cartItem) => cartItem.id !== id);
  saveCart();
  render();
}

let heroTimer = null;
let heroPaused = false;

function syncHeroHeight() {
  const box = document.querySelector(".hero-carousel");
  if (!box) return;
  if (window.innerWidth <= 800) {
    const slide = box.querySelectorAll(".hero-slide")[state.heroSlide];
    box.style.height = slide ? slide.offsetHeight + "px" : "";
  } else {
    box.style.height = "";
  }
}

function setHeroSlide(index) {
  const track = document.querySelector("#hero-track");
  if (!track) return;
  const total = heroSlides.length;
  state.heroSlide = (index + total) % total;
  track.style.transform = "translateX(-" + (state.heroSlide * 100) + "%)";
  track.querySelectorAll(".hero-slide").forEach((slide, i) => {
    const active = i === state.heroSlide;
    slide.toggleAttribute("inert", !active);
    if (active) slide.removeAttribute("aria-hidden"); else slide.setAttribute("aria-hidden", "true");
  });
  document.querySelectorAll(".hero-dot").forEach((dot, i) => dot.classList.toggle("active", i === state.heroSlide));
  syncHeroHeight();
}

function startHeroTimer() {
  window.clearInterval(heroTimer);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  heroTimer = window.setInterval(() => {
    if (!heroPaused && state.page === "home" && document.querySelector("#hero-track")) setHeroSlide(state.heroSlide + 1);
  }, HERO_INTERVAL);
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const page = button.dataset.page;
  const action = button.dataset.action;
  if (page) { go(page); return; }
  if (!action) return;

  if (action === "hero-prev") { setHeroSlide(state.heroSlide - 1); startHeroTimer(); return; }
  if (action === "hero-next") { setHeroSlide(state.heroSlide + 1); startHeroTimer(); return; }
  if (action === "hero-dot") { setHeroSlide(Number(button.dataset.index)); startHeroTimer(); return; }

  if (action === "choose-product") {
    state.selectedProduct = button.dataset.id;
    state.detailQuantity = 1;
    state.detailTab = "description";
    go("product");
  }
  if (action === "filter") {
    state.filter = button.dataset.filter;
    go("shop");
  }
  if (action === "favorite") {
    const id = button.dataset.id;
    state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
    render();
  }
  if (action === "quantity") {
    const change = Number(button.dataset.change);
    if (button.dataset.kind === "detail") {
      state.detailQuantity = Math.max(1, state.detailQuantity + change);
      render();
    } else {
      changeCart(button.dataset.id, change);
    }
  }
  if (action === "add-to-cart") addToCart(button.dataset.id, state.detailQuantity);
  if (action === "buy-now") {
    addToCart(button.dataset.id, state.detailQuantity);
    go("cart");
  }
  if (action === "remove-cart") {
    state.cart = state.cart.filter((item) => item.id !== button.dataset.id);
    saveCart();
    render();
    showToast("Removed from your bag.");
  }
  if (action === "back") {
    go(state.previousPage && state.previousPage !== "login" ? state.previousPage : "home");
    return;
  }
  if (action === "detail-tab") {
    const scrollY = window.scrollY;
    state.detailTab = button.dataset.tab;
    render();
    window.scrollTo(0, scrollY);
    return;
  }
  if (action === "search") {
    state.filter = "All Products";
    go("shop");
    showToast("Browse all handmade items below.");
  }
  if (action === "create-account") showToast("Account creation is ready to connect to your preferred backend.");
  if (action === "forgot-password") showToast("Password reset would be sent to your email in a production setup.");
  if (action === "social-login") showToast("Social sign-in is ready to connect to Google or Facebook.");
  if (action === "order-history") showToast("Order history is the next account feature to connect.");
});

app.addEventListener("change", (event) => {
  if (event.target.dataset.action === "sort") {
    state.sort = event.target.value;
    render();
  }
});

app.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.dataset.form === "login") {
    showToast("Welcome back! You are signed in.");
    go("shop");
  }
  if (event.target.dataset.form === "contact") {
    showToast("Thank you! Your message has been received.");
    render();
  }
});

app.addEventListener("mouseover", (event) => { if (event.target.closest(".hero-carousel")) heroPaused = true; });
app.addEventListener("mouseout", (event) => { if (event.target.closest(".hero-carousel")) heroPaused = false; });
app.addEventListener("focusin", (event) => { if (event.target.closest(".hero-carousel")) heroPaused = true; });
app.addEventListener("focusout", (event) => { if (event.target.closest(".hero-carousel")) heroPaused = false; });

let swipeStart = null;
app.addEventListener("touchstart", (event) => {
  swipeStart = event.target.closest(".hero-carousel") ? event.touches[0].clientX : null;
}, { passive: true });
app.addEventListener("touchend", (event) => {
  if (swipeStart === null) return;
  const distance = event.changedTouches[0].clientX - swipeStart;
  swipeStart = null;
  if (Math.abs(distance) > 50) { setHeroSlide(state.heroSlide + (distance < 0 ? 1 : -1)); startHeroTimer(); }
}, { passive: true });
window.addEventListener("resize", syncHeroHeight);

window.addEventListener("hashchange", () => {
  const page = location.hash.replace("#", "").split("?")[0] || "home";
  if (page !== state.page && validPages.includes(page)) {
    state.previousPage = state.page;
    state.page = page;
    render();
  }
});

async function loadCatalog() {
  try {
    const response = await fetch(SUPABASE_URL + "/rest/v1/products?select=id,name,price,category,image,label,description&active=eq.true&order=sort_order.asc", { headers: SUPABASE_HEADERS });
    if (!response.ok) throw new Error("Catalog unavailable");
    const catalog = await response.json();
    if (Array.isArray(catalog) && catalog.length) {
      products = catalog;
      if (!productById(state.selectedProduct)) state.selectedProduct = products[0].id;
      render();
    }
  } catch (error) {
    console.warn("Using built-in catalog until Supabase is configured.", error);
  }
}

render();
loadCatalog();
startHeroTimer();
})();
