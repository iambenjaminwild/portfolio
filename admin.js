(function () {
  "use strict";

  /* ---------- content schemas ---------- */

  var SECTION_DEFS = {
    site: {
      label: "Site",
      single: true,
      fields: [
        { key: "availability", label: "Availability line (hero pill)", type: "text" },
      ],
    },
    pages: {
      label: "Pages",
      single: true,
      groups: [
        {
          title: "Section visibility",
          fields: [
            { key: "sections.work", label: "Design work", type: "checkbox" },
            { key: "sections.services", label: "Services", type: "checkbox" },
            { key: "sections.experience", label: "Experience", type: "checkbox" },
            { key: "sections.labs", label: "Labs", type: "checkbox" },
            { key: "sections.gallery", label: "Gallery", type: "checkbox" },
            { key: "sections.about", label: "About", type: "checkbox" },
            { key: "sections.contact", label: "Contact", type: "checkbox" },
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
          title: "Section headings",
          fields: [
            { key: "headings.work", label: "Work", type: "text" },
            { key: "headings.services", label: "Services", type: "text" },
            { key: "headings.experience", label: "Experience", type: "text" },
            { key: "headings.labs", label: "Labs", type: "text" },
            { key: "headings.gallery", label: "Gallery", type: "text" },
            { key: "headings.about", label: "About", type: "text" },
            { key: "headings.contact", label: "Contact", type: "text" },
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
        { key: "srcset", label: "Image srcset", type: "text" },
        { key: "github", label: "GitHub URL", type: "text" },
        { key: "live", label: "Live URL", type: "text" },
        { key: "page", label: "Detail page (e.g. /uq)", type: "text" },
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
        { key: "excerpt", label: "Excerpt", type: "textarea" },
        { key: "body", label: "Post body", type: "textarea", rows: 10 },
      ],
    },
  };

  var MENU = [
    { id: "dashboard", label: "Dashboard" },
    { id: "site", label: "Site" },
    { id: "pages", label: "Pages" },
    { id: "projects", label: "Work & Labs" },
    { id: "experience", label: "Experience" },
    { id: "gallery", label: "Gallery" },
    { id: "posts", label: "Blog" },
    { id: "media", label: "Media" },
    { id: "users", label: "Users" },
  ];

  var state = { data: null, view: null, sel: null, email: null };
  var $ = function (id) { return document.getElementById(id); };

  function note(msg, cls) {
    var s = $("admin-status");
    s.textContent = msg;
    s.className = "form-status " + (cls || "");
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
      b.addEventListener("click", function () { showView(m.id); });
      nav.appendChild(b);
    });
  }

  function showView(view) {
    state.view = view;
    state.sel = null;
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
      $("dash-note").textContent =
        "Availability: " + ((d.site && d.site.availability) || "Available on request") +
        " — edit under Site.";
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
    if (sec.single) { list.hidden = true; return; }
    list.hidden = false;
    items().forEach(function (it, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "admin-item" + (i === state.sel ? " active" : "");
      b.textContent = it[sec.titleKey] || "(untitled)";
      b.addEventListener("click", function () { state.sel = i; renderList(); renderForm(); });
      list.appendChild(b);
    });
    if (sec.extras) {
      var ex = document.createElement("button");
      ex.type = "button";
      ex.className = "admin-item" + (state.sel === "extras" ? " active" : "");
      ex.textContent = "Education & tools";
      ex.addEventListener("click", function () { state.sel = "extras"; renderList(); renderForm(); });
      list.appendChild(ex);
    }
  }

  function fieldEl(f, value) {
    var wrap = document.createElement("div");
    wrap.className = "field";
    var label = document.createElement("label");
    var id = "f-" + f.key.replace(/\./g, "-");
    label.setAttribute("for", id);
    label.textContent = f.label;
    wrap.appendChild(label);
    var el;
    if (f.type === "textarea" || f.type === "lines" || f.type === "edu") {
      el = document.createElement("textarea");
      el.rows = f.rows || 4;
      if (f.type === "lines") value = Array.isArray(value) ? value.join("\n") : "";
      else if (f.type === "edu") value = Array.isArray(value) ? value.map(function (e) {
        return [e.title, e.org, e.dates].filter(Boolean).join(" — ");
      }).join("\n") : "";
      else el.value = value || "";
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
      el.value = value || f.options[0];
    }
    el.id = id;
    el.dataset.key = f.key;
    el.dataset.ftype = f.type;
    wrap.appendChild(el);
    return wrap;
  }

  function renderForm() {
    var form = $("item-form");
    form.innerHTML = "";
    var sec = SECTION_DEFS[state.view];
    $("delete-btn").hidden = true;
    $("new-btn").hidden = !!sec.single;

    if (sec.single) {
      var obj = state.data[state.view] || {};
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
      });
      return;
    }
    if (state.sel === "extras") {
      (sec.extras || []).forEach(function (f) {
        form.appendChild(fieldEl(f, (state.data[state.view] || {})[f.key]));
      });
      return;
    }
    if (state.sel === null) {
      form.innerHTML = '<p class="muted">Select an item, or create a new one.</p>';
      return;
    }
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
      else if (t === "edu") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (line) {
        var parts = line.split(" — ").map(function (s) { return s.trim(); });
        return { title: parts[0] || "", org: parts[1] || "", dates: parts[2] || "" };
      });
      else v = el.value;
      setPath(out, k, v);
    });
    return out;
  }

  function save() {
    var sec = SECTION_DEFS[state.view];
    note("Saving…");
    var data = state.data[state.view];
    if (sec.single) {
      data = collect();
      state.data[state.view] = data;
    } else if (sec.object) {
      data = Object.assign({}, data);
      if (state.sel === "extras") {
        var vals = collect();
        (sec.extras || []).forEach(function (f) {
          data[f.key] = vals[f.key] || [];
        });
      } else if (state.sel !== null) {
        data[sec.object] = (data[sec.object] || []).slice();
        data[sec.object][state.sel] = collect();
      }
      state.data[state.view] = data;
    } else {
      data = (data || []).slice();
      if (state.sel === null) data.push(collect());
      else data[state.sel] = collect();
      state.data[state.view] = data;
    }
    api("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: state.view, data: data }),
    }).then(function (r) {
      if (r.ok) { note("Saved — live on the site within seconds.", "success"); renderList(); }
      else note("Save failed.", "error");
    }).catch(function (e) {
      if (e.message !== "unauthorized") note("Network error.", "error");
    });
  }

  $("save-btn").addEventListener("click", save);

  $("new-btn").addEventListener("click", function () {
    var sec = SECTION_DEFS[state.view];
    if (!sec || sec.single) return;
    state.sel = null;
    renderList();
    var form = $("item-form");
    form.innerHTML = "";
    sec.fields.forEach(function (f) { form.appendChild(fieldEl(f, undefined)); });
    $("delete-btn").hidden = true;
    note("Fill in the fields, then Save to create the item.");
  });

  $("delete-btn").addEventListener("click", function () {
    var sec = SECTION_DEFS[state.view];
    if (!sec || state.sel === null || state.sel === "extras" || sec.single) return;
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
      if (r.ok) { note("Deleted.", "success"); state.sel = null; renderList(); renderForm(); }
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
    grid.innerHTML = '<p class="muted">Loading…</p>';
    api("/api/media").then(function (r) { return r.json(); }).then(function (d) {
      grid.innerHTML = "";
      if (!d.files.length) {
        grid.innerHTML = '<p class="muted">No uploads yet — images you upload here can be used in work items, gallery and blog.</p>';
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
          api("/api/media?name=" + encodeURIComponent(f.name), { method: "DELETE" })
            .then(function () { note("Deleted " + f.name, "success"); renderMedia(); })
            .catch(function (e) { if (e.message !== "unauthorized") note("Delete failed.", "error"); });
        });
        acts.appendChild(del);
        card.appendChild(acts);
        grid.appendChild(card);
      });
    }).catch(function (e) {
      if (e.message !== "unauthorized") grid.innerHTML = '<p class="muted">Could not load media.</p>';
    });
  }

  $("media-upload-btn").addEventListener("click", function () {
    var input = $("media-file");
    var file = input.files && input.files[0];
    if (!file) { note("Choose an image first.", "error"); return; }
    note("Uploading…");
    var reader = new FileReader();
    reader.onload = function () {
      api("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name.toLowerCase(), type: file.type, data: reader.result }),
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { note("Uploaded " + d.url, "success"); input.value = ""; renderMedia(); }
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
