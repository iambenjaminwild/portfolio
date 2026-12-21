(function () {
  "use strict";

  var SECTIONS = {
    site: {
      label: "Site",
      single: true,
      fields: [
        { key: "availability", label: "Availability line (hero)", type: "text" },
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
        { key: "image", label: "Image path", type: "text" },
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
        { key: "src", label: "Image path", type: "text" },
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

  var state = { data: null, tab: "site", sel: null };
  var $ = function (id) { return document.getElementById(id); };
  var status = $("admin-status");

  function note(msg, cls) {
    status.textContent = msg;
    status.className = "form-status " + (cls || "");
  }

  /* ---------- auth ---------- */

  fetch("/api/auth").then(function (r) { return r.json(); }).then(function (d) {
    if (d.authenticated) showEditor(); else $("login-view").hidden = false;
  }).catch(function () { $("login-view").hidden = false; });

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var ls = $("login-status");
    ls.textContent = "Signing in…";
    fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: $("admin-password").value }),
    }).then(function (r) {
      if (r.ok) { ls.textContent = ""; showEditor(); }
      else ls.textContent = "Wrong password.";
    }).catch(function () { ls.textContent = "Network error."; });
  });

  $("logout-btn").addEventListener("click", function () {
    fetch("/api/auth", { method: "DELETE" }).then(function () { location.reload(); });
  });

  /* ---------- editor ---------- */

  function showEditor() {
    $("login-view").hidden = true;
    $("editor-view").hidden = false;
    fetch("/api/cms").then(function (r) { return r.json(); }).then(function (data) {
      state.data = data;
      renderTabs();
      var want = new URLSearchParams(location.search).get("tab");
      selectTab(SECTIONS[want] ? want : "site");
    }).catch(function () { note("Could not load content.", "error"); });
  }

  function renderTabs() {
    var nav = $("admin-tabs");
    nav.innerHTML = "";
    Object.keys(SECTIONS).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "filter-btn";
      b.textContent = SECTIONS[key].label;
      b.setAttribute("aria-pressed", key === state.tab ? "true" : "false");
      b.addEventListener("click", function () { selectTab(key); });
      nav.appendChild(b);
    });
  }

  function items() {
    var sec = SECTIONS[state.tab];
    if (sec.single) return null;
    if (sec.object) return state.data[state.tab][sec.object] || [];
    return state.data[state.tab] || [];
  }

  function selectTab(tab) {
    state.tab = tab;
    state.sel = null;
    var sel = new URLSearchParams(location.search).get("sel");
    if (sel !== null && !isNaN(Number(sel)) && items() && items()[Number(sel)]) {
      state.sel = Number(sel);
    }
    renderTabs();
    renderList();
    renderForm();
    note("");
  }

  function renderList() {
    var list = $("admin-list");
    list.innerHTML = "";
    var sec = SECTIONS[state.tab];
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
    var id = "f-" + f.key;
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
    var sec = SECTIONS[state.tab];
    $("delete-btn").hidden = true;
    $("new-btn").hidden = !!sec.single;

    if (sec.single) {
      var obj = state.data[state.tab] || {};
      sec.fields.forEach(function (f) { form.appendChild(fieldEl(f, obj[f.key])); });
      return;
    }
    if (state.sel === "extras") {
      (sec.extras || []).forEach(function (f) {
        form.appendChild(fieldEl(f, (state.data[state.tab] || {})[f.key]));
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

  function collect(fields) {
    var out = {};
    document.querySelectorAll("#item-form [data-key]").forEach(function (el) {
      var k = el.dataset.key, t = el.dataset.ftype;
      if (t === "checkbox") out[k] = el.checked;
      else if (t === "csv") out[k] = el.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      else if (t === "lines") out[k] = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      else if (t === "edu") out[k] = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean).map(function (line) {
        var parts = line.split(" — ").map(function (s) { return s.trim(); });
        return { title: parts[0] || "", org: parts[1] || "", dates: parts[2] || "" };
      });
      else out[k] = el.value;
      if (out[k] === "" || (Array.isArray(out[k]) && !out[k].length && t !== "csv" && t !== "lines")) delete out[k];
    });
    return out;
  }

  function save() {
    var sec = SECTIONS[state.tab];
    note("Saving…");
    var data = state.data[state.tab];
    if (sec.single) {
      data = Object.assign({}, data, collect());
      state.data[state.tab] = data;
    } else if (sec.object) {
      data = Object.assign({}, data);
      if (state.sel === "extras") {
        (sec.extras || []).forEach(function (f) {
          var vals = collect();
          data[f.key] = vals[f.key] || (f.type === "csv" || f.type === "lines" || f.type === "edu" ? [] : "");
        });
      } else if (state.sel !== null) {
        data[sec.object] = (data[sec.object] || []).slice();
        data[sec.object][state.sel] = collect();
      }
      state.data[state.tab] = data;
    } else {
      data = (data || []).slice();
      if (state.sel === null) data.push(collect());
      else data[state.sel] = collect();
      state.data[state.tab] = data;
    }
    fetch("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: state.tab, data: data }),
    }).then(function (r) {
      if (r.ok) { note("Saved — live on the site within seconds.", "success"); renderList(); }
      else if (r.status === 401) { note("Session expired — sign in again.", "error"); location.reload(); }
      else note("Save failed.", "error");
    }).catch(function () { note("Network error.", "error"); });
  }

  $("save-btn").addEventListener("click", save);

  $("new-btn").addEventListener("click", function () {
    if (SECTIONS[state.tab].single) return;
    state.sel = null;
    renderList();
    var form = $("item-form");
    form.innerHTML = "";
    SECTIONS[state.tab].fields.forEach(function (f) { form.appendChild(fieldEl(f, undefined)); });
    $("delete-btn").hidden = true;
    note("Fill in the fields, then Save to create the item.");
  });

  $("delete-btn").addEventListener("click", function () {
    var sec = SECTIONS[state.tab];
    if (state.sel === null || state.sel === "extras" || sec.single) return;
    var arr = items().slice();
    arr.splice(state.sel, 1);
    var data = state.data[state.tab];
    if (sec.object) {
      data = Object.assign({}, data);
      data[sec.object] = arr;
    } else {
      data = arr;
    }
    state.data[state.tab] = data;
    fetch("/api/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: state.tab, data: data }),
    }).then(function (r) {
      if (r.ok) { note("Deleted.", "success"); state.sel = null; renderList(); renderForm(); }
      else note("Delete failed.", "error");
    }).catch(function () { note("Network error.", "error"); });
  });
})();
