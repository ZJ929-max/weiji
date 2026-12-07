(function () {
  "use strict";

  var W = window.Weiji;
  if (!W) return;

  var grid = W.qs("#idea-grid");
  var empty = W.qs("#empty-state");
  var search = W.qs("#idea-search");
  var filters = W.qsa(".filter");
  var state = { status: "all", query: "" };
  var ideas = [];

  function cardHtml(idea) {
    var featured = idea.featured ? " idea-card--featured" : "";
    var tags = (idea.tags || []).map(function (tag) {
      return "<span>" + W.escapeHtml(tag) + "</span>";
    }).join("");
    var searchText = [
      idea.number, idea.title, idea.en, idea.summary, idea.next,
      (idea.tags || []).join(" "), idea.status
    ].join(" ").toLowerCase();

    return '<a class="idea-card' + featured + '" href="idea.html?slug=' + encodeURIComponent(idea.slug) + '"' +
      ' data-status="' + W.escapeHtml(idea.status) + '"' +
      ' data-search="' + W.escapeHtml(searchText) + '">' +
      '<div class="idea-card__top">' +
        '<span class="idea-card__num">#' + W.padNumber(idea.number) + "</span>" +
        W.statusPill(idea.status) +
      "</div>" +
      "<h3>" + W.escapeHtml(idea.title) + "</h3>" +
      '<p class="idea-card__en">' + W.escapeHtml(idea.en || "") + "</p>" +
      '<p class="idea-card__summary">' + W.escapeHtml(idea.summary) + "</p>" +
      '<div class="idea-card__next">' +
        '<span class="idea-card__next-label">最小下一步</span>' +
        "<p>" + W.escapeHtml(idea.next) + "</p>" +
      "</div>" +
      '<div class="idea-card__tags">' + tags + "</div>" +
      '<span class="idea-card__arrow" aria-hidden="true">→</span>' +
    "</a>";
  }

  function apply() {
    var query = state.query.trim().toLowerCase();
    var visible = 0;
    var normalVisible = 0;

    W.qsa(".idea-card", grid).forEach(function (card) {
      if (card.classList.contains("idea-card--filler")) return;
      var statusOk = state.status === "all" || card.getAttribute("data-status") === state.status;
      var queryOk = !query || (card.getAttribute("data-search") || "").indexOf(query) !== -1;
      var show = statusOk && queryOk;
      card.hidden = !show;
      if (show) {
        visible++;
        if (!card.classList.contains("idea-card--featured")) normalVisible++;
      }
    });

    var filler = W.qs(".idea-card--filler", grid);
    var twoColumns = window.matchMedia("(min-width: 901px)").matches;
    if (twoColumns && normalVisible % 2 === 1) {
      if (!filler) {
        filler = document.createElement("div");
        filler.className = "idea-card idea-card--filler";
        filler.setAttribute("aria-hidden", "true");
        grid.appendChild(filler);
      }
      filler.hidden = false;
    } else if (filler) {
      filler.hidden = true;
    }

    if (empty) empty.hidden = visible !== 0;
  }

  function setFilter(status) {
    state.status = status;
    filters.forEach(function (button) {
      var active = button.getAttribute("data-filter") === status;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    apply();
  }

  function countStatuses() {
    var counts = { all: ideas.length, seed: 0, growing: 0, claimed: 0, realized: 0, archived: 0 };
    ideas.forEach(function (idea) {
      if (counts[idea.status] != null) counts[idea.status]++;
    });
    W.qsa("[data-count]").forEach(function (node) {
      var key = node.getAttribute("data-count");
      var value = counts[key] || 0;
      node.textContent = value < 10 ? String(value) : String(value);
    });

    W.qsa("[data-stat]").forEach(function (node) {
      var key = node.getAttribute("data-stat");
      if (key === "ideas") node.textContent = String(ideas.length);
      else if (key === "growing") node.textContent = String(counts.growing);
      else if (key === "claimed") node.textContent = String(counts.claimed);
      else if (key === "realized") node.textContent = String(counts.realized);
    });
  }

  function initSky() {
    var canvas = W.qs("#sky");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var width = 0, height = 0, dpr = 1;
    var stars = [];
    var dipper = [
      [0.61, 0.23], [0.66, 0.20], [0.71, 0.21], [0.76, 0.25],
      [0.81, 0.30], [0.855, 0.36], [0.90, 0.41]
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = [];
      var count = Math.max(42, Math.min(120, Math.round(width * height / 16000)));
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random(),
          y: Math.random(),
          r: Math.random() * 1.1 + 0.35,
          a: Math.random() * 0.42 + 0.12,
          speed: Math.random() * 0.6 + 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);

      // The Big Dipper: a quiet navigation mark in the upper right.
      ctx.save();
      ctx.strokeStyle = "rgba(216, 197, 154, 0.16)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      dipper.forEach(function (point, index) {
        var x = point[0] * width;
        var y = point[1] * height;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      dipper.forEach(function (point) {
        var x = point[0] * width;
        var y = point[1] * height;
        var pulse = reduce ? 0.7 : 0.55 + Math.sin(time * 0.0007 + point[0] * 9) * 0.18;
        ctx.beginPath();
        ctx.fillStyle = "rgba(246, 241, 231, " + pulse + ")";
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "rgba(216, 197, 154, 0.10)";
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      stars.forEach(function (star) {
        var alpha = star.a;
        if (!reduce) alpha = alpha * (0.72 + Math.sin(time * 0.001 * star.speed + star.phase) * 0.28);
        ctx.beginPath();
        ctx.fillStyle = "rgba(246, 241, 231, " + Math.max(0.05, alpha) + ")";
        ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reduce) window.requestAnimationFrame(draw);
    }

    resize();
    draw(0);
    window.addEventListener("resize", function () {
      resize();
      if (reduce) draw(0);
    });
  }

  async function init() {
    initSky();
    if (!grid) return;

    try {
      var response = await fetch("data/ideas.json", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      var data = await response.json();
      ideas = (data.ideas || []).slice().sort(function (a, b) { return a.number - b.number; });

      var updated = W.qs("[data-updated]");
      if (updated && data.updated) updated.textContent = W.formatDate(data.updated);

      countStatuses();
      grid.innerHTML = ideas.map(cardHtml).join("");
      apply();
    } catch (error) {
      grid.innerHTML = '<div class="loading-note">索引没有加载出来。请用本地服务器打开（<code>node serve.mjs</code>），或直接访问 GitHub Pages。<br><span class="mono">' + W.escapeHtml(error.message) + "</span></div>";
      return;
    }

    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        setFilter(button.getAttribute("data-filter"));
      });
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        apply();
      });
    }

    setFilter("all");
    window.addEventListener("resize", apply);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
