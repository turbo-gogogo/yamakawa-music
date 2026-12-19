function parseCSV(text) {
  const rows = []; let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); if (row.some(x => x.trim())) rows.push(row);
      row = []; field = '';
    } else field += c;
  }
  row.push(field); if (row.some(x => x.trim())) rows.push(row);
  if (!rows.length) return [];
  const keys = rows.shift().map(x => x.trim().replace(/^\uFEFF/, ''));
  return rows.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
}
async function loadSheet(kind) {
  const url = SHEETS_CONFIG[kind + 'CsvUrl'];
  if (!url) return null;
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.hostname !== 'docs.google.com') throw Error('公開CSVのURLを確認してください');
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw Error('CSV取得エラー');
  return parseCSV(await response.text());
}
