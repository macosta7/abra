/* =========================================================
 *  TEXTOS — edite aqui
 * ========================================================= */
const CONFIG = {
  // tela preta inicial
  intro: "fiz um negócio",

  // carta
  letter: {
    greeting: "Oii Stef!",
    paragraphs: [
      "Essa cartinha você não vai conseguir guardar atrás da capinha, mas fica com o coração de origami por enquanto...",
      "Só quero te desejar uma boa recuperação, que você coma muito sorvete, veja muita série e descanse, sem dor (eu espero) ;)",
      "E falar pra você voltar logo por favor, não tenho mais companhia na minha motinho e também to com saudade <3",
    ],
    signature: "- da sua companhia favorita",
  },

  // botão que aparece depois da carta
  oneMoreLabel: "e mais uma coisa...",
  oneMoreDelayMs: 3000,

  // frase depois do "mais uma coisa"
  extra: "como eu não posso mandar flores pra sua casa...",

  // legenda embaixo do buquê (\n quebra a linha; "" = nenhuma)
  bouquetCaption: "de: Marcela\npara: Stefanne",
};

/* =========================================================
 *  fluxo das telas
 * ========================================================= */
const $ = (id) => document.getElementById(id);
let stage = "intro";
let typing = null; // typewriter em andamento (clique completa)

function show(id) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}

function typewrite(el, text, speed = 55) {
  return new Promise((resolve) => {
    let i = 0;
    el.textContent = "";
    el.classList.add("typing");
    typing = { finish: () => (i = text.length - 1) };
    const step = () => {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        typing = null;
        el.classList.remove("typing");
        resolve();
        return;
      }
      const c = text[i - 1];
      setTimeout(step, /[.,!?…:]/.test(c) ? speed * 6 : speed);
    };
    setTimeout(step, speed);
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function startIntro() {
  await wait(700);
  await typewrite($("intro-text"), CONFIG.intro);
  await wait(400);
  $("intro-hint").classList.add("show");
  stage = "intro-ready";
}

function goEnvelope() {
  stage = "envelope";
  show("envelope-scene");
  setTimeout(() => stage === "envelope" && $("envelope-hint").classList.add("show"), 1200);
}

function openEnvelope() {
  if (stage !== "envelope") return;
  stage = "opening";
  $("envelope-hint").classList.remove("show");
  $("envelope").classList.add("open");
  setTimeout(heartBurst, 350);
  setTimeout(goLetter, 1500);
}

// coraçõezinhos que escapam do envelope ao abrir
function heartBurst() {
  const r = $("envelope").getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const h = document.createElement("span");
    h.className = "float-heart";
    h.textContent = "♥";
    h.style.left = r.left + r.width * (0.3 + Math.random() * 0.4) + "px";
    h.style.top = r.top + r.height * 0.35 + "px";
    h.style.fontSize = 10 + Math.random() * 14 + "px";
    document.body.appendChild(h);
    const dx = (Math.random() - 0.5) * 220;
    const dy = -120 - Math.random() * 200;
    h.animate(
      [
        { transform: "translate(0,0) scale(0.4)", opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${dx / 6}deg)`, opacity: 0 },
      ],
      { duration: 1600 + Math.random() * 900, delay: Math.random() * 300, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" }
    ).onfinish = () => h.remove();
  }
}

function buildLetter() {
  const el = $("letter");
  const { greeting, paragraphs, signature } = CONFIG.letter;
  const parts = [
    ["greeting", greeting],
    ...paragraphs.map((p) => ["", p]),
    ["signature", signature],
  ];
  el.innerHTML = "";
  for (const [cls, txt] of parts) {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    // cada palavra vira um <span> para aparecer uma de cada vez
    txt.split(" ").forEach((word, i) => {
      const w = document.createElement("span");
      w.className = "w";
      w.textContent = word;
      w.style.transitionDelay = i * 55 + "ms";
      p.append(w, " ");
    });
    el.appendChild(p);
  }
}

async function goLetter() {
  stage = "letter";
  buildLetter();

  // a carta grande "sai" exatamente de onde está a cartinha dentro do envelope
  const from = document.querySelector(".env-letter").getBoundingClientRect();
  const scene = $("letter-scene");
  const letter = $("letter");
  scene.classList.add("instant", "active");
  const to = letter.getBoundingClientRect();
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  const sx = from.width / to.width;
  const sy = from.height / to.height;

  $("envelope").classList.add("away");
  setTimeout(() => $("envelope-scene").classList.remove("active"), 900);

  letter.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 30}px) scale(${(sx + 1) / 2}) rotate(-3deg)`, offset: 0.45 },
      { transform: "translate(0, 0) scale(1.02) rotate(0.6deg)", offset: 0.8 },
      { transform: "none" },
    ],
    { duration: 1300, easing: "cubic-bezier(.25,.8,.25,1)" }
  );
  await wait(1300);
  scene.classList.remove("instant");

  await wait(250);
  for (const p of letter.querySelectorAll("p")) {
    p.classList.add("show");
    await wait(p.querySelectorAll(".w").length * 55 + 350);
  }
  await wait(CONFIG.oneMoreDelayMs);
  $("one-more").classList.add("show");
}

async function goExtra() {
  stage = "extra";
  $("one-more").classList.remove("show");
  show("extra");
  await wait(900);
  await typewrite($("extra-text"), CONFIG.extra);
  await wait(500);
  $("extra-hint").classList.add("show");
  stage = "extra-ready";
}

function goBouquet() {
  stage = "bouquet";
  show("bouquet-scene");
  Bouquet.start();
}

document.addEventListener("click", (e) => {
  if (typing) return typing.finish();
  if (stage === "intro-ready") return goEnvelope();
  if (stage === "envelope" && e.target.closest("#envelope")) return openEnvelope();
  if (stage === "extra-ready") return goBouquet();
  if (stage === "bouquet") return Bouquet.start(); // clicar de novo replanta o buquê
});

$("one-more").textContent = CONFIG.oneMoreLabel;
$("one-more").addEventListener("click", (e) => {
  e.stopPropagation();
  if (stage === "letter") goExtra();
});

/* =========================================================
 *  buquê ASCII 3D (girando)
 * ========================================================= */
const Bouquet = (() => {
  const COLS = 76;
  const ROWS = 60;
  const ASP = 1.8; // altura da célula / largura da célula
  const BX = COLS / 2; // eixo de rotação
  const BY = 42; // onde os caules se juntam
  const WT = 36; // topo do embrulho
  const WB = 52; // fundo do embrulho
  const SPIN = (2 * Math.PI) / 14; // uma volta a cada 14s
  const GLYPHS = "!@#$%&*+=-~:;/\\|<>?";
  const PETAL = ["=", "=", "-", "~", "*", "="];
  const GREENS = ["#7cfc00", "#9be22d", "#b4f03c", "#6bd425"];
  const PALETTES = [
    { cols: ["#f4f4ff", "#ffffff", "#d9c8ff"], center: "#ffd23f" },
    { cols: ["#ff3fa4", "#ff7cc4", "#ffc2e2"], center: "#ffe066" },
    { cols: ["#ff2e2e", "#ff5a4a", "#ff9a7a"], center: "#ffd23f" },
    { cols: ["#ff8fc8", "#ffb3d9", "#ffe0ef"], center: "#ff3fa4" },
    { cols: ["#ff9f1c", "#ffbf3f", "#ffe066"], center: "#ff5e00" },
    { cols: ["#ffd60a", "#ffe45c", "#fff3a8"], center: "#ff7b00" },
    { cols: ["#ff4f3f", "#ff7a5c", "#ffb199"], center: "#ffd23f" },
    { cols: ["#b36bff", "#cb94ff", "#e6ccff"], center: "#ffffff" },
  ];

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  // número pseudo-aleatório estável (mesma célula = mesmo caractere em todo frame)
  const hash = (a, b, c) => {
    let h = (a * 374761393 + b * 668265263 + c * 1440662683) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const hpick = (arr, r) => arr[Math.floor(r * arr.length)];

  // ---------- modelo 3D (criado uma vez) ----------
  let flowers = [];
  let leaves = [];
  let fillers = [];

  function model() {
    flowers = [];
    const add = (r, ang, hy, R) =>
      flowers.push({
        hx: r * Math.cos(ang),
        hz: r * Math.sin(ang),
        hy,
        R,
        n: Math.random() < 0.5 ? 5 : 6,
        rot: rnd(0, 6.28),
        pal: pick(PALETTES),
        stemColor: pick(GREENS),
      });
    add(0, 0, 7, 8);
    for (let k = 0; k < 6; k++) add(11 + rnd(-1, 1), (k * Math.PI) / 3 + rnd(-0.2, 0.2), 12 + rnd(-1, 1), 7);
    for (let k = 0; k < 9; k++) add(21 + rnd(-1, 1), (k * 2 * Math.PI) / 9 + 0.3 + rnd(-0.15, 0.15), 19 + rnd(-1.5, 1.5), 7);
    for (let k = 0; k < 7; k++) add(15 + rnd(-1, 1), (k * 2 * Math.PI) / 7 + 0.6, 26 + rnd(-1, 1), 5.5);
    flowers.forEach((f, i) => (f.t0 = 2.0 + i * 0.07));

    leaves = [];
    for (let k = 0; k < 9; k++) {
      const ang = (k * 2 * Math.PI) / 9 + rnd(-0.2, 0.2);
      const L = rnd(14, 19);
      leaves.push({
        by: rnd(31, 37),
        vx: L * Math.cos(ang),
        vz: L * Math.sin(ang),
        vy: -rnd(3, 11), // em unidades com aspecto corrigido (negativo = sobe)
        w: rnd(3.5, 5),
        color: pick(GREENS),
      });
    }

    fillers = [];
    for (let k = 0; k < 90; k++) {
      const ang = rnd(0, 6.28);
      const r = rnd(4, 27);
      fillers.push({
        hx: r * Math.cos(ang),
        hz: r * Math.sin(ang),
        hy: rnd(2, 30),
        ch: pick(["*", ".", "+", "o"]),
        color: pick(["#ffffff", "#f0e8ff", "#fff3fa"]),
        t: rnd(3.4, 4.8),
      });
    }
  }

  // ---------- rasteriza o frame atual numa grade de caracteres ----------
  function raster(theta) {
    const cells = new Map();
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const proj = (x, z) => [x * cos - z * sin, x * sin + z * cos];

    const put = (x, y, ch, color, t, layer, phase, dim = 1) => {
      x = Math.round(x);
      y = Math.round(y);
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
      const k = y * COLS + x;
      const ex = cells.get(k);
      if (ex && ex.layer > layer) return;
      cells.set(k, { x, y, ch, color, t, layer, phase, dim });
    };
    const dimOf = (z) => 0.55 + 0.45 * Math.min(1, Math.max(0, (z + 24) / 48));

    // caules
    flowers.forEach((f, i) => {
      const [px, pz] = proj(f.hx, f.hz);
      const x0 = BX + (i % 7) * 0.6 - 1.8;
      const y0 = ROWS - 1;
      const x2 = BX + px;
      const y2 = f.hy;
      const p1x = BX + px * 0.12;
      for (let s = 0; s <= 1; s += 0.005) {
        const u = 1 - s;
        const x = u * u * x0 + 2 * u * s * p1x + s * s * x2;
        const y = u * u * y0 + 2 * u * s * BY + s * s * y2;
        const dx = 2 * u * (p1x - x0) + 2 * s * (x2 - p1x);
        const dy = (2 * u * (BY - y0) + 2 * s * (y2 - BY)) * ASP;
        let ch;
        if (Math.abs(dx) < 0.35 * Math.abs(dy)) ch = "|";
        else if (Math.abs(dy) < 0.35 * Math.abs(dx)) ch = "-";
        else ch = dx * dy < 0 ? "/" : "\\";
        put(x, y, ch, f.stemColor, 0.2 + s * 1.8, -100 + pz, i, dimOf(pz));
      }
    });

    // folhas
    leaves.forEach((l, li) => {
      const [vx, vz] = proj(l.vx, l.vz);
      const len = Math.hypot(vx, l.vy);
      if (len < 2) return;
      const c = vx / len;
      const s = l.vy / len;
      const dim = dimOf(vz);
      for (let y = Math.floor(l.by - len / ASP - 2); y <= l.by + len / ASP + 2; y++) {
        for (let x = Math.floor(BX - len - 2); x <= BX + len + 2; x++) {
          const dx = x - BX;
          const dy = (y - l.by) * ASP;
          const u = dx * c + dy * s;
          const v = -dx * s + dy * c;
          if (u < 0 || u > len) continue;
          const hw = l.w * Math.sin(Math.PI * Math.pow(u / len, 0.75));
          if (Math.abs(v) > hw) continue;
          const mid = Math.abs(v) < 0.9;
          const r = hash(li, Math.round(u), Math.round(v));
          put(x, y, mid ? "~" : hpick(["=", "=", "-"], r), mid ? "#d4ff7a" : l.color,
            1.2 + (u / len) * 0.9 + r * 0.1, vz * 0.5, r * 6.28, dim);
        }
      }
    });

    // mosquitinhos
    fillers.forEach((p) => {
      const [px, pz] = proj(p.hx, p.hz);
      put(BX + px, p.hy, p.ch, p.color, p.t, pz - 1, p.t * 3, dimOf(pz));
    });

    // flores (de frente para a câmera, giram um pouco no próprio eixo)
    flowers.forEach((f, i) => {
      const [px, pz] = proj(f.hx, f.hz);
      const sc = 1 + pz / 90; // perspectiva
      const R = f.R * sc;
      const cx = BX + px;
      const cy = f.hy;
      const dim = dimOf(pz);
      for (let y = Math.floor(cy - R / ASP - 1); y <= cy + R / ASP + 1; y++) {
        for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) {
          const dx = x - cx;
          const dy = (y - cy) * ASP;
          const d = Math.hypot(dx, dy);
          const th = Math.atan2(dy, dx) + f.rot + theta * 0.4;
          const r = R * (0.6 + 0.4 * Math.abs(Math.cos((f.n * th) / 2)));
          if (d > r) continue;
          const fr = d / r;
          const h = hash(i, Math.round(dx / sc), Math.round(dy / sc));
          let color;
          let ch;
          if (fr < 0.22) {
            color = f.pal.center;
            ch = hpick(["@", "#", "%"], h);
          } else {
            color = h < 0.12 ? f.pal.cols[2] : fr < 0.55 ? f.pal.cols[1] : f.pal.cols[0];
            ch = hpick(PETAL, h);
          }
          put(x, y, ch, color, f.t0 + fr * 1.0 + h * 0.1, pz + 1, h * 6.28, dim);
        }
      }
    });

    // embrulho (cone com listras que giram junto)
    for (let y = WT; y <= WB; y++) {
      const p = (y - WT) / (WB - WT);
      const hw = 18 * (1 - p) + 3.5 * p;
      const t = 2.4 + (1 - p) * 0.6;
      for (let x = Math.ceil(BX - hw); x <= Math.floor(BX + hw); x++) {
        if (y === WT && x % 4 === 0) continue;
        if (x - (BX - hw) < 1) put(x, y, "\\", "#ffffff", t, 1000, x);
        else if (BX + hw - x < 1) put(x, y, "/", "#ffffff", t, 1000, x);
        else {
          const phi = Math.asin(Math.max(-1, Math.min(1, (x - BX) / hw)));
          const band = Math.floor(((phi - theta) * 6) / Math.PI + (y - WT) * 0.35);
          const stripe = ((band % 2) + 2) % 2 === 0;
          put(x, y, hpick(["=", "=", ":", "-"], hash(band, y, 7)), stripe ? "#ff5fa2" : "#f5f5f5", t, 1000, x);
        }
      }
    }

    // fita + laço (o laço dá a volta junto com o buquê)
    const RY = 46;
    const rp = (RY - WT) / (WB - WT);
    const rhw = 18 * (1 - rp) + 3.5 * rp;
    for (let x = Math.ceil(BX - rhw); x <= Math.floor(BX + rhw); x++) put(x, RY, "=", "#ff2e63", 3.2, 1001, x);
    if (cos > 0) {
      const bx = BX - rhw * 0.85 * sin;
      const bow = [
        [-3, -1, "("], [-2, -1, "o"], [2, -1, "o"], [3, -1, ")"],
        [-1, 0, "<"], [0, 0, "@"], [1, 0, ">"],
        [-2, 1, "/"], [2, 1, "\\"], [-3, 2, "/"], [3, 2, "\\"],
      ];
      for (const [dx, dy, ch] of bow) put(bx + dx * (0.4 + 0.6 * cos), RY + dy, ch, "#ff2e63", 3.4, 1002, 0);
    }

    return cells;
  }

  // ---------- desenho ----------
  const canvas = $("bouquet");
  const glow = $("glow");
  const ctx = canvas.getContext("2d");
  const gctx = glow.getContext("2d");
  let sparks = [];
  let startTs = 0;
  const END_T = 5.6;
  let running = false;
  let W, H, cw, chh, ox, oy;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    for (const c of [canvas, glow]) {
      c.width = W * dpr;
      c.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cw = Math.min((W * 0.96) / COLS, (H * 0.74) / (ROWS * ASP));
    chh = cw * ASP;
    ox = (W - cw * COLS) / 2;
    oy = Math.max(8, (H - chh * ROWS) / 2 - H * 0.07);
    ctx.font = `800 ${Math.max(6, chh * 0.9)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
  }

  function frame(ts) {
    if (!startTs) startTs = ts;
    const t = (ts - startTs) / 1000;
    const cells = raster(t * SPIN);
    ctx.clearRect(0, 0, W, H);

    for (const c of cells.values()) {
      if (t < c.t) continue;
      const age = t - c.t;
      const a = Math.min(1, age / 0.35) * (0.8 + 0.2 * Math.sin(t * 1.7 + c.phase)) * c.dim;
      const ch = age < 0.3 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : c.ch;
      ctx.globalAlpha = a;
      ctx.fillStyle = c.color;
      ctx.fillText(ch, ox + c.x * cw + cw / 2, oy + c.y * chh);
    }

    // brilhinhos subindo
    if (t > 3 && Math.random() < 0.18) {
      sparks.push({
        x: rnd(8, COLS - 8),
        y: rnd(8, 40),
        vy: rnd(-1.2, -0.4),
        vx: rnd(-0.3, 0.3),
        life: 0,
        max: rnd(2, 4),
        ch: pick([".", "*", "+", "·"]),
        color: pick(["#ffffff", "#ffd6e7", "#fff3a8"]),
      });
    }
    sparks = sparks.filter((s) => (s.life += 1 / 60) < s.max);
    for (const s of sparks) {
      s.x += s.vx / 60;
      s.y += s.vy / 60;
      ctx.globalAlpha = Math.sin((s.life / s.max) * Math.PI) * 0.7;
      ctx.fillStyle = s.color;
      ctx.fillText(s.ch, ox + s.x * cw, oy + s.y * chh);
    }
    ctx.globalAlpha = 1;

    gctx.clearRect(0, 0, glow.width, glow.height);
    gctx.drawImage(canvas, 0, 0);

    if (t > END_T && CONFIG.bouquetCaption) $("caption").classList.add("show");

    requestAnimationFrame(frame);
  }

  function start() {
    model();
    sparks = [];
    startTs = 0;
    $("caption").textContent = CONFIG.bouquetCaption;
    $("caption").classList.remove("show");
    resize();
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  window.addEventListener("resize", () => running && resize());

  return { start };
})();

startIntro();
