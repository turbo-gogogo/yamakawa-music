function el(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function parseLinks(value) {
  if (Array.isArray(value)) return value;
  return String(value || '').split(/[\r\n,，、;；]+/).map(s => s.trim()).filter(Boolean).map(part => {
    const index = part.indexOf('|');
    return index < 0 ? { label: part, url: '' } : { label: part.slice(0, index).trim(), url: part.slice(index + 1).trim() };
  });
}
function addLinks(cell, value) {
  if (!Array.isArray(value)) {
    const lines = String(value || '').split(/\r?\n/);
    if (lines.length > 1) {
      lines.forEach((line, lineIndex) => {
        if (lineIndex) cell.append(document.createTextNode('\n'));
        addLinks(cell, parseLinks(line));
      });
      return;
    }
  }

  const parts = parseLinks(value);
  if (!parts.length) { cell.textContent = '—'; return; }
  parts.forEach((part, index) => {
    if (index) cell.append(document.createTextNode('、'));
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
