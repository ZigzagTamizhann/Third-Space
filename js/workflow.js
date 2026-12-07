/* =========================================================
   THIRDSPACE — workflow.js — workflow page: 7-stage stepper (needs common.js)
   ========================================================= */

const FLOW = [
  { name: "3D BIM", inc: "Develop a structured digital model", out: "3D model and model data" },
  { name: "Model QA", inc: "Review model quality and identify clashes", out: "Model checking / issue report" },
  { name: "Quantities", inc: "Extract key construction quantities", out: "Quantity take-off schedule" },
  { name: "4D BIM", inc: "Link model elements with schedule activities", out: "Construction sequence simulation" },
  { name: "5D BIM", inc: "Connect quantities with cost information", out: "Cost estimate and analysis" },
  { name: "Monitoring", inc: "Connect sensor readings with model elements", out: "Monitoring dashboard / visualisation" },
  { name: "Handover", inc: "Organise model and asset information", out: "Digital handover package" },
];

onReady(() => run(initFlow, "flowTrack"));

function initFlow() {
  const track = document.getElementById("flowTrack");
  const detail = document.getElementById("flowDetail");
  const count = document.getElementById("flowCount");
  let cur = 0;

  track.innerHTML = FLOW.map((f, i) =>
    `<button class="flow-step" role="tab" data-i="${i}" aria-selected="false"><span class="node">${String(i + 1).padStart(2, "0")}</span><span class="lbl">${f.name}</span></button>`
  ).join("");
  const steps = [...track.children];

  function show(i) {
    cur = (i + FLOW.length) % FLOW.length;
    steps.forEach((b, k) => {
      b.classList.toggle("active", k === cur);
      b.classList.toggle("done", k < cur);
      b.setAttribute("aria-selected", String(k === cur));
    });
    const f = FLOW[cur];
    detail.innerHTML = `<div class="svc-anim">
        <p class="k">Stage ${cur + 1}</p>
        <h3>${f.name}</h3>
        <p class="v">${f.inc}</p>
      </div>
      <div class="out svc-anim">
        <p class="k">Potential output</p>
        <p class="v">${f.out}</p>
      </div>`;
    count.textContent = `${cur + 1} / ${FLOW.length}`;
    steps[cur].scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }

  steps.forEach((b, i) => b.addEventListener("click", () => show(i)));
  document.getElementById("flowPrev").addEventListener("click", () => show(cur - 1));
  document.getElementById("flowNext").addEventListener("click", () => show(cur + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { show(cur + 1); steps[cur].focus(); }
    if (e.key === "ArrowLeft") { show(cur - 1); steps[cur].focus(); }
  });
  // first render without scrolling the page
  steps[0].classList.add("active");
  const f = FLOW[0];
  detail.innerHTML = `<div><p class="k">Stage 1</p><h3>${f.name}</h3><p class="v">${f.inc}</p></div><div class="out"><p class="k">Potential output</p><p class="v">${f.out}</p></div>`;
  steps[0].setAttribute("aria-selected", "true");
}
