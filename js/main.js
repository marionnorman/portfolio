// ============================================================
//  Interacciones de la web. Normalmente no necesitas editar esto:
//  los proyectos se cambian en js/projects.js
// ============================================================

const projects = window.PROJECTS || [];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const categoryOf = (p) => p.tags.join(" / ");
const pad2 = (n) => String(n).padStart(2, "0");

// ------------------------------------------------------------
//  Pantalla de carga: cuenta hasta 100% mientras cargan las portadas
// ------------------------------------------------------------
const loaderNum = document.getElementById("loader-num");
let loaded = 0, shown = 0;
projects.forEach((p) => {
  const img = new Image();
  img.onload = img.onerror = () => loaded++;
  img.src = p.cover;
});
const startedAt = performance.now();
(function countUp() {
  const real = projects.length ? loaded / projects.length : 1;
  const timeCap = Math.min(1, (performance.now() - startedAt) / 900); // al menos ~1 segundo
  const timeout = performance.now() - startedAt > 5000;               // nunca más de 5 s
  const goal = timeout ? 1 : Math.min(real, timeCap);
  shown += (goal - shown) * 0.12 + 0.002;
  shown = Math.min(shown, goal);
  loaderNum.textContent = `${Math.round(shown * 100)}%`;
  if (shown >= 0.999) setTimeout(() => document.body.classList.remove("is-loading"), 250);
  else requestAnimationFrame(countUp);
})();

// ------------------------------------------------------------
//  Etiqueta que sigue al mouse
// ------------------------------------------------------------
const label = document.querySelector(".cursor-label");
let mouseX = 0, mouseY = 0;
window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  label.style.transform = `translate(${mouseX + 14}px, ${mouseY + 14}px)`;
});
const showLabel = (text) => { label.textContent = text; label.classList.add("on"); };
const hideLabel = () => label.classList.remove("on");

// ------------------------------------------------------------
//  OVERVIEW: pila 3D de tarjetas que se recorre con el scroll
// ------------------------------------------------------------
const stage = document.getElementById("stage");
// Repetimos los proyectos para que la pila se vea llena y sea infinita
const copies = Math.max(2, Math.ceil(12 / Math.max(projects.length, 1)));
const deck = Array.from({ length: projects.length * copies }, (_, i) => i % projects.length);
const M = deck.length;

const cards = deck.map((pi) => {
  const p = projects[pi];
  const el = document.createElement("a");
  el.className = "card";
  el.href = `#/p/${p.id}`;
  el.setAttribute("aria-label", p.title);
  el.innerHTML = `<div class="card-inner"><img src="${p.cover}" alt="" draggable="false" /></div>`;
  el.addEventListener("mouseenter", () => { stage.classList.add("hovering"); showLabel(`${p.title} — ${p.year}`); });
  el.addEventListener("mouseleave", () => { stage.classList.remove("hovering"); hideLabel(); });
  stage.appendChild(el);
  return el;
});

let pos = 0, target = 0;
const isMobile = () => window.innerWidth <= 760;

function layout() {
  const vw = window.innerWidth / 100, vh = window.innerHeight / 100;
  const stepX = isMobile() ? 5 * vw : 6.2 * vw;
  const stepY = isMobile() ? 6 * vh : 6.5 * vh;
  const stepZ = isMobile() ? 70 : 110;
  cards.forEach((el, k) => {
    // d = distancia de esta tarjeta al frente de la pila (0 = adelante)
    const d = (((k - pos) % M) + M) % M - 1;
    const x = d * stepX - 2.6 * stepX;
    const y = -d * stepY + 2.4 * stepY;
    const z = -d * stepZ;
    let opacity = 1;
    if (d < 0) opacity = 1 + d;              // la de adelante se va
    if (d > M - 3) opacity = Math.max(0, M - 2 - d); // la del fondo aparece
    el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(38deg)`;
    el.style.opacity = opacity;
    el.style.zIndex = String(1000 - Math.round(d * 10));
    el.style.setProperty("--veil", Math.min(0.55, Math.max(0, d) * 0.055).toFixed(3));
    el.style.pointerEvents = opacity < 0.5 ? "none" : "";
  });
}

function animate() {
  pos += (target - pos) * (reducedMotion ? 1 : 0.08);
  layout();
  requestAnimationFrame(animate);
}
animate();

window.addEventListener("wheel", (e) => {
  if (current !== "/") return;
  target += (e.deltaY + e.deltaX) * 0.0025;
}, { passive: true });

let touchY = null;
window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
window.addEventListener("touchmove", (e) => {
  if (current !== "/" || touchY === null) return;
  const y = e.touches[0].clientY;
  target += (touchY - y) * 0.01;
  touchY = y;
}, { passive: true });
window.addEventListener("keydown", (e) => {
  if (current !== "/") return;
  if (e.key === "ArrowDown" || e.key === "ArrowRight") target += 1;
  if (e.key === "ArrowUp" || e.key === "ArrowLeft") target -= 1;
});

// ------------------------------------------------------------
//  INDEX: lista con vista previa
// ------------------------------------------------------------
const rows = document.getElementById("index-rows");
const indexPreview = document.querySelector(".index-preview");
const indexImg = indexPreview.querySelector("img");
[...projects]
  .sort((a, b) => b.year.localeCompare(a.year))
  .forEach((p) => {
    const a = document.createElement("a");
    a.className = "index-row";
    a.href = `#/p/${p.id}`;
    a.innerHTML = `<span>${p.year}</span><span>${p.title}</span><span>${categoryOf(p)}</span>`;
    a.addEventListener("mouseenter", () => { indexImg.src = p.cover; indexPreview.classList.add("on"); });
    a.addEventListener("mouseleave", () => indexPreview.classList.remove("on"));
    rows.appendChild(a);
  });

// ------------------------------------------------------------
//  PROYECTO
// ------------------------------------------------------------
function renderProject(id) {
  const i = projects.findIndex((p) => p.id === id);
  if (i < 0) return false;
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  document.getElementById("project-title").textContent = p.title;
  document.getElementById("project-summary").textContent = p.summary;
  document.getElementById("project-year").textContent = p.year;
  document.getElementById("project-cat").textContent = categoryOf(p);
  document.getElementById("project-behance").href = p.behance;
  // Una sola imagen (o la primera de un número impar) ocupa todo el ancho
  document.getElementById("project-images").innerHTML = p.images
    .map((src, k) => {
      const full = p.images.length === 1 || (p.images.length % 2 === 1 && k === 0);
      return `<img src="${src}" alt="${p.title}" loading="lazy" class="${full ? "full" : ""}" />`;
    })
    .join("");
  document.getElementById("next-title").textContent = next.title;
  document.getElementById("next-project").href = `#/p/${next.id}`;
  document.title = `${p.title} · Camila Álvarez Vásquez`;
  return true;
}

// ------------------------------------------------------------
//  Contacto
// ------------------------------------------------------------
const contactBtn = document.getElementById("contact-btn");
const contactPanel = document.getElementById("contact-panel");
const toggleContact = (open) => {
  contactPanel.hidden = !open;
  contactBtn.setAttribute("aria-expanded", String(open));
};
contactBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleContact(contactPanel.hidden); });
document.addEventListener("click", (e) => { if (!contactPanel.contains(e.target)) toggleContact(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleContact(false); });

// ------------------------------------------------------------
//  Navegación entre vistas (#/, #/index, #/p/nombre, #/sobre-mi)
// ------------------------------------------------------------
let current = "/";
function route() {
  let path = location.hash.replace(/^#/, "") || "/";
  let view = path;
  if (path.startsWith("/p/")) {
    view = renderProject(path.slice(3)) ? "/p" : "/";
  } else {
    document.title = "Camila Álvarez Vásquez · Product Designer";
  }
  if (!document.querySelector(`[data-view="${view}"]`)) view = "/";
  current = view;
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
  document.querySelectorAll("[data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === view));
  document.querySelector(".switch").style.display = view === "/" || view === "/index" ? "" : "none";
  hideLabel();
  indexPreview.classList.remove("on");
  toggleContact(false);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
