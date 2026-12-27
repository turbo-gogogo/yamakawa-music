const no=new URLSearchParams(location.search).get('no');
const album=ALBUMS.find(x=>String(x.no)===no),root=document.getElementById('album');
if(!album)root.textContent='アルバムが見つかりません。';
else {root.append(el('h1','No.'+album.no+'　'+album.title));const wrap=el('div');wrap.className='tablewrap';const table=el('table');const tr=el('tr');['曲番号','曲名','音楽ファイル','動画'].forEach(x=>tr.append(el('th',x)));table.append(tr);
  const tracks=[...(album.tracks||[])].sort((a,b)=>(Number(a.no)||0)-(Number(b.no)||0));
  const players=[];
  let audioContext=null;
  const mediaSources=new WeakMap();
  const activateMediaAudio=async(player)=>{
    try{
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)return;
      if(!audioContext)audioContext=new AudioContextClass({latencyHint:'playback'});
      if(audioContext.state==='suspended')await audioContext.resume();
      if(!mediaSources.has(player)){
        const source=audioContext.createMediaElementSource(player);
        source.connect(audioContext.destination);
        mediaSources.set(player,source);
      }
      player.volume=1;
    }catch(_){}
  };
  for(const [index,track] of tracks.entries()){
    const row=el('tr');
    row.append(el('td',String(track.no||index+1)));
    row.append(el('td',track.title));
    const audio=el('td');
    if(track.audio&&/^audio\/[a-zA-Z0-9_.-]+\.(mp3|wav|ogg|m4a)$/i.test(track.audio)){
      const player=el('audio');
      player.controls=true;
      player.controlsList='nodownload';
      player.disablePictureInPicture=true;
      player.preload='metadata';
      player.draggable=false;
      player.playsInline=true;
      player.autoplay=false;
      player.setAttribute('playsinline','');
      player.setAttribute('x-webkit-airplay','allow');
      player.disableRemotePlayback=false;
      player.src=new URL(track.audio,location.href).href;
      const routeToDevice=async()=>{
        if(typeof player.setSinkId!=='function')return;
        try{
          await player.setSinkId('default');
        }catch(_){}
      };
      routeToDevice();
      player.addEventListener('pointerdown',()=>activateMediaAudio(player));
      player.oncontextmenu=event=>event.preventDefault();
      player.ondragstart=event=>event.preventDefault();
      player.onplay=async()=>{
        await routeToDevice();
        await activateMediaAudio(player);
        players.forEach(other=>{
          if(other!==player&&!other.paused)other.pause();
        });
        if('mediaSession' in navigator){
          if(typeof MediaMetadata==='function'){
            navigator.mediaSession.metadata=new MediaMetadata({
              title:track.title,
              artist:'Takashi YAMAKAWA',
              album:album.title
            });
          }
          navigator.mediaSession.playbackState='playing';
        }
      };
      player.onpause=()=>{
        if('mediaSession' in navigator&&navigator.mediaSession.metadata?.title===track.title){
          navigator.mediaSession.playbackState='paused';
        }
      };
      player.onended=()=>{
        if('mediaSession' in navigator&&navigator.mediaSession.metadata?.title===track.title){
          navigator.mediaSession.playbackState='none';
        }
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
  if('mediaSession' in navigator){
    const setMediaAction=(action,handler)=>{
      try{navigator.mediaSession.setActionHandler(action,handler);}catch(_){}
    };
    setMediaAction('play',()=>{
      const player=players.find(item=>!item.paused)||players[0];
      if(player)player.play().catch(()=>{});
    });
    setMediaAction('pause',()=>{
      players.forEach(player=>{
        if(!player.paused)player.pause();
      });
    });
  }
  wrap.append(table);root.append(wrap);
}
