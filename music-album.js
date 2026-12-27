const no=document.body.dataset.albumNo || new URLSearchParams(location.search).get('no');
const album=ALBUMS.find(x=>String(x.no)===no),root=document.getElementById('album');
if(!album)root.textContent='アルバムが見つかりません。';
else {
  const title='No.'+album.no+'　'+album.title;
  document.title=title+' | Takashi YAMAKAWA';
  const canonical=document.body.dataset.albumNo
    ? new URL(location.pathname,location.origin).href
    : 'https://turbo-gogogo.github.io/yamakawa-music/music/album.html?no='+encodeURIComponent(album.no);
  const setProperty=(property,content)=>{
    let tag=document.querySelector('meta[property="'+property+'"]');
    if(!tag){tag=document.createElement('meta');tag.setAttribute('property',property);document.head.append(tag);}
    tag.content=content;
  };
  const setName=(name,content)=>{
    let tag=document.querySelector('meta[name="'+name+'"]');
    if(!tag){tag=document.createElement('meta');tag.setAttribute('name',name);document.head.append(tag);}
    tag.content=content;
  };
  setName('description',title+'の曲一覧です。');
  setProperty('og:title',title);
  setProperty('og:description',title+'の曲一覧です。');
  setProperty('og:url',canonical);
  setProperty('og:type','music.album');
  setName('twitter:title',title);
  setName('twitter:description',title+'の曲一覧です。');
  let canonicalTag=document.querySelector('link[rel="canonical"]');
  if(!canonicalTag){canonicalTag=document.createElement('link');canonicalTag.rel='canonical';document.head.append(canonicalTag);}
  canonicalTag.href=canonical;
  root.append(el('h1',title));const wrap=el('div');wrap.className='tablewrap';const table=el('table');const tr=el('tr');['曲番号','曲名','音楽ファイル','動画'].forEach(x=>tr.append(el('th',x)));table.append(tr);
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
