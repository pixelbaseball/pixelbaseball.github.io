// 구글 로그인 + 클라우드 세이브(v0.99.16). Supabase Auth 토큰으로 표 saves(내 줄만 RLS)에 슬롯별로 올린다.
// 기기 저장(localStorage)이 늘 먼저, 서버는 백업. 다른 기기에서 바뀐 서버 세이브는 몰래 덮어쓰지 않는다(updated_at 비교).
var CL_DELAY=30000;   // 저장 뒤 30초 모아서 올림(테스트에서 줄임)
const CL={busy:0};
const CL_AK=SAVE+'_auth',CL_VK=SAVE+'_clv',CL_CK=SAVE+'_clc',CL_GK=SAVE+'_gdn',CL_DK=SAVE+'_cldel';
const clJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
const clPut=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const clAuth=()=>clJ(CL_AK,null);
const clGdn=()=>!!clJ(CL_GK,null);   // 14세 미만 보호자 동의 받음
const clSignedIn=()=>!!clAuth();
const clUser=()=>(clAuth()||{}).u||null;
function clSetSession(s){const o=clAuth()||{};clPut(CL_AK,{at:s.access_token,rt:s.refresh_token||o.rt,exp:Date.now()+(s.expires_in||3600)*1000,u:s.user?{id:s.user.id,email:s.user.email||''}:o.u})}
function clSignOut(){for(const k of [CL_AK,CL_VK,CL_CK,CL_DK,SAVE+'_lg'])try{localStorage.removeItem(k)}catch(e){}clPend.clear()}
async function clRefresh(a){
  const r=await fetch(HOF_SV.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:HOF_SV.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:a.rt})});
  if(r.status===400||r.status===401){clSignOut();render();throw new Error('auth')}   // 토큰이 죽음 → 로그아웃
  if(!r.ok)throw new Error('off');
  clSetSession(await r.json());return clAuth()}
async function clFetch(path,opt){opt=opt||{};let a=clAuth();if(!a)throw new Error('auth');
  if(a.exp-Date.now()<60000)a=await clRefresh(a);
  const go=a=>fetch(HOF_SV.url+path,Object.assign({},opt,{headers:Object.assign({apikey:HOF_SV.key,Authorization:'Bearer '+a.at,'Content-Type':'application/json'},opt.headers||{})}));
  let r=await go(a);if(r.status===401){a=await clRefresh(a);r=await go(a)}
  return r}
// JSON → deflate → base64 (세이브 약 1/6 길이)
const clS=b=>new Response(new Blob([b]).stream().pipeThrough(b instanceof Uint8Array?new DecompressionStream('deflate'):new CompressionStream('deflate')));
async function clPack(o){const u=new Uint8Array(await clS(typeof o==='string'?o:JSON.stringify(o)).arrayBuffer());let t='';
  for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(t)}
async function clUnpack(t){const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return JSON.parse(await clS(u).text())}
async function clList(){const r=await clFetch('/rest/v1/saves?select=slot,meta,updated_at&order=slot');if(!r.ok)throw new Error('off');return r.json()}
// 서버 세이브를 이 기기 슬롯 n에 내려받음
async function clPull(n){const r=await clFetch('/rest/v1/saves?select=data,meta,updated_at&slot=eq.'+n);if(!r.ok)throw new Error('off');
  const row=(await r.json())[0];if(!row)return 'none';let d;
  try{d=await clUnpack(row.data)}catch(e){return 'bad'}
  if(!d||!d.P||!d.teams)return 'bad';
  const m=slotMeta(d);m.at=(row.meta&&row.meta.at)||Date.parse(row.updated_at)||0;slotPut(n,JSON.stringify(d),JSON.stringify(m));   // 저장 시각은 서버 것 그대로(최근 비교용)
  try{localStorage.removeItem(SAVE+'_live'+n)}catch(e){}   // 하던 경기는 바뀌기 전 세이브의 것이라 이어 할 수 없다
  const v=clJ(CL_VK,{});v[n]=row.updated_at;clPut(CL_VK,v);const c=clJ(CL_CK,{});delete c[n];clPut(CL_CK,c);return 'ok'}
// 올리기: 'ok' | 'conflict'(다른 기기에서 바뀜, 자동 올리기 멈춤) | 'off'(실패, 나중에 다시). force는 서버 것을 덮어씀(사용자가 고른 경우만)
async function clPush(n,force){const raw=slotRaw(n);if(!raw)return 'off';
  const v=clJ(CL_VK,{}),P={Prefer:'return=representation'};let rows=[],body;
  try{body={data:await clPack(raw),meta:slotInfo(n)};
    if(force||v[n]){const r=await clFetch('/rest/v1/saves?slot=eq.'+n+(force?'':'&updated_at=eq.'+encodeURIComponent(v[n])),{method:'PATCH',headers:P,body:JSON.stringify(body)});
      if(!r.ok)return 'off';rows=await r.json()}
    if(!rows.length&&(force||!v[n])){const r=await clFetch('/rest/v1/saves',{method:'POST',headers:P,body:JSON.stringify(Object.assign({slot:n},body))});
      if(r.status!==409){if(!r.ok)return 'off';rows=await r.json()}}
  }catch(e){return 'off'}
  if(!rows.length){const c=clJ(CL_CK,{});c[n]=1;clPut(CL_CK,c);return 'conflict'}
  const v2=clJ(CL_VK,{});v2[n]=rows[0].updated_at;clPut(CL_VK,v2);const c=clJ(CL_CK,{});delete c[n];clPut(CL_CK,c);return 'ok'}   // 다시 읽음: 기다리는 동안 다른 슬롯 pull이 쓴 값 보존
// save() 뒤에 부름: 로그인했고 14세 이상이고 충돌 중이 아니면 30초 뒤 조용히 올림(실패하면 다음 저장 때 다시)
const clPend=new Set();let clTm=0;
function cloudQueue(n){if(!clSignedIn()||(typeof isU14==='function'&&isU14()&&!clGdn())||clJ(CL_CK,{})[n])return;
  clPend.add(n);if(!clTm)clTm=setTimeout(clFlush,CL_DELAY)}   // 첫 저장부터 30초(계속 저장해도 밀리지 않게)
async function clFlush(){clearTimeout(clTm);clTm=0;if(CL.busy){clTm=setTimeout(clFlush,CL_DELAY);return}CL.busy=1;
  try{for(const n of [...clPend]){clPend.delete(n);const r=await clPush(n);if(r==='off')clPend.add(n);   // 먼저 빼 둠: 올리는 도중의 새 저장이 지워지지 않게
    if(r==='conflict')setTimeout(clSync)}}finally{CL.busy=0}}   // 다른 기기에서 바뀜 → 더 최근 것으로 맞춤
addEventListener('pagehide',()=>{if(clPend.size)clFlush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clPend.size)clFlush()});   // 앱이 뒤로 갈 때(pagehide는 안드로이드에서 잘 안 옴)
// 화면에서 고른 불러오기·올리기: 'ok'|'none'(서버에 없음)|'bad'(망가진 세이브)|'off'. 자동 올리기가 끝날 때까지 기다림(가짜 충돌 방지)
async function clPick(n,c){clPend.delete(n);while(CL.busy)await new Promise(r=>setTimeout(r,100));CL.busy=1;
  try{if(c==='push')return await clPush(n,true);
    const bak=slotRaw(n),bm=slotMetaRaw(n);let r;
    try{r=await clPull(n)}catch(e){return 'off'}
    if(r==='ok'&&G&&SLOT===n&&!load(n)){if(bak)slotPut(n,bak,bm||'');load(n);return 'bad'}
    if(r==='ok'&&G&&SLOT===n&&['hub','pre','live','post','play','fired'].includes(V.v)){if(PL){stopPlay();PL=null}stopLive();LG=null;vReset()}   // 하던 경기·보던 선수는 옛 세이브 것이라 홈으로
    return r}finally{CL.busy=0}}
// 로그인 직후·충돌 때 맞추기(흔한 게임 방식, 묻지 않음): 서버에만 있으면 불러오고, 이 기기에만 있으면 올리고,
// 둘 다 있고 버전이 다르면 저장 시각(meta.at)이 더 최근인 쪽을 씀
// 슬롯 삭제는 서버에도. 못 지우면 표시(_cldel)를 남겨 다음 동기화 때 다시 지움
function clDelSlot(n){if(!clSignedIn())return;clPend.delete(n);const t=clJ(CL_DK,{});t[n]=1;clPut(CL_DK,t);clDelFlush()}
async function clDelFlush(){const t=clJ(CL_DK,{});
  for(const n of Object.keys(t)){if(slotRaw(+n)){delete t[n];continue}   // 그새 그 칸에 새 게임을 만들면 새 세이브가 이김
    try{const r=await clFetch('/rest/v1/saves?slot=eq.'+n,{method:'DELETE'});
      if(r.ok){delete t[n];const v=clJ(CL_VK,{}),c=clJ(CL_CK,{});delete v[n];delete c[n];clPut(CL_VK,v);clPut(CL_CK,c)}}catch(e){}}
  clPut(CL_DK,t)}
async function clSync(){if(!clSignedIn())return;let L;await clDelFlush();
  try{L=await clList()}catch(e){toast('클라우드 세이브를 확인하지 못했어요');render();return}
  let got=0;
  for(let n=1;n<=SLOTS;n++){const s=L.find(r=>r.slot===n),loc=slotRaw(n),v=clJ(CL_VK,{})[n];
    const srvNew=s&&loc&&(v!==s.updated_at||clJ(CL_CK,{})[n])&&((s.meta||{}).at||Date.parse(s.updated_at))>((slotInfo(n)||{}).at||0);
    if(s&&(!loc||srvNew)){if(await clPick(n,'pull')==='ok')got++}
    else if(loc&&(!s||v!==s.updated_at||clJ(CL_CK,{})[n]))await clPick(n,'push')}
  if(got)toast(`☁️ 서버 세이브 ${got}개를 불러왔어요`);render()}
// 계정 삭제: 서버에서 내 계정·세이브 지움(RPC delete_me) → 로그아웃
async function clDeleteMe(){const r=await clFetch('/rest/v1/rpc/delete_me',{method:'POST',body:'{}'});if(!r.ok)throw new Error('off');clSignOut()}
// ---- 로그인 ----
var GOOGLE_WEB_ID='';   // 구글 OAuth 웹 클라이언트 ID(공개 값). 비어 있으면 '준비 중'
const clHex=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
let clInit=0;
const CL_SK=SAVE+'_lgs';   // 이 탭에서 로그인을 눌렀다는 표시. 없으면 돌아온 토큰을 안 받는다(남이 만든 링크로 남의 계정에 연결되는 것 막기)
async function clLogin(){
  if(!GOOGLE_WEB_ID){toast('로그인은 준비 중이에요');render();return}
  if(!St.native){try{sessionStorage.setItem(CL_SK,'1')}catch(e){}location.href=HOF_SV.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname);return}
  try{const SL=Capacitor.Plugins.SocialLogin;
    if(!clInit){await SL.initialize({google:{webClientId:GOOGLE_WEB_ID}});clInit=1}
    const raw=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');
    const res=await SL.login({provider:'google',options:{scopes:['email'],nonce:await clHex(raw)}});
    const tk=res&&res.result&&res.result.idToken;if(!tk)throw new Error('no token');
    const r=await fetch(HOF_SV.url+'/auth/v1/token?grant_type=id_token',{method:'POST',headers:{apikey:HOF_SV.key,'Content-Type':'application/json'},body:JSON.stringify({provider:'google',id_token:tk,nonce:raw})});
    if(!r.ok)throw new Error('token '+r.status);
    clSetSession(await r.json());toast('구글 계정이 연결됐어요')}
  catch(e){toast('로그인하지 못했어요')}
  render();await clSync();if(V.v==='cloud')clOpen()}
// 웹: 구글 → Supabase를 거쳐 돌아온 주소의 #access_token=… 를 세션으로
function clCatchRedirect(){const h=new URLSearchParams(location.hash.slice(1));if(!h.get('access_token')&&!h.get('error'))return false;
  history.replaceState(null,'',location.pathname+location.search);
  let mine=0;try{mine=sessionStorage.getItem(CL_SK);sessionStorage.removeItem(CL_SK)}catch(e){}
  if(h.get('error')){toast('로그인하지 못했어요');return false}
  if(!mine||(isU14()&&!clGdn()))return false;   // 보호자 동의 없는 14세 미만은 연결 안 함(저장·요청 없음)
  clSetSession({access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_in:+h.get('expires_in')||3600});
  clFetch('/auth/v1/user').then(r=>r.ok&&r.json()).then(u=>{if(u&&u.id){const a=clAuth();a.u={id:u.id,email:u.email||''};clPut(CL_AK,a);render()}}).catch(()=>{});
  return true}
render();if(clCatchRedirect())clSync()   // 웹 로그인에서 돌아오면 바로 맞추기 (ui.js 첫 render 땐 이 파일이 없어 버튼을 다시 그림)

