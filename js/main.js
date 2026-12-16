// ============================================================
//  Interacciones de la web. Normalmente no necesitas editar esto:
//  los proyectos se cambian en js/projects.js
// ============================================================

const projects = window.PROJECTS || [];
const N = projects.length;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad2 = (n) => String(Math.floor(n)).padStart(2, "0");
const sceneOf = (i) => `ESC ${pad2(i + 1)}`;
const trackOf = (p) => (p.section === "Playground" ? "V2" : "V1");

// Convierte segundos en timecode de cine (24 fotogramas por segundo)
function timecode(seconds) {
  const s = Math.max(0, seconds);
  const f = Math.floor((s % 1) * 24);
  return `${pad2(s / 3600)}:${pad2((s / 60) % 60)}:${pad2(s % 60)}:${pad2(f)}`;
}

// ------------------------------------------------------------
//  Carga: timecode corriendo mientras se cargan las portadas
// ------------------------------------------------------------
const loaderTc = document.getElementById("loader-tc");
const loaderBar = document.getElementById("loader-bar");
let loaded = 0, shown = 0;
projects.forEach((p) => {
  const img = new Image();
  img.onload = img.onerror = () => loaded++;
  img.src = p.cover;
});
const t0 = performance.now();
(function countUp() {
  const elapsed = performance.now() - t0;
  const real = N ? loaded / N : 1;
  const goal = elapsed > 5000 ? 1 : Math.min(real, elapsed / 1100);
  shown = Math.min(goal, shown + (goal - shown) * 0.15 + 0.003);
  loaderTc.textContent = timecode(shown * 10);
  loaderBar.style.width = `${shown * 100}%`;
  if (shown >= 0.999) setTimeout(() => document.body.classList.remove("is-loading"), 200);
  else requestAnimationFrame(countUp);
})();

// ------------------------------------------------------------
//  Etiqueta junto al cursor
// ------------------------------------------------------------
const tag = document.querySelector(".cursor-tag");
const shotPreview = document.querySelector(".shot-preview");
window.addEventListener("mousemove", (e) => {
  tag.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`;
  shotPreview.style.left = `${e.clientX + 170}px`;
  shotPreview.style.top = `${e.clientY}px`;
});
const showTag = (t) => { tag.textContent = t; tag.classList.add("on"); };
const hideTag = () => tag.classList.remove("on");

// ------------------------------------------------------------
//  TRABAJO: línea de tiempo + monitor
// ------------------------------------------------------------
const viewport = document.getElementById("tl-viewport");
const track = document.getElementById("tl-track");
const ruler = document.getElementById("tl-ruler");
const playheadTc = document.getElementById("playhead-tc");
const monitor = document.getElementById("monitor");
const monImgs = [...document.querySelectorAll(".monitor-img")];

const clipW = () => (window.innerWidth <= 640 ? 170 : 240);
const GAP = 20;
const step = () => clipW() + GAP;

const clips = projects.map((p, k) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = `clip ${trackOf(p).toLowerCase()}`;
  el.innerHTML = `
    <span class="clip-thumbs">${`<img src="${p.cover}" alt="" draggable="false" />`.repeat(3)}</span>
    <span class="clip-name">${pad2(k + 1)} · ${p.title}</span>`;
  el.addEventListener("click", () => { if (!dragMoved) target = k; });
  track.appendChild(el);
  return el;
});

// Regla con marcas de tiempo
for (let x = 0; x <= 6000; x += 100) {
  const s = document.createElement("span");
  s.style.left = `${x}px`;
  s.textContent = `00:${pad2(x / 100 * 2)}`;
  ruler.appendChild(s);
}

let pos = 0, target = 0, active = -1, front = 0;

function placeClips() {
  clips.forEach((el, k) => {
    el.style.left = `${k * step()}px`;
    el.style.width = `${clipW()}px`;
  });
}
placeClips();
window.addEventListener("resize", placeClips);

function setActive(i) {
  if (i === active) return;
  const first = active === -1;
  active = i;
  const p = projects[i];
  clips.forEach((el, k) => el.classList.toggle("active", k === i));

  // Monitor: fundido entre dos imágenes
  const next = monImgs[1 - front], prev = monImgs[front];
  next.src = p.cover;
  next.classList.remove("hidden");
  prev.classList.add("hidden");
  front = 1 - front;
  if (first) prev.classList.add("hidden");
  monitor.href = `#/p/${p.id}`;
  document.getElementById("hud-scene").textContent = `${sceneOf(i)} · ${p.title}`;
  document.getElementById("hud-section").textContent = `${trackOf(p)} · ${p.section || "Producto"}`;

  // Ficha
  const set = (id, text) => {
    const el = document.getElementById(id);
    el.textContent = text;
    el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap");
  };
  set("slate-title", p.title);
  set("slate-summary", p.summary);
  set("slate-year", p.year);
  set("slate-tags", p.tags.join(" / "));
  document.getElementById("slate-open").href = `#/p/${p.id}`;
}

const clamp = (v) => Math.max(0, Math.min(N - 1, v));
let lastTick = performance.now(), clock = 0;

function frame(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  clock += dt;
  pos += (target - pos) * (reducedMotion ? 1 : 0.12);
  const offset = viewport.clientWidth / 2 - (pos * step() + clipW() / 2);
  track.style.transform = `translateX(${offset}px)`;
  ruler.style.transform = `translateX(${offset}px)`;
  playheadTc.textContent = `00:${pad2(Math.max(0, (pos * step() + clipW() / 2) / 50))}`;
  document.getElementById("hud-tc").textContent = timecode(clock + pos * 12);
  setActive(clamp(Math.round(pos)));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Scroll con la rueda: mueve la línea de tiempo y se acomoda en el clip más cercano
let snapTimer;
window.addEventListener("wheel", (e) => {
  if (current !== "/") return;
  const fits = document.documentElement.scrollHeight <= window.innerHeight + 4;
  if (!fits && !viewport.contains(e.target)) return;
  e.preventDefault();
  target = clamp(target + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.004);
  clearTimeout(snapTimer);
  snapTimer = setTimeout(() => (target = Math.round(target)), 140);
}, { passive: false });

// Arrastrar la línea de tiempo (mouse o dedo)
let dragX = null, dragMoved = false;
viewport.style.touchAction = "pan-y";
viewport.addEventListener("pointerdown", (e) => {
  dragX = e.clientX; dragMoved = false;
  viewport.classList.add("dragging");
});
window.addEventListener("pointermove", (e) => {
  if (dragX === null) return;
  const dx = e.clientX - dragX;
  if (Math.abs(dx) > 3) dragMoved = true;
  target = clamp(target - dx / step());
  dragX = e.clientX;
});
window.addEventListener("pointerup", () => {
  if (dragX === null) return;
  dragX = null;
  viewport.classList.remove("dragging");
  target = Math.round(target);
  setTimeout(() => (dragMoved = false), 0);
});

window.addEventListener("keydown", (e) => {
  if (current !== "/") return;
  if (e.key === "ArrowRight") target = clamp(Math.round(target) + 1);
  if (e.key === "ArrowLeft") target = clamp(Math.round(target) - 1);
  if (e.key === "Enter" && document.activeElement === document.body) location.hash = `#/p/${projects[active].id}`;
});

monitor.addEventListener("mouseenter", () => showTag("▶ Abrir"));
monitor.addEventListener("mouseleave", hideTag);

// ------------------------------------------------------------
//  LISTA DE TOMAS
// ------------------------------------------------------------
const rows = document.getElementById("shot-rows");
const previewImg = shotPreview.querySelector("img");
projects.forEach((p, i) => {
  const a = document.createElement("a");
  a.className = "shot";
  a.href = `#/p/${p.id}`;
  a.innerHTML = `
    <span class="mono">${pad2(i + 1)}</span>
    <span>${p.title}</span>
    <span class="mono">${p.tags.join(" / ")}</span>
    <span class="mono">${trackOf(p)} · ${p.section || "Producto"}</span>
    <span class="mono">${p.year}</span>`;
  a.addEventListener("mouseenter", () => { previewImg.src = p.cover; shotPreview.classList.add("on"); });
  a.addEventListener("mouseleave", () => shotPreview.classList.remove("on"));
  rows.appendChild(a);
});

// ------------------------------------------------------------
//  PROYECTO
// ------------------------------------------------------------
function renderProject(id) {
  const i = projects.findIndex((p) => p.id === id);
  if (i < 0) return false;
  const p = projects[i];
  const next = projects[(i + 1) % N];
  const $ = (x) => document.getElementById(x);
  $("project-kicker").textContent = `// ${sceneOf(i)} · ${trackOf(p)} ${p.section || "Producto"}`;
  $("project-title").textContent = p.title;
  $("cl-title").textContent = p.title;
  $("cl-scene").textContent = pad2(i + 1);
  $("cl-year").textContent = p.year;
  $("cl-role").textContent = p.role || p.tags[0];
  $("cl-tools").textContent = p.tools || "";
  $("cl-tools-wrap").hidden = !p.tools;
  $("project-summary").textContent = p.summary;
  $("project-behance").href = p.behance;
  const imgs = $("project-images");
  imgs.className = `project-images${p.images.length > 2 ? " two" : ""}`;
  imgs.innerHTML = p.images
    .map((src, k) => `<img src="${src}" alt="${p.title}" loading="lazy" class="${p.images.length % 2 === 1 && k === 0 ? "full" : ""}" />`)
    .join("");
  $("next-title").textContent = `${next.title} →`;
  $("next-project").href = `#/p/${next.id}`;
  document.title = `${p.title} · Camila Álvarez Vásquez`;
  target = pos = i; // al volver, la línea de tiempo queda en este proyecto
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
//  Navegación entre vistas, con "corte" de cine
// ------------------------------------------------------------
const cut = document.querySelector(".cut");
let current = null;
function route() {
  const path = location.hash.replace(/^#/, "") || "/";
  let view = path;
  if (path.startsWith("/p/")) view = renderProject(path.slice(3)) ? "/p" : "/";
  if (view !== "/p") document.title = "Camila Álvarez Vásquez · Product Designer";
  if (!document.querySelector(`[data-view="${view}"]`)) view = "/";

  if (current !== null && !reducedMotion) {
    cut.classList.remove("on"); void cut.offsetWidth; cut.classList.add("on");
  }
  current = view;
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
  document.body.classList.toggle("dark", view === "/sobre-mi");
  document.querySelectorAll(".pills [data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === view));
  hideTag();
  shotPreview.classList.remove("on");
  toggleContact(false);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
