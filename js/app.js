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

const asset = (path) => "./assets/" + path;
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const validPages = ["home", "shop", "about", "contact"];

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
  if (action === "back") {
    go(state.previousPage && state.previousPage !== "login" ? state.previousPage : "home");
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

render();
startHeroTimer();
})();
