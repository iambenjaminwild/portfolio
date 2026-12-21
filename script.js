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

  /* ---------- mobile nav (hamburger) ---------- */

  var menuBtn = document.getElementById("nav-menu-btn");
  var navLinks = document.getElementById("nav-links");

  function setMenu(open) {
    if (!menuBtn || !navLinks) return;
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      setMenu(!navLinks.classList.contains("open"));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("open")) return;
      if (!e.target.closest(".nav-right")) setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) setMenu(false);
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

  /* ---------- page config (CMS "pages" overrides) ---------- */

  var heroInits = [];

  var SECTION_ORDER = ["work", "services", "experience", "labs", "gallery", "about", "contact"];

  // normalise sections config — accepts the new ordered array or the
  // legacy { id: bool } map + headings object
  function normalizeSections(p) {
    if (Array.isArray(p.sections)) return p.sections;
    if (p.sections && typeof p.sections === "object") {
      return SECTION_ORDER.map(function (id) {
        return {
          id: id,
          visible: !!p.sections[id],
          title: (p.headings || {})[id],
        };
      });
    }
    return null;
  }

  function hiddenSectionIds(sections) {
    var hidden = {};
    (sections || []).forEach(function (s) { if (s.visible === false) hidden[s.id] = true; });
    return hidden;
  }

  function applySections(sections) {
    if (!sections || !document.querySelector(".hero")) return;
    var hiddenIds = hiddenSectionIds(sections);
    sections.forEach(function (s) {
      var el = document.getElementById(s.id);
      if (el) el.hidden = s.visible === false;
      if (s.title) {
        var h = document.getElementById(s.id + "-heading");
        if (h) h.textContent = s.title;
      }
    });
    // ordering: reposition configured sections inside <main>
    var main = document.getElementById("main");
    if (main) {
      sections.forEach(function (s) {
        var el = document.getElementById(s.id);
        if (el && el.parentNode === main) main.appendChild(el);
      });
    }
  }

  function applyNav(nav, sections) {
    var ul = document.getElementById("nav-links");
    if (!ul || !Array.isArray(nav)) return;
    var onHome = !!document.querySelector(".hero");
    var hiddenIds = hiddenSectionIds(sections);
    ul.innerHTML = "";
    nav.forEach(function (l) {
      if (!l || !l.label || !l.href || l.visible === false) return;
      var href = l.href;
      var anchor = href.charAt(0) === "#" ? href.slice(1) : null;
      if (anchor && hiddenIds[anchor]) return;
      if (anchor && !onHome) href = "/" + href;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = href;
      a.textContent = l.label;
      if (l.cta) a.className = "nav-cta";
      if (l.newTab) { a.target = "_blank"; a.rel = "noopener"; }
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  function applyFooter(footer) {
    var el = document.querySelector(".site-footer .container");
    if (!el || !footer || typeof footer !== "object") return;
    el.innerHTML = "";
    var cols = Array.isArray(footer.columns) ? footer.columns.filter(function (c) {
      return c && (c.title || (Array.isArray(c.links) && c.links.length));
    }) : [];
    var social = Array.isArray(footer.social) ? footer.social.filter(function (l) {
      return l && l.label && l.href;
    }) : [];
    if (cols.length || social.length) {
      var grid = document.createElement("div");
      grid.className = "footer-grid";
      cols.slice(0, 4).forEach(function (c) {
        var col = document.createElement("div");
        if (c.title) {
          var h = document.createElement("h3");
          h.className = "footer-col-title";
          h.textContent = c.title;
          col.appendChild(h);
        }
        var ul = document.createElement("ul");
        ul.className = "footer-links";
        (c.links || []).forEach(function (l) {
          if (!l || !l.label || !l.href) return;
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = l.href;
          a.textContent = l.label;
          if (/^https?:/i.test(l.href)) { a.target = "_blank"; a.rel = "noopener"; }
          li.appendChild(a);
          ul.appendChild(li);
        });
        col.appendChild(ul);
        grid.appendChild(col);
      });
      if (social.length) {
        var sc = document.createElement("div");
        var sh = document.createElement("h3");
        sh.className = "footer-col-title";
        sh.textContent = "Follow";
        sc.appendChild(sh);
        var sul = document.createElement("ul");
        sul.className = "footer-links";
        social.forEach(function (l) {
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = l.href;
          a.textContent = l.label;
          a.target = "_blank";
          a.rel = "noopener";
          li.appendChild(a);
          sul.appendChild(li);
        });
        sc.appendChild(sul);
        grid.appendChild(sc);
      }
      el.appendChild(grid);
    }
    var legal = document.createElement("p");
    legal.className = "footer-legal";
    legal.innerHTML = footer.legal ||
      "&copy; <span id=\"year\">" + new Date().getFullYear() + "</span> Benjamin Wild";
    el.appendChild(legal);
  }

  var THEME_VARS = ["accent", "accent2", "bg", "card", "text", "muted", "border"];

  function applyTheme(theme) {
    if (!theme || typeof theme !== "object") return;
    var css = "";
    ["dark", "light"].forEach(function (mode) {
      var t = theme[mode];
      if (!t) return;
      var decls = [];
      THEME_VARS.forEach(function (k) {
        var v = t[k];
        if (v && /^#[0-9a-fA-F]{3,8}$/.test(v)) {
          decls.push("--" + (k === "accent2" ? "accent-2" : k) + ":" + v);
        }
      });
      if (decls.length) css += ':root[data-theme="' + mode + '"]{' + decls.join(";") + "}";
    });
    if (theme.radius && /^\d+(\.\d+)?px$/.test(theme.radius)) {
      css += ":root{--radius:" + theme.radius + "}";
    }
    if (!css) return;
    var st = document.createElement("style");
    st.id = "cms-theme";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function applyPageConfig() {
    return Promise.all([
      fetchContent("pages", "pages.json"),
      fetchContent("site", "site.json"),
    ]).then(function (res) {
      var p = res[0], site = res[1];
      if (site && site.theme) applyTheme(site.theme);
      if (!p || typeof p !== "object") return;
      var sections = normalizeSections(p);
      applyNav(p.nav, sections);
      applyFooter(p.footer);
      if (!document.querySelector(".hero")) return;
      applySections(sections);
      // hero text overrides
      if (p.hero) {
        var lines = document.querySelectorAll(".tech-text");
        if (p.hero.line1 && lines[0]) lines[0].dataset.text = p.hero.line1;
        if (p.hero.line2 && lines[1]) lines[1].dataset.text = p.hero.line2;
        var h1 = document.getElementById("hero-heading");
        if (h1 && (p.hero.line1 || p.hero.line2)) {
          h1.textContent = (p.hero.line1 || "") + " " + (p.hero.line2 || "");
        }
        if (p.hero.subline) {
          var sub = document.querySelector(".hero-sub");
          if (sub) sub.textContent = p.hero.subline;
        }
      }
      // meta description
      if (p.meta && p.meta.description) {
        var md = document.querySelector('meta[name="description"]');
        if (md) md.setAttribute("content", p.meta.description);
      }
      // legacy headings map still honoured
      if (p.headings && !Array.isArray(p.sections)) {
        Object.keys(p.headings).forEach(function (id) {
          var h = document.getElementById(id + "-heading");
          if (h) h.textContent = p.headings[id];
        });
      }
    }).catch(function () {});
  }

  function initHeroText() {
    if (typeof initTechText !== "function") return;
    var els = Array.prototype.slice.call(document.querySelectorAll(".tech-text"));
    if (!els.length) return;
    var maxChars = Math.max.apply(null, els.map(function (el) {
      return (el.dataset.text || "").length;
    }));
    var fontSize = Math.max(34, Math.min(120, els[0].clientWidth / (maxChars * 0.5)));
    els.forEach(function (el) {
      var s = {
        text: el.dataset.text || "",
        fontWeight: 700,
        fontSize: fontSize,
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
      heroInits.push(initTechText(el, s));
    });
  }

  function boot() {
    applyPageConfig().then(initHeroText, initHeroText);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* ---------- content fetching (KV CMS override -> static JSON fallback) ---------- */

  function fetchContent(key, fallbackUrl) {
    return fetch("/api/content?key=" + encodeURIComponent(key))
      .then(function (r) {
        if (r.ok) return r.json();
        return fetch(fallbackUrl).then(function (r2) {
          return r2.ok ? r2.json() : Promise.reject(r2.status);
        });
      });
  }

  /* ---------- projects: expanding tiles ---------- */

  var workGrid = document.getElementById("work-grid");
  var labsGrid = document.getElementById("labs-grid");
  var filters = document.getElementById("project-filters");

  var ICON_GH = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-github" viewBox="0 0 16 16"> <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg>';
  var ICON_EXT = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16"> <path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/> <path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/></svg>';
  var ICON_X = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16"> <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/></svg>';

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
    img.alt = p.imageAlt || p.title + " screenshot";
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

    if (p.featured) {
      var badge = document.createElement("span");
      badge.className = "tile-badge";
      badge.textContent = "Featured";
      media.appendChild(badge);
    }

    btn.appendChild(media);
    tile.appendChild(btn);

    var info = document.createElement("div");
    info.className = "tile-info";

    var body = document.createElement("div");
    body.className = "tile-info-body";

    var h3 = document.createElement("h3");
    h3.textContent = p.title;
    body.appendChild(h3);

    var meta = [p.type, p.year, p.role].filter(Boolean).join(" \u00b7 ");
    if (meta) {
      var metaEl = document.createElement("p");
      metaEl.className = "tile-meta";
      metaEl.textContent = meta;
      body.appendChild(metaEl);
    }

    var desc = document.createElement("p");
    desc.textContent = p.description;
    body.appendChild(desc);

    if (p.outcome) {
      var out = document.createElement("p");
      out.className = "tile-outcome";
      out.textContent = p.outcome;
      body.appendChild(out);
    }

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
    if (p.github || p.live) {
      if (p.github) {
        var gh = document.createElement("a");
        gh.href = p.github;
        gh.innerHTML = ICON_GH + ' View on GitHub';
        gh.target = "_blank";
        gh.rel = "noopener";
        links.appendChild(gh);
      }
      if (p.live) {
        var lv = document.createElement("a");
        lv.href = p.live;
        lv.innerHTML = ICON_EXT + ' Live site';
        lv.target = "_blank";
        lv.rel = "noopener";
        links.appendChild(lv);
      }
      body.appendChild(links);
    }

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
    closeBtn.innerHTML = ICON_X;
    closeBtn.addEventListener("click", function () { setTileOpen(tile, false); });
    tile.appendChild(closeBtn);

    btn.addEventListener("click", function () {
      setTileOpen(tile, !tile.classList.contains("expanded"));
    });

    return tile;
  }

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setTileOpen(tile, open) {
    var grid = tile.parentElement;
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
    if (e.key !== "Escape") return;
    var openTile = document.querySelector(".project-tile.expanded");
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

  function renderGrid(grid, items) {
    var cats = [];
    var cards = items.map(function (p, i) {
      if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
      var c = tileEl(p, i);
      grid.appendChild(c);
      return c;
    });
    grid.style.minHeight = "0";
    return { cats: cats, cards: cards };
  }

  if (workGrid || labsGrid) {
    fetchContent("projects", "projects.json")
      .then(function (projects) {
        if (!Array.isArray(projects)) return;
        projects = projects.filter(function (p) { return !p.draft; });
        if (workGrid) {
          var w = renderGrid(workGrid, projects.filter(function (p) { return (p.section || "work") === "work"; }));
          if (filters) buildFilters(w.cats, w.cards);
        }
        if (labsGrid) {
          renderGrid(labsGrid, projects.filter(function (p) { return p.section === "lab"; }));
        }
      })
      .catch(function () {
        if (workGrid) workGrid.innerHTML = '<p class="noscript-projects">Work portfolio — see the <a href="/assets/benjamin-wild-cv.pdf">CV</a> for recent work.</p>';
      });
  }

  /* ---------- experience timeline ---------- */

  var timeline = document.getElementById("exp-timeline");
  var edu = document.getElementById("exp-education");
  if (timeline) {
    fetchContent("experience", "experience.json")
      .then(function (data) {
        (data.roles || []).forEach(function (r) {
          var item = document.createElement("div");
          item.className = "timeline-item";

          var head = document.createElement("div");
          head.className = "timeline-head";

          var role = document.createElement("h3");
          role.textContent = r.role;
          head.appendChild(role);

          var org = document.createElement("span");
          org.className = "timeline-org";
          org.textContent = [r.org, r.dates].filter(Boolean).join(" — ");
          head.appendChild(org);
          item.appendChild(head);

          if (r.summary) {
            var s = document.createElement("p");
            s.className = "timeline-summary";
            s.textContent = r.summary;
            item.appendChild(s);
          }
          if (Array.isArray(r.points) && r.points.length) {
            var ul = document.createElement("ul");
            ul.className = "timeline-points";
            r.points.forEach(function (pt) {
              var li = document.createElement("li");
              li.textContent = pt;
              ul.appendChild(li);
            });
            item.appendChild(ul);
          }
          if (Array.isArray(r.tags) && r.tags.length) {
            var ul2 = document.createElement("ul");
            ul2.className = "project-tags";
            r.tags.forEach(function (t) {
              var li = document.createElement("li");
              li.textContent = t;
              ul2.appendChild(li);
            });
            item.appendChild(ul2);
          }
          timeline.appendChild(item);
        });

        if (edu && (Array.isArray(data.education) && data.education.length || Array.isArray(data.tools) && data.tools.length || Array.isArray(data.certifications) && data.certifications.length)) {
          var wrap = document.createElement("div");
          wrap.className = "exp-extra";

          if (Array.isArray(data.education) && data.education.length) {
            var eh = document.createElement("h3");
            eh.textContent = "Education";
            wrap.appendChild(eh);
            var el2 = document.createElement("ul");
            el2.className = "exp-list";
            data.education.forEach(function (e2) {
              var li = document.createElement("li");
              li.innerHTML = "<strong></strong> <span class=\"muted\"></span>";
              li.querySelector("strong").textContent = e2.title;
              li.querySelector(".muted").textContent = [e2.org, e2.dates].filter(Boolean).join(" — ");
              el2.appendChild(li);
            });
            wrap.appendChild(el2);
          }
          if (Array.isArray(data.certifications) && data.certifications.length) {
            var ch = document.createElement("h3");
            ch.textContent = "Certifications";
            wrap.appendChild(ch);
            var cl = document.createElement("ul");
            cl.className = "exp-list";
            data.certifications.forEach(function (c2) {
              var li = document.createElement("li");
              li.textContent = c2;
              cl.appendChild(li);
            });
            wrap.appendChild(cl);
          }
          if (Array.isArray(data.tools) && data.tools.length) {
            var th = document.createElement("h3");
            th.textContent = "Tools & disciplines";
            wrap.appendChild(th);
            var tl = document.createElement("ul");
            tl.className = "project-tags";
            data.tools.forEach(function (t2) {
              var li = document.createElement("li");
              li.textContent = t2;
              tl.appendChild(li);
            });
            wrap.appendChild(tl);
          }
          edu.appendChild(wrap);
        }
      })
      .catch(function () {
        timeline.innerHTML = '<p class="noscript-projects">Experience details are on the <a href="/assets/benjamin-wild-cv.pdf">downloadable CV</a>.</p>';
      });
  }

  /* ---------- availability ---------- */

  var availEl = document.getElementById("availability-text");
  if (availEl) {
    fetchContent("site", "site.json")
      .then(function (s) { if (s && s.availability) availEl.textContent = s.availability; })
      .catch(function () {});
  }

  /* ---------- gallery ---------- */

  var gallerySection = document.getElementById("gallery");
  var galleryGrid = document.getElementById("gallery-grid");
  if (gallerySection && galleryGrid) {
    fetch("/api/gallery").then(function (r) { return r.ok ? r.json() : { images: [] }; })
      .then(function (d) { return d.images && d.images.length ? d.images : fetchContent("gallery", "gallery.json"); })
      .catch(function () { return fetchContent("gallery", "gallery.json"); })
      .then(function (items) {
        if (!Array.isArray(items) || !items.length) return;
        items.forEach(function (g) {
          var fig = document.createElement("figure");
          fig.className = "gallery-item";
          var img = document.createElement("img");
          img.src = g.src;
          img.alt = g.alt || g.caption || "Gallery image";
          img.loading = "lazy";
          img.decoding = "async";
          fig.appendChild(img);
          if (g.caption) {
            var fc = document.createElement("figcaption");
            fc.textContent = g.caption;
            fig.appendChild(fc);
          }
          galleryGrid.appendChild(fig);
        });
        gallerySection.hidden = false;
      })
      .catch(function () {});
  }

  /* ---------- blog ---------- */

  var postList = document.getElementById("post-list");
  if (postList) {
    fetchContent("posts", "posts.json")
      .then(function (posts) {
        if (Array.isArray(posts)) posts = posts.filter(function (p) {
          return !p.draft && p.status !== "draft";
        });
        if (!Array.isArray(posts) || !posts.length) {
          postList.innerHTML = '<p class="noscript-projects">No posts yet — check back soon.</p>';
          return;
        }
        posts.forEach(function (p) {
          var art = document.createElement("article");
          art.className = "post";
          var h3 = document.createElement("h3");
          h3.className = "post-title";
          h3.textContent = p.title;
          art.appendChild(h3);
          if (p.date) {
            var d = document.createElement("p");
            d.className = "post-date muted";
            d.textContent = p.date;
            art.appendChild(d);
          }
          if (p.excerpt) {
            var ex = document.createElement("p");
            ex.className = "post-excerpt";
            ex.textContent = p.excerpt;
            art.appendChild(ex);
          }
          if (p.body) {
            var det = document.createElement("details");
            det.className = "post-body";
            var sum = document.createElement("summary");
            sum.textContent = "Read post";
            det.appendChild(sum);
            var pd = document.createElement("p");
            pd.textContent = p.body;
            det.appendChild(pd);
            art.appendChild(det);
          }
          postList.appendChild(art);
        });
      })
      .catch(function () {
        postList.innerHTML = '<p class="noscript-projects">No posts yet — check back soon.</p>';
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
