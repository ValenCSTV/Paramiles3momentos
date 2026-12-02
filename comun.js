/* ====== CONFIGURA AQUÍ ====== */
const CFG = {
  nombre: "Leslie",       // o "Danais"
  firma: "Valentín",
  bloquear: true,         // true = cada apartado se abre en su fecha (false = todo abierto)
  fechas: { cumple: "2026-12-05", navidad: "2026-12-24", anonuevo: "2026-12-31", final: "2026-12-31" }
};
/* Para probar antes de las fechas, abre la página con ?prueba al final del link (ej: .../index.html?prueba) */
/* ============================ */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const prueba = /prueba/.test(location.search + location.hash);
$$(".nm").forEach(e => e.textContent = CFG.nombre);
$$(".fm").forEach(e => e.textContent = CFG.firma);
const TEMA = { hub: 0, cumple: 0, navidad: 1, anonuevo: 2 };
const SONG = { hub: "musica/musica0.mp3", cumple: "musica/musica1.mp3", navidad: "musica/musica2.mp3", anonuevo: "musica/musica3.mp3" };
const SIM = [["♥", "♡", "✦"], ["❄", "❅", "✦"], ["✦", "✧", "★"]];
let T = 0, cur = "hub", on = false, mute = false;
const abierto = k => !CFG.bloquear || prueba || !CFG.fechas[k] || new Date() >= new Date(CFG.fechas[k] + "T00:00:00");
function spawn() {
  const p = document.createElement("span"); p.className = "p";
  p.textContent = SIM[T][Math.floor(Math.random() * 3)];
  p.style.left = Math.random() * 100 + "vw"; p.style.fontSize = 12 + Math.random() * 20 + "px";
  p.style.animationDuration = 6 + Math.random() * 6 + "s";
  setTimeout(() => p.remove(), 13000); $("#fx").appendChild(p);
}
setInterval(spawn, 600);
const rafaga = () => { for (let i = 0; i < 30; i++) setTimeout(spawn, i * 40); };
/* aparecer al bajar */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }), { threshold: .12 });
$$(".rv").forEach((e, i) => { e.classList.add(i % 2 ? "r" : "l"); io.observe(e); });
addEventListener("scroll", () => $("#bar").style.width = (scrollY / Math.max(1, document.body.scrollHeight - innerHeight) * 100) + "%");
/* avisos de prueba (solo se ven con ?prueba) */
function aviso(t) {
  if (!prueba) return;
  let d = $("#aviso"); if (!d) { d = document.createElement("div"); d.id = "aviso"; d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:50;background:#fff;color:#a00;padding:12px 16px;border-radius:12px;font:600 14px Nunito,sans-serif"; document.body.appendChild(d); }
  d.textContent = t; clearTimeout(d._t); d._t = setTimeout(() => d.remove(), 9000);
}
/* música: una por apartado, se cambia sola */
const A = {};
function musica() {
  Object.keys(A).forEach(k => fade(A[k], 0));
  if (!on) return;
  if (!A[cur]) { const f = SONG[cur]; A[cur] = new Audio(f); A[cur].loop = true; A[cur].volume = 0; A[cur].onerror = () => aviso("No encuentro el archivo " + f + ". Revisa que la carpeta y el nombre sean exactos."); }
  A[cur].play().catch(e => aviso("No pude reproducir " + SONG[cur] + " (" + e.name + ")")); fade(A[cur], mute ? 0 : .8);
}
function fade(a, to) {
  clearInterval(a._f);
  a._f = setInterval(() => { a.volume = Math.max(0, Math.min(1, a.volume + (to > a.volume ? .05 : -.05)));
    if (Math.abs(a.volume - to) < .05) { a.volume = to; clearInterval(a._f); if (!to) a.pause(); } }, 80);
}
$("#abrir").onclick = () => { on = true; $("#inicio").classList.add("off"); rafaga(); musica(); };
/* navegación entre apartados (sin recargar, así la música no se corta) */
const ps = {}; /* recuerda en qué parte estabas de cada apartado */
function ir(k, push = true) {
  if (!SONG[k] || !abierto(k)) k = "hub";
  ps[cur] = scrollY;
  cur = k; T = TEMA[k]; document.body.dataset.t = T;
  $$(".vista").forEach(v => v.classList.toggle("on", v.id === "v-" + k));
  scrollTo(0, ps[k] || 0); rafaga(); musica();
  if (push) history.pushState(null, "", k === "hub" ? location.pathname + location.search : "#" + k);
}
document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) { e.preventDefault(); ir(a.dataset.go); } });
addEventListener("popstate", () => ir(location.hash.slice(1) || "hub", false));
/* relojes de apertura */
function tick() {
  $$("[data-cd]").forEach(el => {
    const k = el.dataset.cd, b = $('[data-go="' + k + '"]');
    if (abierto(k)) { el.textContent = "¡Ya está abierto! ♥"; if (b) { b.classList.remove("off"); b.textContent = "Abrir"; } else $("#final").classList.add("on"); return; }
    const s = Math.floor((new Date(CFG.fechas[k] + "T00:00:00") - new Date()) / 1000), p = n => String(n).padStart(2, "0");
    el.textContent = "🔒 Se abre en " + Math.floor(s / 86400) + " d · " + p(Math.floor(s % 86400 / 3600)) + " h · " + p(Math.floor(s % 3600 / 60)) + " min · " + p(s % 60) + " s";
    if (b) { b.classList.add("off"); b.textContent = "Bloqueado"; }
  });
}
setInterval(tick, 1000); tick();
/* uvas, sello, velas, fuegos */
$$(".uva").forEach(u => u.onclick = () => { $$(".uva").forEach(x => x.classList.remove("on")); u.classList.add("on"); $("#deseo").textContent = u.dataset.d; rafaga(); });
$("#soplar").onclick = () => { $("#llamas").style.display = "none"; rafaga(); $("#soplar").disabled = true; };
const cv = $("#fw"), cx = cv.getContext("2d"); let ch = [];
const aj = () => { cv.width = innerWidth; cv.height = innerHeight; }; addEventListener("resize", aj); aj();
const est = (x, y) => { const c = ["#f6c453", "#b388ff", "#ff6b81", "#fff"][Math.floor(Math.random() * 4)];
  for (let i = 0; i < 50; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 3.5; ch.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c }); } };
(function lp() { cx.clearRect(0, 0, cv.width, cv.height); ch = ch.filter(p => p.l > 0);
  ch.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .04; p.l -= .012; cx.globalAlpha = p.l; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 2, 0, 6.283); cx.fill(); });
  requestAnimationFrame(lp); })();
$("#fuegos").onclick = () => { for (let i = 0; i < 8; i++) setTimeout(() => est(innerWidth * (.15 + Math.random() * .7), innerHeight * (.12 + Math.random() * .45)), i * 350); };
/* tarjetas que se voltean */
$$(".fc").forEach(c => { const t = () => { c.classList.toggle("vol"); rafaga(); }; c.onclick = t; c.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } }; });
/* ver foto en grande (toca la foto; toca en cualquier lado para cerrar) */
const lb = document.createElement("div"); lb.id = "lb";
lb.innerHTML = '<button class="lbn p" aria-label="Anterior">‹</button><img alt=""><button class="lbn n" aria-label="Siguiente">›</button>';
document.body.appendChild(lb);
let lista = [], pos = 0;
const ver = () => { lb.querySelector("img").src = lista[pos].src; };
const paso = d => { pos = (pos + d + lista.length) % lista.length; ver(); };
document.addEventListener("click", e => {
  const t = e.target.closest(".im.ok,.t.ok");
  if (t) { const g = t.parentNode.dataset.g ? [...t.parentNode.querySelectorAll(".t.ok")] : [t]; lista = g.map(x => x.querySelector("img")); pos = g.indexOf(t); lb.classList.toggle("g", g.length > 1); ver(); lb.classList.add("on"); return; }
  if (!lb.classList.contains("on")) return;
  if (e.target.closest(".lbn.p")) paso(-1); else if (e.target.closest(".lbn.n")) paso(1); else lb.classList.remove("on");
});
addEventListener("keydown", e => { if (!lb.classList.contains("on")) return;
  if (e.key === "Escape") lb.classList.remove("on"); if (lista.length > 1 && e.key === "ArrowLeft") paso(-1); if (lista.length > 1 && e.key === "ArrowRight") paso(1); });

/* video del chat: siempre sin sonido, la música de la página sigue sonando */
$$("video").forEach(v => { v.muted = true; v.addEventListener("volumechange", () => { v.muted = true; }); v.onerror = () => aviso("No encuentro " + v.getAttribute("src") + ". Revisa la carpeta videos."); v.onplay = () => { v.muted = true; }; });
