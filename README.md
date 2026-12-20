# Divyanshu Gumasta — Portfolio

A scroll-led portfolio set inside a procedurally built, atmospheric 3D ruin. The environment is an expressive layer; the portfolio itself remains readable, responsive HTML.

## Run locally

No build step or package installation is needed:

\`\`\`bash
python3 -m http.server 8080
\`\`\`

Open \`http://localhost:8080\`.

## Structure

| File | Purpose |
|---|---|
| \`index.html\` | Accessible page structure and portfolio content |
| \`style.css\` | Typography, layout, responsive states, and project illustrations |
| \`data.js\` | Project copy and metadata, independent of presentation |
| \`world.js\` | Three.js scene, procedural ruins, stone table, watch/book, fog, particles, and camera path |
| \`app.js\` | Navigation, scroll orchestration, and accessible project selector |

Three.js is loaded from a CDN. No bundler, framework, downloaded model, or build step is required. If WebGL is unavailable, the page retains its content and uses a CSS atmosphere instead.

## Experience

- Opening scene: deep cosmos, distant monumental ruins, layered grey fog, a weathered stone table, a pocket watch, and a closed book.
- Scroll moves the camera deeper through the environment while normal page navigation stays available.
- Selected work is presented as an editorial project index. The selector works with mouse, touch, and keyboard.
- About, toolkit, education/recognition, and contact remain real HTML text.
- Mobile layouts simplify the scene and rearrange the content; reduced-motion preferences disable the environmental drift and pointer parallax.

## Deploy

This repository is a GitHub Pages project site. The expected URL is:

\`https://divyanshugumasta.github.io/DivyanshuGumasta/\`
