/**
 * app.js — Core Engineering Engine, State Machine, Persistence & Automated Tests
 * Project 14: Museum & Cultural Heritage Guide
 */

const STORAGE_KEY = "nhm_guide_state_v1";

// ============================================================================
// 1. CORE LOGIC ENGINE (Recommendations, Tour Builder, State Machine)
// ============================================================================
const MuseumEngine = {
  /**
   * Filters and ranks exhibits with transparent explainability strings
   */
  filterExhibits(exhibits, { query = "", wing = "ALL", stepFreeOnly = false, hideClosed = false }) {
    const q = query.trim().toLowerCase();
    return exhibits.filter((ex) => {
      if (wing !== "ALL" && ex.wing !== wing) return false;
      if (stepFreeOnly && !ex.stepFree) return false;
      if (hideClosed && ex.status === "closed") return false;
      if (q) {
        const haystack = [
          ex.id,
          ex.title.en,
          ex.title.ur,
          ex.era,
          ex.wing,
          ...ex.tags
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  },

  /**
   * Builds a time-budgeted personalized guided tour with explainability reasons
   */
  buildPersonalizedTour(exhibits, { maxMinutes = 60, stepFreeOnly = false, preferredWing = "ALL" }) {
    const candidates = exhibits.filter((ex) => {
      if (ex.status === "closed") return false;
      if (stepFreeOnly && !ex.stepFree) return false;
      return true;
    });

    // Score each candidate transparently
    const scored = candidates.map((ex) => {
      let score = 10;
      const reasons = [];
      if (preferredWing !== "ALL" && ex.wing === preferredWing) {
        score += 15;
        reasons.push(`Matches selected ${preferredWing}`);
      }
      if (ex.stepFree) {
        score += 5;
        reasons.push("Step-free gallery access");
      }
      if (Number(ex.id.split("-")[1]) <= 5) {
        score += 8;
        reasons.push("Curator highlight artifact");
      }
      if (reasons.length === 0) reasons.push("Balanced historical era coverage");
      return { exhibit: ex, score, reason: reasons.join(" • ") };
    });

    scored.sort((a, b) => b.score - a.score);

    const tour = [];
    let totalTime = 0;
    for (const item of scored) {
      if (totalTime + item.exhibit.durationMins <= maxMinutes) {
        tour.push({ ...item.exhibit, explainReason: item.reason });
        totalTime += item.exhibit.durationMins;
      }
      if (tour.length >= 10) break;
    }
    return { tour, totalTime };
  },

  /**
   * Finds nearest open, accessible alternative when an exhibit is closed
   */
  findNearestOpenAlternative(exhibits, closedExhibit, stepFreeOnly = false) {
    return (
      exhibits.find(
        (ex) =>
          ex.id !== closedExhibit.id &&
          ex.status === "open" &&
          ex.wing === closedExhibit.wing &&
          (!stepFreeOnly || ex.stepFree)
      ) ||
      exhibits.find(
        (ex) =>
          ex.id !== closedExhibit.id &&
          ex.status === "open" &&
          (!stepFreeOnly || ex.stepFree)
      ) ||
      null
    );
  }
};

// ============================================================================
// 2. APPLICATION STATE & PERSISTENCE
// ============================================================================
const defaultState = {
  role: "visitor",
  lang: "en",
  quietMode: false,
  highContrast: false,
  activeView: "explore",
  filters: {
    query: "",
    wing: "ALL",
    stepFreeOnly: false,
    hideClosed: false,
    durationMins: 60
  },
  page: 1,
  pageSize: 9,
  savedIds: ["EX-001", "EX-002"],
  tourQueue: [],
  activeTourIndex: 0,
  activeExhibitId: "EX-001",
  interpretationMode: "standard",
  playbackState: "stopped", // stopped | playing | paused
  playbackSeconds: 0,
  pace: 1.0,
  mapFloor: 1,
  mapZoom: 1.0,
  mapStepFree: true
};

let state = loadState();
let exhibits = loadExhibits();
let lastUndoAction = null;
let playbackTimer = null;
let floorPlanRenderer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
  } catch (e) {
    return { ...defaultState };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    showAlert("Storage Warning", "Unable to persist settings in browser storage.", null);
  }
}

function loadExhibits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY + "_exhibits");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 100) return parsed;
    }
  } catch (e) {
    // fallback to generator
  }
  const generated = generateMuseumDataset();
  localStorage.setItem(STORAGE_KEY + "_exhibits", JSON.stringify(generated));
  return generated;
}

function saveExhibits() {
  localStorage.setItem(STORAGE_KEY + "_exhibits", JSON.stringify(exhibits));
}

// ============================================================================
// 3. UI RENDERING & EVENT HANDLERS
// ============================================================================
function announce(message) {
  const el = document.getElementById("sr-announcer");
  if (el) el.textContent = message;
}

function showAlert(title, message, undoCallback) {
  const banner = document.getElementById("alert-banner");
  document.getElementById("alert-title").textContent = title;
  document.getElementById("alert-message").textContent = message;
  lastUndoAction = undoCallback || null;

  const recoverBtn = document.getElementById("alert-recover-btn");
  if (undoCallback) {
    recoverBtn.classList.remove("hidden");
  } else {
    recoverBtn.classList.add("hidden");
  }
  banner.classList.remove("hidden");
  announce(`${title}: ${message}`);
}

function hideAlert() {
  document.getElementById("alert-banner").classList.add("hidden");
  lastUndoAction = null;
}

function applyGlobalModes() {
  // Language & RTL support
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ur" ? "rtl" : "ltr";
  document.getElementById("lang-select").value = state.lang;

  // Role switching
  document.getElementById("role-select").value = state.role;
  const curatorTab = document.querySelector('.nav-tab[data-view="curator"]');
  if (state.role === "curator") {
    curatorTab.classList.remove("hidden");
  } else {
    curatorTab.classList.add("hidden");
    if (state.activeView === "curator") switchView("explore");
  }

  // Accessible role preset helper
  if (state.role === "accessible") {
    state.filters.stepFreeOnly = true;
    state.mapStepFree = true;
    document.getElementById("step-free-only").checked = true;
    document.getElementById("map-step-free").checked = true;
  }

  // Quiet Mode (Week 12 Change Request: stops audio, removes motion)
  document.body.classList.toggle("quiet-mode", state.quietMode);
  const quietBtn = document.getElementById("quiet-mode-btn");
  quietBtn.setAttribute("aria-pressed", String(state.quietMode));
  quietBtn.textContent = state.quietMode ? "🔇 Quiet Mode: ON" : "🔇 Quiet Mode: OFF";
  if (state.quietMode && state.playbackState === "playing") {
    stopPlayback();
  }

  // High Contrast Mode
  document.body.classList.toggle("high-contrast", state.highContrast);
  const contrastBtn = document.getElementById("contrast-btn");
  contrastBtn.setAttribute("aria-pressed", String(state.highContrast));

  if (floorPlanRenderer) {
    floorPlanRenderer.setState({
      quietMode: state.quietMode,
      highContrast: state.highContrast
    });
  }
}

function switchView(viewName) {
  state.activeView = viewName;
  saveState();

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    const isMatch = tab.dataset.view === viewName;
    tab.classList.toggle("active", isMatch);
    if (isMatch) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });

  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== `view-${viewName}`);
  });

  if (viewName === "tour") renderTourView();
  if (viewName === "map") renderMapView();
  if (viewName === "saved") renderSavedView();
}

function renderExploreView() {
  const filtered = MuseumEngine.filterExhibits(exhibits, state.filters);
  document.getElementById("exhibit-count-badge").textContent = filtered.length;
  document.getElementById("saved-count-badge").textContent = state.savedIds.length;

  const emptyBox = document.getElementById("empty-state");
  const grid = document.getElementById("exhibit-grid");
  const paginationBar = document.getElementById("pagination-bar");

  if (filtered.length === 0) {
    emptyBox.classList.remove("hidden");
    grid.innerHTML = "";
    paginationBar.classList.add("hidden");
    return;
  }

  emptyBox.classList.add("hidden");
  paginationBar.classList.remove("hidden");

  const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;

  const startIdx = (state.page - 1) * state.pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + state.pageSize);

  document.getElementById("page-info").textContent = `Page ${state.page} of ${totalPages} (${filtered.length} exhibits)`;
  document.getElementById("prev-page-btn").disabled = state.page <= 1;
  document.getElementById("next-page-btn").disabled = state.page >= totalPages;

  grid.innerHTML = pageItems
    .map((ex) => {
      const title = ex.title[state.lang] || ex.title.en;
      const excerpt = ex.transcript[state.lang] || ex.transcript.en;
      const isSaved = state.savedIds.includes(ex.id);
      return `
        <article class="exhibit-card">
          <div>
            <div class="card-badges">
              <span class="badge">${ex.id}</span>
              <span class="badge">${ex.wing} • F${ex.floor}</span>
              <span class="badge ${ex.status === "open" ? "badge-open" : "badge-closed"}">
                ${ex.status === "open" ? "● Open" : "▲ Closed"}
              </span>
              ${ex.stepFree ? '<span class="badge">♿ Step-Free</span>' : '<span class="badge">Steps</span>'}
            </div>
            <h3>${title}</h3>
            <p class="card-excerpt">${excerpt.slice(0, 130)}...</p>
          </div>
          <div>
            <div class="card-reason">
              <strong>Era:</strong> ${ex.era} • <strong>Est. Time:</strong> ${ex.durationMins} min
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-primary" onclick="openExhibitInPlayer('${ex.id}')">
                Open Guide
              </button>
              <button type="button" class="btn btn-secondary" onclick="openExhibitOnMap('${ex.id}')">
                Map Route
              </button>
              <button type="button" class="btn btn-secondary" aria-pressed="${isSaved}" onclick="toggleSaveExhibit('${ex.id}')">
                ${isSaved ? "★ Saved" : "☆ Save"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// ============================================================================
// 4. GUIDED TOUR & MULTI-MODAL PLAYER
// ============================================================================
function openExhibitInPlayer(exhibitId) {
  stopPlayback();
  state.activeExhibitId = exhibitId;
  if (state.tourQueue.length === 0) {
    const generated = MuseumEngine.buildPersonalizedTour(exhibits, {
      maxMinutes: state.filters.durationMins,
      stepFreeOnly: state.filters.stepFreeOnly,
      preferredWing: state.filters.wing
    });
    state.tourQueue = generated.tour;
  }
  const idx = state.tourQueue.findIndex((item) => item.id === exhibitId);
  if (idx !== -1) state.activeTourIndex = idx;
  saveState();
  switchView("tour");
}

function renderTourView() {
  const ex = exhibits.find((item) => item.id === state.activeExhibitId) || exhibits[0];
  if (!ex) return;

  document.getElementById("player-wing-badge").textContent = `${ex.wing} • Floor ${ex.floor}`;
  const statusBadge = document.getElementById("player-status-badge");
  statusBadge.textContent = ex.status === "open" ? "Open on Display" : "Closed for Conservation";
  statusBadge.className = `badge ${ex.status === "open" ? "badge-open" : "badge-closed"}`;

  document.getElementById("player-title").textContent = ex.title[state.lang] || ex.title.en;
  document.getElementById("player-meta").textContent = `${ex.era} • ID: ${ex.id} • ${ex.stepFree ? "♿ Step-Free Access" : "⚠️ Stairs Required"}`;

  // Closed exhibit error-recovery path
  const closedNotice = document.getElementById("closed-exhibit-notice");
  if (ex.status === "closed") {
    closedNotice.classList.remove("hidden");
    document.getElementById("closed-reason-text").textContent =
      ex.closedReason || "This exhibit is currently undergoing conservation.";
  } else {
    closedNotice.classList.add("hidden");
  }

  // Interpretation mode text (Equivalent experience for Deaf & Blind visitors)
  const storyEl = document.getElementById("player-story-text");
  if (state.interpretationMode === "audiodesc") {
    storyEl.innerHTML = `<strong>Visual & Tactile Audio Description:</strong><br>${ex.audioDescription}`;
  } else if (state.interpretationMode === "captions") {
    storyEl.innerHTML = `<strong>Synchronized Narration Captions:</strong><br>${ex.captions}`;
  } else {
    storyEl.textContent = ex.transcript[state.lang] || ex.transcript.en;
  }

  document.getElementById("player-citation").textContent = ex.citation;
  const queueItem = state.tourQueue[state.activeTourIndex];
  document.getElementById("player-explainability").textContent =
    `Recommendation basis: ${queueItem?.explainReason || "Selected directly from museum catalogue."}`;

  // Quiet mode disables simulated audio playback while keeping full text/captions/descriptions
  const playBtn = document.getElementById("play-pause-btn");
  if (state.quietMode) {
    playBtn.disabled = true;
    playBtn.textContent = "🔇 Audio Muted (Quiet Mode Active)";
  } else {
    playBtn.disabled = false;
    playBtn.textContent = state.playbackState === "playing" ? "⏸ Pause Narration" : "▶ Play Simulated Narration";
  }

  // Render Tour Queue Sidebar
  const queueList = document.getElementById("tour-queue-list");
  if (state.tourQueue.length === 0) {
    queueList.innerHTML = "<li>No active tour built yet. Click 'Build Personalized Tour' on Explore.</li>";
    document.getElementById("tour-stop-indicator").textContent = "Single Exhibit View";
  } else {
    document.getElementById("tour-stop-indicator").textContent = `Stop ${state.activeTourIndex + 1} of ${state.tourQueue.length}`;
    queueList.innerHTML = state.tourQueue
      .map(
        (stop, idx) => `
        <li>
          <button type="button" class="tour-queue-btn ${stop.id === ex.id ? "active" : ""}"
            onclick="selectTourStop(${idx})">
            ${idx + 1}. ${stop.title[state.lang] || stop.title.en} (${stop.durationMins}m)
          </button>
        </li>
      `
      )
      .join("");
  }
}

function selectTourStop(index) {
  if (index < 0 || index >= state.tourQueue.length) return;
  stopPlayback();
  state.activeTourIndex = index;
  state.activeExhibitId = state.tourQueue[index].id;
  saveState();
  renderTourView();
}

function togglePlayback() {
  if (state.quietMode) return;
  if (state.playbackState === "playing") {
    state.playbackState = "paused";
    clearInterval(playbackTimer);
    renderTourView();
    return;
  }

  state.playbackState = "playing";
  renderTourView();
  playbackTimer = setInterval(() => {
    state.playbackSeconds += 1 * state.pace;
    if (state.playbackSeconds >= 45) {
      stopPlayback();
      announce("Narration finished.");
      return;
    }
    const pct = Math.min(100, Math.round((state.playbackSeconds / 45) * 100));
    document.getElementById("audio-progress-fill").style.width = `${pct}%`;
    document.getElementById("audio-progress-bar").setAttribute("aria-valuenow", String(pct));
    const sec = Math.floor(state.playbackSeconds);
    document.getElementById("audio-time-label").textContent = `00:${String(sec).padStart(2, "0")} / 00:45`;
  }, 1000);
}

function stopPlayback() {
  state.playbackState = "stopped";
  state.playbackSeconds = 0;
  clearInterval(playbackTimer);
  const fill = document.getElementById("audio-progress-fill");
  if (fill) fill.style.width = "0%";
  const label = document.getElementById("audio-time-label");
  if (label) label.textContent = "00:00 / 00:45";
}

// ============================================================================
// 5. INDOOR MAP & ACCESSIBLE DIRECTIONS
// ============================================================================
function openExhibitOnMap(exhibitId) {
  const ex = exhibits.find((item) => item.id === exhibitId);
  if (!ex) return;
  state.activeExhibitId = ex.id;
  state.mapFloor = ex.floor;
  saveState();
  switchView("map");
}

function renderMapView() {
  const destSelect = document.getElementById("map-dest-select");
  if (destSelect.options.length === 0) {
    destSelect.innerHTML = exhibits
      .slice(0, 30)
      .map((ex) => `<option value="${ex.id}">${ex.id} — ${ex.title.en} (Floor ${ex.floor})</option>`)
      .join("");
  }

  const activeEx = exhibits.find((item) => item.id === state.activeExhibitId) || exhibits[0];
  if (activeEx) destSelect.value = activeEx.id;
  document.getElementById("floor-select").value = String(state.mapFloor);
  document.getElementById("map-step-free").checked = state.mapStepFree;

  // Step-free conflict warning if destination is South Gallery (3 steps)
  if (activeEx && !activeEx.stepFree && state.mapStepFree) {
    showAlert(
      "Step-Free Route Notice",
      `${activeEx.title.en} is on the South Gallery mezzanine (3 steps). Route directs you to the Floor 2 Accessible Lift Kiosk.`,
      null
    );
  }

  floorPlanRenderer.setState({
    floor: state.mapFloor,
    zoom: state.mapZoom,
    activeExhibit: activeEx,
    stepFreeOnly: state.mapStepFree,
    quietMode: state.quietMode,
    highContrast: state.highContrast
  });

  // Update Text & Table Alternative (Non-visual route)
  const waypoints = floorPlanRenderer.computeRouteWaypoints();
  const dirList = document.getElementById("step-by-step-list");
  document.getElementById("route-summary-text").textContent = activeEx
    ? `Route to ${activeEx.title.en} (${activeEx.wing}, Floor ${activeEx.floor}) • Mode: ${state.mapStepFree ? "Step-Free Lift" : "Standard"}`
    : "Select a destination.";

  dirList.innerHTML = waypoints.map((wp) => `<li>${wp.label}</li>`).join("");

  const tableBody = document.getElementById("map-table-body");
  tableBody.innerHTML = MUSEUM_WINGS.map(
    (w) => `
      <tr>
        <td>${w.name}</td>
        <td>Floor ${w.floor}</td>
        <td>${w.stepFree ? "Yes (Lift)" : "No (3 Steps)"}</td>
        <td>~${w.distanceMeters}m</td>
      </tr>
    `
  ).join("");
}

// ============================================================================
// 6. SAVED ITINERARY & UNDO RECOVERY
// ============================================================================
function toggleSaveExhibit(exhibitId) {
  const previousIds = [...state.savedIds];
  const exists = state.savedIds.includes(exhibitId);

  if (exists) {
    state.savedIds = state.savedIds.filter((id) => id !== exhibitId);
    showAlert("Removed from Itinerary", `Exhibit ${exhibitId} removed from your saved list.`, () => {
      state.savedIds = previousIds;
      saveState();
      renderExploreView();
      renderSavedView();
      hideAlert();
    });
  } else {
    state.savedIds.push(exhibitId);
    announce(`Saved exhibit ${exhibitId}`);
  }

  saveState();
  renderExploreView();
  if (state.activeView === "saved") renderSavedView();
}

function renderSavedView() {
  const savedItems = exhibits.filter((ex) => state.savedIds.includes(ex.id));
  const emptyEl = document.getElementById("saved-empty");
  const listEl = document.getElementById("saved-list");

  if (savedItems.length === 0) {
    emptyEl.classList.remove("hidden");
    listEl.innerHTML = "";
    return;
  }

  emptyEl.classList.add("hidden");
  listEl.innerHTML = savedItems
    .map(
      (ex) => `
      <article class="exhibit-card">
        <div>
          <span class="badge">${ex.id} • ${ex.wing}</span>
          <h3>${ex.title[state.lang] || ex.title.en}</h3>
          <p class="card-excerpt">${ex.citation}</p>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary" onclick="openExhibitInPlayer('${ex.id}')">Open Guide</button>
          <button type="button" class="btn btn-secondary" onclick="toggleSaveExhibit('${ex.id}')">Remove</button>
        </div>
      </article>
    `
    )
    .join("");
}

// ============================================================================
// 7. CURATOR WORKFLOW (Validation & Persistence)
// ============================================================================
function handleCuratorSubmit(event) {
  event.preventDefault();
  const titleEn = document.getElementById("cur-title-en").value.trim();
  const titleUr = document.getElementById("cur-title-ur").value.trim();
  const wing = document.getElementById("cur-wing").value;
  const status = document.getElementById("cur-status").value;
  const transcriptEn = document.getElementById("cur-transcript-en").value.trim();
  const audioDesc = document.getElementById("cur-audiodesc").value.trim();
  const citation = document.getElementById("cur-citation").value.trim();
  const stepFree = document.getElementById("cur-step-free").checked;

  // Strict Accessibility & Ethical Validation
  if (!titleEn || !titleUr || !transcriptEn || !audioDesc || !citation) {
    showAlert(
      "Validation Error — Cannot Publish",
      "Accessibility & Ethics policy requires English & Urdu titles, full transcript, audio description, and historical citation.",
      null
    );
    return;
  }

  const wingMeta = MUSEUM_WINGS.find((w) => w.name === wing) || MUSEUM_WINGS[0];
  const newId = `EX-${String(exhibits.length + 1).padStart(3, "0")}`;

  const newRecord = {
    id: newId,
    title: { en: titleEn, ur: titleUr },
    era: "Newly Catalogued",
    wing,
    floor: wingMeta.floor,
    coords: { x: wingMeta.x, y: wingMeta.y },
    stepFree,
    status,
    closedReason: status === "closed" ? "Marked closed by curator upon entry." : "",
    durationMins: 7,
    tags: ["Curator Addition", wing],
    transcript: { en: transcriptEn, ur: `${titleUr} — ${transcriptEn}` },
    audioDescription: audioDesc,
    captions: `[00:00] ${titleEn}. [00:12] ${transcriptEn.slice(0, 90)}...`,
    citation
  };

  exhibits.unshift(newRecord);
  saveExhibits();
  event.target.reset();
  renderExploreView();

  showAlert("Exhibit Published", `Record ${newId} (${titleEn}) added with full accessibility metadata.`, () => {
    exhibits = exhibits.filter((item) => item.id !== newId);
    saveExhibits();
    renderExploreView();
    hideAlert();
  });
}

// ============================================================================
// 8. INITIALIZATION & DOM WIRING
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  floorPlanRenderer = new MuseumFloorPlanRenderer("museum-canvas");
  floorPlanRenderer.startAnimationLoop();

  // Global controls
  document.getElementById("role-select").addEventListener("change", (e) => {
    state.role = e.target.value;
    saveState();
    applyGlobalModes();
    renderExploreView();
  });

  document.getElementById("lang-select").addEventListener("change", (e) => {
    state.lang = e.target.value;
    saveState();
    applyGlobalModes();
    renderExploreView();
    if (state.activeView === "tour") renderTourView();
  });

  document.getElementById("quiet-mode-btn").addEventListener("click", () => {
    state.quietMode = !state.quietMode;
    saveState();
    applyGlobalModes();
    if (state.activeView === "tour") renderTourView();
    announce(`Quiet mode ${state.quietMode ? "enabled" : "disabled"}`);
  });

  document.getElementById("contrast-btn").addEventListener("click", () => {
    state.highContrast = !state.highContrast;
    saveState();
    applyGlobalModes();
    announce(`High contrast ${state.highContrast ? "enabled" : "disabled"}`);
  });

  // Navigation tabs
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  // Alert banner buttons
  document.getElementById("alert-dismiss-btn").addEventListener("click", hideAlert);
  document.getElementById("alert-recover-btn").addEventListener("click", () => {
    if (typeof lastUndoAction === "function") lastUndoAction();
  });

  // Explore filters
  document.getElementById("search-input").addEventListener("input", (e) => {
    state.filters.query = e.target.value;
    state.page = 1;
    renderExploreView();
  });

  document.getElementById("wing-filter").addEventListener("change", (e) => {
    state.filters.wing = e.target.value;
    state.page = 1;
    renderExploreView();
  });

  document.getElementById("duration-select").addEventListener("change", (e) => {
    state.filters.durationMins = Number(e.target.value);
    saveState();
  });

  document.getElementById("step-free-only").addEventListener("change", (e) => {
    state.filters.stepFreeOnly = e.target.checked;
    state.page = 1;
    saveState();
    renderExploreView();
  });

  document.getElementById("hide-closed").addEventListener("change", (e) => {
    state.filters.hideClosed = e.target.checked;
    state.page = 1;
    saveState();
    renderExploreView();
  });

  const resetFilters = () => {
    state.filters = { query: "", wing: "ALL", stepFreeOnly: false, hideClosed: false, durationMins: 60 };
    state.page = 1;
    document.getElementById("search-input").value = "";
    document.getElementById("wing-filter").value = "ALL";
    document.getElementById("step-free-only").checked = false;
    document.getElementById("hide-closed").checked = false;
    saveState();
    renderExploreView();
  };

  document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);
  document.getElementById("empty-reset-btn").addEventListener("click", resetFilters);

  document.getElementById("generate-tour-btn").addEventListener("click", () => {
    const result = MuseumEngine.buildPersonalizedTour(exhibits, {
      maxMinutes: state.filters.durationMins,
      stepFreeOnly: state.filters.stepFreeOnly,
      preferredWing: state.filters.wing
    });
    if (result.tour.length === 0) {
      showAlert("Tour Generation Empty", "No open exhibits match your current filters. Try relaxing filters.", resetFilters);
      return;
    }
    state.tourQueue = result.tour;
    state.activeTourIndex = 0;
    state.activeExhibitId = result.tour[0].id;
    saveState();
    switchView("tour");
    announce(`Personalized tour created with ${result.tour.length} stops (${result.totalTime} minutes).`);
  });

  // Pagination
  document.getElementById("prev-page-btn").addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      renderExploreView();
    }
  });

  document.getElementById("next-page-btn").addEventListener("click", () => {
    state.page++;
    renderExploreView();
  });

  // Player controls
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.interpretationMode = tab.dataset.mode;
      document.querySelectorAll(".mode-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderTourView();
    });
  });

  document.getElementById("play-pause-btn").addEventListener("click", togglePlayback);

  document.getElementById("pace-select").addEventListener("change", (e) => {
    state.pace = Number(e.target.value);
    saveState();
  });

  document.getElementById("prev-stop-btn").addEventListener("click", () => {
    selectTourStop(state.activeTourIndex - 1);
  });

  document.getElementById("next-stop-btn").addEventListener("click", () => {
    selectTourStop(state.activeTourIndex + 1);
  });

  document.getElementById("jump-alternative-btn").addEventListener("click", () => {
    const current = exhibits.find((item) => item.id === state.activeExhibitId);
    const alt = MuseumEngine.findNearestOpenAlternative(exhibits, current, state.filters.stepFreeOnly);
    if (alt) {
      openExhibitInPlayer(alt.id);
      announce(`Switched to open alternative: ${alt.title.en}`);
    }
  });

  // Map controls
  document.getElementById("floor-select").addEventListener("change", (e) => {
    state.mapFloor = Number(e.target.value);
    renderMapView();
  });

  document.getElementById("map-dest-select").addEventListener("change", (e) => {
    const ex = exhibits.find((item) => item.id === e.target.value);
    if (ex) {
      state.activeExhibitId = ex.id;
      state.mapFloor = ex.floor;
      renderMapView();
    }
  });

  document.getElementById("map-step-free").addEventListener("change", (e) => {
    state.mapStepFree = e.target.checked;
    renderMapView();
  });

  document.getElementById("zoom-in-btn").addEventListener("click", () => {
    state.mapZoom = Math.min(1.6, state.mapZoom + 0.15);
    renderMapView();
  });

  document.getElementById("zoom-out-btn").addEventListener("click", () => {
    state.mapZoom = Math.max(0.75, state.mapZoom - 0.15);
    renderMapView();
  });

  document.getElementById("zoom-reset-btn").addEventListener("click", () => {
    state.mapZoom = 1.0;
    renderMapView();
  });

  // Curator form
  document.getElementById("curator-form").addEventListener("submit", handleCuratorSubmit);
  document.getElementById("curator-reset-db-btn").addEventListener("click", () => {
    exhibits = generateMuseumDataset();
    saveExhibits();
    renderExploreView();
    showAlert("Dataset Restored", "Synthetic 105-record museum dataset has been reset.", null);
  });

  // Boot initial UI
  applyGlobalModes();
  renderExploreView();
});

// ============================================================================
// 9. AUTOMATED TEST SUITE (Part C.4: 10+ Automated Tests for Viva & Report)
// Run in browser console via: runAutomatedTests()
// ============================================================================
window.runAutomatedTests = function () {
  const dataset = generateMuseumDataset();
  const results = [];

  function assert(name, condition) {
    results.push({ Test: name, Status: condition ? "PASS" : "FAIL" });
    if (!condition) console.error(`FAILED: ${name}`);
  }

  assert("T01: Dataset generates >= 100 records (105 expected)", dataset.length === 105);
  assert("T02: Every record has English & Urdu titles", dataset.every((r) => r.title.en && r.title.ur));
  assert("T03: Every record has audio description & citation", dataset.every((r) => r.audioDescription && r.citation));
  assert("T04: Search query 'Astrolabe' finds EX-002", MuseumEngine.filterExhibits(dataset, { query: "Astrolabe" }).some((r) => r.id === "EX-002"));
  assert("T05: Step-free filter excludes South Gallery stairs", MuseumEngine.filterExhibits(dataset, { stepFreeOnly: true }).every((r) => r.stepFree === true));
  assert("T06: Hide-closed filter excludes conservation items", MuseumEngine.filterExhibits(dataset, { hideClosed: true }).every((r) => r.status === "open"));
  assert("T07: 30-min tour respects duration budget", MuseumEngine.buildPersonalizedTour(dataset, { maxMinutes: 30 }).totalTime <= 30);
  assert("T08: Tour items include explainability rationale", MuseumEngine.buildPersonalizedTour(dataset, { maxMinutes: 60 }).tour.every((t) => Boolean(t.explainReason)));
  assert("T09: Closed exhibit EX-003 resolves to an open alternative", MuseumEngine.findNearestOpenAlternative(dataset, dataset[2], true).status === "open");
  assert("T10: Floor plan renderer computes non-empty route waypoints", floorPlanRenderer.computeRouteWaypoints().length >= 2);
  assert("T11: Default playback state is stopped (no autoplay)", defaultState.playbackState === "stopped");
  assert("T12: Zero-result search returns empty array safely", MuseumEngine.filterExhibits(dataset, { query: "XYZ_NON_EXISTENT_999" }).length === 0);

  console.table(results);
  return results;
};