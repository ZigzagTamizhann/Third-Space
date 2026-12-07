/* =========================================================
   THIRDSPACE — services.js — services page: clickable service list + detail panel (needs common.js)
   ========================================================= */

const SERVICES = [
  { name: "BIM Modelling & Coordination", desc: "3D BIM model development, model review, model checking, clash detection and coordinated information exchange.", out: ["3D model and model data", "Model checking / issue report"] },
  { name: "Quantity Take-off", desc: "Model-based extraction and review of concrete, reinforcement, excavation and formwork quantities.", out: ["Quantity take-off schedule"] },
  { name: "4D Construction Planning", desc: "Link model elements with project activities to communicate construction sequence and time-based planning.", out: ["Construction sequence simulation"] },
  { name: "5D Cost Estimation", desc: "Connect quantities and project information with rates and cost assumptions to support project cost analysis.", out: ["Cost estimate and analysis"] },
  { name: "Digital Monitoring", desc: "Demonstrate sensor-linked model information, including simulated wall-tilt and soil-moisture readings.", out: ["Monitoring dashboard / visualisation"] },
  { name: "Digital Asset Handover", desc: "Organise as-built model information and asset data to support handover and future operations.", out: ["Digital handover package"] },
];

onReady(() => run(initServices, "svcList"));

function initServices() {
  const list = document.getElementById("svcList");
  const detail = document.getElementById("svcDetail");
  const pad = (n) => String(n + 1).padStart(2, "0");

  list.innerHTML = SERVICES.map((s, i) =>
    `<button class="svc-item" role="tab" id="svc-${i}" data-i="${i}" aria-selected="false"><span class="num">${pad(i)}</span>${s.name}</button>`
  ).join("");

  const items = [...list.children];
  function show(i) {
    items.forEach((b, k) => {
      b.classList.toggle("active", k === i);
      b.setAttribute("aria-selected", String(k === i));
    });
    const s = SERVICES[i];
    detail.innerHTML = `<div class="svc-anim">
        <p class="big-num">Service ${pad(i)} / 06</p>
        <h3>${s.name}</h3>
      </div>
      <p class="desc svc-anim">${s.desc}</p>
      <div class="svc-out svc-anim">
        <p>Typical output</p>
        <ul>${s.out.map((o) => `<li>${o}</li>`).join("")}</ul>
      </div>
      <a href="./contact.html?service=${i + 1}" class="btn btn-primary svc-anim" style="align-self:flex-start">Ask about this service</a>`;
    detail.setAttribute("aria-labelledby", "svc-" + i);
  }
  items.forEach((b, i) => b.addEventListener("click", () => {
    show(i);
    history.replaceState(null, "", "#s" + (i + 1));
  }));
  list.addEventListener("keydown", (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const cur = items.findIndex((b) => b.classList.contains("active"));
    const n = (cur + keys[e.key] + items.length) % items.length;
    items[n].focus();
    show(n);
  });
  const fromHash = () => {
    const m = location.hash.match(/^#s([1-6])$/);
    return m ? Number(m[1]) - 1 : 0;
  };
  show(fromHash());
  window.addEventListener("hashchange", () => show(fromHash()));
}
