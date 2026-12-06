// UI Scale (id training-scale) - main process part.
// 1. Training HUD: see below.
// 2. Menus: the hub window's own zoom (Electron's zoom factor), from 50% to 150%, while a career that has it is loaded.
// In training drills the game draws its cards (score, timer, squad list, choices) into Rocket League as pictures,
// sized by Windows' display scale (125%, 150%, 200%...). On some screens that makes them far too big or too small.
// This multiplies the scale the game uses by your own setting. The game's files are not changed: the drill HUD's
// "create" is wrapped and each HUD's "start" is given the adjusted scale.
const path = require("path");

const ID = "training-scale";
const MIN = 0.2, MAX = 1.6, DEF = 1;
const MENU_MIN = 0.5, MENU_MAX = 1.5;

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return DEF;
  return Math.round(Math.min(hi == null ? MAX : hi, Math.max(lo == null ? MIN : lo, n)) * 100) / 100;
}
const clampMenu = (v) => clamp(v, MENU_MIN, MENU_MAX);

module.exports = function (hub) {
  function factor() {
    try {
      const state = hub.state();
      if (!state || !hub.isOn(state)) return DEF;
      const d = hub.data(state);
      return clamp(d && d.scale != null ? d.scale : DEF);
    } catch (e) {
      return DEF;
    }
  }

  function windowsScale() {
    try { return hub.electron.screen.getPrimaryDisplay().scaleFactor || 1; } catch (e) { return 1; }
  }

  // ---- menus: the hub window's zoom ----
  function hubWindows() {
    try {
      return hub.electron.BrowserWindow.getAllWindows().filter((w) => {
        if (!w || w.isDestroyed()) return false;
        const url = String(w.webContents.getURL() || "").replace(/\\/g, "/");
        // The hub window itself: index.html opened with its version in the address (loading curtains are not).
        return /\/renderer\/index\.html\?(.*&)?version=/.test(url) && !/[?&]card=/.test(url);
      });
    } catch (e) {
      return [];
    }
  }
  function menuZoomFor(state) {
    if (!state || !hub.isOn(state)) return DEF;
    const d = hub.data(state);
    return clampMenu(d && d.menu != null ? d.menu : DEF);
  }
  function applyMenu(z) {
    for (const w of hubWindows()) {
      try { if (Math.abs(w.webContents.getZoomFactor() - z) > 0.001) w.webContents.setZoomFactor(z); } catch (e) { /* closing */ }
    }
  }

  hub.onSnapshot((snap, state) => {
    const d = (state && hub.data(state)) || {};
    snap.trainingScale = {
      scale: clamp(d.scale != null ? d.scale : DEF), windows: windowsScale(), min: MIN, max: MAX,
      menu: clampMenu(d.menu != null ? d.menu : DEF), menuMin: MENU_MIN, menuMax: MENU_MAX,
    };
    // Every screen the hub draws comes with a snapshot: the zoom follows the loaded career (100% without one).
    applyMenu(menuZoomFor(state));
  });

  // Snapshot hooks only run for careers that have this addon, so a light check every second puts the hub back
  // to 100% on the title screen and in careers without it.
  const zoomTimer = setInterval(() => {
    let st = null;
    try { st = hub.state(); } catch (e) { st = null; }
    applyMenu(menuZoomFor(st));
  }, 1000);
  if (zoomTimer.unref) zoomTimer.unref();

  hub.action("save", (payload, state) => {
    if (!state) throw new Error("No career is loaded.");
    const d = hub.data(state);
    if (payload && payload.scale != null) d.scale = clamp(payload.scale);
    if (payload && payload.menu != null) d.menu = clampMenu(payload.menu);
    applyMenu(menuZoomFor(state));
    return { saved: true, scale: d.scale, menu: d.menu };
  });

  // The game's drill HUD module, as it is loaded in this process.
  function hudModule() {
    for (const key of Object.keys(require.cache)) {
      const k = key.replace(/\\/g, "/");
      if (/\/setup\/drill-hud\.js$/.test(k)) {
        const m = require.cache[key];
        if (m && m.exports && typeof m.exports.create === "function") return m.exports;
      }
    }
    return null;
  }

  function wrapHud(hud) {
    if (!hud || typeof hud.start !== "function" || hud.start.__trainingScale) return hud;
    const start = hud.start;
    const mine = function (opts) {
      const f = factor();
      if (f !== DEF && opts && typeof opts === "object") {
        const base = Number(opts.displayScale) > 0 ? Number(opts.displayScale) : 1;
        opts = Object.assign({}, opts, { displayScale: base * f });
        hub.log("drill HUD at " + Math.round(base * f * 100) + "% (Windows " + Math.round(base * 100) + "% x your " + Math.round(f * 100) + "%)");
      }
      const args = Array.prototype.slice.call(arguments);
      args[0] = opts;
      return start.apply(this, args);
    };
    mine.__trainingScale = true;
    hud.start = mine;
    return hud;
  }

  function hook() {
    const mod = hudModule();
    if (!mod) return false;
    if (mod.create.__trainingScale) return true;
    const create = mod.create;
    const mine = function () { return wrapHud(create.apply(this, arguments)); };
    mine.__trainingScale = true;
    mod.create = mine;
    hub.log("ready");
    return true;
  }

  // The drills module loads with the game, normally before addons; if not yet, keep looking for a while.
  if (!hook()) {
    let tries = 0;
    const t = setInterval(() => {
      if (hook() || ++tries > 120) {
        clearInterval(t);
        if (tries > 120) hub.log("the training HUD was not found in this game version: the scale can't be changed");
      }
    }, 1000);
    if (t.unref) t.unref();
  }
};

module.exports.clamp = clamp;
module.exports.clampMenu = clampMenu;
