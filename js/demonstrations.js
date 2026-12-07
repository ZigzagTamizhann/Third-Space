/* =========================================================
   THIRDSPACE — demonstrations.js — demonstrations page: demo filter + simulated monitoring dashboard (needs common.js)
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
  run(initDemoFilter, "demoGrid");
  run(initDashboard, "dashboard");
});

function initDemoFilter() {
  const chips = document.querySelectorAll(".chip");
  const demos = document.querySelectorAll("#demoGrid .demo");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    const f = chip.dataset.filter;
    demos.forEach((d) => d.classList.toggle("hide", f !== "all" && d.dataset.cat !== f));
  }));
}

function initDashboard() {
  const N = 40;
  const tiltCanvas = document.getElementById("tiltChart");
  const moistCanvas = document.getElementById("moistChart");
  const tiltVal = document.getElementById("tiltVal");
  const moistVal = document.getElementById("moistVal");
  const statusVal = document.getElementById("statusVal");
  const lastUpd = document.getElementById("lastUpd");

  function draw(canvas, data, color, warn) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    const lo = Math.min(...data, warn) * 0.9;
    const hi = Math.max(...data, warn) * 1.05;
    const x = (i) => (i / (data.length - 1)) * (w - 6);
    const y = (v) => h - 4 - ((v - lo) / (hi - lo)) * (h - 8);

    ctx.strokeStyle = "rgba(233,169,58,.45)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, y(warn)); ctx.lineTo(w, y(warn)); ctx.stroke();
    ctx.setLineDash([]);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color + "55");
    grad.addColorStop(1, color + "00");
    ctx.beginPath();
    data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.lineTo(x(data.length - 1), h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath();
    data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

    ctx.beginPath();
    ctx.arc(x(data.length - 1), y(last(data)), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  }

  function render() {
    const t = last(sim.tilt.data), m = last(sim.moist.data);
    tiltVal.textContent = t.toFixed(2);
    moistVal.textContent = m.toFixed(1);
    const warn = t > sim.tilt.warn || m > sim.moist.warn;
    statusVal.textContent = warn ? "Check" : "Normal";
    statusVal.className = "metric-value " + (warn ? "status-warn" : "status-ok");
    lastUpd.textContent = new Date().toLocaleTimeString();
    draw(tiltCanvas, sim.tilt.data, "#1f9d74", sim.tilt.warn);
    draw(moistCanvas, sim.moist.data, "#e9a93a", sim.moist.warn);
  }

  function tick() {
    for (const s of [sim.tilt, sim.moist]) {
      s.data.push(nextVal(s));
      if (s.data.length > N) s.data.shift();
    }
    render();
  }

  render();
  setInterval(tick, 1500);
  window.addEventListener("resize", render);
}
