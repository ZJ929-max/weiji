(function () {
  "use strict";

  var cfg = Object.assign({
    repo: "",
    branch: "main",
    siteName: "未济",
    email: ""
  }, window.SITE_CONFIG || {});

  var STATUS = {
    seed:     { label: "火种",    en: "SEED",     className: "status--seed" },
    growing:  { label: "生长中",  en: "GROWING",  className: "status--growing" },
    claimed:  { label: "已认领",  en: "CLAIMED",  className: "status--claimed" },
    realized: { label: "已实现",  en: "REALIZED", className: "status--realized" },
    archived: { label: "已归档",  en: "ARCHIVED", className: "status--archived" }
  };

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function repoUrl(path) {
    if (!cfg.repo) return "";
    return "https://github.com/" + cfg.repo + (path || "");
  }

  function issueUrl(template, title) {
    if (!cfg.repo) return "about.html";
    var url = "https://github.com/" + cfg.repo + "/issues/new?template=" + encodeURIComponent(template + ".yml");
    if (title) url += "&title=" + encodeURIComponent(title);
    return url;
  }

  function editUrl(file) {
    if (!cfg.repo || !file) return "";
    return "https://github.com/" + cfg.repo + "/edit/" + cfg.branch + "/" + file;
  }

  function formatDate(value) {
    if (!value) return "—";
    var m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(value);
    return m[1] + "." + m[2] + "." + m[3];
  }

  function padNumber(n) {
    var s = String(n);
    while (s.length < 3) s = "0" + s;
    return s;
  }

  function statusMeta(status) {
    return STATUS[status] || STATUS.seed;
  }

  function statusPill(status) {
    var meta = statusMeta(status);
    return '<span class="status ' + meta.className + '">' + meta.label + "</span>";
  }

  function initHeader() {
    var header = qs("#site-header");
    var toggle = qs("#nav-toggle");
    var nav = qs("#site-nav");
    if (!header) return;

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !nav) return;

    function close() {
      header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "打开导航");
    }

    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    });

    qsa("a", nav).forEach(function (link) {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) close();
    });
  }

  function initRepoLinks() {
    qsa("[data-repo-link]").forEach(function (link) {
      if (cfg.repo) {
        link.href = repoUrl();
        if (link.hasAttribute("target")) link.rel = "noopener";
      } else {
        link.hidden = true;
      }
    });

    qsa("[data-issue-link]").forEach(function (link) {
      var type = link.getAttribute("data-issue-link") || "proposal";
      if (cfg.repo) {
        link.href = issueUrl(type, type === "claim" ? "[认领] " : "[想法] ");
      } else {
        link.href = "about.html";
      }
    });

    qsa("[data-repo-file]").forEach(function (link) {
      if (cfg.repo) {
        link.href = repoUrl("/blob/" + cfg.branch + "/" + link.getAttribute("data-repo-file"));
      } else {
        link.href = "about.html";
      }
    });

    qsa("[data-repo-issues]").forEach(function (link) {
      link.href = cfg.repo ? repoUrl("/issues") : "about.html";
    });
  }

  function initYear() {
    qsa("[data-year]").forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        ok ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    initHeader();
    initRepoLinks();
    initYear();
  });

  window.Weiji = {
    cfg: cfg,
    STATUS: STATUS,
    qs: qs,
    qsa: qsa,
    escapeHtml: escapeHtml,
    repoUrl: repoUrl,
    issueUrl: issueUrl,
    editUrl: editUrl,
    formatDate: formatDate,
    padNumber: padNumber,
    statusMeta: statusMeta,
    statusPill: statusPill,
    copyText: copyText
  };
})();
