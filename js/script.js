//tombol promo beranda
const promoButton = document.querySelector("#promoButton");

if (promoButton) {
  promoButton.addEventListener("click", function () {
    promoButton.textContent = "Promo: Beli 2 Gratis 1!";
    console.log("Promo Kopi Nusa berhasil ditampilkan!");
  });
}

//menu hamburger
function aktifkanMenu() {
  const tombol = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#menu");

  if (!tombol || !menu) {
    return;
  }

  const label = tombol.querySelector(".sr-only");

  tombol.addEventListener("click", function () {
    const terbuka = menu.classList.toggle("is-open");
    tombol.setAttribute("aria-expanded", String(terbuka));
    if (label) {
      label.textContent = terbuka ? "Tutup menu" : "Buka menu";
    }
  });
}

document.addEventListener("DOMContentLoaded", aktifkanMenu);