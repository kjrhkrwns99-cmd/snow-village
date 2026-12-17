/* Snow Village outdoor theater. Only the chosen title starts a media request. */
const YT='https://www.youtube.com/watch?v=';
export const SCREENINGS=Object.freeze([
  {key:'jinyoung', title:'생각을 멈추다 보면 · 박진영', label:'박진영 영상', platform:'YouTube', id:'7WmQYYHkCqg', uploader:'Dive_Nyoung'},
  {key:'aimyon', title:'아이묭 2024 로킨재팬', label:'아이묭 공연', platform:'YouTube', id:'gtLUxofBq5c', uploader:'전략적메론빵동맹', channel:'https://www.youtube.com/@thainxyz'},
  {key:'zeri', title:'제리타임', label:'제리타임', platform:'DOR', url:'https://dor.gg/post/juniiiiii/922505', file:'https://media.dor.gg/videos/135114_feed_1796644998.mp4', uploader:'juniiiiii'},
  {key:'karina', title:'카리나 직캠', label:'카리나 직캠', platform:'YouTube', id:'0qGNqMTzayc', uploader:'걸그룹갤러리'}
].map(Object.freeze));
export const screeningSource=item=>item.id?YT+item.id:item.url;
const platformName=item=>item.platform==='YouTube'?'YouTube 원본':'DOR 원본';
const arrows='<span aria-hidden="true">↗</span>';
const playIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5.4v13.2l10-6.6z" fill="currentColor"/></svg>';
export function createCinema(dialog){
  if(!dialog)throw Error('Missing cinema dialog');
  const link=(point,text,cls,aria='')=>'<a class="'+cls+'" href="'+point+'" target="_blank" rel="noopener noreferrer"'+(aria?' aria-label="'+aria+'"':'')+'>'+text+' '+arrows+'</a>';
  dialog.innerHTML=
   '<header class="svCinemaHead"><div><small>스노우빌리지 · 상영 목록</small><h2 id="svCinemaTitle">눈꽃 야외극장</h2></div><button id="svCinemaClose" type="button" aria-label="상영 메뉴 닫기" autofocus>닫기</button></header>'+
   '<section id="svCinemaList"><p class="svCinemaIntro">보고 싶은 영상을 골라 주세요.</p><div class="svCinemaShows" aria-label="상영작 4편">'+
   SCREENINGS.map(item=>'<article class="svCinemaCard"><button class="svCinemaPlay" type="button" data-cinema="'+item.key+'"><span class="svCinemaPlayIcon">'+playIcon+'</span><span><small>'+item.platform+'</small><strong>'+item.title+'</strong></span></button><div class="svCinemaMeta">'+
       (item.channel?link(item.channel,'올린 채널 · '+item.uploader,'svCinemaChannel','영상 올린 채널 '+item.uploader+' YouTube에서 보기'):'<span>올린 채널 · '+item.uploader+'</span>')+
       link(screeningSource(item),platformName(item),'svCinemaListSource',item.title+' '+platformName(item)+' 새 탭에서 보기')+'</div></article>').join('')+
   '</div></section>'+
   '<section id="svCinemaWatch" hidden><div class="svCinemaNow"><span>지금 상영</span><strong id="svCinemaNowTitle"></strong></div><div id="svCinemaStage" class="svCinemaStage"></div><p id="svCinemaMessage" role="status"></p></section>'+
   '<footer class="svCinemaBottom"><button id="svCinemaBack" type="button" hidden>← 상영 목록</button><button id="svCinemaWinter" type="button">❄️ 마을 스크린 보기</button><a id="svCinemaSource" target="_blank" rel="noopener noreferrer" hidden></a></footer>';
  const $=sel=>dialog.querySelector(sel), stage=$('#svCinemaStage'),status=$('#svCinemaMessage'),list=$('#svCinemaList'),watch=$('#svCinemaWatch'),source=$('#svCinemaSource'),back=$('#svCinemaBack');
  const winter=$('#svCinemaWinter');let frame=null,selection=null,toggleMusic=()=>{};
  let opener=null;
  function stop(){
    const old=frame;frame=null;
    if(old){
      if(old.tagName==='VIDEO'){old.pause();old.removeAttribute('src');old.load();}
      old.remove();
    }
    watch.hidden=source.hidden=back.hidden=true;
    list.hidden=false;status.textContent='';
    toggleMusic(false);
  }
  function open(from=document.activeElement){
    if(dialog.open)return;
    opener=from;
    dialog.showModal();
  }
  function close(){stop();if(dialog.open)dialog.close();}
  function setAudio(fn){toggleMusic=fn;}
  function play(item,button){
    if(!dialog.open||frame)return;
    const f=document.createElement(item.id?'iframe':'video');selection=button;
    $('#svCinemaNowTitle').textContent=item.title;
    source.href=screeningSource(item);source.textContent=platformName(item)+'에서 보기 ↗';
    source.setAttribute('aria-label',item.title+' '+platformName(item)+' 새 탭에서 보기');
    status.textContent='플레이어가 재생되지 않으면 원본 링크에서 볼 수 있어요.';
    list.hidden=true;watch.hidden=source.hidden=back.hidden=false;
    toggleMusic(true);frame=f;
    if(item.id){
      f.title=item.title+' · YouTube';
      f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen=true;
      f.referrerPolicy='strict-origin-when-cross-origin';
      stage.append(f);
      // Created only inside the title button’s explicit Play click handler.
      f.src='https://www.youtube-nocookie.com/embed/'+item.id+'?autoplay=1&playsinline=1&rel=0';
    }else{
      f.controls=true;f.playsInline=true;f.preload='none';
      f.setAttribute('aria-label',item.title+' · '+item.uploader+' (DOR)');
      f.setAttribute('controlslist','nodownload');
      f.addEventListener('error',()=>{
        if(frame!==f)return;
        status.textContent='영상을 불러오지 못했어요. 아래 DOR 원본에서 볼 수 있어요.';
      },{once:true});
      stage.append(f);f.src=item.file;f.play().catch(()=>{});
    }
    back.focus();
  }
  for(const b of list.querySelectorAll('button[data-cinema]')){
    const item=SCREENINGS.find(x=>x.key===b.dataset.cinema);
    b.addEventListener('click',()=>play(item,b));
  }
  back.addEventListener('click',()=>{const prev=selection;stop();prev?.focus();});
  $('#svCinemaClose').addEventListener('click',close);
  winter.addEventListener('click',close);
  dialog.addEventListener('cancel',stop);
  dialog.addEventListener('close',()=>{
    stop();if(opener?.isConnected)opener.focus();opener=null;selection=null;
  });
  return {open,close,setAudio};
}
