// "Cómo funciona" con el truco de Apple: mientras la persona baja, el teléfono gira y la conversación avanza.
// En vez de cientos de fotos, el teléfono está hecho con HTML y CSS en 3D: pesa poco y el texto se ve nítido.
// Sin este archivo, o con "reducir movimiento" en el aparato, la sección se ve quieta y completa.
(() => {
  const scene = document.querySelector("[data-scrolly]");
  if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const phone = scene.querySelector(".phone3d");
  const steps = [...scene.querySelectorAll("[data-step]")];
  const items = [...scene.querySelectorAll("[data-show-at]")];
  scene.classList.add("is-animated");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  let pending = false;

  function update() {
    pending = false;
    // El escenario queda quieto debajo del menú fijo (site.js guarda su alto en --header-h)
    const headerHeight = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const box = scene.getBoundingClientRect();
    const distance = box.height - (window.innerHeight - headerHeight);
    const progress = distance > 0 ? clamp((headerHeight - box.top) / distance, 0, 1) : 0;

    // 1) Entra de espaldas (se ve el logo) y gira hasta quedar de frente
    // 2) De frente, con un vaivén suave, mientras avanza la conversación
    // 3) Al final se ladea para que se vea su canto
    let turn;
    let tilt;
    let size;
    if (progress < 0.18) {
      const t = ease(progress / 0.18);
      turn = -180 + 180 * t;
      tilt = 14 - 8 * t;
      size = 0.86 + 0.14 * t;
    } else if (progress < 0.86) {
      const t = (progress - 0.18) / 0.68;
      turn = Math.sin(t * Math.PI * 2) * 9;
      tilt = 6;
      size = 1;
    } else {
      const t = ease((progress - 0.86) / 0.14);
      turn = -24 * t;
      tilt = 6 + 4 * t;
      size = 1;
    }
    phone.style.transform = `rotateX(${tilt}deg) rotateY(${turn}deg) scale(${size})`;

    for (const item of items) item.classList.toggle("is-shown", progress >= Number(item.dataset.showAt));
    let active = 0;
    steps.forEach((step, index) => {
      if (progress >= Number(step.dataset.step)) active = index;
    });
    steps.forEach((step, index) => {
      step.classList.toggle("is-active", index === active);
    });
  }

  const schedule = () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
})();
