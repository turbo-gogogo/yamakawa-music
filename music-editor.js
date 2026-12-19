const root=document.getElementById('rows'),status=document.getElementById('status');let seq=0;
function addAlbum(album={}){
  const card=el('article');card.className='editrow';const grid=el('div');grid.className='editgrid';
  const no=el('input'),title=el('input');no.value=album.no||'';no.placeholder='アルバムNo';title.value=album.title||'';title.placeholder='アルバム名';
  const nl=el('label','アルバムNo'),tl=el('label','アルバム名');nl.append(no);tl.append(title);grid.append(nl,tl);card.append(grid);
  const tracks=el('div');function addTrack(track={}){
    const row=el('div');row.className='editrow';const fields=el('div');fields.className='editgrid';
    const name=el('input'),video=el('input');name.value=track.title||'';video.value=track.video||'';
    for(const [labelText,input] of [['曲名',name],['動画URL',video]]){const l=el('label',labelText);l.append(input);fields.append(l);}row.append(fields);
    let audio=track.audio||'',file=null;const note=el('p',audio||'音源なし');row.append(note);
    const picker=el('input');picker.type='file';picker.accept='.mp3,.wav,.ogg,.m4a';picker.onchange=()=>{const f=picker.files[0];if(!f)return;const ext=f.name.split('.').pop().toLowerCase();if(!['mp3','wav','ogg','m4a'].includes(ext))return;file=f;audio='audio/track-'+Date.now().toString(36)+'-'+(++seq)+'.'+ext;note.textContent=audio;};row.append(picker);
    const save=el('button','音源を保存');save.onclick=()=>{if(file)saveFile(file,audio.split('/').pop());};row.append(save);
    const clear=el('button','音源を削除');clear.onclick=()=>{audio='';file=null;note.textContent='音源なし';};row.append(clear);
    const del=el('button','曲を削除');del.onclick=()=>row.remove();row.append(del);tracks.append(row);
    row.getData=()=>({title:name.value,video:video.value,audio});
  }
  (album.tracks||[]).forEach(addTrack);card.append(tracks);const add=el('button','＋ 曲追加');add.onclick=()=>addTrack();card.append(add);const del=el('button','アルバム削除');del.onclick=()=>card.remove();card.append(del);root.append(card);
  card.getData=()=>({no:Number(no.value),title:title.value,tracks:[...tracks.children].map(x=>x.getData())});
}
ALBUMS.forEach(addAlbum);document.getElementById('add').onclick=()=>addAlbum();
document.getElementById('save').onclick=()=>{const albums=[...root.children].map(x=>x.getData());const seen=new Set();for(const a of albums){if(!Number.isSafeInteger(a.no)||a.no<1||!a.title||seen.has(a.no)){status.textContent='アルバムNoは重複しない正の整数、アルバム名は必須です。';return;}seen.add(a.no);}saveFile(new Blob([jsData('ALBUMS',albums)],{type:'text/javascript;charset=utf-8'}),'albums.js');status.textContent='music/albums.js を置き換え、音源は music/audio/ に保存してください。';};
