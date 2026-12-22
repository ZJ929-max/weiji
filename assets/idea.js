(function () {
  "use strict";

  var W = window.Weiji;
  if (!W) return;

  var loading = W.qs("#idea-loading");
  var article = W.qs("#idea-article");
  var notfound = W.qs("#idea-notfound");

  function setText(id, value) {
    var node = W.qs("#" + id);
    if (node) node.textContent = value == null ? "" : String(value);
  }

  function setHtml(id, value) {
    var node = W.qs("#" + id);
    if (node) node.innerHTML = value == null ? "" : String(value);
  }

  function renderVersions(markdown) {
    var marker = "<!-- ai-version -->";
    var index = markdown.indexOf(marker);
    if (index === -1) return window.renderMarkdown(markdown);

    var author = markdown.slice(0, index);
    var ai = markdown.slice(index + marker.length);

    return window.renderMarkdown(author) +
      '<p class="version-note">下面是 AI 逻辑优化版，默认折叠；你只需要改上面的作者版。</p>' +
      '<details class="ai-version">' +
        '<summary><span>AI 逻辑优化版</span><small>默认折叠 · 点击展开</small></summary>' +
        '<div class="prose">' + window.renderMarkdown(ai) + '</div>' +
      '</details>';
  }

  function showNotFound() {
    if (loading) loading.hidden = true;
    if (article) article.hidden = true;
    if (notfound) notfound.hidden = false;
    document.title = "没有这条想法 · 未济";
  }

  function citationOf(idea) {
    var page = window.location.href.split("#")[0];
    return "未济 #" + W.padNumber(idea.number) + "《" + idea.title + "》，ZJ929-max，"
      + idea.created + "，" + page + "，CC BY-SA 4.0 + No-Claude 附加条款。";
  }

  function renderPager(idea, ideas) {
    var pager = W.qs("#idea-pager");
    if (!pager) return;
    var index = ideas.findIndex(function (item) { return item.slug === idea.slug; });
    var previous = index > 0 ? ideas[index - 1] : null;
    var next = index >= 0 && index < ideas.length - 1 ? ideas[index + 1] : null;
    var parts = [];

    if (previous) {
      parts.push('<a href="idea.html?slug=' + encodeURIComponent(previous.slug) + '">' +
        '<span class="pager-label">← 上一条 · #' + W.padNumber(previous.number) + "</span>" +
        '<span class="pager-title">' + W.escapeHtml(previous.title) + "</span></a>");
    } else {
      parts.push('<a href="index.html#ideas"><span class="pager-label">← 索引</span><span class="pager-title">全部想法</span></a>');
    }

    if (next) {
      parts.push('<a href="idea.html?slug=' + encodeURIComponent(next.slug) + '">' +
        '<span class="pager-label">下一条 · #' + W.padNumber(next.number) + " →</span>" +
        '<span class="pager-title">' + W.escapeHtml(next.title) + "</span></a>");
    } else {
      parts.push('<a href="index.html#ideas"><span class="pager-label">索引 →</span><span class="pager-title">回到全部想法</span></a>');
    }

    pager.innerHTML = parts.join("");
    pager.hidden = false;
  }

  function endNote(status) {
    if (status === "claimed") return "这一条已经有人认领。你仍然可以用另一种方式做它，或者去帮把手。";
    if (status === "realized") return "这一条已经实现。档案留在这里，供后来者参考。";
    if (status === "archived") return "这一条已经归档。失败也是地图的一部分。";
    return "这一条还没有被认领。如果你准备动手，留下名字和第一步。";
  }

  async function init() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("slug");

    if (!slug) {
      showNotFound();
      return;
    }

    try {
      var dataResponse = await fetch("data/ideas.json", { cache: "no-store" });
      if (!dataResponse.ok) throw new Error("HTTP " + dataResponse.status);
      var data = await dataResponse.json();
      var ideas = (data.ideas || []).slice().sort(function (a, b) { return a.number - b.number; });
      var idea = ideas.find(function (item) { return item.slug === slug; });

      if (!idea) {
        showNotFound();
        return;
      }

      var markdownResponse = await fetch(idea.file, { cache: "no-store" });
      if (!markdownResponse.ok) throw new Error("HTTP " + markdownResponse.status);
      var markdown = await markdownResponse.text();

      document.title = idea.title + " · 未济";
      var description = document.querySelector('meta[name="description"]');
      if (description) description.setAttribute("content", idea.summary);

      setText("idea-number", "#" + W.padNumber(idea.number));
      setText("idea-title", idea.title);
      setText("idea-en", idea.en || "");
      setText("idea-summary", idea.summary);
      setHtml("idea-status", W.statusPill(idea.status));
      setHtml("idea-tags", (idea.tags || []).map(function (tag) {
        return "<span>" + W.escapeHtml(tag) + "</span>";
      }).join(""));
      setHtml("idea-body", renderVersions(markdown));
      setText("idea-next", idea.next);
      setText("fact-number", "#" + W.padNumber(idea.number));
      setHtml("fact-status", W.statusPill(idea.status));
      setText("fact-created", W.formatDate(idea.created));
      setText("fact-updated", W.formatDate(idea.updated));
      setText("fact-source", idea.source || "—");

      var reading = W.qs("#fact-reading");
      if (reading) {
        var chars = markdown.replace(/\s+/g, "").length;
        reading.textContent = Math.max(1, Math.round(chars / 420)) + " 分钟";
      }

      var risks = W.qs("#idea-risks");
      if (risks) {
        risks.innerHTML = (idea.risks || []).map(function (risk) {
          return "<li>" + W.escapeHtml(risk) + "</li>";
        }).join("");
      }

      var riskCard = W.qs(".aside-card--risk");
      if (riskCard && (!idea.risks || !idea.risks.length)) riskCard.hidden = true;

      var end = W.qs("#idea-end-note");
      if (end) end.textContent = endNote(idea.status);

      var claim = W.qs("#claim-link");
      if (claim) {
        if (W.cfg.repo) {
          var title = "[认领] " + "#" + W.padNumber(idea.number) + " " + idea.title;
          claim.href = W.issueUrl("claim", title);
          if (idea.status === "claimed") claim.textContent = "我也想参与";
          if (idea.status === "realized") claim.textContent = "我也做了一版";
          if (idea.status === "archived") claim.textContent = "我想重新开始";
        } else {
          claim.href = "about.html";
          claim.textContent = "如何认领";
        }
      }

      var edit = W.qs("#edit-link");
      if (edit) {
        if (W.cfg.repo) {
          edit.href = W.editUrl(idea.file);
        } else {
          edit.hidden = true;
        }
      }

      var copy = W.qs("#copy-citation");
      var feedback = W.qs("#copy-feedback");
      if (copy) {
        copy.addEventListener("click", function () {
          W.copyText(citationOf(idea)).then(function () {
            if (feedback) feedback.textContent = "已复制。";
            window.setTimeout(function () { if (feedback) feedback.textContent = ""; }, 2600);
          }).catch(function () {
            if (feedback) feedback.textContent = "复制失败，请手动选择。";
          });
        });
      }

      renderPager(idea, ideas);

      if (loading) loading.hidden = true;
      if (article) article.hidden = false;
    } catch (error) {
      if (loading) loading.hidden = true;
      if (notfound) notfound.hidden = false;
      var message = notfound && notfound.querySelector("p");
      if (message) message.textContent = "读取失败：" + error.message + "。请用本地服务器打开（node serve.mjs），或访问 GitHub Pages。";
      document.title = "读取失败 · 未济";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
