function td(tr, text) {
  const c = el('td', text || '—');
  tr.append(c);
  return c;
}

function liveRows(data) {
  const root = document.getElementById('liveRows');
  if (!root) return;

  root.replaceChildren();

  for (const x of data) {
    const tr = el('tr');
    td(tr, x.date);
    td(tr, x.time);

    for (const key of ['event', 'place', 'with']) {
      const cell = td(tr, '');
      cell.textContent = '';
      const value =
        x[key + 'Links'] ||
        (x[key + 'Url'] ? [{ label: x[key], url: x[key + 'Url'] }] : x[key]);
      addLinks(cell, value);
    }

    td(tr, x.memo);
    root.append(tr);
  }
}

function historyRows(data) {
  const root = document.getElementById('historyYears');
  if (!root) return;

  root.replaceChildren();

  const years = [...new Set(data.map((x) => String(x.date).slice(0, 4)))]
    .sort((a, b) => b.localeCompare(a));

  for (const year of years) {
    root.append(el('h2', year + '年'));

    const wrap = el('div');
    wrap.className = 'tablewrap history-table-wrapper';

    const table = el('table');
    table.className = 'history-table';
    const head = el('tr');
    ['Date', 'Event', 'Place', 'Link', 'Songs', 'Stage with'].forEach((k) => {
      head.append(el('th', k));
    });

    const thead = el('thead');
    thead.append(head);
    table.append(thead);

    const tbody = el('tbody');
    const yearRows = data
      .filter((x) => String(x.date).startsWith(year))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    for (const x of yearRows) {
      const tr = el('tr');
      td(tr, x.date);
      td(tr, x.event);
      td(tr, x.place);

      const links = td(tr, '');
      links.textContent = '';
      addLinks(links, x.links);

      td(tr, x.songs);

      const withCell = td(tr, '');
        withCell.textContent = '';
        addLinks(withCell, x.stageWith);
        tbody.append(tr);

    }

    table.append(tbody);
    wrap.append(table);
    root.append(wrap);
  }
}

if (document.getElementById('liveRows')) {
  loadSheet('live')
    .then((x) => liveRows(x === null ? liveData : x))
    .catch(() => liveRows(liveData));
}

if (document.getElementById('historyYears')) {
  loadSheet('history')
    .then((x) => historyRows(x === null ? historyData : x))
    .catch(() => historyRows(historyData));
}