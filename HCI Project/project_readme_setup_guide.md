# Project 14: Museum & Cultural Heritage Guide
**Course:** Human-Computer Interaction & Computer Graphics (5th Semester — Complex Computing Problem)

---

## 1. Folder Structure
```text
project-14-museum-guide/
├── index.html                      # Semantic, WCAG 2.2 AA accessible UI
├── style.css                       # Responsive layout, High Contrast, Quiet Mode (reduced motion)
├── data.js                         # Synthetic dataset generator (105 bilingual records)
├── graphics.js                     # HTML5 Canvas 2D floor plan & route renderer
├── app.js                          # Core engine, state machine, persistence & 12 unit tests
├── README.md                       # Setup, run, test instructions & disclosures
├── data/
│   └── data_dictionary.md          # Field schema, spatial lookup & provenance rules
├── hurdle-log/
│   └── hurdle_log.md               # 6 semester hurdle entries & Week 12 impact analysis
├── evidence/
│   └── test_and_audit_evidence.md  # Automated test table, WCAG audit & usability tasks
└── docs/
    └── architecture_and_design.md  # Architecture diagram, personas, scenarios & traceability
```

---

## 2. Setup & Run Instructions
1. No build tools, npm packages, or backend servers are required.
2. Open the folder in **VS Code** and launch `index.html` using the **Live Server** extension (or open `index.html` directly in Chrome, Edge, or Firefox).
3. To run the **12 Automated Unit Tests**, open Browser Developer Tools (`F12` → **Console**) and run:
   ```javascript
   runAutomatedTests()
   ```
4. To reset the synthetic 105-record dataset at any time, switch **Role** to **Museum Curator** → **5. Curator Studio** → **Reset Synthetic Dataset (105 Records)**.

---

## 3. Known Limitations
* Indoor coordinates and distances are simulated on a 2D architectural grid rather than live indoor GPS/BLE beacons.
* Audio narration uses a timed progress simulation with synchronized captions and transcripts rather than external MP3 audio files.

---

## 4. Tool & AI Disclosure (Part C.1 & C.7)
* **Tools Used:** HTML5, CSS3, Vanilla JavaScript (ES6+), HTML5 Canvas 2D API, VS Code, Browser DevTools / Lighthouse.
* **AI Assistance Log:** AI assistance was used to scaffold the initial HTML/CSS/JS boilerplate, synthetic artifact templates, and Markdown documentation structure. All requirements, accessibility rules, state transitions, and evaluation evidence were verified and tailored to the Project 14 Complex Computing Problem specification.