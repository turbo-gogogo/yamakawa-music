function el(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function parseLinks(value) {
  if (Array.isArray(value)) {
    return value.map((part) => {
      if (typeof part === 'string') return { label: part, url: '' };
      return { label: part.label || '', url: part.url || '' };
    });
  }

  const text = String(value || '');
  const tokens = text.split(/(\r\n|\r|\n|[,，、;；]+)/);
  const parts = [];
  let separator = '';

  for (let i = 0; i < tokens.length; i++) {
    if (i % 2 === 1) {
      separator = /^[\r\n]+$/.test(tokens[i]) ? '\n' : '、';
      continue;
    }

    const segment = tokens[i];
    if (!segment.trim()) continue;

    const separators = [];
    for (let j = 0; j < segment.length; j++) {
      if (!/[ \t　]/.test(segment[j])) continue;

      const before = segment.slice(0, j);
      const after = segment.slice(j).replace(/^[ \t　]+/, '');
      if (before.includes('|') && after) separators.push(j);
      while (j < segment.length && /[ \t　]/.test(segment[j])) j++;
      j--;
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
      const index = entry.indexOf('|');
      parts.push({
        label: index < 0 ? entry : entry.slice(0, index).trim(),
        url: index < 0 ? '' : entry.slice(index + 1).trim(),
        separatorBefore: parts.length ? (entryIndex ? ' ' : separator) : ''
      });
      separator = '';
    });
  }
  return parts;
}
function addLinks(cell, value) {
  const parts = parseLinks(value);
  if (!parts.length) { cell.textContent = '—'; return; }
  parts.forEach((part, index) => {
    if (index) cell.append(document.createTextNode(part.separatorBefore || '、'));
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
