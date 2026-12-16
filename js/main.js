// ============================================================
//  Interacciones de la web. Normalmente no necesitas editar esto:
//  los proyectos se cambian en js/projects.js
// ============================================================

const projects = window.PROJECTS || [];
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Lista de trabajos ----------
const list = document.getElementById("work-list");
document.querySelector(".count").textContent = `(${String(projects.length).padStart(2, "0")})`;

projects.forEach((p, i) => {
  const li = document.createElement("li");
  li.className = "work-item reveal";
  li.innerHTML = `
    <button type="button" data-index="${i}" style="--c:${p.color}">
      <span class="work-thumb"><img src="${p.cover}" alt="${p.title}" loading="lazy" /></span>
      <span class="work-num">${String(i + 1).padStart(2, "0")}</span>
      <span class="work-title">${p.title}</span>
      <span class="work-tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</span>
      <span class="work-year">${p.year}</span>
    </button>`;
  list.appendChild(li);
});

// ---------- Cursor, fondo y vista previa que siguen al mouse ----------
const cursor = document.querySelector(".cursor");
const blob = document.querySelector(".blob");
const preview = document.querySelector(".work-preview");
const previewImg = preview.querySelector("img");

let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let bx = mx, by = my, px = mx, py = my;

window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });

function loop() {
  bx += (mx - bx) * 0.06; by += (my - by) * 0.06;
  px += (mx - px) * 0.15; py += (my - py) * 0.15;
  cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  blob.style.transform = `translate(${bx}px, ${by}px) translate(-50%, -50%)`;
  preview.style.left = `${px}px`;
  preview.style.top = `${py}px`;
  requestAnimationFrame(loop);
}
if (finePointer && !reducedMotion) loop();
else blob.style.transform = "translate(70vw, 20vh) translate(-50%, -50%)";

document.addEventListener("mouseover", (e) => {
  const item = e.target.closest(".work-item button");
  const link = e.target.closest("a, button");
  cursor.classList.toggle("is-view", !!item);
  cursor.classList.toggle("is-link", !!link && !item);
  if (item) {
    const p = projects[item.dataset.index];
    previewImg.src = p.cover;
    preview.classList.add("on");
    blob.style.background = `radial-gradient(circle at 30% 30%, ${p.color}, transparent 60%)`;
  } else {
    preview.classList.remove("on");
    blob.style.background = "";
  }
});

// ---------- Palabra que cambia en la portada ----------
const words = ["simples.", "humanos.", "claros.", "vivos.", "tuyos."];
const rotator = document.querySelector(".rotator");
let w = 0;
if (!reducedMotion) {
  setInterval(() => {
    rotator.classList.add("out");
    setTimeout(() => {
      w = (w + 1) % words.length;
      rotator.textContent = words[w];
      rotator.classList.remove("out");
    }, 350);
  }, 2400);
}

// ---------- Aparecer al hacer scroll ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---------- Visor de proyecto ----------
const caseEl = document.getElementById("case");
const caseTitle = document.getElementById("case-title");
const caseMeta = caseEl.querySelector(".case-meta");
const caseSummary = caseEl.querySelector(".case-summary");
const caseLink = caseEl.querySelector(".case-link");
const caseImages = caseEl.querySelector(".case-images");
let current = 0;

function fillCase(i) {
  const p = projects[i];
  current = i;
  caseEl.style.setProperty("--c", p.color);
  caseMeta.textContent = `${String(i + 1).padStart(2, "0")} / ${p.year} · ${p.tags.join(" · ")}`;
  caseTitle.textContent = p.title;
  caseSummary.textContent = p.summary;
  caseLink.href = p.behance;
  caseImages.innerHTML = p.images.map((src) => `<img src="${src}" alt="${p.title}" loading="lazy" />`).join("");
  caseEl.scrollTop = 0;
  history.replaceState(null, "", `#${p.id}`);
}

function openCase(i, x, y) {
  fillCase(i);
  caseEl.style.setProperty("--cx", `${x ?? window.innerWidth / 2}px`);
  caseEl.style.setProperty("--cy", `${y ?? window.innerHeight / 2}px`);
  caseEl.hidden = false;
  document.body.classList.add("locked");
  requestAnimationFrame(() => requestAnimationFrame(() => caseEl.classList.add("open")));
  caseEl.querySelector(".case-close").focus({ preventScroll: true });
}

function closeCase() {
  caseEl.classList.remove("open");
  document.body.classList.remove("locked");
  history.replaceState(null, "", "#trabajo");
  setTimeout(() => { caseEl.hidden = true; }, reducedMotion ? 0 : 700);
}

list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-index]");
  if (btn) openCase(Number(btn.dataset.index), e.clientX, e.clientY);
});
caseEl.querySelector(".case-close").addEventListener("click", closeCase);
caseEl.querySelector(".case-prev").addEventListener("click", () => fillCase((current - 1 + projects.length) % projects.length));
caseEl.querySelector(".case-next").addEventListener("click", () => fillCase((current + 1) % projects.length));
document.addEventListener("keydown", (e) => {
  if (caseEl.hidden) return;
  if (e.key === "Escape") closeCase();
  if (e.key === "ArrowRight") fillCase((current + 1) % projects.length);
  if (e.key === "ArrowLeft") fillCase((current - 1 + projects.length) % projects.length);
});

// Abrir un proyecto directo desde un link, por ejemplo tusitio.com/#carelinx
const fromHash = projects.findIndex((p) => `#${p.id}` === location.hash);
if (fromHash >= 0) openCase(fromHash);

// ---------- Pie de página: año y hora de Argentina ----------
document.getElementById("year").textContent = new Date().getFullYear();
const clock = document.getElementById("clock");
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString("es-AR", {
    hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires",
  });
};
tick();
setInterval(tick, 30000);
