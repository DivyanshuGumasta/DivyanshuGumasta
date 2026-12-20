(function () {
  "use strict";

  const data = window.PORTFOLIO;
  const world = window.World;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = Array.from(document.querySelectorAll(".chapter"));
  const progressBar = document.getElementById("scroll-progress");
  const headerLinks = Array.from(document.querySelectorAll(".main-nav a"));
  let activeSection = 0;
  let ticking = false;

  function renderProject(key) {
    if (!data || !data.projects[key]) return;
    const project = data.projects[key];
    const panel = document.getElementById("project-detail");
    const activeTab = document.querySelector(`[data-project="${key}"]`);
    if (!panel || !activeTab) return;

    document.querySelectorAll(".project-tab").forEach((tab) => {
      const active = tab === activeTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", activeTab.id);
    document.getElementById("project-kicker").textContent = project.kicker;
    document.getElementById("project-kind").textContent = project.kind;
    document.getElementById("project-title").textContent = project.title;
    document.getElementById("project-subtitle").textContent = project.subtitle;
    const description = document.getElementById("project-description");
    description.replaceChildren(...project.paragraphs.map((paragraph) => {
      const p = document.createElement("p"); p.textContent = paragraph; return p;
    }));
    const stack = document.getElementById("project-stack");
    stack.replaceChildren(...project.stack.map((item) => {
      const span = document.createElement("span"); span.textContent = item; return span;
    }));
    const art = panel.querySelector(".project-art");
    art.className = `project-art art-${project.art}`;
    art.innerHTML = artMarkup(project.art, project.number);
  }

  function artMarkup(kind, number) {
    const shapes = {
      rain: '<span class="art-orbit orbit-one"></span><span class="art-orbit orbit-two"></span><span class="art-core"></span><span class="art-rainline"></span>',
      mechanical: '<span class="art-gear gear-one"></span><span class="art-gear gear-two"></span><span class="art-core"></span><span class="art-rainline"></span>',
      documents: '<span class="art-sheet sheet-one"></span><span class="art-sheet sheet-two"></span><span class="art-sheet sheet-three"></span><span class="art-core"></span>',
      map: '<span class="art-mapline mapline-one"></span><span class="art-mapline mapline-two"></span><span class="art-pin"></span><span class="art-core"></span>',
      gesture: '<span class="art-hand"><i></i><i></i><i></i><i></i><i></i></span><span class="art-orbit orbit-one"></span><span class="art-core"></span>'
    };
    return `${shapes[kind] || shapes.rain}<span class="art-caption">FIELD / ${number}</span>`;
  }

  function setupProjects() {
    document.querySelectorAll(".project-tab").forEach((tab) => {
      tab.addEventListener("click", () => renderProject(tab.dataset.project));
      tab.addEventListener("keydown", (event) => {
        if (!["ArrowDown","ArrowUp","Home","End"].includes(event.key)) return;
        event.preventDefault();
        const tabs = Array.from(document.querySelectorAll(".project-tab"));
        const index = tabs.indexOf(tab);
        const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        tabs[next].click();
      });
    });
    renderProject("monsooncast");
  }

  function updateScroll() {
    const maxScroll = Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    const progress = Math.max(0,Math.min(1,window.scrollY/maxScroll));
    if (progressBar) progressBar.style.width = `${progress*100}%`;

    const viewportCenter = window.innerHeight*.5;
    let closest = 0, closestDistance = Infinity;
    sections.forEach((section,index) => {
      const rect = section.getBoundingClientRect();
      const distance = Math.abs((rect.top+rect.height*.5)-viewportCenter);
      if (distance < closestDistance) { closestDistance = distance; closest = index; }
    });
    if (closest !== activeSection) {
      activeSection = closest;
      headerLinks.forEach((link) => {
        const active = link.hash === `#${sections[closest].id}`;
        link.classList.toggle("is-current",active);
      });
    }
    if (world && world.setProgress) world.setProgress(progress);
    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) { window.requestAnimationFrame(updateScroll); ticking = true; }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupProjects();
    let started = false;
    if (world && typeof world.init === "function") started = world.init();
    const loading = document.getElementById("loading-mark");
    window.setTimeout(() => { if (loading) loading.classList.add("is-hidden"); }, started ? 700 : 100);
    updateScroll();
  });

  window.addEventListener("scroll",requestScrollUpdate,{passive:true});
  window.addEventListener("resize",requestScrollUpdate,{passive:true});
  window.addEventListener("load",() => {
    const loading = document.getElementById("loading-mark");
    if (loading) loading.classList.add("is-hidden");
  },{once:true});

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-in-view");
      });
    },{threshold:.12});
    sections.forEach((section) => observer.observe(section));
  } else {
    sections.forEach((section) => section.classList.add("is-in-view"));
  }
})();