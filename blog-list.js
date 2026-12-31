function pager(id) {
  const root = document.getElementById(id);
  const active = window.activeBlogYear;
  const years = window.blogYears || [];
  if (!active) return;

  const i = years.indexOf(active);
  const items = [
    ['first-year.svg', years.at(-1), '最新の年へ'],
    ['previous-year.svg', years[Math.min(years.length - 1, i + 1)], '一つ新しい年へ'],
    ...years.slice().reverse().map((y) => [y, y, y + '年']),
    ['next-year.svg', years[Math.max(0, i - 1)], '一つ古い年へ'],
    ['last-year.svg', years[0], '最古の年へ'],
  ];

  for (const [label, year, title] of items) {
    const a = el('a');
    a.href = 'blog.html?year=' + year;
    a.title = title;
    a.setAttribute('aria-label', title);
    if (/\.svg$/.test(label)) {
      const img = el('img');
      img.src = 'images/' + label;
      img.alt = '';
      img.width = 24;
      img.height = 24;
      a.className = 'pager-icon';
      a.append(img);
    } else {
      a.textContent = label;
      if (label === active) a.className = 'pager-current';
    }
    root.append(a);
  }
}

async function main() {
  const list = document.getElementById('blogList');
  list.textContent = '記事を読み込んでいます…';
  const result = await loadBlogPosts();
  list.replaceChildren();

  if (result.error) {
    const warning = el('p', result.error);
    warning.className = 'data-warning';
    list.append(warning);
  }

  const publishedPosts = result.posts.filter((x) => x.published !== false);
  const years = [...new Set(publishedPosts.map((x) => String(x.date).slice(0, 4)))].sort();
  const requested = new URLSearchParams(location.search).get('year');
  const active = years.includes(requested) ? requested : years.at(-1);

  window.activeBlogYear = active;
  window.blogYears = years;
  pager('pager');
  pager('pagerBottom');

  const filteredPosts = publishedPosts
    .filter((x) => String(x.date).startsWith(active))
    .sort((a, b) => b.date.localeCompare(a.date));

  for (const post of filteredPosts) {
    const row = el('div');
    row.className = 'card';
    row.append(el('time', post.date));

    const a = el('a', post.title);
    a.href = 'blog/article.html?id=' + encodeURIComponent(post.id);

    row.append(document.createTextNode(' '), a);
    list.append(row);
  }
}

main();