// Year of the Rabbit — small progressive enhancements. The page works without this file.
document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header: hairline once the page scrolls
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
});

// Mark the nav link for the section in view
const links = [...document.querySelectorAll(".site-nav a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((a) => {
      if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => spy.observe(s));

// Fade objects in as they arrive
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("is-in"); reveal.unobserve(entry.target); }
  });
}, { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

// Hero rabbit drifts a little as you scroll
const rabbit = document.querySelector(".hero-rabbit");
if (rabbit && !reduceMotion) {
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY, window.innerHeight);
      rabbit.style.transform = `translate(${-y * 0.06}px, ${-y * 0.12}px)`;
      ticking = false;
    });
  }, { passive: true });
}

// Lightbox for object images
const box = document.querySelector(".lightbox");
const boxImg = box.querySelector("img");
const boxCap = box.querySelector("p");
document.querySelectorAll(".object-img button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const img = btn.querySelector("img");
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    boxCap.textContent = btn.dataset.caption;
    box.showModal();
  });
});
box.querySelector(".close").addEventListener("click", () => box.close());
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
