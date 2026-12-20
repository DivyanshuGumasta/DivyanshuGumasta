/**
 * data.js — Portfolio content, intentionally separated from all visual/scene code.
 * Change how a project is represented without touching its content, and vice versa.
 */
window.PORTFOLIO = {
  identity: {
    name: "Divyanshu Gumasta",
    role: "Software Developer | AI/ML",
    email: "divyanshugumasta4933@gmail.com",
    github: "https://github.com/DivyanshuGumasta",
    linkedin: "https://www.linkedin.com/in/divyanshu-gumasta-aba512332/"
  },

  timeline: [
    {
      date: "2024 — 2028",
      title: "B.Tech Computer Science & Technology (Honours)",
      detail: "Specialisation in AI/ML · Shri Shankaracharya Professional University"
    },
    {
      date: "Ongoing",
      title: "MonsoonCast — Rainfall Forecasting for Farmers",
      detail: "30-day forecasting system with a 0.05° grid and interactive Leaflet map"
    },
    {
      date: "Nov — Dec 2026",
      title: "LPG Agency Management Software",
      detail: "Freelance offline-first Windows desktop application"
    },
    {
      date: "Recognition",
      title: "FieldMitra — Figma Makethon, NIT Raipur",
      detail: "Overall first place · mobile-first census fieldwork system"
    },
    {
      date: "Recognition",
      title: "Hand-Gesture Recognition",
      detail: "Second place, model competition · Arduino / Python / OpenCV"
    }
  ],

  labTools: {
    kicker: "Artefact / The Field Book",
    title: "Lab Report Tools",
    subtitle: "A student web toolkit that reduces repetitive laboratory report preparation.",
    sections: [
      {
        heading: "PDF cropping",
        body: "Crop PDFs with overlapping crop boxes — select overlapping regions efficiently before printing."
      },
      {
        heading: "Mixed printing layouts",
        body: "Flexible layouts that mix PDF content with embedded images for lab reports."
      },
      {
        heading: "Automated documents",
        body: "Generates college-format front pages, certificates and indexes automatically."
      },
      {
        heading: "Real use",
        body: "Shared with students at college and used heavily around submission periods."
      }
    ]
  },

  projects: {
    monsooncast: {
      kicker: "Case study / 01",
      title: "MonsoonCast",
      subtitle: "30-day rainfall forecasting for farmers",
      sections: [
        {
          heading: "The problem",
          body: "Farmers need lead time on rainfall — not just whether it will rain today, but how the season will unfold across a region."
        },
        {
          heading: "Approach",
          body: "A 0.05-degree spatial grid with four weekly gradient-boosted classifiers, each specialised for a different forecast lead time."
        },
        {
          heading: "Interface",
          body: "An interactive Leaflet map visualises rainfall, onset, break and revival probabilities, with rule-based crop advice and multilingual messages in more than 10 languages."
        }
      ],
      stack: ["Python", "gradient boosting", "JavaScript", "Leaflet", "Apache Cordova"]
    },
    "lpg-agency": {
      kicker: "Case study / 02",
      title: "LPG Agency Management Software",
      subtitle: "Offline-first Windows desktop application · Nov–Dec 2026",
      sections: [
        {
          heading: "Scope",
          body: "Independently developed a complete offline-first desktop application for an LPG agency."
        },
        {
          heading: "Features",
          body: "Sales, purchases, customer and supplier ledgers; cylinder inventory and refundable deposits; FIFO stock costing and GST-aware billing; PDF invoices with UPI QR codes and digital signatures; backup and restore."
        },
        {
          heading: "Delivery",
          body: "Packaged as a Windows installer for direct use."
        }
      ],
      stack: ["Python", "Flask", "SQLite", "HTML", "CSS", "JavaScript", "Waitress", "PyWebView", "PyInstaller", "NSIS"]
    },
    fieldmitra: {
      kicker: "Case study / 03",
      title: "FieldMitra",
      subtitle: "Overall first place · Figma Makethon, NIT Raipur",
      sections: [
        {
          heading: "Purpose",
          body: "A mobile-first census fieldwork system designed for enumerators and supervisors working in the field."
        },
        {
          heading: "Features",
          body: "Enumerator and supervisor roles; offline data entry with synchronisation and conflict handling; GPS-based map tracking; digital questionnaires; and supervisor review workflows."
        }
      ],
      stack: ["mobile-first", "offline sync", "conflict handling", "GPS tracking", "questionnaires"]
    }
  }
};
