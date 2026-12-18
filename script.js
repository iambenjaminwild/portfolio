(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- deferred icon stylesheet (non-blocking) ---------- */

  var iconCss = document.createElement("link");
  iconCss.rel = "stylesheet";
  iconCss.href = "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css";
  document.head.appendChild(iconCss);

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
        fontSize: 120,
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
      gh.innerHTML = '<i class="bi bi-github" aria-hidden="true"></i> View on GitHub';
      gh.target = "_blank";
      gh.rel = "noopener";
      links.appendChild(gh);
    }
    if (p.live) {
      var lv = document.createElement("a");
      lv.href = p.live;
      lv.innerHTML = '<i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Live site';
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
    closeBtn.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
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

  /* ---------- auto-hiding header (invisible at page top) ---------- */

  document.body.classList.add("header-auto");

  function onScroll() {
    document.body.classList.toggle("scrolled", window.scrollY > 48);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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
