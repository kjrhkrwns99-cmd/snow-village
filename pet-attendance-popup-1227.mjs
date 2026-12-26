const strings={
 ko:{title:'🐾 펫 출석 보상',rule:'3일 연속 출석하면 랜덤 펫 1마리 지급!',hint:'미보유 펫 중 1마리 · 하루 빠지면 연속 기록 초기화',confirm:'확인',got:'3일 연속 출석 달성!',adopt:'새 친구 입양 완료'},
 en:{title:'🐾 Daily pet reward',rule:'Visit 3 days in a row to adopt a random pet!',hint:'One unowned pet · Missing a day resets the streak',confirm:'Got it',got:'Three-day streak complete!',adopt:'New companion adopted'},
 ja:{title:'🐾 ペットログイン報酬',rule:'3日連続ログインでペット1匹ゲット！',hint:'未入手のペットから1匹・1日逃すと連続記録がリセット',confirm:'確認',got:'3日連続ログイン達成！',adopt:'新しい仲間をお迎え'}
};
export function shouldShowAttendance(a,day,ack,isDev=false,total=4){
 return !isDev&&a.last===day&&ack!==day&&(a.owned.length<total||!!a.awarded);
}
export function mountPetAttendancePopup({document:doc=document,onConfirm=()=>{},pictureBase='./pet-models/'}={}){
 const e=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
 const css=e('style');css.textContent=`
#svPetAttendancePopup{position:fixed;top:max(79px,calc(env(safe-area-inset-top) + 75px));left:50%;transform:translateX(-50%);z-index:24;box-sizing:border-box;width:min(310px,calc(100vw - 24px));max-height:calc(100dvh - 110px);overflow:auto;padding:13px 14px 12px;border:1.5px solid #e0b961;border-radius:18px;background:linear-gradient(160deg,#fffdf5,#eff5ff);color:#263f5b;box-shadow:0 8px 28px #0b183b77;font:600 14px/1.4 system-ui,sans-serif;text-align:center}
#svPetAttendancePopup[hidden]{display:none!important}#svPetAttendancePopup .svpa-head{font-size:17px;font-weight:850;color:#233c59;margin:0 0 5px}#svPetAttendancePopup .svpa-rule{font-size:14px;font-weight:800;color:#233c59;margin:0 0 8px}#svPetAttendancePopup .svpa-days{display:flex;gap:6px;justify-content:center;margin:0 0 5px}
#svPetAttendancePopup .svpa-day{flex:1;min-width:0;display:grid;place-content:center;min-height:35px;border-radius:10px;border:1px solid #91a9c1;color:#355270;background:#dfe9f3;font-weight:800;font-size:13px}
#svPetAttendancePopup .svpa-day.complete{border-color:#c49b46;background:#f6d78d;color:#462c08}#svPetAttendancePopup .svpa-progress{font-weight:850;color:#785117;font-size:16px;margin:0 0 5px}
#svPetAttendancePopup .svpa-hint{font-size:12px;font-weight:650;color:#3c536d;margin:0 0 9px;line-height:1.35}
#svPetAttendancePopup .svpa-award{display:flex;justify-content:center;align-items:center;gap:8px;margin:0 0 7px;font-weight:850;color:#285e56}#svPetAttendancePopup .svpa-award[hidden]{display:none}#svPetAttendancePopup .svpa-award img{width:44px;height:44px;object-fit:contain}
#svPetAttendancePopup button.svpa-confirm{display:block;width:100%;min-height:42px;border:1px solid #22575c;border-radius:11px;background:#215e64;color:#fff;font:800 15px system-ui;cursor:pointer;margin:0;padding:6px 8px;box-shadow:none}
#svPetAttendancePopup button:focus-visible{outline:3px solid #be852d;outline-offset:2px}
@media(max-height:460px){#svPetAttendancePopup{top:54px;max-height:calc(100dvh - 68px);padding:8px 12px}#svPetAttendancePopup .svpa-rule{margin-bottom:4px}#svPetAttendancePopup .svpa-hint{margin-bottom:5px}#svPetAttendancePopup .svpa-day{min-height:28px}}
`;doc.head.append(css);
 const panel=e('aside');panel.id='svPetAttendancePopup';panel.hidden=true;panel.setAttribute('data-user-text','');panel.setAttribute('role','region');panel.setAttribute('aria-labelledby','svpa-title');panel.setAttribute('aria-live','polite');
 const title=e('h2','svpa-head');title.id='svpa-title';
 const rule=e('p','svpa-rule'),days=e('div','svpa-days'),progress=e('p','svpa-progress'),award=e('div','svpa-award'),portrait=e('img'),awardText=e('span'),hint=e('p','svpa-hint'),button=e('button','svpa-confirm');button.type='button';
 portrait.alt='';award.append(portrait,awardText);const tiles=Array.from({length:3},()=>e('span','svpa-day'));days.append(...tiles);panel.append(title,rule,days,progress,award,hint,button);doc.body.append(panel);
 let current=null;
 function render(a,lang='ko',petName=''){
  const t=strings[lang]||strings.ko,step=a.awarded?3:Math.max(0,Math.min(3,a.streak||0));
  title.textContent=t.title;rule.textContent=a.awarded?t.got:t.rule;progress.textContent=step+' / 3';
  tiles.forEach((tile,i)=>{const done=i<step;tile.className='svpa-day'+(done?' complete':'');tile.textContent=(done?'✓ ':'')+(i+1)+(lang==='ko'?'일차':lang==='ja'?'日目':'');tile.setAttribute('aria-label',tile.textContent);});
  hint.textContent=t.hint;button.textContent=t.confirm;award.hidden=!a.awarded;
  if(a.awarded){portrait.src=pictureBase+a.awarded+'.png';awardText.textContent=t.adopt+' · '+petName;}else portrait.removeAttribute('src');
 }
 function show(a,lang,petName){current={a,lang,petName};render(a,lang,petName);panel.hidden=false;}
 function hide(){panel.hidden=true;current=null;}
 function refresh(a,lang,petName){if(current&&!panel.hidden){current={a,lang,petName};render(a,lang,petName);}}
 button.addEventListener('click',()=>{if(current)onConfirm(current.a.last);hide();});
 return {show,hide,refresh,isVisible:()=>!panel.hidden,element:panel};
}
