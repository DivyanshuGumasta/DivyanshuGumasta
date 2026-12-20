/* Portfolio content. Keep project facts here; presentation lives in app.js/style.css. */
window.PORTFOLIO = {
  identity: {
    name: "Divyanshu Gumasta",
    role: "Software developer · AI / ML",
    email: "divyanshugumasta4933@gmail.com",
    github: "https://github.com/DivyanshuGumasta",
    linkedin: "https://www.linkedin.com/in/divyanshu-gumasta-aba512332/"
  },
  projects: {
    monsooncast: {
      number: "01", kicker: "CASE STUDY / 01", kind: "APPLIED MACHINE LEARNING",
      title: "MonsoonCast", subtitle: "30-day rainfall forecasting for farmers",
      art: "rain",
      paragraphs: [
        "Farmers need more than a same-day forecast. MonsoonCast explores how a longer view of rainfall can support decisions across a season.",
        "It uses a 0.05° spatial grid and four weekly gradient-boosted classifiers, with crop advice and multilingual presentation layered over the forecast."
      ],
      stack: ["Python", "Gradient boosting", "Leaflet", "Apache Cordova"]
    },
    "agni-gas": {
      number: "02", kicker: "CASE STUDY / 02", kind: "DESKTOP SOFTWARE",
      title: "Agni Gas", subtitle: "Offline-first LPG agency management",
      art: "mechanical",
      paragraphs: [
        "An independently built Windows application for the day-to-day operations of an LPG agency. It was designed to remain useful without relying on a constant internet connection.",
        "The system brings sales, purchases, customer and supplier ledgers, cylinder inventory, deposits, FIFO stock costing, GST-aware billing, PDF invoices, and backup/restore into one workflow."
      ],
      stack: ["Python", "Flask", "SQLite", "PyWebView", "PyInstaller", "NSIS"]
    },
    "lab-tools": {
      number: "03", kicker: "CASE STUDY / 03", kind: "WEB TOOLKIT",
      title: "Lab Report Tools", subtitle: "Less repetitive work before submission day",
      art: "documents",
      paragraphs: [
        "A student-focused web toolkit created to make routine laboratory report preparation less tedious.",
        "It supports PDF cropping with overlapping crop boxes, mixed PDF/image printing layouts, and the generation of college-format front pages, certificates, and indexes. It has been shared with students and used during submission periods."
      ],
      stack: ["Web development", "PDF tooling", "JavaScript", "HTML / CSS"]
    },
    fieldmitra: {
      number: "04", kicker: "CASE STUDY / 04", kind: "DESIGN / PROTOTYPE",
      title: "FieldMitra", subtitle: "A fieldwork system for enumerators and supervisors",
      art: "map",
      paragraphs: [
        "A mobile-first census fieldwork concept developed for a Figma Makethon at NIT Raipur, where the team received overall first place.",
        "The design brought together digital questionnaires, offline data entry and synchronisation, GPS-based field tracking, and supervisor review workflows."
      ],
      stack: ["Figma", "Mobile-first UX", "Offline workflows", "GPS mapping"]
    },
    gesture: {
      number: "05", kicker: "EXPERIMENT / 05", kind: "COMPUTER VISION",
      title: "Hand-Gesture Recognition", subtitle: "A gesture-driven home-control prototype",
      art: "gesture",
      paragraphs: [
        "A computer-vision experiment using hand gestures as a simple interface for controlling home devices.",
        "The prototype combined Python and OpenCV with Arduino hardware, and included a danger-gesture alert concept using a CCTV feed. It received second place in a model competition."
      ],
      stack: ["Python", "OpenCV", "Arduino", "Computer vision"]
    }
  }
};