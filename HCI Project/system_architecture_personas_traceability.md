# Architecture, Personas, Scenarios & Requirements Traceability
**Project:** Project 14 — Museum & Cultural Heritage Guide

---

## 1. System Architecture & Module Data Flow

```text
+-------------------------------------------------------------------+
|                        index.html + style.css                     |
|  Semantic Views: Explore | Guided Tour | Indoor Map | Saved | Cur |
|  Global Modes: Role Switch | EN/UR RTL | Quiet Mode | High Contrast|
+---------------------------------+---------------------------------+
                                  |
                 DOM Events & ARIA Live Announcements
                                  |
                                  v
+-------------------------------------------------------------------+
|                              app.js                               |
|  - MuseumEngine (Filter, Weighted Tour Scorer, Alt-Exhibit Finder)|
|  - Guided Tour & Playback State Machine (stopped/playing/paused)  |
|  - Curator Validation & Undo/Recovery Controller                  |
|  - Automated Unit Test Runner (runAutomatedTests)                 |
+----------------+---------------------------------+----------------+
                 |                                 |
    Reads/Writes JSON                 Passes Floor, Zoom, Waypoints
                 v                                 v
+---------------------------------+ +-------------------------------+
|    data.js & localStorage       | |          graphics.js          |
|  - 105 Synthetic Exhibits       | |  - MuseumFloorPlanRenderer    |
|  - Bilingual EN/UR Narratives   | |  - HTML5 Canvas 2D Context    |
|  - Transcripts, Captions, AD    | |  - translate() / scale()      |
|  - User State & Saved Itinerary | |  - Reduced-Motion Pulse Loop  |
+---------------------------------+ +-------------------------------+
```

### What is Simulated vs. Real
* **Real:** Search/filtering engine, weighted tour builder, state machine, `localStorage` persistence, WCAG 2.2 AA styling, RTL layout switching, and HTML5 Canvas 2D procedural rendering.
* **Simulated (Labeled on Screen):** Museum collection records (`105` synthetic artifacts), indoor positioning waypoints (fixed entrance/lift hubs rather than live BLE beacons), and audio narration progress bar.

---

## 2. Personas (4) & Scenarios (6)

1. **Persona P1 — Ayesha (28, Deaf Heritage Enthusiast):** Visits with friends and relies on synchronized captions and complete transcripts rather than audio guides.
2. **Persona P2 — Tariq (64, Low-Vision Visitor):** Uses 200% browser zoom, High Contrast mode, and detailed visual/tactile descriptions of artifact materials and dimensions.
3. **Persona P3 — Sara & Zain (Parents with a Stroller — Step-Free Need):** Have only 30 minutes and need a step-free route avoiding stairs.
4. **Persona P4 — Dr. Kamran (Museum Curator — Extreme/Admin User):** Publishes new exhibit entries, marks fragile manuscripts as closed for conservation, and audits citations.

| Scenario ID | Persona | Scenario Goal | Recovery Path Tested |
| :--- | :--- | :--- | :--- |
| **S1** | Sara & Zain | Build a 30-minute step-free tour for a quick visit. | Filters out South Gallery (3 steps) automatically. |
| **S2** | Ayesha | Read full transcripts and timed captions at a relaxed `0.75x` pace. | Zero reliance on audio output. |
| **S3** | Tariq | Navigate to an exhibit in High Contrast mode at 200% zoom. | Uses step-by-step text directions alongside Canvas map. |
| **S4** | Ayesha | Encounter a closed manuscript (`EX-003`) during a tour. | Uses "Go to Nearest Open Alternative" recovery button. |
| **S5** | Sensory Visitor | Toggle **Quiet Mode** mid-tour when gallery noise becomes overwhelming. | Instantly halts audio and canvas animation while preserving text. |
| **S6** | Dr. Kamran | Add a new artifact to the registry and recover from an accidental publish. | Validation blocks missing Urdu/citations; Undo removes erroneous entry. |

---

## 3. Requirements Traceability Matrix

| Req. ID | User Need | Feature / Screen | Acceptance Criterion | Verification Task |
| :--- | :--- | :--- | :--- | :--- |
| `REQ-01` | Find relevant artifacts quickly | Explore Search & Wing Filter | Returns matching records in $< 100\text{ms}$ across 105 items | `T04`, Usability Task 1 |
| `REQ-02` | Plan a visit within time & mobility limits | Personalized Tour Builder | Total tour time $\le$ selected budget; explains each pick | `T07`, `T08`, Usability Task 1 |
| `REQ-03` | Equivalent non-audio interpretation | Guided Tour Mode Tabs | Transcript, Audio Description, and Captions accessible without audio | `T03`, `T11`, Usability Tasks 3–4 |
| `REQ-04` | Bilingual English & Urdu support | Global Language Toggle (`EN`/`UR`) | Switches UI `dir="rtl"` and displays Urdu titles/narratives | `T02`, Usability Task 6 |
| `REQ-05` | Accessible indoor wayfinding | Canvas Map + Text Directions | Renders floor plan with zoom/pan + step-by-step text table | `T10`, Usability Tasks 2, 4 |
| `REQ-06` | Graceful handling of closed exhibits | Closed Notice + Alternative Finder | Displays conservation reason and 1-click open alternative | `T09`, Usability Task 5 |
| `REQ-07` | Sensory-safe experience (Week 12 CR) | Quiet Mode Toggle | Stops audio & motion immediately without hiding content | Usability Task 7 |
| `REQ-08` | Curator content governance & undo | Curator Studio Form & Alert Banner | Rejects incomplete accessibility metadata; supports 1-click Undo | Usability Task 8 |

---

## 4. Computer Graphics Design Rationale (Part C.3)
* **Why HTML5 Canvas 2D:** Provides crisp, dynamic rendering of architectural rooms, corridor waypoints, and affine zoom transformations (`ctx.translate` + `ctx.scale`) without external heavy libraries.
* **Color & Visual Hierarchy:** Uses high-contrast semantic colors (`#0f766e` entrance, `#1d4ed8` / `#facc15` dashed route polyline, `#15803d` open exhibit, `#b91c1c` closed/non-step-free warning) paired with text labels and icons so meaning is never conveyed by color alone.
* **Misleading Graphic Avoided:** Avoided distorted non-uniform room scaling; all wings are drawn on a consistent coordinate grid with explicit distance metrics (`~35m` to `~95m`) in the companion table.