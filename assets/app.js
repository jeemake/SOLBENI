/* Cité Sol Béni - présentation interactive V2 */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG = "assets/img/", VID = "assets/video/", TY = "assets/img/typo/";

// Le logo fixe est visible dès le premier rendu. Sur les appareils Apple
// mobiles (y compris les WebViews), ne pas démarrer le WebM du hero.
const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
const useStillLogo = isSafari || isAppleMobile || reduced;
if (useStillLogo) document.documentElement.classList.add("no-alpha");

const heroLogoVideo = $(".hero__logo [data-logo]");
if (heroLogoVideo && !useStillLogo) {
  const wrapper = heroLogoVideo.parentElement;
  heroLogoVideo.addEventListener("loadeddata", () => {
    try {
      const probe = document.createElement("canvas");
      probe.width = probe.height = 1;
      const ctx = probe.getContext("2d");
      const { videoWidth: w, videoHeight: h } = heroLogoVideo;
      if (!ctx || !w || !h) return;
      // Vérifier les pixels effectivement décodés, pas le support du codec seul.
      const transparent = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]
        .every(([x, y]) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.drawImage(heroLogoVideo, x, y, 1, 1, 0, 0, 1, 1);
          return ctx.getImageData(0, 0, 1, 1).data[3] === 0;
        });
      if (transparent) wrapper.classList.add("has-alpha");
    } catch {
      // Si le navigateur bloque la lecture des pixels, garder le PNG.
    }
    if (!wrapper.classList.contains("has-alpha")) heroLogoVideo.pause();
  }, { once: true });
  heroLogoVideo.addEventListener("error", () => wrapper.classList.remove("has-alpha"));
  heroLogoVideo.play().catch(() => wrapper.classList.remove("has-alpha"));
}

/* ================= DONNÉES ================= */
const PLANCHES = [
  { g: "Ensemble", f: "planche-07", t: "Plan de masse" },
  { g: "Ensemble", f: "planche-08", t: "Plan d'ensemble", s: "RDC" },
  { g: "Ensemble", f: "planche-09", t: "Plan d'ensemble", s: "R+1, 1:500" },
  { g: "Ensemble", f: "planche-10", t: "Plan d'ensemble", s: "R+2, 1:500" },
  { g: "Ensemble", f: "planche-11", t: "Plan d'ensemble", s: "R+3, 1:500" },
  { g: "Ensemble", f: "planche-12", t: "Coupes d'ensemble" },
  { g: "Zone A", f: "planche-14", t: "Zone A, coupe bioclimatique" },
  { g: "Zone A", f: "planche-15", t: "Zone A", s: "RDC, 1:500" },
  { g: "Zone A", f: "planche-16", t: "Zone A", s: "R+1, 1:500" },
  { g: "Zone A", f: "planche-17", t: "Zone A", s: "R+2, 1:500" },
  { g: "Zone A", f: "planche-18", t: "Zone A", s: "R+3, 1:500" },
  { g: "Zone A", f: "planche-19", t: "Zone A, façades", s: "Ouest et nord" },
  { g: "Zone B", f: "planche-31", t: "Zone B, coupe bioclimatique", s: "Villas en bande" },
  { g: "Zone B", f: "planche-32", t: "Zone B, coupe bioclimatique", s: "Villas jardin" },
  { g: "Zone B", f: "planche-33", t: "Zone B", s: "RDC, 1:500" },
  { g: "Zone B", f: "planche-34", t: "Zone B", s: "R+1, 1:500" },
  { g: "Zone B", f: "planche-35", t: "Zone B, façades", s: "1:500" },
];

// pièces : "Nom=m²|…" ; un logement = un plan recadré + son plan de situation
const R = (s) => s.split("|").map((x) => x.split("=").map((v) => v.trim()));
const TYPOS = [
  { id: "f2t1", z: "A", fam: "F2", t: "Type 1", n: "Appartement F2, type 1", sub: "1:100", img: "typo-24-p1", key: "typo-24-key",
    rooms: R("Salon=22,01|Terrasse=4,80|Chambre 1=13,57|Salle d'eau ch. 1=3,72"), tot: R("Surface habitable=39,30|Surface utile=44,10") },
  { id: "f2t2", z: "A", fam: "F2", t: "Type 2", n: "Appartement F2, type 2", sub: "1:100", img: "typo-24-p2", key: "typo-24-key",
    rooms: R("Cuisine=7,33|Salon=8,48|Terrasse=3,71|Toilettes=1,84|Chambre 1=10,61|Salle d'eau ch. 1=2,50"), tot: R("Surface habitable=30,76|Surface utile=34,47") },
  { id: "f3t1", z: "A", fam: "F3", t: "Type 1", n: "Appartement F3, type 1", sub: "1:100", img: "typo-25-p1", key: "typo-25-key",
    rooms: R("Salon=27,15|Terrasse=7,52|Cuisine=7,27|Toilettes=2,20|Chambre 1=15,82|Salle d'eau ch. 1=2,74|Chambre 2=15,76|Salle d'eau ch. 2=3,99"), tot: R("Surface habitable=74,93|Surface utile=82,45") },
  { id: "f3t2", z: "A", fam: "F3", t: "Type 2", n: "Appartement F3, type 2", sub: "1:100", img: "typo-25-p2", key: "typo-25-key",
    rooms: R("Entrée=7,42|Salon=29,34|Terrasse=9,23|Cuisine=9,08|Salle d'eau=1,62|Chambre 1=12,47|Salle d'eau ch. 1=3,73|Chambre 2=15,19|Débarras=3,59"), tot: R("Surface habitable=82,45|Surface utile=91,68") },
  { id: "f4", z: "A", fam: "F4", n: "Appartement F4", sub: "1:100", img: "typo-26-p1", key: "typo-26-key",
    rooms: R("Entrée=9,36|Salon=43,09|Terrasse=21,41|Terrasse=5,22|Cuisine=15,50|Toilettes visiteurs=2,56|Débarras 01=1,89|Dégagement nuit=9,67|Chambre 1=25,75|Salle d'eau ch. 1=3,92|Chambre 2=15,50|Salle d'eau ch. 2=4,01|Chambre 3=15,50|Salle d'eau ch. 3=4,28|Débarras 02=3,93"), tot: R("Surface habitable=154,96|Surface utile=181,59") },
  { id: "f5", z: "A", fam: "F5", n: "Appartement F5", sub: "1:100", img: "typo-27-p1", key: "typo-27-key",
    rooms: R("Entrée=8,45|Salon=43,27|Terrasse=21,23|Terrasse=5,18|Cuisine=15,50|Toilettes visiteurs=3,18|Dégagement nuit=15,14|Chambre 1=25,19|Salle d'eau ch. 1=3,81|Chambre 2=15,50|Salle d'eau ch. 2=4,14|Chambre 3=15,50|Salle d'eau ch. 3=4,14|Chambre 4=15,38|Débarras 01=3,96|Débarras 02=3,93"), tot: R("Surface habitable=177,09|Surface utile=203,50") },
  { id: "vf4p", z: "B", fam: "F4 pilotis", n: "Villa F4 sur pilotis", sub: "Type 01, 1:100", img: "typo-38-p1", key: "typo-38-key",
    rooms: R("Entrée=24,98|Salon=39,69|Toilette visiteur=2,40|Cuisine=18,28|Buanderie=8,40|Chambre de service=5,90|S.E. ch. de service=2,91|Terrasse=29,25|Dégagement nuit=4,45|Chambre 1=21,20|Salle d'eau ch. 1=4,17|Chambre 2=17,30|Salle d'eau ch. 2=4,35|Chambre 3=12,96|Salle d'eau ch. 3=4,12"), tot: R("Surface habitable=171,10|Surface utile=200,35|Espace vert=62,46") },
  { id: "vf5p", z: "B", fam: "F5 pilotis", n: "Villa F5 sur pilotis", sub: "Type 02, 1:100", img: "typo-41-p1", key: "typo-41-key",
    rooms: R("Entrée=21,00|Salon=39,68|Toilette visiteur=2,96|Cuisine=18,28|Buanderie=8,34|Chambre de service=5,90|S.E. ch. de service=2,91|Terrasse=29,25|Chambre 1=32,25|Salle d'eau ch. 1=3,80|Chambre 2=17,48|Salle d'eau ch. 2=4,18|Chambre 3=14,30|Salle d'eau ch. 3=4,41|Chambre 4=12,15|Salle d'eau ch. 4=3,80"), tot: R("Surface habitable=191,46|Surface utile=220,70|Espace vert=68,27") },
  { id: "vf4j1", z: "B", fam: "F4 jardin", t: "Type 1", n: "Villa F4 jardin, type 1", sub: "1:100", img: "typo-42-p1", key: "typo-42-key",
    rooms: R("Entrée=19,94|Salon=48,84|Toilette visiteur=1,95|Cuisine=19,87|Buanderie=9,80|Chambre de service=5,52|S.E. ch. de service=2,45|Terrasse=31,76|Lounge=12,66|Dégagement nuit=8,44|Chambre 1=16,02|Salle d'eau ch. 1=3,25|Chambre 2=10,64|Salle d'eau ch. 2=3,31|Chambre 3=10,91|Salle d'eau ch. 3=3,31"), tot: R("Surface habitable=176,93|Surface utile=208,69|Espace vert=73,18") },
  { id: "vf4j2", z: "B", fam: "F4 jardin", t: "Type 2", n: "Villa F4 jardin, type 2", sub: "1:100", img: "typo-43-p1", key: "typo-43-key",
    rooms: R("Entrée=15,71|Salon=40,17|Toilette visiteur=1,91|Cuisine=19,63|Buanderie=8,02|Chambre de service=5,64|S.E. ch. de service=2,54|Terrasse=38,78|Lounge=14,48|Dégagement nuit=8,09|Chambre 1=15,46|Salle d'eau ch. 1=3,59|Chambre 2=16,07|Salle d'eau ch. 2=3,59|Chambre 3=12,38|Salle d'eau ch. 3=3,82"), tot: R("Surface habitable=171,09|Surface utile=209,87|Espace vert=94,53") },
  { id: "vf5j", z: "B", fam: "F5 jardin", n: "Villa F5 jardin", sub: "1:100", img: "typo-44-p1", key: "typo-44-key",
    rooms: R("Entrée=15,37|Salon=40,18|Toilette visiteur=1,91|Cuisine=19,63|Buanderie=8,02|Chambre de service=5,64|S.E. ch. de service=2,54|Terrasse=41,22|Lounge=14,55|Dégagement nuit=8,04|Chambre 1=23,55|Salle d'eau ch. 1=5,29|Chambre 2=16,07|Salle d'eau ch. 2=3,59|Chambre 3=16,07|Salle d'eau ch. 3=3,59|Chambre 4=12,50|Salle d'eau ch. 4=4,11"), tot: R("Surface habitable=200,67|Surface utile=241,89|Espace vert=130,10") },
  { id: "vf6j", z: "B", fam: "F6 jardin", n: "Villa F6 jardin", sub: "Duplex, 1:100",
    levels: [
      { l: "RDC", img: "typo-46-p1", key: "typo-46-key", h: "Rez-de-chaussée", rooms: R("Entrée=21,16|Séjour=54,31|Toilette visiteur=1,84|Cuisine=19,15|Buanderie=8,40|Chambre de service=4,93|S.E. ch. de service=2,43|Terrasse 1=50,28|Lounge=13,96|Escalier=16,26|Dégagement nuit=5,58|Chambre 1=16,55|Salle d'eau ch. 1=3,41|Chambre 2=21,80|Salle d'eau ch. 2=3,41") },
      { l: "R+1", img: "typo-47-p1", key: "typo-47-key", h: "Étage", n0: 16, rooms: R("Salon familial=12,99|Terrasse 2=7,46|Dégagement nuit=11,10|Chambre 3=21,82|Salle d'eau ch. 3=3,41|Chambre 4=16,64|Salle d'eau ch. 4=3,41|Chambre 5=22,63|Dressing ch. 5=6,82|Salle d'eau ch. 5=6,82|Terrasse 3=15,08"), tot: R("Surface habitable=298,84|Surface utile=371,65|Espace vert=124,52") },
    ] },
];

const SHOTS = [
  ["v04-bien-etre", "Le centre de bien-être", "Au pied des immeubles, ouvert sur la rue."],
  ["v04b-bien-etre-2", "Le centre de bien-être, depuis la rue", "Le socle actif se prolonge le long de la rue plantée."],
  ["v04c-facade-est", "La façade est", "Les pignons portent les motifs de la cité, derrière une rangée de palmiers."],
  ["v03-entree", "L'entrée de la cité", "On entre par une allée plantée. La signalétique se lit dans le mur."],
  ["v06-cour-claustra", "La cour jardin", "Les claustras en terre cuite filtrent la lumière et la brise."],
  ["v05-vis-a-vis", "Les appartements en vis-à-vis", "Des circulations ouvertes, ventilées et plantées."],
  ["v08-sejour-appart", "Le séjour d'un appartement", "Traversant, ouvert sur la loggia et le jardin."],
  ["v07-entree-villas", "L'entrée des villas, le matin", "Les villas s'égrènent le long d'une allée plantée."],
  ["v09-villa-f5", "Villa F5, séjour sur patio", "Le séjour se prolonge sur le patio planté."],
  ["v10-villa-f6", "Villa F6, séjour", "Grand volume, ouvert sur la terrasse et la piscine."],
];
const STILLS = ["vue-01","vue-53","vue-23-0","vue-36","vue-37","vue-52","vue-54","vue-56","vue-28","vue-29","vue-39","vue-40","vue-45","vue-48","vue-60","vue-49","vue-50","vue-57","vue-58","vue-59"];

// Stratégie d'occupation : un clic = une étape. "to" = instant d'arrêt dans le diagramme (s).
const STEPS = [
  { to: 1.3, t: "Le site, 2,2 hectares en bord de lagune" },
  { to: 3.1, t: "Du satellite à l'axonométrie" },
  { to: 4.9, t: "Accès, stationnement et mobilité douce" },
  { to: 5.75, t: "Un socle actif : bien-être, commerces, 202 places" },
  { to: 6.15, t: "40 appartements en zone A" },
  { to: 7.5, t: "21 villas en zone B" },
  { to: 8.4, t: "Le club house" },
  { to: 10, t: "Le plan d'ensemble" },
  { src: "transition-drone-k.mp4", t: "Du diagramme au site" },
  { src: "drone-dolly-out-k.mp4", t: "Vue drone" },
];

/* ================= ENCRE : dessin éphémère (3 s) ================= */
const INK_HOLD = 2500, INK_FADE = 900;
const inkState = { on: true, color: "#b4532a" };
const inkLayers = [];
class Ink {
  constructor(host) {
    this.host = host; this.strokes = []; this.cur = null;
    const c = this.c = document.createElement("canvas");
    c.className = "ink-canvas"; c.setAttribute("aria-hidden", "true");
    host.appendChild(c); this.ctx = c.getContext("2d");
    new ResizeObserver(() => this.resize()).observe(host); this.resize();
    c.addEventListener("pointerdown", (e) => this.down(e));
    c.addEventListener("pointermove", (e) => this.move(e));
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => c.addEventListener(t, () => this.up()));
    this.sync(); inkLayers.push(this);
  }
  sync() { this.c.classList.toggle("is-off", !inkState.on); }
  resize() {
    const r = this.host.getBoundingClientRect(), d = devicePixelRatio || 1;
    this.w = r.width; this.h = r.height;
    this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d);
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  pt(e) { const r = this.c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
  down(e) {
    if (!inkState.on || e.button > 0) return;
    e.preventDefault(); this.c.setPointerCapture(e.pointerId);
    this.cur = { pts: [this.pt(e)], color: inkState.color, end: Infinity };
    this.strokes.push(this.cur); Ink.loop();
  }
  move(e) { if (this.cur) this.cur.pts.push(this.pt(e)); }
  up() { if (this.cur) { this.cur.end = performance.now(); this.cur = null; } }
  clear() { this.strokes = []; this.cur = null; this.draw(performance.now()); }
  draw(now) {
    const { ctx, w, h } = this; ctx.clearRect(0, 0, w, h);
    this.strokes = this.strokes.filter((s) => now - s.end < INK_HOLD + INK_FADE);
    for (const s of this.strokes) {
      const age = now - s.end;
      const a = age < INK_HOLD ? 1 : 1 - (age - INK_HOLD) / INK_FADE;
      ctx.globalAlpha = Math.max(0, a); ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(2.5, w / 380); ctx.lineCap = ctx.lineJoin = "round";
      const p = s.pts; ctx.beginPath(); ctx.moveTo(p[0][0] * w, p[0][1] * h);
      if (p.length === 1) ctx.lineTo(p[0][0] * w + .1, p[0][1] * h);
      for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
        ctx.quadraticCurveTo(p[i][0] * w, p[i][1] * h, mx * w, my * h);
      }
      if (p.length > 1) { const l = p[p.length - 1]; ctx.lineTo(l[0] * w, l[1] * h); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return this.strokes.length > 0;
  }
  static loop() {
    if (Ink.running) return; Ink.running = true;
    const tick = (now) => {
      let alive = false;
      for (const l of inkLayers) alive = l.draw(now) || alive;
      if (alive) requestAnimationFrame(tick); else Ink.running = false;
    };
    requestAnimationFrame(tick);
  }
}
function bindInkTools() {
  const tog = $(".ink-toggle");
  const setOn = (v) => { inkState.on = v; tog.classList.toggle("is-on", v); tog.setAttribute("aria-pressed", v); inkLayers.forEach((l) => l.sync()); };
  tog.addEventListener("click", () => setOn(!inkState.on));
  $$(".ink-color").forEach((b) => b.addEventListener("click", () => {
    $$(".ink-color").forEach((x) => x.classList.toggle("is-on", x === b)); inkState.color = b.dataset.color; setOn(true);
  }));
  $(".ink-clear").addEventListener("click", () => inkLayers.forEach((l) => l.clear()));
  addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "d" && !e.target.closest("input,textarea")) setOn(!inkState.on); });
}

/* ================= PLANCHES ================= */
function buildViewer() {
  const v = $("#viewer"), track = $(".viewer__track", v), thumbs = $(".viewer__thumbs", v), groups = $(".viewer__groups", v);
  const cap = $(".viewer__cap", v), count = $(".viewer__count", v);
  PLANCHES.forEach((p, i) => {
    const s = document.createElement("div"); s.className = "viewer__slide";
    s.innerHTML = `<img src="${IMG}${p.f}.jpg" alt="${p.t}${p.s ? ", " + p.s : ""}" ${i > 1 ? 'loading="lazy"' : ""} draggable="false">`;
    track.appendChild(s);
    const t = document.createElement("button"); t.setAttribute("aria-label", `${p.t} ${p.s || ""}`);
    t.innerHTML = `<img src="${IMG}${p.f}.jpg" alt="" loading="lazy">`; t.onclick = () => go(i);
    thumbs.appendChild(t);
  });
  [...new Set(PLANCHES.map((p) => p.g))].forEach((g) => {
    const b = document.createElement("button"); b.textContent = g; b.dataset.g = g; b.setAttribute("role", "tab");
    b.onclick = () => go(PLANCHES.findIndex((p) => p.g === g)); groups.appendChild(b);
  });
  const stage = $(".viewer__stage", v); const ink = new Ink(stage);
  let cur = 0;
  function go(i) {
    cur = (i + PLANCHES.length) % PLANCHES.length; const p = PLANCHES[cur];
    track.style.transform = `translateX(${-cur * 100}%)`;
    cap.innerHTML = `${p.t}${p.s ? `<small>${p.s}</small>` : ""}`;
    count.textContent = `${String(cur + 1).padStart(2, "0")} / ${PLANCHES.length}`;
    $$("button", thumbs).forEach((b, k) => b.classList.toggle("is-on", k === cur));
    $$("button", groups).forEach((b) => b.classList.toggle("is-on", b.dataset.g === p.g));
    const tb = $$("button", thumbs)[cur];
    thumbs.scrollTo({ left: tb.offsetLeft - thumbs.clientWidth / 2 + tb.offsetWidth / 2, behavior: reduced ? "auto" : "smooth" });
    ink.clear();
  }
  $(".viewer__nav--prev", v).onclick = () => go(cur - 1);
  $(".viewer__nav--next", v).onclick = () => go(cur + 1);
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: .4 }).observe(stage);
  addEventListener("keydown", (e) => {
    if (!visible && !document.fullscreenElement) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    if (e.key.toLowerCase() === "f") toggleFs();
  });
  let sx = null;
  stage.addEventListener("pointerdown", (e) => { if (!inkState.on) sx = e.clientX; });
  stage.addEventListener("pointerup", (e) => { if (sx !== null) { const dx = e.clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; } });
  const toggleFs = () => document.fullscreenElement ? document.exitFullscreen() : v.requestFullscreen?.();
  $(".viewer__fs", v).onclick = toggleFs;
  go(0);
}

/* ================= TYPOLOGIES ================= */
function buildTypos() {
  const root = $("#typo"), img = $("#typoImg"), key = $("#typoKey"), levels = $(".typo__levels", root);
  const title = $(".typo__title span", root), sub = $(".typo__sub", root), rooms = $(".typo__rooms", root);
  // menu : une famille = un groupe, ses types côte à côte
  const fams = new Map();
  TYPOS.forEach((t) => { const k = t.z + t.fam; if (!fams.has(k)) fams.set(k, []); fams.get(k).push(t); });
  fams.forEach((list) => {
    const f = document.createElement("div"); f.className = "fam";
    if (list.length > 1) f.innerHTML = `<b>${list[0].fam}</b>`;
    list.forEach((t) => {
      const b = document.createElement("button"); b.dataset.id = t.id;
      b.textContent = list.length > 1 ? t.t : t.fam; b.onclick = () => show(t.id);
      b.setAttribute("aria-label", t.n); f.appendChild(b);
    });
    $(`.typo__group[data-zone="${list[0].z}"]`, root).appendChild(f);
  });
  new Ink($(".typo__plan", root));
  let token = 0;
  function render(L) {
    let delay = 0.35; const step = reduced ? 0 : 0.04;
    let n = L.n0 || 1;
    const hd = L.h ? `<p class="rooms__h" style="transition-delay:${delay}s">${L.h}</p>` : "";
    const li = L.rooms.map(([name, m]) => { delay += step; return `<li style="transition-delay:${delay.toFixed(2)}s"><i>${String(n++).padStart(2, "0")}</i><span>${name}</span><em>${m} m²</em></li>`; }).join("");
    const tot = (L.tot || []).map(([name, m]) => { delay += step * 2; return `<li class="tot" style="transition-delay:${delay.toFixed(2)}s"><i></i><span>${name}</span><em>${m} m²</em></li>`; }).join("");
    rooms.innerHTML = `${hd}<ul class="rooms">${li}${tot}</ul>`;
  }
  // Le plan se cale en haut ; s'il touche encore le plan de situation (bas droite), on le réduit.
  const plan = $(".typo__plan", root), keyBox = $(".typo__key", root);
  function fit() {
    if (!img.naturalWidth) return;
    img.classList.remove("is-narrow");
    const W = plan.clientWidth, H = plan.clientHeight, s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s, x1 = (W + w) / 2;
    const kw = keyBox.offsetWidth, kh = keyBox.offsetHeight, gap = 16;
    if (x1 > W - kw - gap && h > H - kh - gap) {
      plan.style.setProperty("--keyw", kw + gap + "px");
      img.classList.add("is-narrow");
    }
  }
  img.addEventListener("load", fit); key.addEventListener("load", fit);
  new ResizeObserver(fit).observe(plan);
  function setImg(src, k) {
    img.classList.add("is-swap");
    const pre = new Image(); pre.src = src;
    pre.decode().catch(() => {}).then(() => { img.src = src; key.src = k; fit(); requestAnimationFrame(() => img.classList.remove("is-swap")); });
  }
  function show(id, lvl = 0) {
    const t = TYPOS.find((x) => x.id === id), my = ++token;
    $$(".typo__group button", root).forEach((b) => { const on = b.dataset.id === id; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
    root.classList.remove("is-shown");
    const L = t.levels ? t.levels[lvl] : t;
    levels.hidden = !t.levels;
    if (t.levels) {
      levels.innerHTML = t.levels.map((l, k) => `<button class="${k === lvl ? "is-on" : ""}" data-k="${k}">${l.l}</button>`).join("");
      $$("button", levels).forEach((b) => (b.onclick = () => show(id, +b.dataset.k)));
    }
    setImg(TY + L.img + ".jpg", TY + L.key + ".jpg");
    img.alt = `Plan ${t.n}${t.levels ? " " + L.l : ""}`;
    setTimeout(() => {
      if (my !== token) return;
      title.textContent = t.n; sub.textContent = t.sub + (t.levels ? `, ${L.l}` : "");
      render(L);
      void root.offsetWidth; root.classList.add("is-shown");
    }, reduced ? 0 : 240);
  }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { show(TYPOS[0].id); io.disconnect(); } }, { threshold: .2 });
  io.observe(root);
}

/* ================= VUES ================= */
function buildReel() {
  $("#reel").innerHTML = SHOTS.map(([f, t, d]) => `
    <figure class="shot">
      <figcaption><b>${t}</b><span>${d}</span></figcaption>
      <div class="loopfade" style="--poster:url(assets/video/${f}.jpg)"><video muted playsinline preload="none" poster="${VID}${f}.jpg" data-inview data-loopfade><source src="${VID}${f}.mp4" type="video/mp4"></video></div>
    </figure>`).join("");
  const strip = $("#strip");
  strip.innerHTML = STILLS.map((f) => `<button data-full="${IMG}${f}.jpg" aria-label="Agrandir la perspective"><img src="${IMG}${f}.jpg" alt="Perspective du projet" loading="lazy" draggable="false"></button>`).join("");
  let down = false, x0 = 0, s0 = 0, moved = false;
  strip.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = strip.scrollLeft; });
  addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; strip.classList.add("is-drag"); } strip.scrollLeft = s0 - dx; });
  addEventListener("pointerup", () => { down = false; strip.classList.remove("is-drag"); });
  strip.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
}
function bindLightbox() {
  // Image agrandie : on passe d'une image à l'autre du même groupe (flèches, clavier, glisser).
  const dlg = $("#lightbox"), im = $("img", dlg), count = $(".lightbox__count", dlg);
  const prev = $(".lightbox__nav--prev", dlg), next = $(".lightbox__nav--next", dlg);
  let list = [], cur = 0;
  const show = (i) => {
    cur = (i + list.length) % list.length; const b = list[cur];
    im.src = b.dataset.full; im.alt = b.querySelector("img")?.alt || "";
    const many = list.length > 1;
    prev.hidden = next.hidden = !many;
    count.textContent = many ? `${cur + 1} / ${list.length}` : "";
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-full]"); if (!b || dlg.contains(b)) return;
    const group = b.parentElement;
    list = $$(":scope > [data-full]", group); show(list.indexOf(b));
    dlg.showModal();
  });
  prev.addEventListener("click", (e) => { e.stopPropagation(); show(cur - 1); });
  next.addEventListener("click", (e) => { e.stopPropagation(); show(cur + 1); });
  im.addEventListener("click", (e) => { e.stopPropagation(); if (list.length > 1) show(cur + 1); });
  let swiped = false;
  dlg.addEventListener("click", () => { if (swiped) { swiped = false; return; } dlg.close(); });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
  });
  let sx = null;
  dlg.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  dlg.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50 && list.length > 1) { swiped = true; show(cur + (e.clientX < sx ? 1 : -1)); } sx = null; });
}

/* ================= BOUCLES EN FONDU =================
   La vidéo s'efface sur sa première image (posée en fond), puis revient en fondu. */
function loopFade(v) {
  v.loop = false;
  const FADE = 0.75;
  v.addEventListener("timeupdate", () => {
    if (v.duration && v.duration - v.currentTime < FADE) v.classList.add("is-fading");
  });
  v.addEventListener("ended", () => {
    if (v.dataset.visible === "0") return;
    v.currentTime = 0;
    v.play().catch(() => {});
  });
  v.addEventListener("playing", () => { if (v.currentTime < FADE) requestAnimationFrame(() => v.classList.remove("is-fading")); });
  v.addEventListener("seeked", () => { if (v.currentTime < FADE && !v.paused) v.classList.remove("is-fading"); });
}

/* ================= LOCALISATION : zoom au clic ================= */
function bindMap() {
  const map = $(".map"), hit = $(".map__hit", map), zoom = $(".map__zoom", map);
  const set = (on) => {
    map.classList.toggle("is-zoom", on); hit.setAttribute("aria-expanded", on); zoom.setAttribute("aria-hidden", !on);
  };
  hit.addEventListener("click", () => set(true));
  zoom.addEventListener("click", () => set(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
}

/* ================= STRATÉGIE : animation pilotée au clic ================= */
function bindStory() {
  const box = $("#story"), A = $("#storyA"), B = $("#storyB");
  const n = $(".story__n", box), t = $(".story__t", box), list = $(".story__steps", box);
  const prev = $(".story__prev", box), next = $(".story__next", box);
  let cur = -1, stopAt = null;
  list.innerHTML = STEPS.map((s, i) => `<li><button aria-label="Étape ${i + 1} : ${s.t}" data-i="${i}"></button></li>`).join("");
  const dots = $$("button", list);
  dots.forEach((d) => d.addEventListener("click", () => go(+d.dataset.i)));
  const caption = () => {
    if (cur < 0) { n.textContent = ""; t.textContent = "Cliquez sur l'image pour lancer l'animation."; }
    else { n.textContent = String(cur + 1).padStart(2, "0"); t.textContent = STEPS[cur].t; }
    dots.forEach((d, i) => { d.classList.toggle("is-on", i === cur); d.classList.toggle("is-done", i < cur); });
    const last = cur >= STEPS.length - 1;
    prev.disabled = cur <= 0; next.disabled = last; next.textContent = cur < 0 ? "Commencer" : "Suivant";
    box.classList.toggle("is-end", last);
  };
  const watch = () => {
    if (stopAt === null) return;
    if (A.currentTime >= stopAt - 0.02 || A.ended) { A.pause(); stopAt = null; return; }
    requestAnimationFrame(watch);
  };
  function go(i) {
    if (i >= STEPS.length || i < 0) return; // en fin de séquence, le clic ne fait plus rien
    const s = STEPS[i];
    if (s.src) {
      if (!B.src.endsWith(s.src)) { B.src = VID + s.src; B.load(); }
      else B.currentTime = 0;
      A.pause(); stopAt = null;
      box.classList.add("on-b");
      B.play().catch(() => {});
    } else {
      B.pause(); box.classList.remove("on-b");
      const from = i === 0 ? 0 : STEPS[i - 1].to;
      // pas suivant : on continue depuis l'arrêt ; sinon on se place au début de l'étape
      if (!(i === cur + 1 && Math.abs(A.currentTime - from) < 0.15)) A.currentTime = from;
      stopAt = s.to;
      if (reduced) { A.currentTime = Math.max(0, s.to - 0.05); stopAt = null; }
      else { A.play().catch(() => {}); requestAnimationFrame(watch); }
    }
    cur = i; caption();
  }
  $(".story__hit", box).addEventListener("click", () => go(cur + 1));
  next.addEventListener("click", () => go(cur + 1));
  prev.addEventListener("click", () => go(cur - 1));
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: .5 }).observe($(".story__frame", box));
  addEventListener("keydown", (e) => {
    if (!visible) return;
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });
  caption();
}

/* ================= DIAGRAMMES ================= */
function bindProgramme() {
  const items = $$(".prog__list li"), spots = $$(".prog__svg g");
  const set = (k) => { spots.forEach((g) => g.classList.toggle("is-on", g.dataset.spot === k)); items.forEach((li) => li.classList.toggle("is-on", li.dataset.spot === k)); };
  items.forEach((li) => { li.tabIndex = 0; li.addEventListener("mouseenter", () => set(li.dataset.spot)); li.addEventListener("focus", () => set(li.dataset.spot)); li.addEventListener("mouseleave", () => set(null)); li.addEventListener("blur", () => set(null)); });
}
function bindBio() {
  const air = $(".bio__air"); if (!air) return;
  const flow = document.createElementNS("http://www.w3.org/2000/svg", "g"); flow.setAttribute("class", "bio__flow");
  $$("path", air).forEach((p) => {
    p.setAttribute("pathLength", "400");
    // la pointe n'apparaît qu'une fois le trait entièrement dessiné
    p.addEventListener("animationend", () => p.classList.add("has-head"));
    if (reduced) p.classList.add("has-head");
    const c = p.cloneNode(); c.setAttribute("pathLength", "400"); flow.appendChild(c);
  });
  air.after(flow);
}

/* ================= GÉNÉRAL ================= */
function counters(el) {
  $$("[data-count]", el).forEach((b) => {
    const to = parseFloat(b.dataset.count), dec = +(b.dataset.dec || 0), t0 = performance.now(), dur = 1400;
    const fmt = (x) => x.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduced) return (b.textContent = fmt(to));
    const tick = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
}
function observe() {
  const rev = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); rev.unobserve(e.target); } }), { threshold: .25 });
  $$("[data-reveal]").forEach((el) => rev.observe(el));
  const cnt = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { counters(e.target); cnt.unobserve(e.target); } }), { threshold: .4 });
  $$(".facts, .prog__list").forEach((el) => cnt.observe(el));
  $$("video[data-loopfade]").forEach(loopFade);
  // vidéos : lecture seulement quand elles sont visibles
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target; v.dataset.visible = e.isIntersecting ? "1" : "0";
    if (v.dataset.once !== undefined) { if (e.isIntersecting && !v.dataset.done && !reduced) { v.preload = "auto"; v.play().catch(() => {}); v.dataset.done = "1"; } return; }
    if (e.isIntersecting && !reduced) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .2 });
  $$("video[data-inview]").forEach((v) => vio.observe(v));
  if (reduced) $$("video[data-autoplay]").forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
  // barre et progression
  const bar = $("#bar"), prog = $("#progress"), hero = $(".hero");
  const links = $$(".bar__nav a"), secs = links.map((a) => $(a.getAttribute("href")));
  const onScroll = () => {
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    bar.classList.toggle("is-solid", y > hero.offsetHeight - 80);
    prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    let k = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) k = i; });
    links.forEach((a, i) => a.classList.toggle("is-here", i === k));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
}

buildReel(); buildViewer(); buildTypos(); bindInkTools();
bindProgramme(); bindBio(); bindMap(); bindStory(); bindLightbox(); observe();
})();
