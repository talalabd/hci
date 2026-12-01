# Accessibility Audit, Usability Testing & Automated Verification Evidence
**Project:** Project 14 — Museum & Cultural Heritage Guide  
**Standard:** WCAG 2.2 Level AA & ISO 9241-210

---

## 1. Automated Unit Test Suite (`runAutomatedTests()`)
Execute `runAutomatedTests()` in the browser Developer Console (`F12`) to reproduce this verification table:

| Test ID | Test Case Description | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| `T01` | Dataset generation volume check (`generateMuseumDataset()`) | Generates `105` records ($\ge 100$ baseline) | `105` records generated | **PASS** |
| `T02` | Bilingual metadata completeness | Every record has non-empty `title.en` and `title.ur` | All 105 records valid | **PASS** |
| `T03` | Accessibility & citation completeness | Every record has `audioDescription` and `citation` | All 105 records valid | **PASS** |
| `T04` | Keyword search accuracy (`query: "Astrolabe"`) | Returns `EX-002` (Brass Celestial Astrolabe) | `EX-002` returned | **PASS** |
| `T05` | Step-free mobility filter (`stepFreeOnly: true`) | Excludes all `South Gallery` (`stepFree: false`) items | `0` non-step-free items | **PASS** |
| `T06` | Closed-exhibit filter (`hideClosed: true`) | Excludes all records where `status === "closed"` | `0` closed items | **PASS** |
| `T07` | Personalized tour duration budget (`maxMinutes: 30`) | Total tour duration $\le 30$ minutes | `25` minutes ($\le 30$) | **PASS** |
| `T08` | Recommendation explainability rationale | Every tour stop includes a non-empty `explainReason` | Present on all stops | **PASS** |
| `T09` | Closed exhibit recovery (`EX-003`) | `findNearestOpenAlternative()` returns an `"open"` exhibit | Returns open exhibit | **PASS** |
| `T10` | Indoor route waypoint computation | `computeRouteWaypoints()` returns $\ge 2$ waypoints | Returns 2–4 waypoints | **PASS** |
| `T11` | Ethical media default (`defaultState.playbackState`) | Audio playback defaults to `"stopped"` (no autoplay) | `"stopped"` | **PASS** |
| `T12` | Zero-result search resilience | Non-matching query returns empty array `[]` without throwing | `[]` returned cleanly | **PASS** |

---

## 2. WCAG 2.2 AA Accessibility Audit Summary

| Check Area | Tool / Method | Before Fixes | After Fixes | Remaining Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Color Contrast** | Lighthouse / Contrast Checker | Muted gray badges had 3.4:1 contrast | All text $\ge 4.5:1$; High Contrast mode $\ge 7:1$ | Canvas grid lines remain decorative (`1px` subtle) |
| **Keyboard Navigation** | Manual Tab / Shift+Tab Pass | Default browser outline hard to see on blue buttons | `3px solid #d97706` (`:focus-visible`) on all interactive controls | Canvas itself is non-interactive; controls & table are fully focusable |
| **Screen Reader Pass** | NVDA / VoiceOver Check | Tab switches and Quiet Mode toggles lacked spoken confirmation | Added `aria-live="polite"` `#sr-announcer` and `aria-pressed` states | Simulated audio timer updates every 1s visually without spamming `aria-live` |
| **Reflow & Zoom** | Browser DevTools (200% Zoom & 360px Mobile) | Header controls clipped on 360px screens | Responsive flex/grid wrapping with `44px` minimum touch targets | None |
| **Reduced Motion** | OS `prefers-reduced-motion` + Quiet Mode | Canvas destination dot pulsed continuously | Pulse animation stops immediately when reduced motion or Quiet Mode is active | None |

---

## 3. Usability Evaluation Tasks (8 Tasks)
1. **Task 1 (Short Visit):** Build a 30-minute personalized tour and inspect why the first stop was recommended.
2. **Task 2 (Step-Free Access):** Filter exhibits for wheelchair access and locate a route to an exhibit on Floor 2.
3. **Task 3 (Text-Only / Deaf Visitor):** Open an exhibit in the player, switch to **Timed Captions**, and adjust reading pace to `0.75x`.
4. **Task 4 (Blind / Low-Vision Visitor):** Enable **High Contrast**, switch to **Visual / Audio Description**, and navigate the indoor route using the step-by-step text directions.
5. **Task 5 (Closed Exhibit Recovery):** Open `EX-003` (Closed for Conservation) and use the recovery button to jump to an open alternative.
6. **Task 6 (Bilingual / RTL Switch):** Switch language to **Urdu (`UR`)** and verify right-to-left layout and translated exhibit narratives.
7. **Task 7 (Week 12 Quiet Mode):** Activate **Quiet Mode** while narration is playing and verify audio stops while text remains accessible.
8. **Task 8 (Curator Workflow & Error Recovery):** Switch role to **Museum Curator**, attempt to publish an incomplete record (triggering validation), complete all fields, publish, and test the **Undo** recovery action.

---

## 4. Informed Consent & Ethics Checklist (For Participant Sessions)
- [ ] Participant briefed that this is a prototype evaluation (not a test of the participant).
- [ ] Verbal/written consent obtained prior to recording task completion time and SUS responses.
- [ ] No real names, student IDs, or sensitive personal data stored in `localStorage` or exported logs.
- [ ] Proxy participants (e.g., sighted peers using screen-reader/high-contrast modes) explicitly labeled in test tables.