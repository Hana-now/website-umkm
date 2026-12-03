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
  // wrapper kolom Bootstrap
  const column = document.createElement("article");
  column.className = "col-md-6 col-lg-4";

  const card = document.createElement("div");
  card.className = "card product-card h-100 shadow-sm";

  const photo = document.createElement("img");
  photo.className = "card-img-top";
  photo.src = product.image;
  photo.alt = product.imageAlt;
  photo.width = 600;
  photo.height = 480;
  photo.loading = "lazy";
  photo.decoding = "async";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column gap-2";

  const title = document.createElement("h3");
  title.className = "h5 card-title mb-0";
  title.textContent = product.name;

  const category = document.createElement("p");
  category.classList.add("category-note", "mb-0");
  category.textContent = product.category;

  const description = document.createElement("p");
  description.className = "card-text mb-0";
  description.textContent = product.description;

  const price = document.createElement("p");
  price.classList.add("price", "mb-0");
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

  body.append(title, category, description, price, stock);
  card.append(photo, body);
  column.append(card);
  return column;
}

//Empty state: dipakai saat tidak ada produk yang cocok dengan filter
function createEmptyState() {
  const empty = document.createElement("p");
  empty.classList.add("empty-state", "col-12");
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

loadProducts();