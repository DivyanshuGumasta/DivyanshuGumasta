/**
 * app.js — Navigation, scroll orchestration and object interactions.
 * Reads content from window.PORTFOLIO (data.js) and drives window.World (world.js).
 */
(function () {
  "use strict";

  const D = window.PORTFOLIO;
  const overlayHost = document.getElementById("overlayHost");
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const scrollHint = document.getElementById("scrollHint");
  const sections = Array.from(document.querySelectorAll(".stage"));
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  let lastFocused = null;

  /* ---------- Scroll → camera path + progress ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (window.World) window.World.setScrollProgress(p);
      if (progressFill) progressFill.style.height = (p * 160) + "px";
      if (scrollHint) scrollHint.classList.toggle("hidden", window.scrollY > 80);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Active section / nav / label ---------- */
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        const index = sections.indexOf(entry.target) + 1;
        navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
        if (progressLabel) {
          progressLabel.textContent = String(index).padStart(2, "0") + " / " + String(sections.length).padStart(2, "0");
        }
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
  sections.forEach(s => sectionObserver.observe(s));

  /* ---------- Overlay helpers ---------- */
  function openOverlay(html) {
    lastFocused = document.activeElement;
    overlayHost.innerHTML = '<div class="overlay-panel">' + html + '</div>';
    overlayHost.hidden = false;
    document.body.style.overflow = "hidden";
    if (window.World) window.World.pulseFocus();
    const close = overlayHost.querySelector(".overlay-close");
    if (close) close.focus();
  }
  function closeOverlay() {
    overlayHost.hidden = true;
    overlayHost.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function closeBtn() {
    return '<button class="overlay-close" aria-label="Close">&times;</button>';
  }
  overlayHost.addEventListener("click", (e) => {
    if (e.target === overlayHost || e.target.closest(".overlay-close")) closeOverlay();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlayHost.hidden) closeOverlay();
  });

  /* ---------- Timeline (from data.js) ---------- */
  function openTimeline() {
    const events = (D.timeline || []).map(t =>
      '<div class="tl-event"><span class="tl-date">' + t.date + '</span>' +
      '<h3>' + t.title + '</h3><p>' + t.detail + '</p></div>'
    ).join("");
    openOverlay(
      closeBtn() +
      '<span class="overlay-kicker">Artefact / The Pocket Watch</span>' +
      '<h2>Professional &amp; academic timeline</h2>' +
      '<p class="overlay-sub">A record of the journey — education, projects and recognition.</p>' +
      '<div class="timeline">' + events + '</div>'
    );
  }

  /* ---------- Lab tools ---------- */
  function openLabTools() {
    const L = D.labTools;
    const parts = (L.sections || []).map(s =>
      '<div class="cs-section"><h3>' + s.heading + '</h3><p>' + s.body + '</p></div>'
    ).join("");
    openOverlay(
      closeBtn() +
      '<span class="overlay-kicker">' + L.kicker + '</span>' +
      '<h2>' + L.title + '</h2><p class="overlay-sub">' + L.subtitle + '</p>' + parts
    );
  }

  /* ---------- Case studies (from data.js) ---------- */
  function openCaseStudy(key) {
    const p = D.projects[key];
    if (!p) return;
    const parts = (p.sections || []).map(s =>
      '<div class="cs-section"><h3>' + s.heading + '</h3><p>' + s.body + '</p></div>'
    ).join("");
    const stack = (p.stack || []).map(s => '<span>' + s + '</span>').join("");
    openOverlay(
      closeBtn() +
      '<span class="overlay-kicker">' + p.kicker + '</span>' +
      '<h2>' + p.title + '</h2><p class="overlay-sub">' + p.subtitle + '</p>' +
      parts + '<div class="cs-stack">' + stack + '</div>' +
      '<p class="overlay-note">This is the written case study. Visual representation can be reimagined without changing this content.</p>'
    );
  }

  /* ---------- Object interactions ---------- */
  function bindActivator(el, handler) {
    if (!el) return;
    el.addEventListener("click", handler);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(); }
    });
  }

  bindActivator(document.getElementById("pocketWatch"), openTimeline);
  bindActivator(document.getElementById("fieldBook"), openLabTools);
  bindActivator(document.getElementById("projectsScreen"), () => {
    document.getElementById("work").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll("[data-project-link]").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openCaseStudy(link.getAttribute("data-project-link"));
    });
  });

  /* ---------- Init ---------- */
  if (window.World) window.World.init();
  onScroll();
})();
