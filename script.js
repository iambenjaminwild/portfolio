(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- theme ---------- */

  var toggle = document.getElementById("theme-toggle");
  var metaTheme = document.getElementById("meta-theme-color");
  var THEME_COLORS = { dark: "#0c1220", light: "#f2f8fd" };

  function accentCss() {
    return getComputedStyle(root).getPropertyValue("--accent").trim() || "#38bdf8";
  }

  function applyTheme(t) {
    root.dataset.theme = t;
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[t] || THEME_COLORS.dark);
    if (toggle) toggle.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    heroSettings.forEach(function (s) { s.accentColor = accentCss(); });
    renderTurnstile();
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "light" ? "dark" : "light";
      try { localStorage.setItem("theme", next); } catch (e) {}
      applyTheme(next);
    });
  }

  /* ---------- Turnstile (explicit render so it follows the theme) ---------- */

  var tsWidgetId = null;

  function renderTurnstile() {
    var el = document.getElementById("turnstile-widget");
    if (!el || !window.turnstile) return;
    if (tsWidgetId !== null) {
      try { window.turnstile.remove(tsWidgetId); } catch (e) {}
      tsWidgetId = null;
    }
    tsWidgetId = window.turnstile.render(el, {
      sitekey: el.dataset.sitekey || "1x00000000000000000000AA",
      theme: root.dataset.theme === "light" ? "light" : "dark",
    });
  }

  window.onTurnstileLoad = renderTurnstile;

  /* ---------- year ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- TechText hero ---------- */

  var heroSettings = [];

  function initHeroText() {
    if (typeof initTechText !== "function") return;
    document.querySelectorAll(".tech-text").forEach(function (el) {
      var s = {
        text: el.dataset.text || "",
        fontWeight: 700,
        fontSize: Math.max(52, Math.min(120, el.clientWidth / 6.8)),
        letterSpacing: -0.03,
        align: "left",
        color: "currentColor",
        accentColor: accentCss(),
        reach: 220,
        softness: 0.7,
        dashLength: 4,
        dashGap: 2,
        strokeWidth: 1.5,
        lineStyle: "dashed",
        reveal: "letter",
        specks: 12,
        selection: true,
        labels: true,
        clickKick: true,
        draggable: true,
        sweep: true,
        bounce: 0.4,
        speed: 1,
        intro: "none",
        guides: false,
      };
      heroSettings.push(s);
      initTechText(el, s);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeroText);
  } else {
    initHeroText();
  }

  /* ---------- projects: expanding tiles ---------- */

  var grid = document.getElementById("project-grid");
  var filters = document.getElementById("project-filters");

  function tileEl(p, i) {
    var tile = document.createElement("div");
    tile.className = "project-tile";
    tile.dataset.category = p.category || "";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "project-tile-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", p.title + " — show details");

    var media = document.createElement("span");
    media.className = "tile-media";

    var img = document.createElement("img");
    img.src = p.image;
    if (p.srcset) {
      img.srcset = p.srcset;
      img.sizes = "(min-width: 640px) 550px, 92vw";
    }
    img.alt = p.title + " screenshot";
    img.width = 1200;
    img.height = 750;
    img.loading = i === 0 ? "eager" : "lazy";
    if (i === 0) img.fetchPriority = "high";
    img.decoding = "async";
    media.appendChild(img);

    var cap = document.createElement("span");
    cap.className = "tile-caption";
    cap.textContent = p.title;
    media.appendChild(cap);

    btn.appendChild(media);
    tile.appendChild(btn);

    var info = document.createElement("div");
    info.className = "tile-info";

    var body = document.createElement("div");
    body.className = "tile-info-body";

    var h3 = document.createElement("h3");
    h3.textContent = p.title;
    body.appendChild(h3);

    var desc = document.createElement("p");
    desc.textContent = p.description;
    body.appendChild(desc);

    if (Array.isArray(p.tags) && p.tags.length) {
      var ul = document.createElement("ul");
      ul.className = "project-tags";
      p.tags.forEach(function (t) {
        var li = document.createElement("li");
        li.textContent = t;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    var links = document.createElement("div");
    links.className = "project-links";
    if (p.github) {
      var gh = document.createElement("a");
      gh.href = p.github;
      gh.innerHTML = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-github" viewBox="0 0 16 16"> <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg> View on GitHub';
      gh.target = "_blank";
      gh.rel = "noopener";
      links.appendChild(gh);
    }
    if (p.live) {
      var lv = document.createElement("a");
      lv.href = p.live;
      lv.innerHTML = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16"> <path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/> <path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/></svg> Live site';
      lv.target = "_blank";
      lv.rel = "noopener";
      links.appendChild(lv);
    }
    body.appendChild(links);

    if (p.page) {
      var more = document.createElement("a");
      more.className = "btn btn-primary btn-sm";
      more.href = p.page;
      more.innerHTML = 'Read more<span class="sr-only"> about ' + p.title + '</span>';
      body.appendChild(more);
    }

    info.appendChild(body);
    tile.appendChild(info);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "tile-close";
    closeBtn.setAttribute("aria-label", "Close " + p.title + " details");
    closeBtn.innerHTML = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16"> <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/></svg>';
    closeBtn.addEventListener("click", function () { setTileOpen(tile, false); });
    tile.appendChild(closeBtn);

    btn.addEventListener("click", function () {
      setTileOpen(tile, !tile.classList.contains("expanded"));
    });

    return tile;
  }

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setTileOpen(tile, open) {
    var btn = tile.querySelector(".project-tile-btn");
    if (reduceMotion || !grid) {
      tile.classList.toggle("expanded", open);
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    var tiles = Array.prototype.slice.call(grid.querySelectorAll(".project-tile"));
    var first = tiles.map(function (t) { return t.getBoundingClientRect(); });
    tile.classList.toggle("expanded", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    tiles.forEach(function (t, i) {
      var f = first[i];
      var l = t.getBoundingClientRect();
      var dx = f.left - l.left;
      var dy = f.top - l.top;
      var sx = f.width > 0 && l.width > 0 ? f.width / l.width : 1;
      var sy = f.height > 0 && l.height > 0 ? f.height / l.height : 1;
      if (!dx && !dy && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
      t.style.transformOrigin = "top left";
      t.animate(
        [
          { transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" },
          { transform: "none" },
        ],
        { duration: 400, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
      );
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !grid) return;
    var openTile = grid.querySelector(".project-tile.expanded");
    if (openTile) setTileOpen(openTile, false);
  });

  function buildFilters(categories, cards) {
    if (categories.length < 2) return;
    var all = ["All"].concat(categories);
    all.forEach(function (cat, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.textContent = cat;
      btn.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        filters.querySelectorAll(".filter-btn").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        cards.forEach(function (c) {
          c.style.display = cat === "All" || c.dataset.category === cat ? "" : "none";
        });
      });
      filters.appendChild(btn);
    });
    filters.hidden = false;
  }

  if (grid) {
    fetch("projects.json")
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (projects) {
        var cats = [];
        var cards = projects.map(function (p, i) {
          if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
          var c = tileEl(p, i);
          grid.appendChild(c);
          return c;
        });
        grid.style.minHeight = "0";
        if (filters) buildFilters(cats, cards);
      })
      .catch(function () {
        grid.innerHTML =
          '<p class="noscript-projects">Projects: ' +
          '<a href="https://github.com/iambenjaminwild/uq">UltraQueue</a>, ' +
          '<a href="https://github.com/itsemtuk/memo-garden-verse">MemoGarden</a></p>';
      });
  }

  /* ---------- contact form ---------- */

  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      status.textContent = "Sending\u2026";
      status.className = "form-status";
      btn.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form) })
        .then(function (r) {
          return r.json().then(function (d) { return { ok: r.ok, data: d }; });
        })
        .then(function (res) {
          if (res.ok && res.data.ok) {
            status.textContent = "Message sent — thank you. I'll get back to you soon.";
            status.className = "form-status success";
            form.reset();
          } else {
            status.textContent = res.data.error || "Something went wrong. Please try again.";
            status.className = "form-status error";
          }
        })
        .catch(function () {
          status.textContent = "Network error — please try again.";
          status.className = "form-status error";
        })
        .finally(function () {
          btn.disabled = false;
          if (window.turnstile && tsWidgetId !== null) window.turnstile.reset(tsWidgetId);
        });
    });
  }

  /* ---------- page transitions ---------- */

  if (!reduceMotion) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      document.body.classList.add("page-leave");
      setTimeout(function () { location.href = a.href; }, 190);
    });

    window.addEventListener("pageshow", function (e) {
      if (e.persisted) document.body.classList.remove("page-leave");
    });
  }
})();
