const history = document.body.dataset.kind === 'history';

const keys = history
  ? [
      'date',
      'event',
      'place',
      'links',
      'songs',
      'stageWith'
    ]
  : [
      'date',
      'time',
      'eventLinks',
      'placeLinks',
      'withLinks',
      'memo'
    ];

const labels = history
  ? ['Date', 'Event', 'Place', 'Link（表示名|URL）', 'Songs（表示名|URL）', 'Stage with（表示名|URL）']
  : ['Date（自由記述）', 'Time（自由記述）', 'Eventリンク・文字', 'Placeリンク・文字', '共演者リンク・文字', 'memo'];

const originals = history ? historyData : liveData;
const root = document.getElementById('rows');
const status = document.getElementById('status');

function addRow(item = {}) {
  const card = el('article');
  card.className = 'editrow';

  const grid = el('div');
  grid.className = 'editgrid';

  keys.forEach((key, i) => {
    const label = el('label', labels[i]);
    const input = el('textarea');
    input.dataset.key = key;

    const value = item[key] ?? '';
    input.value = Array.isArray(value)
      ? value.map((x, i) => {
          let label = x.label || '';
          if (/^[\s\u3000]/.test(label) || /[\s\u3000]$/.test(label)) {
            label = '"' + label.replace(/"/g, '""') + '"';
          }
          const separator = i === 0 ? '' : (x.separatorBefore || '\n');
          return separator + label + (x.url ? '|' + x.url : '');
        }).join('')
      : value;

    label.append(input);
    grid.append(label);
  });

  card.append(grid);

  const del = el('button', 'この行を削除');
  del.type = 'button';
  del.onclick = () => card.remove();
  card.append(del);

  root.append(card);
}

function reset() {
  root.replaceChildren();
  originals.forEach(addRow);
}

function save() {
  const items = [];

  for (const card of root.children) {
    const item = {};
    card.querySelectorAll('[data-key]').forEach((input) => {
      item[input.dataset.key] = input.value.trim();
    });

    if (!Object.values(item).some(Boolean)) continue;

    const linkKeys = history
      ? ['links', 'songs', 'stageWith']
      : ['eventLinks', 'placeLinks', 'withLinks'];

    for (const key of linkKeys) {
      const parts = parseLinks(item[key]);
      for (const part of parts) {
        if (part.url) {
          try {
            const u = new URL(part.url);
            if (!['http:', 'https:'].includes(u.protocol)) throw Error();
          } catch (_) {
            status.textContent = 'リンクURLを確認してください: ' + part.url;
            return;
          }
        }
      }
      item[key] = history ? parts : item[key];
    }

    items.push(item);
  }

  const content =
    jsData('liveData', history ? liveData : items) +
    '\n' +
    jsData('historyData', history ? items : historyData);

  saveFile(
    new Blob([content], { type: 'text/javascript;charset=utf-8' }),
    'data.js'
  );
  status.textContent =
    'data.js を保存しました。GitHubの同名ファイルを置き換えてください。';
}

document.getElementById('add').onclick = () => addRow();
document.getElementById('save').onclick = save;
document.getElementById('reset').onclick = reset;
reset();