const root=document.getElementById('rows'),status=document.getElementById('status');let seq=0;
let currentIndex=0;
let currentCard=null;
const albums=[];
const albumNumber=document.getElementById('album-number');

function showAlbum(index){
  if(!albums.length){
    root.replaceChildren();
    albumNumber.value='1';
    albumNumber.disabled=true;
    document.querySelectorAll('.music-editor-pager button').forEach(button=>button.disabled=true);
    document.getElementById('go').disabled=false;
    return;
  }

  albums.sort((a,b)=>(Number(a.no())||0)-(Number(b.no())||0));
  currentIndex=Math.max(0,Math.min(index,albums.length-1));
  albumNumber.disabled=false;
  albumNumber.value=String(albums[currentIndex].no()||currentIndex+1);
  document.querySelectorAll('.music-editor-pager button').forEach(button=>button.disabled=false);
  currentCard=albums[currentIndex].card;
  root.replaceChildren(currentCard);
  document.getElementById('previous').disabled=currentIndex===0;
  document.getElementById('first').disabled=currentIndex===0;
  document.getElementById('next').disabled=currentIndex===albums.length-1;
  document.getElementById('last').disabled=currentIndex===albums.length-1;
}

function showRelative(offset){
  albums.sort((a,b)=>(Number(a.no())||0)-(Number(b.no())||0));
  const index=albums.findIndex(album=>album.card===currentCard);
  if(index<0)return;
  showAlbum(index+offset);
}

function addAlbum(album={}){
  const card=el('article');card.className='editrow music-album-edit';
  const grid=el('div');grid.className='editgrid music-album-fields';
  const no=el('input'),title=el('input');no.type='number';no.min='1';no.step='1';no.value=album.no||'';no.placeholder='アルバムNo';title.value=album.title||'';title.placeholder='アルバム名';
  no.addEventListener('input',()=>{
    if(card===currentCard){
      albumNumber.value=no.value;
    }
  });
  const nl=el('label','アルバムNo');nl.className='music-album-no-field';
  const tl=el('label','アルバム名');tl.className='music-album-title-field';
  nl.append(no);tl.append(title);grid.append(nl,tl);card.append(grid);
  const tracks=el('div');tracks.className='music-track-list';function addTrack(track={}){
    const row=el('div');row.className='music-track-edit';const fields=el('div');fields.className='editgrid music-track-fields';
    const trackNo=el('input'),name=el('input'),video=el('input');
    trackNo.type='number';trackNo.min='1';trackNo.step='1';
    const maxTrackNo=[...tracks.children].reduce((max,row)=>Math.max(max,row.getData?.().no||0),0);
    trackNo.value=track.no||maxTrackNo+1;
    name.value=track.title||'';video.value=track.video||'';
    for(const [labelText,input,className] of [['曲番号',trackNo,'music-track-no-field'],['曲名',name,'music-track-name-field'],['動画URL',video,'music-track-video-field']]){
      const l=el('label',labelText);l.className=className;l.append(input);fields.append(l);
    }row.append(fields);
    let audio=track.audio||'',file=null;
    const audioPanel=el('div');audioPanel.className='music-track-audio';
    const note=el('p',audio||'音源なし');note.className='music-track-audio-name';audioPanel.append(note);
    const picker=el('input');picker.type='file';picker.accept='.mp3,.wav,.ogg,.m4a';picker.onchange=()=>{const f=picker.files[0];if(!f)return;const ext=f.name.split('.').pop().toLowerCase();if(!['mp3','wav','ogg','m4a'].includes(ext))return;file=f;audio='audio/track-'+Date.now().toString(36)+'-'+(++seq)+'.'+ext;note.textContent=audio;};
    const actions=el('div');actions.className='music-track-actions';
    const save=el('button','音源を保存');save.type='button';save.onclick=()=>{if(file)saveFile(file,audio.split('/').pop());};actions.append(save);
    const clear=el('button','音源を削除');clear.type='button';clear.onclick=()=>{audio='';file=null;picker.value='';note.textContent='音源なし';};actions.append(clear);
    const del=el('button','曲を削除');del.type='button';del.onclick=()=>row.remove();actions.append(del);
    audioPanel.append(picker,actions);row.append(audioPanel);tracks.append(row);
    row.getData=()=>({no:Number(trackNo.value),title:name.value,video:video.value,audio});
  }
  [...(album.tracks||[])].sort((a,b)=>(Number(a.no)||0)-(Number(b.no)||0)).forEach(addTrack);card.append(tracks);
  const add=el('button','＋ 曲追加');add.type='button';add.onclick=()=>addTrack();
  const del=el('button','アルバム削除');del.type='button';del.onclick=()=>{
    if(!confirm('このアルバムを削除しますか？'))return;
    albums.sort((a,b)=>(Number(a.no())||0)-(Number(b.no())||0));
    const index=albums.findIndex(x=>x.card===card);
    if(index<0)return;
    albums.splice(index,1);
    showAlbum(Math.min(index,albums.length-1));
    status.textContent='アルバムを削除しました。「アルバムデータを保存」で保存ファイルを更新してください。';
  };
  card.append(add,del);root.append(card);
  card.getData=()=>{
    const trackData=[...tracks.children].map(x=>x.getData()).sort((a,b)=>a.no-b.no);
    return {no:Number(no.value),title:title.value,tracks:trackData};
  };
  albums.push({card,no:()=>Number(no.value),getData:card.getData});
}
[...ALBUMS].sort((a,b)=>Number(a.no)-Number(b.no)).forEach(addAlbum);
showAlbum(0);

document.getElementById('first').onclick=()=>showAlbum(0);
document.getElementById('previous').onclick=()=>showRelative(-1);
document.getElementById('next').onclick=()=>showRelative(1);
document.getElementById('last').onclick=()=>showAlbum(albums.length-1);
document.getElementById('go').onclick=()=>{
  const number=Number(albumNumber.value);
  if(!Number.isSafeInteger(number)||number<1){
    status.textContent='移動先のアルバム番号を入力してください。';
    return;
  }
  const index=albums.findIndex(album=>Number(album.no())===number);
  if(index<0){
    status.textContent=`アルバムNo ${number} は存在しません。`;
    return;
  }
  showAlbum(index);
};
albumNumber.addEventListener('keydown',event=>{
  if(event.key==='Enter')document.getElementById('go').click();
});

document.getElementById('add').onclick=()=>{
  const maxNo=albums.reduce((max,album)=>Math.max(max,Number(album.no())||0),0);
  addAlbum({no:maxNo+1,title:'',tracks:[]});
  showAlbum(albums.length-1);
  status.textContent='新しいアルバムを追加しました。';
};
document.getElementById('save').onclick=()=>{
  const data=albums.map(album=>album.getData());
  const seen=new Set();
  for(const album of data){
    if(!Number.isSafeInteger(album.no)||album.no<1||!album.title||seen.has(album.no)){status.textContent='アルバムNoは重複しない正の整数、アルバム名は必須です。';return;}
    seen.add(album.no);
    const trackNumbers=new Set();
    for(const track of album.tracks){
      if(!Number.isSafeInteger(track.no)||track.no<1||trackNumbers.has(track.no)){status.textContent='曲番号は重複しない正の整数で入力してください。';return;}
      trackNumbers.add(track.no);
    }
  }
  data.sort((a,b)=>a.no-b.no);
  saveFile(new Blob([jsData('ALBUMS',data)],{type:'text/javascript;charset=utf-8'}),'albums.js');
  status.textContent='music/albums.js を置き換え、音源は music/audio/ に保存してください。';
};
