const root=document.getElementById('rows'),status=document.getElementById('status');
let seq=0;
function addPost(post={}){
  const card=el('article');card.className='editrow';const grid=el('div');grid.className='editgrid';
  const fields={date:post.date||'',title:post.title||'',body:post.body||''};
  for(const [key,value] of Object.entries(fields)){const label=el('label',key);const input=el(key==='body'?'textarea':'input');input.dataset.key=key;input.value=value;label.append(input);grid.append(label);}card.append(grid);
  const images=el('div');const items=(post.images||[]).map(path=>({path,file:null}));
  function redraw(){images.replaceChildren();for(const item of items){const row=el('div');row.append(el('span',item.path+' '));if(item.file){const b=el('button','写真を保存');b.onclick=()=>saveFile(item.file,item.path.split('/').pop());row.append(b);}const del=el('button','削除');del.onclick=()=>{items.splice(items.indexOf(item),1);redraw();};row.append(del);images.append(row);}}
  const picker=el('input');picker.type='file';picker.accept='image/*';picker.multiple=true;picker.onchange=()=>{for(const file of picker.files){const ext=file.name.split('.').pop().toLowerCase();if(!['jpg','jpeg','png','webp','gif'].includes(ext))continue;items.push({path:'images/photo-'+Date.now().toString(36)+'-'+(++seq)+'.'+ext,file});}picker.value='';redraw();};card.append(picker,images);
  const del=el('button','記事削除');del.onclick=()=>card.remove();card.append(del);root.append(card);redraw();card.getData=()=>{const data={};card.querySelectorAll('[data-key]').forEach(x=>data[x.dataset.key]=x.value);return {...data,id:post.id||'post-'+Date.now().toString(36)+'-'+(++seq),images:items.map(x=>x.path)};};
}
BLOG_POSTS.forEach(addPost);document.getElementById('add').onclick=()=>addPost();
document.getElementById('save').onclick=()=>{const posts=[...root.children].map(x=>x.getData());saveFile(new Blob([jsData('BLOG_POSTS',posts)],{type:'text/javascript;charset=utf-8'}),'posts.js');status.textContent='blog/posts.js を置き換え、追加写真は blog/images/ に保存してください。';};
