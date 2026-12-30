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

  root.append(el('h1', post.title), el('time', post.date));
  const body = el('p', post.body);
  body.style.whiteSpace = 'pre-wrap';
  root.append(body);

  const videoUrls = post.video_urls || [];
  const otherLinks = post.other_links || [];
  if (videoUrls.length || otherLinks.length) {
    const links = el('div');
    links.className = 'blog-links';
    for (const url of videoUrls) {
      const a = el('a', '動画リンク');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      links.append(a);
    }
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
