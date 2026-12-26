// =============================================================================
// FILE: /simulation/CanvasFilter.js
// ROUND: 238
// =============================================================================
//
// Small registry that composes the CSS canvas filters of VisionModes
// (v235) and KaijuMode (v237) without them stomping each other: both used
// to write canvas.style.filter, last write wins, so activating kaiju-mode
// then switching to night-vision silently dropped the kaiju saturation.
//
// The time of day, the weather and being under water are NOT here any more:
// they only tint the picture, CSS has no tint, and the hue-rotate() they
// used for one turned the grass pink. See simulation/pictureTint.mjs.
//
// API:
//   setSlot(slotName, filterStr | null)  — register or clear a slot
//   getSlot(slotName)                    — read current contribution
//   apply()                              — write composed string to canvas
//   clear()                              — wipe all slots (for tests)
//
// Slots are composed in SLOT_ORDER. Order matters in CSS filter chains:
// brightness/contrast on a hue-rotated source gives a different look
// than the reverse. Vision first (greenify for NVG etc.), then buff
// (kaiju-mode saturation kick), so each keeps its intended look.
// =============================================================================

const SLOT_ORDER = ["vision", "buff"];

const slots = new Map();
let canvasIdHint = "glCanvas";

export function setCanvasIdHint(id) { canvasIdHint = id; }

export function setSlot(slotName, filterStr) {
    if (filterStr == null || filterStr === "" || filterStr === "none") {
        slots.delete(slotName);
    } else {
        slots.set(slotName, filterStr);
    }
    apply();
}

export function getSlot(slotName) { return slots.get(slotName) || null; }
export function listSlots() { return Object.fromEntries(slots); }

export function apply() {
    if (typeof document === "undefined") return;
    const canvas = document.getElementById(canvasIdHint);
    if (!canvas) return;
    const parts = [];
    for (const k of SLOT_ORDER) {
        if (slots.has(k)) parts.push(slots.get(k));
    }
    canvas.style.filter = parts.length ? parts.join(" ") : "none";
}

export function clear() {
    slots.clear();
    apply();
}

export const CanvasFilter = { setSlot, getSlot, listSlots, apply, clear, setCanvasIdHint };
