// 예비 저장과 오류 복구. 기기 저장(localStorage)이 늘 먼저이고, 여기서 한 벌 더 적는다: 앱은 앱 전용 파일(Filesystem 부품), 웹은 IndexedDB.
// 아이폰은 용량이 모자라면 앱 속 localStorage를 지울 수 있고, 갑자기 꺼지면 마지막 몇 초가 빠질 수 있어서다.
// 저장 칸 n: sNa·sNb 번갈아(쓰다 끊겨도 한쪽은 멀쩡) + sNo·sNp 10분마다 번갈아(조금 옛날 것). small a·b: 다이아·구매·출석 등 작은 기록 전부와 칸 목록 idx
const vTick=()=>VT.t=Math.max(Date.now(),VT.t+1);   // 같은 순간에 두 번 적어도 나중 것이 더 크게
const VT={t:0,ok:0,idx:{},f:0,dirty:new Set(),tm:0,run:Promise.resolve()},V_OLD=600000;
const vStore=(()=>{const F=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Filesystem;
  if(St.native){if(!F)return null;const o=k=>({path:'pb_'+k+'.json',directory:'DATA'});
    return {get:async k=>{try{return (await F.readFile({...o(k),encoding:'utf8'})).data}catch(e){return null}},set:(k,v)=>F.writeFile({...o(k),data:v,encoding:'utf8'}),del:async k=>{try{await F.deleteFile(o(k))}catch(e){}}}}
  let db;const open=()=>db||(db=new Promise((y,n)=>{const r=indexedDB.open(SAVE+'_bak',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}));
  const tx=async(m,f)=>{const d=await open();return new Promise((y,n)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>y(q.result);t.onerror=t.onabort=()=>n(t.error)})};
  return {get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
const vRead=async k=>{try{const o=JSON.parse(await vStore.get(k)||'null');return o&&typeof o==='object'?o:null}catch(e){return null}};
const vBig=k=>k.includes('_live')||[1,2,3].some(n=>k===slotKey(n))||k===V_DEL;
function vSmall(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(SAVE)&&!vBig(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
async function vWrite(){if(!VT.ok)return false;
  const D=[...VT.dirty];VT.dirty.clear();
  try{for(const n of D){const raw=slotRaw(n),old=VT.idx[n];
      if(!raw){delete VT.idx[n];await vPutSmall();for(const x of 'abop')await vStore.del('s'+n+x);vDelMark(n,0);continue}
      const at=(slotInfo(n)||{}).at||Date.now(),i={at,f:old&&old.f==='a'?'b':'a',q:SMEM[n]?1:0,o:old&&old.o||0,of:old&&old.of||'p'},s=JSON.stringify({at,t:vTick(),raw,meta:slotMetaRaw(n)});
      await vStore.set('s'+n+i.f,s);
      if(Date.now()-i.o>V_OLD){i.of=i.of==='o'?'p':'o';i.o=Date.now();await vStore.set('s'+n+i.of,s)}
      if(slotRaw(n)||VT.dirty.has(n))VT.idx[n]=i}
    await vPutSmall();return true}
  catch(e){D.forEach(n=>VT.dirty.add(n));if(D.some(n=>SMEM[n]))saveFail();   // 기기 저장에도 예비에도 못 적었으면 알린다
    if(!VT.dirty.size)VT.dirty.add(0);return false}}
async function vPutSmall(){await vStore.set('small'+(VT.f?'b':'a'),JSON.stringify({t:vTick(),ls:vSmall(),idx:VT.idx}));VT.f^=1}
// 지금 바로 적기(결제·앱이 뒤로 갈 때). 앞의 쓰기가 끝난 다음 차례로 돈다
function vNow(){clearTimeout(VT.tm);VT.tm=0;return VT.run=VT.run.then(()=>VT.boot).then(vWrite)}
function vQueue(n,now){if(n)VT.dirty.add(n);if(now){clearTimeout(VT.tm);VT.tm=setTimeout(vNow,50)}else if(!VT.tm)VT.tm=setTimeout(vNow,1500)}   // 저장이 잦아 1.5초에 한 번으로 묶는다. 다이아가 바뀌면(now) 거의 바로
addEventListener('pagehide',vNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)vNow()});
// 켤 때: 기기 저장에 없거나 더 옛날이면 예비에서 되돌린다. 웹에서 사용자가 저장소를 비운 것은 되살리지 않는다(앱은 지울 방법이 없으므로 늘 사고로 본다)
VT.boot=(async()=>{if(!vStore){VT.done=1;return}let ch=0;
  try{const A=await vRead('smalla'),B=await vRead('smallb'),S=!A||B&&B.t>A.t?B:A;VT.f=S===A&&A?1:0;
    if(S){VT.idx=S.idx||{};VT.t=S.t;
      const has=k=>localStorage.getItem(k)!==null;
      if(St.native){const g=(()=>{try{return JSON.parse(S.ls[GEM_K]).at||0}catch(e){return 0}})(),all=g>gemPool().at;   // 다이아가 더 새것이면 받은 표시(출석·업적·거래 번호)도 같이 되돌려야 두 번 받지 않는다
        for(const k in S.ls)if((all||!has(k))&&!/_m$/.test(k)&&localStorage.getItem(k)!==S.ls[k]){localStorage.setItem(k,S.ls[k]);ch=1}}
      for(const n in VT.idx){const x=VT.idx[n],raw=slotRaw(+n),m=slotInfo(+n);
        if(vDelMark(+n)&&!raw){VT.dirty.add(+n);continue}
        if(m&&m.at>=x.at&&raw||!raw&&!St.native&&!x.q)continue;
        if(raw&&!m&&vGood(raw))continue;
        const r=(await vList(+n)).find(r=>vGood(r.raw));if(r&&!(m&&raw&&vGood(raw)&&m.at>=r.at)){slotPut(+n,r.raw,r.meta,1);ch=1}}}
    VT.ok=1;for(let n=1;n<=SLOTS;n++)if(slotRaw(n)&&!(VT.idx[n]&&VT.idx[n].at>=((slotInfo(n)||{}).at||0)))VT.dirty.add(n);
    vQueue()}catch(e){console.log('예비 저장을 쓸 수 없음',e&&e.message)}
  VT.done=1;if(ch&&typeof render==='function'&&!(G&&V.v!=='title'))render()})();
const vGood=raw=>{try{const d=JSON.parse(raw);return !!(d&&d.P&&d.teams&&d.teams.length)}catch(e){return false}};
async function vList(n,old){if(!vStore)return [];const L=[];for(const x of old?'op':'abop'){const r=await vRead('s'+n+x);if(r&&r.raw)L.push(r)}return L.sort((a,b)=>(a.at-b.at||a.t-b.t)*(old?1:-1))}
// 칸 n을 예비에서 불러온다. old면 가장 옛날 것(방금 것도 문제일 때)
async function vRescue(n,old){for(const r of await vList(n,old)){if(!vGood(r.raw))continue;const b=slotRaw(n),bm=slotMetaRaw(n);slotPut(n,r.raw,r.meta,1);if(load(n))return true;if(b)slotPut(n,b,bm||'',1)}return false}
// ---- 오류가 나도 멈추지 않게: 직전 저장으로 돌아간다. 1분 안에 되풀이되면 고를 수 있는 창
let erT=[];
function safeErr(){const now=Date.now();erT=erT.filter(t=>now-t<60000);erT.push(now);
  if(document.getElementById('sos'))return;
  if(erT.length>3){sosBox();return}
  if(['title','slots','ach','hall','cloud','new1','story','new2','new3'].includes(V.v)){if(erT.length>1){V.v='title';V.cf=null;try{render()}catch(e){sosBox()}}return}
  try{sosHome()}catch(e){sosBox()}}
function sosHome(){try{stopPlay();stopLive()}catch(e){}PL=null;LG=null;
  if(!slotRaw(SLOT)||!load(SLOT)){V.v='title';render();return}
  vReset();toast('⚠️ 문제가 생겨 방금 저장한 곳으로 돌아왔어요');render()}
function sosBox(){if(document.getElementById('sos'))return;const e=document.createElement('div');e.id='sos';e.className='modal';
  e.innerHTML='<div class="mbox"><b>문제가 계속 생기고 있어요</b><p style="margin:8px 0 12px">저장은 그대로 남아 있어요.</p><button class="btn g" style="width:100%">다시 시작</button><button class="btn w" style="width:100%;margin-top:8px">조금 전 저장으로 돌아가기</button></div>';
  const [a,b]=e.querySelectorAll('button');a.onclick=()=>location.reload();
  b.onclick=async()=>{b.disabled=true;erT=[];try{stopPlay();stopLive()}catch(x){}PL=null;LG=null;const ok=await vRescue(SLOT,1);e.remove();try{if(ok){liveClear();vReset();save()}else V.v='title';render()}catch(x){sosBox()}};
  document.body.appendChild(e)}
addEventListener('error',e=>{if(e.error)safeErr()});
