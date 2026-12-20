# AGENTS.md — Portfolio Website

## Creative Vision

This is an immersive 3D portfolio website that invites visitors to enter an unfamiliar, atmospheric world and gradually discover the person and work behind it. The experience feels like floating through a carefully composed environment in a vacuum of space, with layers of fog, dust, and monolithic structures revealing professional identity and projects in stages.

## Atmosphere & Visual Direction

- **Palette**: Charcoal, deep black, stone, ash grey, muted silver, subtle metallic accents (warm brass/aged gold for significant objects)
- **Elements**: Large solid structures, drifting dust/particles, suspended fog layers, cinematic lighting, strong depth perception
- **Inspiration**: Myst-like grey fog atmosphere (conceptual, not reproductions)
- **Avoid**: Neon cyberpunk, excessive gradients, excessive glow, generic AI styling
- **Physicality**: Materiality, fog, dust, carefully composed environments over generic nebulae/galaxies
- **Scale**: Sense of mystery and isolation — encountering something incomprehensible

## Navigation Philosophy

### Scroll-Driven Camera

- Scrolling moves the camera through the world along a planned path
- Smooth, intentional easing — user travels through locations, not just past sections
- Progressively reveals new objects, environments, and content
- Never hijacks browser scrolling in an unusable way
- Respects `prefers-reduced-motion` — instant scroll or reduced animation

### Object Interaction

- Clickable objects open sections, trigger animations, focus camera, or reveal information
- Offer shortcuts for direct exploration
- **Never** force visitors to discover clickable objects to understand/navigate
- Clear visual navigation, visible scroll hints, section indicators, conventional controls
- Must remain accessible via keyboard and touch

## Stage Structure

### Stage 1: The Entrance
- Atmospheric 3D opening environment
- Visitor faces a large mysterious presence/structure floating in foggy space
- Name and professional identity displayed
- Subtle navigation hint: "Scroll down to journey through the world ahead"

### Stage 2: The Archive
- Floating objects/artefacts including an antique pocket watch
- Clicking the pocket watch opens an interactive timeline of professional/academic journey
- Other objects: field book, projects screen
- Visual navigation back/forth between stages

### Stage 3: The Work
- Projects presented through a visual metaphor
- At least one real project with meaningful description and detail route
- Demonstrates 3D environment transitioning to other visual styles
- Remaining sections can be conventional for now

**Creative freedom**: Different sections may use different presentation styles. Transitions between styles must feel intentional and gradual — avoid abrupt shifts between unrelated aesthetics.

## Professional Usability (Critical)

Despite experimental design, this is a professional portfolio. Must be usable by recruiters/employers without struggle:

- **Identity & focus**: Clearly readable HTML text, not embedded in 3D
- **Projects & details**: Discoverable and readable
- **Technical skills**: Presented in HTML text
- **Education & achievements**: Clearly stated
- **GitHub & LinkedIn**: Prominent links
- **Contact email**: Visible and functional

### Requirements

- Support mobile devices with appropriate 2D/simplified fallback
- Respect `prefers-reduced-motion` preferences
- Loading performance must not be sacrificed for visual effects
- Keyboard navigable
- Touch friendly

## Architecture Principles

- **Content ↔ Scene separation**: Portfolio content is separate from 3D scene visual configuration. Projects can be represented differently without rewriting content.
- **Progressive enhancement**: 3D is the enhancement; 2D/content-first is the baseline
- **No forced dependencies**: Avoid unnecessary packages; prefer minimal, maintainable code
- **Procedural/programmatic visuals**: Prefer self-created elements over downloaded copyrighted assets
- **Flexible styling**: New references and feedback may change art direction — treat specifications as evolving

## Performance & Accessibility

- Monitor bundle size; avoid large frameworks unless necessary
- Test with `prefers-reduced-motion` media query
- Ensure keyboard navigation works through all sections
- Provide text alternatives for essential information
- Mobile-first responsive design
- Image and asset optimization

## Project Layout & Conventions

| File | Role |
|------|------|
| `index.html` | All portfolio content as real, readable HTML text (5 stages) |
| `style.css` | Atmosphere, layout, overlays, responsive + reduced-motion rules |
| `data.js` | `window.PORTFOLIO` — all project/timeline content, no visuals |
| `world.js` | Three.js world + scroll-driven camera path (`window.World`) |
| `app.js` | Scroll orchestration, nav state, object interactions, overlays |

**Rule:** When changing what a project says, edit `data.js` / `index.html`. When changing how something looks or is represented in 3D, edit `world.js` / `style.css`. Never mix the two. The Three.js and GSAP libraries load from CDN — no bundler, no `node_modules`, no build step.

## Verified Commands

```bash
# Serve locally (no install, no build step)
python3 -m http.server 8080
# open http://localhost:8080

# Syntax-check all JavaScript
node --check data.js && node --check world.js && node --check app.js

# Deployment: repo Settings -> Pages -> Deploy from a branch -> main / (root)
# Project site URL: https://DivyanshuGumasta.github.io/DivyanshuGumasta/
```

*(Three.js 0.160.0 and GSAP 3.12.2 are loaded from cdnjs — both verified reachable.)*

## Iterative Development Philosophy

This is a long-term creative project. The initial implementation is a baseline, not the final design.

- Do not over-engineer or attempt to invent the entire finished experience immediately
- Make thoughtful design decisions and keep the system flexible for substantial visual changes later
- Future sessions will provide additional visual references, Pinterest boards, screenshots, and feedback
- Treat these AGENTS.md principles as continuing design guidelines, not immutable specifications
- New references may change the art direction — stay flexible

## Current Content

- **Name**: Divyanshu Gumasta
- **Role**: Software Developer | AI/ML
- **Education**: B.Tech Computer Science & Technology (Honours), AI/ML specialisation, Shri Shankaracharya Professional University (2024–2028)
- **Projects**: MonsoonCast, LPG Agency Management Software, Lab Report Tools, FieldMitra, Hand-Gesture Recognition
- **Contact**: divyanshugumasta4933@gmail.com
- **GitHub**: https://github.com/DivyanshuGumasta
- **LinkedIn**: https://www.linkedin.com/in/divyanshu-gumasta-aba512332/
