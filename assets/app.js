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
  phone: "01XXXXXXXXX",          // TODO
  whatsapp: "8801XXXXXXXXX",     // TODO (country code, no +)
  endpoint: "",                  // TODO: Google Apps Script web app URL
  gtmId: ""                      // TODO: e.g. "GTM-XXXXXXX"
};
/* ================================ */

/* Variants — one base product, six colours. */
var VARIANTS = [
  { id: "black",    name: "প্রিমিয়াম ট্রাউজার – কালো",    colour: "কালো",    hex: "#1B1B1B", tag: "BEST SELLER", section: "new" },
  { id: "navy",     name: "প্রিমিয়াম ট্রাউজার – নেভি ব্লু", colour: "নেভি ব্লু", hex: "#1E3A5F", tag: "",           section: "new" },
  { id: "charcoal", name: "প্রিমিয়াম ট্রাউজার – চারকোল",  colour: "চারকোল",  hex: "#3A3F44", tag: "",           section: "new" },
  { id: "olive",    name: "প্রিমিয়াম ট্রাউজার – অলিভ",    colour: "অলিভ",    hex: "#5A6136", tag: "WINTER",     section: "new" },
  { id: "khaki",    name: "প্রিমিয়াম ট্রাউজার – খাকি",    colour: "খাকি",    hex: "#B8A06A", tag: "",           section: "new" },
  { id: "grey",     name: "প্রিমিয়াম ট্রাউজার – ধূসর",    colour: "ধূসর",    hex: "#8A8F96", tag: "WINTER",     section: "new" }
];
var BEST_IDS = ["black", "olive", "navy", "grey"]; // reused in Best Sellers / Winter grid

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
    '<path d="M42 22h116v16H42z" fill="currentColor"/>' +
    '<path d="M42 38h116l-6 168a4 4 0 0 1-4 4h-34a4 4 0 0 1-4-4l-8-104-8 104a4 4 0 0 1-4 4H56a4 4 0 0 1-4-4z" fill="currentColor"/>' +
    '<path d="M52 44v10M148 44v10" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M100 44v56" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M58 60q14 4 22 0M120 60q14 4 22 0" stroke="rgba(255,255,255,.45)" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="100" cy="30" r="3" fill="#F36324"/></svg>';
}

/* GTM (loads only if gtmId is set) */
if (CONFIG.gtmId) {
  dl.push({ "gtm.start": Date.now(), event: "gtm.js" });
  var s = document.createElement("script"); s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + CONFIG.gtmId;
  document.head.appendChild(s);
}

/* Contact links */
document.querySelectorAll("[data-tel]").forEach(function (a) { a.href = "tel:" + CONFIG.phone; });
document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = "https://wa.me/" + CONFIG.whatsapp; });

/* Mobile nav */
var menuBtn = $("menuBtn"), mainNav = $("mainNav");
if (menuBtn) menuBtn.addEventListener("click", function () { mainNav.classList.toggle("open"); });
if (mainNav) mainNav.addEventListener("click", function (e) { if (e.target.tagName === "A") mainNav.classList.remove("open"); });

/* Attribution capture */
var P = new URLSearchParams(location.search), attr = {};
["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"].forEach(function (k) {
  var v = P.get(k) || store("a_" + k); if (v) { store("a_" + k, v); attr[k] = v; }
});

function item() { return [{ item_id: CONFIG.sku + "-" + selectedVariant.id, item_name: selectedVariant.name, price: CONFIG.price, quantity: qty }]; }
dl.push({ event: "view_item", ecommerce: { currency: CONFIG.currency, value: CONFIG.price, items: item() } });

/* ---- Product grids (rendered from VARIANTS) ---- */
function cardHTML(v, flagClass) {
  var flag = v.tag ? '<span class="flag' + (v.tag === "WINTER" ? " winter" : "") + '">' + (v.tag === "WINTER" ? "WINTER" : "BEST SELLER") + "</span>" : "";
  return '<article class="card" data-variant="' + v.id + '">' +
    '<div class="pvisual">' + flag + trouserSVG(v.hex, v.name) + "</div>" +
    '<div class="card-body"><h3>' + v.name + '</h3>' +
    '<span class="colour"><span class="swatch-dot" style="background:' + v.hex + '"></span>রঙ: ' + v.colour + " · সাইজ ২৮–৩৪</span>" +
    '<div class="price"><b>' + M(CONFIG.price) + "</b><s>" + M(CONFIG.oldPrice) + "</s></div>" +
    '<button type="button" class="btn orange" data-order="' + v.id + '">অর্ডার করুন</button>' +
    '<button type="button" class="btn white" data-add="' + v.id + '">কার্টে যোগ করুন</button>' +
    "</div></article>";
}
function renderGrids() {
  var nw = $("newGrid"), bs = $("bestGrid");
  if (nw) nw.innerHTML = VARIANTS.map(function (v) { return cardHTML(v); }).join("");
  if (bs) bs.innerHTML = BEST_IDS.map(function (id) { return cardHTML(variantById(id)); }).join("");
}
renderGrids();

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
  if (scrollToOrder) { var o = $("order"); if (o) o.scrollIntoView({ behavior: "smooth" }); start(); }
}
document.addEventListener("click", function (e) {
  var ob = e.target.closest("[data-order]");
  if (ob) { selectVariant(ob.getAttribute("data-order"), true); return; }
  var ab = e.target.closest("[data-add]");
  if (ab) { addToCart(ab.getAttribute("data-add")); return; }
  if (e.target.closest("#heroAdd")) { addToCart(selectedVariant.id); return; }
  var sw = e.target.closest(".swatches .sw");
  if (sw) { selectVariant(sw.getAttribute("data-variant"), false); return; }
  var cat = e.target.closest("[data-cat]");
  if (cat) {
    var target = cat.getAttribute("data-cat");
    var el = $(target); if (el) el.scrollIntoView({ behavior: "smooth" });
  }
});

/* ---- Cart drawer ---- */
var cart = []; // {variantId, size, qty}
function cartCount() { var n = 0; cart.forEach(function (i) { n += i.qty; }); return n; }
function cartTotal() { var t = 0; cart.forEach(function (i) { t += CONFIG.price * i.qty; }); return t; }
function addToCart(variantId) {
  var sz = size || "৩২";
  var found = null;
  cart.forEach(function (i) { if (i.variantId === variantId && i.size === sz) found = i; });
  if (found) found.qty = Math.min(CONFIG.maxQty, found.qty + 1);
  else cart.push({ variantId: variantId, size: sz, qty: 1 });
  renderCart(); openCart();
  dl.push({ event: "add_to_cart", ecommerce: { currency: CONFIG.currency, value: CONFIG.price, items: [{ item_id: CONFIG.sku + "-" + variantId, item_name: variantById(variantId).name, price: CONFIG.price, quantity: 1 }] } });
}
function renderCart() {
  var cc = $("cartCount"); if (cc) cc.textContent = B(cartCount());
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
  if (e.target.closest("#cartBtn")) { renderCart(); openCart(); return; }
  if (e.target.closest("#cartClose") || e.target.id === "cartOverlay") { closeCart(); return; }
  var rm = e.target.closest("[data-rm]");
  if (rm) { cart.splice(+rm.getAttribute("data-rm"), 1); renderCart(); return; }
  if (e.target.closest("#cartCheckout")) {
    closeCart();
    if (cart.length) selectVariant(cart[0].variantId, true);
    else { var o = $("order"); if (o) o.scrollIntoView({ behavior: "smooth" }); }
  }
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });
renderCart();

/* ---- Order form (original logic, extended for variant) ---- */
/* Guard: policy pages load this script but have no order form. */
if ($("f")) {
var area = function () { return document.querySelector("input[name=area]:checked").value; };
function calc() {
  var d = CONFIG.delivery[area()], sub = CONFIG.price * qty;
  $("q").textContent = $("sq").textContent = B(qty);
  $("sp").textContent = M(sub); $("sd").textContent = M(d); $("st").textContent = M(sub + d);
  $("go").textContent = "অর্ডার কনফার্ম করুন " + M(sub + d);
  $("di").textContent = M(CONFIG.delivery.inside); $("do").textContent = M(CONFIG.delivery.outside);
}
CONFIG.sizes.forEach(function (z) {
  var b = document.createElement("button"); b.type = "button"; b.textContent = z;
  b.onclick = function () { document.querySelectorAll("#sz button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); size = z; start(); };
  $("sz").appendChild(b);
});
$("mn").onclick = function () { qty = Math.max(1, qty - 1); calc(); };
$("pl").onclick = function () { qty = Math.min(CONFIG.maxQty, qty + 1); calc(); };
document.querySelectorAll("input[name=area]").forEach(function (r) { r.onchange = calc; });
function start() {
  if (started) return; started = true;
  dl.push({ event: "begin_checkout", ecommerce: { currency: CONFIG.currency, value: CONFIG.price * qty, items: item() } });
}
$("f").addEventListener("focusin", start);

/* Hide sticky bar while the form is visible */
if ("IntersectionObserver" in window) {
  new IntersectionObserver(function (e) { $("sticky").classList.toggle("off", e[0].isIntersecting); }).observe($("order"));
}

/* Phone normalisation + SHA-256 for enhanced conversions */
function normPhone(v) { v = v.replace(/\D/g, ""); if (v.indexOf("880") === 0) v = v.slice(2); if (v[0] !== "0") v = "0" + v; return v; }
function sha256(t) {
  if (!window.crypto || !crypto.subtle) return Promise.resolve("");
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  });
}

/* Submit */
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
  var d = CONFIG.delivery[area()], total = CONFIG.price * qty + d, id = "TM" + Date.now().toString(36).toUpperCase(), eid = uid();
  var order = Object.assign({
    order_id: id, event_id: eid, name: $("n").value.trim(), phone: ph, address: $("a").value.trim(),
    size: size, qty: qty, unit_price: CONFIG.price, delivery_area: area(), delivery_charge: d, total: total,
    note: $("o").value.trim(), product: selectedVariant.name, variant: selectedVariant.id, colour: selectedVariant.colour,
    sku: CONFIG.sku + "-" + selectedVariant.id, page: location.href.split("?")[0], ua: navigator.userAgent
  }, attr);

  var send = CONFIG.endpoint
    ? fetch(CONFIG.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(order) })
    : (console.warn("CONFIG.endpoint is empty – order NOT saved:", order), Promise.resolve());

  send.then(function () { return sha256("+88" + ph); }).then(function (h) {
    store("last_" + ph, String(Date.now()));
    dl.push({ event: "purchase", event_id: eid, user_data: { sha256_phone_number: h },
      ecommerce: { transaction_id: id, currency: CONFIG.currency, value: total, shipping: d, items: item() } });
    $("f").hidden = true; $("oid").textContent = id; $("thanks").hidden = false;
    history.replaceState(null, "", "#thank-you"); $("thanks").scrollIntoView({ behavior: "smooth" });
  }).catch(function () {
    go.disabled = false; calc(); $("er").textContent = "দুঃখিত, অর্ডার জমা হয়নি। আবার চেষ্টা করুন বা আমাদের কল করুন।";
  });
};
selectVariant(VARIANTS[0].id, false);
calc();
} /* end if ($("f")) */
