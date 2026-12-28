(function () {
  function resolveSafeUrl(rawUrl, repoBaseUrl, rawBaseUrl, isImage) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('#')) return isImage ? '' : trimmed;

    try {
      let resolved = trimmed;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
        const base = isImage ? rawBaseUrl : repoBaseUrl;
        if (base) {
          resolved = new URL(trimmed.replace(/^\.?\//, ''), base.endsWith('/') ? base : `${base}/`).href;
        } else {
          return '';
        }
      }
      const parsed = new URL(resolved);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
      if (!isImage && parsed.protocol === 'mailto:') {
        return parsed.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  function appendInlineNodes(parent, text, repoBaseUrl, rawBaseUrl) {
    const input = String(text || '');
    const tokenRe = /(!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*]+)\*)/g;
    let lastIdx = 0;
    let m;

    while ((m = tokenRe.exec(input)) !== null) {
      if (m.index > lastIdx) {
        parent.appendChild(document.createTextNode(input.slice(lastIdx, m.index)));
      }

      if (m[1].startsWith('![')) {
        const alt = m[2] || 'Image';
        const src = resolveSafeUrl(m[3], repoBaseUrl, rawBaseUrl, true);
        if (src) {
          const img = document.createElement('img');
          img.src = src;
          img.alt = alt;
          img.loading = 'lazy';
          img.decoding = 'async';
          img.referrerPolicy = 'no-referrer';
          img.className = 'md-inline-img';
          parent.appendChild(img);
        } else {
          parent.appendChild(document.createTextNode(alt));
        }
      } else if (m[4] !== undefined && m[5] !== undefined) {
        const href = resolveSafeUrl(m[5], repoBaseUrl, rawBaseUrl, false);
        if (href) {
          const a = document.createElement('a');
          a.href = href;
          if (!href.startsWith('#')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          appendInlineNodes(a, m[4], repoBaseUrl, rawBaseUrl);
          parent.appendChild(a);
        } else {
          parent.appendChild(document.createTextNode(m[4]));
        }
      } else if (m[6] !== undefined) {
        const code = document.createElement('code');
        code.textContent = m[6];
        parent.appendChild(code);
      } else if (m[7] !== undefined || m[8] !== undefined) {
        const strong = document.createElement('strong');
        appendInlineNodes(strong, m[7] !== undefined ? m[7] : m[8], repoBaseUrl, rawBaseUrl);
        parent.appendChild(strong);
      } else if (m[9] !== undefined) {
        const del = document.createElement('del');
        appendInlineNodes(del, m[9], repoBaseUrl, rawBaseUrl);
        parent.appendChild(del);
      } else if (m[10] !== undefined) {
        const em = document.createElement('em');
        appendInlineNodes(em, m[10], repoBaseUrl, rawBaseUrl);
        parent.appendChild(em);
      }

      lastIdx = tokenRe.lastIndex;
    }

    if (lastIdx < input.length) {
      parent.appendChild(document.createTextNode(input.slice(lastIdx)));
    }
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
  }

  function isTableSeparator(line) {
    return /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);
  }

  function stripSimpleHtmlComments(md) {
    return String(md || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?(br|hr)\s*\/?>/gi, '\n')
      .replace(/<\/?[a-zA-Z][^>]*>/g, '');
  }

  function renderSafeMarkdown(container, markdownText, options = {}) {
    if (!container) return;
    container.textContent = '';

    const repoBaseUrl = options.repoBaseUrl || '';
    const rawBaseUrl = options.rawBaseUrl || '';
    const cleaned = stripSimpleHtmlComments(markdownText).replace(/\r\n?/g, '\n');
    const lines = cleaned.split('\n');

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Fenced code block
      const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_+-]*)/);
      if (fenceMatch) {
        const lang = fenceMatch[1] || '';
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;

        const pre = document.createElement('pre');
        pre.className = 'md-code-block';
        if (lang) pre.dataset.lang = lang;
        const codeEl = document.createElement('code');
        codeEl.textContent = codeLines.join('\n');
        pre.appendChild(codeEl);
        container.appendChild(pre);
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        container.appendChild(document.createElement('hr'));
        i += 1;
        continue;
      }

      // Heading
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const tag = `h${Math.min(4, Math.max(1, level))}`;
        const h = document.createElement(tag);
        appendInlineNodes(h, headingMatch[2], repoBaseUrl, rawBaseUrl);
        container.appendChild(h);
        i += 1;
        continue;
      }

      // Markdown table
      if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
          rows.push(splitTableRow(lines[i]));
          i += 1;
        }
        const wrap = document.createElement('div');
        wrap.className = 'md-table-wrap';
        const table = document.createElement('table');
        table.className = 'md-table';
        const thead = document.createElement('thead');
        const trHead = document.createElement('tr');
        headers.forEach((cell) => {
          const th = document.createElement('th');
          appendInlineNodes(th, cell, repoBaseUrl, rawBaseUrl);
          trHead.appendChild(th);
        });
        thead.appendChild(trHead);
        table.appendChild(thead);

        if (rows.length) {
          const tbody = document.createElement('tbody');
          rows.forEach((r) => {
            const tr = document.createElement('tr');
            headers.forEach((_, idx) => {
              const td = document.createElement('td');
              appendInlineNodes(td, r[idx] || '', repoBaseUrl, rawBaseUrl);
              tr.appendChild(td);
            });
            tbody.appendChild(tr);
          });
          table.appendChild(tbody);
        }
        wrap.appendChild(table);
        container.appendChild(wrap);
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        const bq = document.createElement('blockquote');
        bq.className = 'md-blockquote';
        const p = document.createElement('p');
        appendInlineNodes(p, quoteLines.join(' '), repoBaseUrl, rawBaseUrl);
        bq.appendChild(p);
        container.appendChild(bq);
        continue;
      }

      // Unordered or ordered list
      const ulMatch = line.match(/^\s*[-*+]\s+(.+)$/);
      const olMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (ulMatch || olMatch) {
        const isOrdered = Boolean(olMatch);
        const listEl = document.createElement(isOrdered ? 'ol' : 'ul');
        listEl.className = 'md-list';
        while (i < lines.length) {
          const cur = lines[i];
          const mItem = isOrdered
            ? cur.match(/^\s*\d+[.)]\s+(.+)$/)
            : cur.match(/^\s*[-*+]\s+(.+)$/);
          if (!mItem) break;
          const li = document.createElement('li');
          appendInlineNodes(li, mItem[1], repoBaseUrl, rawBaseUrl);
          listEl.appendChild(li);
          i += 1;
        }
        container.appendChild(listEl);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (i < lines.length) {
        const cur = lines[i];
        const tCur = cur.trim();
        if (
          !tCur ||
          tCur.startsWith('```') ||
          /^#{1,4}\s+/.test(tCur) ||
          /^(-{3,}|\*{3,}|_{3,})$/.test(tCur) ||
          tCur.startsWith('>') ||
          /^\s*[-*+]\s+/.test(cur) ||
          /^\s*\d+[.)]\s+/.test(cur) ||
          (cur.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
        ) {
          break;
        }
        paraLines.push(tCur);
        i += 1;
      }
      const p = document.createElement('p');
      appendInlineNodes(p, paraLines.join(' '), repoBaseUrl, rawBaseUrl);
      container.appendChild(p);
    }

    if (!container.childNodes.length) {
      const empty = document.createElement('p');
      empty.className = 'md-empty';
      empty.textContent = 'No README content found for this repository.';
      container.appendChild(empty);
    }
  }

  window.renderSafeMarkdown = renderSafeMarkdown;
})();
