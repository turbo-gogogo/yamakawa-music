const root=document.getElementById('albumList');
for(const album of [...ALBUMS].sort((a,b)=>Number(a.no)-Number(b.no))){const row=el('div');row.className='card';const a=el('a','No.'+album.no+'　'+album.title);a.href='music/album-'+encodeURIComponent(album.no)+'.html';row.append(a);root.append(row);}
