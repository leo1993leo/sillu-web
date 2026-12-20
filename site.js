// Menú fijo arriba y secciones que aparecen al bajar (página pública de Sillú).
// Sin este archivo, o con "reducir movimiento" en el aparato, todo se ve quieto y completo.
(() => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  if (!header) return;

  // El alto del menú lo usan los enlaces (#precio, #bonos…) y la escena del teléfono, para no quedar debajo
  const measure = () => root.style.setProperty("--header-h", `${header.offsetHeight}px`);
  measure();
  window.addEventListener("resize", measure);

  // Al bajar, el menú se encoge un poco y toma sombra
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  header.addEventListener("transitionend", measure);

  if (!("IntersectionObserver" in window)) return;

  // En el menú se marca la sección que se está viendo
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  const current = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links) link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  for (const section of sections) current.observe(section);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Cada bloque aparece suave al entrar en pantalla; en las grillas, las tarjetas salen una tras otra
  const grids = ".pains, .bento, .commands, .wa-chats, .offer, .prices, .bonuses, .compare-prices, .faq";
  const blocks = document.querySelectorAll("main section:not(.scrolly) .wrap > *, .site-footer .wrap");
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        reveal.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
  );
  for (const block of blocks) {
    if (block.matches(grids)) {
      block.classList.add("reveal-stagger");
      [...block.children].forEach((child, index) => {
        child.style.setProperty("--i", String(Math.min(index, 8)));
      });
    } else {
      block.classList.add("reveal");
    }
    reveal.observe(block);
  }
})();
