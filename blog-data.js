function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = [...document.scripts].find((script) => script.src && new URL(script.src).pathname.endsWith(src.replace('../', '')));
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(src + ' の読み込みに失敗しました'));
    document.head.append(script);
  });
}

function splitCsvList(value) {
  return String(value || '')
    .split(/\r?\n|[|,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parsePublished(value) {
  const normalized = String(value ?? '').trim().toLowerCase();
  return !['false', '0', 'no', 'off', '非公開'].includes(normalized);
}

function compareBlogDates(a, b) {
  const parts = (value) => String(value || '').split(/[/-]/).map(Number);
  const [ay, am, ad] = parts(a.date);
  const [by, bm, bd] = parts(b.date);
  return (by || 0) - (ay || 0) || (bm || 0) - (am || 0) || (bd || 0) - (ad || 0);
}

function normalizeDriveImageUrl(value) {
  const text = String(value || '').trim();
  if (!text) return '';

  const driveId = text.match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{20,})/)?.[1]
    || (/^[A-Za-z0-9_-]{20,}$/.test(text) ? text : '');
  if (driveId) {
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(driveId) + '&sz=w2000';
  }
  return text;
}

function normalizeBlogCsv(rows) {
  return rows.map((row) => {
    const id = String(row.id || '').trim();
    if (!id) throw new Error('ブログCSVに id がありません');
    return {
      id,
      date: String(row.date || '').trim(),
      title: String(row.title || '').trim(),
      body: String(row.body || '').trim(),
      video_urls: splitCsvList(row.video_url),
      other_links: splitCsvList(row.other_links),
      images: splitCsvList(row.image_urls).map(normalizeDriveImageUrl),
      published: parsePublished(row.published)
    };
  });
}

async function loadBlogPosts() {
  const base = location.pathname.includes('/blog/') ? '../' : '';
  await loadScript(base + 'sheets-config.js');
  await loadScript(base + 'sheets.js');

  const fallback = typeof BLOG_POSTS !== 'undefined' ? BLOG_POSTS : [];
  if (!SHEETS_CONFIG.blogCsvUrl) {
    return { posts: fallback, fallback, error: '' };
  }

  try {
    const rows = await loadSheet('blog');
    if (!rows || !rows.length) throw new Error('ブログCSVに記事がありません');
    return { posts: normalizeBlogCsv(rows), fallback, error: '' };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      posts: fallback,
      fallback,
      error: '公開CSVを読み込めなかったため、現在の posts.js を表示しています: ' + message
    };
  }
}
