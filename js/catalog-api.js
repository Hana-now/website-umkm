//Alamat dihitung dari halaman produk.html (bukan dari lokasi file JS ini)
const DATA_URL = "data/products.json";

//DOM selection
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const produkPenghitung = document.querySelector("#produk-penghitung");
const tombolFilter = document.querySelectorAll("[data-filter]");
const tombolStok = document.querySelectorAll("[data-stok]");

//State: data hasil fetch dan filter yang sedang aktif
let products = [];
let dataLoaded = false;
let activeCategory = "Semua";
let activeStock = "Semua";

//Helper tampilan. Disalin dari app.js karena file module punya scope sendiri
function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function hitungHargaAkhir(harga, diskon) {
  return Math.round(harga * (100 - diskon) / 100);
}

function statusStok(stok) {
  if (stok <= 0) return { label: "Habis", className: "empty" };
  if (stok <= 5) return { label: "Stok terbatas", className: "warning" };
  return { label: "Tersedia", className: "" };
}

//Menulis status ke #catalog-status; state = loading | success | error (jadi class CSS)
function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

//E06: renderProducts dan empat state UI
//Membuat satu kartu produk dari satu object JSON (belum dimasukkan ke halaman)
function createProductCard(product) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  const photo = document.createElement("img");
  photo.src = product.image;
  photo.alt = product.imageAlt;
  photo.width = 600;
  photo.height = 480;
  photo.loading = "lazy";
  photo.decoding = "async";

  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = product.category;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.classList.add("price");
  if (product.discount > 0) {
    const originalPrice = document.createElement("s");
    originalPrice.textContent = formatRupiah(product.price);
    const finalPrice = document.createTextNode(formatRupiah(hitungHargaAkhir(product.price, product.discount)));
    const discountBadge = document.createElement("span");
    discountBadge.classList.add("discount-badge");
    discountBadge.textContent = `Diskon ${product.discount}%`;
    price.append(originalPrice, finalPrice, discountBadge);
  } else {
    price.textContent = formatRupiah(product.price);
  }

  const stock = document.createElement("span");
  const stockInfo = statusStok(product.stock);
  stock.classList.add("stock-badge");
  if (stockInfo.className) {
    stock.classList.add(stockInfo.className);
  }
  stock.textContent = stockInfo.label;

  card.append(photo, title, category, description, price, stock);
  return card;
}

//Empty state: dipakai saat tidak ada produk yang cocok dengan filter
function createEmptyState() {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = activeStock === "Semua"
    ? `Belum ada produk pada kategori ${activeCategory}.`
    : `Belum ada produk pada kategori ${activeCategory} dengan status stok ${activeStock}.`;
  return empty;
}

//Menggambar ulang daftar produk dari array items (data hasil fetch yang sudah difilter)
function renderProducts(items) {
  produkGrid.replaceChildren();

  const catatanStok = activeStock === "Semua" ? "" : `, status ${activeStock}`;
  produkPenghitung.textContent =
    `Kategori ${activeCategory}${catatanStok} menampilkan ${items.length} produk dari ${products.length} total produk.`;

  if (items.length === 0) {
    produkGrid.append(createEmptyState());
    produkRingkasan.textContent = "0 produk ditemukan.";
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
}

//E07: filter bekerja pada array products hasil fetch, bukan array lama di app.js
function applyFilter() {
  if (!dataLoaded) return;

  const filtered = products.filter((product) => {
    const cocokKategori = activeCategory === "Semua" || product.category === activeCategory;
    const cocokStok = activeStock === "Semua" || statusStok(product.stock).label === activeStock;
    return cocokKategori && cocokStok;
  });

  renderProducts(filtered);
}

function showFeatured() {
  const featured = products.find((product) => product.featured === true);
  produkUnggulan.textContent = featured
    ? `Produk unggulan: ${featured.name}`
    : "Belum ada produk unggulan.";
}

//async function loadProducts dengan Fetch API
//await menunggu hasil tanpa membekukan halaman
async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);

    //fetch tidak error untuk 404/500, jadi status harus dicek sendiri
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format JSON harus berupa array");
    }

    products = data;
    dataLoaded = true;
    applyFilter();
    showFeatured();

    if (products.length === 0) {
      setStatus("success", "Request berhasil, tetapi data kosong.");
    } else {
      setStatus("success", `${products.length} produk berhasil dimuat.`);
    }
  } catch (error) {
    //Error state: tampil di halaman, bukan hanya di Console
    produkGrid.replaceChildren();
    produkRingkasan.textContent = "Produk tidak dapat ditampilkan.";
    produkPenghitung.textContent = "";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

//Event listener filter: tombol aktif berpindah, lalu data difilter ulang
function setTombolAktif(daftarTombol, tombolAktif) {
  daftarTombol.forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-pressed", "false");
  });
  tombolAktif.classList.add("is-active");
  tombolAktif.setAttribute("aria-pressed", "true");
}

tombolFilter.forEach((button) => {
  button.addEventListener("click", (event) => {
    setTombolAktif(tombolFilter, event.currentTarget);
    activeCategory = event.currentTarget.dataset.filter ?? "Semua";
    applyFilter();
  });
});

tombolStok.forEach((button) => {
  button.addEventListener("click", (event) => {
    setTombolAktif(tombolStok, event.currentTarget);
    activeStock = event.currentTarget.dataset.stok ?? "Semua";
    applyFilter();
  });
});

//Menu hamburger. app.js tidak lagi dimuat di halaman ini, jadi fungsinya dipasang di sini
function aktifkanMenu() {
  const tombol = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#menu");
  if (!tombol || !menu) return;

  const label = tombol.querySelector(".sr-only");
  tombol.addEventListener("click", () => {
    const terbuka = menu.classList.toggle("is-open");
    tombol.setAttribute("aria-expanded", String(terbuka));
    if (label) label.textContent = terbuka ? "Tutup menu" : "Buka menu";
  });
}

aktifkanMenu();
loadProducts();