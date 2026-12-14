/* ============================================================
   app.js — Logika aplikasi Nizar Taskala
   Mencakup: katalog (jQuery), keranjang, checkout, riwayat pesanan.
   Data katalog ada di data.js, disimpan di localStorage.
   ============================================================ */

/* ---------- 1. Konstanta & helper umum ---------- */
const CART_KEY = "kk_cart_v1";
const ORDERS_KEY = "kk_orders_v1";

const SHIPPING_OPTIONS = {
  reguler: { label: "Reguler (estimasi 2 sampai 4 hari)", cost: 0 },
  cepat: { label: "Cepat (estimasi 1 sampai 2 hari)", cost: 5000 }
};

const PAYMENT_OPTIONS = {
  transfer: "Transfer bank",
  ewallet: "Dompet digital",
  qris: "QRIS",
  cod: "Bayar di tempat"
};

// Detail pembayaran yang tampil sesuai pilihan di halaman keranjang
const PAYMENT_DETAILS = {
  transfer:
    "<h3>Transfer bank</h3>" +
    "<p><b>BCA</b> 123 456 7890<br>atas nama Nizar Taskala</p>" +
    "<p><b>BRI</b> 9876 5432 10<br>atas nama Nizar Taskala</p>" +
    '<p class="payment-note">Ini nomor contoh untuk demo</p>',
  ewallet:
    "<h3>Dompet digital</h3>" +
    "<p><b>DANA / OVO</b> 0812-3456-7890<br>atas nama Nizar Taskala</p>",
  qris:
    "<h3>QRIS</h3>" +
    '<img class="qris-img" src="images/qris-demo.svg" alt="Contoh QRIS untuk demo" width="200" height="200">' +
    '<p class="payment-note qris-note">QRIS Demo - Bukan untuk Pembayaran Asli</p>',
  cod:
    "<h3>Bayar di tempat (COD)</h3>" +
    "<p>Kamu bayar pas barang datang</p>"
};

// Format angka menjadi Rupiah, contoh: 189000 -> "Rp 189.000"
function formatRupiah(number) {
  return "Rp " + Number(number).toLocaleString("id-ID");
}

// Format tanggal ISO ke format Indonesia yang mudah dibaca
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Amankan teks sebelum dimasukkan ke innerHTML
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Cari produk berdasarkan id
function getProductById(id) {
  return PRODUCTS.find(function (product) {
    return product.id === id;
  });
}

/* ---------- 2. Gambar produk (SVG) ---------- */
// Tentukan warna garis kontras sesuai terang/gelapnya warna tas
function readableStroke(hex) {
  const clean = String(hex).replace("#", "");
  if (clean.length !== 6) return "#1d1a15";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55 ? "#f4efe4" : "#1d1a15";
}

// Buat siluet tas sesuai tipe (switch) untuk kartu & keranjang
function bagSvg(type, color) {
  const stroke = readableStroke(color);
  const common =
    'fill="' + color + '" stroke="' + stroke +
    '" stroke-width="3" stroke-linejoin="round"';
  let shape = "";

  switch (type) {
    case "tote":
      shape =
        '<path d="M70 82 V64 a14 14 0 0 1 28 0 V82" fill="none" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M102 82 V64 a14 14 0 0 1 28 0 V82" fill="none" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="52" y="80" width="96" height="66" rx="4" ' + common + "/>";
      break;
    case "ransel":
      shape =
        '<rect x="60" y="66" width="80" height="86" rx="16" ' + common + "/>" +
        '<path d="M86 66 q14 -12 28 0" fill="none" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M64 96 Q100 68 136 96" fill="none" stroke="' + stroke + '" stroke-width="3"/>' +
        '<rect x="82" y="106" width="36" height="28" rx="5" fill="none" stroke="' + stroke + '" stroke-width="3"/>';
      break;
    case "selempang":
      shape =
        '<path d="M76 58 L136 96" fill="none" stroke="' + stroke + '" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="60" y="90" width="76" height="52" rx="9" ' + common + "/>" +
        '<path d="M60 104 H136" fill="none" stroke="' + stroke + '" stroke-width="3"/>' +
        '<circle cx="104" cy="104" r="4" fill="none" stroke="' + stroke + '" stroke-width="3"/>';
      break;
    case "clutch":
      shape =
        '<rect x="50" y="82" width="100" height="50" rx="12" ' + common + "/>" +
        '<path d="M50 106 H150" fill="none" stroke="' + stroke + '" stroke-width="3"/>' +
        '<circle cx="100" cy="106" r="5" fill="' + stroke + '"/>';
      break;
    case "kerja":
      shape =
        '<rect x="54" y="88" width="92" height="52" rx="6" ' + common + "/>" +
        '<path d="M88 88 V78 h24 V88" fill="none" stroke="' + stroke + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="94" y="112" width="12" height="10" rx="2" fill="' + stroke + '"/>';
      break;
    case "olahraga":
      shape =
        '<path d="M78 68 L122 68 L132 146 L68 146 Z" ' + common + "/>" +
        '<path d="M90 68 V60 a10 10 0 0 1 20 0 V68" fill="none" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M68 98 H132" fill="none" stroke="' + stroke + '" stroke-width="3"/>' +
        '<rect x="90" y="110" width="20" height="18" rx="4" fill="none" stroke="' + stroke + '" stroke-width="3"/>';
      break;
    default:
      shape = '<rect x="56" y="76" width="88" height="70" rx="8" ' + common + "/>";
  }

  return (
    '<svg class="bag-art" viewBox="0 0 200 200" role="img" aria-hidden="true" focusable="false">' +
    shape +
    "</svg>"
  );
}

/* ---------- 3. Penyimpanan (localStorage) ---------- */
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn("Gagal membaca " + key, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Gagal menyimpan " + key, error);
  }
}

function getCart() {
  const cart = readStorage(CART_KEY, []);
  return Array.isArray(cart) ? cart : [];
}

function saveCart(cart) {
  writeStorage(CART_KEY, cart);
}

function getOrders() {
  const orders = readStorage(ORDERS_KEY, []);
  return Array.isArray(orders) ? orders : [];
}

function saveOrders(orders) {
  writeStorage(ORDERS_KEY, orders);
}

const ORDERS_CLEANUP_KEY = "kk_orders_cleanup_v1";

// Buang pesanan tes lama dan sisakan satu contoh yang rapi untuk demo.
// Hanya dijalankan sekali supaya pesanan asli setelahnya tidak ikut terhapus.
function cleanupTestOrders() {
  if (readStorage(ORDERS_CLEANUP_KEY, "") === "1") return;

  const product = getProductById("p07");
  const price = product ? product.price : 320000;
  const demoOrder = {
    id: "NT-DEMO-001",
    createdAt: new Date().toISOString(),
    status: "Diproses",
    items: [
      {
        id: "p07",
        name: "Ransel Kanvas",
        category: product ? product.category : "Ransel",
        type: product ? product.type : "ransel",
        color: product ? product.color : "#6f6a52",
        price: price,
        qty: 1,
        variant: ""
      }
    ],
    subtotal: price,
    shipping: 0,
    total: price,
    customer: {
      name: "Budi",
      phone: "0812-3456-7890",
      address: "Jl. Contoh No. 17, Jakarta",
      note: "",
      shipping: "reguler",
      payment: "transfer"
    }
  };

  saveOrders([demoOrder]);
  writeStorage(ORDERS_CLEANUP_KEY, "1");
}

/* ---------- 4. Operasi keranjang ---------- */
// Total jumlah seluruh item (dipakai untuk badge navigasi)
function cartCount() {
  return getCart().reduce(function (sum, item) {
    return getProductById(item.id) ? sum + item.qty : sum;
  }, 0);
}

function updateCartBadges() {
  const count = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach(function (el) {
    el.textContent = count;
  });
}

// Label varian (mis. "Coklat Muda") dari sebuah produk
function variantLabel(product, variantId) {
  if (!variantId || !product.variants) return "";
  const found = product.variants.find(function (entry) {
    return entry.id === variantId;
  });
  return found ? found.label : "";
}

// Tambah produk ke keranjang, hormati batas stok
function addToCart(id, qty, variant) {
  const product = getProductById(id);
  if (!product) return false;

  variant = variant || "";

  if (product.stock <= 0) {
    showToast("Stok " + product.name + " sedang habis.");
    return false;
  }

  const cart = getCart();
  const existing = cart.find(function (item) {
    return item.id === id && (item.variant || "") === variant;
  });
  const currentQty = existing ? existing.qty : 0;

  if (currentQty + qty > product.stock) {
    showToast("Stok tersisa hanya " + product.stock + " buah.");
    return false;
  }

  if (existing) {
    existing.qty = currentQty + qty;
  } else {
    cart.push({ id: id, variant: variant, qty: qty });
  }

  saveCart(cart);
  updateCartBadges();
  const label = variantLabel(product, variant);
  showToast(product.name + (label ? " (" + label + ")" : "") + " ditambahkan ke keranjang.");
  return true;
}

// Ubah jumlah item, tidak kurang dari 1 dan tidak melebihi stok
function setCartQty(id, variant, qty) {
  const product = getProductById(id);
  const cart = getCart();
  variant = variant || "";
  const item = cart.find(function (entry) {
    return entry.id === id && (entry.variant || "") === variant;
  });
  if (!product || !item) return;

  let next = parseInt(qty, 10);
  if (isNaN(next) || next < 1) next = 1;

  if (next > product.stock) {
    next = product.stock;
    showToast("Jumlah disesuaikan dengan stok (" + product.stock + " buah).");
  }

  item.qty = next;
  saveCart(cart);
  updateCartBadges();
}

function removeFromCart(id, variant) {
  variant = variant || "";
  const cart = getCart().filter(function (item) {
    return !(item.id === id && (item.variant || "") === variant);
  });
  saveCart(cart);
  updateCartBadges();
}

// Buang item keranjang yang produknya sudah tidak ada (mis. produk dihapus)
function pruneCart() {
  const cart = getCart();
  const valid = cart.filter(function (item) {
    return getProductById(item.id) !== undefined;
  });
  if (valid.length !== cart.length) saveCart(valid);
}

// Gabungkan keranjang (id + qty) dengan data produk
function buildCartLines() {
  return getCart()
    .map(function (item) {
      const product = getProductById(item.id);
      if (!product) return null;
      const variantId = item.variant || "";
      const variant = variantId && product.variants
        ? product.variants.find(function (entry) {
            return entry.id === variantId;
          })
        : null;
      return {
        product: product,
        qty: item.qty,
        variant: variantId,
        variantLabel: variant ? variant.label : "",
        variantImage: variant && variant.image ? variant.image : "",
        lineTotal: product.price * item.qty
      };
    })
    .filter(function (line) {
      return line !== null;
    });
}

// Ambil ongkir dari radio pengiriman yang sedang dipilih
function getShippingCost() {
  const selected = document.querySelector('input[name="shipping"]:checked');
  if (!selected) return 0;
  const option = SHIPPING_OPTIONS[selected.value];
  return option ? option.cost : 0;
}

function cartTotals() {
  const lines = buildCartLines();
  const subtotal = lines.reduce(function (sum, line) {
    return sum + line.lineTotal;
  }, 0);
  const shipping = subtotal > 0 ? getShippingCost() : 0;
  return {
    lines: lines,
    itemCount: lines.reduce(function (sum, line) {
      return sum + line.qty;
    }, 0),
    subtotal: subtotal,
    shipping: shipping,
    total: subtotal + shipping
  };
}

/* ---------- 5. Notifikasi toast ---------- */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 2400);
}

/* ---------- 6. Halaman katalog (index.html) ---------- */
// Kartu produk dalam bentuk HTML string
function productPhotoSrc(product) {
  return product.image || ("images/" + product.id + ".jpg");
}

function productPhotoHtml(product, className) {
  return (
    '<img class="' + className + '" src="' + escapeHtml(productPhotoSrc(product)) +
    '" alt="' + escapeHtml(product.name) + '" loading="lazy" onerror="this.remove()">'
  );
}

function productCardHtml(product) {
  const outOfStock = product.stock <= 0;
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const isPopular = product.id === "p01";
  const metaParts = [];
  if (product.material) metaParts.push(escapeHtml(product.material));
  if (product.size) metaParts.push(escapeHtml(product.size));
  const metaHtml = metaParts.length > 0
    ? '<p class="product-meta">' + metaParts.join(" · ") + "</p>"
    : "";
  const actionHtml =
    '<button class="add-btn' + (hasVariants ? " variant-btn" : "") + '" type="button" data-id="' + product.id + '"' +
      (outOfStock ? " disabled" : "") + ">" +
      (outOfStock ? "Stok habis" : (hasVariants ? "Pilih warna" : "Tambah ke keranjang")) +
    "</button>";
  const noteToggleHtml = product.note && product.note.length > 90
    ? '<button class="note-toggle" type="button" aria-haspopup="dialog">Selengkapnya</button>'
    : "";
  return (
    '<article class="product-card' + (hasVariants ? " has-variants" : "") + (isPopular ? " has-popular" : "") + '" data-id="' + product.id + '">' +
      '<div class="product-media">' +
        '<div class="product-art">' + bagSvg(product.type, product.color) + "</div>" +
        productPhotoHtml(product, "product-photo") +
        (outOfStock ? '<span class="product-tag is-out">Habis</span>' : "") +
        (isPopular ? '<span class="product-badge">Paling Laris</span>' : "") +
      "</div>" +
      '<div class="product-body">' +
        '<span class="product-cat">' + escapeHtml(product.category) + "</span>" +
        '<h3 class="product-name">' + escapeHtml(product.name) + "</h3>" +
        metaHtml +
        '<p class="product-note">' + escapeHtml(product.note) + "</p>" +
        noteToggleHtml +
        '<div class="product-foot">' +
          '<span class="price">' + formatRupiah(product.price) + "</span>" +
          '<span class="stock-note' + (outOfStock ? " is-out" : "") + '">' +
            (outOfStock ? "Stok habis" : "Stok " + product.stock) +
          "</span>" +
        "</div>" +
        actionHtml +
      "</div>" +
    "</article>"
  );
}

// Katalog memakai jQuery secara nyata: render, filter, pencarian, tambah
function initCatalogPage() {
  const grid = document.getElementById("catalogGrid");
  if (!grid || typeof window.jQuery === "undefined") return;

  const $ = window.jQuery;
  const $grid = $("#catalogGrid");
  const $search = $("#searchInput");
  const $chips = $("#categoryChips");
  const $empty = $("#catalogEmpty");
  let activeCategory = "Semua";

  // Bangun tombol kategori dari array CATEGORIES (loop + jQuery)
  const allCategories = ["Semua"].concat(CATEGORIES);
  allCategories.forEach(function (category) {
    const isAll = category === "Semua";
    const $chip = $("<button>", {
      type: "button",
      "class": "chip" + (isAll ? " is-active" : ""),
      "data-category": category,
      "aria-pressed": isAll ? "true" : "false",
      text: category
    });
    $chips.append($chip);
  });

  // Render ulang kartu sesuai kategori & kata kunci
  function renderCatalog() {
    const keyword = String($search.val()).trim().toLowerCase();

    const results = PRODUCTS.filter(function (product) {
      const matchCategory =
        activeCategory === "Semua" || product.category === activeCategory;
      const haystack = (
        product.name + " " + product.category + " " +
        product.material + " " + product.note
      ).toLowerCase();
      const matchKeyword = haystack.indexOf(keyword) !== -1;
      return matchCategory && matchKeyword;
    });

    $grid.html(results.map(productCardHtml).join(""));
    $("[data-result-count]").text(results.length + " dari " + PRODUCTS.length + " produk");
    $empty.prop("hidden", results.length !== 0);

    // Animasi kemunculan kartu (fitur jQuery)
    $grid.children(".product-card").hide().fadeIn(160);
  }

  // Filter kategori lewat event delegation jQuery
  $chips.on("click", ".chip", function () {
    const $this = $(this);
    activeCategory = $this.data("category");
    $chips.find(".chip").removeClass("is-active").attr("aria-pressed", "false");
    $this.addClass("is-active").attr("aria-pressed", "true");
    renderCatalog();
  });

  // Pencarian langsung saat mengetik
  $search.on("input", renderCatalog);

  // Tambah ke keranjang lewat event delegation jQuery
  $grid.on("click", ".add-btn", function () {
    const $btn = $(this);
    if ($btn.hasClass("variant-btn")) return;
    if (addToCart($btn.data("id"), 1)) {
      const original = $btn.text();
      $btn.text("Ditambahkan ✓");
      setTimeout(function () {
        $btn.text(original);
      }, 1100);
    }
  });

  // Klik "Selengkapnya" / deskripsi membuka popup detail produk
  $grid.on("click", ".note-toggle, .product-note", function () {
    const product = getProductById($(this).closest(".product-card").data("id"));
    if (product) openProductModal(product);
  });


  // Modal detail produk (foto + deskripsi, opsi warna bila ada)
  const modal = document.getElementById("variantModal");
  const modalPhoto = document.getElementById("variantPhoto");
  const modalEyebrow = document.getElementById("variantEyebrow");
  const modalTitle = document.getElementById("variantTitle");
  const modalSub = document.getElementById("variantSub");
  const modalNote = document.getElementById("variantNote");
  const modalOptions = document.getElementById("variantOptions");
  const modalAdd = document.getElementById("variantAdd");
  let variantProduct = null;
  let variantChoice = "";

  function renderVariantOptions() {
    if (!variantProduct || !variantProduct.variants) return;
    modalOptions.innerHTML = variantProduct.variants.map(function (variant) {
      const selected = variant.id === variantChoice;
      const src = variant.image || productPhotoSrc(variantProduct);
      return (
        '<button type="button" class="variant-option' + (selected ? " is-selected" : "") +
          '" data-variant="' + variant.id + '" aria-pressed="' + selected + '">' +
          '<span class="variant-thumb">' +
            '<span class="product-art">' + bagSvg(variantProduct.type, variantProduct.color) + "</span>" +
            '<img class="product-photo" src="' + escapeHtml(src) + '" alt="' +
              escapeHtml(variantProduct.name + " " + variant.label) + '" loading="lazy" onerror="this.remove()">' +
          "</span>" +
          '<span class="variant-label">' + escapeHtml(variant.label) + "</span>" +
        "</button>"
      );
    }).join("");
    if (modalAdd) modalAdd.disabled = !variantChoice;
  }

  function openProductModal(product, preferredVariant) {
    if (!modal) return;
    const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
    variantProduct = product;
    if (hasVariants) {
      const hasPreferred = preferredVariant && product.variants.some(function (variant) {
        return variant.id === preferredVariant;
      });
      variantChoice = hasPreferred ? preferredVariant : product.variants[0].id;
    } else {
      variantChoice = "";
    }
    if (modalEyebrow) modalEyebrow.textContent = hasVariants ? "Pilih warna" : "Rincian produk";
    modalTitle.textContent = product.name;
    modalSub.textContent = formatRupiah(product.price) + (hasVariants ? " · pilih warna" : "");
    if (modalNote) modalNote.textContent = product.note || "";
    if (modalPhoto) {
      if (hasVariants) {
        modalPhoto.hidden = true;
        modalPhoto.innerHTML = "";
      } else {
        modalPhoto.hidden = false;
        modalPhoto.innerHTML =
          '<img src="' + escapeHtml(productPhotoSrc(product)) + '" alt="' +
            escapeHtml(product.name) + '" onerror="this.remove()">';
      }
    }
    if (modalOptions) {
      modalOptions.hidden = !hasVariants;
      if (hasVariants) {
        renderVariantOptions();
      } else {
        modalOptions.innerHTML = "";
      }
    }
    if (modalAdd) modalAdd.disabled = false;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeProductModal() {
    if (!modal) return;
    modal.hidden = true;
    variantProduct = null;
    variantChoice = "";
    document.body.classList.remove("modal-open");
  }

  if (modal) {
    $grid.on("click", ".variant-btn", function () {
      const product = getProductById($(this).closest(".product-card").data("id"));
      if (product) openProductModal(product);
    });

    $grid.on("click", ".product-media", function () {
      const product = getProductById($(this).closest(".product-card").data("id"));
      if (product) openProductModal(product);
    });

    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) {
        closeProductModal();
        return;
      }
      const option = event.target.closest(".variant-option");
      if (option) {
        variantChoice = option.dataset.variant;
        renderVariantOptions();
        return;
      }
      if (event.target === modalAdd && variantProduct) {
        if (addToCart(variantProduct.id, 1, variantChoice)) {
          closeProductModal();
          setTimeout(function () {
            window.location.href = "cart.html";
          }, 500);
        }
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) closeProductModal();
    });
  }

  renderCatalog();
}

/* ---------- 7. Halaman keranjang & checkout (cart.html) ---------- */
// Satu baris item di keranjang
function cartRowHtml(line) {
  const product = line.product;
  const variant = line.variant || "";
  const thumbSrc = line.variantImage || productPhotoSrc(product);
  const variantHtml = line.variantLabel
    ? '<div class="cart-variant">Warna: ' + escapeHtml(line.variantLabel) + "</div>"
    : "";
  return (
    '<article class="cart-item" data-id="' + product.id + '" data-variant="' + escapeHtml(variant) + '">' +
      '<div class="cart-thumb">' +
        '<div class="product-art">' + bagSvg(product.type, product.color) + "</div>" +
        '<img class="product-photo" src="' + escapeHtml(thumbSrc) + '" alt="' + escapeHtml(product.name) +
          '" loading="lazy" onerror="this.remove()">' +
      "</div>" +
      '<div class="cart-info">' +
        "<h3>" + escapeHtml(product.name) + "</h3>" +
        '<div class="product-cat">' + escapeHtml(product.category) + "</div>" +
        variantHtml +
        '<div class="cart-unit">' + formatRupiah(product.price) +
          " / pcs" + (product.material ? " · " + escapeHtml(product.material) : "") + "</div>" +
        '<div class="cart-actions">' +
          '<div class="qty" role="group" aria-label="Ubah jumlah">' +
            '<button type="button" data-action="dec" data-id="' + product.id + '" data-variant="' + escapeHtml(variant) + '" aria-label="Kurangi jumlah">-</button>' +
            '<input class="qty-input" type="number" min="1" max="' + product.stock +
              '" value="' + line.qty + '" data-id="' + product.id + '" data-variant="' + escapeHtml(variant) + '" aria-label="Jumlah ' + escapeHtml(product.name) + '">' +
            '<button type="button" data-action="inc" data-id="' + product.id + '" data-variant="' + escapeHtml(variant) + '" aria-label="Tambah jumlah">+</button>' +
          "</div>" +
          '<button type="button" class="link-danger" data-action="remove" data-id="' + product.id + '" data-variant="' + escapeHtml(variant) + '">Hapus</button>' +
        "</div>" +
      "</div>" +
      '<div class="cart-line-total">' + formatRupiah(line.lineTotal) + "</div>" +
    "</article>"
  );
}

// Tampilkan seluruh isi keranjang + ringkasan belanja
function renderCart() {
  const listEl = document.getElementById("cartList");
  if (!listEl) return;

  const totals = cartTotals();
  const emptyEl = document.getElementById("cartEmpty");
  const countEl = document.getElementById("cartItemCount");
  const submitBtn = document.getElementById("checkoutSubmit");
  const emptyNote = document.getElementById("checkoutEmptyNote");
  const layout = document.querySelector(".cart-layout");

  if (countEl) countEl.textContent = totals.itemCount + " barang";

  if (totals.lines.length === 0) {
    listEl.innerHTML = "";
    if (emptyEl) emptyEl.hidden = false;
    if (submitBtn) submitBtn.disabled = true;
    if (emptyNote) emptyNote.hidden = false;
    if (layout) layout.classList.add("is-empty");
  } else {
    listEl.innerHTML = totals.lines.map(cartRowHtml).join("");
    if (emptyEl) emptyEl.hidden = true;
    if (submitBtn) submitBtn.disabled = false;
    if (emptyNote) emptyNote.hidden = true;
    if (layout) layout.classList.remove("is-empty");
  }

  const sumCount = document.getElementById("sumCount");
  const sumSubtotal = document.getElementById("sumSubtotal");
  const sumShipping = document.getElementById("sumShipping");
  const sumTotal = document.getElementById("sumTotal");

  if (sumCount) sumCount.textContent = totals.itemCount;
  if (sumSubtotal) sumSubtotal.textContent = formatRupiah(totals.subtotal);
  if (sumShipping) {
    if (totals.subtotal === 0) {
      sumShipping.textContent = "—";
    } else {
      sumShipping.textContent =
        totals.shipping === 0 ? "Gratis" : formatRupiah(totals.shipping);
    }
  }
  if (sumTotal) sumTotal.textContent = formatRupiah(totals.total);

  updateCartBadges();
}

// Tampilkan detail pembayaran sesuai pilihan yang sedang aktif
function renderPaymentDetails() {
  const box = document.getElementById("paymentDetails");
  if (!box) return;

  const selected = document.querySelector('input[name="payment"]:checked');
  const detail = selected ? PAYMENT_DETAILS[selected.value] : "";
  box.innerHTML = detail || "";
  box.hidden = !detail;
}

// Validasi form checkout, mengembalikan objek error
function validateCheckout() {
  const errors = {};
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();

  if (name.length < 2) {
    errors.name = "Nama minimal 2 karakter.";
  }

  const phoneClean = phone.replace(/[\s\-()]/g, "");
  if (!/^(\+62|62|0)8[0-9]{7,11}$/.test(phoneClean)) {
    errors.phone = "Nomor telepon tidak valid. Contoh: 0812 3456 7890.";
  }

  if (address.length < 10) {
    errors.address = "Alamat minimal 10 karakter agar kurir mudah menemukan.";
  }

  return errors;
}

function showFieldErrors(errors) {
  ["name", "phone", "address"].forEach(function (key) {
    const wrap = document.querySelector('.field[data-field="' + key + '"]');
    const message = document.getElementById(key + "Error");
    if (!wrap || !message) return;

    if (errors[key]) {
      wrap.classList.add("has-error");
      message.textContent = errors[key];
    } else {
      wrap.classList.remove("has-error");
      message.textContent = "";
    }
  });
}

function clearFieldError(key) {
  const wrap = document.querySelector('.field[data-field="' + key + '"]');
  const message = document.getElementById(key + "Error");
  if (wrap) wrap.classList.remove("has-error");
  if (message) message.textContent = "";
}

function makeOrderId() {
  const now = new Date();
  const pad = function (value) {
    return String(value).padStart(2, "0");
  };
  const stamp = String(now.getFullYear()).slice(2) + pad(now.getMonth() + 1) + pad(now.getDate());
  const random = Math.floor(100 + Math.random() * 900);
  return "NT-" + stamp + "-" + random;
}

// Proses submit form: validasi -> simpan pesanan -> kosongkan keranjang
function handleCheckout(event) {
  event.preventDefault();

  const totals = cartTotals();
  if (totals.lines.length === 0) {
    showToast("Keranjang masih kosong.");
    return;
  }

  const errors = validateCheckout();
  showFieldErrors(errors);
  const errorKeys = Object.keys(errors);
  if (errorKeys.length > 0) {
    const firstField = document.getElementById(errorKeys[0]);
    if (firstField) firstField.focus();
    showToast("Lengkapi data pengiriman terlebih dahulu.");
    return;
  }

  const shippingValue = document.querySelector('input[name="shipping"]:checked').value;
  const paymentValue = document.querySelector('input[name="payment"]:checked').value;

  const order = {
    id: makeOrderId(),
    createdAt: new Date().toISOString(),
    status: "Diproses",
    items: totals.lines.map(function (line) {
      return {
        id: line.product.id,
        name: line.product.name,
        category: line.product.category,
        type: line.product.type,
        color: line.product.color,
        price: line.product.price,
        qty: line.qty,
        variant: line.variantLabel
      };
    }),
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    total: totals.total,
    customer: {
      name: document.getElementById("name").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
      note: document.getElementById("note").value.trim(),
      shipping: shippingValue,
      payment: paymentValue
    }
  };

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  saveCart([]);

  const form = document.getElementById("checkoutForm");
  if (form) form.reset();
  renderCart();
  showToast("Pesanan " + order.id + " berhasil dibuat.");

  setTimeout(function () {
    window.location.href = "orders.html";
  }, 1000);
}

function initCartPage() {
  const listEl = document.getElementById("cartList");
  if (!listEl) return;

  renderCart();

  // Klik tombol +/-/hapus memakai event delegation + switch
  listEl.addEventListener("click", function (event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const variant = button.dataset.variant || "";
    const action = button.dataset.action;
    const cart = getCart();
    const item = cart.find(function (entry) {
      return entry.id === id && (entry.variant || "") === variant;
    });

    switch (action) {
      case "inc":
        if (item) setCartQty(id, variant, item.qty + 1);
        renderCart();
        break;
      case "dec":
        if (item) setCartQty(id, variant, item.qty - 1);
        renderCart();
        break;
      case "remove":
        removeFromCart(id, variant);
        renderCart();
        showToast("Barang dihapus dari keranjang.");
        break;
      default:
        break;
    }
  });

  // Ubah jumlah langsung dari input angka
  listEl.addEventListener("change", function (event) {
    if (event.target.classList.contains("qty-input")) {
      setCartQty(event.target.dataset.id, event.target.dataset.variant || "", event.target.value);
      renderCart();
    }
  });

  // Ongkir berubah saat metode pengiriman diganti
  document.querySelectorAll('input[name="shipping"]').forEach(function (radio) {
    radio.addEventListener("change", renderCart);
  });

  // Detail pembayaran berubah saat metode pembayaran diganti
  document.querySelectorAll('input[name="payment"]').forEach(function (radio) {
    radio.addEventListener("change", renderPaymentDetails);
  });
  renderPaymentDetails();

  // Hapus pesan error saat pengguna mulai mengetik
  ["name", "phone", "address"].forEach(function (key) {
    const input = document.getElementById(key);
    if (input) {
      input.addEventListener("input", function () {
        clearFieldError(key);
      });
    }
  });

  const form = document.getElementById("checkoutForm");
  if (form) form.addEventListener("submit", handleCheckout);
}

/* ---------- 8. Halaman riwayat pesanan (orders.html) ---------- */
function orderItemHtml(item) {
  const variant = item.variant ? " — " + escapeHtml(item.variant) : "";
  return (
    '<div class="order-item">' +
      '<span class="oi-name"><b>' + escapeHtml(item.name) + "</b>" + variant + " × " + item.qty + "</span>" +
      '<span class="oi-price">' + formatRupiah(item.price * item.qty) + "</span>" +
    "</div>"
  );
}

function orderCardHtml(order) {
  const shipping = SHIPPING_OPTIONS[order.customer.shipping];
  const shippingLabel = shipping ? shipping.label : order.customer.shipping;
  const paymentLabel = PAYMENT_OPTIONS[order.customer.payment] || order.customer.payment;
  const noteLine = order.customer.note
    ? "<br>Catatan: " + escapeHtml(order.customer.note)
    : "";

  const isCancelled = order.status === "Dibatalkan";
  const canCancel = order.status === "Diproses" && order.customer.payment === "cod";

  const statusHtml =
    '<span class="status' + (isCancelled ? " is-cancelled" : "") + '">' +
      escapeHtml(order.status) +
    "</span>";

  const removeHtml = isCancelled
    ? '<button type="button" class="order-remove-mini" data-order-action="remove" data-order-id="' +
        escapeHtml(order.id) + '" aria-label="Hapus riwayat pesanan ' + escapeHtml(order.id) + '">Hapus</button>'
    : "";

  const cancelHtml = canCancel
    ? '<button type="button" class="btn btn-ghost order-cancel" data-order-action="cancel" data-order-id="' +
        escapeHtml(order.id) + '">Batalkan Pesanan</button>'
    : "";

  return (
    '<article class="order-card">' +
      '<header class="order-head">' +
        "<div>" +
          '<div class="order-id">Pesanan ' + escapeHtml(order.id) + "</div>" +
          '<div class="order-date">' + formatDate(order.createdAt) + "</div>" +
        "</div>" +
        '<div class="order-head-side">' + statusHtml + removeHtml + "</div>" +
      "</header>" +
      '<div class="order-body">' +
        '<div class="order-items">' + order.items.map(orderItemHtml).join("") + "</div>" +
        '<div class="order-foot">' +
          '<div class="order-meta">' +
            "Penerima: <b>" + escapeHtml(order.customer.name) + "</b><br>" +
            escapeHtml(order.customer.phone) + "<br>" +
            escapeHtml(order.customer.address) + noteLine + "<br>" +
            "Pengiriman: " + escapeHtml(shippingLabel) + " · Bayar: " + escapeHtml(paymentLabel) +
          "</div>" +
          '<div class="order-total">' +
            "<span>Total bayar</span>" +
            "<strong>" + formatRupiah(order.total) + "</strong>" +
          "</div>" +
        "</div>" +
        '<div class="order-actions">' +
          '<button type="button" class="btn btn-ghost" data-order-action="again" data-order-id="' + escapeHtml(order.id) + '">Pesan Lagi</button>' +
          cancelHtml +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

// Tambah lagi semua barang dari pesanan lama ke keranjang
function reorderOrder(orderId) {
  const order = getOrders().find(function (entry) {
    return entry.id === orderId;
  });
  if (!order) return;

  let added = 0;
  order.items.forEach(function (item) {
    const product = getProductById(item.id);
    if (!product) return;

    let variantId = "";
    if (item.variant && product.variants) {
      const match = product.variants.find(function (variant) {
        return variant.label === item.variant;
      });
      if (match) variantId = match.id;
    }

    if (addToCart(item.id, item.qty, variantId)) added += 1;
  });

  if (added > 0) {
    showToast("Barang dari pesanan " + order.id + " ditambahkan ke keranjang.");
    setTimeout(function () {
      window.location.href = "cart.html";
    }, 800);
  } else {
    showToast("Barang pada pesanan ini sedang tidak tersedia.");
  }
}

// Batalkan pesanan COD yang statusnya masih "Diproses"
function cancelOrder(orderId) {
  const orders = getOrders();
  const order = orders.find(function (entry) {
    return entry.id === orderId;
  });
  if (!order) return;

  if (order.status !== "Diproses" || order.customer.payment !== "cod") return;
  if (!window.confirm("Yakin mau batalin pesanan ini?")) return;

  order.status = "Dibatalkan";
  saveOrders(orders);
  renderOrders();
  showToast("Pesanan " + orderId + " dibatalkan.");
}

// Hapus satu pesanan yang sudah dibatalkan dari riwayat
function deleteOrder(orderId) {
  const orders = getOrders();
  const order = orders.find(function (entry) {
    return entry.id === orderId;
  });
  if (!order || order.status !== "Dibatalkan") return;

  saveOrders(orders.filter(function (entry) {
    return entry.id !== orderId;
  }));
  renderOrders();
  showToast("Pesanan " + orderId + " dihapus.");
}

function renderOrders() {
  const wrap = document.getElementById("ordersList");
  if (!wrap) return;

  const emptyEl = document.getElementById("ordersEmpty");
  const orders = getOrders();

  if (orders.length === 0) {
    wrap.innerHTML = "";
    if (emptyEl) emptyEl.hidden = false;
    updateCartBadges();
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  wrap.innerHTML = orders.map(orderCardHtml).join("");
  updateCartBadges();
}

function initOrdersPage() {
  const wrap = document.getElementById("ordersList");
  if (!wrap) return;

  cleanupTestOrders();

  // Event delegation untuk tombol "Pesan Lagi", "Batalkan Pesanan", dan "Hapus"
  if (!wrap.dataset.bound) {
    wrap.addEventListener("click", function (event) {
      const button = event.target.closest("[data-order-action]");
      if (!button) return;

      const action = button.dataset.orderAction;
      const orderId = button.dataset.orderId;

      if (action === "again") {
        reorderOrder(orderId);
      } else if (action === "cancel") {
        cancelOrder(orderId);
      } else if (action === "remove") {
        deleteOrder(orderId);
      }
    });
    wrap.dataset.bound = "1";
  }

  renderOrders();
}

/* ---------- 9. Titik masuk aplikasi ---------- */
document.addEventListener("DOMContentLoaded", function () {
  pruneCart();
  updateCartBadges();
  initCatalogPage();
  initCartPage();
  initOrdersPage();

  // Tahun berjalan di footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});





