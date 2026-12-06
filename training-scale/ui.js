// UI Scale (id training-scale) - game window part: "Menu size" and "Training HUD size" sliders in the Setup tab.
(function () {
  var ID = "training-scale";
  var busy = false;

  function on() { return !window.__hubPlusOn || window.__hubPlusOn(ID); }
  function mine() { return (S && S.career && S.trainingScale) || null; }
  function pct(v) { return Math.round(Number(v) * 100) + "%"; }

  function slider(key, label, lo, hi, v, step) {
    var min = Math.round(lo * 100), max = Math.round(hi * 100), val = Math.round(v * 100);
    return '<div style="margin-top:14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
      '<input type="range" class="ts-range" data-ts-key="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"' + (busy ? " disabled" : "") +
        ' aria-label="' + esc(tl(label)) + '" style="flex:1;min-width:220px;max-width:420px;accent-color:var(--accent)">' +
      '<b class="ts-val" style="min-width:52px;font-size:18px">' + val + "%</b>" +
      '<button type="button" class="btn ghost" data-action="ts-reset" data-ts-key="' + key + '"' + (busy || val === 100 ? " disabled" : "") + ">" + esc(tl("Back to 100%")) + "</button>" +
      "</div>";
  }

  function sectionHtml(s) {
    return '<section class="doc-section ts-section">' +
      '<h2 class="doc-section-title">' + esc(tl("Menu size")) + "</h2>" +
      '<p class="doc-intro">' + esc(tl("Makes everything in the hub bigger or smaller, for this career.")) + "</p>" +
      slider("menu", "Menu size", s.menuMin, s.menuMax, s.menu, 5) +
      '<p class="doc-intro">' + esc(tl("Applies when you let go of the slider.")) + "</p>" +
      '<h2 class="doc-section-title" style="margin-top:22px">' + esc(tl("Training HUD size")) + "</h2>" +
      '<p class="doc-intro">' + esc(tl("Makes the cards Rocket League shows during training drills (score, timer, squad list, choices) bigger or smaller. 100% is the game's own size, which follows your Windows display scale ({windows}).", { windows: pct(s.windows) })) + "</p>" +
      slider("scale", "Training HUD size", s.min, s.max, s.scale, 5) +
      '<p class="doc-intro">' + esc(tl("Applies from the next drill you start.")) + "</p>" +
      "</section>";
  }

  // Home: Modifier's Betting box sits under Notifications, and Modifier gives the notifications list a fixed
  // height (clamp(215px, 23vh, 260px)) while the Notifications box stretches to line up with Standings. At a menu
  // size under 100% the box gets much taller than the list, which is cut off above empty space. Here the list
  // fills its box instead, never shorter than Modifier's height. Only on careers with this addon (html.ts-fill).
  (function () {
    var st = document.createElement("style");
    st.id = "ts-fill-style";
    st.textContent =
      "html.ts-fill .sc-col.pt-bet-col>.notif-card{display:flex;flex-direction:column}" +
      "html.ts-fill .sc-col.pt-bet-col>.notif-card>.card-b{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}" +
      "html.ts-fill .sc-col.pt-bet-col>.notif-card>.card-b>.notif{flex:1 1 0;height:0;min-height:clamp(215px,23vh,260px);overflow-y:auto}";
    (document.head || document.documentElement).appendChild(st);
  })();
  var origRender = render;
  render = function () {
    try { document.documentElement.classList.toggle("ts-fill", !!(S && S.career && on())); } catch (e) { /* keep rendering */ }
    return origRender.apply(this, arguments);
  };

  var origDoctor = doctorHtml;
  doctorHtml = function () {
    var html = origDoctor.apply(this, arguments);
    var s = mine();
    if (!s || !on()) return html;
    try {
      var add = sectionHtml(s);
      // After the Appearance section (the one with the dark mode button), else after the first section.
      var dark = html.indexOf('data-action="toggle-career-dark"');
      var end = html.indexOf("</section>", dark >= 0 ? dark : 0);
      if (end < 0) return html + add;
      end += "</section>".length;
      return html.slice(0, end) + add + html.slice(end);
    } catch (e) {
      console.error("[training-scale]", e);
      return html;
    }
  };

  function save(key, value) {
    if (busy) return;
    busy = true;
    var payload = {};
    payload[key] = value;
    hubPlus.call(ID, "save", payload).then(function (res) {
      busy = false;
      if (res && res.ok && res.result && res.result.saved) {
        if (res.snapshot) S = res.snapshot;
      } else {
        showToast((res && res.locked && res.error) || tl("Could not save the UI size."), "error");
      }
      render();
    }, function () {
      busy = false;
      showToast(tl("Could not save the UI size."), "error");
      render();
    });
  }

  // While dragging: just the number. On release: save.
  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (!el || !el.matches || !el.matches("input[data-ts-key]")) return;
    var out = el.parentElement && el.parentElement.querySelector(".ts-val");
    if (out) out.textContent = el.value + "%";
  });
  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (!el || !el.matches || !el.matches("input[data-ts-key]") || !mine()) return;
    save(el.dataset.tsKey, Number(el.value) / 100);
  });
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-action="ts-reset"]');
    if (!el || !mine()) return;
    save(el.dataset.tsKey, 1);
  });
})();
