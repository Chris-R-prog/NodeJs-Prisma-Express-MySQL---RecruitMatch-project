document.querySelectorAll(".header__nav-link").forEach((link) => {
  if (link.href === window.location.href) {
    link.classList.add("is-active");
  }
});

/**
 * MENU BURGER
 */

const btn = document.getElementById("menu-btn");
const header = document.getElementById("header");
const nav = document.getElementById("site-nav"); // utile pour cibler les liens
const DESKTOP_MIN = 1024;

// Overlay
const overlay = document.createElement("div");
overlay.classList.add("header__overlay");
header.appendChild(overlay);

function openMenu() {
  header.classList.add("is-open");
  btn.setAttribute("aria-expanded", "true");
}

function closeMenu() {
  header.classList.remove("is-open");
  btn.setAttribute("aria-expanded", "false");
}

function syncViewport() {
  // En desktop, on force l'état "fermé" côté classes (la nav reste visible via CSS)
  if (window.innerWidth >= DESKTOP_MIN) closeMenu();
}

btn.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = header.classList.toggle("is-open");
  btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

// Clic sur l’overlay = fermer
overlay.addEventListener("click", closeMenu);

// Fermer quand on clique un lien du menu (mobile)
document.querySelectorAll("#site-nav a, .header__nav-link").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

// Sync & état initial
window.addEventListener("resize", syncViewport);
closeMenu(); // fermé par défaut
syncViewport(); // et on synchronise la vue
