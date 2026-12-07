/* =========================================================
   THIRDSPACE — common.js — shared on every page: header, mobile menu, active link, scroll reveal, footer year
   ========================================================= */

const $ = (id) => document.getElementById(id);
const run = (fn, needId) => { if (needId && !$(needId)) return; try { fn(); } catch (e) { console.error(fn.name, e); } };
const onReady = (cb) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", cb) : cb();

onReady(() => {
  run(initHeader, "header");
  run(initMobileNav, "navToggle");
  run(initActiveLinks);
  run(initReveal);
  if ($("year")) $("year").textContent = new Date().getFullYear();
});

function initHeader() {
  const header = document.getElementById("header");
  const bar = document.getElementById("progress");
  const toTop = document.getElementById("toTop");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 40);
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function initMobileNav() {
  const header = document.getElementById("header");
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  const set = (open) => {
    toggle.classList.toggle("open", open);
    links.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => set(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
}

function initActiveLinks() {
  // works for /about, /about.html and ./about.html
  const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const target = a.getAttribute("href").split("/").pop().replace(/\.html$/, "");
    if (target === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return items.forEach((el) => el.classList.add("in"));
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sib = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = Math.min(Math.max(0, sib.indexOf(el)) * 70, 350) + "ms";
      el.classList.add("in");
      io.unobserve(el);
    }),
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}
