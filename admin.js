(function () {
  "use strict";

  /* ---------- content schemas ---------- */

  // default theme tokens (mirror styles.css) — merged in when a saved
  // site doc predates the theme manager
  var DEFAULT_THEME = {
    dark: { accent: "#38bdf8", accent2: "#a5d8ff", bg: "#0c1220", card: "#141b2d", text: "#e8f1fb", muted: "#9db1c7", border: "#233047" },
    light: { accent: "#0369a1", accent2: "#38bdf8", bg: "#f2f8fd", card: "#ffffff", text: "#14202e", muted: "#4a6076", border: "#d7e6f2" },
    radius: "16px",
  };

  var SECTION_DEFS = {
    site: {
      label: "Site Settings",
      single: true,
      groups: [
        {
          title: "General",
          fields: [
            { key: "availability", label: "Availability line (hero pill)", type: "text" },
          ],
        },
        {
          title: "Theme — dark mode tokens",
          fields: [
            { key: "theme.dark.accent", label: "Accent", type: "color" },
            { key: "theme.dark.accent2", label: "Accent (secondary)", type: "color" },
            { key: "theme.dark.bg", label: "Background", type: "color" },
            { key: "theme.dark.card", label: "Card", type: "color" },
            { key: "theme.dark.text", label: "Text", type: "color" },
            { key: "theme.dark.muted", label: "Muted text", type: "color" },
            { key: "theme.dark.border", label: "Border", type: "color" },
          ],
        },
        {
          title: "Theme — light mode tokens",
          fields: [
            { key: "theme.light.accent", label: "Accent", type: "color" },
            { key: "theme.light.accent2", label: "Accent (secondary)", type: "color" },
            { key: "theme.light.bg", label: "Background", type: "color" },
            { key: "theme.light.card", label: "Card", type: "color" },
            { key: "theme.light.text", label: "Text", type: "color" },
            { key: "theme.light.muted", label: "Muted text", type: "color" },
            { key: "theme.light.border", label: "Border", type: "color" },
          ],
        },
        {
          title: "Theme — shape",
          fields: [
            { key: "theme.radius", label: "Corner radius (e.g. 16px)", type: "text" },
          ],
        },
      ],
    },
    pages: {
      label: "Pages",
      single: true,
      groups: [
        {
          title: "Navigation",
          fields: [
            { key: "nav", label: "Menu links (top to bottom = left to right)", type: "rows", rowFields: [
              { key: "label", label: "Label", type: "text" },
              { key: "href", label: "URL (#section, /page or https://)", type: "text" },
              { key: "visible", label: "Show", type: "checkbox", defaultChecked: true },
              { key: "newTab", label: "New tab", type: "checkbox" },
              { key: "cta", label: "Button style", type: "checkbox" },
            ]},
          ],
        },
        {
          title: "Homepage sections (order, heading, visibility)",
          fields: [
            { key: "sections", label: "", type: "rows", rowFields: [
              { key: "id", label: "Section", type: "readonly" },
              { key: "title", label: "Heading", type: "text" },
              { key: "visible", label: "Show", type: "checkbox", defaultChecked: true },
            ], noAdd: true },
          ],
        },
        {
          title: "Hero",
          fields: [
            { key: "hero.line1", label: "Headline — line 1", type: "text" },
            { key: "hero.line2", label: "Headline — line 2", type: "text" },
            { key: "hero.subline", label: "Subline", type: "textarea" },
          ],
        },
        {
          title: "SEO",
          fields: [
            { key: "meta.description", label: "Meta description", type: "textarea" },
          ],
        },
        {
          title: "Footer",
          fields: [
            { key: "footer.columns", label: "Link columns (up to 4)", type: "rows", rowTitle: "column", rowFields: [
              { key: "title", label: "Column title", type: "text" },
              { key: "links", label: "Links — one per line: Label — URL", type: "links" },
            ], maxRows: 4 },
            { key: "footer.social", label: "Social links — one per line: Label — URL", type: "links" },
            { key: "footer.legal", label: "Legal line (blank = automatic © year)", type: "text" },
          ],
        },
      ],
    },
    projects: {
      label: "Work & Labs",
      list: true,
      titleKey: "title",
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "section", label: "Section", type: "select", options: ["work", "lab"] },
        { key: "category", label: "Category (filter)", type: "text" },
        { key: "type", label: "Type (client/personal)", type: "text" },
        { key: "year", label: "Year", type: "text" },
        { key: "role", label: "Your role", type: "text" },
        { key: "client", label: "Client", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
        { key: "outcome", label: "Outcome (one result)", type: "textarea" },
        { key: "tags", label: "Tags (comma separated)", type: "csv" },
        { key: "image", label: "Image path or /api/media/ URL", type: "text" },
        { key: "imageAlt", label: "Image alt text", type: "text" },
        { key: "srcset", label: "Image srcset", type: "text" },
        { key: "github", label: "GitHub URL", type: "text" },
        { key: "live", label: "Live URL", type: "text" },
        { key: "page", label: "Detail page (e.g. /uq)", type: "text" },
        { key: "featured", label: "Featured (shows a badge)", type: "checkbox" },
        { key: "draft", label: "Draft (hidden)", type: "checkbox" },
      ],
    },
    experience: {
      label: "Experience",
      list: true,
      titleKey: "role",
      object: "roles",
      extras: [
        { key: "education", label: "Education (one per line: Title — Org — Dates)", type: "edu" },
        { key: "certifications", label: "Certifications (one per line)", type: "lines" },
        { key: "tools", label: "Tools & disciplines (comma separated)", type: "csv" },
      ],
      fields: [
        { key: "role", label: "Role", type: "text" },
        { key: "org", label: "Organisation", type: "text" },
        { key: "dates", label: "Dates", type: "text" },
        { key: "summary", label: "Summary", type: "textarea" },
        { key: "points", label: "Achievements (one per line)", type: "lines" },
        { key: "tags", label: "Tools (comma separated)", type: "csv" },
      ],
    },
    gallery: {
      label: "Gallery",
      list: true,
      titleKey: "caption",
      fields: [
        { key: "src", label: "Image path or /api/media/ URL", type: "text" },
        { key: "alt", label: "Alt text", type: "text" },
        { key: "caption", label: "Caption", type: "text" },
      ],
    },
    posts: {
      label: "Blog",
      list: true,
      titleKey: "title",
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "date", label: "Date (e.g. Jan 2026)", type: "text" },
        { key: "slug", label: "Slug (optional)", type: "text" },
        { key: "status", label: "Status", type: "select", options: ["published", "draft"] },
        { key: "cover", label: "Cover image (path or /api/media/ URL)", type: "text" },
        { key: "tags", label: "Tags (comma separated)", type: "csv" },
        { key: "excerpt", label: "Excerpt", type: "textarea" },
        { key: "body", label: "Post body", type: "body" },
      ],
    },
  };

  var MENU = [
    { id: "dashboard", label: "Dashboard" },
    { id: "site", label: "Site Settings" },
    { id: "pages", label: "Pages" },
    { id: "projects", label: "Work & Labs" },
    { id: "experience", label: "Experience" },
    { id: "posts", label: "Blog" },
    { id: "media", label: "Media" },
    { id: "users", label: "Users" },
  ];

  var state = { data: null, view: null, sel: null, email: null, editing: false, dirty: false, mediaNames: [] };
  var $ = function (id) { return document.getElementById(id); };

  function note(msg, cls) {
    var s = $("admin-status");
    s.textContent = msg;
    s.className = "form-status " + (cls || "");
  }

  function markDirty() { state.dirty = true; }
  function confirmDiscard() {
    if (state.dirty && !confirm("Discard unsaved changes?")) return false;
    state.dirty = false;
    return true;
  }

  function api(path, opts) {
    return fetch(path, opts).then(function (r) {
      if (r.status === 401 && location.pathname === "/admin") {
        showLogin();
        throw new Error("unauthorized");
      }
      return r;
    });
  }

  /* ---------- auth views ---------- */

  function showLogin() {
    $("app").hidden = true;
    $("reset-view").hidden = true;
    $("login-view").hidden = false;
  }

  var resetToken = new URLSearchParams(location.search).get("reset");
  var devPw = new URLSearchParams(location.search).get("pw");
  var isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (resetToken) {
    $("reset-view").hidden = false;
  } else if (devPw && isLocal) {
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "hello@benjaminwild.co.uk", password: devPw }),
    }).then(function (r) {
      if (r.ok) { state.email = "hello@benjaminwild.co.uk"; boot(); }
      else showLogin();
    }).catch(showLogin);
  } else {
    api("/api/auth").then(function (r) { return r.json(); }).then(function (d) {
      if (d.authenticated) { state.email = d.email; boot(); }
      else showLogin();
    }).catch(function (e) {
      if (e.message !== "unauthorized") showLogin();
    });
  }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var ls = $("login-status");
    ls.textContent = "Signing in…";
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: $("admin-email").value,
        password: $("admin-password").value,
      }),
    }).then(function (r) {
      if (r.ok) { ls.textContent = ""; boot(); }
      else ls.textContent = "Invalid email or password.";
    }).catch(function () { ls.textContent = "Network error."; });
  });

  $("forgot-link").addEventListener("click", function () {
    $("login-form").hidden = true;
    $("forgot-form").hidden = false;
    $("forgot-email").value = $("admin-email").value;
  });
  $("forgot-back").addEventListener("click", function () {
    $("forgot-form").hidden = true;
    $("login-form").hidden = false;
  });
  $("forgot-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var fs = $("forgot-status");
    fs.textContent = "Sending…";
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "forgot", email: $("forgot-email").value }),
    }).then(function () {
      fs.textContent = "If that account exists, a reset link is on its way.";
    }).catch(function () { fs.textContent = "Network error."; });
  });

  $("reset-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var rs = $("reset-status");
    var p1 = $("reset-password").value, p2 = $("reset-password2").value;
    if (p1 !== p2) { rs.textContent = "Passwords don't match."; return; }
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset", token: resetToken, password: p1 }),
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (res.ok) {
        rs.textContent = "Password updated — sign in below.";
        setTimeout(function () { location.href = "/admin"; }, 1500);
      } else {
        rs.textContent = res.d.error || "Reset failed.";
      }
    }).catch(function () { rs.textContent = "Network error."; });
  });

  $("logout-btn").addEventListener("click", function () {
    fetch("/api/auth", { method: "DELETE" }).then(function () { location.reload(); });
  });

  /* ---------- app boot + menu ---------- */

  var at = $("admin-theme-btn");
  if (at) {
    var cur = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    at.textContent = cur === "light" ? "Dark mode" : "Light mode";
    at.addEventListener("click", function () {
      var next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("bw-admin-theme", next); } catch (e) {}
      at.textContent = next === "light" ? "Dark mode" : "Light mode";
    });
  }

  function boot() {
    showLoginDone();
    $("admin-user").textContent = state.email || "";
    renderMenu();
    api("/api/cms").then(function (r) { return r.json(); }).then(function (data) {
      state.data = data;
      var qs = new URLSearchParams(location.search);
      var want = qs.get("tab");
      showView(MENU.some(m => m.id === want) ? want : "dashboard");
      var selQ = qs.get("sel");
      if (selQ !== null && SECTION_DEFS[state.view] && !SECTION_DEFS[state.view].single) {
        var def = SECTION_DEFS[state.view];
        var arr = items();
        var n = parseInt(selQ, 10);
        state.sel = (n >= 0 && n < arr.length) ? n
          : (selQ === "extras" && def.extras ? "extras" : null);
        renderList();
        renderForm();
      }
    }).catch(function (e) {
      if (e.message !== "unauthorized") note("Could not load content.", "error");
    });
  }

  function showLoginDone() {
    $("login-view").hidden = true;
    $("reset-view").hidden = true;
    $("app").hidden = false;
  }

  function renderMenu() {
    var nav = $("admin-menu");
    nav.innerHTML = "";
    MENU.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "menu-btn";
      b.dataset.view = m.id;
      b.textContent = m.label;
      b.addEventListener("click", function () {
        if (b.dataset.view === state.view) return;
        if (!confirmDiscard()) return;
        showView(m.id);
      });
      nav.appendChild(b);
    });
  }

  function showView(view) {
    state.view = view;
    state.sel = null;
    state.editing = false;
    document.querySelectorAll(".admin-view").forEach(function (v) { v.hidden = true; });
    document.querySelectorAll(".menu-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.view === view);
    });
    note("");
    if (view === "dashboard") { $("view-dashboard").hidden = false; renderDashboard(); }
    else if (view === "media") { $("view-media").hidden = false; renderMedia(); }
    else if (view === "users") { $("view-users").hidden = false; renderUsers(); }
    else if (SECTION_DEFS[view]) {
      $("view-editor").hidden = false;
      $("editor-title").textContent = SECTION_DEFS[view].label;
      renderList();
      renderForm();
    }
  }

  /* ---------- dashboard ---------- */

  function renderDashboard() {
    var g = $("dash-stats");
    g.innerHTML = '<p class="muted">Loading…</p>';
    var d = state.data || {};
    var projects = Array.isArray(d.projects) ? d.projects.filter(function (p) { return !p.draft; }) : [];
    var work = projects.filter(function (p) { return (p.section || "work") === "work"; }).length;
    var labs = projects.filter(function (p) { return p.section === "lab"; }).length;
    var roles = (d.experience && d.experience.roles) ? d.experience.roles.length : 0;
    var stats = [
      ["Work items", work],
      ["Lab projects", labs],
      ["Experience roles", roles],
      ["Gallery images", Array.isArray(d.gallery) ? d.gallery.length : 0],
      ["Blog posts", Array.isArray(d.posts) ? d.posts.length : 0],
    ];
    var extra = Promise.all([
      api("/api/media").then(function (r) { return r.json(); }).catch(function () { return { files: [] }; }),
      api("/api/users").then(function (r) { return r.json(); }).catch(function () { return { users: [] }; }),
    ]).then(function (res) {
      stats.push(["Media files", res[0].files.length]);
      stats.push(["Admin users", res[1].users.length]);
      draw();
    });
    function draw() {
      g.innerHTML = "";
      stats.forEach(function (s) {
        var c = document.createElement("div");
        c.className = "stat-card";
        c.innerHTML = '<strong></strong><span></span>';
        c.querySelector("strong").textContent = s[1];
        c.querySelector("span").textContent = s[0];
        g.appendChild(c);
      });
      $("dash-note").innerHTML =
        "Availability: " + ((d.site && d.site.availability) || "Available on request") +
        ' — edit under <a href="/admin?tab=site">Site</a>.';
      var acts = $("dash-actions");
      if (acts && !acts.dataset.built) {
        acts.dataset.built = "1";
        var ex = document.createElement("button");
        ex.type = "button";
        ex.className = "btn btn-outline btn-sm";
        ex.textContent = "Export all content (JSON)";
        ex.addEventListener("click", function () {
          var blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "portfolio-content-" + new Date().toISOString().slice(0, 10) + ".json";
          a.click();
          URL.revokeObjectURL(a.href);
        });
        acts.appendChild(ex);
        var view = document.createElement("a");
        view.className = "btn btn-outline btn-sm";
        view.href = "/";
        view.target = "_blank";
        view.textContent = "View live site";
        acts.appendChild(view);
      }
    }
    extra.catch(function () { draw(); });
  }

  /* ---------- shared editor ---------- */

  function getPath(obj, path) {
    return path.split(".").reduce(function (o, k) {
      return o && typeof o === "object" ? o[k] : undefined;
    }, obj);
  }
  function setPath(obj, path, val) {
    var parts = path.split(".");
    var o = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (typeof o[parts[i]] !== "object" || o[parts[i]] === null) o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = val;
  }

  function items() {
    var sec = SECTION_DEFS[state.view];
    if (sec.single) return null;
    if (sec.object) return state.data[state.view][sec.object] || [];
    return state.data[state.view] || [];
  }

  function renderList() {
    var list = $("admin-list");
    list.innerHTML = "";
    var sec = SECTION_DEFS[state.view];
    list.closest(".admin-editor").classList.toggle("single", !!sec.single);
    if (sec.single) { list.hidden = true; return; }
    list.hidden = false;
    // Work & Labs gets filter chips (All / Work / Labs)
    if (state.view === "projects") {
      var filt = document.createElement("div");
      filt.className = "list-filters";
      [["all", "All"], ["work", "Work"], ["lab", "Labs"]].forEach(function (pr) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "chip" + ((state.listFilter || "all") === pr[0] ? " active" : "");
        c.textContent = pr[1];
        c.addEventListener("click", function () {
          state.listFilter = pr[0];
          renderList();
        });
        filt.appendChild(c);
      });
      list.appendChild(filt);
    }
    items().forEach(function (it, i) {
      if (state.view === "projects" && (state.listFilter || "all") !== "all"
          && (it.section || "work") !== state.listFilter) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "admin-item" + (i === state.sel ? " active" : "");
      b.textContent = it[sec.titleKey] || "(untitled)";
      b.addEventListener("click", function () {
        if (i === state.sel) return;
        if (!confirmDiscard()) return;
        state.sel = i;
        renderList();
        renderForm();
      });
      list.appendChild(b);
    });
    if (sec.extras) {
      var ex = document.createElement("button");
      ex.type = "button";
      ex.className = "admin-item" + (state.sel === "extras" ? " active" : "");
      ex.textContent = "Education & tools";
      ex.addEventListener("click", function () {
        if (state.sel === "extras") return;
        if (!confirmDiscard()) return;
        state.sel = "extras";
        renderList();
        renderForm();
      });
      list.appendChild(ex);
    }
  }

  /* minimal markdown for the blog Write/Preview toggle */
  function mdLite(src) {
    var esc = function (t) {
      return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };
    var inline = function (t) {
      return esc(t)
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\[([^\]]+)\]\((https?:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    };
    var out = [], list = null;
    src.split("\n").forEach(function (line) {
      var t = line.trim();
      if (t.slice(0, 2) === "- ") {
        if (!list) { list = document.createElement("ul"); out.push(list); }
        var li = document.createElement("li");
        li.innerHTML = inline(t.slice(2));
        list.appendChild(li);
        return;
      }
      list = null;
      if (!t) return;
      if (t.slice(0, 3) === "###" || t.slice(0, 2) === "##" || t.slice(0, 1) === "#") {
        var h = document.createElement("h3");
        h.innerHTML = inline(t.replace(/^#+\s*/, ""));
        out.push(h);
        return;
      }
      var p = document.createElement("p");
      p.innerHTML = inline(t);
      out.push(p);
    });
    return out;
  }

  /* row editor: array of objects with sub-fields, add/remove/reorder */
  function rowsEl(f, value) {
    var box = document.createElement("div");
    box.className = "rows-field";
    box.dataset.key = f.key;
    box.dataset.ftype = "rows";
    var rows = Array.isArray(value) ? value : [];

    function rowEl(row, idx) {
      var d = document.createElement("div");
      d.className = "row-item";
      (f.rowFields || []).forEach(function (rf) {
        var cell = document.createElement("label");
        cell.className = "row-cell" + (rf.type === "checkbox" ? " row-check" : "");
        var cap = document.createElement("span");
        cap.className = "row-cell-label";
        cap.textContent = rf.label;
        cell.appendChild(cap);
        var inp;
        if (rf.type === "readonly") {
          inp = document.createElement("input");
          inp.type = "text";
          inp.readOnly = true;
          inp.value = row[rf.key] || "";
        } else if (rf.type === "checkbox") {
          inp = document.createElement("input");
          inp.type = "checkbox";
          inp.checked = row[rf.key] === undefined ? !!rf.defaultChecked : !!row[rf.key];
        } else if (rf.type === "lines" || rf.type === "links") {
          inp = document.createElement("textarea");
          inp.rows = 3;
          var v = row[rf.key];
          if (rf.type === "links" && Array.isArray(v)) {
            v = v.map(function (l) {
              return typeof l === "object" ? [l.label, l.href].filter(Boolean).join(" — ") : l;
            });
          }
          inp.value = Array.isArray(v) ? v.join("\n") : (v || "");
        } else {
          inp = document.createElement("input");
          inp.type = "text";
          inp.value = row[rf.key] || "";
        }
        inp.dataset.rkey = rf.key;
        inp.dataset.rtype = rf.type;
        cell.appendChild(inp);
        d.appendChild(cell);
      });
      var tools = document.createElement("div");
      tools.className = "row-tools";
      if (!f.noReorder) {
        var up = document.createElement("button");
        up.type = "button";
        up.className = "btn btn-ghost btn-sm";
        up.textContent = "↑";
        up.title = "Move up";
        up.addEventListener("click", function () {
          var p = d.previousElementSibling;
          if (p) { d.parentNode.insertBefore(d, p); markDirty(); }
        });
        tools.appendChild(up);
        var dn = document.createElement("button");
        dn.type = "button";
        dn.className = "btn btn-ghost btn-sm";
        dn.textContent = "↓";
        dn.title = "Move down";
        dn.addEventListener("click", function () {
          var n = d.nextElementSibling;
          if (n && n.classList.contains("row-item")) { d.parentNode.insertBefore(n, d); markDirty(); }
        });
        tools.appendChild(dn);
      }
      if (!f.noAdd) {
        var rm = document.createElement("button");
        rm.type = "button";
        rm.className = "btn btn-ghost btn-sm danger-text";
        rm.textContent = "×";
        rm.title = "Remove row";
        rm.addEventListener("click", function () { d.remove(); markDirty(); });
        tools.appendChild(rm);
      }
      d.appendChild(tools);
      return d;
    }

    var list = document.createElement("div");
    list.className = "row-list";
    rows.forEach(function (r, i) { list.appendChild(rowEl(r || {}, i)); });
    box.appendChild(list);

    if (!f.noAdd) {
      var add = document.createElement("button");
      add.type = "button";
      add.className = "btn btn-outline btn-sm";
      add.textContent = "+ Add " + (f.rowTitle || "row");
      add.addEventListener("click", function () {
        if (f.maxRows && list.querySelectorAll(".row-item").length >= f.maxRows) return;
        list.appendChild(rowEl({}, 0));
        markDirty();
      });
      box.appendChild(add);
    }
    box.addEventListener("input", markDirty);
    box.addEventListener("change", markDirty);
    return box;
  }

  function fieldEl(f, value) {
    var wrap = document.createElement("div");
    wrap.className = "field" + (f.type === "rows" ? " field-rows" : "");
    var id = "f-" + f.key.replace(/\./g, "-");
    if (f.label) {
      var label = document.createElement("label");
      label.setAttribute("for", id);
      label.textContent = f.label;
      wrap.appendChild(label);
    }
    if (f.type === "rows") {
      wrap.appendChild(rowsEl(f, value));
      return wrap;
    }
    var el;
    if (f.type === "textarea" || f.type === "lines" || f.type === "edu" || f.type === "links" || f.type === "body") {
      el = document.createElement("textarea");
      el.rows = f.rows || (f.type === "body" ? 10 : 4);
      if (f.type === "lines") value = Array.isArray(value) ? value.join("\n") : "";
      else if (f.type === "edu") value = Array.isArray(value) ? value.map(function (e) {
        return [e.title, e.org, e.dates].filter(Boolean).join(" — ");
      }).join("\n") : "";
      else if (f.type === "links") value = Array.isArray(value) ? value.map(function (l) {
        return [l.label, l.href].filter(Boolean).join(" — ");
      }).join("\n") : "";
      el.value = value || "";
    } else {
      el = document.createElement("input");
      el.type = f.type === "checkbox" ? "checkbox" : "text";
      if (f.type === "checkbox") el.checked = !!value;
      else if (f.type === "csv") el.value = Array.isArray(value) ? value.join(", ") : (value || "");
      else el.value = value || "";
    }
    if (f.type === "select") {
      el = document.createElement("select");
      f.options.forEach(function (o) {
        var opt = document.createElement("option");
        opt.value = o;
        opt.textContent = o;
        el.appendChild(opt);
      });
      // posts: status maps onto legacy draft flag
      if (f.key === "status" && value === undefined) value = "published";
      el.value = value || f.options[0];
    }
    el.id = id;
    el.dataset.key = f.key;
    el.dataset.ftype = f.type;
    wrap.appendChild(el);

    // colour token: hex text input + swatch picker that fills it
    if (f.type === "color") {
      wrap.classList.add("field-color");
      var sw = document.createElement("input");
      sw.type = "color";
      sw.className = "color-swatch";
      sw.value = /^#[0-9a-fA-F]{6}$/.test(el.value) ? el.value : "#888888";
      sw.addEventListener("input", function () {
        el.value = sw.value;
        markDirty();
        updateContrast();
      });
      el.addEventListener("input", function () {
        if (/^#[0-9a-fA-F]{6}$/.test(el.value)) sw.value = el.value;
        updateContrast();
      });
      wrap.appendChild(sw);
    }

    // image-type fields: live preview + pick-from-media button
    if (f.key === "image" || f.key === "src" || f.key === "cover") {
      var tools = document.createElement("div");
      tools.className = "img-tools";
      var pick = document.createElement("button");
      pick.type = "button";
      pick.className = "btn btn-outline btn-sm";
      pick.textContent = "Pick from media";
      pick.addEventListener("click", function () { openMediaPicker(el); });
      tools.appendChild(pick);
      var pv = document.createElement("img");
      pv.className = "img-preview";
      pv.alt = "";
      pv.hidden = true;
      var sync = function () {
        var u = el.value.trim();
        pv.hidden = !u;
        if (u) pv.src = u;
      };
      el.addEventListener("input", sync);
      sync();
      tools.appendChild(pv);
      wrap.appendChild(tools);
    }

    // blog body: Write / Preview toggle
    if (f.type === "body") {
      var tog = document.createElement("button");
      tog.type = "button";
      tog.className = "btn btn-ghost btn-sm";
      tog.textContent = "Preview";
      var pane = document.createElement("div");
      pane.className = "post-preview";
      pane.hidden = true;
      tog.addEventListener("click", function () {
        var show = pane.hidden;
        if (show) {
          pane.innerHTML = "";
          mdLite(el.value).forEach(function (n) { pane.appendChild(n); });
        }
        pane.hidden = !show;
        el.hidden = show;
        tog.textContent = show ? "Write" : "Preview";
      });
      wrap.appendChild(tog);
      wrap.appendChild(pane);
    }
    return wrap;
  }

  function renderForm() {
    var form = $("item-form");
    form.innerHTML = "";
    var sec = SECTION_DEFS[state.view];
    $("delete-btn").hidden = true;
    $("new-btn").hidden = !!sec.single;

    if (sec.single) {
      state.editing = true;
      $("save-btn").hidden = false;
      var obj = state.data[state.view] || {};
      if (state.view === "site") {
        obj = Object.assign({}, obj);
        obj.theme = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_THEME)), obj.theme);
        obj.theme.dark = Object.assign({}, DEFAULT_THEME.dark, obj.theme.dark || {});
        obj.theme.light = Object.assign({}, DEFAULT_THEME.light, obj.theme.light || {});
      }
      if (state.view === "pages" && obj.sections && !Array.isArray(obj.sections)) {
        // back-compat: old saves stored sections as a { id: bool } map
        obj = Object.assign({}, obj);
        var oldMap = obj.sections, heads = obj.headings || {};
        obj.sections = Object.keys(oldMap).map(function (id) {
          return { id: id, visible: !!oldMap[id], title: heads[id] || "" };
        });
      }
      (sec.groups || [{ title: null, fields: sec.fields }]).forEach(function (g) {
        if (g.title) {
          var h = document.createElement("h3");
          h.className = "form-group-title";
          h.textContent = g.title;
          form.appendChild(h);
        }
        g.fields.forEach(function (f) {
          form.appendChild(fieldEl(f, getPath(obj, f.key)));
        });
        if (/theme/.test(g.title || "")) {
          // one shared contrast readout under the last theme group
        }
      });
      if (state.view === "site") {
        var cn = document.createElement("p");
        cn.id = "contrast-note";
        cn.className = "muted contrast-note";
        form.appendChild(cn);
        updateContrast();
      }
      return;
    }
    if (state.sel === "extras") {
      state.editing = true;
      $("save-btn").hidden = false;
      (sec.extras || []).forEach(function (f) {
        form.appendChild(fieldEl(f, (state.data[state.view] || {})[f.key]));
      });
      return;
    }
    if (state.sel === null) {
      state.editing = false;
      $("save-btn").hidden = true;
      form.innerHTML = '<p class="muted">Select an item, or create a new one.</p>';
      return;
    }
    state.editing = true;
    $("save-btn").hidden = false;
    var it = items()[state.sel] || {};
    sec.fields.forEach(function (f) { form.appendChild(fieldEl(f, it[f.key])); });
    $("delete-btn").hidden = false;
  }

  function collect() {
    var out = {};
    document.querySelectorAll("#item-form [data-key]").forEach(function (el) {
      var k = el.dataset.key, t = el.dataset.ftype, v;
      if (t === "checkbox") v = el.checked;
      else if (t === "csv") v = el.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      else if (t === "lines") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      else if (t === "links") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (line) {
        var parts = line.split(" — ").map(function (s) { return s.trim(); });
        return { label: parts[0] || "", href: parts.slice(1).join(" — ") || "" };
      });
      else if (t === "edu") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (line) {
        var parts = line.split(" — ").map(function (s) { return s.trim(); });
        return { title: parts[0] || "", org: parts[1] || "", dates: parts[2] || "" };
      });
      else if (t === "rows") {
        v = [];
        el.querySelectorAll(".row-item").forEach(function (row) {
          var o = {};
          row.querySelectorAll("[data-rkey]").forEach(function (ri) {
            var rk = ri.dataset.rkey, rt = ri.dataset.rtype;
            if (rt === "checkbox") o[rk] = ri.checked;
            else if (rt === "lines") {
              o[rk] = ri.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
            }
            else if (rt === "links") {
              o[rk] = ri.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean).map(function (line) {
                var parts = line.split(" — ").map(function (x) { return x.trim(); });
                return { label: parts[0] || "", href: parts.slice(1).join(" — ") || "" };
              });
            }
            else o[rk] = ri.value;
          });
          v.push(o);
        });
      }
      else v = el.value;
      setPath(out, k, v);
    });
    return out;
  }

  function save() {
    var sec = SECTION_DEFS[state.view];
    if (!sec.single && !state.editing) {
      note("Select an item or create a new one first.", "error");
      return;
    }
    var btn = $("save-btn");
    btn.disabled = true;
    note("Saving…");
    var wasNew = state.sel === null;
    var data = state.data[state.view];
    if (sec.single) {
      data = collect();
    } else if (sec.object) {
      data = Object.assign({}, data);
      if (state.sel === "extras") {
        var vals = collect();
        (sec.extras || []).forEach(function (f) {
          data[f.key] = vals[f.key] || [];
        });
      } else if (state.sel === null) {
        data[sec.object] = (data[sec.object] || []).concat([collect()]);
      } else {
        data[sec.object] = (data[sec.object] || []).slice();
        data[sec.object][state.sel] = collect();
      }
    } else {
      data = (data || []).slice();
      if (state.sel === null) data.push(collect());
      else data[state.sel] = collect();
    }
    api("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: state.view, data: data }),
    }).then(function (r) {
      btn.disabled = false;
      if (!r.ok) { note("Save failed — your changes are still in the form.", "error"); return; }
      // commit only after the server confirms
      state.data[state.view] = data;
      state.dirty = false;
      if (wasNew && !sec.single && state.sel !== "extras") {
        var arr = sec.object ? data[sec.object] : data;
        state.sel = arr.length - 1;
      }
      var t = new Date();
      var hh = String(t.getHours()).padStart(2, "0");
      var mm = String(t.getMinutes()).padStart(2, "0");
      note("Saved at " + hh + ":" + mm + " — live within seconds.", "success");
      renderList();
      renderForm();
    }).catch(function (e) {
      btn.disabled = false;
      if (e.message !== "unauthorized") note("Network error — changes not saved.", "error");
    });
  }

  $("item-form").addEventListener("input", markDirty);
  $("item-form").addEventListener("change", markDirty);
  window.addEventListener("beforeunload", function (e) {
    if (state.dirty) e.preventDefault();
  });

  /* ---------- history drawer (revisions + reset) ---------- */

  function fmtTs(ts) {
    var d = new Date(ts);
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getDate() + "/" + (d.getMonth() + 1) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function reloadContent() {
    return api("/api/cms").then(function (r) { return r.json(); }).then(function (data) {
      state.data = data;
      state.dirty = false;
      renderList();
      renderForm();
    });
  }

  function openHistory() {
    var sec = SECTION_DEFS[state.view];
    if (!sec) return;
    var dr = $("history-drawer");
    dr.hidden = false;
    var body = $("history-body");
    body.innerHTML = '<p class="muted">Loading…</p>';
    api("/api/cms?revs=" + encodeURIComponent(state.view))
      .then(function (r) { return r.json(); }).then(function (d) {
        body.innerHTML = "";
        if (!d.revs || !d.revs.length) {
          body.innerHTML = '<p class="muted">No saved versions yet — the first save creates one.</p>';
        } else {
          d.revs.forEach(function (rev) {
            var row = document.createElement("div");
            row.className = "rev-row";
            var t = document.createElement("span");
            t.textContent = fmtTs(rev.ts);
            row.appendChild(t);
            var b = document.createElement("button");
            b.type = "button";
            b.className = "btn btn-outline btn-sm";
            b.textContent = "Restore";
            b.addEventListener("click", function () {
              if (!confirm("Restore the version from " + fmtTs(rev.ts) + "?")) return;
              api("/api/cms", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ key: state.view, restore: rev.ts }),
              }).then(function (r) { return r.json(); }).then(function (res) {
                if (!res.ok) { note(res.error || "Restore failed.", "error"); return; }
                note("Restored.", "success");
                closeHistory();
                reloadContent();
              }).catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
            });
            row.appendChild(b);
            body.appendChild(row);
          });
        }
        var sep = document.createElement("hr");
        sep.className = "drawer-sep";
        body.appendChild(sep);
        var rs = document.createElement("button");
        rs.type = "button";
        rs.className = "btn btn-outline btn-sm danger";
        rs.textContent = "Reset to defaults";
        rs.addEventListener("click", function () {
          if (!confirm('Reset "' + sec.label + '" to the built-in defaults? Your saved changes for this section will be removed.')) return;
          api("/api/cms?key=" + encodeURIComponent(state.view), { method: "DELETE" })
            .then(function (r) {
              if (!r.ok) { note("Reset failed.", "error"); return; }
              note("Reset to defaults.", "success");
              closeHistory();
              reloadContent();
            })
            .catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
        });
        body.appendChild(rs);
      }).catch(function () { body.innerHTML = '<p class="muted">Could not load history.</p>'; });
  }

  function closeHistory() { $("history-drawer").hidden = true; }

  $("history-btn").addEventListener("click", function () {
    if (SECTION_DEFS[state.view] && confirmDiscard()) openHistory();
  });
  $("history-close").addEventListener("click", closeHistory);
  $("history-drawer").addEventListener("click", function (e) {
    if (e.target === this) closeHistory();
  });

  /* ---------- media picker ---------- */

  var pickerTarget = null;

  function openMediaPicker(input) {
    pickerTarget = input;
    var pk = $("media-picker");
    pk.hidden = false;
    var grid = $("picker-grid");
    grid.innerHTML = '<p class="muted">Loading…</p>';
    api("/api/media").then(function (r) { return r.json(); }).then(function (d) {
      grid.innerHTML = "";
      if (!d.files.length) {
        grid.innerHTML = '<p class="muted">No uploads yet — add images in the Media tab first.</p>';
        return;
      }
      d.files.forEach(function (f) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "picker-item";
        var img = document.createElement("img");
        img.src = f.url;
        img.alt = f.name;
        img.loading = "lazy";
        b.appendChild(img);
        var nm = document.createElement("span");
        nm.textContent = f.name;
        b.appendChild(nm);
        b.addEventListener("click", function () {
          pickerTarget.value = f.url;
          pickerTarget.dispatchEvent(new Event("input", { bubbles: true }));
          $("media-picker").hidden = true;
        });
        grid.appendChild(b);
      });
    }).catch(function () { grid.innerHTML = '<p class="muted">Could not load media.</p>'; });
  }

  $("picker-close").addEventListener("click", function () { $("media-picker").hidden = true; });
  $("media-picker").addEventListener("click", function (e) {
    if (e.target === this) this.hidden = true;
  });

  /* ---------- theme contrast check (Site > Theme) ---------- */

  function lum(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ratio(a, b) {
    var la = lum(a), lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function updateContrast() {
    var note = $("contrast-note");
    if (!note) return;
    var val = function (key) {
      var el = document.querySelector('[data-key="theme.' + key + '"]');
      return el && /^#[0-9a-fA-F]{6}$/.test(el.value) ? el.value : null;
    };
    // fall back to the stylesheet defaults when a token is unset
    var css = getComputedStyle(document.documentElement);
    var def = function (name) {
      var v = css.getPropertyValue(name).trim();
      var m = v.match(/#([0-9a-fA-F]{6})/);
      return m ? "#" + m[1] : null;
    };
    var lines = [];
    ["dark", "light"].forEach(function (mode) {
      var accent = val(mode + ".accent") || def("--accent");
      var bg = val(mode + ".bg") || def("--bg");
      var text = val(mode + ".text") || def("--text");
      if (accent && bg && text) {
        var rA = ratio(accent, bg), rT = ratio(text, bg);
        lines.push(mode + ": accent/bg " + rA.toFixed(1) + ":1" +
          (rA >= 4.5 ? " AA" : rA >= 3 ? " AA-large" : " ✗ low") +
          " · text/bg " + rT.toFixed(1) + ":1" + (rT >= 4.5 ? " AA" : " ✗ low"));
      }
    });
    note.textContent = lines.join("\n") || "Set a colour to see its contrast rating.";
  }

  $("save-btn").addEventListener("click", save);

  $("new-btn").addEventListener("click", function () {
    var sec = SECTION_DEFS[state.view];
    if (!sec || sec.single) return;
    state.sel = null;
    state.editing = true;
    renderList();
    var form = $("item-form");
    form.innerHTML = "";
    sec.fields.forEach(function (f) { form.appendChild(fieldEl(f, undefined)); });
    $("save-btn").hidden = false;
    $("delete-btn").hidden = true;
    note("Fill in the fields, then Save to create the item.");
  });

  $("delete-btn").addEventListener("click", function () {
    var sec = SECTION_DEFS[state.view];
    if (!sec || state.sel === null || state.sel === "extras" || sec.single) return;
    var it = items()[state.sel] || {};
    var label = it[sec.titleKey] || ("item " + (state.sel + 1));
    if (!confirm('Delete "' + label + '"? This cannot be undone.')) return;
    var arr = items().slice();
    arr.splice(state.sel, 1);
    var data = state.data[state.view];
    if (sec.object) {
      data = Object.assign({}, data);
      data[sec.object] = arr;
    } else {
      data = arr;
    }
    state.data[state.view] = data;
    api("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: state.view, data: data }),
    }).then(function (r) {
      if (r.ok) {
        note("Deleted.", "success");
        state.sel = null;
        state.editing = false;
        state.dirty = false;
        renderList();
        renderForm();
      }
      else note("Delete failed.", "error");
    }).catch(function (e) {
      if (e.message !== "unauthorized") note("Network error.", "error");
    });
  });

  /* ---------- media ---------- */

  function fmtSize(n) {
    if (n > 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
    return Math.max(1, Math.round(n / 1024)) + " KB";
  }

  function renderMedia() {
    var grid = $("media-grid");
    grid.innerHTML = '<p class="muted media-empty">Loading…</p>';
    api("/api/media").then(function (r) { return r.json(); }).then(function (d) {
      grid.innerHTML = "";
      state.mediaNames = d.files.map(function (f) { return f.name; });
      if (!d.files.length) {
        grid.innerHTML = '<p class="muted media-empty">No uploads yet — images you upload here can be used in work items, gallery and blog.</p>';
        return;
      }
      d.files.forEach(function (f) {
        var card = document.createElement("div");
        card.className = "media-card";
        var img = document.createElement("img");
        img.src = f.url;
        img.alt = f.name;
        img.loading = "lazy";
        card.appendChild(img);
        var info = document.createElement("div");
        info.className = "media-info";
        var nm = document.createElement("span");
        nm.className = "media-name";
        nm.textContent = f.name;
        nm.title = f.name;
        info.appendChild(nm);
        var meta = document.createElement("span");
        meta.className = "muted";
        meta.textContent = fmtSize(f.size);
        info.appendChild(meta);
        card.appendChild(info);
        // gallery flag + caption — the public gallery reads these
        var gRow = document.createElement("label");
        gRow.className = "media-gal";
        var gCb = document.createElement("input");
        gCb.type = "checkbox";
        gCb.checked = !!f.gallery;
        gRow.appendChild(gCb);
        gRow.appendChild(document.createTextNode(" Show in gallery"));
        card.appendChild(gRow);
        var capIn = document.createElement("input");
        capIn.type = "text";
        capIn.className = "media-caption";
        capIn.placeholder = "Caption (shown on site)";
        capIn.value = f.caption || "";
        card.appendChild(capIn);
        var saveMeta = function () {
          api("/api/media", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: f.name, gallery: gCb.checked, caption: capIn.value }),
          }).then(function (r) {
            if (r.ok) note("Updated " + f.name, "success");
          }).catch(function () {});
        };
        gCb.addEventListener("change", saveMeta);
        capIn.addEventListener("change", saveMeta);

        var acts = document.createElement("div");
        acts.className = "media-acts";
        var copy = document.createElement("button");
        copy.type = "button";
        copy.className = "btn btn-outline btn-sm";
        copy.textContent = "Copy URL";
        copy.addEventListener("click", function () {
          var url = location.origin + f.url;
          if (navigator.clipboard) navigator.clipboard.writeText(url);
          note("Copied " + f.url, "success");
        });
        acts.appendChild(copy);
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-outline btn-sm danger";
        del.textContent = "Delete";
        del.addEventListener("click", function () {
          if (!confirm('Delete "' + f.name + '"? Anything using this image will show a broken image.')) return;
          api("/api/media?name=" + encodeURIComponent(f.name), { method: "DELETE" })
            .then(function () { note("Deleted " + f.name, "success"); renderMedia(); })
            .catch(function (e) { if (e.message !== "unauthorized") note("Delete failed.", "error"); });
        });
        acts.appendChild(del);
        card.appendChild(acts);
        grid.appendChild(card);
      });
    }).catch(function (e) {
      if (e.message !== "unauthorized") grid.innerHTML = '<p class="muted media-empty">Could not load media.</p>';
    });
  }

  $("media-file").addEventListener("change", function () {
    var f = this.files && this.files[0];
    $("media-file-name").textContent = f ? f.name : "No file chosen";
  });

  $("media-upload-btn").addEventListener("click", function () {
    var input = $("media-file");
    var file = input.files && input.files[0];
    if (!file) { note("Choose an image first.", "error"); return; }
    var safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
    if (state.mediaNames.indexOf(safeName) >= 0 &&
        !confirm('"' + safeName + '" already exists — overwrite it?')) return;
    note("Uploading…");
    var reader = new FileReader();
    reader.onload = function () {
      api("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: safeName, type: file.type, data: reader.result }),
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) {
          note("Uploaded " + d.url, "success");
          input.value = "";
          $("media-file-name").textContent = "No file chosen";
          renderMedia();
        }
        else note(d.error || "Upload failed.", "error");
      }).catch(function (e) {
        if (e.message !== "unauthorized") note("Network error.", "error");
      });
    };
    reader.readAsDataURL(file);
  });

  /* ---------- users ---------- */

  function renderUsers() {
    var list = $("user-list");
    list.innerHTML = '<p class="muted">Loading…</p>';
    api("/api/users").then(function (r) { return r.json(); }).then(function (d) {
      list.innerHTML = "";
      d.users.forEach(function (u) {
        var row = document.createElement("div");
        row.className = "user-row";
        var em = document.createElement("span");
        em.className = "user-email";
        em.textContent = u.email + (u.email === state.email ? " (you)" : "") + (u.bootstrap ? " (default)" : "");
        row.appendChild(em);
        var badge = document.createElement("span");
        badge.className = "role-badge" + (u.role === "owner" ? " owner" : "");
        badge.textContent = u.role || "editor";
        row.appendChild(badge);
        if (u.disabled) {
          var db = document.createElement("span");
          db.className = "role-badge disabled";
          db.textContent = "disabled";
          row.appendChild(db);
        }
        if (u.lastLogin) {
          var ll = document.createElement("span");
          ll.className = "muted user-lastlogin";
          ll.textContent = "last login " + fmtTs(u.lastLogin);
          row.appendChild(ll);
        }
        if (!u.bootstrap && u.email !== state.email && u.role !== "owner") {
          var tog = document.createElement("button");
          tog.type = "button";
          tog.className = "btn btn-outline btn-sm";
          tog.textContent = u.disabled ? "Enable" : "Disable";
          tog.addEventListener("click", function () {
            api("/api/users", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: u.email, disabled: !u.disabled }),
            }).then(function (r) { return r.json(); }).then(function (res) {
              if (res.ok) renderUsers();
              else note(res.error || "Failed.", "error");
            }).catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
          });
          row.appendChild(tog);
        }
        var pw = document.createElement("input");
        pw.type = "password";
        pw.placeholder = "New password";
        pw.autocomplete = "new-password";
        row.appendChild(pw);
        var set = document.createElement("button");
        set.type = "button";
        set.className = "btn btn-outline btn-sm";
        set.textContent = "Set password";
        set.addEventListener("click", function () {
          api("/api/users", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: u.email, password: pw.value }),
          }).then(function (r) { return r.json(); }).then(function (res) {
            note(res.ok ? "Password updated for " + u.email : (res.error || "Failed."), res.ok ? "success" : "error");
            pw.value = "";
          }).catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
        });
        row.appendChild(set);
        if (u.email !== state.email) {
          var del = document.createElement("button");
          del.type = "button";
          del.className = "btn btn-outline btn-sm danger";
          del.textContent = "Remove";
          del.addEventListener("click", function () {
            if (!confirm("Remove " + u.email + "? They will no longer be able to sign in.")) return;
            api("/api/users?email=" + encodeURIComponent(u.email), { method: "DELETE" })
              .then(function (r) { return r.json(); }).then(function (res) {
                note(res.ok ? "Removed " + u.email : (res.error || "Failed."), res.ok ? "success" : "error");
                renderUsers();
              }).catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
          });
          row.appendChild(del);
        }
        list.appendChild(row);
      });
      if (!d.users.length) list.innerHTML = '<p class="muted">No users found.</p>';
    }).catch(function (e) {
      if (e.message !== "unauthorized") list.innerHTML = '<p class="muted">Could not load users.</p>';
    });
  }

  $("add-user-btn").addEventListener("click", function () {
    var email = $("new-user-email").value.trim();
    var pass = $("new-user-pass").value;
    if (!email || pass.length < 8) { note("Email + password (min 8 chars) required.", "error"); return; }
    api("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: pass }),
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.ok) {
        note("Added " + email, "success");
        $("new-user-email").value = "";
        $("new-user-pass").value = "";
        renderUsers();
      } else note(d.error || "Failed.", "error");
    }).catch(function (e) { if (e.message !== "unauthorized") note("Network error.", "error"); });
  });
})();
