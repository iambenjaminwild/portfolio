(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var grid = document.getElementById("project-grid");
  var filters = document.getElementById("project-filters");

  function cardEl(p, first) {
    var card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = p.category || "";

    var img = document.createElement("img");
    img.src = p.image;
    if (p.srcset) {
      img.srcset = p.srcset;
      img.sizes = "(min-width: 640px) 550px, 92vw";
    }
    img.alt = p.title + " screenshot";
    img.width = 1200;
    img.height = 750;
    if (first) {
      img.loading = "eager";
      img.fetchPriority = "high";
    } else {
      img.loading = "lazy";
    }
    img.decoding = "async";
    card.appendChild(img);

    var body = document.createElement("div");
    body.className = "project-body";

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

    card.appendChild(body);
    return card;
  }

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
          var c = cardEl(p, i === 0);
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
          if (window.turnstile) window.turnstile.reset();
        });
    });
  }
})();
