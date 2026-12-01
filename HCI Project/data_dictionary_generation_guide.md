# Data Dictionary & Synthetic Dataset Specification
**Project:** Project 14 — Museum & Cultural Heritage Guide  
**Dataset Size:** 105 Synthetic Records (`EX-001` through `EX-105`)  
**Generation Script:** `data.js` (`generateMuseumDataset()`)  
**Persistence:** Browser `localStorage` (`nhm_guide_state_v1_exhibits`)

---

## 1. Ethical & Data Provenance Statement
All museum artifacts, accession numbers, gallery coordinates, and conservation statuses in this repository are **synthetic records created for academic HCI evaluation**. No real personal data, visitor tracking logs, or live institutional APIs are used. Simulated audio playback and venue availability are explicitly labeled in the user interface.

---

## 2. Schema Definition (`Exhibit` Object)

| Field Name | Data Type | Required | Constraints / Allowed Values | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String` | Yes | Format: `EX-001` to `EX-105` | Unique primary identifier for each cultural artifact. |
| `title.en` | `String` | Yes | Non-empty string | English title of the exhibit. |
| `title.ur` | `String` | Yes | Non-empty RTL string | Urdu translation of the exhibit title for bilingual toggling. |
| `era` | `String` | Yes | e.g., `"2nd Century CE"`, `"c. 2200 BCE"` | Historical period or estimated date of origin. |
| `wing` | `String` | Yes | `"North Wing"`, `"East Wing"`, `"West Wing"`, `"South Gallery"` | Physical gallery location inside the museum. |
| `floor` | `Number` | Yes | `1` or `2` | Building floor level used by the indoor map renderer. |
| `coords.x` | `Number` | Yes | `60` to `690` (Canvas pixels) | X-coordinate on the 2D floor plan canvas. |
| `coords.y` | `Number` | Yes | `60` to `400` (Canvas pixels) | Y-coordinate on the 2D floor plan canvas. |
| `stepFree` | `Boolean` | Yes | `true` or `false` | Indicates wheelchair/step-free access (`South Gallery` is `false` due to 3 mezzanine steps). |
| `status` | `String` | Yes | `"open"` or `"closed"` | Current display status (~6% of generated records default to `"closed"`). |
| `closedReason` | `String` | Conditional | Required if `status === "closed"` | Explains why the artifact is off-display (e.g., pigment conservation). |
| `durationMins` | `Number` | Yes | Integer (`5` to `11`) | Estimated viewing/listening time used by the Tour Builder engine. |
| `tags` | `Array<String>` | Yes | 3–4 keywords | Topic, material, and period tags for search and recommendation scoring. |
| `transcript.en` | `String` | Yes | Non-empty narrative | Full English story and spoken-narration transcript. |
| `transcript.ur` | `String` | Yes | Non-empty RTL narrative | Full Urdu narrative and transcript. |
| `audioDescription` | `String` | Yes | Non-empty visual description | Detailed visual/tactile description (material, dimensions, relief) for blind/low-vision visitors. |
| `captions` | `String` | Yes | Timestamped text (`[00:00]`) | Synchronized caption track for deaf/hard-of-hearing visitors. |
| `citation` | `String` | Yes | Non-empty provenance string | Historical archive reference and accession ID. |

---

## 3. Gallery Wing Spatial Lookup (`MUSEUM_WINGS`)

| Wing Name | Floor | Anchor Coordinates `(x, y)` | Step-Free Access | Distance from Entrance |
| :--- | :--- | :--- | :--- | :--- |
| North Wing | 1 | `(180, 140)` | Yes (Level access) | ~35 meters |
| East Wing | 1 | `(560, 140)` | Yes (Level access) | ~55 meters |
| West Wing | 2 | `(180, 310)` | Yes (Accessible Lift) | ~80 meters |
| South Gallery | 2 | `(560, 310)` | No (3 steps; tactile kiosk at Lift Lobby) | ~95 meters |

---

## 4. How to Regenerate or Export Data
1. Open the application in a browser and switch the **Role** dropdown to **Museum Curator**.
2. Open **5. Curator Studio** and click **Reset Synthetic Dataset (105 Records)** to restore the clean baseline in `localStorage`.
3. To inspect raw JSON in the browser console (`F12`), run:
   ```javascript
   JSON.parse(localStorage.getItem("nhm_guide_state_v1_exhibits"))
   ```