const no=new URLSearchParams(location.search).get('no');
const album=ALBUMS.find(x=>String(x.no)===no),root=document.getElementById('album');
if(!album)root.textContent='アルバムが見つかりません。';
else {root.append(el('h1','No.'+album.no+'　'+album.title));const wrap=el('div');wrap.className='tablewrap';const table=el('table');const tr=el('tr');['曲番号','曲名','音楽ファイル','動画'].forEach(x=>tr.append(el('th',x)));table.append(tr);
  const tracks=[...(album.tracks||[])].sort((a,b)=>(Number(a.no)||0)-(Number(b.no)||0));
  const players=[];
  for(const [index,track] of tracks.entries()){
    const row=el('tr');
    row.append(el('td',String(track.no||index+1)));
    row.append(el('td',track.title));
    const audio=el('td');
    if(track.audio&&/^audio\/[a-zA-Z0-9_.-]+\.(mp3|wav|ogg|m4a)$/i.test(track.audio)){
      const player=el('audio');
      player.controls=true;
      player.preload='none';
      player.autoplay=false;
      player.src=new URL(track.audio,location.href).href;
      player.onplay=()=>{
        players.forEach(other=>{
          if(other!==player&&!other.paused)other.pause();
        });
      };
      players.push(player);
      audio.append(player);
    }else audio.textContent='—';
    row.append(audio);
    const video=el('td');
    if(track.video){
      try{
        const u=new URL(track.video);
        if(['https:','http:'].includes(u.protocol)){
          const a=el('a','動画を見る');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';video.append(a);
        }
      }catch(_){}
    }
    row.append(video);
    table.append(row);
  }
  wrap.append(table);root.append(wrap);
}
