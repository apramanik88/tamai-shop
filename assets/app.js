/* ===== CONFIG – edit these ===== */
var CONFIG = {
  product: "প্রিমিয়াম ট্রাউজার",
  sku: "TAMAI-TRS-001",
  price: 1290,
  oldPrice: 1890,
  currency: "BDT",
  sizes: ["২৮", "৩০", "৩২", "৩৪"],
  maxQty: 5,
  delivery: { inside: 60, outside: 120 },
  phone: "01539525323",          // TODO
  whatsapp: "8801539525323",     // TODO (country code, no +)
  endpoint: "",                  // TODO: Google Apps Script web app URL
  gtmId: ""                      // TODO: e.g. "GTM-XXXXXXX"
};
/* ================================ */

var VARIANTS = [
  { id: "black",    name: "প্রিমিয়াম ট্রাউজার – কালো",    colour: "কালো",    hex: "#1B1B1B", tag: "BEST SELLER" },
  { id: "navy",     name: "প্রিমিয়াম ট্রাউজার – নেভি ব্লু", colour: "নেভি ব্লু", hex: "#1E3A5F", tag: "" },
  { id: "charcoal", name: "প্রিমিয়াম ট্রাউজার – চারকোল",  colour: "চারকোল",  hex: "#3A3F44", tag: "" },
  { id: "olive",    name: "প্রিমিয়াম ট্রাউজার – অলিভ",    colour: "অলিভ",    hex: "#5A6136", tag: "WINTER" },
  { id: "khaki",    name: "প্রিমিয়াম ট্রাউজার – খাকি",    colour: "খাকি",    hex: "#B8A06A", tag: "" },
  { id: "grey",     name: "প্রিমিয়াম ট্রাউজার – ধূসর",    colour: "ধূসর",    hex: "#8A8F96", tag: "WINTER" }
];
var BEST_IDS = ["black", "navy", "olive", "grey"];
var WINTER_IDS = ["olive", "charcoal", "navy", "grey", "black", "khaki"];
var FLASH_PRICE = 1090;

var CATEGORIES = [
  { id: "accessories", label: "ACCESSORIES", kind: "accessories", page: "shop.html" },
  { id: "watch", label: "WATCH", kind: "watch", page: "shop.html" },
  { id: "wallet", label: "WALLET", kind: "wallet", page: "shop.html" },
  { id: "sunglass", label: "SUNGLASS", kind: "sunglass", page: "shop.html" },
  { id: "tie", label: "TIE", kind: "tie", page: "shop.html" },
  { id: "book", label: "BOOK", kind: "book", page: "shop.html" },
  { id: "membership", label: "MEMBERSHIP CARD", kind: "membership", page: "shop.html" },
  { id: "shirt", label: "SHIRT", kind: "shirt", page: "shop.html" },
  { id: "pant", label: "PANT", kind: "pant", page: "shop.html?category=pant" },
  { id: "panjabi", label: "PANJABI", kind: "panjabi", page: "shop.html" },
  { id: "polo", label: "POLO", kind: "polo", page: "shop.html" },
  { id: "tshirt", label: "T-SHIRT", kind: "tshirt", page: "shop.html" },
  { id: "blazer", label: "BLAZER", kind: "blazer", page: "shop.html" },
  { id: "waistcoat", label: "WAISTCOAT", kind: "waistcoat", page: "shop.html" },
  { id: "shoe", label: "SHOE", kind: "shoe", page: "shop.html" },
  { id: "belt", label: "BELT", kind: "belt", page: "shop.html" },
  { id: "jacket", label: "JACKET", kind: "jacket", page: "shop.html" },
  { id: "highneck", label: "HIGH NECK", kind: "highneck", page: "shop.html" },
  { id: "hoodie", label: "HOODIE", kind: "hoodie", page: "shop.html" }
];

var dl = window.dataLayer = window.dataLayer || [];
var $ = function (id) { return document.getElementById(id); };
var bn = "০১২৩৪৫৬৭৮৯", qty = 1, size = null, started = false;
var selectedVariant = VARIANTS[0];
function B(n) { return String(n).replace(/\d/g, function (d) { return bn[d]; }); }
function M(n) { return "৳" + B(n.toLocaleString("en-US")); }
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function store(k, v) { try { if (v !== undefined) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch (e) { return v || null; } }
function variantById(id) { for (var i = 0; i < VARIANTS.length; i++) if (VARIANTS[i].id === id) return VARIANTS[i]; return VARIANTS[0]; }

/* Trouser illustration (inline SVG, coloured by variant) */
function trouserSVG(hex, label) {
  return '<svg viewBox="0 0 200 220" role="img" aria-label="' + label + '" style="color:' + hex + '">' +
    '<rect x="0" y="0" width="200" height="220" fill="#ffffff"/>' +
    '<path d="M42 22h116v16H42z" fill="currentColor"/>' +
    '<path d="M42 38h116l-6 168a4 4 0 0 1-4 4h-34a4 4 0 0 1-4-4l-8-104-8 104a4 4 0 0 1-4 4H56a4 4 0 0 1-4-4z" fill="currentColor"/>' +
    '<path d="M52 44v10M148 44v10" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M100 44v56" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M58 60q14 4 22 0M120 60q14 4 22 0" stroke="rgba(255,255,255,.45)" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="100" cy="30" r="3" fill="#F36324"/></svg>';
}

/* Category illustrations — simple flat SVG icons on warm backgrounds */
var CAT_BG = ["#ffffff", "#EDE7DB", "#F5EFE6", "#E8EDF2", "#F3E9DC", "#EFE9E0"];
function catSVG(kind, label) {
  var bg = CAT_BG[(kind.length + label.length) % CAT_BG.length];
  var inner = {
    accessories: '<rect x="60" y="80" width="80" height="55" rx="10" fill="#101820"/><path d="M75 80v-12a25 12 0 0 1 50 0v12" fill="none" stroke="#F36324" stroke-width="7"/>',
    watch: '<circle cx="100" cy="105" r="34" fill="#101820"/><circle cx="100" cy="105" r="24" fill="#fff"/><path d="M100 105v-14M100 105h10" stroke="#F36324" stroke-width="4" stroke-linecap="round"/><rect x="88" y="58" width="24" height="18" rx="4" fill="#101820"/><rect x="88" y="134" width="24" height="18" rx="4" fill="#101820"/>',
    wallet: '<rect x="48" y="78" width="104" height="62" rx="12" fill="#101820"/><circle cx="128" cy="109" r="9" fill="#F36324"/><rect x="60" y="92" width="34" height="8" rx="4" fill="#fff" opacity=".7"/>',
    sunglass: '<circle cx="72" cy="105" r="24" fill="#101820"/><circle cx="128" cy="105" r="24" fill="#101820"/><path d="M96 105h8M48 100l-14-8M152 100l14-8" stroke="#F36324" stroke-width="5" stroke-linecap="round"/>',
    tie: '<path d="M100 55l16 18-8 16-8 58-8-58-8-16z" fill="#F36324"/><rect x="90" y="48" width="20" height="12" rx="3" fill="#101820"/>',
    book: '<rect x="62" y="55" width="76" height="100" rx="6" fill="#101820"/><rect x="72" y="70" width="56" height="8" rx="4" fill="#F36324"/><rect x="72" y="88" width="56" height="5" rx="2" fill="#fff" opacity=".8"/><rect x="72" y="102" width="40" height="5" rx="2" fill="#fff" opacity=".6"/>',
    membership: '<rect x="45" y="75" width="110" height="62" rx="10" fill="#F36324"/><rect x="57" y="88" width="34" height="22" rx="4" fill="#FFD34D"/><rect x="57" y="118" width="60" height="6" rx="3" fill="#101820"/>',
    shirt: '<path d="M70 70l-28 18 14 26 10-6v62h68v-62l10 6 14-26-28-18a20 14 0 0 1-30 0z" fill="#101820"/><path d="M100 88v82" stroke="#F36324" stroke-width="3"/>',
    pant: '<path d="M70 55h60v14H70z" fill="#101820"/><path d="M70 69h60l-4 98a4 4 0 0 1-4 4h-20a4 4 0 0 1-4-4l-5-60-5 60a4 4 0 0 1-4 4H80a4 4 0 0 1-4-4z" fill="#101820"/><circle cx="100" cy="62" r="3" fill="#F36324"/>',
    panjabi: '<path d="M72 68l-26 16 12 24 10-5v66h64v-66l10 5 12-24-26-16a18 12 0 0 1-28 0z" fill="#101820"/><path d="M100 84v20" stroke="#F36324" stroke-width="4" stroke-linecap="round"/>',
    polo: '<path d="M70 70l-28 18 14 26 10-6v62h68v-62l10 6 14-26-28-18a20 14 0 0 1-30 0z" fill="#101820"/><circle cx="100" cy="108" r="3" fill="#F36324"/><circle cx="100" cy="124" r="3" fill="#F36324"/>',
    tshirt: '<path d="M68 68l-30 18 14 28 12-6v64h72v-64l12 6 14-28-30-18a18 12 0 0 1-28 0z" fill="#5F6670"/>',
    blazer: '<path d="M68 62l-22 16 12 22 8-4v74h68v-74l8 4 12-22-22-16a22 14 0 0 1-32 0z" fill="#101820"/><path d="M100 78l-14 34 14 12 14-12z" fill="#F36324"/>',
    waistcoat: '<path d="M74 62h52l10 20-10 14v74H74v-74l-10-14z" fill="#8A6D3B"/><path d="M100 62v108" stroke="#101820" stroke-width="3"/>',
    shoe: '<path d="M48 128c22-6 34-34 52-38 22-5 52 4 56 18 2 8-4 14-14 14H58c-8 0-12-4-10-12z" fill="#101820"/><path d="M100 96l14 12" stroke="#F36324" stroke-width="4" stroke-linecap="round"/>',
    belt: '<circle cx="100" cy="108" r="42" fill="none" stroke="#101820" stroke-width="16"/><rect x="132" y="96" width="22" height="24" rx="4" fill="none" stroke="#F36324" stroke-width="5"/>',
    jacket: '<path d="M68 66l-24 16 12 24 8-4v66h72v-66l8 4 12-24-24-16a20 12 0 0 1-32 0z" fill="#101820"/><path d="M100 80v88" stroke="#F36324" stroke-width="4"/>',
    highneck: '<path d="M78 58h44v18H78z" fill="#101820"/><path d="M66 76h68l8 14-8 10v70H66v-70l-8-10z" fill="#5F6670"/>',
    hoodie: '<path d="M100 52a26 22 0 0 1 26 22v10H74V74a26 22 0 0 1 26-22z" fill="#101820"/><path d="M70 84h60l8 12-6 12v62H68v-62l-6-12z" fill="#5F6670"/><circle cx="100" cy="98" r="4" fill="#F36324"/>'
  }[kind] || '<circle cx="100" cy="105" r="40" fill="#101820"/>';
  return '<svg viewBox="0 0 200 210" role="img" aria-label="' + label + '"><rect width="200" height="210" fill="' + bg + '"/>' + inner + '</svg>';
}

/* GTM (loads only if gtmId is set) */
if (CONFIG.gtmId) {
  dl.push({ "gtm.start": Date.now(), event: "gtm.js" });
  var s = document.createElement("script"); s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + CONFIG.gtmId;
  document.head.appendChild(s);
}

/* Contact links + phone display */
document.querySelectorAll("[data-tel]").forEach(function (a) { a.href = "tel:+880" + CONFIG.phone.replace(/^0/, ""); });
document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = "https://wa.me/" + CONFIG.whatsapp; });
document.querySelectorAll("[data-phone-text]").forEach(function (el) { el.textContent = CONFIG.phone; });

/* Attribution capture */
var P = new URLSearchParams(location.search), attr = {};
["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"].forEach(function (k) {
  var v = P.get(k) || store("a_" + k); if (v) { store("a_" + k, v); attr[k] = v; }
});
function item() {
  if (window.__co && window.__co.length) return window.__co.map(function (i) {
    return { item_id: CONFIG.sku + "-" + i.variantId, item_name: variantById(i.variantId).name, price: CONFIG.price, quantity: i.qty };
  });
  return [{ item_id: CONFIG.sku + "-" + selectedVariant.id, item_name: selectedVariant.name, price: CONFIG.price, quantity: qty }];
}
var _pb = document.body && document.body.getAttribute("data-product"); if (_pb) selectedVariant = variantById(_pb);
dl.push({ event: "view_item", ecommerce: { currency: CONFIG.currency, value: CONFIG.price, items: item() } });

/* ---- Screenshot product card ---- */
function cardHTML(v, opts) {
  opts = opts || {};
  var price = opts.price !== undefined ? opts.price : CONFIG.price;
  var flag = opts.flag ? '<span class="sale-flag">' + opts.flag + "</span>" : "";
  return '<article class="pcard" data-variant="' + v.id + '">' +
    '<div class="pimg">' + flag + '<a class="pvis" href="product-' + v.id + '.html">' + trouserSVG(v.hex, v.name) + "</a>" +
    '<button type="button" class="add-mini" data-add="' + v.id + '" aria-label="কার্টে যোগ করুন">+</button>' +
    '<span class="price-pill"><b>' + M(price) + "</b><s>" + M(CONFIG.oldPrice) + "</s></span></div>" +
    '<p class="pname">' + v.name + "</p>" +
    '<a class="order-btn" href="product-' + v.id + '.html">🛒 অর্ডার করুন</a>' +
    "</article>";
}
function renderGrids() {
  var nw = $("newGrid"), wn = $("winterGrid"), bs = $("bestGrid"), sh = $("shopGrid"), fl = $("flashGrid");
  if (nw) nw.innerHTML = VARIANTS.map(function (v) { return cardHTML(v); }).join("");
  if (wn) wn.innerHTML = WINTER_IDS.map(function (id) { return cardHTML(variantById(id)); }).join("");
  if (bs) bs.innerHTML = BEST_IDS.map(function (id) { return cardHTML(variantById(id)); }).join("");
  if (fl) fl.innerHTML = VARIANTS.map(function (v) { return cardHTML(v, { price: FLASH_PRICE, flag: "FLASH SALE" }); }).join("");
  if (sh) renderShop();
}
function renderShop() {
  var sh = $("shopGrid"); if (!sh) return;
  var q = (window.__shopQ || "").toLowerCase();
  var col = window.__shopColour || "all";
  var list = VARIANTS.filter(function (v) {
    var okQ = !q || v.name.toLowerCase().indexOf(q) !== -1 || v.colour.indexOf(q) !== -1 || v.id.indexOf(q) !== -1;
    var okC = col === "all" || v.id === col;
    return okQ && okC;
  });
  sh.innerHTML = list.length ? list.map(function (v) { return cardHTML(v); }).join("") :
    '<p class="notice">কোনো পণ্য পাওয়া যায়নি। অন্য রঙ বা শব্দ দিয়ে খুঁজুন।</p>';
  var rc = $("shopCount"); if (rc) rc.textContent = B(list.length) + "টি পণ্য";
}
function renderCategories() {
  var g = $("catGridFull"); if (!g) return;
  g.innerHTML = CATEGORIES.map(function (c) {
    return '<a class="cat-tile" href="' + c.page + '"><span class="tile-vis">' + catSVG(c.kind, c.label) + '</span><span>' + c.label + "</span></a>";
  }).join("");
}
function renderHomeCats() {
  var g = $("catGridHome"); if (!g) return;
  g.innerHTML = CATEGORIES.map(function (c) {
    return '<a class="cat-tile" href="' + c.page + '"><span class="tile-vis">' + catSVG(c.kind, c.label) + '</span><span>' + c.label + "</span></a>";
  }).join("");
}
renderGrids(); renderCategories(); renderHomeCats();

/* ---- Hero slider: 3 slides, arrows + dots + auto-advance ---- */
(function () {
  var track = $("heroTrack"); if (!track) return;
  var slides = track.children.length, idx = 0, timer = null;
  var dots = $("heroDots");
  function go(n) {
    idx = (n + slides) % slides;
    track.style.transform = "translateX(-" + (idx * 100) + "%)";
    if (dots) Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle("on", i === idx); });
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 5000); }
  var pv = $("heroPrev"), nx = $("heroNext");
  if (pv) pv.addEventListener("click", function () { go(idx - 1); auto(); });
  if (nx) nx.addEventListener("click", function () { go(idx + 1); auto(); });
  if (dots) Array.prototype.forEach.call(dots.children, function (d, i) { d.addEventListener("click", function () { go(i); auto(); }); });
  track.parentElement.addEventListener("mouseenter", function () { clearInterval(timer); });
  track.parentElement.addEventListener("mouseleave", auto);
  auto();
})();

/* ---- Carousels: arrows scroll the row ---- */
document.querySelectorAll("[data-carousel]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var track = document.getElementById(btn.getAttribute("data-carousel"));
    if (!track) return;
    var step = track.clientWidth * 0.85;
    var delta = btn.getAttribute("data-dir") === "next" ? step : -step;
    if (track.scrollBy) track.scrollBy({ left: delta, behavior: "smooth" });
    else track.scrollLeft += delta;
  });
});

/* ---- Search in header ---- */
document.querySelectorAll("[data-search-form]").forEach(function (f) {
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = f.querySelector("input");
    var q = inp ? inp.value.trim() : "";
    if (location.pathname.indexOf("shop.html") !== -1) { window.__shopQ = q; renderShop(); }
    else location.href = "shop.html" + (q ? "?q=" + encodeURIComponent(q) : "");
  });
});
(function () {
  var q = new URLSearchParams(location.search).get("q");
  if (q) { window.__shopQ = q; var si = $("shopSearch"); if (si) si.value = q; }
  var cat = new URLSearchParams(location.search).get("category");
  if (cat === "pant") { window.__shopColour = "all"; var n = $("shopNotice"); if (n) n.hidden = false; }
  if (q || cat) renderShop();
  var chips = document.querySelectorAll("[data-colour]");
  chips.forEach(function (c) { c.addEventListener("click", function () {
    chips.forEach(function (x) { x.classList.remove("on"); }); c.classList.add("on");
    window.__shopColour = c.getAttribute("data-colour"); renderShop();
  }); });
  var si = $("shopSearch");
  if (si) si.addEventListener("input", function () { window.__shopQ = si.value.trim(); renderShop(); });
})();

/* ---- Flash sale countdown (ends at next midnight + 1 day, stored) ---- */
(function () {
  var el = $("flashCountdown"); if (!el) return;
  var end = null;
  try { end = +localStorage.getItem("tamai-flash-end") || 0; } catch (e) {}
  if (!end || end < Date.now()) {
    end = Date.now() + 48 * 3600 * 1000;
    try { localStorage.setItem("tamai-flash-end", String(end)); } catch (e) {}
  }
  function tick() {
    var d = Math.max(0, end - Date.now());
    var h = Math.floor(d / 3600000), m = Math.floor(d % 3600000 / 60000), s = Math.floor(d % 60000 / 1000);
    var hh = Math.floor(h / 24), hr = h % 24;
    el.innerHTML = '<span class="cd"><b>' + B(hh) + '</b>দিন</span><span class="cd"><b>' + B(hr) + '</b>ঘণ্টা</span><span class="cd"><b>' + B(m) + '</b>মিনিট</span><span class="cd"><b>' + B(s) + '</b>সেকেন্ড</span>';
  }
  tick(); setInterval(tick, 1000);
})();

/* ---- Variant selection ---- */
function selectVariant(id, scrollToOrder) {
  selectedVariant = variantById(id);
  var vl = $("variantLine");
  if (vl) vl.textContent = "নির্বাচিত পণ্য: " + selectedVariant.name + " — " + M(CONFIG.price);
  var sp = $("spName"); if (sp) sp.textContent = selectedVariant.name;
  var heroVis = $("heroVisual");
  if (heroVis) heroVis.innerHTML = trouserSVG(selectedVariant.hex, selectedVariant.name);
  document.querySelectorAll(".swatches .sw").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-variant") === selectedVariant.id);
  });
  if (scrollToOrder) { location.href = "checkout.html"; }
}
document.addEventListener("click", function (e) {
  var ob = e.target.closest("[data-order]");
  if (ob) { location.href = "product-" + ob.getAttribute("data-order") + ".html"; return; }
  var ab = e.target.closest("[data-add]");
  if (ab) { addToCart(ab.getAttribute("data-add")); return; }
  if (e.target.closest("#heroAdd")) { addToCart(selectedVariant.id); return; }
  var sw = e.target.closest(".swatches .sw");
  if (sw) { selectVariant(sw.getAttribute("data-variant"), false); return; }
});

/* ---- Cart drawer — persisted in localStorage (v1 was in-memory only) ---- */
var CART_KEY = "tamai-cart-v2";
var cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); if (!Array.isArray(cart)) cart = []; } catch (e) { cart = []; }
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }
function cartCount() { var n = 0; cart.forEach(function (i) { n += i.qty; }); return n; }
function cartTotal() { var t = 0; cart.forEach(function (i) { t += CONFIG.price * i.qty; }); return t; }
function addToCart(variantId) {
  var sz = size || "৩২";
  var found = null;
  cart.forEach(function (i) { if (i.variantId === variantId && i.size === sz) found = i; });
  if (found) found.qty = Math.min(CONFIG.maxQty, found.qty + 1);
  else cart.push({ variantId: variantId, size: sz, qty: 1 });
  saveCart(); renderCart(); openCart();
  dl.push({ event: "add_to_cart", ecommerce: { currency: CONFIG.currency, value: CONFIG.price, items: [{ item_id: CONFIG.sku + "-" + variantId, item_name: variantById(variantId).name, price: CONFIG.price, quantity: 1 }] } });
}
function renderCart() {
  var n = cartCount();
  document.querySelectorAll(".cart-count, .cart-badge").forEach(function (el) { el.textContent = B(n); });
  var list = $("cartItems"); if (!list) return;
  if (!cart.length) { list.innerHTML = '<p class="empty">আপনার কার্ট খালি। পছন্দের ট্রাউজারটি যোগ করুন।</p>'; }
  else {
    list.innerHTML = cart.map(function (i, idx) {
      var v = variantById(i.variantId);
      return '<div class="cart-item"><div class="thumb">' + trouserSVG(v.hex, v.name) + "</div>" +
        '<div class="info"><b>' + v.name + "</b><span>সাইজ " + i.size + " × " + B(i.qty) + " — " + M(CONFIG.price * i.qty) + "</span></div>" +
        '<button type="button" class="rm" data-rm="' + idx + '" aria-label="সরান">✕</button></div>';
    }).join("");
  }
  var ct = $("cartTotal"); if (ct) ct.textContent = M(cartTotal());
}
function openCart() { var d = $("cartDrawer"), o = $("cartOverlay"); if (d) d.hidden = false; if (o) o.hidden = false; }
function closeCart() { var d = $("cartDrawer"), o = $("cartOverlay"); if (d) d.hidden = true; if (o) o.hidden = true; }
document.addEventListener("click", function (e) {
  if (e.target.closest("#cartBtn") || e.target.closest("#floatCart")) { renderCart(); openCart(); return; }
  if (e.target.closest("#cartClose") || e.target.id === "cartOverlay") { closeCart(); return; }
  var rm = e.target.closest("[data-rm]");
  if (rm) { cart.splice(+rm.getAttribute("data-rm"), 1); saveCart(); renderCart(); return; }
  if (e.target.closest("#cartCheckout")) {
    closeCart();
    location.href = "checkout.html";
  }
  if (e.target.closest("#toTop")) { window.scrollTo({ top: 0, behavior: "smooth" }); }
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });
renderCart();

/* Back-to-top visibility */
window.addEventListener("scroll", function () {
  var b = $("toTop"); if (b) b.classList.toggle("show", window.scrollY > 400);
}, { passive: true });

/* ---- Track order ---- */
(function () {
  var f = $("trackForm"); if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = ($("trackInput").value || "").trim().toUpperCase();
    var out = $("trackResult");
    var ok = /^TM[A-Z0-9]+$/.test(v);
    out.innerHTML = '<div class="notice"><b>' + (ok ? "অর্ডার নম্বর: " + v : "সঠিক অর্ডার নম্বর দিন (যেমন TM…)") + "</b>" +
      "<p>এই মুহূর্তে অনলাইনে অর্ডারের অবস্থা দেখানো যাচ্ছে না — অর্ডার সংরক্ষণ শুরু হবে Apps Script endpoint সেট করার পর। " +
      "আপনার অর্ডার কনফার্ম করতে আমাদের ফোন করুন (" + CONFIG.phone + ")।</p></div>";
    out.hidden = false;
  });
})();


/* ---- v3: product detail page (gallery, tabs, size/qty, order link, related) ---- */
(function () {
  var body = document.body;
  var pid = body ? body.getAttribute("data-product") : null;
  if (!pid) return;
  var v = variantById(pid);
  selectedVariant = v;
  var views = ["front", "side", "fabric"], vi = 0;
  function showView(i) {
    vi = (i + views.length) % views.length;
    document.querySelectorAll(".gal-view").forEach(function (el, j) { el.classList.toggle("on", j === vi); });
    document.querySelectorAll(".gal-thumb").forEach(function (el, j) { el.classList.toggle("on", j === vi); });
  }
  var pv = $("galPrev"), nx = $("galNext");
  if (pv) pv.addEventListener("click", function () { showView(vi - 1); });
  if (nx) nx.addEventListener("click", function () { showView(vi + 1); });
  document.querySelectorAll(".gal-thumb").forEach(function (t, i) {
    t.addEventListener("click", function () { showView(i); });
  });
  // tabs
  document.querySelectorAll(".tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("on", b === btn); });
      document.querySelectorAll(".tab-pane").forEach(function (p) {
        p.classList.toggle("on", p.id === "tab-" + btn.getAttribute("data-tab"));
      });
    });
  });
  // colour dropdown -> other product page
  var cs = $("colourSelect");
  if (cs) cs.addEventListener("change", function () { location.href = cs.value; });
  // size + qty -> checkout link
  var pq = 1, psize = "৩২";
  function updOrder() {
    var a = $("pdpOrder");
    if (a) a.href = "checkout.html?product=" + pid + "&size=" + encodeURIComponent(psize) + "&qty=" + pq;
  }
  document.querySelectorAll("#pdpSizes .size-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#pdpSizes .size-btn").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on"); psize = b.getAttribute("data-size"); updOrder();
    });
  });
  var mn = $("pdpMn"), pl = $("pdpPl"), qEl = $("pdpQ");
  if (mn) mn.addEventListener("click", function () { pq = Math.max(1, pq - 1); if (qEl) qEl.textContent = B(pq); updOrder(); });
  if (pl) pl.addEventListener("click", function () { pq = Math.min(CONFIG.maxQty, pq + 1); if (qEl) qEl.textContent = B(pq); updOrder(); });
  updOrder();
  // related products
  var rg = $("relatedGrid");
  if (rg) {
    var ids = (rg.getAttribute("data-related") || "").split(",").filter(Boolean);
    rg.innerHTML = ids.map(function (id) { return cardHTML(variantById(id)); }).join("");
  }
})();

/* ---- v3: checkout page (order form, moved from home) ---- */
if ($("f")) {
(function () {
  var params = new URLSearchParams(location.search);
  var cartItems = [];
  try { cartItems = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); if (!Array.isArray(cartItems)) cartItems = []; } catch (e) { cartItems = []; }
  var __co = [];
  if (cartItems.length) __co = cartItems.map(function (i) {
    return { variantId: i.variantId, size: i.size || "৩২", qty: Math.max(1, Math.min(CONFIG.maxQty, i.qty || 1)) };
  });
  else if (params.get("product")) __co = [{
    variantId: params.get("product"),
    size: params.get("size") || "৩২",
    qty: Math.max(1, Math.min(CONFIG.maxQty, parseInt(params.get("qty") || "1", 10) || 1))
  }];
  else __co = [{ variantId: "black", size: "৩২", qty: 1 }];
  window.__co = __co;
  selectedVariant = variantById(__co[0].variantId);
  size = __co[0].size; qty = __co[0].qty;

  function renderCo() {
    var box = $("coItems"); if (!box) return;
    box.innerHTML = __co.map(function (i) {
      var vv = variantById(i.variantId);
      return '<div class="co-line"><span>' + vv.name + ' — সাইজ ' + i.size + ' × ' + B(i.qty) +
        '</span><span>' + M(CONFIG.price * i.qty) + '</span></div>';
    }).join("") +
    '<p class="note" style="margin:10px 0 0">কার্ট থেকে এসেছেন? নিচের ফর্মে প্রথম পণ্যের সাইজ/পরিমাণ দেখাচ্ছে — বাকি পণ্যগুলোও এই অর্ডারে অন্তর্ভুক্ত।</p>';
  }
  renderCo();

  var area = function () { return document.querySelector("input[name=area]:checked").value; };
  function calc() {
    var sub = 0, tq = 0;
    __co.forEach(function (i) { sub += CONFIG.price * i.qty; tq += i.qty; });
    var d = CONFIG.delivery[area()];
    var spn = $("spName");
    if (spn) spn.textContent = __co.length === 1 ? variantById(__co[0].variantId).name : "কার্টের পণ্য (" + B(__co.length) + "টি)";
    $("q").textContent = $("sq").textContent = B(tq);
    $("sp").textContent = M(sub); $("sd").textContent = M(d); $("st").textContent = M(sub + d);
    $("go").textContent = "অর্ডার কনফার্ম করুন " + M(sub + d);
    $("di").textContent = M(CONFIG.delivery.inside); $("do").textContent = M(CONFIG.delivery.outside);
  }
  CONFIG.sizes.forEach(function (z) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = z;
    if (z === size) b.classList.add("on");
    b.onclick = function () {
      document.querySelectorAll("#sz button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on"); size = z; __co[0].size = z; renderCo(); start();
    };
    $("sz").appendChild(b);
  });
  $("mn").onclick = function () { qty = Math.max(1, qty - 1); __co[0].qty = qty; renderCo(); calc(); };
  $("pl").onclick = function () { qty = Math.min(CONFIG.maxQty, qty + 1); __co[0].qty = qty; renderCo(); calc(); };
  document.querySelectorAll("input[name=area]").forEach(function (r) { r.onchange = calc; });
  function start() {
    if (started) return; started = true;
    dl.push({ event: "begin_checkout", ecommerce: { currency: CONFIG.currency, value: CONFIG.price * qty, items: item() } });
  }
  $("f").addEventListener("focusin", start);
  function normPhone(v) { v = v.replace(/\D/g, ""); if (v.indexOf("880") === 0) v = v.slice(2); if (v[0] !== "0") v = "0" + v; return v; }
  function sha256(t) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve("");
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }
  $("f").onsubmit = function (e) {
    e.preventDefault();
    var ph = normPhone($("p").value), m = "";
    if ($("hp").value) return;
    if ($("n").value.trim().length < 2) m = "আপনার নাম লিখুন।";
    else if (!/^01[3-9]\d{8}$/.test(ph)) m = "সঠিক মোবাইল নাম্বার দিন (১১ ডিজিট)।";
    else if ($("a").value.trim().length < 10) m = "সম্পূর্ণ ঠিকানা লিখুন।";
    else if (!size) m = "সাইজ সিলেক্ট করুন।";
    else if (store("last_" + ph) && Date.now() - +store("last_" + ph) < 600000) m = "এই নাম্বার থেকে একটু আগেই অর্ডার করা হয়েছে। প্রয়োজনে আমাদের কল করুন।";
    $("er").textContent = m; if (m) return;
    var go = $("go"); go.disabled = true; go.textContent = "অর্ডার হচ্ছে…";
    var sub = 0, tq = 0;
    __co.forEach(function (i) { sub += CONFIG.price * i.qty; tq += i.qty; });
    var d = CONFIG.delivery[area()], total = sub + d, id = "TM" + Date.now().toString(36).toUpperCase(), eid = uid();
    var names = __co.map(function (i) { return variantById(i.variantId).name; }).join(" + ");
    var skus = __co.map(function (i) { return CONFIG.sku + "-" + i.variantId; }).join(",");
    var order = Object.assign({
      order_id: id, event_id: eid, name: $("n").value.trim(), phone: ph, address: $("a").value.trim(),
      size: __co.length === 1 ? __co[0].size : "মিশ্র", qty: tq, unit_price: CONFIG.price, delivery_area: area(), delivery_charge: d, total: total,
      note: $("o").value.trim(), product: names, items: __co, sku: skus, page: location.href.split("?")[0], ua: navigator.userAgent
    }, attr);
    var send = CONFIG.endpoint
      ? fetch(CONFIG.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(order) })
      : (console.warn("CONFIG.endpoint is empty – order NOT saved:", order), Promise.resolve());
    send.then(function () { return sha256("+88" + ph); }).then(function (h) {
      store("last_" + ph, String(Date.now()));
      try { localStorage.removeItem(CART_KEY); } catch (e) {}
      dl.push({ event: "purchase", event_id: eid, user_data: { sha256_phone_number: h },
        ecommerce: { transaction_id: id, currency: CONFIG.currency, value: total, shipping: d, items: item() } });
      $("f").hidden = true; var cc = $("coCard"); if (cc) cc.hidden = true;
      $("oid").textContent = id; $("thanks").hidden = false;
      history.replaceState(null, "", "#thank-you"); $("thanks").scrollIntoView({ behavior: "smooth" });
    }).catch(function () {
      go.disabled = false; calc(); $("er").textContent = "দুঃখিত, অর্ডার জমা হয়নি। আবার চেষ্টা করুন বা আমাদের কল করুন।";
    });
  };
  var vl = $("variantLine");
  if (vl) vl.textContent = "নির্বাচিত পণ্য: " + selectedVariant.name + " — " + M(CONFIG.price);
  calc();
})(); /* end checkout */
} /* end if ($("f")) */
