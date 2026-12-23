const root=document.getElementById('rows'),status=document.getElementById('status');
const postNumber=document.getElementById('post-number');
const postCount=document.getElementById('post-count');
let seq=0;
let currentIndex=0;
let posts=[];
const usedPostIds=new Set();

function createPostId(post,index){
  const date=String(post.date||'').replace(/[^0-9]/g,'');
  let base=date?`post-${date}-${index+1}`:`post-${Date.now().toString(36)}-${(++seq)}`;
  let id=base;
  let suffix=2;
  while(usedPostIds.has(id)){
    id=`${base}-${suffix++}`;
  }
  usedPostIds.add(id);
  return id;
}

function showPost(index){
  if(!posts.length){
    root.replaceChildren();
    postCount.textContent='/ 0件';
    postNumber.value='1';
    postNumber.disabled=true;
    document.querySelectorAll('.blog-editor-pager button').forEach(button=>button.disabled=true);
    document.getElementById('go').disabled=false;
    return;
  }

  currentIndex=Math.max(0,Math.min(index,posts.length-1));
  postNumber.disabled=false;
  postNumber.value=String(currentIndex+1);
  postCount.textContent=`/ ${posts.length}件`;
  document.querySelectorAll('.blog-editor-pager button').forEach(button=>button.disabled=false);
  root.replaceChildren(posts[currentIndex].card);
  document.getElementById('previous').disabled=currentIndex===0;
  document.getElementById('first').disabled=currentIndex===0;
  document.getElementById('next').disabled=currentIndex===posts.length-1;
  document.getElementById('last').disabled=currentIndex===posts.length-1;
}

function addPost(post={}){
  let postId=post.id && post.id!=='sample'?post.id:'';
  if(!postId||usedPostIds.has(postId)){
    postId=createPostId(post,posts.length);
  }else{
    usedPostIds.add(postId);
  }
  const card=el('article');card.className='editrow';
  const grid=el('div');grid.className='editgrid';
  const fields={date:post.date||'',title:post.title||'',body:post.body||''};
  const inputs={};

  for(const [key,value] of Object.entries(fields)){
    const label=el('label',key==='date'?'公開日':key==='title'?'タイトル':'本文');
    if(key==='body')label.className='blog-body-field';
    else if(key==='date')label.className='blog-date-field';
    else if(key==='title')label.className='blog-title-field';
    const input=el(key==='body'?'textarea':'input');
    input.dataset.key=key;
    input.value=value;
    label.append(input);
    grid.append(label);
    inputs[key]=input;
  }

  const publishedLabel=el('label','');
  publishedLabel.className='published-control';
  const published=el('input');
  published.type='checkbox';
  published.checked=post.published!==false;
  publishedLabel.append(published,document.createTextNode(' 公開する'));
  grid.append(publishedLabel);
  card.append(grid);

  const preview=el('div');
  preview.className='blog-preview';
  preview.append(el('h2','プレビュー'));
  const previewArticle=el('article');
  preview.append(previewArticle);
  card.append(preview);

  function updatePreview(){
    previewArticle.replaceChildren();
    previewArticle.append(el('h3',inputs.title.value||'（タイトル未入力）'),el('time',inputs.date.value||''));
    const body=el('p',inputs.body.value||'（本文未入力）');
    body.style.whiteSpace='pre-wrap';
    previewArticle.append(body);
  }
  Object.values(inputs).forEach(input=>input.addEventListener('input',updatePreview));
  updatePreview();

  const images=el('div');
  const items=(post.images||[]).map(path=>({path,file:null}));

  function redraw(){
    images.replaceChildren();
    for(const item of items){
      const row=el('div');
      row.append(el('span',item.path+' '));
      if(item.file){
        const b=el('button','写真を保存');
        b.onclick=()=>saveFile(item.file,item.path.split('/').pop());
        row.append(b);
      }
      const delImage=el('button','削除');
      delImage.onclick=()=>{items.splice(items.indexOf(item),1);redraw();};
      row.append(delImage);
      images.append(row);
    }
  }

  const picker=el('input');
  picker.type='file';
  picker.accept='image/*';
  picker.multiple=true;
  picker.onchange=()=>{
    for(const file of picker.files){
      const ext=file.name.split('.').pop().toLowerCase();
      if(!['jpg','jpeg','png','webp','gif'].includes(ext))continue;
      items.push({path:'images/photo-'+Date.now().toString(36)+'-'+(++seq)+'.'+ext,file});
    }
    picker.value='';
    redraw();
  };
  card.append(picker,images);

  const actions=el('div');
  actions.className='blog-editor-card-actions';
  const save=el('button','この記事を保存');
  save.type='button';
  save.onclick=downloadPosts;

  const del=el('button','この記事を削除');
  del.type='button';
  del.onclick=()=>{
    if(!confirm('この記事を削除しますか？'))return;
    const index=posts.findIndex(x=>x.card===card);
    if(index<0)return;
    posts.splice(index,1);
    showPost(Math.min(index,posts.length-1));
    status.textContent='記事を削除しました。「記事データを保存」で保存ファイルを更新してください。';
  };
  actions.append(save,del);
  card.append(actions);

  redraw();
  card.getData=()=>{
    const data={};
    card.querySelectorAll('[data-key]').forEach(x=>data[x.dataset.key]=x.value);
    return {...data,id:postId,images:items.map(x=>x.path),published:published.checked};
  };
  posts.push({card,getData:card.getData});
}

function downloadPosts(){
  const data=posts.map(x=>x.getData());
  saveFile(new Blob([jsData('BLOG_POSTS',data)],{type:'text/javascript;charset=utf-8'}),'posts.js');
  status.textContent='blog/posts.js を置き換え、追加写真は blog/images/ に保存してください。';
}

BLOG_POSTS.forEach(addPost);
showPost(0);

document.getElementById('first').onclick=()=>showPost(0);
document.getElementById('previous').onclick=()=>showPost(currentIndex-1);
document.getElementById('next').onclick=()=>showPost(currentIndex+1);
document.getElementById('last').onclick=()=>showPost(posts.length-1);
document.getElementById('go').onclick=()=>{
  const number=Number.parseInt(postNumber.value,10);
  if(!Number.isFinite(number)||number<1||number>posts.length){
    status.textContent=`1から${posts.length}までの番号を入力してください。`;
    return;
  }
  showPost(number-1);
};
postNumber.addEventListener('keydown',event=>{
  if(event.key==='Enter')document.getElementById('go').click();
});
document.getElementById('add').onclick=()=>{
  addPost();
  showPost(posts.length-1);
  status.textContent='新しい記事を追加しました。';
};
document.getElementById('save').onclick=downloadPosts;
