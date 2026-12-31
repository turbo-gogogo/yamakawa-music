function loadBlogDataScript() {
  return new Promise((resolve, reject) => {
    if (typeof loadBlogPosts === 'function') {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = '../blog-data.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('blog-data.js の読み込みに失敗しました'));
    document.head.append(script);
  });
}

function setMeta(property, content) {
  let tag = document.querySelector('meta[property="' + property + '"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.append(tag);
  }
  tag.content = content;
}

function setNameMeta(name, content) {
  let tag = document.querySelector('meta[name="' + name + '"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.append(tag);
  }
  tag.content = content;
}

function setLinkMeta(rel, href) {
  let tag = document.querySelector('link[rel="' + rel + '"]');
  if (!tag) {
    tag = document.createElement('link');
    tag.rel = rel;
    document.head.append(tag);
  }
  tag.href = href;
}

function getYouTubeId(url) {
  const match = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/i);
  return match ? match[1] : '';
}

function getVimeoId(url) {
  const match = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  return match ? match[1] : '';
}

function getDriveId(url) {
  const text = String(url);
  const match = text.match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{20,})/)
    || (/^[A-Za-z0-9_-]{20,}$/.test(text) ? [text, text] : null);
  return match ? match[1] : '';
}

function createVideoThumbnail(url) {
  const youtubeId = getYouTubeId(url);
  if (youtubeId) {
    const img = el('img');
    img.src = 'https://i.ytimg.com/vi/' + youtubeId + '/hqdefault.jpg';
    img.alt = '動画サムネイル';
    img.loading = 'lazy';
    img.onerror = () => {
      img.hidden = true;
      const placeholder = el('div');
      placeholder.className = 'video-thumbnail-placeholder';
      placeholder.textContent = '▶';
      placeholder.setAttribute('aria-label', '動画リンク');
      img.insertAdjacentElement('afterend', placeholder);
    };
    return img;
  }

  const vimeoId = getVimeoId(url);
  const driveId = getDriveId(url);
  if (driveId) {
    const img = el('img');
    img.alt = '動画サムネイル';
    img.loading = 'lazy';
    img.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(driveId) + '&sz=w1000';
    return img;
  }

  if (vimeoId || /tiktok\.com/i.test(url)) {
    const frame = el('div');
    frame.className = 'video-thumbnail-frame';
    const img = el('img');
    img.alt = '動画サムネイル';
    img.loading = 'lazy';
    img.hidden = true;
    const placeholder = el('div');
    placeholder.className = 'video-thumbnail-placeholder';
    placeholder.textContent = '▶';
    placeholder.setAttribute('aria-label', '動画リンク');
    frame.append(img, placeholder);

    const provider = vimeoId ? 'vimeo' : 'tiktok';
    const endpoint = provider === 'vimeo'
      ? 'https://vimeo.com/api/oembed.json?url='
      : 'https://www.tiktok.com/oembed?url=';
    fetch(endpoint + encodeURIComponent(url))
      .then((response) => {
        if (!response.ok) throw new Error('oEmbed取得エラー');
        return response.json();
      })
      .then((data) => {
        if (!data.thumbnail_url) throw new Error('サムネイルなし');
        img.src = data.thumbnail_url;
        img.hidden = false;
        placeholder.hidden = true;
      })
      .catch(() => {});
    return frame;
  }

  if (/^https?:\/\/.+\.(mp4|webm|ogg|mov)(?:[?#].*)?$/i.test(url)) {
    const video = el('video');
    video.src = url;
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('aria-label', '動画サムネイル');
    return video;
  }

  const placeholder = el('div');
  placeholder.className = 'video-thumbnail-placeholder';
  placeholder.textContent = '▶';
  placeholder.setAttribute('aria-label', '動画リンク');
  return placeholder;
}

function createVideoLink(url) {
  const card = el('a');
  card.className = 'video-link-card';
  card.href = url;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';

  const thumbnail = createVideoThumbnail(url);
  const label = el('span');
  label.className = 'video-link-label';
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    host = url;
  }
  label.textContent = host ? '動画を開く · ' + host : '動画を開く';

  card.append(thumbnail, label);
  return card;
}

function articleUrl(post, staticIds) {
  if (staticIds.has(post.id)) return post.id + '.html';
  return 'article.html?id=' + encodeURIComponent(post.id);
}

function addArticlePager(post, posts, staticIds, fallbackPosts) {
  const listLink = document.querySelector('.article-page > a[href$="blog.html"]');
  if (!listLink) return;

  const year = String(post.date).slice(0, 4);
  const yearPosts = posts
    .filter((x) => x.published !== false && String(x.date).startsWith(year))
    .slice();
  for (const item of fallbackPosts) {
    if (item.published !== false && String(item.date).startsWith(year)) yearPosts.push(item);
  }
  if (!yearPosts.some((x) => x.id === post.id)) yearPosts.push(post);
  const deduplicated = [];
  const seen = new Map();
  for (const item of yearPosts) {
    const key = String(item.date).trim() + '\u0000' + String(item.title).trim();
    const existingIndex = seen.get(key);
    if (existingIndex === undefined) {
      seen.set(key, deduplicated.length);
      deduplicated.push(item);
    } else if (deduplicated[existingIndex].id === post.id) {
      continue;
    } else if (item.id === post.id) {
      deduplicated[existingIndex] = item;
    } else if (staticIds.has(item.id) && !staticIds.has(deduplicated[existingIndex].id)) {
      deduplicated[existingIndex] = item;
    }
  }
  deduplicated.sort(compareBlogDates);

  const current = deduplicated.findIndex((x) => x.id === post.id);
  if (current < 0) return;
  const items = [
    ['TOP', deduplicated[0]],
    ['BACK', deduplicated[Math.max(0, current - 1)]],
    ['NEXT', deduplicated[Math.min(deduplicated.length - 1, current + 1)]],
    ['END', deduplicated.at(-1)]
  ];

  const pager = el('nav');
  pager.className = 'article-pager';
  pager.setAttribute('aria-label', year + '年の記事移動');
  for (const [label, target] of items) {
    const a = el('a', label);
    a.href = articleUrl(target, staticIds);
    pager.append(a);
  }

  const nav = el('div');
  nav.className = 'article-nav';
  listLink.before(nav);
  nav.append(listLink, pager);
}

async function main() {
  const root = document.getElementById('article');
  root.textContent = '記事を読み込んでいます…';
  await loadBlogDataScript();
  const result = await loadBlogPosts();
  const id = document.body.dataset.postId || new URLSearchParams(location.search).get('id');
  const post = result.posts.find((x) => x.id === id && x.published !== false)
    || (document.body.dataset.postId
      ? result.fallback.find((x) => x.id === id && x.published !== false)
      : null);
  root.replaceChildren();

  if (result.error) {
    const warning = el('p', result.error);
    warning.className = 'data-warning';
    root.append(warning);
  }

  if (!post) {
    root.append(el('p', '記事が見つかりません。'));
    return;
  }

  const staticIds = new Set((result.fallback || []).map((x) => x.id));
  addArticlePager(post, result.posts, staticIds, result.fallback || []);
  root.append(el('h1', post.title), el('time', post.date));
  const body = el('p', post.body);
  body.style.whiteSpace = 'pre-wrap';
  root.append(body);

  const videoUrls = post.video_urls || [];
  const otherLinks = post.other_links || [];
  if (videoUrls.length) {
    const links = el('div');
    links.className = 'video-links';
    for (const url of videoUrls) {
      links.append(createVideoLink(url));
    }
    root.append(links);
  }
  if (otherLinks.length) {
    const links = el('div');
    links.className = 'blog-links';
    for (const url of otherLinks) {
      const a = el('a', 'その他のリンク');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      links.append(a);
    }
    root.append(links);
  }

  const description = String(post.body || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const imageFile = (post.images || []).find((file) =>
    /^images\/[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|gif)$/i.test(file) || /^https?:\/\//i.test(file)
  );
  const imageUrl = imageFile
    ? new URL(imageFile, location.href).href
    : 'https://turbo-gogogo.github.io/yamakawa-music/blog/images/photo-my05xq8u-1.jpg';
  const canonicalUrl = document.body.dataset.postId
    ? new URL(location.pathname, location.origin).href
    : 'https://turbo-gogogo.github.io/yamakawa-music/blog/article.html?id=' + encodeURIComponent(post.id);

  document.title = post.title + ' | Takashi YAMAKAWA';
  setNameMeta('description', description);
  setMeta('og:title', post.title);
  setMeta('og:description', description);
  setMeta('og:url', canonicalUrl);
  setMeta('og:image', imageUrl);
  setLinkMeta('canonical', canonicalUrl);
  setNameMeta('twitter:title', post.title);
  setNameMeta('twitter:description', description);
  setNameMeta('twitter:image', imageUrl);

  for (const file of post.images || []) {
    if (!/^images\/[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|gif)$/i.test(file) && !/^https?:\/\//i.test(file)) continue;
    const img = el('img');
    img.src = file;
    img.alt = post.title;
    root.append(img);
  }
}

main();
