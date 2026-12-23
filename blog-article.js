const id=new URLSearchParams(location.search).get('id');
const post=BLOG_POSTS.find(x=>x.id===id && x.published!==false);const root=document.getElementById('article');
if(!post)root.textContent='記事が見つかりません。';
else {root.append(el('h1',post.title),el('time',post.date));const body=el('p',post.body);body.style.whiteSpace='pre-wrap';root.append(body);
  for(const file of post.images||[]){if(!/^images\/[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|gif)$/i.test(file))continue;const img=el('img');img.src=file;img.alt=post.title;root.append(img);}
}
