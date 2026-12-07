/* =========================================================
   THIRDSPACE — index.js — home page: interactive 3D / 4D / 5D / IoT building model (needs common.js)
   ========================================================= */

const sim = {
  tilt: { data: [], base: 0.35, noise: 0.04, min: 0, max: 1.2, warn: 0.6 },
  moist: { data: [], base: 24, noise: 0.8, min: 10, max: 45, warn: 35 },
};
const last = (a) => a[a.length - 1];

function nextVal(s) {
  const p = s.data.length ? last(s.data) : s.base;
  const v = p + (Math.random() - 0.5) * s.noise * 2 + (s.base - p) * 0.08;
  return Math.min(s.max, Math.max(s.min, v));
}

function seedSim() {
  for (let i = 0; i < 40; i++) {
    sim.tilt.data.push(nextVal(sim.tilt));
    sim.moist.data.push(nextVal(sim.moist));
  }
}

onReady(() => {
  seedSim();
  run(initModel, "iso");
  // keep the IoT readings on the model moving (simulated)
  setInterval(() => {
    for (const k of ["tilt", "moist"]) {
      sim[k].data.push(nextVal(sim[k]));
      if (sim[k].data.length > 40) sim[k].data.shift();
    }
    if (window.__modelTick) window.__modelTick();
  }, 1500);
});

function initModel() {
  const svg = document.getElementById("iso");
  const tabs = document.querySelectorAll(".stage-tab");
  const tag = document.getElementById("modelTag");
  const infoTitle = document.getElementById("infoTitle");
  const infoText = document.getElementById("infoText");

  const S = 27, CX = 212, CY = 196;
  const W = 6, D = 4, FLOORS = 5, H = 1.1;
  const COST = [22.4, 18.6, 18.6, 18.2, 15.9]; // ₹ lakh per level — indicative sample only
  const TOTAL = COST.reduce((a, b) => a + b, 0).toFixed(1);
  const STEPS_PER_FLOOR = 3;
  const MAX_T = FLOORS * STEPS_PER_FLOOR + 4;

  let stage = "3d";
  let t = 0;
  let timer = null;

  const P = (x, y, z) => [CX + (x - y) * S * 0.866, CY + (x + y) * S * 0.5 - z * S];
  const pts = (arr) => arr.map((p) => P(...p).map((n) => n.toFixed(1)).join(",")).join(" ");
  const poly = (arr, fill, stroke, extra = "") =>
    `<polygon points="${pts(arr)}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round" ${extra}/>`;

  const STYLE = {
    model: { top: "#3cc596", right: "#1f9d74", left: "#167a5a", stroke: "#5fe0b4", win: "rgba(220,255,240,.75)" },
    active: { top: "#f2c062", right: "#e3a234", left: "#b97f20", stroke: "#f8d58f", win: "rgba(255,248,230,.75)" },
    planned: { top: "rgba(255,255,255,.02)", right: "rgba(255,255,255,.02)", left: "rgba(255,255,255,.02)", stroke: "rgba(255,255,255,.3)", win: "none", dash: 'stroke-dasharray="4 4"' },
    muted: { top: "#4a6578", right: "#3a5263", left: "#2c4150", stroke: "#7d97a8", win: "rgba(255,255,255,.3)" },
  };

  function floor(i, st, cls = "") {
    const z0 = i * H, z1 = z0 + H;
    const d = st.dash || "";
    let s = `<g class="fl ${cls}">`;
    s += poly([[0, D, z0], [W, D, z0], [W, D, z1], [0, D, z1]], st.left, st.stroke, d);
    s += poly([[W, 0, z0], [W, D, z0], [W, D, z1], [W, 0, z1]], st.right, st.stroke, d);
    if (st.win !== "none") {
      const za = z0 + 0.32, zb = z0 + 0.78;
      for (let j = 0; j < D; j++) s += poly([[W, j + 0.3, za], [W, j + 0.7, za], [W, j + 0.7, zb], [W, j + 0.3, zb]], st.win, "none");
      for (let k = 0; k < W; k++) s += poly([[k + 0.3, D, za], [k + 0.7, D, za], [k + 0.7, D, zb], [k + 0.3, D, zb]], st.win, "none");
    }
    s += poly([[0, 0, z1], [W, 0, z1], [W, D, z1], [0, D, z1]], st.top, st.stroke, d);
    return s + "</g>";
  }

  function ground() {
    let s = '<g class="iso-grid">';
    for (let x = -1.5; x <= W + 1.5; x += 1) {
      const [a, b] = [P(x, -1.5, 0), P(x, D + 1.5, 0)];
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    }
    for (let y = -1.5; y <= D + 1.5; y += 1) {
      const [a, b] = [P(-1.5, y, 0), P(W + 1.5, y, 0)];
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    }
    return s + "</g>";
  }

  function sensor(p, label, value) {
    const [x, y] = P(...p);
    return `<g>
      <line x1="${x}" y1="${y}" x2="${x + 22}" y2="${y - 18}" stroke="#e9a93a" stroke-width="1.2"/>
      <circle class="sensor-ring" cx="${x}" cy="${y}" r="6"/>
      <circle cx="${x}" cy="${y}" r="5" fill="#e9a93a"/>
      <text class="iso-label dim" x="${x + 26}" y="${y - 26}">${label}</text>
      <text class="iso-cost" x="${x + 26}" y="${y - 12}">${value}</text>
    </g>`;
  }

  function render() {
    let s = ground();

    if (stage === "3d") {
      for (let i = 0; i < FLOORS; i++) s += floor(i, STYLE.model);
    }

    if (stage === "4d") {
      for (let i = 0; i < FLOORS; i++) {
        const start = i * STEPS_PER_FLOOR, end = start + STEPS_PER_FLOOR;
        if (t >= end) s += floor(i, STYLE.model);
        else if (t >= start) s += floor(i, STYLE.active, "active-floor");
        else s += floor(i, STYLE.planned);
      }
      const week = 4 + t * 2;
      const building = Math.floor(t / STEPS_PER_FLOOR);
      infoText.textContent = building < FLOORS
        ? `Week ${week} — Level ${building + 1} under construction. Model elements are linked to schedule activities.`
        : `Week ${week} — structure complete. Sequence replays automatically.`;
    }

    if (stage === "5d") {
      for (let i = 0; i < FLOORS; i++) s += floor(i, STYLE.model);
      for (let i = 0; i < FLOORS; i++) {
        const [x, y] = P(0, D, i * H + H / 2);
        s += `<line x1="${x - 4}" y1="${y}" x2="${x - 20}" y2="${y}" stroke="#e9a93a" stroke-width="1"/>`;
        s += `<text class="iso-cost" x="${x - 24}" y="${y + 4}" text-anchor="end">L${i + 1} ₹${COST[i]} L</text>`;
      }
    }

    if (stage === "iot") {
      for (let i = 0; i < FLOORS; i++) s += floor(i, STYLE.muted);
      s += sensor([W, 0.6, FLOORS * H - 0.5], "Wall tilt", last(sim.tilt.data).toFixed(2) + "°");
      s += sensor([W + 1, D - 0.5, 0], "Soil moisture", last(sim.moist.data).toFixed(1) + "%");
    }

    svg.innerHTML = s;
  }

  const INFO = {
    "3d": { title: "3D · Model", text: "A structured digital model — every slab, wall and opening carries geometry and data.", tag: "Concept demonstration", amber: false },
    "4d": { title: "4D · Time", text: "", tag: "Concept demonstration", amber: false },
    "5d": { title: "5D · Cost", text: `Quantities linked to rates, level by level. Sample total ₹${TOTAL} lakh using indicative rates and stated assumptions.`, tag: "Indicative sample", amber: true },
    iot: { title: "IoT · Monitor", text: "Sensor readings linked to model elements — wall tilt at roof level and soil moisture at the foundation.", tag: "Simulated data", amber: true },
  };

  function setStage(next) {
    stage = next;
    tabs.forEach((b) => {
      const on = b.dataset.stage === next;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    const info = INFO[next];
    infoTitle.textContent = info.title;
    if (info.text) infoText.textContent = info.text;
    tag.textContent = info.tag;
    tag.classList.toggle("amber", info.amber);

    clearInterval(timer);
    timer = null;
    if (next === "4d") {
      t = 0;
      timer = setInterval(() => { t = (t + 1) % (MAX_T + 1); render(); }, 650);
    }
    render();
  }

  tabs.forEach((b) => b.addEventListener("click", () => setStage(b.dataset.stage)));
  document.querySelector(".stage-tabs").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const list = [...tabs];
    const i = list.findIndex((b) => b.classList.contains("active"));
    const n = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
    n.focus();
    setStage(n.dataset.stage);
  });

  // let the dashboard simulation refresh IoT values
  window.__modelTick = () => stage === "iot" && render();
  setStage("3d");
}
