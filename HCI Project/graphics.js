/**
 * graphics.js — Mandatory Computer Graphics Component (Part C.3)
 * Renders an interactive 2D architectural floor plan & indoor route on HTML5 Canvas
 * using affine transformations (translate, scale), high-contrast WCAG palette,
 * reduced-motion support, and synchronized non-visual text/table alternatives.
 */

class MuseumFloorPlanRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.floor = 1;
    this.zoom = 1.0;
    this.activeExhibit = null;
    this.stepFreeOnly = true;
    this.quietMode = false;
    this.highContrast = false;
    this.pulsePhase = 0;
    this.animFrameId = null;

    this.rooms = {
      1: [
        { name: "Main Entrance & Info Desk", x: 320, y: 340, w: 140, h: 75, stepFree: true, type: "hub" },
        { name: "Accessible Lift Lobby", x: 340, y: 200, w: 100, h: 70, stepFree: true, type: "lift" },
        { name: "North Wing (Ancient)", x: 60, y: 60, w: 230, h: 180, stepFree: true, type: "gallery" },
        { name: "East Wing (Science)", x: 480, y: 60, w: 230, h: 180, stepFree: true, type: "gallery" }
      ],
      2: [
        { name: "Accessible Lift Lobby", x: 340, y: 200, w: 100, h: 70, stepFree: true, type: "lift" },
        { name: "West Wing (Manuscripts)", x: 60, y: 220, w: 230, h: 180, stepFree: true, type: "gallery" },
        { name: "South Gallery (3 Steps)", x: 480, y: 220, w: 230, h: 180, stepFree: false, type: "gallery" }
      ]
    };
  }

  setState({ floor, zoom, activeExhibit, stepFreeOnly, quietMode, highContrast }) {
    if (floor !== undefined) this.floor = Number(floor);
    if (zoom !== undefined) this.zoom = Math.max(0.75, Math.min(1.6, zoom));
    if (activeExhibit !== undefined) this.activeExhibit = activeExhibit;
    if (stepFreeOnly !== undefined) this.stepFreeOnly = stepFreeOnly;
    if (quietMode !== undefined) this.quietMode = quietMode;
    if (highContrast !== undefined) this.highContrast = highContrast;
    this.render();
  }

  computeRouteWaypoints() {
    if (!this.activeExhibit) return [];
    const target = this.activeExhibit;

    // Hub origin on current floor
    const start = this.floor === 1 ? { x: 390, y: 375 } : { x: 390, y: 235 };
    const lift = { x: 390, y: 235 };

    // If destination is on Floor 2 while viewing Floor 1, route to the Accessible Lift
    if (target.floor !== this.floor) {
      return [
        { ...start, label: this.floor === 1 ? "Main Entrance" : "Floor 2 Lift" },
        { ...lift, label: `Take ${this.stepFreeOnly ? "Step-Free Lift" : "Stairs/Lift"} to Floor ${target.floor}` }
      ];
    }

    // Same floor route
    const corridorPoint = { x: 390, y: target.coords.y };
    const destPoint = {
      x: Math.max(85, Math.min(685, target.coords.x)),
      y: Math.max(85, Math.min(380, target.coords.y))
    };

    return [
      { ...start, label: this.floor === 1 ? "Main Entrance" : "Floor 2 Lift Lobby" },
      { ...lift, label: "Central Concourse" },
      { ...corridorPoint, label: `Turn toward ${target.wing}` },
      { ...destPoint, label: `Arrive at ${target.id}: ${target.title.en}` }
    ];
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    // Color palette adapted for High Contrast & WCAG AA
    const palette = this.highContrast
      ? { bg: "#000000", wall: "#ffffff", roomFill: "#141414", text: "#ffffff", route: "#facc15", grid: "#262626" }
      : { bg: "#f8fafc", wall: "#334155", roomFill: "#ffffff", text: "#0f172a", route: "#1d4ed8", grid: "#e2e8f0" };

    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Apply affine transformation (center-anchored scale)
    ctx.translate(width / 2, height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-width / 2, -height / 2);

    // Architectural coordinate grid
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    for (let gx = 40; gx < width; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 20);
      ctx.lineTo(gx, height - 20);
      ctx.stroke();
    }
    for (let gy = 40; gy < height; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(20, gy);
      ctx.lineTo(width - 20, gy);
      ctx.stroke();
    }

    // Outer museum perimeter
    ctx.strokeStyle = palette.wall;
    ctx.lineWidth = 3;
    ctx.strokeRect(35, 35, width - 70, height - 70);

    // Floor title watermark
    ctx.fillStyle = palette.text;
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(`FLOOR ${this.floor} ARCHITECTURAL PLAN (${Math.round(this.zoom * 100)}%)`, 50, 26);

    // Draw gallery rooms
    const floorRooms = this.rooms[this.floor] || [];
    floorRooms.forEach((room) => {
      ctx.fillStyle = room.type === "lift" ? (this.highContrast ? "#1e293b" : "#e0f2fe") : palette.roomFill;
      ctx.strokeStyle = !room.stepFree ? "#b91c1c" : palette.wall;
      ctx.lineWidth = !room.stepFree ? 2.5 : 2;
      ctx.fillRect(room.x, room.y, room.w, room.h);
      ctx.strokeRect(room.x, room.y, room.w, room.h);

      ctx.fillStyle = palette.text;
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText(room.name, room.x + 10, room.y + 22);

      ctx.font = "11px system-ui, sans-serif";
      ctx.fillText(room.stepFree ? "♿ Step-Free" : "⚠️ 3 Steps (Non-Step-Free)", room.x + 10, room.y + 40);
    });

    // Draw Computed Route Polyline
    const waypoints = this.computeRouteWaypoints();
    if (waypoints.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = palette.route;
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 6]);
      ctx.moveTo(waypoints[0].x, waypoints[0].y);
      for (let i = 1; i < waypoints.length; i++) {
        ctx.lineTo(waypoints[i].x, waypoints[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Start Marker
      ctx.fillStyle = "#0f766e";
      ctx.beginPath();
      ctx.arc(waypoints[0].x, waypoints[0].y, 9, 0, Math.PI * 2);
      ctx.fill();

      // Draw Destination Marker (with subtle pulse unless Quiet Mode / Reduced Motion)
      const last = waypoints[waypoints.length - 1];
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pulseRadius = this.quietMode || prefersReduced ? 10 : 10 + Math.sin(this.pulsePhase) * 3;

      ctx.fillStyle = this.activeExhibit && this.activeExhibit.status === "closed" ? "#b91c1c" : "#15803d";
      ctx.beginPath();
      ctx.arc(last.x, last.y, pulseRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  startAnimationLoop() {
    const tick = () => {
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!this.quietMode && !prefersReduced && this.activeExhibit) {
        this.pulsePhase += 0.08;
        this.render();
      }
      this.animFrameId = requestAnimationFrame(tick);
    };
    if (!this.animFrameId) {
      this.animFrameId = requestAnimationFrame(tick);
    }
  }
}