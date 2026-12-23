const publishedPosts = BLOG_POSTS.filter((x) => x.published !== false);
const years = [...new Set(publishedPosts.map((x) => String(x.date).slice(0, 4)))].sort();
const requested = new URLSearchParams(location.search).get('year');
const active = years.includes(requested) ? requested : years.at(-1);

function pager(id) {
  const root = document.getElementById(id);
  if (!active) return;

  const i = years.indexOf(active);
  const items = [
    ['TOP', years.at(-1)],
    ['BACK', years[Math.max(0, i - 1)]],
    ...years.map((y) => [y, y]),
    ['NEXT', years[Math.min(years.length - 1, i + 1)]],
  ];

  for (const [label, year] of items) {
    const a = el('a', label);
    a.href = 'blog.html?year=' + year;
    root.append(a);
  }
}

pager('pager');
pager('pagerBottom');

const list = document.getElementById('blogList');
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