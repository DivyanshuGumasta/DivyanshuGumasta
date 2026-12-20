# Divyanshu Gumasta — Portfolio

An immersive, scroll-driven 3D portfolio. Moving through the page floats a camera along a planned path through a foggy, monolithic world; artefacts and projects are revealed progressively. Alongside the experimental experience, everything remains readable and navigable as conventional HTML.

## Run locally

No build step. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Structure

| File | Role |
|------|------|
| `index.html` | All portfolio content as real, readable HTML (5 stages) |
| `style.css` | Atmosphere, responsive layout, overlays, reduced-motion rules |
| `data.js` | Portfolio content data — intentionally separated from visuals |
| `world.js` | The Three.js world and scroll-driven camera path |
| `app.js` | Scroll orchestration, navigation, object interactions, overlays |
| `AGENTS.md` | Persistent creative vision and design principles for future sessions |

Architecture: **content is independent of representation**. Projects are defined in `data.js` and rendered as HTML cards + case-study overlays; the same content can later be shown as a floating screen, a book, or any other metaphor without rewriting it.

## Stages

1. **Entrance** — a large, mysterious monolithic presence in fog; name and role revealed.
2. **Archive** — floating artefacts: a pocket watch (professional timeline), a field book (lab tools), an old screen (gateway to work).
3. **Work** — selected projects with full case studies.
4. **About** — education, technical skills, recognition.
5. **Contact** — email, GitHub, LinkedIn.

## Design notes

- Restrained palette: charcoal, deep black, stone, ash grey, muted silver, brass accents.
- Cinematic fog, dust particles, drifting debris, monolithic structures — no neon cyberpunk or generic nebulae.
- Scroll easing moves the *camera* through locations, not just past sections.
- Objects are shortcuts, never required — conventional scroll and nav always work.
- `prefers-reduced-motion` and a no-WebGL CSS fallback are supported.

## Content

Divyanshu Gumasta · Software Developer | AI/ML · B.Tech CST (Honours, AI/ML), Shri Shankaracharya Professional University (2024–2028).

Projects: MonsoonCast, LPG Agency Management Software, Lab Report Tools, FieldMitra (Figma Makethon, NIT Raipur — 1st place), Hand-Gesture Recognition (2nd place).

Contact: divyanshugumasta4933@gmail.com · [GitHub](https://github.com/DivyanshuGumasta) · [LinkedIn](https://www.linkedin.com/in/divyanshu-gumasta-aba512332/)

## Deploy

Repository: `https://github.com/DivyanshuGumasta/DivyanshuGumasta.git`

This is a **project site** (repo name ≠ `username.github.io`). In the repository Settings → Pages, set Source to **Deploy from a branch → main / (root)**. Site URL: `https://DivyanshuGumasta.github.io/DivyanshuGumasta/`
