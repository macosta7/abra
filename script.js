/* =========================================================
 *  TEXTOS — edite aqui
 * ========================================================= */
const CONFIG = {
  // tela preta inicial
  intro: "tenho uma coisinha pra você...",

  // carta
  letter: {
    greeting: "Oi, você,",
    paragraphs: [
      "Escrevi essa cartinha só pra te lembrar do quanto você é especial pra mim.",
      "Obrigado por cada risada, cada conversa boba e cada momento que a gente divide.",
      "Espero que seu dia seja tão bonito quanto você deixa os meus.",
    ],
    signature: "com carinho, eu",
  },

  // botão discreto que aparece depois da carta
  oneMoreLabel: "ah, e mais uma coisa...",
  oneMoreDelayMs: 3000,

  // frase depois do "mais uma coisa"
  extra: "como eu não sei te dar flores de verdade, fiz essas aqui:",

  // legenda que aparece embaixo do buquê (deixe "" para nenhuma)
  bouquetCaption: "pra você ♡",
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
  setTimeout(() => $("envelope-hint").classList.add("show"), 1200);
}

function openEnvelope() {
  if (stage !== "envelope") return;
  stage = "opening";
  $("envelope-hint").classList.remove("show");
  $("envelope").classList.add("open");
  setTimeout(goLetter, 1700);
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
    p.textContent = txt;
    el.appendChild(p);
  }
}

async function goLetter() {
  stage = "letter";
  buildLetter();
  show("letter-scene");
  await wait(900);
  for (const p of $("letter").querySelectorAll("p")) {
    p.classList.add("show");
    await wait(650);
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
 *  buquê ASCII
 * ========================================================= */
const Bouquet = (() => {
  const COLS = 72;
  const ROWS = 58;
  const ASP = 1.8; // altura da célula / largura da célula
  const GLYPHS = "!@#$%&*+=-~:;/\\|<>?";

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function build() {
    const cells = new Map();
    const put = (x, y, ch, color, t, layer) => {
      x = Math.round(x);
      y = Math.round(y);
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
      const k = y * COLS + x;
      const ex = cells.get(k);
      if (ex && ex.layer > layer) return;
      cells.set(k, { x, y, ch, color, t: t + rnd(0, 0.12), layer, phase: rnd(0, 6.28) });
    };

    const GREENS = ["#7cfc00", "#9be22d", "#b4f03c", "#6bd425"];
    const BX = 36; // onde os caules se juntam
    const BY = 41;

    // flores (y menor = mais alto). As de baixo ficam na frente.
    const flowers = [
      { x: 37, y: 7, R: 9, n: 6, rot: 0.2, cols: ["#f4f4ff", "#ffffff", "#d9c8ff"], center: "#ffd23f" },
      { x: 25, y: 11, R: 9, n: 5, rot: 0.6, cols: ["#ff3fa4", "#ff7cc4", "#ffc2e2"], center: "#ffe066" },
      { x: 50, y: 12, R: 9, n: 5, rot: 0.1, cols: ["#ff2e2e", "#ff5a4a", "#ff9a7a"], center: "#ffd23f" },
      { x: 36, y: 18, R: 7, n: 6, rot: 0.9, cols: ["#ff8fc8", "#ffb3d9", "#ffe0ef"], center: "#ff3fa4" },
      { x: 13, y: 20, R: 8, n: 5, rot: 0.3, cols: ["#ff9f1c", "#ffbf3f", "#ffe066"], center: "#ff5e00" },
      { x: 60, y: 21, R: 8, n: 5, rot: 0.8, cols: ["#ffd60a", "#ffe45c", "#fff3a8"], center: "#ff7b00" },
      { x: 25, y: 25, R: 7, n: 5, rot: 0.4, cols: ["#ff4f3f", "#ff7a5c", "#ffb199"], center: "#ffd23f" },
      { x: 47, y: 25, R: 7, n: 6, rot: 0.0, cols: ["#b36bff", "#cb94ff", "#e6ccff"], center: "#fff" },
    ];

    // caules (curvas de bézier da base até cada flor)
    flowers.forEach((f, i) => {
      const x0 = BX + (i - (flowers.length - 1) / 2) * 0.8;
      const y0 = ROWS - 1;
      const p1x = BX + (f.x - BX) * 0.12;
      const p1y = BY;
      const color = pick(GREENS);
      for (let s = 0; s <= 1; s += 0.004) {
        const u = 1 - s;
        const x = u * u * x0 + 2 * u * s * p1x + s * s * f.x;
        const y = u * u * y0 + 2 * u * s * p1y + s * s * f.y;
        const dx = 2 * u * (p1x - x0) + 2 * s * (f.x - p1x);
        const dy = (2 * u * (p1y - y0) + 2 * s * (f.y - p1y)) * ASP;
        let ch;
        if (Math.abs(dx) < 0.35 * Math.abs(dy)) ch = "|";
        else if (Math.abs(dy) < 0.35 * Math.abs(dx)) ch = "-";
        else ch = dx * dy < 0 ? "/" : "\\";
        put(x, y, ch, color, 0.2 + s * 1.8, 1);
      }
    });

    // folhas
    const leaves = [
      { bx: 31, by: 33, len: 17, w: 5, a: 195 },
      { bx: 41, by: 33, len: 17, w: 5, a: -15 },
      { bx: 33, by: 29, len: 11, w: 3.6, a: 218 },
      { bx: 39, by: 29, len: 11, w: 3.6, a: -38 },
      { bx: 33, by: 37, len: 12, w: 3.4, a: 172 },
      { bx: 39, by: 37, len: 12, w: 3.4, a: 8 },
    ];
    for (const l of leaves) {
      const a = (l.a * Math.PI) / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const color = pick(GREENS);
      for (let y = Math.floor(l.by - l.len / ASP - 1); y <= l.by + l.len / ASP + 1; y++) {
        for (let x = Math.floor(l.bx - l.len - 1); x <= l.bx + l.len + 1; x++) {
          const dx = x - l.bx;
          const dy = (y - l.by) * ASP;
          const u = dx * c + dy * s;
          const v = -dx * s + dy * c;
          if (u < 0 || u > l.len) continue;
          const hw = l.w * Math.sin(Math.PI * Math.pow(u / l.len, 0.75));
          if (Math.abs(v) > hw) continue;
          const mid = Math.abs(v) < 0.9;
          put(x, y, mid ? "~" : pick(["=", "=", "-"]), mid ? "#d4ff7a" : color, 1.2 + (u / l.len) * 0.9, 2);
        }
      }
    }

    // flores
    flowers.forEach((f, i) => {
      const t0 = 2.0 + i * 0.12;
      for (let y = Math.floor(f.y - f.R / ASP - 1); y <= f.y + f.R / ASP + 1; y++) {
        for (let x = Math.floor(f.x - f.R - 1); x <= f.x + f.R + 1; x++) {
          const dx = x - f.x;
          const dy = (y - f.y) * ASP;
          const d = Math.hypot(dx, dy);
          const th = Math.atan2(dy, dx) + f.rot;
          const r = f.R * (0.6 + 0.4 * Math.abs(Math.cos((f.n * th) / 2)));
          if (d > r) continue;
          const fr = d / r;
          let color;
          let ch;
          if (fr < 0.22) {
            color = f.center;
            ch = pick(["@", "#", "%"]);
          } else {
            color = fr < 0.55 ? f.cols[1] : f.cols[0];
            if (Math.random() < 0.12) color = f.cols[2];
            ch = pick(["=", "=", "-", "~", "*"]);
          }
          put(x, y, ch, color, t0 + fr * 1.0, 3 + i * 0.01);
        }
      }
    });

    // mosquitinhos (pontinhos brancos)
    for (let i = 0; i < 45; i++) {
      const x = rnd(6, 66);
      const y = rnd(2, 32);
      if (cells.has(Math.round(y) * COLS + Math.round(x))) continue;
      put(x, y, pick(["*", ".", "+", "o"]), pick(["#ffffff", "#f0e8ff", "#fff3fa"]), rnd(3.4, 4.6), 2.5);
    }

    // papel de embrulho
    const WT = 35;
    const WB = 51;
    for (let y = WT; y <= WB; y++) {
      const p = (y - WT) / (WB - WT);
      const hw = 17 * (1 - p) + 3.5 * p;
      for (let x = Math.ceil(BX - hw); x <= Math.floor(BX + hw); x++) {
        if (y === WT && x % 4 === 0) continue; // borda recortada
        const t = 2.4 + (1 - p) * 0.6;
        if (x - (BX - hw) < 1) put(x, y, "\\", "#ffffff", t, 4);
        else if (BX + hw - x < 1) put(x, y, "/", "#ffffff", t, 4);
        else {
          const stripe = Math.floor((x - BX + (y - WT) * 0.8) / 3) % 2 === 0;
          put(x, y, pick(["=", "=", ":", "-"]), stripe ? "#ff5fa2" : "#f5f5f5", t, 4);
        }
      }
    }

    // fita + laço
    const RY = 45;
    const rp = (RY - WT) / (WB - WT);
    const rhw = 17 * (1 - rp) + 3.5 * rp;
    for (let x = Math.ceil(BX - rhw); x <= Math.floor(BX + rhw); x++) put(x, RY, "=", "#ff2e63", 3.2, 5);
    const bow = [
      [-3, -1, "("], [-2, -1, "o"], [2, -1, "o"], [3, -1, ")"],
      [-1, 0, "<"], [0, 0, "@"], [1, 0, ">"],
      [-2, 1, "/"], [2, 1, "\\"], [-3, 2, "/"], [3, 2, "\\"],
    ];
    for (const [dx, dy, ch] of bow) put(BX + dx, RY + dy, ch, "#ff2e63", 3.4, 6);

    return [...cells.values()].sort((a, b) => a.t - b.t);
  }

  const canvas = $("bouquet");
  const glow = $("glow");
  const ctx = canvas.getContext("2d");
  const gctx = glow.getContext("2d");
  let cells = [];
  let sparks = [];
  let startTs = 0;
  let endT = 0;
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
    cw = Math.min((W * 0.94) / COLS, (H * 0.84) / (ROWS * ASP));
    chh = cw * ASP;
    ox = (W - cw * COLS) / 2;
    oy = (H - chh * ROWS) / 2 - H * 0.03;
    ctx.font = `800 ${Math.max(6, chh * 0.9)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
  }

  function frame(ts) {
    if (!startTs) startTs = ts;
    const t = (ts - startTs) / 1000;
    ctx.clearRect(0, 0, W, H);

    for (const c of cells) {
      if (t < c.t) break; // ordenado por t
      const age = t - c.t;
      const a = Math.min(1, age / 0.35) * (0.8 + 0.2 * Math.sin(t * 1.7 + c.phase));
      const ch = age < 0.3 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : c.ch;
      ctx.globalAlpha = a;
      ctx.fillStyle = c.color;
      ctx.fillText(ch, ox + c.x * cw + cw / 2, oy + c.y * chh);
    }

    // brilhinhos subindo
    if (t > 3 && Math.random() < 0.15) {
      sparks.push({
        x: rnd(8, 64),
        y: rnd(10, 40),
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

    // brilho (cópia borrada atrás)
    gctx.clearRect(0, 0, glow.width, glow.height);
    gctx.drawImage(canvas, 0, 0);

    if (t > endT && CONFIG.bouquetCaption) $("caption").classList.add("show");

    requestAnimationFrame(frame);
  }

  function start() {
    cells = build();
    sparks = [];
    endT = cells[cells.length - 1].t + 0.8;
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
