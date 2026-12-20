/**
 * app.js — Environment prototype initialisation.
 * This task focuses exclusively on the opening fantasy environment.
 * No portfolio sections, timeline, project cards, or interactions are wired.
 * See world.js for the Three.js scene; data.js is intentionally not referenced
 * in this task scope.
 */
(function () {
  "use strict";

  const World = window.World;
  if (!World || typeof World.init !== "function") return;

  // Initialise the scene once on DOM ready
  document.addEventListener("DOMContentLoaded", () => {
    World.init();
  });

  // Handle window resize to keep the canvas filled
  window.addEventListener("resize", () => {
    if (World && World.camera) {
      World.camera.aspect = window.innerWidth / window.innerHeight;
      World.camera.updateProjectionMatrix();
    }
    if (World && World.renderer) {
      World.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  });
})();
