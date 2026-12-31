function el(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function parseLinks(value) {
  if (Array.isArray(value)) {
    return value.map((part) => {
      if (typeof part === 'string') return { label: part, url: '' };
      return {
        label: part.label || '',
        url: part.url || '',
        separatorBefore: part.separatorBefore || ''
      };
    });
  }

  const text = String(value || '');
  const parts = [];

  const segments = [];
  let segmentStart = 0;
  let pendingSeparator = '';
  let quoted = false;
  let pipeSeen = false;
  let labelSlashSeen = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') quoted = !quoted;
    if (quoted) continue;
    if (char === '|') pipeSeen = true;
    if (!pipeSeen && char === '/') labelSlashSeen = true;
  }

  quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') quoted = !quoted;
    if (quoted) continue;
    if (!/[\r\n,，、;；]/.test(char)) continue;
    if (char === ',' && labelSlashSeen) continue;

    const segmentText = text.slice(segmentStart, i);
    const separator = /[\r\n]/.test(char) ? '\n' : char;
    if (segmentText) {
      segments.push({ text: segmentText, separatorBefore: pendingSeparator });
      pendingSeparator = separator;
    } else {
      pendingSeparator += separator;
    }
    if (char === '\r' && text[i + 1] === '\n') i++;
    segmentStart = i + 1;
  }
  if (segmentStart < text.length) {
    segments.push({ text: text.slice(segmentStart), separatorBefore: pendingSeparator });
  }

  for (const current of segments) {
    const segment = current.text;
    if (!segment.trim()) continue;

    const separators = [];
    let quote = false;
    let pipeSeen = false;
    let urlStarted = false;
    for (let j = 0; j < segment.length; j++) {
      const char = segment[j];
      if (char === '"') quote = !quote;
      if (quote) continue;
      if (char === '|') {
        pipeSeen = true;
        urlStarted = false;
        continue;
      }
      if (/[ \t　]/.test(char)) {
        if (pipeSeen && urlStarted) separators.push(j);
        continue;
      }
      if (pipeSeen) urlStarted = true;
    }

    const entries = [];
    let start = 0;
    separators.forEach((position) => {
      entries.push(segment.slice(start, position).trim());
      start = position;
      while (start < segment.length && /[ \t　]/.test(segment[start])) start++;
    });
    entries.push(segment.slice(start).trim());

    entries.forEach((entry, entryIndex) => {
      if (!entry) return;
      let index = -1;
      let entryQuote = false;
      for (let i = 0; i < entry.length; i++) {
        if (entry[i] === '"') entryQuote = !entryQuote;
        if (!entryQuote && entry[i] === '|') {
          index = i;
          break;
        }
      }

      let label = index < 0 ? entry : entry.slice(0, index).trim();
      let quotedLabel = false;
      if (label.startsWith('"')) {
        const closingQuote = label.lastIndexOf('"');
        if (closingQuote > 0) {
          quotedLabel = true;
          label = label.slice(1, closingQuote).replace(/""/g, '"');
        }
      }

      const url = index < 0 ? '' : entry.slice(index + 1).trim();
      const baseSeparator = parts.length
        ? (entryIndex ? ' ' : current.separatorBefore)
        : '';

      if (url && !quotedLabel && label.includes('/')) {
        const slashParts = label.split(/(\s*\/\s*)/);
        const textParts = [];

        for (const slashPart of slashParts) {
          if (!slashPart) continue;
          if (/^\s*\/\s*$/.test(slashPart)) {
            textParts.push({ separator: slashPart.replace(/\s/g, ' ') });
          } else {
            textParts.push({ label: slashPart.trim() });
          }
        }

        let linkIndex = textParts.length - 1;
        while (linkIndex >= 0 && textParts[linkIndex].separator) linkIndex--;

        textParts.forEach((textPart, textIndex) => {
          if (textPart.separator) return;
          const isLinked = textIndex === linkIndex;
          parts.push({
            label: textPart.label,
            url: isLinked ? url : '',
            separatorBefore: isLinked
              ? (textIndex > 0 && textParts[textIndex - 1]?.separator
                  ? textParts[textIndex - 1].separator
                  : baseSeparator)
              : (textIndex === 0 ? baseSeparator : (
                  textParts[textIndex - 1]?.separator || ' / '
                ))
          });
        });
      } else {
        parts.push({
          label,
          url,
          separatorBefore: baseSeparator
        });
      }
    });
  }
  return parts;
}
function addLinks(cell, value) {
  const parts = parseLinks(value);
  if (!parts.length) { cell.textContent = '—'; return; }
  parts.forEach((part, index) => {
    if (index) {
      const separator = part.separatorBefore || '、';
      if (separator.includes('\n')) {
        separator.split('\n').forEach((_, lineIndex) => {
          if (lineIndex) cell.append(document.createElement('br'));
        });
      } else {
        cell.append(document.createTextNode(separator));
      }
    }
    let url;
    try { url = new URL(part.url); } catch (_) {}
    if (url && ['http:', 'https:'].includes(url.protocol)) {
      const a = el('a', part.label || 'リンク');
      a.href = url.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      cell.append(a);
    } else cell.append(document.createTextNode(part.label || ''));
  });
}
function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function jsData(name, data) {
  return 'const ' + name + ' = ' + JSON.stringify(data, null, 2) + ';\n';
}
