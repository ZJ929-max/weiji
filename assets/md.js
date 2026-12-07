/* A small Markdown renderer, just enough for the idea files.
 * No dependencies, no build step. Escapes raw HTML by default. */
(function () {
  "use strict";

  var RE_FENCE = /^```([\w-]*)\s*$/;
  var RE_HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
  var RE_HR = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
  var RE_UL = /^\s*[-*+]\s+(.*)$/;
  var RE_OL = /^\s*\d+[.)]\s+(.*)$/;
  var RE_QUOTE = /^\s*>\s?(.*)$/;
  var RE_TABLE_SEP = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function safeUrl(url) {
    var u = String(url == null ? "" : url).trim();
    if (/^(?:javascript|vbscript|data):/i.test(u)) return "#";
    return escapeHtml(u);
  }

  function inline(text) {
    var tokens = [];

    function token(html) {
      tokens.push(html);
      return "\u0000T" + (tokens.length - 1) + "\u0000";
    }

    var s = String(text == null ? "" : text);

    // Code spans first: their content must stay literal.
    s = s.replace(/`([^`]+)`/g, function (_, code) {
      return token("<code>" + escapeHtml(code) + "</code>");
    });

    // Images and links become tokens so URLs cannot be eaten by emphasis.
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, url) {
      return token('<img src="' + safeUrl(url) + '" alt="' + escapeHtml(alt) + '" loading="lazy">');
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      var href = safeUrl(url);
      // Idea Markdown is also read on GitHub, where local links are relative to
      // ideas/. When rendered at the site root, drop the leading "../" so the
      // same link resolves correctly on GitHub Pages and in local preview.
      if (href.indexOf("../") === 0) href = href.slice(3);
      var external = /^https?:\/\//i.test(href);
      return token('<a href="' + href + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + escapeHtml(label) + "</a>");
    });

    s = escapeHtml(s);

    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");

    s = s.replace(/\u0000T(\d+)\u0000/g, function (_, index) {
      return tokens[Number(index)] || "";
    });

    return s;
  }

  function joinParagraph(lines) {
    var out = "";
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (!out) {
        out = line;
        continue;
      }
      var prev = out.charAt(out.length - 1);
      var next = line.charAt(0);
      var cjk = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
      var noSpace = (cjk.test(prev) && cjk.test(next)) ||
        /[，。！？；：、”’）》】]/.test(prev) ||
        /^[，。！？；：、）】》]/.test(next);
      out += (noSpace ? "" : " ") + line;
    }
    return out;
  }

  function isTableStart(lines, i) {
    if (i + 1 >= lines.length) return false;
    if (lines[i].indexOf("|") === -1) return false;
    return RE_TABLE_SEP.test(lines[i + 1]);
  }

  function splitRow(row) {
    var value = row.trim();
    if (value.charAt(0) === "|") value = value.slice(1);
    if (value.charAt(value.length - 1) === "|") value = value.slice(0, -1);
    return value.split("|").map(function (cell) { return cell.trim(); });
  }

  function startsBlock(lines, i) {
    var line = lines[i];
    return RE_FENCE.test(line) || RE_HEADING.test(line) || RE_HR.test(line) ||
      RE_QUOTE.test(line) || RE_UL.test(line) || RE_OL.test(line) || isTableStart(lines, i);
  }

  function parseBlocks(lines) {
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      var fence = line.match(RE_FENCE);
      if (fence) {
        var language = fence[1] || "";
        var code = [];
        i++;
        while (i < lines.length && !RE_FENCE.test(lines[i])) {
          code.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        html.push("<pre><code" + (language ? ' class="language-' + escapeHtml(language) + '"' : "") + ">" + escapeHtml(code.join("\n")) + "</code></pre>");
        continue;
      }

      var heading = line.match(RE_HEADING);
      if (heading) {
        var level = heading[1].length;
        html.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">");
        i++;
        continue;
      }

      if (RE_HR.test(line)) {
        html.push("<hr>");
        i++;
        continue;
      }

      if (RE_QUOTE.test(line)) {
        var quoted = [];
        while (i < lines.length && RE_QUOTE.test(lines[i])) {
          quoted.push(lines[i].replace(RE_QUOTE, "$1"));
          i++;
        }
        html.push("<blockquote>" + parseBlocks(quoted).join("\n") + "</blockquote>");
        continue;
      }

      if (isTableStart(lines, i)) {
        var headers = splitRow(lines[i]);
        var rows = [];
        i += 2;
        while (i < lines.length && lines[i].indexOf("|") !== -1 && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        var table = ['<div class="table-wrap"><table><thead><tr>'];
        headers.forEach(function (cell) { table.push("<th>" + inline(cell) + "</th>"); });
        table.push("</tr></thead><tbody>");
        rows.forEach(function (row) {
          table.push("<tr>");
          headers.forEach(function (_, index) { table.push("<td>" + inline(row[index] || "") + "</td>"); });
          table.push("</tr>");
        });
        table.push("</tbody></table></div>");
        html.push(table.join(""));
        continue;
      }

      var ul = line.match(RE_UL);
      var ol = line.match(RE_OL);
      if (ul || ol) {
        var ordered = Boolean(ol);
        var items = [];
        var current = null;
        while (i < lines.length) {
          var itemMatch = lines[i].match(ordered ? RE_OL : RE_UL);
          if (itemMatch) {
            if (current !== null) items.push(current);
            current = itemMatch[1].trim();
            i++;
            continue;
          }
          if (!lines[i].trim()) {
            if (i + 1 < lines.length && (ordered ? RE_OL : RE_UL).test(lines[i + 1])) {
              i++;
              continue;
            }
            break;
          }
          if (current !== null && /^\s{2,}/.test(lines[i])) {
            current += " " + lines[i].trim();
            i++;
            continue;
          }
          break;
        }
        if (current !== null) items.push(current);
        var tag = ordered ? "ol" : "ul";
        html.push("<" + tag + ">" + items.map(function (item) {
          return "<li>" + inline(item) + "</li>";
        }).join("") + "</" + tag + ">");
        continue;
      }

      var paragraph = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) {
        paragraph.push(lines[i]);
        i++;
      }
      html.push("<p>" + inline(joinParagraph(paragraph)) + "</p>");
    }

    return html;
  }

  function stripFrontmatter(markdown) {
    var text = String(markdown == null ? "" : markdown).replace(/\r\n?/g, "\n");
    if (text.indexOf("---") === 0) {
      var end = text.indexOf("\n---", 3);
      if (end !== -1) {
        text = text.slice(end + 4);
        if (text.charAt(0) === "\n") text = text.slice(1);
      }
    }
    return text;
  }

  function renderMarkdown(markdown) {
    return parseBlocks(stripFrontmatter(markdown).split("\n")).join("\n");
  }

  window.renderMarkdown = renderMarkdown;
  window.Markdown = { render: renderMarkdown, escapeHtml: escapeHtml };
})();
