/* =========================================================
   THIRDSPACE — Website scripts
   ========================================================= */

/* ---- CONFIG ----
   FORM_ENDPOINT: paste a Formspree / Getform / PHP mail URL here.
   e.g. "https://formspree.io/f/xxxxxxx"  or  "./send.php"
   If left empty, the form opens the visitor's email app instead. */
const FORM_ENDPOINT = "";
const CONTACT_EMAIL = "hello@thirdspace.ehub.pw"; // TODO: real email

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initMobileNav();
  initActiveLinks();
  initReveal();
  initDemoFilter();
  initDashboard();
  initContactForm();
  document.getElementById("year").textContent = new Date().getFullYear();
});

/* ---------- Header shadow + back-to-top ---------- */
function initHeader() {
  const header = document.getElementById("header");
  const toTop = document.getElementById("toTop");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- Mobile nav ---------- */
function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  const close = () => {
    toggle.classList.remove("open");
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = !links.classList.contains("open");
    toggle.classList.toggle("open", open);
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
}

/* ---------- Highlight nav link for current section ---------- */
function initActiveLinks() {
  const navLinks = [...document.querySelectorAll(".nav-links a:not(.btn)")];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        // small stagger for siblings in grids
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 70, 350) + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

/* ---------- Demo filter ---------- */
function initDemoFilter() {
  const chips = document.querySelectorAll(".chip");
  const demos = document.querySelectorAll("#demoGrid .demo");
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const f = chip.dataset.filter;
      demos.forEach((d) => d.classList.toggle("hide", f !== "all" && d.dataset.cat !== f));
    })
  );
}

/* ---------- Simulated monitoring dashboard ---------- */
function initDashboard() {
  const N = 40;
  const tilt = { data: [], base: 0.35, noise: 0.04, min: 0, max: 1.2 };     // degrees
  const moist = { data: [], base: 24, noise: 0.8, min: 10, max: 45 };       // %
  const TILT_WARN = 0.6;
  const MOIST_WARN = 35;

  // seed history
  for (let i = 0; i < N; i++) {
    tilt.data.push(next(tilt, tilt.data[i - 1]));
    moist.data.push(next(moist, moist.data[i - 1]));
  }

  const tiltCanvas = document.getElementById("tiltChart");
  const moistCanvas = document.getElementById("moistChart");
  const tiltVal = document.getElementById("tiltVal");
  const moistVal = document.getElementById("moistVal");
  const statusVal = document.getElementById("statusVal");
  const lastUpd = document.getElementById("lastUpd");

  function next(s, prev) {
    const p = prev ?? s.base;
    // random walk pulled back towards base
    let v = p + (Math.random() - 0.5) * s.noise * 2 + (s.base - p) * 0.08;
    return Math.min(s.max, Math.max(s.min, v));
  }

  function draw(canvas, data, color, warn) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const lo = Math.min(...data, warn) * 0.9;
    const hi = Math.max(...data, warn) * 1.05;
    const x = (i) => (i / (data.length - 1)) * w;
    const y = (v) => h - 4 - ((v - lo) / (hi - lo)) * (h - 8);

    // warning threshold
    ctx.strokeStyle = "rgba(226,169,59,.45)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y(warn));
    ctx.lineTo(w, y(warn));
    ctx.stroke();
    ctx.setLineDash([]);

    // area
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color + "55");
    grad.addColorStop(1, color + "00");
    ctx.beginPath();
    data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // line
    ctx.beginPath();
    data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // last point
    const lv = data[data.length - 1];
    ctx.beginPath();
    ctx.arc(x(data.length - 1) - 2, y(lv), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function render() {
    const t = tilt.data[tilt.data.length - 1];
    const m = moist.data[moist.data.length - 1];
    tiltVal.textContent = t.toFixed(2);
    moistVal.textContent = m.toFixed(1);

    const warn = t > TILT_WARN || m > MOIST_WARN;
    statusVal.textContent = warn ? "Check" : "Normal";
    statusVal.className = "metric-value " + (warn ? "status-warn" : "status-ok");
    lastUpd.textContent = new Date().toLocaleTimeString();

    draw(tiltCanvas, tilt.data, "#1f9d74", TILT_WARN);
    draw(moistCanvas, moist.data, "#e2a93b", MOIST_WARN);
  }

  function tick() {
    tilt.data.push(next(tilt, tilt.data[tilt.data.length - 1]));
    moist.data.push(next(moist, moist.data[moist.data.length - 1]));
    if (tilt.data.length > N) tilt.data.shift();
    if (moist.data.length > N) moist.data.shift();
    render();
  }

  render();

  // only animate while the dashboard is on screen
  let timer = null;
  const dash = document.getElementById("dashboard");
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !timer) timer = setInterval(tick, 1500);
    if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }).observe(dash);

  window.addEventListener("resize", render);
}

/* ---------- Contact form ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const msg = document.getElementById("formMsg");
  const btn = form.querySelector('button[type="submit"]');

  const setMsg = (text, type) => {
    msg.textContent = text;
    msg.className = "form-msg " + (type || "");
  };

  form.querySelectorAll("input, select, textarea").forEach((el) =>
    el.addEventListener("input", () => el.classList.remove("invalid"))
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMsg("");

    // validate
    let valid = true;
    form.querySelectorAll("[required]").forEach((el) => {
      const ok = el.value.trim() !== "" && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      setMsg("Please fill in all required fields with valid details.", "err");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());

    // No endpoint configured → open email client
    if (!FORM_ENDPOINT) {
      const body =
        `Name: ${data.name}\nOrganisation: ${data.organisation}\nEmail: ${data.email}\n` +
        `Phone: ${data.phone || "-"}\nProject type: ${data.project_type}\n\n${data.requirements}`;
      window.location.href =
        `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Website enquiry — " + data.organisation)}` +
        `&body=${encodeURIComponent(body)}`;
      setMsg("Opening your email app to send the enquiry…", "ok");
      return;
    }

    // Endpoint configured → POST
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      setMsg("Thank you! Your enquiry has been sent. We'll get back to you soon.", "ok");
    } catch (err) {
      setMsg(`Sorry, something went wrong. Please email us at ${CONTACT_EMAIL}.`, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Enquiry";
    }
  });
}
