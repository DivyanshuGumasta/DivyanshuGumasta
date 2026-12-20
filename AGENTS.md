# Portfolio — Creative and Engineering Direction

## Intent

Build a professional portfolio that feels like entering a mysterious world, rather than a conventional webpage decorated with a 3D background. The environment should be memorable, but recruiters must still be able to find the work, skills, education, and contact details without solving a puzzle.

## Visual language

- Deep charcoal, ash, stone, muted silver, and restrained aged-brass highlights.
- Vast negative space and strong scale: ancient monumental architecture, broken bridges, floating stone, a distant celestial body, and layered grey fog.
- The first scene has a substantial weathered stone table in the foreground, with a recognisable antique pocket watch and a closed book resting on it.
- The scene should feel physically composed, not like random procedural primitives scattered in a starfield.
- Avoid neon, saturated galaxy gradients, generic glassmorphism, oversized UI, excessive bloom, and stock imagery.
- Typography is restrained: expressive serif moments paired with a legible sans and small monospaced labels.

## Experience principles

- The world is the setting; content stays real HTML text.
- Scrolling is the primary, discoverable way to move through the experience. Objects may become shortcuts, but must never be required to find information.
- Project presentation should feel editorial and deliberate, not a generic grid of rounded cards.
- Creative metaphors can change between iterations. Do not treat any prototype as a permanent visual specification.
- Keep the opening table, watch, and book as environmental artefacts; future interactions should add meaning rather than turn them into decorative buttons.

## Professional usability

- Make the name, role, projects, technical toolkit, education/recognition, and email/social links easy to locate.
- Use semantic headings, landmarks, real anchors, visible focus states, and keyboard-operable controls.
- Respect \`prefers-reduced-motion\`; support touch and small screens.
- A no-WebGL state must still leave the portfolio readable and navigable.
- Do not fabricate metrics, clients, employment, project URLs, or outcomes. Distinguish working software from prototypes and competition concepts.

## Architecture

| File | Responsibility |
|---|---|
| \`index.html\` | Semantic content structure and navigation |
| \`style.css\` | Page layout and visual treatment |
| \`data.js\` | Project content and metadata |
| \`world.js\` | Three.js scene and camera composition only |
| \`app.js\` | UI behaviour and scroll orchestration |

No build step is required. Keep the scene procedural unless a real asset materially improves the result and licensing is clear. Keep dependencies minimal.

## Local verification

\`\`\`bash
python3 -m http.server 8080
node --check data.js && node --check world.js && node --check app.js
\`\`\`

The live project site is \`https://divyanshugumasta.github.io/DivyanshuGumasta/\`.
