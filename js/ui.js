// 배경색(설정): 기기에 저장(계정 공통), 기본은 하늘색(CSS --sky 그대로, 다크 모드면 남색). 슬레이트는 어두워서 바탕 위 회색 글씨를 밝게(.bgd)
const BGS=[['sky','하늘',null],['mist','안개 파랑','#a9bfcf'],['sage','세이지','#b4c3aa'],['oat','오트밀','#d6ccb8'],['gray','웜 그레이','#c3beb6'],['slate','슬레이트','#5f6c78']],BG_K=SAVE+'_bg';
function bgCur(){try{const k=localStorage.getItem(BG_K);return BGS.some(b=>b[0]===k)?k:'sky'}catch(e){return 'sky'}}
function bgApply(){const b=BGS.find(x=>x[0]===bgCur()),r=document.documentElement;if(b[2])r.style.setProperty('--sky',b[2]);else r.style.removeProperty('--sky');r.classList.toggle('bgd',b[0]==='slate')}
function bgSet(k){try{localStorage.setItem(BG_K,k)}catch(e){}bgApply()}
bgApply();
// ================= 화면 =================
const app=$('#app');
let LG=null;
function render(){
  if(V.v!=='title')stopTitle();
  if(V.v!=='live')stopLive();
  if(V.v!=='play')stopPlay();
  if(G&&G.fired&&V.v!=='title'&&V.v!=='slots'&&V.v!=='new1'&&V.v!=='new2'&&V.v!=='new3'&&V.v!=='story'&&V.v!=='ach'&&V.v!=='hall'&&V.v!=='cloud')V.v='fired';
  const gate=V.v==='title'&&!(agreeOk()&&ageSet()&&lgSet());
  const f={fired:vFired,title:gate?vAgree:vTitle,slots:vSlots,ach:vAch,hall:vHall,cloud:vCloud,new1:vNew1,story:vStory,new2:vNew2,new3:vNew3,hub:vHub,pre:vPre,live:vLive,post:vPost,play:vPlay}[V.v];
  const ks={};app.querySelectorAll('[data-keep]').forEach(e=>ks[e.dataset.keep]=e.scrollTop);   // 안쪽 스크롤 목록은 다시 그려도 위치 유지
  const mods=modalHtml()+offModal()+postModal()+faSignModal()+trModal()+trAskModal()+parModal()+gdnModal()+cfModal()+liveModal()+attModal()+ksModal()+revModal()+retModal();
  app.innerHTML=f()+mods+(mods?'':tutBox())+toastHtml();
  tutPos();document.documentElement.classList.toggle('tutlk',!!app.querySelector('.tut'));
  app.querySelectorAll('[data-keep]').forEach(e=>{if(ks[e.dataset.keep])e.scrollTop=ks[e.dataset.keep]});
  if(V.v==='title')startTitle();
  if(typeof bgmStart==='function')bgmStart();if(typeof ambSync==='function')ambSync();   // 화면이 바뀌면 그 화면 곡으로. 켜자마자 시작하되, 브라우저가 막으면 첫 터치 때 소리가 남
  ksStart();
  if(V.v==='new1')drawPick();
  if(V.v==='new3')drawPros();
  if(V.v==='live')startLive();
  if(V.v==='play')initPlay();
  if(V.toast.length)setTimeout(()=>{V.toast=[];const t=document.getElementById('toasts');if(t)t.remove()},2600);
}
// ---- 처음 안내(새 커리어 첫 홈, `_tut`): 단계 V.tut 0~4, 끝·건너뛰기 → _tut=1
const TUT=[   // [가리킬 곳, 말]. 가리킬 곳이 없으면('#c') 말풍선만 가운데
  ['[data-a=cont]','감독님, 반가워요! 오른쪽 위 ▶ 버튼으로 하루씩 진행해요. 경기가 있는 날이면 경기 전 화면으로 가요.'],
  ['.pn','다음 경기 상대예요. 경기 전 화면에서 직접 플레이(내가 치고 던지기), 문자 중계(지켜보기), 바로 결과 중에 골라요. 직접 플레이 조작은 경기 메뉴의 \'조작법\'에서 다시 볼 수 있어요.'],
  ['[data-tab=squad]','선수단에서는 선수 능력·체력·계약을 봐요. 라인업과 타순, 선발 로테이션과 불펜도 여기서 짜요. 체력이 낮은 선수는 쉬게 해 주세요.'],
  ['[data-tab=xfer]','이적 센터예요. \'트레이드\'에서 다른 구단 선수를 골라 우리 선수와 바꾸자고 제안해요. 트레이드는 시즌 중반 마감 전까지만 돼요.'],
  ['[data-tab=xfer]','\'받은 제안\'에는 다른 구단이 보낸 트레이드 제안이 쌓여요. 좋은 조건이면 받아 보세요.'],
  ['[data-tab=xfer]','\'외국인\'은 스카우트를 보내 후보를 받고 계약해요(최대 3명). \'스카우트\'는 다른 구단 선수의 숨은 능력을 알아봐요.'],
  ['[data-tab=xfer]','\'FA 시장\'과 \'드래프트\'는 오프시즌에 열려요. FA는 계약이 끝난 선수를 연봉·기간을 제시해 데려오고, 드래프트는 신인을 뽑아요. \'방출\'로 선수를 내보낼 수도 있어요.'],
  ['[data-tab=xfer]','선수는 26~32명을 지켜야 하고, 모든 선수 연봉 합계는 샐러리캡을 넘을 수 없어요. 영입 전에 꼭 확인해 주세요.'],
  ['[data-tab=sched]','일정은 달력으로 봐요. ⏩ 표시가 있는 날을 누르면 그날까지 경기를 빠르게 넘겨요(한 번에 5경기까지).'],
  ['[data-tab=table]','순위에서 리그 순위와 선수 기록을 봐요. 5위 안에 들면 가을야구(포스트시즌)에 나가요.'],
  ['[data-tab=club]','구단에서는 돈(재정), 구장·훈련 시설, 코치, 구단 목표를 관리해요. 시즌 끝에 잔고가 마이너스면 불이익이 있으니 조심하세요.'],
  ['[data-tab=home]','홈에는 필독 메일, 출석 보상, 주간 미션이 있어요. 필독 메일은 꼭 읽어 주세요. 그럼 시즌 시작해 볼까요?']];
function tutEnd(){try{localStorage.setItem(SAVE+'_tut','1')}catch(e){}V.tut=null;if(G){delete G.tutNew;save()}}
function tutBox(){if(!G||V.v!=='hub'||V.tab!=='home'||G.fired)return '';
  if(V.tut==null){let done=1;try{done=localStorage.getItem(SAVE+'_tut')}catch(e){}if(done||!G.tutNew)return '';   // 새 커리어(newGame의 tutNew)만
    V.tut=0;scrollTo(0,0)}
  const i=V.tut,n=TUT.length;
  return `<div class="tut" data-a="noop"><div class="tuth"></div><div class="tutb" role="dialog" aria-label="처음 안내"><span class="tutf">${mailFace({from:'수석코치 박정훈'})}</span><div class="tutt"><b>수석코치</b><p>${TUT[i][1]}</p><div class="tutr"><span>${i+1}/${n}</span><span><button class="btn w" data-a="tutskip">건너뛰기</button><button class="btn g" data-a="tutnext">${i<n-1?'다음':'시작하기'}</button></span></div></div></div></div>`}
// 가리킬 요소 위치에 밝은 구멍(box-shadow)과 말풍선을 맞춤. 말풍선은 화면 안으로 가둠
function tutPos(){const h=app.querySelector('.tuth'),b=app.querySelector('.tutb');if(!h||!b)return;
  const el=app.querySelector(TUT[V.tut][0]),W=innerWidth,H=innerHeight,bw=Math.min(420,W-24);b.style.width=bw+'px';const bh=b.offsetHeight;
  if(!el){h.style.display='none';b.style.left=(W-bw)/2+'px';b.style.top=Math.max(8,(H-bh)/2)+'px';return}   // 가릴 곳이 없으면 가운데
  const r=el.getBoundingClientRect();h.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`;
  const left=Math.max(12,Math.min(r.left,W-bw-12)),below=r.bottom+16+bh<=H-8,top=below?r.bottom+16:Math.max(8,r.top-16-bh);
  b.style.left=left+'px';b.style.top=Math.min(top,H-bh-8)+'px'}
addEventListener('resize',tutPos);   // .tut 없으면 아무것도 안 함
const toastHtml=()=>V.toast.length?`<div id="toasts" class="toasts">${V.toast.slice(-2).map(t=>`<div class="toast">${esc(t)}</div>`).join('')}</div>`:'';

// ---- 처음 켤 때 동의·나이 확인 (계정 공통 _agree·_age). 1단계 약관 동의 → 2단계 만 14세 확인
const agreeOk=()=>{try{return JSON.parse(localStorage.getItem(SAVE+'_agree')).v===1}catch(e){return false}};
const ageSet=()=>{try{const a=localStorage.getItem(SAVE+'_age');return a==='u14'||a==='14p'}catch(e){return false}};
const isU14=()=>{try{return localStorage.getItem(SAVE+'_age')==='u14'}catch(e){return false}};
// 처음 동의: 타이틀 위 팝업(흔한 게임 방식) — 전체 동의 + 필수 2개(보기 링크) + 나이(14세 미만은 보호자 동의), 다 골라야 시작. 나이 팝업은 예전에 약관만 동의한 사람용
// 로그인 고르기(구글/게스트): 로그아웃하면 다시 뜸(clSignOut이 _lg를 지움). 아이폰은 로그인 없음(구글 로그인만 넣으면 애플 심사 지침 4.8 위반)
function lgSet(){try{return typeof clSignedIn!=='function'||St.ios||clSignedIn()||!!localStorage.getItem(SAVE+'_lg')}catch(e){return true}}
function vAgree(){const s2=agreeOk(),s3=s2&&ageSet(),L='https://pixelbaseball.github.io/',c=V.agC||{},ck=on=>`<span class="ck${on?' on':''}">${on?'✓':''}</span>`,ok=c.t&&c.p,go=ok&&c.a;
  const row=(k,t,u)=>`<div class="agr"><button data-agr="${k}">${ck(c[k])}<span><em>[필수]</em> ${t}</span></button><a href="${L}${u}" target="_blank" rel="noopener">보기</a></div>`;
  return vTitle()+`<div class="agdim"><div class="agbox">${s3?`<h3>로그인</h3><p class="ags">구글 계정으로 로그인하면 세이브가 서버에 저장돼<br>다른 기기에서도 이어 할 수 있어요</p>
   <div class="aglg"><button class="btn g" data-cl="login">구글로 로그인</button><button class="btn w" data-cl="guest">게스트로 시작</button></div><p class="ags agn">게스트는 이 기기에만 저장돼요<br>나중에 설정 → 계정에서 연결할 수 있어요</p>`:s2?`<h3>나이 확인</h3><p class="ags">만 14세 미만이면 맞춤 광고를 끄고,<br>결제 전에 보호자 동의를 확인해요</p>
   <div class="ag2"><button class="btn g" data-age="14p">만 14세 이상</button><button class="btn w" data-age="u14">만 14세 미만</button></div>`
   :`<h3>서비스 이용 동의</h3><p class="ags">게임을 시작하려면 약관에 동의해 주세요</p>
   <button class="agall" data-agr="all">${ck(ok)}전체 동의</button>${row('t','이용약관 동의','terms.html')}${row('p','개인정보 수집·이용 동의','privacy.html')}
   <div class="agage"><span><em>[필수]</em> 나이</span><div class="ag2"><button class="btn${c.a==='14p'?' g':' w'}" data-agr="14p">만 14세 이상</button><button class="btn${c.a==='u14'?' g':' w'}" data-agr="u14">만 14세 미만<small>보호자 동의 받음</small></button></div></div>
   <button class="btn g agok${go?'':' off'}" data-agr="ok">동의하고 시작</button>`}</div></div>`}
// ---- 타이틀
function vTitle(){
  return `<div class="title"><canvas id="tc" width="180" height="320"></canvas>
  <div class="tmenu"><div><h1 class="logo">픽셀 <span>야구단</span></h1><div class="tsub">꼴찌 구단을 사서, 왕조를 만들자</div></div>
  <div class="tbtns">${hasSave()?`<button class="btn g" data-a="slots">이어하기</button>`:''}<button class="btn" data-a="new">새 커리어</button><div class="trow"><button class="btn hofb" data-a="hof">🏛️ 명예의 전당</button><button class="btn w" data-a="ach">🏅 업적</button></div><div class="tver px">${VER}</div></div></div><button class="tgear" data-a="tset" aria-label="설정">⚙️</button>${V.tset?`<div class="tsetm"><div class="tsetb"><button class="btn w" data-a="tsetx" style="float:right;height:32px;padding:0 12px">닫기</button>${setPanel()}</div></div>`:''}</div>`;
}
// 확인: 앱 속 화면(iframe)에서는 confirm()이 막혀 바로 취소되므로 같은 버튼을 3초 안에 한 번 더 누르게 한다
function ask2(k){if(V.ask===k&&Date.now()-V.askT<3000){V.ask=null;return true}V.ask=k;V.askT=Date.now();render();setTimeout(()=>{if(V.ask===k){V.ask=null;render()}},3000);return false}
// 저장 슬롯 고르기 (이어하기 / 새 커리어인데 빈칸이 없을 때)
function vSlots(){const nw=V.slotNew,ph={season:'시즌',off:'오프시즌',post:'포스트시즌'};
  const card=n=>{const i=slotInfo(n);
    if(!i)return `<div class="slot empty"><b>슬롯 ${n}</b><span class="muted">비어 있음</span>${nw?`<button class="btn g" data-a="slotnew" data-n="${n}">여기서 새로 시작</button>`:''}</div>`;
    const at=i.at?new Date(i.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    return `<div class="slot" style="border-left-color:${esc(i.c1)}"><b>슬롯 ${n} · ${esc(i.club)}</b><span>${esc(mgrT(i.mgr))} · ${i.year} ${ph[i.phase]||''} · ${wlT(i.w,i.l,i.dr)}</span>${at?`<small class="muted">마지막 저장 ${at}</small>`:''}
      <div class="row">${nw?`<button class="btn" data-a="slotnew" data-n="${n}">${V.ask==='new'+n?'한 번 더!':'덮어쓰기'}</button>`:`<button class="btn g" data-a="slot" data-n="${n}">이어하기</button>`}<button class="btn w" data-a="slotdel" data-n="${n}">삭제</button></div></div>`};
  return `<div class="slots"><h2>${nw?'새 커리어를 저장할 칸':'저장된 게임'}</h2>${Array.from({length:SLOTS},(_,i)=>card(i+1)).join('')}<button class="btn w" data-a="title">← 처음 화면</button></div>`}
// 클라우드 세이브(v0.99.16): 슬롯마다 서버 것 ↔ 이 기기 것
function clOpen(){V.clL=null;render();if(!clSignedIn())return;clList().then(l=>{V.clL=l},()=>{V.clL='err'}).then(()=>{if(V.v==='cloud')render()})}
function vCloud(){const back=`<button class="btn w" data-cl="back">← 돌아가기</button>`;
  if(!clSignedIn())return `<div class="slots"><h2>클라우드 세이브</h2><p class="muted">구글 계정을 연결하면 세이브를 서버에 올려 두고 다른 기기에서 이어 할 수 있어요.</p><button class="btn g" data-cl="login">구글 계정 연결</button>${back}</div>`;
  const L=V.clL,u=clUser()||{},v=clJ(CL_VK,{}),cf=clJ(CL_CK,{}),sm=i=>i?`${esc(i.club)} · ${i.year} · ${wlT(i.w,i.l,i.dr)}`:'없음',
    tm=t=>new Date(t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const card=n=>{const s=Array.isArray(L)&&L.find(r=>r.slot===n),dv=slotInfo(n),bt=(c,l,k,ask)=>`<button class="btn${k||''}" data-cl="${c}" data-n="${n}"${ask?' data-ask="1"':''}>${V.ask==='cl'+c+n?'한 번 더!':l}</button>`;
    const same=s&&dv&&v[n]===s.updated_at&&!cf[n];
    return `<div class="slot"><b>슬롯 ${n}</b><span>☁️ 서버: ${s?sm(s.meta):'없음'}${s?` <small class="muted">${tm(s.updated_at)}</small>`:''}</span><span>📱 이 기기: ${sm(dv)}</span>
      <div class="row">${same?'<span class="muted">같아요 · 저장하면 자동으로 올라가요</span>':s&&dv?bt('pull','서버 것으로','',1)+bt('push','이 기기 것으로',' w',1):s?bt('pull','이 기기로 불러오기',' g'):dv?bt('push','올리기',' g'):''}</div></div>`};
  return `<div class="slots"><h2>클라우드 세이브</h2><p class="muted" style="margin:0">${esc(u.email||'구글 계정')} 연결됨</p>
  ${L===null?'<p class="muted">불러오는 중…</p>':L==='err'?'<p class="muted">서버에 연결하지 못했어요. 잠시 뒤 다시 열어 주세요.</p>':Array.from({length:SLOTS},(_,i)=>card(i+1)).join('')}
  ${back}</div>`}
// 업적 (계정 공통 · 처음 화면에서 본다)
// ===== 처음 화면 명예의 전당 =====
async function hofLoad(){V.hofR={st:'load',list:[]};render();const r=await hofFetch();V.hofR=r;if(V.v==='hall')render()}
const HOF_AWN={mvp:'MVP',roy:'신인왕',hr:'홈런왕',avg:'타격왕',w:'다승왕',sv:'세이브왕',gg:'골든글러브'},hofAvC={};
function hofAv(r){if(hofAvC[r.lid])return hofAvC[r.lid];let u='';try{u=avatarCanvas(Object.assign({sk:0,hc:0},r.ap||{}),r.c1,r.c2,['SP','RP','CL'].includes(r.pos),r.pos==='C').toDataURL()}catch(e){}return hofAvC[r.lid]=u}
// mini: 액자 그림 + 이름만(누르면 hofDetail에서 전체 정보)
function hofCard(r,i,mini){const pit=['SP','RP','CL'].includes(r.pos),c=r.car||{},aw=Object.entries(r.aw||{}).filter(([k,v])=>HOF_AWN[k]&&v>0);
  const st=pit?[['승',c.w||0],['세이브',c.sv||0],['탈삼진',c.kp||0],['ERA',c.outs?(c.er*27/c.outs).toFixed(2):'-']]:[['타율',c.ab?(c.h/c.ab).toFixed(3).replace(/^0/,''):'-'],['홈런',c.hr||0],['안타',c.h||0],['타점',c.rbi||0]];
  const y0=r.y-(r.sea||1)+1;
  return `<article class="plq" style="--c1:${r.c1};--c2:${r.c2};--d:${Math.min(i,12)*60}ms">
  <div class="plq-wall"><span class="plq-no">#${r.num}</span>${hofAv(r)?`<img class="plq-hero" src="${hofAv(r)}" alt="">`:''}<span class="plq-em">${embSvg(r.ic)||esc(r.ic||'')}</span></div>
  <div class="plq-body"><h4>${esc(r.nm)}${r.ovr?` <b class="plq-ovr" title="최고 OVR">${r.ovr}</b>`:''} <small>${PNAME[r.pos]||esc(r.pos)}</small></h4>
  <div class="plq-club">${esc(r.club)}</div>
  ${mini?`<p class="plq-sc">${hofScore(r).tot.toLocaleString()}<small>점</small></p>`:`<dl class="plq-st">${st.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  ${aw.length?`<div class="plq-aw">${aw.map(([k,v])=>`<span>${HOF_AWN[k]}${v>1?' ×'+v:''}</span>`).join('')}</div>`:''}
  <p class="plq-ft">${y0}~${r.y} · ${r.sea}시즌${r.mgr?` · ${esc(mgrT(r.mgr))}`:''}</p>`}</div></article>`}
const HOF_ZT=v=>v>0?'핫':v<0?'콜드':'보통';
function hofPod(r,rk,id){const s=hofScore(r);
  return `<button class="pod pod${rk}" data-hofp="${id}" style="--c1:${r.c1};--c2:${r.c2};--d:${[1,0,2][rk-1]*120}ms">
  ${rk===1?'<span class="pod-crown" aria-hidden="true"></span>':''}
  <span class="pod-who">${hofAv(r)?`<img src="${hofAv(r)}" alt="">`:''}<i>${r.num}</i></span>
  <b class="pod-nm">${esc(r.nm)}${r.me?'<em>내 선수</em>':''}</b><span class="pod-cl">${esc(r.club)} · ${PNAME[r.pos]||esc(r.pos)}</span>
  <span class="pod-sc">${s.tot.toLocaleString()}<small>점</small></span>
  <span class="pod-base"><span>${rk}</span></span></button>`}
function hofRow(r,rk,id){const s=hofScore(r);
  return `<button class="hrow${r.me?' me':''}" data-hofp="${id}" style="--c1:${r.c1};--c2:${r.c2}"><span class="hrow-rk">${rk}</span>
  <span class="hrow-av">${hofAv(r)?`<img src="${hofAv(r)}" alt="">`:''}</span>
  <span class="hrow-nm"><b>${esc(r.nm)} <small>#${r.num} ${PNAME[r.pos]||esc(r.pos)}</small>${r.me?'<em>내 선수</em>':''}</b><small>${esc(r.club)}${r.mgr?' · '+esc(mgrT(r.mgr)):''}</small></span>
  <span class="hrow-sc">${s.tot.toLocaleString()}</span></button>`}
const HOF_WHY=['욕설·비하','음란·혐오','개인정보·사칭','조작된 기록'];
// 다른 감독 기록(ot)에만 신고·차단. 신고하면 그 감독도 같이 차단
function hofAskRep(r){askCf('신고하기',`${esc(r.nm)} · ${esc(r.club)}${r.mgr?` · ${esc(mgrT(r.mgr))}`:''}${HOF_WHY.map((w,i)=>`<label class="rwhy"><input type="radio" name="hofwhy" value="${w}"${i?'':' checked'}>${w}</label>`).join('')}운영자가 확인하고 문제가 있으면 랭킹에서 지워요. 신고한 감독은 자동으로 차단돼요.`,'신고하기',async()=>{
  const why=$('[name=hofwhy]:checked').value;render();const ok=await hofReport(r,why);
  if(ok){hofBlock(r.dev);V.hofSel=null}toast(ok?'신고했어요. 확인 뒤 처리할게요':'신고를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요');if(V.v==='hall')render()})}
function hofDetail(r,ot){const s=hofScore(r),pit=['SP','RP','CL'].includes(r.pos),c=r.car||{},z=r.zone||[],zs=z.reduce((a,v)=>a+v,0);
  const rows=[['최고 OVR',`${r.ovr||0} × 10`,s.o],['핫·콜드 존',`합계 ${zs>0?'+':''}${zs} × 10`,s.z],['특성',`${(r.tr||[]).length}개`,s.t],
    ['통산 기록',pit?`${c.w||0}승 · ${c.sv||0}세이브 · ${c.kp||0}탈삼진`:`${c.h||0}안타 · ${c.hr||0}홈런 · ${c.rbi||0}타점 · ${c.sb||0}도루`,s.k]];
  return `<div class="hofx" data-a="hofx" data-keep="hofx"><div class="hofx-in" role="dialog" aria-label="${esc(r.nm)} 점수">
  <button class="hofx-x" data-a="hofx" aria-label="닫기">✕</button>
  ${hofCard(r,0)}
  <section class="hofx-sc"><h4>랭킹 점수 <b>${s.tot.toLocaleString()}</b></h4>
  <table>${rows.map(([k,f,v])=>`<tr><th>${k}</th><td>${f}</td><td class="${v<0?'neg':''}">${v>0?'+':''}${v.toLocaleString()}</td></tr>`).join('')}</table></section>
  <div class="hofx-two"><section><h5>${pit?'투구 코스':'핫·콜드 존'}</h5>${z.length?`<div class="zg">${z.map(v=>`<span class="z${v}" title="${HOF_ZT(v)}">${v>0?'+'+v:v}</span>`).join('')}</div>`:'<p class="muted">기록 없음</p>'}</section>
  <section><h5>특성</h5>${(r.tr||[]).length?`<div class="trs">${r.tr.map(t=>`<span class="tr ${trTier(t)}">${esc(t)}</span>`).join('')}</div>`:'<p class="muted">없음</p>'}</section></div>
  ${ot?`<div class="hofx-act"><button class="btn w" data-a="hofrep" data-lid="${esc(r.lid)}">신고하기</button><button class="btn w" data-a="hofblk" data-lid="${esc(r.lid)}">이 감독 차단하기</button></div>`:''}</div></div>`}
// 영구결번 선수 작은 칸(저장 슬롯 3개 × 여러 명이라 많을 수 있음)
function hofPickRow(r,i){
  return `<div class="rt${r.on?' on':''}" data-hofp="me:${i}" style="--c1:${r.c1};--c2:${r.c2}"><span class="rt-av">${hofAv(r)?`<img src="${hofAv(r)}" alt="">`:''}</span>
  <span class="rt-nm"><b>${esc(r.nm)}</b><small>#${r.num} ${PNAME[r.pos]||esc(r.pos)} · ${hofScore(r).tot.toLocaleString()}점</small></span>
  <button class="rt-pk" data-hofon="${esc(r.lid)}" aria-pressed="${!!r.on}" aria-label="${esc(r.nm)} ${r.on?'등록 내리기':'등록'}">${r.on?'✓':'+'}</button></div>`}
function vHall(){const me=V.hofTab==='me',L=(V.hofL||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0)),R=V.hofR||{st:'',list:[]};
  // 서버가 안 되면(오프라인·미리보기) 내 레전드만으로 순위를 보여 준다
  const off=R.st==='err'||R.st==='off'||!HOF_SV.url,dev=hofDev(),bl=hofBl(),mine=L.filter(r=>r.on).map(r=>Object.assign({},r,{me:true})),
    // 서버 랭킹은 하루 한 번 받은 것. 내 선수는 지금 등록 상태로 바로 바꿔 끼운다
    rk=(R.st==='ok'?R.list.filter(r=>r.dev!==dev&&!bl.includes(r.dev)).concat(mine):off?mine:[]).slice().sort((a,b)=>hofScore(b).tot-hofScore(a).tot);
  let body;
  const on=L.map((r,i)=>[r,i]).filter(([r])=>r.on);
  if(me)body=L.length?`<section class="hall-sec"><h3 class="hof-ttl">명예의 전당 <small>${on.length}/${HOF_MAX}</small></h3>
  ${on.length?`<div class="plqs hof-on">${on.map(([r,i],k)=>`<div data-hofp="me:${i}" class="plq-tap"><span class="hof-rib">명예의 전당</span>${hofCard(r,k,1)}</div>`).join('')}</div>`:'<p class="hall-note">아래 영구결번 선수 중에서 골라 등록하세요</p>'}
  <p class="hall-sub">등록한 선수만 🏆 랭킹에 올라가요. 선수 이름·등번호·기록과 구단 이름·감독 이름이 함께 보여요.</p></section>
  <section class="hall-sec"><h3 class="rt-ttl">영구결번 선수 <small>${L.length}명 · + 를 눌러 등록</small></h3>${[...new Set(L.map(r=>r.club))].map(c=>`<div class="rt-club"><h4>${esc(c)} <small>${L.filter(r=>r.club===c).length}명</small></h4><div class="rts">${L.map((r,i)=>r.club===c?hofPickRow(r,i):'').join('')}</div></div>`).join('')}</section>`:`<div class="hall-empty"><b>아직 걸린 유니폼이 없어요</b><span>우리 구단에서 ${RN_MIN}시즌 이상 뛴 선수가 은퇴할 때 영구결번을 정하면, 그 등번호가 여기 걸려요.</span></div>`;
  else if(R.st==='load'||(!R.st&&!off))body=`<div class="hall-empty"><b>불러오는 중…</b></div>`;
  else if(!rk.length)body=`<div class="hall-empty"><b>아직 순위에 오른 레전드가 없어요</b><span>첫 번째 주인공이 되어 보세요.</span>${off&&HOF_SV.url?'<button class="btn w" data-a="hofre">다시 시도</button>':''}</div>`;
  else body=`${R.d?`<p class="hall-note">${+R.d.split('-')[1]}월 ${+R.d.split('-')[2]}일 기준 랭킹 · 매일 0시 갱신</p>`:''}${off?`<p class="hall-note">서버에 연결하지 못해 내 레전드끼리 순위를 보여 줘요${HOF_SV.url?' <button class="lnk" data-a="hofre">다시 시도</button>':''}</p>`:''}
  <div class="podium">${[1,0,2].filter(i=>rk[i]).map(i=>hofPod(rk[i],i+1,'rk:'+i)).join('')}</div>
  ${rk.length>3?`<div class="hrows">${rk.slice(3).map((r,i)=>hofRow(r,i+4,'rk:'+(i+3))).join('')}</div>`:''}
  <details class="hall-how"><summary>점수 계산 방법</summary>
  <p><b>점수 = 최고 OVR × 10 + 존 합계 × 10 + 특성 점수 + 통산 기록 점수</b></p>
  <ul><li>최고 OVR: 선수 생활 중 가장 높았던 OVR</li><li>존 합계: 9칸의 핫(+1, +2)·콜드(−1, −2) 값을 모두 더한 것</li>
  <li>특성 1개마다: 전설 +150 · 희귀 +60 · 일반 +20 · 나쁜 특성 −20</li>
  <li>통산 기록(그 구단에서만): 타자는 안타 ×0.2 + 홈런 ×0.8 + 타점 ×0.15 + 도루 ×0.2, 투수는 승 ×2.5 + 세이브 ×1.2 + 탈삼진 ×0.15</li></ul>
  <p class="muted">예: 최고 OVR 90, 존 합계 +3, 희귀 특성 1개, 1,500안타·250홈런·900타점·100도루 → 900 + 30 + 60 + (300+200+135+20) = 1,645점</p></details>`;
  const sel=String(V.hofSel||''),[sk,si]=sel.split(':'),sr=sk==='me'?L[+si]:sk==='rk'?rk[+si]:null;
  return `<div class="hall"><header class="hall-hd"><div class="hall-crest" aria-hidden="true"></div><h2>명예의 전당</h2><p>${me?'영원히 남을 등번호들':'모든 감독의 레전드 순위'}</p></header>
  <nav class="hall-tabs"><button data-a="hofall" aria-current="${!me}">🏆 랭킹</button><button data-a="hofme" aria-current="${me}">내 레전드 <small>${L.length}</small></button></nav>
  ${body}
  ${!me&&bl.length?`<p class="hall-note">차단한 감독 ${bl.length}명 <button class="lnk" data-a="hofunblk">모두 해제</button></p>`:''}
  <button class="btn w hall-back" data-a="title">← 처음 화면</button>${sr?hofDetail(sr,sk==='rk'&&!sr.me):''}</div>`}
function vAch(){const a=achGet(),n=ACH.filter(x=>a[x[0]]).length,got=ACH.reduce((s,x)=>s+(a[x[0]]?x[4]:0),0),all=ACH.reduce((s,x)=>s+x[4],0);
  return `<div class="slots"><h2>업적 <small class="muted" style="font-size:15px">${n}/${ACH.length}</small></h2>
  <p class="muted" style="margin:0;font-size:13px">달성하면 💎 다이아가 들어와요(모든 저장 슬롯이 같이 써요). 업적은 저장 슬롯과 상관없이 한 번씩만 달성돼요. (받은 💎 ${got} / ${all})</p>
  <section class="pn">${ACH.map(([id,nm,ds,,gem])=>{const d=a[id];return `<div class="goal${d?' ok':''}"><span>${d?'✅':'🏅'}</span><div><b>${nm}</b><small>${ds} · ${d?new Date(d).toLocaleDateString('ko-KR')+' 달성':'보상 💎 '+gem}</small></div></div>`}).join('')}</section>
  <button class="btn w" data-a="title">← 처음 화면</button></div>`}
let tRaf=0;
function startTitle(){
  const c=$('#tc'),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;   // 움직임 줄이기 설정이면 불꽃·조명 흔들림·플래시를 끈다
  const stars=Array.from({length:60},()=>[ri(0,179),ri(0,120),R()*6]);
  const crowd=['#e85d75','#f2c14e','#6fb3e0','#e9ebf5','#9b7fd4','#3fbf6b'],FW=['#ffd23f','#ff6b9a','#6fe0ff','#9dff7a','#ffffff','#ff9a3d'];
  const mas=avatarCanvas({sk:1,hc:0,hs:1,ey:1,mo:1,bd:0,gl:false},'#2b4a9a','#ffffff',false);   // 구단을 고르기 전이라 리그 중립 색
  const fw=[],sh=[];let nextFw=600,nextSh=2500,last=0;
  const burst=t=>{const x=ri(25,155),y=ri(22,105),col=pick(FW),n=ri(26,36);
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,v=.03+R()*.025;fw.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:t,life:ri(900,1300),col})}};
  const loop=t=>{if(!c.isConnected)return;   // 화면이 다시 그려지면 예전 반복은 멈춘다(쌓이면 배터리를 먹음)
    const s=t/1000,dt=Math.min(50,t-last);last=t;
    for(let y=0;y<200;y++){const k=y/200;g.fillStyle=`rgb(${14+k*30|0},${16+k*22|0},${48+k*40|0})`;g.fillRect(0,y,180,1)}
    stars.forEach(([x,y,o])=>{g.fillStyle=Math.sin(s*2+o)>.5?'#fff':'#7d84c8';g.fillRect(x,y,1,1)});
    // 별똥별
    if(!calm&&t>nextSh){sh.push({x:ri(60,180),y:ri(5,40),t0:t});nextSh=t+ri(3500,6000)}
    for(let i=sh.length-1;i>=0;i--){const o=sh[i],u=(t-o.t0)/700;if(u>1){sh.splice(i,1);continue}
      for(let k=0;k<8;k++){g.globalAlpha=(1-u)*(1-k/8);g.fillStyle='#fff';g.fillRect(o.x-u*60+k*2|0,o.y+u*25-k*.8|0,1,1)}g.globalAlpha=1}
    // 불꽃놀이
    if(!calm&&t>nextFw){burst(t);if(R()<.4)burst(t);nextFw=t+ri(700,1500)}
    for(let i=fw.length-1;i>=0;i--){const p=fw[i],a=t-p.t0;if(a>p.life){fw.splice(i,1);continue}
      const u=a/p.life,pos=k=>[p.x+p.vx*k,p.y+p.vy*k+k*k*.000018],[x,y]=pos(a),[x2,y2]=pos(Math.max(0,a-90));
      g.globalAlpha=(1-u*u)*.5;g.fillStyle=p.col;g.fillRect(x2|0,y2|0,1,1);g.fillRect((x+x2)/2|0,(y+y2)/2|0,1,1);   // 꼬리
      g.globalAlpha=1-u*u;g.fillStyle=u>.6&&((a/70|0)%2)?'#fff':p.col;const z=u<.6?2:1;g.fillRect(x-z/2|0,y-z/2|0,z,z)}
    fw.forEach(p=>{const a=t-p.t0;if(a<120){g.globalAlpha=.5*(1-a/120);g.fillStyle='#fff';g.fillRect(p.x-4,p.y-4,9,9)}});   // 터지는 순간 번쩍
    g.globalAlpha=1;
    // 조명탑: 빛줄기가 천천히 흔들린다
    [[22,60,1,0],[158,60,-1,2]].forEach(([x,y,d,o])=>{const sw=calm?0:Math.sin(s*.7+o)*18;
      g.globalAlpha=.13;g.fillStyle='#fff8d2';g.beginPath();g.moveTo(x,y);g.lineTo(x+d*70+sw,230);g.lineTo(x+d*20+sw,230);g.fill();
      g.globalAlpha=.07;g.beginPath();g.moveTo(x,y);g.lineTo(x+d*95+sw,230);g.lineTo(x+d*5+sw,230);g.fill();g.globalAlpha=1});
    [[14,52],[150,52]].forEach(([x,y],i)=>{g.fillStyle='#3a3a52';g.fillRect(x+7,y+8,3,92);g.fillStyle='#4a4a66';g.fillRect(x+7,y+8,1,92);for(let k=y+20;k<y+96;k+=14){g.fillStyle='#3a3a52';g.fillRect(x+5,k,7,1)}g.fillStyle='#fff8d2';g.fillRect(x,y,16,8);
      for(let k=0;k<4;k++){g.fillStyle=(calm||Math.sin(s*6+k+i)>-.6)?'#ffffff':'#ffe9a8';g.fillRect(x+1+k*4,y+1,3,6)}
      g.globalAlpha=.25;g.fillStyle='#fff8d2';g.fillRect(x-2,y-2,20,12);g.globalAlpha=1});
    // 관중석 + 응원 깃발 줄 + 카메라 플래시
    g.fillStyle='#1c1840';g.fillRect(0,150,180,60);
    for(let y=152;y<206;y+=3)for(let x=(y%2);x<180;x+=3){if(((x*31+y*17+((s*3)|0)*((x+y)%5===0?1:0))%9)>1){g.fillStyle=crowd[(x*7+y*13)%crowd.length];g.fillRect(x,y,2,2)}}
    for(let x=0;x<180;x+=6){const wv=calm?0:Math.round(Math.sin(s*3+x*.3));g.fillStyle=['#ff5a4f','#ffd23f','#3d8bff','#3fbf6b'][(x/6)%4];g.fillRect(x,149,5,2);g.fillRect(x+1,151+wv,3,2);g.fillRect(x+2,153+wv,1,1)}
    g.fillStyle='#e9ebf5';g.fillRect(0,148,180,1);
    if(!calm)for(let k=0;k<3;k++)if(R()<.35){const x=ri(0,178),y=ri(156,202);g.fillStyle='#fff';g.fillRect(x,y,2,2);g.globalAlpha=.4;g.fillRect(x-1,y,4,1);g.fillRect(x,y-1,1,4);g.globalAlpha=1}
    g.fillStyle='#16402c';g.fillRect(0,206,180,8);g.fillStyle='#f2c14e';g.fillRect(0,206,180,1);
    for(let y=214;y<320;y+=6){g.fillStyle=(y/6|0)%2?'#2b7238':'#32803f';g.fillRect(0,y,180,6)}
    g.fillStyle='#a8703f';g.beginPath();g.ellipse(90,300,80,34,0,0,Math.PI*2);g.fill();
    g.fillStyle='#fff';g.fillRect(84,292,12,3);
    // 마스코트: 통통 뛰고, 발밑 그림자
    const bob=Math.round(Math.sin(s*3)*1.5);g.globalAlpha=.25;g.fillStyle='#000';g.fillRect(76,243,28,3);g.globalAlpha=1;
    g.drawImage(mas,0,0,20,24,70,196+bob,40,48);
    tRaf=requestAnimationFrame(loop);
  };
  tRaf=requestAnimationFrame(loop);
}
function stopTitle(){cancelAnimationFrame(tRaf)}

// ---- 새 커리어
function vNew1(){
  return `<div class="wiz"><div class="pn"><h2>감독 프로필</h2><p class="muted" style="margin:0">당신은 감독이자 단장이자 구단주예요.</p>
  <div class="mface"><img class="av" id="mav" alt="내 얼굴"><div class="mfrows">${MF.map(([k,lb,n])=>`<div class="mfr"><span>${lb}</span><button class="mfb" data-a="mf" data-k="${k}" data-d="-1" aria-label="${lb} 이전">◀</button><b>${(mgrFace0()[k]||0)+1}/${n}</b><button class="mfb" data-a="mf" data-k="${k}" data-d="1" aria-label="${lb} 다음">▶</button></div>`).join('')}</div></div>
  <button class="btn w" style="width:100%;margin-top:8px" data-a="hair">🎲 무작위 얼굴</button>
  <label class="field"><span>이름</span><input id="mnm" maxlength="8" placeholder="예: 김감독" value="${esc(V.mgr.nm)}" autocomplete="off"></label>
  <button class="btn g" style="width:100%" data-a="n1">다음</button>
  <button class="btn w" style="width:100%;margin-top:10px" data-a="title">뒤로</button></div></div>`;
}
const mgrAp=h=>({sk:h%3,hc:[0,1,5,2,0,1][h%6],hs:h%4,ey:(h>>1)%3,mo:h%2?0:2,bd:h%5===4?1:0,gl:h%7===3});
// 감독 얼굴 고르기: 부위별 번호(m.ap). 옛 세이브는 hair 번호로 만든 얼굴(mgrAp) 그대로
const MF=[['sk','피부',6],['hc','머리색',8],['hs','머리 모양',8],['ey','눈',7],['mo','입',7],['fc','볼',5],['acc','소품',7]],MF_ACC=[{},{gl:true},{ac:2},{ac:4},{ac:5},{ac:3},{ac:6}];
function mgrFace0(){const m=V.mgr;if(!m.ap){const a=mgrAp(m.hair||0);m.ap={sk:a.sk,hc:a.hc,hs:a.hs,ey:a.ey,mo:a.mo,fc:1,acc:a.gl?1:0}}return m.ap}
const mgrFace=m=>m&&m.ap?{...m.ap,...MF_ACC[m.ap.acc||0]}:mgrAp((m&&m.hair)||0);
function drawPick(){const i=$('#mav');if(i)i.src=avatarCanvas(mgrFace(V.mgr),'#2b1d12','#ffd23f',false).toDataURL()}
const CLUB_C1=['#3fbf6b','#2f80ed','#d64545','#f2994a','#9b51e0','#1d2440','#f2c94c','#20b2aa','#e85d9a','#6b4f2a'],CLUB_C2=['#ffe066','#ffffff','#1b1b22','#ffd23f','#ff9a9a','#a0e7ff'];
const CLUB_IC=['🐸','🐯','🦅','🐻','🦁','🐉','🐺','🦈','⚓','⭐','🔥','⚡','🌊','🌙','🍀','👑'],CLUB_SH=['원형','방패','사각','아치'];
// 구단 리브랜딩: 이름·약칭·엠블럼(글자/아이콘·색·모양)
function clubEditor(){const c=V.club,sw=(arr,k)=>arr.map(v=>`<button class="csw${c[k]===v?' on':''}" data-a="club" data-k="${k}" data-v="${v}" style="background:${v}" aria-label="${v}"></button>`).join('');
  return `<section class="cedit"><h3>구단 이름·엠블럼 정하기<small>인수와 함께 새 이름으로 재창단해요</small></h3>
  <div class="cgrid"><label class="field"><span>연고지</span><input id="chome" maxlength="4" value="${esc(c.home)}" autocomplete="off"></label>
  <label class="field"><span>팀 이름</span><input id="cnick" maxlength="6" value="${esc(c.nick)}" autocomplete="off"></label>
  <label class="field"><span>약칭 (최대 3자)</span><input id="cab" maxlength="3" value="${esc(c.ab)}" autocomplete="off"></label>
  <label class="field"><span>엠블럼 글자</span><input id="cic" maxlength="2" value="${esc(c.ic)}" autocomplete="off"></label></div>
  <div class="crow"><span>아이콘</span><div>${CLUB_IC.map(v=>`<button class="cic${c.ic===v?' on':''}" data-a="club" data-k="ic" data-v="${v}" aria-label="${v}">${embSvg(v)}</button>`).join('')}</div></div>
  <div class="crow"><span>메인 색</span><div>${sw(CLUB_C1,'c1')}</div></div>
  <div class="crow"><span>글자 색</span><div>${sw(CLUB_C2,'c2')}</div></div>
  <div class="crow"><span>모양</span><div>${CLUB_SH.map((v,i)=>`<button class="chip${(c.sh||0)===i?' on':''}" data-a="club" data-k="sh" data-v="${i}">${v}</button>`).join('')}</div></div></section>`}
function clubRead(){const g=id=>(($('#'+id)||{}).value||'').trim();if($('#chome'))Object.assign(V.club,{home:g('chome'),nick:g('cnick'),ab:g('cab'),ic:g('cic')})}
function clubIn(){clubRead();applyClub(V.club);const p=$('#cprev');if(p)p.innerHTML=`${badge(0,1)}<div><b style="font-weight:400;font-size:20px">${esc(CN())}</b><div class="muted" style="font-size:14px">연고지 ${esc(CH())}시 · 창단 1998년</div></div>`}
function vNew2(){V.club=V.club||{...CLUB0};applyClub(V.club);
  const pre=TEAMS.map((_,t)=>t).sort((a,b)=>!a-!b||TEAMS[b].str-TEAMS[a].str);   // 전력 순, 우리 팀(0)은 맨 아래
  return `<div class="wiz"><div class="pn"><h2>구단 인수 계약서</h2>
  <div style="display:flex;align-items:center;gap:12px;margin-top:12px" id="cprev">${badge(0,1)}<div><b style="font-weight:400;font-size:20px">${CN()}</b><div class="muted" style="font-size:14px">연고지 ${CH()}시 · 창단 1998년</div></div></div>
  ${clubEditor()}
  <div class="letter">"우리 ${CK()}${jo(CK(),'을','를')} 맡아주신다니 고맙습니다. 3년 내리 꼴찌였지만, 이 동네 사람들은 아직 이 팀을 사랑해요. 언젠가 다시 가을야구를 보고 싶습니다." — 전 구단주</div>
  <dl class="deal"><dt>인수 금액</dt><dd>1원 (부채 인수 조건)</dd><dt>운영 자금</dt><dd>42억 원</dd><dt>최근 성적</dt><dd>3년 연속 10위</dd><dt>홈구장</dt><dd>${CP()} (1만 2천 석)</dd><dt>목표</dt><dd>없음. 마음대로 키워보세요</dd><dt>조건</dt><dd>첫 3시즌은 유예. 그 뒤 3년 연속 꼴찌면 운영권 회수</dd></dl>
  <h3 style="font-weight:400;font-size:16px;margin:16px 0 6px">2027 시즌 전문가 예상 순위</h3>
  <div class="prev">${pre.map((t,i)=>`<div class="${t===0?'me':''}"><span class="px" style="font-size:9px;width:20px">${i+1}</span>${badge(t)}<span>${TEAMS[t].nm}</span></div>`).join('')}</div>
  <button class="btn g" style="width:100%;margin-top:16px" data-a="n2">다음: 두 유망주 만나기</button>
  <button class="btn w" style="width:100%;margin-top:10px" data-a="story0">뒤로</button></div></div>`;
}

// ---- 아이콘(v0.97.95): 화면의 이모지를 단색 플랫 아이콘(글자색 한 색)으로 바꿔 그린다. 세이브·문구엔 이모지 그대로, 화면에서만 변환.
// [모양, 구멍, 구멍 위에 다시 칠할 것] — 24×24, CSS mask로 글자색을 칠함(index.html .fic)
const icS=(d,w)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,icH=(d,w)=>`<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const FIC_SRC={
 trophy:['<path d="M6 3h12v5.5a6 6 0 0 1-12 0z"/>'+icS('M6.5 5H3.5v1.5a3.5 3.5 0 0 0 3.5 3.5M17.5 5h3v1.5a3.5 3.5 0 0 1-3.5 3.5',2)+'<rect x="10.5" y="13.5" width="3" height="4"/><rect x="6.5" y="17.5" width="11" height="3.5" rx="1"/>','<rect x="8.5" y="5" width="2" height="4" rx="1"/>'],
 medal:['<polygon points="6,2 10,2 13,9 9,9"/><polygon points="18,2 14,2 11,9 15,9"/><circle cx="12" cy="15" r="6.5"/>','<polygon points="12,11.5 13,14 15.5,14 13.5,15.6 14.3,18 12,16.6 9.7,18 10.5,15.6 8.5,14 11,14"/>'],
 news:['<rect x="2.5" y="4" width="19" height="16" rx="2"/>','<rect x="5.5" y="7" width="13" height="3"/><rect x="5.5" y="12" width="5.5" height="5"/><rect x="13" y="12" width="5.5" height="1.8"/><rect x="13" y="15.2" width="5.5" height="1.8"/>'],
 clip:['<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1.5"/>','<rect x="8" y="10" width="8" height="2"/><rect x="8" y="14" width="8" height="2"/><rect x="8" y="18" width="5" height="2"/>'],
 scout:['<rect x="4.5" y="4" width="5.5" height="10" rx="1.5"/><rect x="14" y="4" width="5.5" height="10" rx="1.5"/><rect x="9" y="8" width="6" height="4"/><circle cx="7.2" cy="15.5" r="5"/><circle cx="16.8" cy="15.5" r="5"/>','<circle cx="7.2" cy="15.5" r="2.4"/><circle cx="16.8" cy="15.5" r="2.4"/>'],
 mag:['<circle cx="10" cy="10" r="7.5"/>'+icS('M15.5 15.5 21 21',3.5),'<circle cx="10" cy="10" r="4.6"/>'],
 med:['<rect x="1.5" y="8" width="21" height="8" rx="4" transform="rotate(-45 12 12)"/>','<rect x="8.5" y="8.5" width="7" height="7" rx="1" transform="rotate(-45 12 12)"/>','<circle cx="12" cy="10.4" r=".9"/><circle cx="12" cy="13.6" r=".9"/><circle cx="10.4" cy="12" r=".9"/><circle cx="13.6" cy="12" r=".9"/>'],
 fire:['<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z"/>','<path d="M12 13c1.5 1.5 3 2.5 3 4.5a3 3 0 0 1-6 0c0-1.5 1.5-3 3-4.5z"/>'],
 batt:['<rect x="2" y="7" width="18" height="10" rx="2"/><rect x="19.5" y="10" width="3" height="4" rx="1"/>','<rect x="4.2" y="9.2" width="13.6" height="5.6" rx=".8"/>','<rect x="5.5" y="10.5" width="3" height="3"/>'],
 grow:[icS('M3 18 9 12l4 3 7-8',3)+'<polygon points="22,4 22,11.5 14.5,4"/>',''],
 coin:['<circle cx="12" cy="12" r="9.5"/>',icH('M7.5 8.5l2 7 2.5-6 2.5 6 2-7',1.8)+icH('M6.5 12h11',1.3)],
 ball:['<circle cx="12" cy="12" r="9.5"/>',icH('M7.5 4.5c2.2 3.5 2.2 11.5 0 15M16.5 4.5c-2.2 3.5-2.2 11.5 0 15',1.8)],
 bat:[icS('M19.5 4.5 11 13',5.5)+icS('M12 12 5.5 18.5',2.8)+'<circle cx="4.5" cy="19.5" r="2.4"/>',''],
 house:['<polygon points="12,3 22,11 19.5,11 19.5,21 4.5,21 4.5,11 2,11"/>','<rect x="10" y="14" width="4" height="7"/>'],
 pen:['<polygon points="15.5,3 21,8.5 9.5,20 4,20 4,14.5"/>',icH('M13.5 5 19 10.5',1.5)],
 cam:['<rect x="2" y="7" width="20" height="13" rx="2.5"/><rect x="8" y="4" width="8" height="4" rx="1"/>','<circle cx="12" cy="13.5" r="4.2"/>','<circle cx="12" cy="13.5" r="2.2"/>'],
 swap:[icS('M4.5 11A7.5 7.5 0 0 1 17.6 6.4',3)+'<polygon points="21,3 21,10.5 13.5,10.5"/>'+icS('M19.5 13A7.5 7.5 0 0 1 6.4 17.6',3)+'<polygon points="3,21 3,13.5 10.5,13.5"/>',''],
 glove:['<path d="M6 22v-7L3.5 11.5c-.8-1.2.8-2.6 1.9-1.6L8 12V4.5a1.5 1.5 0 0 1 3 0v-1a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0V6a1.5 1.5 0 0 1 3 0v9c0 3-1.5 5-3 7z"/>',icH('M11 6v5M14 5v6M17 7v4',1.2)],
 angry:['<circle cx="12" cy="12" r="10"/>',icH('M7 8l3.5 1.5M17 8l-3.5 1.5',1.6)+'<circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/>'+icH('M8.5 17.5q3.5-3 7 0',1.6)],
 smile:['<circle cx="12" cy="12" r="10"/>','<circle cx="9" cy="10" r="1.4"/><circle cx="15" cy="10" r="1.4"/>'+icH('M7.5 14q4.5 4.5 9 0',1.8)],
 meh:['<circle cx="12" cy="12" r="10"/>','<circle cx="9" cy="10" r="1.4"/><circle cx="15" cy="10" r="1.4"/>'+icH('M8.5 15.5h7',1.8)],
 rain:['<path d="M7 15a4.5 4.5 0 0 1 .5-9 6 6 0 0 1 11 2 3.5 3.5 0 0 1-.5 7z"/>'+icS('M8 18l-1 3M12.5 18l-1 3M17 18l-1 3',2),''],
 cloud:['<path d="M6.5 19a5 5 0 0 1 .6-10 6.5 6.5 0 0 1 12.3 2.2A4 4 0 0 1 19 19z"/>',''],
 sun:['<circle cx="12" cy="12" r="5"/>'+icS('M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1',2.2),''],
 moon:['<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5z"/>',''],
 warn:['<path d="M10.3 3.5a2 2 0 0 1 3.4 0l8.5 15a2 2 0 0 1-1.7 3H3.5a2 2 0 0 1-1.7-3z"/>','<rect x="11" y="8.5" width="2" height="7" rx="1"/><circle cx="12" cy="18" r="1.2"/>'],
 ban:['<circle cx="12" cy="12" r="10"/>','<circle cx="12" cy="12" r="7"/>',icS('M7 17 17 7',2.8)],
 burst:['<polygon points="12,1.5 14.2,8 20.5,5 17,11 22.5,14 16,15.3 16.5,22 12,17 7.5,22 8,15.3 1.5,14 7,11 3.5,5 9.8,8"/>',''],
 bolt:['<polygon points="14,1.5 4,13.5 11,13.5 9.5,22.5 20,9.5 13,9.5"/>',''],
 clock:['<circle cx="12" cy="13" r="9.5"/><rect x="9.5" y="1" width="5" height="2.5" rx="1"/>','<circle cx="12" cy="13" r="7.2"/>',icS('M12 9v4.5l3 2',2)],
 globe:['<circle cx="12" cy="12" r="9.5"/>',icH('M2.5 12h19M12 2.5c-3.5 3.5-3.5 15.5 0 19M12 2.5c3.5 3.5 3.5 15.5 0 19',1.4)],
 person:['<circle cx="12" cy="7" r="4.5"/><path d="M3.5 21.5a8.5 8 0 0 1 17 0z"/>',''],
 run:['<circle cx="14.5" cy="4.5" r="2.5"/>'+icS('M8 21l3-6 3 2v5M11 15l1.5-6.5L17 11h3M12.5 8.5 8.5 10 6 13',2.4),''],
 cap:['<path d="M3 15a9 9 0 0 1 18 0z"/><path d="M3 15h20.5a1 1 0 0 1-1 1.8H3z"/>','<rect x="11" y="6" width="2" height="2" rx="1"/>'],
 jersey:['<path d="M8 2.5 2 5.5l1.8 5 2.7-1.2V21.5h11V9.3l2.7 1.2 1.8-5-6-3L12 6.5z"/>','<path d="M9.2 12h2v6h-2zM13 12h3v1.6h-1.4v1.2H16v3.2h-3v-1.6h1.4v-1.2H13z"/>'],
 heart:['<path d="M12 21s-9-5.5-9-11.5A5 5 0 0 1 12 6a5 5 0 0 1 9 3.5C21 15.5 12 21 12 21z"/>',''],
 target:['<circle cx="12" cy="12" r="10"/>','<circle cx="12" cy="12" r="7.3"/>','<circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.6" fill="#000"/>'],
 mail:['<rect x="2" y="5" width="20" height="14" rx="2"/>',icH('M3 6.5l9 7 9-7',1.8)],
 gem:['<polygon points="6,3.5 18,3.5 22.5,9 12,21.5 1.5,9"/>',icH('M1.5 9h21M9 3.5 7.5 9 12 21.5 16.5 9 15 3.5',1.4)],
 dice:['<rect x="3" y="3" width="18" height="18" rx="4"/>','<circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/>'],
 film:['<rect x="2" y="4" width="20" height="16" rx="3"/>','<polygon points="10,8.5 16,12 10,15.5"/>'],
 lock:['<rect x="4" y="10" width="16" height="12" rx="2"/>'+icS('M8 10V7a4 4 0 0 1 8 0v3',2.6),'<rect x="11" y="14" width="2" height="4" rx="1"/>'],
 unlock:['<rect x="4" y="10" width="16" height="12" rx="2"/>'+icS('M8 10V7a4 4 0 0 1 7.6-1.8',2.6),'<rect x="11" y="14" width="2" height="4" rx="1"/>'],
 book:['<rect x="4" y="2.5" width="16" height="19" rx="2"/>','<rect x="7" y="2.5" width="1.5" height="19"/><rect x="10.5" y="6.5" width="6.5" height="1.6"/><rect x="10.5" y="9.6" width="6.5" height="1.6"/>'],
 ok:['<rect x="2.5" y="2.5" width="19" height="19" rx="5"/>',icH('M7 12.5l3.5 3.5 6.5-7',2.6)],
 tick:[icS('M4.5 12.5l5 5 10-10.5',3.2),''],
 no:[icS('M5.5 5.5l13 13M18.5 5.5l-13 13',3.4),''],
 flask:['<path d="M9.5 2h5v1.5h-1V9l5.6 9.8A2.2 2.2 0 0 1 17.2 22H6.8a2.2 2.2 0 0 1-1.9-3.2L10.5 9V3.5h-1z"/>','<circle cx="13" cy="17.5" r="1.3"/><circle cx="10" cy="15" r=".9"/>'],
 arrow:['<path d="M3 10.5h11V5l8 7-8 7v-5.5H3z"/>',''],
 scale:['<rect x="11" y="4" width="2" height="15"/><rect x="6" y="19" width="12" height="2.5" rx="1"/><rect x="3" y="5" width="18" height="2" rx="1"/><path d="M2 14l3-6.5 3 6.5a3 3 0 0 1-6 0zM16 14l3-6.5 3 6.5a3 3 0 0 1-6 0z"/>',''],
 chat:['<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>','<circle cx="8" cy="10.5" r="1.3"/><circle cx="12" cy="10.5" r="1.3"/><circle cx="16" cy="10.5" r="1.3"/>'],
 ff:['<polygon points="2,5 11,12 2,19"/><polygon points="12,5 21,12 12,19"/>',''],
 star:['<polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"/>',''],
 card:['<rect x="4" y="2" width="16" height="20" rx="2.5"/>','<rect x="6.5" y="4.5" width="11" height="15" rx="1"/>','<polygon points="12,7 15.5,12 12,17 8.5,12"/>'],
 gift:['<rect x="3" y="8.5" width="18" height="4.5" rx="1"/><rect x="4.5" y="13" width="15" height="8.5" rx="1"/><path d="M12 8.5c-2-4.5-6.5-4.5-6.5-1.8S10 8.5 12 8.5c2 0 6.5.9 6.5-1.8S14 4 12 8.5z"/>','<rect x="11" y="8.5" width="2" height="13"/>']};
const FIC_EMO={trophy:'🏆🎉👑',medal:'🏅',news:'📰',clip:'📋📝',scout:'🔭',mag:'🔍',med:'🩹🩺',fire:'🔥',batt:'🔋',grow:'📈🌱',coin:'💰💸',ball:'⚾🌸',bat:'🏏',house:'🏠🏢🏛🏟🏋',pen:'✍🤝',cam:'📸',swap:'🔁🔄',glove:'🧤',angry:'😠😣😱',smile:'😄🙂',meh:'😐',rain:'🌧',cloud:'⛅',sun:'☀',moon:'🌙',warn:'⚠🚨',ban:'⛔🚫',burst:'💥💣',bolt:'⚡',clock:'⏱',globe:'🌏✈',person:'🤖👋',run:'🏃',cap:'🧢',jersey:'🎽',heart:'💪',target:'🎯',mail:'✉📨',gem:'💎',dice:'🎲',film:'🎬',lock:'🔒',unlock:'🔓',book:'📚',ok:'✅',tick:'✔👍',no:'❌',flask:'🧪',arrow:'➡➜',scale:'⚖',chat:'💬',ff:'⏩',star:'⭐✨🌈',gift:'🎁',card:'🃏'};
const FIC={};for(const k in FIC_EMO)for(const e of FIC_EMO[k])FIC[e]=k;
{let css='';for(const k in FIC_SRC){const [s,h,t]=FIC_SRC[k],svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="m"><g fill="#fff">${s}</g><g fill="#000">${h}</g><g fill="#fff">${t||''}</g></mask><rect width="24" height="24" fill="#000" mask="url(#m)"/></svg>`;
  css+=`.fic-${k}{-webkit-mask-image:url("data:image/svg+xml,${encodeURIComponent(svg)}");mask-image:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`}
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}
const ficEl=k=>{const i=document.createElement('i');i.className='fic fic-'+k;i.setAttribute('aria-hidden','true');return i};
const pxi=e=>{const k=FIC[[...e][0]];return k?`<i class="fic pxi fic-${k}" aria-hidden="true"></i>`:e};
// 화면에 들어온 글자 속 이모지를 아이콘으로(render·직접 플레이·문자 중계 모두): #app을 지켜보다 바뀐 글자만 바꿈
const FIC_RX=new RegExp('(['+[...Object.keys(FIC)].join('')+'])\\uFE0F?','gu'),FIC_T=new RegExp(FIC_RX.source,'u');
function ficText(t){if(!FIC_T.test(t.data))return;const p=t.parentNode;if(!p||p.closest&&p.closest('textarea,script,style,.nofic,.sit .ic,.itg .btn>i'))return;
  const f=document.createDocumentFragment();let last=0;t.data.replace(FIC_RX,(m,e,i)=>{if(i>last)f.appendChild(document.createTextNode(t.data.slice(last,i)));f.appendChild(ficEl(FIC[e]));last=i+m.length;return m});
  if(last<t.data.length)f.appendChild(document.createTextNode(t.data.slice(last)));p.replaceChild(f,t)}
function ficNode(n){if(n.nodeType===3)return ficText(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);a.forEach(ficText)}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')ficText(m.target);else m.addedNodes.forEach(ficNode)}}).observe(app,{childList:true,subtree:true,characterData:true});

// ---- 화면 연출용 도트 그림 (캔버스 → dataURL, 한 번 그린 건 캐시)
const hashS=s=>{let x=2166136261;for(const c of String(s)){x^=c.codePointAt(0);x=Math.imul(x,16777619)>>>0}return x};
// 이름으로 늘 같은 얼굴이 나오게: 해시 비트로 외형 고르기 (코치·직원 얼굴용)
function seedAp(s){const h=hashS(s),b=(n,m)=>Math.floor(h/n)%m;return {sk:[0,1,2,4][b(1,4)],hc:[0,0,1,5,6,7][b(4,6)],hs:b(24,8),ey:b(192,7),mo:b(1344,7),fc:[0,0,1,2,4][b(9408,5)],ac:b(47040,5)===0?[2,4,5][b(235200,3)]:0,bd:0,gl:false}}
const sceneC={};
const cnv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x,(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)}]};
// 밤 야구장 배경: 하늘 → 관중석 → 잔디 (여러 장면이 같이 쓴다)
function nightPark(x,f,W,H,gy,seed){for(let y=0;y<gy;y++){const k=y/gy;f(0,y,W,1,`rgb(${10+k*16|0},${14+k*18|0},${38+k*34|0})`)}
  for(let i=0;i<24;i++)f((i*41+seed*7)%W,(i*17)%Math.max(4,gy-22),1,1,'#ffffffaa');
  const sy=gy-16;f(0,sy,W,16,'#2c2a44');const cr=['#e5483e','#ffd23f','#3d8bff','#fff','#2ea55a','#ff8fd0'];for(let yy=sy+2;yy<gy-1;yy+=3)for(let xx=(yy%2)*2;xx<W;xx+=4)f(xx,yy,2,2,cr[(xx*7+yy*3+seed)%cr.length]+'bb');
  f(0,gy,W,H-gy,'#2f8a3e');for(let xx=0;xx<W;xx+=8)f(xx,gy,4,H-gy,'#38994a');f(0,gy,W,1,'#ffffff55')}
function digits(f,s,x0,y0,col,sc=1){String(s).split('').forEach((d,i)=>{const pat=DIG[d];if(!pat)return;for(let k=0;k<15;k++)if(pat[k]==='1')f(x0+i*4*sc+(k%3)*sc,y0+Math.floor(k/3)*sc,sc,sc,col)})}
// 시설 그림: 레벨이 오를수록 관중석·층수·나무가 늘어난다 (40×24)
function facPic(k,lv){const key='fac'+k+lv;if(sceneC[key])return sceneC[key];const [c,x,f]=cnv(40,24),O='#2a1d14',T=TEAMS[0];
  f(0,0,40,24,'#8fd3ff');f(0,17,40,7,'#3fa34d');f(0,17,40,1,'#2f8a3e');
  if(k==='stad'){const rows=1+lv;for(let r=0;r<rows;r++){const y=16-r*2,w=40-r*4;f(r*2,y,w,2,r%2?'#c9c3b8':'#e8e2d6');for(let xx=r*2+1;xx<r*2+w-1;xx+=3)f(xx,y,1,1,['#e5483e','#3d8bff','#ffd23f'][(xx+r)%3])}
    f(0,17,40,1,O);if(lv>=3){f(2,3,1,14,O);f(37,3,1,14,O);f(1,2,3,2,'#fff7cf');f(36,2,3,2,'#fff7cf')}if(lv>=5){f(4,16-rows*2,32,1,T.c1);f(6,15-rows*2,28,1,T.c1)}
    f(17,19,6,3,'#c98a4a');f(19,20,2,1,'#fff')}
  else if(k==='train'){const fl=Math.min(5,lv),bx=10,bw=20,top=17-fl*3-1;f(bx-1,top-1,bw+2,18-top,O);f(bx,top,bw,17-top,'#d9d2c4');f(bx,top,bw,2,T.c1);
    for(let i=0;i<fl;i++)for(let j=0;j<4;j++)f(bx+2+j*5,top+3+i*3,3,2,i<fl?'#fff3a8':'#556');f(bx+8,14,4,3,'#5a3414');
    if(lv>=2){f(32,13,6,1,O);f(31,12,2,3,O);f(37,12,2,3,O)}if(lv>=4){f(1,10,7,7,O);f(2,11,5,6,'#e8e2d6');f(2,11,5,1,T.c1)}}
  else{const tr=lv+1;for(let i=0;i<tr;i++){const tx=2+i*6;if(tx>34)break;f(tx+1,13,1,4,'#6b4a2a');f(tx,9,3,4,'#2e8f4e');f(tx+1,8,1,1,'#2e8f4e')}
    f(14,17,12,5,'#c98a4a');f(19,19,2,1,'#fff');if(lv>=3){f(27,11,10,6,O);f(28,12,8,5,'#f2e6cf');f(28,12,8,1,T.c1);f(31,14,2,3,'#5a3414')}
    for(let i=0;i<Math.min(lv,4);i++){const kx=6+i*7;f(kx,15,2,2,SKIN[i%4]);f(kx,17,2,2,T.c1)}}
  return sceneC[key]=c.toDataURL()}
// 뉴스 1면 사진(입단 기사가 아닐 때): 기사에 나온 팀의 선수가 밤 경기장에 선 장면. 연패는 비, 1위·연승은 환호
function newsPhoto(n){const key='np'+n.id+n.t;if(sceneC[key])return sceneC[key];const [c,x,f]=cnv(96,56);
  let t=TEAMS.findIndex(T=>n.t.includes(T.ab));if(t<0)t=0;const T=TEAMS[t],k=FIC[[...(n.ic||' ')][0]]||'';
  nightPark(x,f,96,56,40,hashS(n.t)%7);
  // 전광판
  f(4,4,30,14,'#111');f(5,5,28,12,'#1d1d2a');f(5,5,28,3,T.c1);digits(f,n.t.match(/\d+/)?.[0]||String(t+1),8,10,'#ffd23f');
  const a=avatarCanvas(seedAp(n.t),T.c1,T.c2,false,false);x.drawImage(a,0,0,20,24,52,8,40,48);
  if(k==='rain'){x.globalAlpha=.35;f(0,0,96,56,'#1a2440');x.globalAlpha=1;for(let i=0;i<40;i++){const rx=(i*23)%96,ry=(i*37)%52;f(rx,ry,1,3,'#9fb6ff')}}
  else if(k==='trophy'||k==='fire'||k==='burst'){const cf=['#ffd23f','#fff',T.c1,T.c2,'#ff8fd0'];for(let i=0;i<38;i++)f((i*29+3)%96,(i*13)%40,i%3?1:2,1,cf[i%cf.length])}
  return sceneC[key]=c.toDataURL()}
// 은퇴식 사진: 홈 구장 밤, 꽃다발을 든 선수. 영구결번이면 뒤편에 등번호 유니폼이 걸린다
function retirePhoto(p,rn){const key='rt'+p.id+(rn?'r':'');if(sceneC[key])return sceneC[key];const [c,x,f]=cnv(120,72),T=TEAMS[0],O='#2a1d14';
  nightPark(x,f,120,72,54,p.num||1);
  x.globalAlpha=.22;x.fillStyle='#fff7cf';x.beginPath();x.moveTo(50,0);x.lineTo(70,0);x.lineTo(92,64);x.lineTo(28,64);x.fill();x.globalAlpha=1;
  if(rn){const L=8,y=10;f(L-1,y-1,26,24,O);f(L,y,24,22,'#fafafa');f(L,y,24,3,T.c1);f(L+9,y-1,6,2,T.c1);digits(f,String(p.num).slice(-2),L+(String(p.num).length>1?6:10),y+7,T.c1,2);f(L+11,y-4,2,3,'#ccc')}
  const a=avatarCanvas(p.ap,T.c1,T.c2,false,false);x.drawImage(a,0,0,20,24,40,14,40,48);   // 은퇴식은 글러브·포수 장비 없이 유니폼만
  // 꽃다발: 선수 왼손(화면 왼쪽, 손 위치 x44~47 y48~51)에 쥔 포장지 고깔 + 장미·데이지·안개꽃
  const sk=SKIN[p.ap.sk]||'#f1c49a',hx=44,hy=48;
  f(hx,hy+4,4,4,'#2e8f4e');f(hx+1,hy+4,1,4,'#4fb36a');f(hx,hy+8,4,1,O);                              // 손 아래로 나온 줄기 끝
  for(let y=34;y<=hy+3;y++){const k=(y-34)/(hy+3-34),w=Math.round(15-k*11),cx=Math.round(42+k*3.5),l=cx-(w>>1);   // 고깔 포장지
    f(l-1,y,w+2,1,O);f(l,y,w,1,'#f7cfe0');f(l,y,1,1,'#e7a6c3');f(l+w-1,y,1,1,'#d98fb0');if(w>6)f(l+(w>>1),y,1,1,'#fbe3ee')}
  f(hx-1,hy-3,6,2,'#e5483e');f(hx-3,hy-4,3,3,'#e5483e');f(hx+4,hy-4,3,3,'#e5483e');f(hx-2,hy-3,1,1,'#ff8a80');f(hx+5,hy-3,1,1,'#ff8a80');f(hx,hy-1,1,3,'#c0392b');f(hx+3,hy-1,1,3,'#c0392b');   // 리본
  const lf=[[33,33],[49,32],[35,28],[47,27],[40,25]];for(const [lx,ly] of lf){f(lx,ly,3,2,'#2e8f4e');f(lx+1,ly,1,1,'#5cc27a')}           // 잎
  const rose=(rx,ry,c,d)=>{f(rx,ry,4,4,O);f(rx,ry,4,4,c);f(rx+1,ry+1,2,2,d);f(rx+1,ry,1,1,'#ffffff66');f(rx+2,ry+2,1,1,c)};
  const daisy=(dx,dy)=>{f(dx+1,dy,1,1,'#fff');f(dx,dy+1,3,1,'#fff');f(dx+1,dy+2,1,1,'#fff');f(dx+1,dy+1,1,1,'#ffd23f')};
  rose(36,29,'#e5483e','#9e2530');rose(41,27,'#ff8fd0','#d0508f');rose(45,30,'#ffd23f','#d99a1c');rose(39,31,'#ff6b6b','#b83240');rose(43,32,'#ff8fd0','#c0407e');
  daisy(34,32);daisy(48,29);daisy(37,26);daisy(44,25);
  for(const [gx,gy] of [[35,27],[46,26],[49,34],[33,30],[42,24],[38,24],[47,33]])f(gx,gy,1,1,'#fffaf0');                         // 안개꽃
  f(hx-1,hy-1,6,5,O);f(hx,hy,4,3,sk);f(hx,hy+2,4,1,'#00000022');f(hx+4,hy,1,2,sk);f(hx-1,hy+1,1,1,sk);                              // 꽃다발을 감싸 쥔 손
  f(hx+1,hy-1,2,1,'#fafafa');
  const cf=['#ffd23f','#ffffff','#ff8fd0',T.c1];for(let i=0;i<30;i++)f((i*31+5)%120,(i*11)%46,1,1,cf[i%4]);
  return sceneC[key]=c.toDataURL()}
// 드래프트 지명식 사진: 구단 색 배경막 + 단상, 지명된 신인들이 우리 모자를 쓰고 선다
function draftPhoto(ps,yr){const key='dr'+yr+ps.map(p=>p.id).join(',');if(sceneC[key])return sceneC[key];const n=Math.max(1,ps.length),sc=n<=3?2:1,W=Math.max(120,n*22*sc+16),H=72;const [c,x,f]=cnv(W,H),T=TEAMS[0];
  for(let y=0;y<H;y++){const k=y/H;f(0,y,W,1,`rgb(${14+k*10|0},${16+k*10|0},${42+k*22|0})`)}
  x.globalAlpha=.4;for(let xx=0;xx<W;xx+=12)f(xx,6,6,40,T.c1);x.globalAlpha=.2;for(let xx=6;xx<W;xx+=12)f(xx,6,6,40,T.c2);x.globalAlpha=1;
  f(W/2-28|0,4,56,9,'#111');f(W/2-27|0,5,54,7,T.c1);digits(f,String(yr),W/2-7|0,6,T.c2);
  f(0,58,W,14,'#3a2a1e');f(0,58,W,2,'#ffd23f');
  if(!ps.length){f(W/2-10|0,46,20,12,'#5a3414');f(W/2-9|0,47,18,2,'#ffd23f');return sceneC[key]=c.toDataURL()}
  const tot=ps.length*20*sc+(ps.length-1)*2*sc,x0=(W-tot)/2|0;
  ps.forEach((p,i)=>{const a=avatarCanvas(p.ap,T.c1,T.c2,isP(p),p.pos==='C');x.drawImage(a,0,0,20,24,x0+i*22*sc,58-24*sc+2,20*sc,24*sc)});
  for(let i=0;i<20;i++)f((i*37+3)%W,(i*7)%30+14,1,1,'#fff');
  return sceneC[key]=c.toDataURL()}
// 메일 보낸 사람 얼굴: 우리 선수면 그 선수, 직함+이름이면 코치·직원 얼굴, 부서(…실·사무국·미디어)면 도트 아이콘
function mailFace(m){const from=m.from||'',p=Object.values(G.P).find(q=>q.nm===from&&q.t>=0);if(p)return `<img class="mf" src="${av(p)}" alt="">`;
  const tk=from.split(' '),nm=tk[tk.length-1];if(tk.length>1&&/^[가-힣]{2,4}$/.test(nm)&&!/(실|국|부|회|팀|디어)$/.test(nm)){const key='mf'+from;if(!sceneC[key]){const T=TEAMS[0];sceneC[key]=avatarCanvas(seedAp(from),T.c1,T.c2,false,false).toDataURL()}return `<img class="mf" src="${sceneC[key]}" alt="">`}
  return pxi(m.ic)}

// 선수 카드: 티어 배경 + 구단 색 이름판 + 큰 등번호 + 수상 표시
function pCard(p){const T=p.t>=0?TEAMS[p.t]:{c1:'#6b6b78',c2:'#ffffff'},aw=p.aw||{},n=Object.values(aw).reduce((a,b)=>a+b,0);
  return `<div class="pcd"><img class="av${tierC(p)}" src="${av(p)}" alt=""><div class="pcp" style="background:${T.c1};color:${T.c2}"><span class="px">#${p.num??'-'}</span><small>${PSHORT[p.pos]}</small></div>${n?`<span class="pca" title="수상 ${n}회">${pxi('🏆')}<b>${n}</b></span>`:''}</div>`}
// ---- 허브
const ICON={
 home:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M5 1h1v1h1v1h1v1h1v1h1v1H9v4H6V7H5v3H2V6H1V5h1V4h1V3h1V2h1z"/></svg>',
 squad:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M3 1h2v1h1v2H5v1H3V4H2V2h1zM7 2h2v1h1v2H9v1H7V5H6V3h1zM2 6h4v1h1v3H1V7h1zM7 7h3v3H8V8H7z"/></svg>',
 sched:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M1 2h9v8H1zM2 4v5h7V4zM3 1h1v2H3zM7 1h1v2H7zM3 5h1v1H3zM5 5h1v1H5zM7 5h1v1H7zM3 7h1v1H3zM5 7h1v1H5z"/></svg>',
 table:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M1 6h3v4H1zM4 2h3v8H4zM7 4h3v6H7z"/></svg>',
 xfer:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M1 3h6V1l3 3-3 3V5H1zM10 8H4v2L1 7l3-3v2h6z"/></svg>',
 club:'<svg viewBox="0 0 11 11"><path fill="currentColor" d="M2 1h7v5H8v1H7v1H6v1H5V8H4V7H3V6H2zM4 3v2h3V3z"/></svg>'
};
function vHub(){
  const un=G.mail.filter(m=>(m.acts&&!m.done)||(m.req&&!m.rd)).length,off=G.phase==='off',post=G.phase==='post',r=off||post?-1:roundOn(G.day),gday=r>=0&&!G.sched[r].done;
  shopInit();
  const body={xfer:tXfer,shop:tShop,home:tHome,squad:tSquad,player:tPlayer,sched:tSched,table:tTable,stats:tStats,club:tClub,mail:tMail,team:tTeam,trade:tTrade,records:tRecords,news:tNews}[V.tab]();
  const tabs=[['home',off?'오프시즌':'홈'],['squad','선수단'],['xfer','이적'],['sched','일정'],['table','순위'],['club','구단']];
  const cur=V.tab==='player'?(V.from||'squad'):V.tab==='mail'?'home':V.tab==='trade'?'xfer':['team','records','stats'].includes(V.tab)?'table':V.tab==='shop'?'club':V.tab;
  const btn=post?'다음 경기 ▶':off?(G.off.step>=5?'개막 ▶':'다음 단계 ▶'):gday?'경기 ▶':'계속 ▶';
  const dis=false;
  return `<header class="top"><div class="cl">${badge(0)}<div><b>${CN()}</b><small>${G.year} · ${off?'오프시즌':[rankT(0),post?'':rec(0)].filter(Boolean).join(' · ')}</small></div></div>
  <div class="dt">${post?'포스트시즌':off?OFFSTEP[G.off.step]:fD(G.day)}<br><small style="color:#c9d2ff">${won(G.money)}</small> <small data-tab="shop" style="color:#9fe8ff;cursor:pointer">💎${G.gem||0}</small></div>
  <button class="btn${gday||off||post?' g':''}" data-a="cont" ${dis?'disabled':''}>${btn}</button></header>
  <main class="main">${body}</main>
  <nav class="nav">${tabs.map(([k,l])=>`<button data-tab="${k}" aria-current="${cur===k}">${ICON[k]}${l}${k==='home'&&un?`<span class="nb">${un}</span>`:''}</button>`).join('')}</nav>`;
}
function matchCard(r,title){
  if(r<0)return '';
  const m=ourM(r),home=m.h===0,op=home?m.a:m.h;
  const sp=t=>G.P[startSP(G.teams[t])];
  let hw=0,hl=0,hd=0;G.sched.forEach(rd=>rd.done&&rd.ms.forEach(x=>{if(x.res&&((x.h===0&&x.a===op)||(x.a===0&&x.h===op))){const us=x.h===0?x.res.h:x.res.a,th=x.h===0?x.res.a:x.res.h;if(us>th)hw++;else if(us<th)hl++;else hd++}}));
  const side=(t,mine)=>{const p=sp(t);return `<div class="tm"${mine?'':` data-team="${t}" style="cursor:pointer"`}>${badge(t,1)}<span>${mine?CK():TEAMS[t].ab}</span><small>${rec(t)}</small>${p?`<img class="msp${mine?'':' flip'}" src="${av(p)}" alt=""><small class="mspn">${esc(p.nm)} · ERA ${era(p.s)}</small>`:''}</div>`};
  return `<section class="pn mcard"><h3>${title}<small>${fD(G.sched[r].day)} · ${home?'홈':'원정'} · 18:30</small></h3>
  <div class="nm">${side(0,1)}<div class="vs px">VS</div>${side(op,0)}</div><p class="mh2h">예고 선발 · 상대 전적 ${wlT(hw,hl,hd)}</p></section>`;
}
// 최신 메일이 위(G.mail은 unshift로 최신이 앞)
// 하드 모드 초대장: 1위 시즌 기록·바뀌는 점·서명을 편지지 모양으로(m.hm = 1위 시즌 목록)
function hardLetter(m){return `<div class="hml"><div class="hmh"><span class="hms">🔥</span><small>PIXEL LEAGUE</small><b>하드 모드 초대장</b></div>
  <div class="mbody">${esc(m.body)}</div>
  <div class="hmy">${m.hm.map(h=>`<div><span>🏆</span><b>${h.y} 시즌</b><small>정규시즌 1위 · ${wlT(h.w,h.l,h.d)}</small></div>`).join('')}</div>
  <h4>하드 모드에서 바뀌는 점</h4><ul><li>다른 구단 선수들의 능력치가 올라감</li><li>새로 들어오는 선수·신인의 수준이 높아짐</li><li>다른 구단 샐러리캡이 늘어남</li></ul><div class="hmp"><span>💰</span><div><b>도전 축하금 ${won(HARD_PRIZE)}</b><small>하드 모드로 옮기는 날 바로 지급</small></div></div>
  <p class="hmw">한 번 옮기면 되돌릴 수 없어요</p>
  <div class="hmsig"><small>픽셀리그 총재</small><b>Pixel League</b></div>
  ${G.hard?'':`<button class="btn g" data-csub="fac" style="width:100%">하드 모드 보러 가기</button>`}</div>`}
function mailVis(){const l=G.mail.slice();return V.mailUn?l.filter(m=>!m.rd):l}
function mailList(){const un=G.mail.filter(m=>!m.rd).length,list=mailVis(),n=V.mailN||3;
  return `<section class="pn"><h3>받은 메일<small data-mf="1" style="cursor:pointer;text-decoration:underline">${V.mailUn?'전체 보기':`${un}개 안 읽음`}</small>${un?'<small data-a="mailall" style="cursor:pointer;text-decoration:underline;margin-left:10px">모두 읽음</small>':''}</h3>${V.mailUn&&!list.length?'<p class="muted" style="margin:0;font-size:14px">안 읽은 메일이 없어요</p>':''}<div class="mail">${list.slice(0,n).map(m=>`<button class="${m.rd?'':'un'}" data-mail="${m.id}"><span class="ic">${mailFace(m)}</span><span><b>${m.acts&&!m.done?'<span class="mtag q">답변</span>':''}${m.req&&!m.rd?`<span class="mtag">필독</span>${esc(m.sub.replace(/^\[필독\] /,''))}`:esc(m.sub)}</b><small>${esc(m.from)}</small></span><small>${m.y!==G.year?m.y+' ':''}${fDs(m.day,m.y)}</small></button>`).join('')}</div>${list.length>n?`<button class="btn w" data-mmore="1" style="width:100%;margin-top:8px">더 보기 (${list.length-n}개)</button>`:''}</section>`}
function tHome(){
  if(G.phase==='off')return tOff();
  if(G.phase==='post')return tPost();
  const tm=G.teams[0],nx=nextOur();
  const form=tm.form.slice(-5).map(r=>`<i class="f${r}" title="${r==='W'?'승':r==='L'?'패':'무'}"></i>`).join('')||'<span class="muted" style="font-size:13px">아직 경기가 없어요</span>';
  const ng=GOALS.filter(g=>!G.goals[g[0]]).slice(0,2);
  return `${matchCard(nx,'다음 경기')}
  <section class="pn"><h3>시즌 현황<small>${G.year}</small></h3><div class="kv"><div><b>${rankT(0)||'-'}</b><small>순위</small></div><div><b>${tm.w}-${tm.l}${tm.d?'-'+tm.d:''}</b><small>승-패${tm.d?'-무':''}</small></div><div><b>${tm.rs-tm.ra>0?'+':''}${tm.rs-tm.ra}</b><small>득실차</small></div></div>
  <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="muted" style="font-size:13px">최근 5경기</span><div class="form">${form}</div></div>
  <div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">팬 열기</span><span>${Math.round(G.fans)} / 100${G.lastAtt?` · 최근 관중 ${G.lastAtt.toLocaleString()}명`:''}</span></div><div class="meter"><i style="width:${G.fans}%"></i></div></div></section>
  <section class="pn"><h3>팀 케미<small>${(G.chem??50)>=65?'최고의 분위기':(G.chem??50)>=45?'무난함':'삐걱거림'}</small></h3><div class="meter"><i style="width:${G.chem??50}%;background:${(G.chem??50)>=65?'#2ea55a':(G.chem??50)>=45?'#e0a12a':'#e5483e'}"></i></div>
  <p class="muted" style="font-size:12px;margin:6px 0 0">${G.chemParts?Object.entries(G.chemParts).filter(([,v])=>v).map(([k,v])=>`${k} ${v>0?'+':''}${v}`).join(' · '):'매주 계산돼요'} · 높으면 타격·투구가 조금씩 좋아져요</p></section>
  ${(()=>{const ps=tm.ids.map(i=>G.P[i]),inj=ps.filter(injured),tired=tm.lu.map(x=>G.P[x.id]).filter(p=>p&&!injured(p)&&(p.cond??90)<55);
    return inj.length||tired.length?`<section class="pn"><h3>선수단 상태<small data-tab="squad" style="cursor:pointer;text-decoration:underline">선수단</small></h3>${inj.map(p=>`<div class="goal" data-p="${p.id}" style="cursor:pointer"><span>${pxi('🩹')}</span><div><b>${esc(p.nm)} <small>${PSHORT[p.pos]}</small></b><small>${p.inj.nm} · 복귀까지 ${p.inj.d}일</small></div></div>`).join('')}${tired.map(p=>`<div class="goal" data-p="${p.id}" style="cursor:pointer"><span>${pxi('🔋')}</span><div><b>${esc(p.nm)} <small>${PSHORT[p.pos]}</small></b><small>체력 ${Math.round(p.cond)} · 며칠 쉬게 하면 회복돼요</small></div></div>`).join('')}</section>`:''})()}
  ${ng.length?`<section class="pn"><h3>다음 구단 목표<small data-csub="goal" style="cursor:pointer;text-decoration:underline">전체 보기</small></h3>${ng.map(g=>`<div class="goal"><span>${pxi('🎯')}</span><div><b>${g[1]}</b><small>${g[2]} · 보상 ${g[4][0]?won(g[4][0])+' · ':''}팬 +${g[4][1]}</small></div></div>`).join('')}</section>`:''}
  ${wkPanel()}${newsPanel(4)}${mailList()}`;
}
function mailCmp(m){const a=m.acts&&m.acts.find(x=>x.k==='tradeAcc');if(!a)return '';const ours=G.P[a.pid2],them=G.P[a.pid];if(!ours||!them)return '';
  scInit();const S=G.sc2,job=S.jobs.find(j=>j.id===them.id),seen=them.sc&&them.sc.lv>=S.lv&&them.sc.y===G.year;
  const tip=job?`<span class="cchk on">🔭</span><span>${esc(them.nm)} 스카우팅 중 · ${job.ready<0?'다음 단계에서':Math.max(0,job.ready-G.day)+'일 뒤'} 리포트 도착</span>`
    :seen?`<span class="cchk on">✔</span><span>스카우팅 완료 · 잠재력 ${them.potRev?them.pot:Math.round(potView(them))} (선수 정보에서 자세히)</span>`
    :`<span>스카우터를 보내 잠재력을 확인해 보세요</span><button class="cchk" data-scout="${them.id}" aria-label="${esc(them.nm)} 스카우팅 보내기" ${S.jobs.length>=SC_MAN?'disabled':''}>✔</button>`;
  return `<div class="mcmp"><div class="muted" style="font-size:13px;margin-bottom:6px">⚖️ 우리 선수 ↔ 제안 선수 비교 <small>(상대 선수 세부 능력치는 스카우팅만큼만 보여요)</small></div>${cmpGrid(ours,them,true)}
    <div class="ctip"><b>💬 코치의 한마디 :</b> ${tip}</div></div>`}
function tMail(){
  const m=G.mail.find(x=>x.id==V.mail);if(!m)return '';
  const acts=m.acts?(m.done?`<p class="chip" style="margin-top:12px">${/^무효/.test(m.done)?'':'선택함: '}${esc(m.done)}</p>`:`<div class="ctl" style="margin-top:14px">${m.acts.map((a,i)=>`<button class="btn${i?' w':' g'}" data-act="${i}">${esc(a.lb)}</button>`).join('')}</div>`):'';
  const seq=(V.mailSeq||[]).filter(id=>G.mail.some(x=>x.id==id)),ix=seq.findIndex(id=>id==m.id),pv=ix>0?seq[ix-1]:null,nx=ix>=0&&ix<seq.length-1?seq[ix+1]:null;
  return `<div style="display:flex;gap:8px;align-items:center;white-space:nowrap"><button class="btn w" data-tab="home">← 메일함</button><span style="flex:1"></span>${ix>=0?`<button class="btn w" data-mnav="${pv}" ${pv?'':'disabled'}>‹ 이전</button><span class="muted" style="font-size:13px">${ix+1} / ${seq.length}</span><button class="btn w" data-mnav="${nx}" ${nx?'':'disabled'}>다음 ›</button>`:''}</div>
  <section class="pn" id="mailv"><div style="display:flex;gap:10px;align-items:center"><span class="mail"><span class="ic">${mailFace(m)}</span></span><div><b style="font-weight:400;font-size:18px">${esc(m.sub)}</b><div class="muted" style="font-size:13px">${esc(m.from)} · ${m.y} ${fD(m.day,m.y)}</div></div></div>
  ${m.hm?hardLetter(m):`<div class="mbody" style="margin-top:12px">${esc(m.body)}</div>`}${mailCmp(m)}${m.rv?`<div class="mrv">${awardStage(m.rv,AWN)}${ggStage(m.rv)}</div>`:''}${acts}${m.req&&G.phase==='off'&&G.off.step===2?'<button class="btn g" data-tab="home" style="width:100%;margin-top:12px">재계약 화면으로</button>':''}</section>`;
}
const posT=p=>`<span class="pos ${PCLS(p)}">${PSHORT[p]}</span>`;
const avg=s=>s.ab?(s.h/s.ab).toFixed(3).replace(/^0/,''):'.000';
const era=s=>s.outs?(s.er*27/s.outs).toFixed(2):'-.--';
const ip=o=>`${Math.floor(o/3)}${o%3?'.'+o%3:''}`;
function plRow(p,extra){return `<button data-p="${p.id}"><img class="av${tierC(p)}" src="${av(p)}" alt=""><span><b>${esc(p.nm)}</b><span class="ovn" style="color:${acol(ovr(p))}">${ovr(p)}</span>${p.flag?' '+p.flag:''}${p.potRev?` <small style="color:${acol(p.pot)}">🔍${p.pot}</small>`:''}${p.t===0?' <span title="사기 '+moodT(p.mor)+'">'+moodI(p.mor)+'</span>':''}${injured(p)?' 🩹':''}<span class="sub">${posT(p.pos)}${p.age}세${p.num?' · #'+p.num:''}${p.t===0?` · 체력 ${Math.round(p.cond??90)}`:''}${injured(p)?` · ${p.inj.nm} ${p.inj.d}일`:''}${extra?' · '+extra:''}</span></span>${p.t===-1?'':`<span class="r"><span class="sub">${isP(p)?`ERA ${era(p.s)} · ${p.s.w||0}승`:`${avg(p.s)} · ${p.s.hr||0}HR`}</span></span>`}</button>`}   // 드래프트 후보(t=-1)는 기록이 없어 칸을 비움
// 선수단 정렬: [칩 글자, 비교 함수] — 같으면 종합 능력순
function tSquad(){
  const seg=`<div class="seg">${[['bat','야수'],['pit','투수'],['lu','라인업']].map(([k,l])=>`<button data-sq="${k}" aria-pressed="${V.sq===k||(k==='lu'&&V.sq==='lued')}">${l}</button>`).join('')}</div>`;
  if(V.sq==='lu')return seg+tLineupField();
  if(V.sq==='lued')return seg+`<button class="btn w" data-sq="lu" style="margin-bottom:8px">← 라인업 보기</button>`+tLineup();
  const ps=G.teams[0].ids.map(i=>G.P[i]).filter(p=>V.sq==='pit'?isP(p):!isP(p)).sort((a,b)=>ovr(b)-ovr(a));
  return seg+`<section class="pn"><h3>${V.sq==='pit'?'투수':'야수'} ${ps.length}명<small>전체 ${G.teams[0].ids.length}/${ROS_MAX}명 <button class="chip" data-a="torel" style="cursor:pointer;margin-left:4px">방출</button></small></h3><div class="pl">${ps.map(p=>plRow(p,'')).join('')}</div></section>`;
}
// 라인업 필드 보기: 수비 위치에 카드, 후보·투수진은 아래 줄. 카드를 누르면 선수 정보
const LUPOS={CF:[180,92],LF:[62,162],RF:[298,162],SS:[126,232],'2B':[234,232],'3B':[90,322],'1B':[270,322],C:[180,420],DH:[310,420],SP:[180,330]};   // 야구장(360×470) 좌표: 카드 중심
const fpos=k=>{const q=LUPOS[k]||LUPOS.DH;return `left:${(q[0]/360*100).toFixed(2)}%;top:${(q[1]/470*100).toFixed(2)}%`};
const FIELD_SVG=`<svg class="fsvg" viewBox="0 0 360 470" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="mow" width="40" height="470" patternUnits="userSpaceOnUse"><rect width="20" height="470" fill="#4fae55"/><rect x="20" width="20" height="470" fill="#45a14c"/></pattern></defs>
<rect width="360" height="470" fill="#2c5f34"/><rect width="360" height="26" fill="#1f3d27"/>
<path d="M180 412 L-95 137 A390 390 0 0 1 455 137 Z" fill="#b8804a"/><path d="M180 412 L-82 150 A372 372 0 0 1 442 150 Z" fill="url(#mow)"/>
<path d="M180 412 L52 284 A182 182 0 0 1 308 284 Z" fill="#c98a52"/><path d="M180 396 L254 322 L180 248 L106 322 Z" fill="#4fae55"/>
<circle cx="180" cy="412" r="26" fill="#c98a52"/><circle cx="180" cy="326" r="13" fill="#c98a52"/><rect x="175" y="324" width="10" height="3" fill="#fff"/>
<path d="M180 412 L-82 150 M180 412 L442 150" stroke="#fff" stroke-width="2.5"/><path d="M180 412 L270 322 L180 232 L90 322 Z" fill="none" stroke="#fff8" stroke-width="1.5"/>
<g fill="#fff" stroke="#2a1d14" stroke-width="1"><rect x="264" y="316" width="11" height="11" transform="rotate(45 270 322)"/><rect x="174" y="226" width="11" height="11" transform="rotate(45 180 232)"/><rect x="84" y="316" width="11" height="11" transform="rotate(45 90 322)"/><path d="M173 407 h14 v6 l-7 6 l-7 -6 Z"/></g></svg>`;
function fcard(p,pos,ord,style,sk){const c=Math.round(p.cond??90),o=ovr(p),rl=isP(p)&&p.t===0&&sk&&sk[0]!=='s'?pRole(p):null,rp=rl?rolePen(p,rl):0,pen=ord&&sk&&sk[0]==='l'?posPen(p,pos):rp;
  const RN={start:'선발',pen:'불펜',cl:'마무리'};
  const warn=rp?`<span class="fwarn" data-a="posw" data-v="${esc(`${p.nm}${jo(p.nm,'은','는')} 원래 ${PNAME[p.pos]}인데 지금 ${RN[rl]}${ro(RN[rl])} 나서요. 익숙하지 않은 보직이라 오버롤이 ${rp} 떨어져요 (${o} → ${o-rp}). 구위·제구가 조금 약해져요.`)}">⚠</span>`:pen?`<span class="fwarn" data-a="posw" data-v="${esc(`${p.nm}${jo(p.nm,'은','는')} 원래 ${PNAME[p.pos]}인데 지금 ${PNAME[pos]}${ro(PNAME[pos])} 뛰고 있어요. 익숙하지 않은 자리라 오버롤이 ${pen} 떨어져요 (${o} → ${o-pen}). 수비 범위·포구·송구가 약해져요.`)}">⚠</span>`:'';
  return `<button class="fcard${tierC(p)}${injured(p)?' inj':''}" data-p="${p.id}"${sk?` data-sk="${sk}"`:''}${style?` style="${style}"`:''}>${warn}<b class="fov"${pen?' style="color:#ffb347"':''}>${o-pen}</b><span class="fps">${PSHORT[pos]||pos}</span><img class="av" src="${av(p)}" alt="" draggable="false"><span class="fnm${p.nm.length>4?' l5':p.nm.length>3?' l4':''}">${ord?ord+'. ':''}${esc(p.nm)}</span>${injured(p)?'<span class="fij">🩹</span>':''}<i class="fcb"><b style="width:${c}%;background:${c<45?'#e5483e':c<70?'#e0a12a':'#2ea55a'}"></b></i></button>`}
function tLineupField(){const tm=G.teams[0],pv=V.luv==='pit';
  const top=`<div class="lutop"><button class="btn w" data-sq="lued">📋 ${pv?'로테이션 / 불펜 교체':'타순 / 후보 교체'}</button><button class="btn g" data-a="rest">🔄 자동 교체</button></div>
  <div class="seg luseg"><button data-luv="bat" aria-pressed="${!pv}">🏏 타자</button><button data-luv="pit" aria-pressed="${pv}">⚾ 투수</button></div>
  <p class="muted" style="font-size:12px;margin:4px 2px 8px">카드를 누르면 선수 정보 · 꾹 눌러 끌어다 놓으면 자리 교체</p>`;
  if(!pv){const inLu=new Set(tm.lu.map(x=>x.id));
    const bench=tm.ids.map(i=>G.P[i]).filter(p=>!isP(p)&&!inLu.has(p.id)).sort((a,b)=>ovr(b)-ovr(a));
    const sp=G.P[startSP(tm)];
    const avgO=tm.lu.length?(tm.lu.reduce((a,x)=>a+ovr(G.P[x.id]),0)/tm.lu.length).toFixed(1):'-';
    return top+`<section class="pn" style="padding:8px"><h3 style="margin:2px 6px 8px">선발 라인업<small>야수 평균 ${avgO}</small></h3>
    <div class="lufield">${FIELD_SVG}${tm.lu.map((x,i)=>fcard(G.P[x.id],x.pos,i+1,fpos(x.pos),'l'+i)).join('')}${sp?fcard(sp,'SP',0,fpos('SP')):''}</div>
    <div class="fsec">벤치</div><div class="frow">${bench.map(p=>fcard(p,p.pos,0,'','b'+p.id)).join('')||'<span class="muted">없음</span>'}</div></section>`}
  penFill(tm);const inRot=new Set([...tm.rotn,...tm.pen,tm.cl]),spare=tm.ids.map(i=>G.P[i]).filter(p=>isP(p)&&!inRot.has(p.id)).sort((a,b)=>ovr(b)-ovr(a));
  const sp=startSP(tm),nx=tm.rotn.indexOf(sp);
  return top+`<section class="pn bpen" style="padding:8px"><h3 style="margin:2px 6px 8px">투수진<small>다음 등판: ${G.P[sp]?esc(G.P[sp].nm):'-'}</small></h3>
  <div class="fsec">선발 로테이션</div><div class="rotrow">${tm.rotn.map((id,i)=>`<div class="slot"><span class="slab${i===nx?' nx':''}">${i+1}선발</span>${fcard(G.P[id],'SP',0,'','r'+i)}</div>`).join('')}</div>
  ${(()=>{const [w,c]=penSplit(tm),col=(key,t,from,to,lb)=>`<div class="pcol"><div class="phd ${key}" data-sk="g${key}">${t}</div>${tm.pen.slice(from,to).map((id,j)=>`<div class="slot"><span class="slab">${lb} ${j+1}번</span>${fcard(G.P[id],'RP',0,'','p'+(from+j))}</div>`).join('')}</div>`;
    return `<div class="pencols">${col('W','필승조',0,w,'필승조')}${col('C','추격조',w,w+c,'추격조')}${col('L','롱릴리프',w+c,tm.pen.length,'롱')}<div class="pcol"><div class="phd K">마무리</div>${G.P[tm.cl]?`<div class="slot"><span class="slab">마무리</span>${fcard(G.P[tm.cl],'CL',0,'','cl')}</div>`:''}</div></div>`})()}
  ${spare.length?`<div class="fsec">엔트리 제외</div><div class="fgrid">${spare.map(p=>fcard(p,p.pos,0,'','s'+p.id)).join('')}</div>`:''}</section>`}
// ---- 라인업 카드 드래그로 자리 바꾸기 (마우스는 끌면 바로, 터치는 꾹 눌러서)
(function(){let st=null,ghost=null,over=null,noClick=false;
  const clear=()=>{if(ghost)ghost.remove();ghost=null;if(over)over.classList.remove('dropon');over=null;if(st&&st.el)st.el.classList.remove('dragsrc');st=null};
  const begin=()=>{if(!st)return;st.on=true;const r=st.el.getBoundingClientRect();ghost=st.el.cloneNode(true);ghost.classList.add('ghost');
    Object.assign(ghost.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',transform:'scale(1.12)',pointerEvents:'none',zIndex:999,margin:0});
    document.body.appendChild(ghost);st.el.classList.add('dragsrc');st.ox=st.x-r.left;st.oy=st.y-r.top;if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}};
  document.addEventListener('pointerdown',e=>{const el=e.target.closest('.fcard[data-sk]');if(!el)return;
    st={el,x:e.clientX,y:e.clientY,on:false,id:e.pointerId,t:e.pointerType==='mouse'?null:setTimeout(begin,260)}});
  document.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
    if(!st.on){if(Math.hypot(dx,dy)>8){if(e.pointerType==='mouse')begin();else{clearTimeout(st.t);st=null}}return}
    ghost.style.left=(e.clientX-st.ox)+'px';ghost.style.top=(e.clientY-st.oy)+'px';
    const t=document.elementFromPoint(e.clientX,e.clientY),tc=t&&t.closest('.fcard[data-sk],.fsec[data-sk],.phd[data-sk]');
    if(over!==tc){if(over)over.classList.remove('dropon');over=tc&&tc!==st.el?tc:null;if(over)over.classList.add('dropon')}});
  document.addEventListener('touchmove',e=>{if(st&&st.on)e.preventDefault()},{passive:false});
  const end=e=>{if(!st)return;clearTimeout(st.t);if(!st.on){st=null;return}
    noClick=true;setTimeout(()=>noClick=false,50);const a=st.el.dataset.sk,b=over&&over.dataset.sk;clear();
    if(b&&a!==b){if(dragSwap(a,b)){save();const y=scrollY;render();scrollTo(0,y)}else render()}};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',()=>{if(st)clearTimeout(st.t);clear()});
  document.addEventListener('click',e=>{if(noClick){e.stopPropagation();e.preventDefault()}},true);
  // 인라인 이벤트(oninput 등)는 보안 정책(CSP)에 막혀서 여기서 처리
  document.addEventListener('input',e=>{if(e.target.closest('#chome,#cnick,#cab,#cic'))clubIn()});
  document.addEventListener('contextmenu',e=>{if(e.target.closest('.fcard[data-sk]'))e.preventDefault()});
  document.addEventListener('dragstart',e=>{if(e.target.closest('.fcard'))e.preventDefault()});
})();
function tLineup(){
  const tm=G.teams[0],inLu=new Set(tm.lu.map(x=>x.id)),bench=tm.ids.map(i=>G.P[i]).filter(p=>!isP(p)&&!inLu.has(p.id));
  const row=(key,p,lab,ex)=>`<button data-sel="${key}" class="${V.sel===key?'sel':''}${injured(p)?' inj':''}"><span class="n">${lab}</span><img class="av${tierC(p)}" src="${av(p)}" alt=""><span>${esc(p.nm)} ${moodI(p.mor)}${injured(p)?' 🩹':''} <small class="muted">${injured(p)?p.inj.nm+' '+p.inj.d+'일':ex||''}</small><i class="cbar"><b style="width:${Math.round(p.cond??90)}%;background:${(p.cond??90)<45?'#e5483e':(p.cond??90)<70?'#e0a12a':'#2ea55a'}"></b></i></span><b class="ovn" style="color:${acol(ovr(p))}">${ovr(p)}</b></button>`;
  penFill(tm);const inRot=new Set([...tm.rotn,...tm.pen,tm.cl]),spare=tm.ids.map(i=>G.P[i]).filter(p=>isP(p)&&!inRot.has(p.id));
  // 타자 보기에서 들어오면 타순·벤치만, 투수 보기면 로테이션·불펜만
  if(V.luv!=='pit')return `<section class="pn"><h3>타순<small>두 명을 차례로 누르면 자리를 바꿔요</small></h3><div class="lu">${tm.lu.map((x,i)=>row('l'+i,G.P[x.id],i+1,PNAME[x.pos])).join('')}</div></section>
  <section class="pn"><h3>후보</h3><div class="lu">${bench.map(p=>row('b'+p.id,p,'-',PNAME[p.pos])).join('')||'<span class="muted">없음</span>'}</div></section>
  <button class="btn w" data-a="auto">코치에게 자동 배치 맡기기</button>`;
  return `<section class="pn"><h3>선발 로테이션<small>두 명을 차례로 누르면 자리를 바꿔요</small></h3><p class="muted" style="font-size:12px;margin:-4px 2px 6px">${G.P[startSP(tm)]?'다음 등판: '+esc(G.P[startSP(tm)].nm):'선발이 없어요'}</p><div class="lu">${tm.rotn.map((id,i)=>row('r'+i,G.P[id],i+1,`ERA ${era(G.P[id].s)}`)).join('')}</div></section>
  <section class="pn"><h3>불펜</h3><div class="lu">${G.P[tm.cl]?row('cl',G.P[tm.cl],'CL','마무리'):''}${tm.pen.map((id,i)=>row('p'+i,G.P[id],'RP','구원')).join('')}</div></section>
  <button class="btn w" data-a="auto">코치에게 자동 배치 맡기기</button>`;
}
// 끌어다 놓기: 못 바꾸면 되돌리고, 타자와 투수를 섞었을 때만 이유를 알린다
function dragSwap(a,b){if(swapSel(a,b))return true;const bat=s=>'lb'.includes(s[0]);if(bat(a)!==bat(b))toast('타자는 타자끼리, 투수는 투수끼리 바꿀 수 있어요');return false}
function swapSel(a,b){
  const tm=G.teams[0],k=s=>s[0],ix=s=>+s.slice(1);
  const get=s=>k(s)==='l'?tm.lu[ix(s)].id:'bs'.includes(k(s))?ix(s):k(s)==='r'?tm.rotn[ix(s)]:s==='cl'?tm.cl:tm.pen[ix(s)];
  const set=(s,id)=>{if(k(s)==='l')tm.lu[ix(s)].id=id;else if(k(s)==='r')tm.rotn[ix(s)]=id;else if(s==='cl')tm.cl=id;else if(k(s)==='p')tm.pen[ix(s)]=id};
  const grp=s=>'lb'.includes(k(s))?'bat':'pit';
  if(b[0]==='g'||a[0]==='g'){if(a[0]==='g')[a,b]=[b,a];if(a[0]==='g'||!'ps'.includes(k(a)))return false;
    const id=k(a)==='p'?tm.pen[ix(a)]:ix(a),sp=penSplit(tm),gi='WCL'.indexOf(b[1]);
    const arr=[tm.pen.slice(0,sp[0]),tm.pen.slice(sp[0],sp[0]+sp[1]),tm.pen.slice(sp[0]+sp[1])].map(x=>x.filter(y=>y!==id));if(arr[gi].length>=PEN_MAX[gi]){toast(`${PEN_NM[gi]}는 최대 ${PEN_MAX[gi]}명이에요. 한 명을 빼고 넣어 주세요`);return true}arr[gi].push(id);
    tm.pen=[...arr[0],...arr[1],...arr[2]];tm.pg=[arr[0].length,arr[1].length];return true}
  const out=s=>'bs'.includes(k(s));
  if(grp(a)!==grp(b)||(out(a)&&out(b)))return false;
  const ia=get(a),ib=get(b);
  if(out(a))set(b,ia);else if(out(b))set(a,ib);else{set(a,ib);set(b,ia)}
  return true;
}
// 리롤 줄(v0.97.37): 특성·존 칸 안에서 바로 다시 누르고 결과를 그 자리에서 봄
function rrRow(k,lab){const n=G.inv[k]||0;if(k==='zone'&&V.zonePick===V.pid)return'';
  return `<div class="rrw">${n?`<button class="btn w rrb" data-use="${k}" data-rr="1">${lab} <small>남은 ${n}개</small></button>`:`<button class="btn w rrb" data-tab="shop">${lab} · 상점에서 구매</button>`}</div>`}
// 선수 화면 ◀▶: 우리 선수만, 선수단 목록과 같은 순서(야수/투수 따로, 고른 정렬)
function sqSibs(p){if(!p||p.t!==0)return [];const pit=isP(p);return G.teams[0].ids.map(i=>G.P[i]).filter(q=>q&&isP(q)===pit).sort((a,b)=>ovr(b)-ovr(a)).map(q=>q.id)}
function tPlayer(){
  const p=G.P[V.pid];if(!p)return `<button class="btn w" data-tab="squad">← 뒤로</button><section class="pn">선수 정보가 없어요.</section>`;
  const kn=known(p);
  const grp=(title,keys)=>`<div><h4>${title}</h4><dl>${Object.entries(keys).map(([k,l])=>{const v=attrView(p,k,p.a[k]);const c=kn?p.ch[k]:0;return `<dt>${l}</dt><dd style="background:${v.v==null?'#9a9aa8':acol(v.v)}">${v.txt}</dd><span class="ch ${c>0?'up':c<0?'dn':''}">${c>0?'▲':c<0?'▼':''}</span>`}).join('')}</dl></div>`;
  const zoneShow=true;
  const zone=(z,lab,note)=>`<section class="pn"${V.zonePick===p.id?' id="zpick"':''}><h3>${lab}</h3>${V.zonePick===p.id?'<p class="chip" style="white-space:normal;margin:0 0 8px">🎯 바꾸고 싶은 칸을 누르세요 · 그 칸 + 무작위 한 칸이 바뀌어요 <u data-zc="-1" style="cursor:pointer">취소</u></p>':''}${zoneShow?`<div class="zm">${z.map((v,i)=>`<div style="background:${ZC[v+2]}${V.zoneFx&&V.zoneFx.pid===p.id&&V.zoneFx.cells.includes(i)?';outline:3px solid #ffd23f;outline-offset:-3px;animation:zfx .8s 3':''}${V.zonePick===p.id?';cursor:pointer;box-shadow:inset 0 0 0 2px #0b0820':''}" title="${ZN[i]}"${V.zonePick===p.id?` data-zc="${i}"`:''}>${ZL[v+2]}</div>`).join('')}</div><div class="zleg">${note}</div>${p.t===0?rrRow('zone','🎲 존 리롤'):''}`:`<p class="muted" style="margin:0;font-size:14px">스카우팅 정보가 부족해요 (지식 ${p.kn}%). 50% 이상이면 공개돼요.</p>`}</section>`;
  const s=p.s,c=p.car||{};
  const bRow=(lab,s)=>`<tr><td>${lab}</td><td>${s.gp||0}</td><td>${avg(s)}</td><td>${s.h||0}</td><td>${s.hr||0}</td><td>${s.rbi||0}</td><td>${s.bb||0}</td><td>${s.k||0}</td><td>${s.sb||0}</td><td>${s.gdp||0}</td></tr>`;
  const pRow=(lab,s)=>`<tr><td>${lab}</td><td>${s.g||0}</td><td>${s.w||0}</td><td>${s.l||0}</td><td>${s.sv||0}</td><td>${ip(s.outs||0)}</td><td>${era(s)}</td><td>${s.kp||0}</td></tr>`;
  const hist=(p.hist||[]).slice().reverse();
  const stat=isP(p)?`<table class="tbl"><tr><th>시즌</th><th>경기</th><th>승</th><th>패</th><th>세</th><th>이닝</th><th>ERA</th><th>삼진</th></tr>${pRow(G.year,s)}${hist.map(h=>pRow(h.y,h.s)).join('')}${pRow('통산',sumCar(p))}</table>`
   :`<table class="tbl"><tr><th>시즌</th><th>경기</th><th>타율</th><th>안타</th><th>홈런</th><th>타점</th><th>볼넷</th><th>삼진</th><th>도루</th><th>병살</th></tr>${bRow(G.year,s)}${hist.map(h=>bRow(h.y,h.s)).join('')}${bRow('통산',sumCar(p))}</table>`;
  const back=V.from==='table'||p.t>0?`data-team="${p.t>0?p.t:''}"`:'data-tab="squad"';
  const where=p.t===0?`${CN()}`:p.t>0?TEAMS[p.t].nm:p.t===-1?`아마추어 · ${p.school||''}`:p.t===-3?'해외':'FA';
  const sib=sqSibs(p),si=sib.indexOf(p.id);
  return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn w" ${NAVH.length?'data-a="goback"':p.t>0?`data-team="${p.t}"`:`data-tab="${p.t===0?'squad':'home'}"`}>← 뒤로</button>${si>=0&&sib.length>1?`<span style="display:flex;align-items:center;gap:6px"><button class="btn w" data-pnx="-1" aria-label="이전 선수">◀</button><small class="muted">${si+1}/${sib.length}</small><button class="btn w" data-pnx="1" aria-label="다음 선수">▶</button></span>`:''}</div>
  <section class="pn"><div class="ph">${pCard(p)}<div><span class="num">${p.num?'#'+p.num+' · ':''}${esc(where)}</span><h2>${esc(p.nm)} ${p.flag||''}</h2><p>${posT(p.pos)}${p.age}세 · ${p.bats==='L'?'좌타':p.bats==='S'?'양타':'우타'} ${p.thr==='L'?'좌투':'우투'}</p>
  <p>현재 <b style="font-size:18px;color:${acol(ovr(p))}">${ovr(p)}</b>${!isP(p)&&p.arch&&ARCH[p.arch]?` <span class="atag">${ARCH[p.arch].nm}</span>`:''}${isP(p)&&p.arm?` <span class="atag">${FORM_NM[pForm(p)]}</span>`:''}</p><p>잠재 ${p.potRev?`<b style="font-size:18px;color:${acol(p.pot)}">${p.pot}</b> <small class="muted">🔍 확정</small>`:p.t===0?`${potTxt(p)} <small class="muted">스카우터 추정</small>`:p.sc?`${potTxt(p)} <small class="muted">스카우터 추정</small>`:p.t===-1?`${potTxt(p)} <small class="muted">스카우터 추정</small>`:'<b>?</b> <small class="muted">스카우트를 보내야 알 수 있어요</small>'}</p></div></div>
  <div class="kv" style="margin-top:12px"><div><b>${ovr(p)}</b><small>종합</small></div><div><b>${won(p.sal)}</b><small>연봉</small></div>${p.t===-2?'':`<div><b>${p.t===0?moodI(p.mor)+' '+Math.round(p.mor):p.sc?'✅':'❌'}</b><small>${p.t===0?'사기':'스카우팅'}</small></div>`}</div>${p.t!==0&&p.t!==-2?scoutBtn(p):''}
  ${p.t===0?`<p class="muted" style="font-size:13px;margin:8px 0 0">${relYrs(p)?`계약 ${relYrs(p)}년 남음`:'계약 만료'} · ${CK()} ${Math.max(1,p.cy+1)}년차${p.mentor?' · 멘토링 중':''}${p.prom?' · 출전 약속 받음':''}</p>`:''}
  ${injured(p)?`<p class="chip" style="margin:8px 0 0;white-space:normal">🩹 ${p.inj.nm} · 복귀까지 ${p.inj.d}일</p>`:''}
  ${p.t>=0?`<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">체력</span><span>${Math.round(p.cond??90)} / 100</span></div><div class="meter"><i style="width:${Math.round(p.cond??90)}%;background:${(p.cond??90)<45?'#e5483e':(p.cond??90)<70?'#e0a12a':'#2ea55a'}"></i></div></div>`:''}</section>
  ${p.t===0?`<section class="pn"><h3>개인 훈련 방침<small>매주 성장에 반영</small></h3><div class="seg wrap">${Object.entries(isP(p)?TF_P:TF_B).map(([k,[l]])=>`<button data-tf="${k}" aria-pressed="${(p.tf||'bal')===k}">${l}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:8px 0 0">${(isP(p)?TF_P:TF_B)[p.tf||'bal'][1]}${(p.tf||'bal')==='bal'?'':' 위주로 1.8배 빠르게, 나머지는 0.7배로 성장해요.'}</p></section>`:''}
  ${p.t>0?`<section class="pn"><h3>트레이드<small>${tradeOpen()?(G.phase==='off'?'오프시즌':'마감: '+tdlD()):'지금은 마감'}</small></h3>${p.foreign?'<button class="btn" style="width:100%" disabled>외국인 선수는 트레이드 불가</button>':`<button class="btn g" style="width:100%" data-trade="${p.id}" ${tradeOpen()?'':'disabled'}>이적 센터에서 트레이드 제안하기</button>`}</section>`:''}
  ${p.t===0&&p.yrs<=1&&G.phase==='season'&&!retiring(p)?`<section class="pn"><h3>연장계약<small>올해 계약 만료</small></h3>${V.extMsg&&V.extPid===p.id?`<p class="chip" style="white-space:normal">${esc(V.extMsg)}</p>`:''}<div class="ctl">${[2,3].map(y=>`<button class="btn w" data-ext="${y}" ${p.extTried===G.year?'disabled':''}>${y}년 · 연 ${won(extendAsk(p,y))}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:8px 0 0">사기가 높을수록 받아들일 확률이 올라가요. 시즌마다 한 번 제안할 수 있어요.</p></section>`:''}
  <section class="pn"><h3>능력치<small>0~120${kn?' · ▲▼ 이번 주 변화':' · 범위는 스카우트 추정치'}</small></h3><div class="attr">${isP(p)?grp('투구',PA)+`<div><h4>구종</h4><dl>${p.pt.map(x=>{const v=attrView(p,'pt'+x.nm,x.v);return `<dt>${ptName(p,x.nm)}</dt><dd style="background:${v.v==null?'#9a9aa8':acol(v.v)}">${v.txt}</dd><span></span>`}).join('')}</dl></div>`
   :grp('타격',{con:BA.con,pow:BA.pow,eye:BA.eye})+grp('주루',{spd:BA.spd,stl:BA.stl,br:BA.br})+grp('수비',{rng:BA.rng,fld:BA.fld,arm:BA.arm})}${grp('정신',MA)}${grp('신체',FA)}</div></section>
  <details class="pn help"><summary>능력치가 경기에서 하는 일</summary><div class="hl">${isP(p)?`<p><b>구속</b> 삼진↑, 안타 허용 조금↓, 공 속도 · <b>구위</b> 안타 허용↓, 장타↓, 삼진↑, 공이 휘는 정도 · <b>제구</b> 볼넷↓, 실투(한가운데 몰림)↓ → 피홈런↓ · <b>스태미나</b> 지치기 전까지 던질 수 있는 공 개수 · <b>구종 능력치</b> 그 구종의 위력·휘는 정도</p>`:`<p><b>컨택</b> 안타 확률↑, 직접 플레이 커서 크기↑ · <b>파워</b> 홈런·2루타↑, 타구 속도↑ · <b>선구안</b> 볼넷↑, 삼진↓</p><p><b>스피드</b> 내야 안타·한 베이스 더·3루타↑ · <b>도루</b> 도루 시도·성공↑ · <b>주루 센스</b> 추가 진루 판단↑</p><p><b>수비 범위</b> 팀 전체가 안타를 아웃으로 만드는 확률↑ · <b>포구</b> 실책↓, 공 잡고 던지기까지 시간↓ · <b>송구</b> 송구 속도↑ → 내야 안타·추가 진루 저지, 포수는 도루 저지</p>`}<p><b>침착함</b> 7회 이후 접전에서 성적↑ · <b>근성</b> 지쳤을 때 성적 하락↓ · <b>노력</b> 성장 속도↑ · <b>리더십</b> 팀 분위기</p></div></details>
  <section class="pn" id="trsec"><h3>특성</h3>${V.trPick===p.id?'<p class="chip" style="white-space:normal;margin:0 0 8px">🃏 바꿀 특성을 누르세요 <u data-trc="-9" style="cursor:pointer">취소</u></p>':''}${kn?`<div class="trs">${p.tr.map((t,i)=>`<div class="tr ${trTier(t)}"${V.trPick===p.id?` data-trc="${i}" style="cursor:pointer;outline:2px dashed #3b2a1a"`:` data-trd="${i}" style="cursor:pointer${V.trFx&&V.trFx.pid===p.id?';outline:3px solid #ffd23f;animation:zfx .8s 3':''}"`}>${TR_ICON[trTier(t)]} ${t}</div>`).join('')}${!p.tr.length?'<p class="muted" style="margin:0;font-size:14px">특성이 없어요</p>':''}</div>`:'<p class="muted" style="margin:0;font-size:14px">스카우트를 보내면 공개돼요.</p>'}${p.t===0?rrRow('trait','🃏 특성 다시 뽑기'):''}</section>
  <section class="pn"><h3>아이템<small data-tab="shop" style="cursor:pointer;text-decoration:underline">💎 ${G.gem} · 상점</small></h3><div class="itg">
   ${p.t===0?`<button class="btn w" data-use="zone" ${G.inv.zone<1?'disabled':''}><i>🎲</i><b>${isP(p)?'주무기 코스':'핫/콜드 존'} 리롤</b><small>고른 칸+랜덤 칸 · ${G.inv.zone}개</small></button>`:''}
   ${p.t===0?`<button class="btn w" data-use="trait" ${G.inv.trait<1?'disabled':''}><i>🃏</i><b>특성 리롤</b><small>${G.inv.trait}개</small></button>`:''}
   ${p.t===0?`<button class="btn w" data-use="grow" ${G.inv.grow<1||(p.boost||0)>GROW_MAX-GROW_W||p.age>=32?'disabled':''}><i>🧪</i><b>성장 촉진제</b><small>${p.boost?`${p.boost}주 남음 · `:''}${G.inv.grow}개</small></button>`:''}
   ${radOn()&&radCan('inj',p)?`<button class="btn w" data-rad="inj"><i>🎬</i><b>광고 보고 회복 ${RADS.inj.v}일 단축</b><small>이번 부상에 한 번 · 남은 ${p.inj.d}일</small></button>`:''}
   ${p.t===0&&radOn()?`<button class="btn w" data-rad="grow" ${radCan('grow',p)?'':'disabled'}><i>🎬</i><b>광고 보고 ${RADS.grow.v}주 성장 ×${GROW_X}</b><small>오늘 ${radLeft('grow')}회 남음</small></button>`:''}
   <button class="btn w" data-use="pot" ${G.inv.pot<1||p.potRev?'disabled':''}><i>🔍</i><b>${p.potRev?'잠재력 확정됨':'잠재력 확인'}</b><small>${G.inv.pot}개</small></button></div>
   ${G.inv.zone<1&&G.inv.pot<1&&!G.inv.trait?'<p class="muted" style="font-size:13px;margin:8px 0 0">아이템이 없어요. 상점에서 살 수 있어요.</p>':''}</section>
  ${isP(p)?zone(p.pz,'주무기 코스','포수 시점 · 핫일수록 이 코스로 자주, 날카롭게 던져요'):zone(p.z,'핫/콜드 존','포수 시점 · 핫존 공은 더 잘 치고, 콜드존 공엔 약해요')}
  <section class="pn"><h3>기록</h3><div class="scroll">${stat}</div></section>
  ${p.t===0&&p.log&&p.log.some(l=>!/리롤/.test(l.t))?`<section class="pn"><h3>선수 이야기</h3><div class="story">${p.log.filter(l=>!/리롤/.test(l.t)).map(l=>`<div><small>${l.y} · ${fDs(l.d,l.y)}</small><span>${esc(l.t)}</span></div>`).join('')}</div></section>`:''}`;
}
function tSched(){
  if(G.phase==='off')return `<section class="pn"><h3>${G.year} 정규시즌 종료</h3><p class="muted" style="margin:0">다음 시즌 일정은 개막 때 공개돼요.</p></section>`+histPanel();
  // 벽걸이 달력(v0.97.31): 한 달씩, 끝난 경기는 아래에 점수(승 초록·패 빨강·무 회색), 홈 경기는 칸 아래 구단색 줄, 5일 안 경기는 ⏩(누르면 simTo)
  const nx=nextOur(),T=TEAMS[0],mon=i=>dOf(G.sched[i].day).getMonth()+1,mos=[...new Set(G.sched.map((_,i)=>mon(i)))];
  if(!mos.includes(V.calMo))V.calMo=mon(nx>=0?nx:G.sched.length-1);
  const mo=V.calMo,mi=mos.indexOf(mo),byDay={};G.sched.forEach((rd,i)=>byDay[rd.day]=i);
  const s0=G.sched.find((_,i)=>mon(i)===mo).day,d0=s0-(dOf(s0).getDate()-1),y=dOf(s0).getFullYear(),nD=new Date(y,mo,0).getDate(),pad=dOf(d0).getDay();
  const rs=i=>{const m=ourM(i),home=m.h===0,op=home?m.a:m.h;if(!m.res)return {home,op};const us=home?m.res.h:m.res.a,th=home?m.res.a:m.res.h;return {home,op,us,th,k:us>th?'W':us<th?'L':'T',inn:m.res.inn}};
  let w=0,l=0,dr=0,left=0;const cells=Array(pad).fill('<div class="c e"></div>');
  for(let dd=1;dd<=nD;dd++){const day=d0+dd-1,i=byDay[day],wd=(pad+dd-1)%7,dc=wd===0?' su':wd===6?' sa':'';
    if(i==null){cells.push(`<div class="c off"><span class="d${dc}">${dd}</span></div>`);continue}
    const r=rs(i);let cls=r.home?' H':'',inner='',tag='div',at='';
    if(r.k){r.k==='W'?w++:r.k==='L'?l++:dr++;cls+=' '+r.k;inner=`${badge(r.op)}<span class="lo rs">${r.us}:${r.th}</span>`;tag='button';at=` data-cald="${i}"`;if(V.calSel===i)cls+=' on'}
    else{left++;const sk=nx>=0&&i>=nx&&i-nx<SKIP_N;if(i===nx)cls+=' nx';if(sk){cls+=' sk';tag='button';at=` data-simto="${i}" aria-label="${fDs(G.sched[i].day)} 경기까지 빠른 진행"`}
      inner=`${badge(r.op)}<span class="lo ha">${r.home?'홈':'원정'}</span>${i===nx?'<span class="rib px">NEXT</span>':''}${sk?'<span class="ff">⏩</span>':''}`}
    if(day===G.day)cls+=' today';
    cells.push(`<${tag} class="c${cls}"${at}><span class="d${dc}">${dd}</span>${inner}</${tag}>`)}
  const sel=V.calSel!=null&&G.sched[V.calSel]&&mon(V.calSel)===mo?rs(V.calSel):null;
  const info=sel&&sel.k?`<p class="cdi">${fDs(G.sched[V.calSel].day)} · ${badge(sel.op)} ${sel.home?'vs':'@'} ${esc(TEAMS[sel.op].nm||TEAMS[sel.op].ab)} · <b class="${sel.k}">${{W:'승',L:'패',T:'무'}[sel.k]} ${sel.us}:${sel.th}</b>${sel.inn&&sel.inn!==9?` · ${sel.inn}회`:''}</p>`:'';
  return `<section class="pn cal" style="--c1:${T.c1};--c2:${T.c2}"><div class="rings">${'<i></i>'.repeat(6)}</div>
  <div class="calh"><button class="btn w" data-calm="-1"${mi>0?'':' disabled'} aria-label="이전 달">◀</button>${badge(0)}<div class="mt"><b class="px">${mo}<small>월</small></b><span>${w+l+dr?wlT(w,l,dr):''}${w+l+dr&&left?' · ':''}${left?`남은 ${left}경기`:w+l+dr?'':'경기 끝'}</span></div><button class="btn w" data-calm="1"${mi<mos.length-1?'':' disabled'} aria-label="다음 달">▶</button></div>
  <div class="calw">${[...'일월화수목금토'].map((x,i)=>`<span class="${i===0?'su':i===6?'sa':''}">${x}</span>`).join('')}</div>
  <div class="calg">${cells.join('')}</div>${info}
  <div class="calf"><span><i></i> 홈 경기</span><span class="W">● 승</span><span class="L">● 패</span><span class="T">● 무</span><span class="muted">지난 날짜 → 결과</span></div></section>`;
}
function histPanel(){if(!G.hist.length)return '';return `<section class="pn"><h3>구단 역사</h3><div class="scroll"><table class="tbl"><tr><th>시즌</th><th>순위</th><th>승</th><th>패</th><th>우승팀</th><th>MVP</th></tr>${G.hist.slice().reverse().map(h=>`<tr><td>${h.y}</td><td>${h.rank}위</td><td>${h.w}</td><td>${h.l}</td><td>${TEAMS[h.ks??h.champ].ab}</td><td>${h.mvp?esc(h.mvp.nm):'-'}</td></tr>`).join('')}</table></div></section>`}
function tTable(){
  const t=table(),top=t[0];
  return `<button class="btn" data-tab="records">📚 구단 기록</button><section class="pn"><h3>${G.year} 리그 순위<small>팀을 누르면 선수단을 볼 수 있어요</small></h3><div class="scroll"><table class="tbl"><tr><th>팀</th><th>경기</th><th>승</th><th>패</th><th>무</th><th>승률</th><th>차</th><th>득실</th></tr>
  ${t.map((x,i)=>`<tr class="${x.t===0?'me':''}" data-team="${x.t}" style="cursor:pointer"><td><span style="display:inline-flex;align-items:center;gap:6px">${i+1} ${badge(x.t)} ${TEAMS[x.t].ab}</span></td><td>${x.w+x.l+x.d}</td><td>${x.w}${x.wpen?`<small style="color:var(--red);margin-left:2px" title="운영 자금 적자 징계">−${x.wpen}</small>`:''}</td><td>${x.l}</td><td>${x.d}</td><td>${Math.max(0,x.pct).toFixed(3).replace(/^0/,'')}</td><td>${i?((((top.w-(top.wpen||0))-(x.w-(x.wpen||0)))+(x.l-top.l))/2).toFixed(1):'-'}</td><td>${x.rs-x.ra>0?'+':''}${x.rs-x.ra}</td></tr>`).join('')}</table></div>${t.some(x=>x.wpen)?`<p class="muted" style="font-size:12px;margin:6px 0 0"><span style="color:var(--red)">−숫자</span>: 지난 시즌 종료 때 운영 자금이 마이너스여서 받은 승수 차감 징계. 승률 = (승 − 차감) ÷ (승 + 패)</p>`:''}</section>
  ${leaders()}${histPanel()}`;
}
function tTeam(){
  const t=+V.team,tm=G.teams[t];if(t===0){V.tab='squad';return tSquad()}
  const ps=tm.ids.map(i=>G.P[i]).sort((a,b)=>ovrView(b)-ovrView(a));const kn=ps.filter(p=>p.sc).length;
  return `<button class="btn w" data-tab="table" style="align-self:flex-start">← 순위</button>
  <section class="pn"><div style="display:flex;gap:12px;align-items:center">${badge(t,1)}<div><b style="font-weight:400;font-size:20px">${TEAMS[t].nm}</b><div class="muted" style="font-size:14px">${[rec(t),rankT(t)].filter(Boolean).join(' · ')} · 스카우트 완료 ${kn}/${ps.length}명</div></div></div></section>
  <section class="pn"><h3>선수단<small>${ps.length}명</small></h3><div class="pl">${ps.map(p=>plRow(p)).join('')}</div></section>`;
}
function leaders(){
  // 네이버식: 투수/타자 고르고 부문 3개 × 4위까지, 1위만 사진·빨간 숫자, 같은 기록은 같은 순위
  const pv=!!V.ldP,all=Object.values(G.P).filter(p=>tS(p)>=0&&p.s&&isP(p)===pv),q=all.filter(p=>pv?qualP(p):qualB(p));
  const card=(t,arr,f,fmt,asc)=>{const r=arr.filter(p=>isFinite(f(p))).sort((a,b)=>asc?f(a)-f(b):f(b)-f(a)).slice(0,4);
    return `<div class="ldc"><h4>${t}</h4>${r.map((p,i)=>{const rk=r.findIndex(x=>f(x)===f(p))+1,T=TEAMS[tS(p)];
      return `<div class="ldr${i?'':' l1'}" data-p="${p.id}"><span class="rk">${rk}</span>${i?'':`<span class="ldav"><img src="${av(p)}" alt=""><span class="ldbd">${badge(tS(p))}</span></span>`}<span class="nm">${esc(p.nm)}<small>${esc(T.ab||T.nm)}</small></span><span class="v">${fmt(p)}</span></div>`}).join('')||'<div class="ldr muted">아직 기록이 없어요</div>'}</div>`};
  const body=pv?card('다승',all.filter(p=>p.s.w),p=>p.s.w,p=>p.s.w+'승')+card('평균자책점',q,p=>p.s.er*27/p.s.outs,p=>era(p.s),1)+card('세이브',all.filter(p=>p.s.sv),p=>p.s.sv,p=>p.s.sv+'개')
    :card('타율',q,p=>p.s.h/p.s.ab,p=>avg(p.s))+card('홈런',all.filter(p=>p.s.hr),p=>p.s.hr,p=>p.s.hr+'개')+card('타점',all.filter(p=>p.s.rbi),p=>p.s.rbi,p=>p.s.rbi+'점');
  return `<section class="pn"><h3>선수 순위<small>타율·평균자책점은 규정 타석·이닝</small></h3>
  <div class="ldt"><button data-ldp="1" aria-pressed="${pv}">투수</button><button data-ldp="0" aria-pressed="${!pv}">타자</button></div>
  ${body}<button class="ldm" data-tab="stats" data-ldk="${pv?1:0}">순위 더보기 →</button></section>`;
}
// ---- 개인 기록 전체 보기 · 세이버 지표 (리그 평균을 기준으로 계산, 수비는 포지션 보정만)
const f3=v=>isFinite(v)?v.toFixed(3).replace(/^0/,''):'-',f2=v=>isFinite(v)?v.toFixed(2):'-',f1=v=>isFinite(v)?v.toFixed(1):'-';
const POS_ADJ={C:12.5,SS:7.5,'2B':2.5,'3B':2.5,CF:2.5,LF:-7.5,RF:-7.5,'1B':-12.5,DH:-17.5};   // 162경기당 포지션 보정(점)
const tg=t=>{const m=G.teams[t];return m?m.w+m.l+(m.d||0):0};
const tS=p=>p.st??p.t;   // 이번 시즌 기록을 낸 팀(겨울에 FA로 나가거나 옮겨도 그대로)
const qualB=p=>tS(p)>=0&&((p.s.ab||0)+(p.s.bb||0))>=Math.max(1,3.1*tg(tS(p))),qualP=p=>tS(p)>=0&&(p.s.outs||0)>=Math.max(1,3*tg(tS(p)));
const wobaN=s=>.69*(s.bb||0)+.89*((s.h||0)-(s.d2||0)-(s.d3||0)-(s.hr||0))+1.27*(s.d2||0)+1.62*(s.d3||0)+2.1*(s.hr||0);
function lgStat(){const all=Object.values(G.P).filter(p=>tS(p)>=0&&p.s),S=(a,k)=>a.reduce((x,p)=>x+(p.s[k]||0),0),bat=all.filter(p=>!isP(p)),pit=all.filter(isP),T={};
  for(const k of ['ab','h','d2','d3','hr','bb'])T[k]=S(bat,k);const pa=T.ab+T.bb,ip=S(pit,'outs')/3,er=S(pit,'er'),runs=G.teams.reduce((s,t)=>s+(t.rs||0),0);
  const woba=pa?wobaN(T)/pa:.32,obp=pa?(T.h+T.bb)/pa:.32,era=ip?er*9/ip:4.5;
  return {woba,scale:obp?woba/obp:1,rpa:pa?runs/pa:.12,era,cfip:ip?era-(13*S(pit,'hra')+3*S(pit,'bbp')-2*S(pit,'kp'))/ip:3.1,rpw:9*(ip?runs/ip:.5)*1.5+3}}
function bStat(p,L){const s=p.s,pa=(s.ab||0)+(s.bb||0),tb=(s.h||0)+(s.d2||0)+2*(s.d3||0)+3*(s.hr||0),obp=pa?((s.h||0)+(s.bb||0))/pa:NaN,slg=s.ab?tb/s.ab:NaN,woba=pa?wobaN(s)/pa:NaN;
  // WAR = (타격 wRAA + 주루 + 포지션 보정 + 대체 선수 보정) ÷ 1승당 득점
  const wraa=pa?(woba-L.woba)/L.scale*pa:0,bsr=.2*(s.sb||0)-.4*(s.cs||0),pos=(POS_ADJ[p.pos]||0)*(s.g||0)/162,rep=20*pa/600;
  return {pa,avg:s.ab?s.h/s.ab:NaN,obp,slg,ops:obp+slg,woba,wrc:pa?((wraa/pa+L.rpa)/L.rpa)*100:NaN,kp:pa?(s.k||0)/pa*100:NaN,bbp:pa?(s.bb||0)/pa*100:NaN,war:(wraa+bsr+pos+rep)/L.rpw}}
function pStat(p,L){const s=p.s,ip=(s.outs||0)/3,fip=ip?(13*(s.hra||0)+3*(s.bbp||0)-2*(s.kp||0))/ip+L.cfip:NaN,rf=s.g?(s.gs||0)/s.g:0;
  // WAR = (리그 평균자책점 + 대체 수준 차이 − FIP) ÷ 9 × 이닝 ÷ 1승당 득점 (대체 수준: 선발 +1.3, 불펜 +0.4)
  return {ip,era:ip?(s.er||0)*9/ip:NaN,whip:ip?((s.ha||0)+(s.bbp||0))/ip:NaN,fip,k9:ip?(s.kp||0)*9/ip:NaN,bb9:ip?(s.bbp||0)*9/ip:NaN,hr9:ip?(s.hra||0)*9/ip:NaN,war:ip?(L.era+1.3*rf+.4*(1-rf)-fip)/9*ip/L.rpw:0}}
const ipT=o=>Math.floor(o/3)+(o%3?'.'+o%3:'');
const ST_B=[['avg','타율',p=>p.x.avg,f3],['g','경기',p=>p.s.g||0],['ab','타수',p=>p.s.ab||0],['h','안타',p=>p.s.h||0],['hr','홈런',p=>p.s.hr||0],['d2','2루타',p=>p.s.d2||0],['d3','3루타',p=>p.s.d3||0],['rbi','타점',p=>p.s.rbi||0],['r','득점',p=>p.s.r||0],['sb','도루',p=>p.s.sb||0],['bb','볼넷',p=>p.s.bb||0],['k','삼진',p=>p.s.k||0,0,1],['obp','출루율',p=>p.x.obp,f3],['slg','장타율',p=>p.x.slg,f3],['ops','OPS',p=>p.x.ops,f3],['wrc','wRC+',p=>p.x.wrc,v=>isFinite(v)?Math.round(v):'-'],['war','WAR',p=>p.x.war,f1]];
const ST_P=[['era','평균자책',p=>p.x.era,f2,1],['g','경기',p=>p.s.g||0],['w','승',p=>p.s.w||0],['l','패',p=>p.s.l||0,0,1],['sv','세이브',p=>p.s.sv||0],['hld','홀드',p=>p.s.hld||0],['ip','이닝',p=>p.s.outs||0,ipT],['kp','탈삼진',p=>p.s.kp||0],['ha','피안타',p=>p.s.ha||0,0,1],['hra','피홈런',p=>p.s.hra||0,0,1],['bbp','볼넷',p=>p.s.bbp||0,0,1],['wpct','승률',p=>(p.s.w||0)+(p.s.l||0)?(p.s.w||0)/((p.s.w||0)+(p.s.l||0)):NaN,f3],['qs','QS',p=>p.s.qs||0],['whip','WHIP',p=>p.x.whip,f2,1],['war','WAR',p=>p.x.war,f1]];
function tStats(){const pv=V.stP,L=lgStat(),C=pv?ST_P:ST_B,q=V.stQ!==false,mine=!!V.stM,key=V.stK||(pv?'era':'avg'),col=C.find(c=>c[0]===key)||C[0],dir=V.stD??(col[4]?1:-1);
  let ps=Object.values(G.P).filter(p=>tS(p)>=0&&p.s&&isP(p)===!!pv&&(pv?p.s.outs:(p.s.ab||0)+(p.s.bb||0))&&(!q||(pv?qualP(p):qualB(p)))&&(!mine||tS(p)===0));
  ps.forEach(p=>p.x=pv?pStat(p,L):bStat(p,L));const v=p=>{const x=col[2](p);return isFinite(x)?x:dir>0?1e9:-1e9};ps.sort((a,b)=>(v(a)-v(b))*dir);
  const g=tg(0),rows=ps.map((p,i)=>`<tr class="${tS(p)===0?'me':''}" data-p="${p.id}" style="cursor:pointer"><td><span class="stn">${i+1} ${badge(tS(p))} ${esc(p.nm)}<small>${PSHORT[p.pos]||p.pos}</small></span></td>${C.map(c=>`<td${c[0]===col[0]?' class="on"':''}>${(c[3]||(x=>x))(c[2](p))}</td>`).join('')}</tr>`).join('');
  ps.forEach(p=>delete p.x);
  return `<button class="btn w" data-tab="table" style="align-self:flex-start">← 순위</button>
  <section class="pn"><h3>${G.year} 개인 기록<small>${pv?`규정 이닝 ${g}이닝`:`규정 타석 ${Math.ceil(3.1*g)}타석`}</small></h3>
  <div class="seg" style="margin-bottom:8px"><button data-stp="0" aria-pressed="${!pv}">🏏 타자</button><button data-stp="1" aria-pressed="${!!pv}">⚾ 투수</button></div>
  <div style="display:flex;gap:6px;margin-bottom:8px"><button class="chip stc" data-stq="1" aria-pressed="${q}">${q?'✓ ':''}규정만</button><button class="chip stc" data-stm="1" aria-pressed="${mine}">${mine?'✓ ':''}우리 팀만</button></div>
  ${ps.length?`<div class="scroll stt"><table class="tbl"><tr><th>선수</th>${C.map(c=>`<th data-sts="${c[0]}"${c[0]===col[0]?' class="on"':''}>${c[1]}${c[0]===col[0]?(dir>0?'▲':'▼'):''}</th>`).join('')}</tr>${rows}</table></div>`:`<p class="muted" style="margin:8px 0">${q?'아직 규정을 채운 선수가 없어요. "규정만"을 끄면 모든 선수를 볼 수 있어요.':'아직 기록이 없어요.'}</p>`}</section>
  <section class="pn"><h3>지표 설명</h3><p class="muted" style="margin:0;font-size:13px;line-height:1.6">
  <b>OPS</b> = 출루율 + 장타율 · <b>wRC+</b> = 리그 평균 타자를 100으로 둔 공격 생산력 (120이면 평균보다 20% 더 많이 득점 기여)<br>
  <b>WAR</b> = 대체 선수(2군 수준)보다 팀에 더 안겨 준 승리 수. 타자는 타격·주루·포지션 보정, 투수는 피홈런·볼넷·탈삼진으로 계산 (수비 기록은 들어가지 않아요)<br>
  <b>WHIP</b> = (피안타 + 볼넷) ÷ 이닝 · <b>승률</b> = 승 ÷ (승 + 패) · <b>QS</b> = 선발로 6이닝 이상 3자책 이하<br>
  <b>홀드</b> = 3점 차 이내로 앞설 때 구원으로 나와 리드를 지키고 내려감 · 규정 타석 = 팀 경기 × 3.1, 규정 이닝 = 팀 경기 × 1</p></section>`}
function tClub(){
  const tm=G.teams[0],pay=tm.ids.reduce((s,i)=>s+nowSal(G.P[i]),0);
  const jers=r=>`<div style="text-align:center"><svg viewBox="0 0 14 14" width="56" height="56" style="shape-rendering:crispEdges"><path fill="${r?'#fff':'#0001'}" stroke="#3b2a1a" d="M4 1h6l3 2v3h-2v7H3V6H1V3z"/>${r?`<text x="7" y="10" text-anchor="middle" font-size="5" fill="#3fbf6b" font-family="monospace">${r.num}</text>`:''}</svg><small class="muted" style="display:block">${r?esc(r.nm):'비어 있음'}</small></div>`;
  const slots=[...G.rnum];while(slots.length<RN_MAX)slots.push(null);
  const done=GOALS.filter(g=>G.goals[g[0]]).length;
  const cs=V.csub||'fin',CS=[['fin','재정'],['fac','시설'],['staff','코치진'],['goal','목표'],['set','설정']];
  const part={fin:()=>`  <section class="pn">
  ${capBar()}${(q=>q?`<p style="margin:10px 0 0;font-size:14px">시즌 끝 예상 잔고 <b style="font-weight:400;color:${q.v<0?'var(--red)':'inherit'}">${won(q.v)}</b><br><small class="muted">남은 ${q.left}경기 수입 +${won(q.inc)} · 연봉 −${won(q.pay)}${q.staff?` · 코치 −${won(q.staff)}`:''} · 지원금 +${won(q.sup)}</small></p>`:'')(finProj())}<h3 style="margin-top:12px">재정<small>${G.year} 시즌 누적</small></h3>${finTable(G.fin||{},G.phase==='off'?G.prevFin:G.lastFin)}</section>`,
  fac:()=>`  ${G.hard?`<section class="pn"><h3><span>🔥 하드 모드</span><small>진행 중</small></h3><p class="muted" style="margin:0;font-size:13px">리그 전체 수준이 높아진 상태예요.</p></section>`:G.hardOk?`<section class="pn"><h3><span>🔥 하드 모드</span><small>해금됨</small></h3><p class="muted" style="margin:0 0 8px;font-size:13px">다른 구단 선수 능력치가 오르고 리그 평균이 높아져요. 옮기면 축하금 ${won(HARD_PRIZE)}을 받아요. 한 번 옮기면 되돌릴 수 없어요.</p>${V.hardAsk?`<div style="display:flex;gap:8px"><button class="btn w" data-a="hardno" style="flex:1">취소</button><button class="btn g" data-a="hardok" style="flex:1">정말 옮기기</button></div>`:`<button class="btn g" data-a="hard" style="width:100%">하드 모드로 옮기기</button>`}</section>`:''}<section class="pn"><h3>시설 투자</h3><div class="fac">${Object.entries(FACN).map(([k,[i,n,d]])=>{const lv=G.fac[k],c=FCOST[lv];return `<div><img class="fpic" src="${facPic(k,lv)}" alt=""><div><b>${n} <span class="chip">Lv.${lv}</span></b><small>${d}</small></div>${lv>=5?'<span class="chip">최고</span>':`<button class="btn${G.money>=c?'':' w'}" data-up="${k}" ${G.money>=c?'':'disabled'}>${won(c)}</button>`}</div>`}).join('')}</div></section>`,
  staff:()=>`  <section class="pn"><h3>코치진<small>연봉은 경기마다 나눠서 지급 · 샐러리캡 제외</small></h3>${V.hireMsg?`<p class="chip" style="white-space:normal">${esc(V.hireMsg)}</p>`:''}${(staffInit(),Object.entries(STAFF).map(([r,[i,n,d]])=>{const c=G.staff[r];return `<div style="padding:8px 0;border-top:1px dashed #0002"><div style="display:flex;gap:8px;align-items:center"><span class="fi">${i}</span><div style="display:flex;flex-direction:column"><b>${n} ${esc(c.nm)} <span class="chip">Lv.${c.st}</span></b><small class="muted">${d} · 연봉 ${won(CO_SAL[c.st])}</small></div></div>
    <div class="seg" style="width:100%;margin-top:6px">${[1,2,3,4,5].map(l=>`<button data-colv="${r}:${l}" aria-pressed="${c.st===l}">Lv.${l}<small>${won(CO_SAL[l])}</small></button>`).join('')}</div></div>`}).join(''))}
  <p class="muted" style="font-size:12px;margin:6px 0 0">레벨이 높을수록 실력이 좋아요. 레벨은 연봉을 바꾸면 바로 바뀌어요.</p></section>
`,
  goal:()=>`  <section class="pn"><h3>구단 목표<small>${done}/${GOALS.length} 달성</small></h3>${GOALS.map(g=>{const d=G.goals[g[0]];return `<div class="goal${d?' ok':''}"><span>${d?'✅':pxi('🎯')}</span><div><b>${g[1]}</b><small>${g[2]}${d?` · ${d.y} 달성`:` · 보상 ${g[4][0]?won(g[4][0])+' · ':''}팬 +${g[4][1]}`}</small></div></div>`}).join('')}</section>
  <section class="pn"><h3>영구결번<small>구단 레전드의 등번호 · ${G.rnum.length}/${RN_MAX}</small></h3><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${slots.map(jers).join('')}</div>
  <p class="muted" style="margin:8px 0 0;font-size:13px">${CK()}에서 ${RN_MIN}시즌 이상 뛴 선수가 은퇴를 알리면, 그 메일에서 영구결번 여부를 정해요. 최대 ${RN_MAX}명까지예요.</p></section>`,
  set:setPanel}[cs]();
  return `<button class="btn g" data-tab="shop" style="width:100%">💎 다이아 상점 · 보유 ${G.gem}</button><section class="pn"><div style="display:flex;gap:12px;align-items:center">${badge(0,1)}<div><b style="font-weight:400;font-size:20px">${CN()}</b><div class="muted" style="font-size:14px">구단주 겸 단장 겸 감독 ${esc(G.mgr.nm)} · ${G.year-2026}년차</div></div></div>
  <div class="kv" style="margin-top:12px"><div><b>${won(G.money)}</b><small>운영 자금</small></div><div><b>${won(pay)}</b><small>연봉 총액</small></div><div><b>${Math.round(G.fans)}</b><small>팬 열기</small></div></div></section>
  <div class="seg scroll csub">${CS.map(([k,l])=>`<button data-csub="${k}" aria-pressed="${cs===k}">${l}</button>`).join('')}</div>
  ${part}`;
}

// ---- 오프시즌
function tOff(){
  const o=G.off,steps=['결산','은퇴','재계약','FA','드래프트','새 시즌'].map((s,i)=>`<span class="${i===o.step?'on':i<o.step?'done':''}">${s}</span>`).join('');
  let body='';
  if(o.step===0){body=reviewPage()+mailList()}
  if(o.step===1){const ours=o.ret.map(i=>G.P[i]).filter(p=>p&&p.t===0),others=o.ret.map(i=>G.P[i]).filter(p=>p&&p.t>0);
    const car=p=>{const c=sumCar(p);return isP(p)?`통산 ${c.g||0}경기 · ${c.w||0}승 ${c.l||0}패 · ${c.sv?c.sv+'세이브 · ':''}ERA ${era(c)}`:`통산 ${c.gp||0}경기 · 타율 ${avg(c)} · ${c.hr||0}홈런 · ${c.rbi||0}타점`};
    const cer=ours.length?`<section class="pn"><h3>은퇴식<small>사진을 누르면 은퇴식이 열려요</small></h3><div class="rtl">${ours.map((p,i)=>{const rn=G.rnum.some(r=>r.num===p.num);return `<button class="rtk" data-rtp="${i}"><img src="${retirePhoto(p,rn)}" alt=""><b>#${p.num} ${esc(p.nm)}</b><small>${CK()} ${clubYrs(p)}시즌${rn?' · 🎽':''}</small></button>`}).join('')}</div></section>`:'';
    body=`${cer}<section class="pn"><h3>${CK()} 은퇴 선수<small>${ours.length}명</small></h3>${ours.length?ours.map(p=>{const can=rnOk(p),done=G.rnum.some(r=>r.num===p.num);return `<div class="retire"><img class="av${tierC(p)}" src="${av(p)}" alt=""><div><b>#${p.num} ${esc(p.nm)}</b><small>${p.age}세 · ${PNAME[p.pos]} · ${CK()} ${clubYrs(p)}시즌</small></div>${done?'<span class="chip">영구결번 🎽</span>':`<small class="muted">${can?'영구결번 안 함':RN_MIN+'시즌 미만'}</small>`}</div>`}).join(''):'<p class="muted" style="margin:0">은퇴하는 선수가 없어요.</p>'}</section>
    <section class="pn"><h3>리그 은퇴 선수</h3>${others.map(p=>`<div style="display:flex;gap:8px;align-items:center;padding:3px 0">${badge(p.t)}<span style="flex:1">${esc(p.nm)}</span><small class="muted">${p.age}세 ${PNAME[p.pos]}</small></div>`).join('')||'<p class="muted" style="margin:0">없음</p>'}</section>`}
  if(o.step===2){body=`<section class="pn"><h3>계약 만료 선수<small>재계약하지 않으면 FA로 떠나요</small></h3>${o.exp.length?o.exp.map(e=>{const p=G.P[e.id];if(!p||p.t===-9)return '';return `<div class="retire"><button class="rsp" data-p="${p.id}" aria-label="${esc(p.nm)} 정보"><img class="av${tierC(p)}" src="${av(p)}" alt=""><div><b>${esc(p.nm)} ${moodI(p.mor)}</b><small>${p.age}세 · ${PNAME[p.pos]} · 종합 ${ovr(p)} · 요구 ${e.yrs}년 ${won(e.ask)}</small><small class="rsm">눌러서 선수 정보 ›</small></div></button>${e.res?`<span class="chip">${e.res}</span>`:`<div class="rsb"><button class="btn" data-rs="${e.id}">재계약</button><button class="btn w" data-rl="${e.id}">방출</button></div>`}</div>${e.res==='거절'?`<p class="muted" style="font-size:13px;margin:-4px 0 8px 58px">사기가 낮아 재계약을 거절했어요.</p>`:''}`}).join(''):'<p class="muted" style="margin:0">계약이 끝나는 선수가 없어요.</p>'}</section>`}
  if(o.step===3){body=faSection()}
  if(o.step===4){const d=normDraft(),left=d.max-d.picks,pros=G.prospects.map(i=>G.P[i]).filter(p=>p&&p.t===-1).sort((a,b)=>potView(b)-potView(a));
    const mine=d.log.filter(x=>x.t===0),others=d.log.filter(x=>x.t!==0);
    const dps=mine.map(x=>G.P[x.id]).filter(Boolean);
    body=`<section class="pn drs"><h3>${G.year+1} 신인 드래프트 지명식<small>${CK()}</small></h3><img class="press" src="${draftPhoto(dps,G.year+1)}" alt="지명식">${dps.length?`<div class="drl">${mine.map((x,i)=>{const p=G.P[x.id];return p?`<button data-p="${p.id}"><span class="px">${x.rd}</span><b>${esc(p.nm)}</b><small>${PNAME[p.pos]} · ${esc(p.school||'')} · 잠재 ${potTxt(p)}</small></button>`:''}).join('')}</div>`:'<p class="muted" style="margin:8px 0 0;font-size:13px">아직 지명한 선수가 없어요. 아래 후보에서 골라 주세요.</p>'}</section>
    <section class="pn">${draftRerollBtn()}<h3>신인 드래프트<small>${CK()} 지명 ${d.picks} / ${d.max}</small></h3>
    <p class="muted" style="margin:0 0 8px;font-size:14px">후보 10명 중에서 우리 팀이 원하는 선수 ${d.max}명을 골라요. 다른 구단은 각자 따로 신인을 뽑아 와요.</p>
    ${left>0?`<button class="btn w" data-a="dauto" style="width:100%;margin-top:8px">남은 ${left}명은 스카우트 추천대로</button>`:'<p class="chip" style="margin:8px 0 0">✅ 지명 완료! 다음 단계로 넘어가세요</p>'}</section>
    ${left>0?`<section class="pn"><h3>후보<small>잠재력은 스카우트 추정</small></h3><div class="pl">${pros.map(p=>`<div class="dp">${plRow(p,esc(p.school)+` · 잠재 ${potTxt(p)}`)}<button class="btn g" data-dp="${p.id}">지명</button></div>`).join('')}</div></section>`:''}
    <section class="pn"><h3>다른 구단 신인<small>${others.length}명</small></h3>${others.map(x=>`<div style="display:flex;gap:8px;align-items:center;padding:2px 0;font-size:14px" data-p="${x.id}">${badge(x.t)}<span style="flex:1">${esc(x.nm)}</span><small class="muted">${PNAME[x.pos]}</small></div>`).join('')}</section>`}
  if(o.step===5){const nw=G.teams[0].ids.map(i=>G.P[i]).filter(p=>p.cy<0),rn0=G.teams[0].ids.length,few=rn0>=ROS_MIN&&rn0<=ROS_MAX?fewWhy():'';body=(few?`<section class="pn" style="border-color:#e5483e"><h3><span>⚠️ 로스터 인원 확인</span></h3><p style="margin:0;font-size:14px">${few}${rn0>=ROS_MAX?' 명단이 꽉 찼으니 먼저 아래에서 한 명을 방출해 주세요.':''}</p></section>`+cheapSection()+(rn0>=ROS_MAX?relSection():''):'')+(rn0<ROS_MIN||rn0>ROS_MAX?`<section class="pn" style="border-color:#e5483e"><h3><span>⚠️ 로스터 인원 확인</span><small>${rn0}명 / ${ROS_MIN}~${ROS_MAX}명</small></h3><p style="margin:0;font-size:14px">${rn0<ROS_MIN?`최소 ${ROS_MIN}명이 있어야 개막할 수 있어요. 아래에서 최저 연봉 선수를 영입해 주세요.`:`최대 ${ROS_MAX}명이에요. ${rn0-ROS_MAX}명을 아래에서 방출해 주세요.`}</p></section>`+(rn0<ROS_MIN?cheapSection():relSection()):'')+`<section class="pn"><h3>새 시즌 준비 완료</h3><p style="margin:0">'개막' 버튼을 누르면 ${G.year+1} 시즌이 시작돼요. 모든 선수가 한 살 더 먹어요.</p></section>
    <section class="pn"><h3>새로 합류한 선수<small>${nw.length}명</small></h3><div class="pl">${nw.map(p=>plRow(p)).join('')||'<span class="muted">없음</span>'}</div></section>`}
  if(o.step)body+=mailList();
  return `<section class="pn"><div class="steps">${steps}</div></section>${body}`;
}

// ---- 경기 전
function vPre(){
  const m=curM(),home=m.h===0,op=home?m.a:m.h,PS=G.phase==='post'&&G.post.ser;
  const sp=t=>G.P[startSP(G.teams[t])];
  const card=t=>{const p=sp(t);return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center" data-p="${p.id}"><img class="av${tierC(p)}" src="${av(p)}" style="width:60px;height:72px" alt=""><span>${esc(p.nm)}</span><small class="muted">${p.s.w||0}승 ${p.s.l||0}패 · ERA ${era(p.s)}</small></div>`};
  const lu=G.teams[0].lu,md=V.pmode||'hl';
  const wt=[0,3,9,15,21,26,29,29,24,17,10,3][dOf(G.day).getMonth()],wx=[`맑음 ☀️ ${wt}°C`,`구름 조금 ⛅ ${wt-1}°C`,`${wt>24?'후텁지근함':wt>12?'선선함':'쌀쌀함'} 🌙 ${wt-2}°C`][G.day%3];
  return `<div class="mt"><button class="btn w" data-a="back" style="align-self:flex-start">← 홈으로</button><section class="pn" style="text-align:center"><h3 style="justify-content:center">${PS?`${PS.nm} ${m.gi+1}차전 (${PS.w[0]}:${PS.w[1]})`:fD(G.day)} · ${home?`${CP()}`:TEAMS[op].home+' 구장'}</h3>
  <div class="nm"><div class="tm">${badge(home?op:0,1)}<span>${TEAMS[home?op:0].ab}</span><small class="muted">${[rec(home?op:0),rankT(home?op:0)].filter(Boolean).join(' · ')}</small></div><div class="vs px">VS</div><div class="tm">${badge(home?0:op,1)}<span>${TEAMS[home?0:op].ab}</span><small class="muted">${[rec(home?0:op),rankT(home?0:op)].filter(Boolean).join(' · ')}</small></div></div>
  <p class="muted" style="margin:10px 0 0;font-size:14px">${wx} · 18:30 플레이볼</p></section>
  <section class="pn"><h3>예고 선발</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${card(home?op:0)}${card(home?0:op)}</div></section>
  <section class="pn"><h3>직접 플레이</h3><div class="seg wrap">${[['hl','하이라이트'],['bat','타격만'],['pit','투구만'],['all','전부']].map(([k,l])=>`<button data-pm="${k}" aria-pressed="${md===k}">${l}</button>`).join('')}</div>
  <p class="muted" style="font-size:13px;margin:8px 0 10px">${{hl:'득점권 위기와 7회 이후 접전만 직접 하고 나머지는 자동으로 흘러가요.',bat:`${CK()} 공격 타석을 전부 직접 쳐요.`,pit:`${CK()} 수비 때 투구를 전부 직접 해요.`,all:'모든 타석을 직접 해요. 한 경기 20~30분.'}[md]}</p>
  <button class="btn g" style="width:100%" data-a="play">직접 플레이 시작</button></section>
  <div class="ctl"><button class="btn" data-a="watch">문자 중계로 관전</button><button class="btn w" data-a="quick">바로 결과</button></div>
  <section class="pn"><h3>오늘의 ${CK()} 타순<small><button class="chip" data-a="golu" style="cursor:pointer">바꾸기</button></small></h3><div style="display:grid;gap:2px;font-size:14px">${lu.map((x,i)=>`<div style="display:flex;gap:8px"><span class="px" style="font-size:9px;width:16px;padding-top:4px">${i+1}</span><span style="flex:1">${esc(G.P[x.id].nm)} ${moodI(G.P[x.id].mor)}${injured(G.P[x.id])?' 🩹 <small class="muted">결장(대체 출전)</small>':(G.P[x.id].cond??90)<45?' 🔋':''}</span><span class="muted">${PNAME[x.pos]}</span><span style="width:44px;text-align:right">${avg(G.P[x.id].s)}</span></div>`).join('')}</div></section></div>`;
}
// ---- 관전
let lT=0,speed=1;
function vLive(){
  return `<div class="mt"><div class="lsc" id="lsc"></div>
  <div class="fieldv"><canvas id="fc" width="160" height="110"></canvas><div class="pn mu" id="mu"></div></div>
  <section class="pn"><h3>문자 중계</h3><div class="feed" id="feed"></div></section>
  <div class="ctl" id="ctl"></div></div>`;
}
function startLive(){paintLive();clearInterval(lT);lT=setInterval(tick,800)}
function stopLive(){clearInterval(lT)}
function tick(){if(!LG||LG.over)return;for(let i=0;i<speed;i++){if(!LG.over)autoPA(LG)}liveSave(LG,'txt',0);paintLive()}
function paintLive(){
  const g=LG,a=g.t[0],h=g.t[1],n=Math.max(9,g.line[0].length);
  const cells=i=>{let s='';for(let k=0;k<n;k++){const v=g.line[i][k];s+=`<td>${v===undefined?'':v}</td>`}return s};
  $('#lsc').innerHTML=`<table><tr><th></th>${Array.from({length:n},(_,k)=>`<th>${k+1}</th>`).join('')}<th class="rr">R</th><th>H</th></tr>
  <tr><td>${badge(a)} ${TEAMS[a].ab}</td>${cells(0)}<td class="rr">${g.sc[0]}</td><td>${g.hits[0]}</td></tr>
  <tr><td>${badge(h)} ${TEAMS[h].ab}</td>${cells(1)}<td class="rr">${g.sc[1]}</td><td>${g.hits[1]}</td></tr></table>`;
  const bt=g.half,ft=1-bt,nb=G.P[g.lu[bt][g.bi[bt]%9]],pp=G.P[g.cur[ft].id];
  $('#mu').innerHTML=g.over?`<b style="font-weight:400;font-size:18px">경기 종료</b><span>${g.sc[0]} : ${g.sc[1]}</span>`:
   `<div class="px" style="font-size:9px">${g.inn}회${g.half?'말':'초'}</div><div class="lout">OUT <b>${'●'.repeat(g.outs)}<i>${'●'.repeat(3-g.outs)}</i></b></div>
   <div class="who"><img class="av${tierC(pp)}" src="${av(pp)}" alt=""><div><small class="muted">투수</small><br>${esc(pp.nm)}<br><small class="muted">${g.cur[ft].pc}구</small></div></div>
   <div class="who"><img class="av${tierC(nb)}" src="${av(nb)}" alt=""><div><small class="muted">다음 타자</small><br>${esc(nb.nm)}<br><small class="muted">${avg(nb.s)}</small></div></div>`;
  $('#feed').innerHTML=g.feed.slice(-60).reverse().map(x=>`<p class="${x.c||''}${/점!|끝내기/.test(x.t)?' sc':''}">${esc(x.t)}</p>`).join('');
  $('#ctl').innerHTML=g.over?`<button class="btn g" data-a="post">경기 결과 보기</button>`:`${[1,2,4].map(s=>`<button class="btn ${speed===s?'':'w'}" data-sp="${s}">×${s}</button>`).join('')}<button class="btn w" data-a="skip" style="white-space:nowrap;padding-inline:8px">끝까지</button><button class="btn g" style="flex-basis:100%" data-a="live2play">직접 하기</button>`;
  drawField(g);
}
function drawField(g){
  const c=$('#fc');if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  for(let y=0;y<110;y+=6)f(0,y,160,6,(y/6|0)%2?'#2b7238':'#32803f');
  x.fillStyle='#a8703f';x.beginPath();x.moveTo(80,100);x.lineTo(120,62);x.lineTo(80,24);x.lineTo(40,62);x.closePath();x.fill();
  x.fillStyle='#32803f';x.beginPath();x.moveTo(80,92);x.lineTo(112,62);x.lineTo(80,32);x.lineTo(48,62);x.closePath();x.fill();
  f(76,58,8,6,'#b9824b');f(78,60,4,1,'#fff');
  [[118,60],[78,22],[38,60]].forEach(([bx,by],i)=>{f(bx,by,5,5,'#fff');const r=g.bases[i];if(r){const p=G.P[r.id];const T=TEAMS[g.t[g.half]];f(bx-1,by-9,7,8,'#2a1d14');f(bx,by-8,5,3,T.c1);f(bx,by-5,5,3,SKIN[p.ap.sk])}});
  f(77,98,6,4,'#fff');
  if(!g.over){const T=TEAMS[g.t[g.half]];f(70,92,6,10,'#2a1d14');f(71,93,4,3,T.c1);f(71,96,4,5,'#fafafa');x.fillStyle='#d7a463';x.fillRect(74,86,1,7)}
  for(let i=0;i<3;i++){f(6+i*9,6,7,7,'#2a1d14');f(7+i*9,7,5,5,i<g.outs?'#ff5a4f':'#1a3a24')}
}
// 주요 장면 [회, 글]: 득점이 난 장면. 투수 교체·대타 줄도 c:'h'라 '—'로 시작하는 줄만 회 머리글로 본다
function scenes(g){const key=[];let hd='1회초';(g.feed||[]).forEach(x=>{if(x.t[0]==='—')hd=x.t.replace(/—/g,'').trim().split(' ')[0];else if(/점!/.test(x.t))key.push([hd,x.t])});return key}
function vPost(){
  const g=LG,home=g.t[1]===0,me=home?1:0,us=g.sc[me],th=g.sc[1-me],res=us>th?'W':us<th?'L':'T';
  const out=t=>(g.out||[]).filter(i=>G.P[i]&&G.P[i].t===t),ids=[...g.lu[me],...out(0)],pit=g.used[me];   // 도중에 빠진 타자도 기록을 보여 준다
  const mvp=Object.entries(g.bx).filter(([id])=>G.P[id]&&G.P[id].t===0).map(([id,b])=>[G.P[id],b.h*2+b.hr*4+b.rbi*2+b.r+(b.outs/3)*1.2+b.kp*.6-b.er*1.5+b.w*3+b.sv*3]).sort((a,b)=>b[1]-a[1])[0];
  const wl=k=>{const e=Object.entries(g.bx).find(([,b])=>b[k]);return e&&G.P[e[0]]?G.P[e[0]].nm:'-'};
  const fd=g.feed||[],wo=fd.some(x=>/끝내기/.test(x.t)),inn=Math.max(9,g.line[0].length,g.line[1].length);
  // 주요 장면: 득점이 난 장면(최대 5개), 회 머리글을 붙여 보여 준다
  const key=scenes(g);
  const lrow=i=>`<tr><td class="tn">${badge(g.t[i])} ${esc(TEAMS[g.t[i]].ab)}</td>${Array.from({length:inn},(_,k)=>`<td>${k<g.line[i].length?g.line[i][k]:''}</td>`).join('')}<td class="r">${g.sc[i]}</td><td>${g.hits[i]||0}</td><td>${(g.err||[0,0])[i]}</td></tr>`;
  const opp=1-me,oids=[...g.lu[opp],...out(g.t[opp])],opit=g.used[opp];
  return `<div class="mt"><section class="pn fin"><div class="wl">${pxi(res==='W'?'🏆':res==='L'?'🌧️':'⚾')}</div><b style="font-weight:400;font-size:22px">${wo&&res==='W'?'끝내기 승리':wo?'끝내기 패배':res==='W'?'승리':res==='L'?'패배':'무승부'}</b>
  <div class="big">${g.sc[0]} : ${g.sc[1]}</div><div style="display:flex;justify-content:center;gap:10px;align-items:center">${badge(g.t[0])} ${TEAMS[g.t[0]].ab} <span class="muted">@</span> ${TEAMS[g.t[1]].ab} ${badge(g.t[1])}</div>
  <p class="muted" style="font-size:13px;margin:10px 0 0">승 ${esc(wl('w'))} · 패 ${esc(wl('l'))}${wl('sv')!=='-'?' · 세 '+esc(wl('sv')):''}</p></section>
  <section class="pn"><div class="scroll"><table class="tbl pls"><tr><th></th>${Array.from({length:inn},(_,k)=>`<th>${k+1}</th>`).join('')}<th>R</th><th>H</th><th>E</th></tr>${lrow(0)}${lrow(1)}</table></div></section>
  ${key.length?`<section class="pn"><h3>주요 장면</h3><div class="pkey">${key.slice(-5).map(([h,t])=>`<p><span>${esc(h)}</span>${esc(t)}</p>`).join('')}</div></section>`:''}
  ${mvp?`<section class="pn"><h3>오늘의 ${CM()}</h3><div style="display:flex;gap:12px;align-items:center"><img class="av${tierC(mvp[0])}" src="${av(mvp[0])}" style="width:60px;height:72px" alt=""><div><b style="font-weight:400;font-size:18px">${esc(mvp[0].nm)}</b><div class="muted" style="font-size:14px">${isP(mvp[0])?`${ip(g.bx[mvp[0].id].outs)}이닝 ${g.bx[mvp[0].id].kp}삼진 ${g.bx[mvp[0].id].er}자책`:`${g.bx[mvp[0].id].ab}타수 ${g.bx[mvp[0].id].h}안타 ${g.bx[mvp[0].id].hr}홈런 ${g.bx[mvp[0].id].rbi}타점`}</div></div></div></section>`:''}
  <section class="pn"><h3>${CK()} 타자</h3><div class="scroll"><table class="tbl"><tr><th>선수</th><th>타수</th><th>안타</th><th>홈런</th><th>타점</th><th>볼넷</th><th>삼진</th></tr>${ids.map(id=>{const b=g.bx[id]||{};return `<tr><td>${esc(G.P[id]?G.P[id].nm:'')}</td><td>${b.ab||0}</td><td>${b.h||0}</td><td>${b.hr||0}</td><td>${b.rbi||0}</td><td>${b.bb||0}</td><td>${b.k||0}</td></tr>`}).join('')}</table></div></section>
  <section class="pn"><h3>${CK()} 투수</h3><div class="scroll"><table class="tbl"><tr><th>선수</th><th>이닝</th><th>투구</th><th>피안타</th><th>자책</th><th>볼넷</th><th>삼진</th></tr>${pit.map(id=>{const b=g.bx[id];return `<tr><td>${esc(G.P[id]?G.P[id].nm:'')}</td><td>${ip(b.outs)}</td><td>${b.pc}</td><td>${b.ha}</td><td>${b.er}</td><td>${b.bbp}</td><td>${b.kp}</td></tr>`}).join('')}</table></div></section>
  <details class="pn popp"><summary>${esc(TEAMS[g.t[opp]].nm)} 기록 보기</summary><div class="scroll"><table class="tbl"><tr><th>타자</th><th>타수</th><th>안타</th><th>홈런</th><th>타점</th><th>볼넷</th><th>삼진</th></tr>${oids.map(id=>{const b=g.bx[id]||{};return `<tr><td>${esc(G.P[id]?G.P[id].nm:'')}</td><td>${b.ab||0}</td><td>${b.h||0}</td><td>${b.hr||0}</td><td>${b.rbi||0}</td><td>${b.bb||0}</td><td>${b.k||0}</td></tr>`}).join('')}</table><table class="tbl" style="margin-top:8px"><tr><th>투수</th><th>이닝</th><th>투구</th><th>피안타</th><th>자책</th><th>볼넷</th><th>삼진</th></tr>${opit.map(id=>{const b=g.bx[id];return b?`<tr><td>${esc(G.P[id]?G.P[id].nm:'')}</td><td>${ip(b.outs)}</td><td>${b.pc}</td><td>${b.ha}</td><td>${b.er}</td><td>${b.bbp}</td><td>${b.kp}</td></tr>`:''}).join('')}</table></div></details>
  <button class="btn g" data-a="back">구단 사무실로</button></div>`;
}

// ================= 입력 =================
let mdT=0,mdP=[0,0];const mdOn=()=>!!document.querySelector('#app .modal,#app .rvm');   // 창이 막 열리거나 닫힌 순간 같은 자리를 두 번 탭하면 두 번째는 무시
app.addEventListener('click',e=>{
  if(performance.now()-mdT<350&&Math.hypot(e.clientX-mdP[0],e.clientY-mdP[1])<30&&e.isTrusted)return;{const m=mdOn();mdP=[e.clientX,e.clientY];setTimeout(()=>{if(mdOn()!==m)mdT=performance.now()})}
  const t=e.target.closest('[data-wk],[data-agr],[data-age],[data-cl],[data-bg],[data-ldp],[data-rvp],[data-shi],[data-stp],[data-stq],[data-stm],[data-sts],[data-rtp],[data-csub],[data-news],[data-luv],[data-simto],[data-calm],[data-cald],[data-a],[data-tab],[data-mail],[data-p],[data-sq],[data-pnx],[data-sel],[data-sp],[data-team],[data-focus],[data-up],[data-act],[data-rn],[data-rs],[data-rl],[data-fa],[data-dp],[data-pm],[data-pt],[data-tf],[data-hire],[data-trade],[data-give],[data-ext],[data-rec],[data-reck],[data-buy],[data-gem],[data-use],[data-rad],[data-cash],[data-zc],[data-mf],[data-mmore],[data-mnav],[data-pc],[data-ppos],[data-pbat],[data-pthr],[data-prnd],[data-trc],[data-trd],[data-xs],[data-xt],[data-fsp],[data-fst],[data-fsg],[data-rel],[data-xpf],[data-scout],[data-fsl],[data-scc],[data-colv],[data-hofon],[data-hofp]');if(!t)return;
  const d=t.dataset;
  if(d.cl){const c=d.cl,n=+d.n;
    if(c==='open'){if(V.v!=='cloud')V.clBack=V.v;V.v='cloud';clOpen();return}
    if(c==='back'){V.v=V.clBack||'title';render();return}
    if(c==='login'){if(isU14()&&!clGdn()){V.gdnAsk=1;render();return}clLogin();return}
    if(c==='guest'){try{localStorage.setItem(SAVE+'_lg','guest')}catch(e){}render();return}
    if(c==='gno'){V.gdnAsk=0;render();return}
    if(c==='gok'){V.gdnAsk=0;clPut(CL_GK,{v:1,d:new Date().toISOString().slice(0,10)});clLogin();return}
    if(c==='logout'){askCf('로그아웃','아직 서버에 안 올라간 저장을 먼저 올리고 로그아웃해요.<br>이 기기 세이브는 그대로 남아요.','로그아웃',async()=>{try{await clFlush()}catch(e){}clSignOut();toast('로그아웃했어요');if(V.v==='cloud')V.v=V.clBack||'title';render()});return}
    if(c==='del'){askCf('계정 삭제','서버에 있는 세이브가 모두 지워지고 로그아웃돼요. 되돌릴 수 없어요.<br>이 기기의 세이브와 다이아는 남아요.','계정 삭제',()=>clDeleteMe().then(()=>toast('계정을 삭제했어요. 이 기기 세이브는 그대로예요'),()=>toast('삭제하지 못했어요. 잠시 뒤 다시 해 주세요')).then(render));return}
    if(c==='pull'||c==='push'){if(d.ask&&!ask2('cl'+c+n))return;
      clPick(n,c).then(r=>toast({ok:c==='pull'?'서버 세이브를 불러왔어요':'서버에 올렸어요',none:'서버에 세이브가 없어요',bad:'서버 세이브를 읽지 못했어요. 이 기기 세이브는 그대로예요'}[r]||'서버에 연결하지 못했어요')).then(clOpen);return}
    return}
  if(d.agr){const c=V.agC=V.agC||{};if(d.agr==='all'){const on=!(c.t&&c.p);c.t=c.p=on}else if(d.agr==='14p'||d.agr==='u14')c.a=d.agr;else if(d.agr!=='ok')c[d.agr]=!c[d.agr];
    else if(c.t&&c.p&&c.a){const v={v:1,d:new Date().toISOString().slice(0,10)};try{localStorage.setItem(SAVE+'_agree',JSON.stringify(v));localStorage.setItem(SAVE+'_age',c.a);if(c.a==='u14')localStorage.setItem(SAVE+'_gdn',JSON.stringify(v))}catch(e){}St.consent()}render();return}
  if(d.age){try{localStorage.setItem(SAVE+'_age',d.age==='u14'?'u14':'14p')}catch(e){}St.consent();render();return}
  if(d.bg){bgSet(d.bg);render();return}
  if(d.hofon!=null){const h=hofToggle(d.hofon);if(h!==true)toast(h?'이름에 쓸 수 없는 말이 있어 랭킹에 올릴 수 없어요':`명예의 전당에는 ${HOF_MAX}명까지 등록할 수 있어요. 먼저 한 명을 내려 주세요`);V.hofL=hofLocal();render();return}
  if(d.hofp){V.hofSel=d.hofp;render();return}
  if(d.pt!==undefined){if(PL&&PL.st==='select'){PL.sel=d.pt;paintPlay()}return}
  if(d.news!==undefined){V.tab='news';if(d.news==='all')V.nid=null;else{const n=(G.news||[])[+d.news];V.nid=n?(n.id??+d.news):null}render();scrollTo(0,0);return}
  if(d.rec){V.rec=d.rec;V.recK=null;render();return}
  if(d.trade){V.tab='trade';V.tradeT=+d.trade;V.give=[];V.tradeMsg='';render();scrollTo(0,0);return}
  if(d.give){const id=+d.give;V.give=V.give||[];if(G.P[id]&&(G.P[id].foreign||retiring(G.P[id])))return;if(V.give.includes(id))V.give=V.give.filter(x=>x!==id);else if(V.give.length<3)V.give.push(id);V.tradeMsg='';render();return}
  if(d.ext){V.extMsg=extend(V.pid,+d.ext);V.extPid=V.pid;if(V.extMsg[0]==='✅')toast(V.extMsg);render();return}
  if(d.tf){const p=G.P[V.pid];if(p){p.tf=d.tf;plog(p,`훈련 방침: ${(isP(p)?TF_P:TF_B)[d.tf][0]}`);save()}render();return}
  if(d.hire!==undefined){V.hireMsg=hire(+d.hire)||'';render();return}
  if(d.a&&PL&&V.v==='play'){playAct(d.a,d);return}
  if(d.tab){if(d.ldk!=null){V.stP=d.ldk==='1';V.stK=null;V.stD=null}if(d.tab==='sched'&&V.tab!=='sched'){V.calMo=null;V.calSel=null}V.tab=d.tab;V.v='hub';V.sel=null;V.from=null;V.hireMsg=V.chMsg='';render();scrollTo(0,0);return}
  if(d.team!==undefined&&d.team!==''){V.tab='team';V.team=+d.team;V.v='hub';render();scrollTo(0,0);return}
  if(d.calm!=null){const mos=[...new Set(G.sched.map(r=>dOf(r.day).getMonth()+1))],k=mos.indexOf(V.calMo)+ +d.calm;if(mos[k])V.calMo=mos[k];V.calSel=null;render();return}
  if(d.cald!=null){V.calSel=V.calSel===+d.cald?null:+d.cald;render();return}
  if(d.simto!=null){const r=simTo(+d.simto);V.v='hub';
    if(r.why==='mail'){const rq=pendReq();toast(`📝 필독 메일이 와서 멈췄어요 (${r.n}경기 ${wlT(r.w,r.l,r.n-r.w-r.l)})`);if(rq){V.mailSeq=[rq.id];V.tab='mail';V.mail=rq.id;rq.rd=true;save()}}
    else toast(r.n?`⏩ ${r.n}경기 진행 · ${wlT(r.w,r.l,r.n-r.w-r.l)}`:'진행할 경기가 없어요');
    const y=scrollY;render();scrollTo(0,r.why==='mail'?0:y);if(r.n)St.inter();return}   // 달력에서 넘겨도 화면 위치 그대로(메일로 갈 때만 맨 위)
  if(d.pc){syncPros();const [i,k]=d.pc.split(':'),x=V.pros[+i],M={sk:SKIN.length,hc:HAIR.length,hs:8,ey:7,mo:7,fc:5,ac:9};if(k==='gl')x.ap.gl=!x.ap.gl;else x.ap[k]=((x.ap[k]||0)+1)%M[k];render();return}
  if(d.ppos){syncPros();const [i,v]=d.ppos.split(':');V.pros[+i].pos=v;if(['C','SS','2B','3B'].includes(v))V.pros[+i].thr='R';render();return}
  if(d.pbat){syncPros();const [i,v]=d.pbat.split(':');V.pros[+i].bats=v;render();return}
  if(d.pthr){syncPros();const [i,v]=d.pthr.split(':');V.pros[+i].thr=v;render();return}
  if(d.prnd!=null){syncPros();const x=V.pros[+d.prnd];x.ap=makeAp(false);render();return}
  if(d.rtp!=null){V.retPop=d.rtp==='x'?null:+d.rtp;render();const b=document.querySelector('.rvin');if(b)b.scrollTop=0;return}
  if(d.rvp){const R=G.review;R.pop=R.pop>=3?0:R.pop+1;save();render();const b=document.querySelector('.rvin');if(b)b.scrollTop=0;if(!R.pop)scrollTo(0,0);return}
  if(d.csub){const same=V.tab==='club'&&V.v==='hub';V.hireMsg='';V.csub=d.csub;V.tab='club';V.v='hub';const y=scrollY;render();scrollTo(0,same?y:0);return}   // 구단 안 작은 탭은 위치 유지
  if(d.mf){V.mailUn=!V.mailUn;V.mailN=3;render();return}
  if(d.mmore){V.mailN=(V.mailN||3)+10;render();return}
  if(d.mnav){if(d.mnav!=='null')openMail(d.mnav);return}
  if(d.mail){V.mailSeq=mailVis().map(m=>m.id);guide('mail');V.tab='mail';V.mail=d.mail;const m=G.mail.find(x=>x.id==d.mail);if(m)m.rd=true;save();render();scrollTo(0,0);return}
  if(d.act!==undefined){const m=G.mail.find(x=>x.id==V.mail);if(m&&m.acts&&!m.done)mailAct(m,m.acts[+d.act]);render();return}
  if(d.p){navPush();V.from=['team','trade','records'].includes(V.tab)?'table':V.tab;V.tab='player';V.pid=+d.p;V.v='hub';render();scrollTo(0,0);return}
  if(d.a==='goback'){navBack();return}
  if(d.luv){V.luv=d.luv;render();return}
  if(d.wk!==undefined){const n=wkTake(+d.wk);if(n)toast(`💎 ${n} 주간 미션 보상`);render();return}
  if(d.pnx){const l=sqSibs(G.P[V.pid]),i=l.indexOf(V.pid);if(i>=0){V.pid=l[(i+ +d.pnx+l.length)%l.length];V.trOpen=null;render()}return}
  if(d.sq){if(d.sq==='lu')guide('lineup');V.sq=d.sq;V.sel=null;render();return}
  if(d.sp){speed=+d.sp;paintLive();return}
  if(d.pm){V.pmode=d.pm;render();return}
  if(d.focus!==undefined){guide('scout');G.focus=+d.focus;save();render();return}
  if(d.up){const k=d.up,c=FCOST[G.fac[k]];if(c==null)return;askCf(`${FACN[k][1]} Lv.${G.fac[k]+1}`,`운영 자금 <b>${won(c)}</b>을 써서 시설을 올려요.<br>남는 돈 ${won(G.money-c)}`,'투자하기',()=>{upgrade(k);render()});return}
  if(d.rn){retireNum(G.P[+d.rn]);save();render();return}
  if(d.rs){resign(+d.rs,true);save();render();return}
  if(d.rl){const p=G.P[d.rl];askCf('재계약 포기',`<b>${esc(p.nm)}</b>${jo(p.nm,'을','를')} FA로 내보낼까요? 되돌릴 수 없어요.`,'내보내기',()=>{resign(p.id,false);save();render()});return}
  if(d.fa){const r=faOffer(+d.fa,+d.m,2);if(r.startsWith('✅')){V.faSign={id:+d.fa,msg:r.slice(2)};V.faMsg=''}else V.faMsg=r;save();render();return}
  if(d.dp){draftPick(+d.dp);render();return}
  if(d.sel){if(!V.sel)V.sel=d.sel;else if(V.sel===d.sel)V.sel=null;else{swapSel(V.sel,d.sel);V.sel=null;save()}render();return}
  if(d.buy){buyItem(d.buy);render();return}
  if(d.ldp!=null){V.ldP=d.ldp==='1';render();return}
  if(d.stp!=null){V.stP=d.stp==='1';V.stK=null;V.stD=null;render();return}
  if(d.stq){V.stQ=V.stQ===false;render();return}
  if(d.stm){V.stM=!V.stM;render();return}
  if(d.sts){const C=V.stP?ST_P:ST_B,c=C.find(x=>x[0]===d.sts);if(V.stK===d.sts&&V.stD!=null)V.stD=-V.stD;else if(V.stK===d.sts)V.stD=(c[4]?1:-1)*-1;else{V.stK=d.sts;V.stD=null}render();return}
  if(d.shi){V.shopOpen=V.shopOpen===d.shi?null:d.shi;render();return}
  if(d.cash!=null){buyCash(+d.cash);render();return}
  if(d.gem!=null&&d.gem!==''){buyGem(+d.gem);render();return}
  if(d.zc!=null){const i=+d.zc;const pid=V.zonePick;V.zonePick=null;if(i>=0){useZone(G.P[pid],i);if(G.inv.zone>0)V.zonePick=pid}const y=scrollY;render();scrollTo(0,y);return}   // 남은 리롤이 있으면 고르기 모드 유지 → 연속으로 칸만 누름
  if(d.scout){V.xMsg=scSend(+d.scout);toast(V.xMsg);render();return}
  if(d.colv){const [r,l]=d.colv.split(':');V.hireMsg=coachLevel(r,+l);toast(V.hireMsg);render();return}
  if(d.scc){const [k,v]=d.scc.split(':');scInit();G.sc2.crit[k]=['minOvr','ageMax','maxSal'].includes(k)?+v:v;render();return}
  if(d.xs){V.xsub=d.xs;V.xMsg='';render();return}
  if(d.xt){V.xteam=+d.xt;render();return}
  if(d.xpf){V.xpf=d.xpf;render();return}
  if(d.fsp){V.fsPos=d.fsp;render();return}
  if(d.fst){V.fsTier=d.fst;render();return}
  if(d.fsl){V.fsLv=+d.fsl;render();return}
  if(d.fsg){V.xMsg=fsSign(+d.fsg);toast(V.xMsg);render();return}
  if(d.rel){V.relAsk=+d.rel;render();return}
  if(d.trd!=null){const p=G.P[V.pid];V.trCard=p&&p.tr[+d.trd];const y=scrollY;render();scrollTo(0,y);return}
  if(d.trc!=null){const i=+d.trc,pid=V.trPick;V.trPick=null;if(i>-9)useTrait(G.P[pid],i);render();return}
  if(d.rad){adStart(d.rad,d.rad==='gem'?null:G.P[V.pid]);return}
  if(d.use==='trait'&&G.P[V.pid]&&G.P[V.pid].tr.some(isLegTr)&&(G.inv.trait||0)>0){V.trAsk={rr:!!d.rr};const y=scrollY;render();scrollTo(0,y);return}
  if(d.use==='trait'){useTrait(G.P[V.pid]);const y=scrollY;render();if(d.rr)scrollTo(0,y);else{const el=document.getElementById('trsec');if(el)el.scrollIntoView({block:'center'})}return}
  if(d.use){if(d.use==='zone'){V.zonePick=V.pid;const y=scrollY;render();if(d.rr)scrollTo(0,y);else{const el=document.getElementById('zpick');if(el)el.scrollIntoView({block:'center'})}return}else if(d.use==='pot')usePot(G.P[V.pid]);else if(d.use==='grow')useGrow(G.P[V.pid]);else if(d.use==='draft')useDraft();render();return}
  const a=d.a;
  if(a==='parno'){V.parAsk=null;render();return}
  if(a==='parok'){const id=V.parAsk&&V.parAsk.id;V.parAsk=null;if(id)St.buy(id);render();return}
  if(a==='trno'){V.trAsk=null;const y=scrollY;render();scrollTo(0,y);return}
  if(a==='tryes'){V.trAsk=null;useTrait(G.P[V.pid]);const y=scrollY;render();scrollTo(0,y);return}
  if(a==='trclose'){V.trCard=null;const y=scrollY;render();scrollTo(0,y);return}
  if(a==='noop')return;
  if(a==='tutnext'){if(++V.tut>=TUT.length)tutEnd();render();return}
  if(a==='tutskip'){tutEnd();render();return}
  if(a==='relno'){V.relAsk=null;render();return}
  if(a==='relok'){const id=V.relAsk;V.relAsk=null;V.xMsg=releaseP(id);toast(V.xMsg);render();return}
  if(a==='capup'){const c=capCost();askCf(`샐러리캡 +${won(CAP_STEP)}`,`운영 자금 <b>${won(c)}</b>을 써서 샐러리캡을 ${won(capNow())} → ${won(capNow()+CAP_STEP)}${ro(won(capNow()+CAP_STEP))} 늘려요.<br>남는 돈 ${won(G.money-c)}`,'늘리기',()=>{V.xMsg=buyCap();toast(V.xMsg);render()});return}
  if(a==='torel'){V.tab='xfer';V.xsub='mine';render();scrollTo(0,0);return}
  if(a==='scauto'){V.xMsg=scAutoStart();toast(V.xMsg);render();return}
  if(a==='hard'){V.hardAsk=1;render();return}
  if(a==='hardno'){V.hardAsk=0;render();return}
  if(a==='hardok'){V.hardAsk=0;toast(goHard());render();return}
  if(a==='noad'){buyNoAd();render();return}
  if(a==='postall'){postAll();save();render();return}
  if(a==='postpopx'){if(G.post)G.post.pop=0;save();V.v='hub';V.tab='home';render();scrollTo(0,0);return}
  if(a==='postresx'){V.postRes=0;render();return}
  if(a==='ksx'){G.ksPop=0;save();render();return}
  if(a==='fsgo'){V.xMsg=fsRequest(V.fsPos||'SP',V.fsTier||'mid',V.fsLv||3);render();return}
  if(a==='new'){let n=0;for(let i=1;i<=SLOTS&&!n;i++)if(!slotInfo(i))n=i;if(n){V.slotN=n;V.v='new1'}else{V.slotNew=1;V.v='slots'}render();return}
  if(a==='tset'||a==='tsetx'){V.tset=a==='tset';render();return}
  if(a==='slots'){V.slotNew=0;V.v='slots';render();return}
  if(a==='ach'){V.v='ach';render();scrollTo(0,0);return}
  if(a==='hof'){V.v='hall';V.hofTab=V.hofTab||'all';V.hofSel=null;V.hofL=hofScan();render();scrollTo(0,0);if(V.hofTab==='all')hofLoad();return}
  if(a==='hofme'||a==='hofall'){V.hofTab=a==='hofme'?'me':'all';V.hofSel=null;render();if(V.hofTab==='all'&&(!V.hofR||V.hofR.st!=='ok'))hofLoad();return}
  if(a==='hofre'){hofLoad();return}
  if(a==='hofrep'||a==='hofblk'){const r=((V.hofR||{}).list||[]).find(x=>x.lid===d.lid);if(!r)return;if(a==='hofrep'){hofAskRep(r);return}hofBlock(r.dev);V.hofSel=null;toast('이 감독을 차단했어요');render();return}
  if(a==='hofunblk'){try{localStorage.removeItem(HOF_BL_K)}catch(e){}render();return}
  if(a==='hofx'){if(e.target.closest('.hofx-in')&&!e.target.closest('.hofx-x'))return;V.hofSel=null;render();return}
  if(a==='slot'){const n=+d.n,go=()=>{if(load(n)){vReset();render()}else vRescue(n).then(ok=>{if(ok){vReset();toast('✅ 예비 저장으로 복구했어요')}else toast('❌ 이 저장을 읽지 못했어요');render()})};
    if(VT.done)go();else Promise.race([VT.boot,new Promise(r=>setTimeout(r,3000))]).then(go);return}   // 켜자마자 누르면 예비 확인이 끝난 뒤에 연다(옛 저장이 열려 새것을 덮지 않게)
  if(a==='slotnew'){const n=+d.n;if(slotInfo(n)&&!ask2('new'+n))return;V.slotN=n;V.slotNew=0;V.v='new1';render();return}
  if(a==='cfno'){V.cf=null;render();return}
  if(a==='attok'){const n=attTake();if(n)toast(`💎 ${n} 출석 보상`);render();return}
  if(a==='mailall'){G.mail.forEach(m=>{if(!m.req)m.rd=true});save();render();return}
  if(a==='lvgo'||a==='lvauto'){const o=liveGet();if(!o){liveClear();render();return}if(a==='lvgo'){resumePlay(o);return}liveAuto(o);V.tab='home';render();scrollTo(0,0);return}
  if(a==='cfok'){const f=V.cf&&V.cf.go;V.cf=null;if(f)f();else render();return}
  if(a==='slotdel'){const n=+d.n,m=slotInfo(n)||{};askCf(`슬롯 ${n} 삭제`,`<b>${esc(m.club||'이 세이브')}</b>의 진행이 모두 사라지고 되돌릴 수 없어요.${typeof clSignedIn==='function'&&clSignedIn()?' 서버에 백업된 이 슬롯도 함께 지워져요.':''}<br>다이아는 남아서 다른 슬롯에서 쓸 수 있어요.`,'삭제',()=>{delSlot(n);if(n===SLOT)G=null;if(typeof clDelSlot==='function')clDelSlot(n);if(!hasSave()){V.v='title'}render()});return}
  if(a==='ftitle'){V.v='title';render();return}
  if(a==='title'||a==='totitle'){V.v='title';render();return}
  if(a==='hair'){V.mgr.nm=($('#mnm')||{}).value||V.mgr.nm;V.mgr.ap=Object.fromEntries(MF.map(([k,,n])=>[k,Math.floor(Math.random()*n)]));render();return}
  if(a==='mf'){V.mgr.nm=($('#mnm')||{}).value||V.mgr.nm;const f=mgrFace0(),n=MF.find(x=>x[0]===t.dataset.k)[2];f[t.dataset.k]=((f[t.dataset.k]||0)+(+t.dataset.d)+n)%n;render();return}
  if(a==='n1'){const nm=($('#mnm').value||'').trim();if(!nm){$('#mnm').focus();$('#mnm').placeholder='이름을 적어주세요';return}V.mgr.nm=nm;let sk=0;try{sk=localStorage.getItem(SAVE+'_story')}catch(e){}V.v=sk?'new2':'story';V.storyI=0;render();scrollTo(0,0);return}   // 이야기는 처음 커리어에서만, 두 번째부터 바로 구단 계약
  if(a==='snext'||a==='sskip'){if(a==='snext'&&(V.storyI||0)<STORY.length-1){V.storyI++;render()}else{try{localStorage.setItem(SAVE+'_story','1')}catch(e){}V.v='new2';render();scrollTo(0,0)}return}
  if(a==='sprev'){if(V.storyI>0){V.storyI--;render()}else{V.v='new1';render()}return}
  if(a==='story0'){V.v='story';V.storyI=STORY.length-1;render();return}
  if(a==='club'){clubRead();V.club[d.k]=d.k==='sh'?+d.v:d.v;applyClub(V.club);const y=scrollY;render();scrollTo(0,y);return}
  if(a==='n2'){clubRead();const miss=['chome','cnick','cab','cic'].find(id=>!(($('#'+id)||{}).value||'').trim());if(miss){const el=$('#'+miss);el.focus();el.placeholder='적어주세요';return}applyClub(V.club);
    if(!V.pros)V.pros=[newPro('SS'),newPro('SP')];V.v='new3';render();scrollTo(0,0);return}
  if(a==='back2'){syncPros();V.v='new2';render();return}
  if(a==='sign'){syncPros();const bad=V.pros.findIndex(x=>!x.nm.trim());if(bad>=0){const el=$('#pnm'+bad);if(el){el.focus();el.placeholder='이름을 적어주세요'}return}
    if(V.slotN)SLOT=V.slotN;   // 계약서에 서명할 때 비로소 저장 칸을 바꾼다(그 전에 앱을 끄면 하던 게임이 새 칸을 덮어쓰지 않게)
    newGame(V.mgr.nm,V.mgr.hair,V.pros.map(x=>({...x,nm:x.nm.trim()})),V.club);G.mgr.ap={...mgrFace0()};save();vReset();render();scrollTo(0,0);return}
  if(a==='cont'){const rq=pendReq();if(rq){toast(rq.rd&&rq.need?'📝 메일에서 먼저 결정해 주세요':'📝 필독 메일을 먼저 읽어 주세요');V.mailSeq=[rq.id];V.tab='mail';V.mail=rq.id;rq.rd=true;save();render();scrollTo(0,0);return}if(G.phase==='off'&&[2,3,4].includes(G.off.step)){V.offAsk=1;render();return}   // 재계약·FA·드래프트는 넘기기 전에 한 번 더 묻는다
    V.faMsg='';cont();if(V.v==='hub')render();return}
  if(a==='offno'){V.offAsk=0;render();return}
  if(a==='fasx'){V.faSign=null;render();return}
  if(a==='offok'){V.offAsk=0;V.faMsg='';cont();if(V.v==='hub')render();return}
  if(a==='auto'){autoTeam(G.teams[0]);save();render();return}
  if(a==='posw'){toast('⚠ '+d.v);const y=scrollY;render();scrollTo(0,y);return}
  if(a==='rest'){const ch=restRotate();save();toast(ch.length?`🔄 ${ch.slice(0,4).join(', ')}${ch.length>4?' 외':''}`:'👍 모두 체력이 괜찮아서 그대로 둘게요');render();return}
  if(a==='golu'){guide('lineup');V.v='hub';V.tab='squad';V.sq='lu';render();scrollTo(0,0);return}
  if(a==='adconsent'){St.privacyForm();return}
  if(a==='restore'){St.restore();return}
  if(a==='mute'){doptSet('m',!isMute());render();return}
  if(a==='bgmt'){doptSet('b',bgmOn());if(bgmOn())bgmStart();else bgmStop();render();return}
  if(a==='vibt'){doptSet('v',!noVib());render();if(!noVib())vib(30);return}
  if(a==='cheap'){V.chMsg=cheapSign(+d.v);render();return}
  if(a==='tradego'){askCf('트레이드 제안','상대가 받아들이면 바로 성사되고 되돌릴 수 없어요.','제안하기',()=>{V.tradeMsg=doTrade(V.tradeT,V.give||[]);if(V.tradeMsg.startsWith('✅')){toast(V.tradeMsg);V.give=[];V.pid=V.tradeT;V.tab='player'}render()});return}
  if(a==='guideoff'){G.guide=G.guide||{};G.guide.off=1;save();render();return}
  if(a==='dauto'){draftAuto();save();render();return}
  if(a==='play'){guide('play');ac();startPlay(V.pmode||'hl');return}
  if(a==='live2play'){if(LG&&!LG.over){ac();liveToPlay()}return}
  if(a==='watch'||a==='quick'){
    const m=curM();LG=newGameSim(m.h,m.a,true);say(LG,`— 1회초 ${TEAMS[m.a].ab} 공격 —`,'h');
    if(a==='quick'){runSim(LG);ourDone(LG);V.v='post'}else{speed=1;V.v='live'}
    render();scrollTo(0,0);return}
  if(a==='skip'){runSim(LG);liveSave(LG,'txt',0);paintLive();return}
  if(a==='post'){ourDone(LG);V.v='post';render();scrollTo(0,0);return}
  if(a==='back'){V.v='hub';V.tab='home';render();scrollTo(0,0);return}
});
window.__dbg={get G(){return G},cont,V,get PL(){return PL}};
render();

function tTrade(){
  const t=G.P[V.tradeT];if(!t||t.t<1||t.foreign)return `<button class="btn w" data-tab="xfer">← 이적 센터</button><section class="pn">트레이드 대상이 없어요.</section>`;
  const give=V.give=(V.give||[]).filter(i=>G.P[i]&&G.P[i].t===0),ev=tradeEval(t.id,give),pct=Math.min(100,Math.round(ev.r*100));
  const mood=!give.length?'보낼 선수를 골라 주세요':ev.ok?'수락할 것 같아요 👍':ev.r>.8?'거의 다 왔어요':ev.r>.5?'아직 부족해요':'관심 없어요';
  const ours=G.teams[0].ids.map(i=>G.P[i]).sort((a,b)=>ovr(b)-ovr(a));
  return `<button class="btn w" data-tab="xfer" style="align-self:flex-start">← 이적 센터</button>
  <section class="pn"><h3>트레이드 협상<small>${TEAMS[t.t].nm}</small></h3><div class="pl">${plRow(t,`연봉 ${won(t.sal)}`)}</div>
  <div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">상대 구단 반응</span><span>${mood}</span></div><div class="meter"><i style="width:${pct}%;background:${ev.ok?'#2ea55a':ev.r>.8?'#e0a12a':'#e5483e'}"></i></div></div>
  ${V.tradeMsg?`<p class="chip" style="white-space:normal;margin-top:8px">${esc(V.tradeMsg)}</p>`:''}
  <button class="btn g" style="width:100%;margin-top:10px" data-a="tradego" ${give.length&&tradeOpen()?'':'disabled'}>제안하기 (${give.length}명 보냄)</button>
  <p class="muted" style="font-size:13px;margin:8px 0 0">🎯 ${TEAMS[t.t].ab}의 약한 포지션: <b style="color:var(--ink)">${ev.weak.map(x=>PNAME[x]||x).join(' · ')}</b> — 이 포지션 선수를 보내면 15% 더 쳐줘요. 같은 포지션 계열을 보내도 더 쳐주고, 최대 3명까지 보낼 수 있어요. 외국인 선수는 트레이드할 수 없어요.</p></section>
  <section class="pn"><h3>보낼 선수 고르기</h3><div class="pl">${ours.map(p=>`<div class="dp${give.includes(p.id)?' on':''}">${plRow(p,`${ev.weak.includes(posGrp(p))?'🎯 ':''}연봉 ${won(p.sal)}`)}${p.foreign||retiring(p)||relYrs(p)<=0?`<button class="btn" disabled>${p.foreign?'불가':p.yrs<=0?'계약 만료':'은퇴 예정'}</button>`:`<button class="btn${give.includes(p.id)?'':' w'}" data-give="${p.id}" ${!give.includes(p.id)&&give.length>=3?'disabled':''}>${give.includes(p.id)?'빼기':'보내기'}</button>`}</div>`).join('')}</div></section>`;
}
function newsPanel(n){const ns=(G.news||[]).slice(0,n);ns.forEach(x=>x.rd=1);return ns.length?`<section class="pn"><h3>리그 뉴스<small data-news="all" style="cursor:pointer;text-decoration:underline">전체 보기</small></h3>${ns.map((x,i)=>`<button class="goal nwi" data-news="${i}"><span>${pxi(x.ic)}</span><div><b style="font-size:14px">${esc(x.t)}</b><small>${x.y} · ${fDs(x.d,x.y)}${x.art?' · 📸 사진 기사':''}</small></div></button>`).join('')}</section>`:''}
// ---- 기사 사진: 새 유니폼을 들고 찍는 입단 사진 (픽셀 캔버스)
const DIG={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'};
const photoC={};
function pressPhoto(art,key){if(photoC[key])return photoC[key];const W=96,H=64,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};const T=TEAMS[art.k==='trade'?art.tb:art.t];
  // 배경: 구단 색 백드롭 + 로고 반복 + 카메라 플래시
  f(0,0,W,H,T.c1);x.globalAlpha=.25;for(let yy=2;yy<44;yy+=10)for(let xx=(yy/10%2)*6;xx<W;xx+=12){f(xx,yy,6,6,T.c2)}x.globalAlpha=1;
  x.globalAlpha=.18;f(0,0,W,H,'#000');x.globalAlpha=1;f(0,44,W,20,'#3a2a1e');f(0,44,W,1,'#00000066');
  for(const [a,b] of [[8,6],[84,10],[20,30],[74,34],[50,4]]){x.globalAlpha=.85;f(a,b,3,3,'#fff');f(a-1,b+1,5,1,'#fff');f(a+1,b-1,1,5,'#fff');x.globalAlpha=1}
  const jersey=(cx,cy,TT,num)=>{const O='#2a1d14',w=30,h=26,L=cx-w/2;f(L-1,cy-1,w+2,h+2,O);f(L,cy,w,h,'#fafafa');f(L-5,cy,5,9,O);f(L+w,cy,5,9,O);f(L-4,cy+1,4,7,'#fafafa');f(L+w,cy+1,4,7,'#fafafa');
    f(L,cy,w,3,TT.c1);f(cx-4,cy-1,8,3,O);f(cx-3,cy-1,6,2,TT.c2);f(L,cy+h-3,w,3,TT.c1);
    const s=String(num??0).slice(-2),dw=8,ox0=Math.round(cx-(s.length*dw-2)/2);s.split('').forEach((d,i)=>{const pat=DIG[d]||DIG[0];for(let k=0;k<15;k++)if(pat[k]==='1')f(ox0+i*dw+(k%3)*2,cy+6+Math.floor(k/3)*3,2,3,TT.c1)})};
  const person=(pl,px,TT,scale)=>{const a=avatarCanvas(pl.ap,TT.c1,TT.c2,pl.pit,pl.cat);x.imageSmoothingEnabled=false;x.drawImage(a,px,10,20*scale,24*scale)};
  if(art.k==='trade'){const A=art.a[0],B=art.b[0],TA=TEAMS[art.ta],TB=TEAMS[art.tb];
    if(A){person(A,6,TB,2);}if(B){person(B,50,TA,2)}
    const arr=(y,dir)=>{f(43,y,10,2,'#fff');const tip=dir>0?53:42;for(let k=0;k<4;k++)f(tip-dir*k-(dir>0?1:0),y-k+1-1,1,2+2*k-0,'#fff')};arr(22,1);arr(34,-1)}
  else{person(art.pl,8,{c1:'#9a9aa8',c2:'#ffffff'},2);jersey(66,18,T,art.pl.num)}
  return photoC[key]=c.toDataURL()}
function artBody(n){const a=n.art;if(!a)return n.b?`<p style="margin:0;white-space:pre-line">${esc(n.b)}</p>`:`<p style="margin:0">${esc(n.t)}</p>`;
  if(a.k==='trade'){const L=(arr,to)=>arr.map(p=>`<b>${esc(p.nm)}</b>(${PNAME[p.pos]}, ${p.age}세, 오버롤 ${p.ovr})`).join(', ');
    return `<p style="margin:0 0 8px">${TEAMS[a.ta].nm}${jo(TEAMS[a.ta].nm,'과','와')} ${TEAMS[a.tb].nm}${jo(TEAMS[a.tb].nm,'이','가')} 트레이드에 합의했습니다.</p><p style="margin:0 0 4px">➡️ ${TEAMS[a.tb].ab} 유니폼: ${L(a.a)}</p><p style="margin:0">➡️ ${TEAMS[a.ta].ab} 유니폼: ${L(a.b)}</p>`}
  const p=a.pl;return `<p style="margin:0 0 8px">${TEAMS[a.t].nm}${jo(TEAMS[a.t].nm,'이','가')} ${a.from?a.from+' 출신 ':''}${a.k==='fgn'?'외국인 ':''}${PNAME[p.pos]} <b>${esc(p.nm)}</b>${p.flag?' '+p.flag:''}(${p.age}세, 오버롤 ${p.ovr})${jo(p.nm,'과','와')} 계약했습니다. 등번호는 ${p.num}번입니다.</p>
    <div class="artk"><div><small>계약 기간</small><b>${a.yrs}년</b></div><div><small>계약금</small><b>${won(a.bonus)}</b></div><div><small>연봉</small><b>${won(a.sal)}</b></div><div><small>총액</small><b>${won(a.bonus+a.sal*a.yrs)}</b></div></div>`}
function tNews(){const ns=G.news||[];ns.forEach(x=>x.rd=1);
  if(V.nid!=null){const n=ns.find(x=>x.id===V.nid)||ns[V.nid];if(n){const ph=n.art?`<img class="press" src="${pressPhoto(n.art,'n'+n.id+n.t)}" alt="입단 사진">`:'';
    return `<button class="btn w" data-news="all" style="align-self:flex-start">← 리그 뉴스</button><section class="pn"><div class="muted" style="font-size:13px">${n.ic} 픽셀리그 뉴스 · ${n.y} ${fDs(n.d,n.y)}</div><h3 style="margin:6px 0 10px;font-size:18px">${esc(n.t)}</h3>${ph}<div style="margin-top:10px;font-size:15px;line-height:1.6">${artBody(n)}</div></section>`}}
  const top=ns[0],front=top?`<section class="pn paper" data-news="0" style="cursor:pointer"><div class="mast"><b>픽셀리그 일보</b><small>${top.y} · ${fDs(top.d,top.y)}</small></div><h2>${esc(top.t)}</h2><img class="press" src="${top.art?pressPhoto(top.art,'n'+top.id+top.t):newsPhoto(top)}" alt=""><p class="muted" style="margin:6px 0 0;font-size:12px">${top.art?'사진 기사 · 눌러서 전문 보기':'1면 기사'}</p></section>`:'';
  return `<button class="btn w" data-tab="home" style="align-self:flex-start">← 홈</button>${front}<section class="pn"><h3>지난 기사<small>${Math.max(0,ns.length-1)}개</small></h3>${ns.map((x,i)=>i===0?'':`<button class="goal nwi" data-news="${i}"><span>${pxi(x.ic)}</span><div><b style="font-size:14px">${esc(x.t)}</b><small>${x.y} · ${fDs(x.d,x.y)}${x.art?' · 📸 사진 기사':''}</small></div></button>`).join('')||'<p class="muted" style="margin:0">지난 기사가 없어요.</p>'}</section>`}

function finTable(f,last){const rows=[['gate','입장 수입'],['bonus','승리 보너스·중계'],['sponsor','스폰서'],['support','모기업 지원금'],['salary','선수 연봉'],['staff','코치 연봉·영입'],['facility','시설 투자'],['fa','FA 계약금'],['gem','다이아 환전'],['goal','구단 목표 보상'],['hard','하드 모드 축하금']];
  const v=(o,k)=>o&&o[k]?won(o[k]):'-',tot=o=>o?Object.entries(o).filter(([k])=>k!=='y').reduce((a,[,x])=>a+x,0):0;
  return `<div class="scroll"><table class="tbl"><tr><th>항목</th><th>올해</th><th>${last?last.y:'지난'} 시즌</th></tr>${rows.map(([k,l])=>`<tr><td>${l}</td><td>${v(f,k)}</td><td>${v(last,k)}</td></tr>`).join('')}<tr><td><b style="font-weight:400">합계</b></td><td>${won(tot(f))}</td><td>${last?won(tot(last)):'-'}</td></tr></table></div>`}

// ---- 기록실
function tRecords(){
  // v0.97.68: 인게임 명예의 전당 탭은 없앰(처음 화면 명예의 전당은 그대로). 구단 기록 + 영구결번만
  let body='';
  {
    const R=clubRec(),gone=c=>(G.legends||[]).some(L=>L.id===c.id)&&!G.P[c.id];
    const best=(key,k,f=c=>c.v)=>{const c=R.s[k];return `<tr><td>${key}</td><td>${c?esc(c.nm):'-'}</td><td>${c?c.y:''}</td><td>${c?f(c):'-'}</td></tr>`};
    const cbest=(key,k)=>{const c=R.c[k];return `<tr><td>${key}</td><td>${c?esc(c.nm)+(gone(c)?' (은퇴)':''):'-'}</td><td>${c?c.v:'-'}</td></tr>`};
    body=`<section class="pn"><h3>${CK()} 한 시즌 최고 기록</h3><div class="scroll"><table class="tbl"><tr><th>부문</th><th>선수</th><th>시즌</th><th>기록</th></tr>
    ${best('홈런','hr')}${best('안타','h')}${best('타점','rbi')}${best('도루','sb')}${best('타율(80타수↑)','avg',avg)}
    ${best('승리','w')}${best('탈삼진','kp')}${best('세이브','sv')}</table></div></section>
    <section class="pn"><h3>${CK()} 통산 1위</h3><div class="scroll"><table class="tbl"><tr><th>부문</th><th>선수</th><th>기록</th></tr>${cbest('홈런','hr')}${cbest('안타','h')}${cbest('타점','rbi')}${cbest('승리','w')}${cbest('탈삼진','kp')}${cbest('세이브','sv')}</table></div></section>
    ${histPanel()}
    ${G.rnum.length?`<section class="pn"><h3>${CK()} 영구결번</h3>${G.rnum.map(r=>`<div class="goal"><span>🎽</span><div><b>${r.num}번 ${esc(r.nm)}</b><small>${r.y} 지정 · ${PNAME[r.pos]||''}</small></div></div>`).join('')}</section>`:''}`;
  }
  return `<button class="btn w" data-tab="table" style="align-self:flex-start">← 순위</button>${body}`;
}
// ---- 선수 비교 (트레이드 메일용)
function cmpGrid(a,b,extra){const keys=isP(a)&&isP(b)?PA:!isP(a)&&!isP(b)?BA:null;
  const bar=(p,k)=>{const v=attrView(p,k,p.a[k]);return `<div class="cb"><i style="width:${v.v==null?0:Math.round(v.v/AMAX*100)}%;background:${v.v==null?'#999':acol(v.v)}"></i><span>${v.txt}</span></div>`};
  const head=p=>`<div class="ch2" data-p="${p.id}"><img class="av${tierC(p)}" src="${av(p)}" alt=""><b>${esc(p.nm)}</b><small>${p.t>=0?TEAMS[p.t].ab:''} · ${PSHORT[p.pos]} · ${p.age}세</small><b class="ovn" style="color:${acol(ovr(p))}">${ovr(p)}</b></div>`;
  const all={...(keys||{}),...(extra?{}:{...MA,...FA})};
  const info=extra?`<div class="lb">오버롤</div><div class="cv">${Math.round(ovrView(a))}</div><div class="cv">${Math.round(ovrView(b))}</div><div class="lb">연봉</div><div class="cv">${won(a.sal)}</div><div class="cv">${won(b.sal)}</div><div class="lb">남은 계약</div><div class="cv">${a.yrs}년</div><div class="cv">${b.yrs}년</div>`:'';
  return `<div class="cmpg"><div></div>${head(a)}${head(b)}${info}${Object.entries(all).map(([k,l])=>`<div class="lb">${l}</div>${bar(a,k)}${bar(b,k)}`).join('')}</div>${keys?'':'<p class="muted" style="font-size:13px">타자와 투수라 세부 능력치는 비교하지 않아요.</p>'}`}
function guide(k){if(!G)return;G.guide=G.guide||{};if(!G.guide[k]){G.guide[k]=1;save()}}

function draftRerollBtn(){if(!canDraftReroll())return '';return `<button class="btn w" data-use="draft" style="width:100%;margin:0 0 8px" ${G.inv.draft<1?'disabled':''}>🔄 드래프트 후보 다시 뽑기 <small>(보유 ${G.inv.draft}개)</small></button>`}
// 확률형 아이템 확률 표시 (특성 뽑기: core.js pickTrait / useTrait, 존: useZone, 드래프트: DRAFT_PROB)
// 특성 하나를 뽑을 때 각 특성의 확률 = 등급 확률 ÷ 그 등급에서 그 선수(타자·투수)가 가질 수 있는 특성 수 (core.js pickTrait와 같은 규칙)
const TR_TIER=[['일반',77,'sv'],['희귀',20,'gd'],['전설',3,'lg']]; // 색은 특성 카드와 같은 은·금·홀로그램
function trProbTab(){const ks=Object.keys(TRAITS),lv=t=>TRAITS[t][2]||0,okT=(t,ty)=>TRAITS[t][0]==='a'||TRAITS[t][0]===ty,f=x=>(Math.round(x*100)/100)+'%';
  let h='<table class="ptab"><tr><th>분류</th><th>특성</th><th>타자</th><th>투수</th></tr>';
  TR_TIER.forEach(([nm,pc,c],l)=>{const L=ks.filter(t=>lv(t)===l),nb=L.filter(t=>okT(t,'b')).length,np=L.filter(t=>okT(t,'p')).length;
    L.forEach((t,j)=>{h+=`<tr class="pt-${c}">${j?'':`<td rowspan="${L.length}" class="ptier"><b>${nm}</b><br>${pc}%</td>`}<td style="text-align:left">${t}</td><td>${okT(t,'b')?f(pc/nb):'—'}</td><td>${okT(t,'p')?f(pc/np):'—'}</td></tr>`})});
  return h+'</table>'}
function shopProb(k){const T=(h,r)=>`<table class="ptab"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</table>`;let b='';
  if(k==='trait')b=`<b>특성 개수</b>${T(['0개','1개','2개','3개'],[['10%','40%','30%','20%']])}<b>특성 1개마다 확률</b>${trProbTab()}`;
  else if(k==='zone')b=`고른 칸: 지금 등급을 뺀 나머지 4개 등급(콜드·쿨·보통·웜·핫 중) 각각 25%.<br>무작위 칸: 고른 칸을 뺀 8칸 중 한 칸이 각각 12.5%, 그 칸의 새 등급도 나머지 4개 중 각각 25%.`;
  else if(k==='draft'){const yl=G.fac.youth;b=`후보 1명의 잠재력 구간 확률 (유소년 아카데미 레벨별)${T(['레벨','90+','85~89','80~84','70~79','69↓'],Object.entries(DRAFT_PROB).map(([l,[e]])=>[l==yl?`<b>Lv${l}</b>`:`Lv${l}`,...e.map(x=>x+'%')]))}`}
  return b?`<details class="prob"><summary>확률 보기</summary><div>${b}</div></details>`:''}
function tShop(){
  return `<button class="btn w" data-tab="club" style="align-self:flex-start">← 구단</button>
  <section class="pn"><h3><span>💎 다이아 상점</span><small>보유 💎 ${G.gem}</small></h3>
  <div class="gems">${GEM_PK.map(([n,pr],i)=>`<button class="gemb" data-gem="${i}">${(gemPool().fp||[]).includes(n)?'':'<em class="gx2">첫 구매 2배</em>'}<b>💎 ${n.toLocaleString()}</b>${gemBonus(i)>=5?`<i class="gbo">+${gemBonus(i)}% 더</i>`:''}<small>${St.price('gem_'+n)||pr}</small></button>`).join('')}</div><p class="muted" style="margin:10px 0 0;font-size:12px;line-height:1.5">다이아는 모든 저장 슬롯이 같이 써요. ${St.ios?'앱을 지우면 남은 다이아가 사라져요':'게스트로 하다 앱을 지우면 남은 다이아가 사라져요 — 구글 로그인하면 세이브와 함께 서버에 보관돼요'}(광고 제거는 구매 복원으로 되살릴 수 있어요). 사용하지 않은 다이아는 구매 후 7일 안에 ${St.ios?'애플에':'구글 플레이에서'} 환불을 요청할 수 있어요.</p></section>
  <section class="pn"><h3><span>🚫 광고 제거</span><small>${noAds()?'구매 완료':NOAD_PR}</small></h3><div class="shopit"><span class="ic">🚫</span><div><b>광고 없이 플레이</b><small>일정 건너뛰기 광고가 영원히 사라져요. 저장 슬롯 3칸 모두 적용돼요.</small></div><button class="btn g" data-a="noad" ${noAds()?'disabled':''} >${noAds()?'✅ 적용 중':St.price('no_ads')||NOAD_PR}</button></div></section>
  ${radOn()?`<section class="pn"><h3><span>🎬 광고 보고 받기</span><small>오늘 ${radLeft('gem')}/${RADS.gem.n}회 남음</small></h3><div class="shopit"><span class="ic">💎</span><div><b>다이아 ${RADS.gem.v}개</b><small>${noAds()?'광고 제거 구매자: 광고 없이 바로 받아요.':'짧은 광고를 보면 다이아를 드려요. 하루 '+RADS.gem.n+'번까지.'}</small></div><button class="btn g" data-rad="gem" ${radCan('gem')?'':'disabled'}>🎬 받기</button></div></section>`:''}
  <section class="pn"><h3><span>💰 구단 자금</span><small>보유 ${won(G.money)}</small></h3><div class="gems" style="grid-template-columns:1fr 1fr 1fr">${CASH_PK.map(([g,m,bo],i)=>`<button class="gemb" data-cash="${i}" ${G.gem<g?'disabled':''}><b>${won(m)}</b>${bo?`<small style="color:#d9480f;font-weight:700">+보너스 ${won(bo)}</small>`:''}<small>💎 ${g}</small></button>`).join('')}</div></section>
  <section class="pn"><h3>아이템<small>보유 수량</small></h3>${Object.entries(SHOP_IT).map(([k,it])=>{const pb=shopProb(k),op=V.shopOpen===k;return `<div class="sit"><span class="ic">${it.ic}</span><div class="tx"><b class="nm">${it.nm}<span class="own">${G.inv[k]}개</span><button class="pi" data-shi="${k}" aria-expanded="${op}">${pb?'확률':'자세히'}</button></b><div class="ds">${it.sd}</div></div><button class="btn g pr" data-buy="${k}" ${G.gem<it.gem?'disabled':''}>💎 ${it.gem}</button>${op?`<div class="sdet">${it.ds}${pb.replace('<details','<details open')}</div>`:''}</div>`}).join('')}</section>
  <section class="pn"><h3>사용 방법</h3><p class="muted" style="margin:0;font-size:14px">🎲 🔍 선수 화면 → 아이템에서 사용<br>🃏 선수 화면 → 아이템에서 사용 (특성 전체를 새로 뽑아요)<br>🔄 오프시즌 드래프트 후보 목록 또는 드래프트 화면에서 사용 (지명 시작 전)</p></section>`}

function openMail(id){V.tab='mail';V.mail=id;const m=G.mail.find(x=>x.id==id);if(m)m.rd=true;save();render();scrollTo(0,0)}
// 메일 화면 좌우 스와이프로 이전/다음
{let sx=null,sy=0;addEventListener('touchstart',e=>{if(V.tab!=='mail'||!e.target.closest('#mailv'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)<60||Math.abs(dy)>Math.abs(dx))return;
  const seq=V.mailSeq||[],ix=seq.findIndex(id=>id==V.mail),to=seq[ix+(dx<0?1:-1)];if(ix>=0&&to!=null)openMail(to)},{passive:true})}

// ---- 새 게임: 인수 스토리 & 유망주 커스텀
const STORY=[
 ['2026년 겨울','한 지방 구단이 무너지고 있었어요. 3년 연속 꼴찌, 쌓여만 가는 빚, 하나둘 떠나는 선수들. 모기업은 구단 매각을 발표했지만 사겠다는 곳은 아무도 없었죠.'],
 ['그래도 남은 사람들','관중석엔 빈자리가 더 많았지만, 매 경기 낡은 팀 모자를 쓰고 오는 사람들이 있었어요. "언젠가 다시 가을야구를 보고 싶다." 이 도시 사람들의 오래된 소원이에요.'],
 ['그리고 당신','단돈 1원, 빚을 모두 떠안는 조건으로 당신이 구단을 인수했어요. 오늘부터 감독이자 단장이자 구단주. 이 팀의 모든 결정은 당신 몫이에요.'],
 ['남은 것들','10년째 팀을 지킨 35세 원클럽맨 1루수, 이름 없는 선수들, 그리고 전 구단주가 떠나기 전 마지막으로 계약해 둔 고교 유망주 두 명. 이 둘이 새 구단의 미래가 될 거예요. 팀 이름과 엠블럼은 이제 당신이 정해요.']];
// 다이아 묶음 보너스 % = (개수÷원가 15원 기준 개수) − 100. 예: 6,500개 66,000원 → 66,000÷15=4,400개 대비 +48%
function gemBonus(i){const w=s=>+s.replace(/\D/g,''),[n,pr]=GEM_PK[i],[n0,p0]=GEM_PK[0];return Math.round(n/(w(pr)*n0/w(p0))*100-100)}
// 회원번호: 기기 id(hofDev)를 해시해 8자리로(원래 id는 안 보여 줌). 문의 폼의 버전 칸에 같이 보냄
const memNo=()=>admHash(hofDev()).padStart(8,'0').toUpperCase();
// 설정 화면(구단 → 설정, 처음 화면 ⚙️ 창 둘 다)
function setPanel(){return `  <section class="pn"><h3>설정</h3>
  <div class="setr"><span>배경색</span><div class="bgsw">${BGS.map(([k,l,c])=>`<button data-bg="${k}" aria-label="${l}" title="${l}" aria-pressed="${bgCur()===k}" style="background:${c||'#8fd3ff'}"></button>`).join('')}</div></div>
  <div class="setr"><span>효과음</span><button class="btn w" data-a="mute">${isMute()?'꺼짐':'켜짐'}</button></div>
  <div class="setr"><span>배경음악</span><button class="btn w" data-a="bgmt">${bgmOn()?'켜짐':'꺼짐'}</button></div>
  <div class="setr"><span>진동</span><button class="btn w" data-a="vibt">${noVib()?'꺼짐':'켜짐'}</button></div>
  <div class="setr"><span>회원번호</span><b class="px" style="font-size:12px">${memNo()}</b></div>
  <div class="setr"><span>문의하기</span><a class="btn w" href="https://pixelbaseball.github.io/contact.html?v=${encodeURIComponent(VER+' #'+memNo())}" target=_blank rel=noopener>문의하기</a></div>
  <div class="setr"><span>약관·정책</span><span style="font-size:14px"><a href="https://pixelbaseball.github.io/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="https://pixelbaseball.github.io/privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></span></div>
  ${St.native&&!isU14()?`<div class="setr"><span>광고 동의</span><button class="btn w" data-a="adconsent">다시 고르기</button></div>`:''}
  ${St.native?`<div class="setr"><span>구매 복원</span><button class="btn w" data-a="restore">복원하기</button></div>`:''}
  ${G&&V.v==='hub'?`<button class="btn w" data-a="totitle" style="width:100%;margin-top:12px">타이틀로</button>`:''}<p class="muted" style="font-size:13px;margin:8px 0 0">진행 상황은 이 기기에 자동 저장돼요.</p></section>
  ${St.ios?'':`<section class="pn"><h3>계정<small>구글 계정 · 클라우드 세이브</small></h3>${clSignedIn()?`<div class="setr"><span>${esc((clUser()||{}).email||'구글 계정')}</span><button class="btn w" data-cl="logout">로그아웃</button></div>
  <button class="btn g" data-cl="open" style="width:100%">☁️ 클라우드 세이브</button><button class="btn w" data-cl="del" style="width:100%;margin-top:8px">계정 삭제</button>`
  :`<p class="muted" style="font-size:13px;margin:0 0 8px">연결하면 세이브를 서버에 백업하고 다른 기기에서 이어 할 수 있어요.</p><button class="btn g" data-cl="login" style="width:100%">구글 계정 연결</button>`}</section>`}`}
function vStory(){const i=V.storyI||0,[h,t]=STORY[i];
  return `<div class="wiz"><div class="pn story" style="position:relative">${i<STORY.length-1?'<button class="btn w sskip" data-a="sskip">건너뛰기</button>':''}<div style="display:flex;justify-content:center;margin:4px 0 12px"><span class="bd l" style="background:#fff" aria-hidden="true">⚾</span></div>
  <h2 style="text-align:center">${h}</h2><p style="font-size:16px;line-height:1.7;margin:10px 0 16px">${t}</p>
  <div style="display:flex;justify-content:center;gap:6px;margin-bottom:14px">${STORY.map((_,k)=>`<span style="width:8px;height:8px;border-radius:2px;background:${k===i?'#3fbf6b':'#0002'}"></span>`).join('')}</div>
  <button class="btn g" style="width:100%" data-a="snext">${i<STORY.length-1?'다음':'구단 인수 계약서 보기'}</button>
  <button class="btn w" style="width:100%;margin-top:10px" data-a="sprev">뒤로</button></div></div>`}
function newPro(pos){return {nm:pick(SUR)+pick(GIV),pos,bats:'R',thr:'R',ap:makeAp(false)}}
function syncPros(){if(!V.pros)return;V.pros.forEach((x,i)=>{const el=document.getElementById('pnm'+i);if(el)x.nm=el.value})}
function drawPros(){(V.pros||[]).forEach((x,i)=>{const im=document.getElementById('pav'+i);if(im)im.src=avatarCanvas(x.ap,(V.club||CLUB0).c1,(V.club||CLUB0).c2,['SP','RP','CL'].includes(x.pos)).toDataURL()})}
function vNew3(){
  const POS=['C','1B','2B','3B','SS','LF','CF','RF','SP','RP'];
  const card=(x,i)=>{const pit=['SP','RP','CL'].includes(x.pos),fix=['C','SS','2B','3B'].includes(x.pos);
    const seg=(key,opts,cur)=>`<div class="seg wrap">${opts.map(([v,l])=>`<button data-${key}="${i}:${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div>`;
    return `<section class="pn"><h3>유망주 ${i+1}<small>${i?'20세':'19세'} · 잠재력은 스카우트도 아직 몰라요</small></h3>
    <div style="display:flex;gap:12px;align-items:center"><img class="av" id="pav${i}" alt="" style="width:80px;height:96px;image-rendering:pixelated">
    <label class="field" style="flex:1;margin:0"><span>이름</span><input id="pnm${i}" maxlength="6" value="${esc(x.nm)}" autocomplete="off"></label></div>
    <p class="muted" style="font-size:13px;margin:12px 0 4px">포지션</p>${seg('ppos',POS.map(v=>[v,PSHORT[v]]),x.pos)}
    ${pit?'':`<p class="muted" style="font-size:13px;margin:10px 0 4px">타석</p>${seg('pbat',[['R','우타'],['L','좌타'],['S','양타']],x.bats)}`}
    <p class="muted" style="font-size:13px;margin:10px 0 4px">던지는 손${fix?' <small>(이 포지션은 우투만 가능)</small>':''}</p>${fix?'':seg('pthr',[['R','우투'],['L','좌투']],x.thr)}
    <p class="muted" style="font-size:13px;margin:10px 0 4px">외형</p><div class="seg wrap">${[['sk','피부'],['hc','머리색'],['hs','머리 모양'],['ey','눈'],['mo','입'],['fc','얼굴'],['ac','액세서리'],['gl','안경']].map(([k,l])=>`<button data-pc="${i}:${k}">${l} ▸</button>`).join('')}<button data-prnd="${i}">🎲 랜덤</button></div></section>`};
  return `<div class="wiz"><div style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:460px"><div class="pn"><h2>두 유망주 만나기</h2><p class="muted" style="margin:0">전 구단주가 마지막으로 계약한 고교 유망주예요. 이름과 포지션, 생김새를 직접 정해 주세요. 잠재력은 키워 봐야 알 수 있어요.</p></div>
  ${V.pros.map(card).join('')}
  <div class="pn"><button class="btn g" style="width:100%" data-a="sign">서명하고 구단 인수하기</button>
  <button class="btn w" style="width:100%;margin-top:10px" data-a="back2">뒤로</button></div></div></div>`}

function cheapSection(){const c=(G.cheap||[]).map(i=>G.P[i]).filter(p=>p&&p.t===-4);if(!c.length)return '';
  return `<section class="pn"><h3>최저 연봉 선수<small>로스터 ${G.teams[0].ids.length}/${ROS_MAX} · 1년 ${won(3000)}</small></h3>${V.chMsg?`<p class="chip" style="white-space:normal;margin:0 0 8px">${esc(V.chMsg)}</p>`:''}
  <div class="pl">${c.map(p=>`<div class="dp">${plRow(p,'최저 연봉 후보')}<button class="btn g" data-a="cheap" data-v="${p.id}">영입</button></div>`).join('')}</div></section>`}
function faSection(){const fa=G.fa.map(i=>G.P[i]).filter(p=>p&&p.t===-2).sort((a,b)=>ovrView(b)-ovrView(a));
  return `<section class="pn"><h3>FA 시장<small>자금 ${won(G.money)} · 로스터 ${G.teams[0].ids.length}/${ROS_MAX} · 외국인 ${fCount(0)}/${FLIM}</small></h3>${V.faMsg?`<p class="chip famsg">${esc(V.faMsg)}</p>`:''}
    <p class="muted" style="font-size:13px;margin:0 0 8px">계약금은 계약 총액의 40%에서 시작해 OVR 70을 넘는 1마다 3%씩 올라가요(최대 100%). 사인할 때 바로 나가고, 연봉은 시즌 끝에 지급돼요. 팬 열기와 순위가 높을수록 영입 확률이 올라가요.</p>
    <div class="fa fascl" data-keep="fa">${fa.map(p=>`<div class="fa1">${plRow(p,(p.prevT>0?TEAMS[p.prevT].ab+' 출신':p.prevT===0?`${CK()} 출신`:'해외'))}${p.gone?'<p class="muted" style="font-size:13px;margin:0 0 8px">다른 구단과 협상 중</p>':`<div class="ctl fao"><span class="muted" style="font-size:13px">요구 ${won(p.ask)} · 2년<br>계약금 ${won(faBonus(p.ask,2,p))} (${Math.round(faRate(p)*100)}%)</span>${[[.9,'90%'],[1,'100%'],[1.2,'120%']].map(([m,l])=>`<button class="btn w" data-fa="${p.id}" data-m="${m}">${l}</button>`).join('')}</div>`}</div>`).join('')||'<p class="muted">남은 FA가 없어요.</p>'}</div></section>`}

// 방출 목록: 이적 → 방출, 선수단 '방출' 버튼, 오프시즌 로스터 초과 경고에서 같이 씀
function relSection(){const ps=G.teams[0].ids.map(i=>G.P[i]).filter(p=>!retOff(p)).sort((a,b)=>(b.foreign-a.foreign)||ovr(a)-ovr(b)),n=G.teams[0].ids.length;
  return `<section class="pn"><h3><span>선수 방출</span><small>로스터 ${n}/${ROS_MAX} · ${G.phase==='off'?'위약금: 남은 계약 × 연봉의 50%':'위약금: 뛴 만큼의 연봉 + 남은 계약의 50%'}</small></h3><div class="pl">${ps.map(p=>`<div class="dp">${plRow(p,`${p.foreign?'외국인 · ':''}${relYrs(p)?`계약 ${relYrs(p)}년 남음`:'계약 만료'}`)}<button class="btn w" data-rel="${p.id}">방출</button></div>`).join('')}</div></section>`}
// ---- 이적 센터
function tXfer(){fsInit();const sub=V.xsub||'trade',off=G.phase==='off';
  const subs=[['trade','트레이드'],['scout','스카우트'],['foreign','외국인'],['fa','FA 시장'],['offers','받은 제안'],['mine','방출'],['draft','드래프트']];
  const head=`<section class="pn"><h3>이적 센터<small>자금 ${won(G.money)} · 로스터 ${G.teams[0].ids.length}/${ROS_MAX} · 외국인 ${fCount(0)}/${FLIM}</small></h3>${capBar()}<div class="seg wrap xsubs">${subs.map(([k,l])=>`<button data-xs="${k}" aria-pressed="${sub===k}">${l}</button>`).join('')}</div>${V.xMsg?`<p class="chip" style="white-space:normal;margin:8px 0 0">${esc(V.xMsg)}</p>`:''}</section>`;
  let body='';
  if(sub==='trade'){const tt=V.xteam||1,pf=V.xpf||'all',tm=G.teams[tt];
    const ps=tm.ids.map(i=>G.P[i]).filter(p=>pf==='all'||(pf==='p')===isP(p)).sort((a,b)=>ovr(b)-ovr(a));
    body=`<section class="pn"><h3>트레이드<small>${tradeOpen()?(off?'오프시즌 진행 중':'마감: '+tdlD()):'지금은 마감'}</small></h3>
    <div class="seg wrap tt3">${G.teams.slice(1).map(x=>x.t).map(t=>`<button data-xt="${t}" aria-pressed="${t===tt}">${TEAMS[t].ab}</button>`).join('')}</div>
    <div class="seg" style="margin-top:6px">${[['all','전체'],['b','타자'],['p','투수']].map(([k,l])=>`<button data-xpf="${k}" aria-pressed="${pf===k}">${l}</button>`).join('')}</div>
    <div class="pl">${ps.map(p=>`<div class="dp">${plRow(p,'')}${p.foreign?'<span class="nott">외국인<br>트레이드 불가</span>':`<button class="btn g" data-trade="${p.id}" ${tradeOpen()?'':'disabled'}>협상</button>`}</div>`).join('')}</div></section>`}
  if(sub==='scout')body=scoutCenter();
  if(sub==='draft')body=`<section class="pn"><h3>${G.year+1} 드래프트 후보<small>잠재력 추정순</small></h3>${draftRerollBtn()}<div class="pl">${G.prospects.map(i=>G.P[i]).filter(p=>p&&p.t===-1).sort((a,b)=>potView(b)-potView(a)).map(p=>plRow(p,esc(p.school)+` · 잠재 ${potTxt(p)}`)).join('')}</div></section>`;
  if(sub==='foreign'){const r=G.fs.req,cands=G.fs.cands.map(i=>G.P[i]).filter(p=>p&&p.t===-3),pos=V.fsPos||'SP',tier=V.fsTier||'mid';
    body=`<section class="pn"><h3>해외 스카우트 파견<small>${off?'즉시':FS_DAYS+'일 소요'}</small></h3>
    ${r?`<p class="chip" style="white-space:normal;margin:0">🔭 ${FS_POS[r.pos]} (${FS_TIER[r.tier][0]}, ${fsLv(r.lv)[2]}) 찾는 중… ${Math.max(0,r.ready-G.day)}일 뒤 도착</p>`:`
    <p class="muted" style="font-size:13px;margin:0 0 6px">원하는 포지션</p><div class="seg wrap">${Object.entries(FS_POS).filter(([k])=>fgnOk(k)).map(([k,l])=>`<button data-fsp="${k}" aria-pressed="${pos===k}">${l}</button>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:10px 0 6px">찾을 수준</p><div class="seg wrap">${Object.entries(FS_TIER).map(([k,[l,d]])=>`<button data-fst="${k}" aria-pressed="${tier===k}">${l}<small>${d}</small></button>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:10px 0 6px">파견 규모 <small>비쌀수록 더 좋은 선수를 찾고 잠재력도 정확히 봐요</small></p><div class="seg">${FS_LV.map(([l,f,n])=>`<button data-fsl="${l}" aria-pressed="${(V.fsLv||3)===l}">${n}<small>${won(f)} · Lv.${l}</small></button>`).join('')}</div>
    <button class="btn g" style="width:100%;margin-top:10px" data-a="fsgo">스카우트 보내기</button>`}
    <p class="muted" style="font-size:13px;margin:8px 0 0">스카우트가 후보 3명을 골라 리포트를 보내요. 외국인 선수는 팀당 최대 ${FLIM}명 (현재 ${fCount(0)}명).</p></section>
    ${cands.length?`<section class="pn"><h3>스카우팅 리포트<small>${cands.length}명</small></h3>${cands.map(p=>`<div class="fsr"><div class="pl">${plRow(p,"")}</div><p class="rep">📝 ${esc(p.rep)}</p><div class="ctl"><span class="muted" style="font-size:13px">요구 ${p.askY}년 · 연봉 ${won(p.ask)}<br>계약금 ${won(fsFee(p))}</span><button class="btn ${fsWhy(p)?'w':'g'}" data-fsg="${p.id}">계약</button></div>${fsWhy(p)?`<p class="fswhy">⚠️ ${fsWhy(p)}</p>`:''}</div>`).join('')}<p class="muted" style="font-size:13px;margin:0">다음 스카우트를 보내거나 개막하면 지금 후보들은 사라져요.</p></section>`:''}`}
  if(sub==='fa'){body=(off&&G.off.step===3?faSection():`<section class="pn"><h3>FA 시장</h3><p class="muted" style="margin:0;font-size:14px">FA 시장은 오프시즌 'FA 시장' 단계에서 열려요. ${off?'지금은 '+OFFSTEP[G.off.step]+' 단계예요.':''}</p></section>`)+cheapSection()}
  if(sub==='offers'){const ms=G.mail.filter(m=>m.acts&&!m.done&&m.acts.some(a=>a.k==='tradeAcc'));
    body=`<section class="pn"><h3>받은 트레이드 제안<small>${ms.length}건</small></h3>${ms.length?`<div class="mail">${ms.map(m=>`<button class="un" data-mail="${m.id}"><span class="ic">${mailFace(m)}</span><span><b>${esc(m.sub)}</b><small>${esc(m.from)}</small></span><small>${fDs(m.day,m.y)}</small></button>`).join('')}</div>`:'<p class="muted" style="margin:0;font-size:14px">아직 받은 제안이 없어요. 시즌 중 다른 구단이 가끔 제안을 보내요.</p>'}</section>`}
  if(sub==='mine')body=relSection();
  return head+body}

function capBar(){const pr=payroll(),cap=capNow(),pct=Math.min(100,Math.round(pr/cap*100));
  return `<div style="margin:8px 0 4px"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">샐러리캡 <small>${G.phase==='off'&&G.off.step===2&&G.off.exp.some(e=>!e.res)?'(재계약 전 선수 제외)':'(전체 선수 연봉)'}</small></span><span>${won(pr)} / ${won(cap)}</span></div>
  <div class="meter"><i style="width:${pct}%;background:${pct>=95?'#e5483e':pct>=80?'#e0a12a':'#2ea55a'}"></i></div>
  ${cap>=CAP_MAX?`<p class="muted" style="font-size:13px;margin:6px 0 0">샐러리캡 최대치(${won(CAP_MAX)})에 도달했어요.</p>`:`<button class="btn ${pct>=80?'g':'w'}" data-a="capup" style="width:100%;margin-top:8px;font-size:14px" ${G.money<capCost()?'disabled':''}>캡 +${won(CAP_STEP)} 늘리기 · 비용 ${won(capCost())}</button>`}</div>`}

function vFired(){const h=G.hist,S=k=>h.reduce((a,x)=>a+(x[k]||0),0),best=Math.min(...h.map(x=>x.rank));
  return `<div class="wiz"><div class="pn" style="text-align:center"><div style="font-size:48px">⛔</div><h2>게임 오버</h2>
  <p style="font-size:15px;line-height:1.6">${CK()}${jo(CK(),'이','가')} 3시즌 연속 최하위를 기록해<br>구단 운영권이 회수됐어요.</p>
  <dl class="deal" style="text-align:left"><dt>감독</dt><dd>${esc(G.mgr.nm)}</dd><dt>재임</dt><dd>${h.length}시즌 (${h[0].y}~${h[h.length-1].y})</dd><dt>통산</dt><dd>${wlT(S('w'),S('l'),S('d'))}</dd><dt>최고 순위</dt><dd>${best}위</dd><dt>영구결번</dt><dd>${G.rnum.length}명</dd></dl>
  <button class="btn g" style="width:100%;margin-top:14px" data-a="new">새 게임</button><button class="btn w" style="width:100%;margin-top:10px" data-a="ftitle">타이틀로</button></div></div>`}

// ---- 포스트시즌 화면
function tPost(){const P=G.post,S=P.ser,sd=P.seed;
  const done=P.log.map(x=>`<div class="pser"><b>${x.nm}</b><span>${badge(x.W)} ${TEAMS[x.W].ab} <b>${x.w[0]>x.w[1]?x.w[0]:x.w[1]}</b> - ${Math.min(...x.w)} ${TEAMS[x.L].ab}</span></div>`).join('');
  const cur=S?`<section class="pn"><h3>${S.nm}<small>${S.need===2?'4위 1승 어드밴티지 · 2선승':S.need+'선승'}</small></h3>
    <div class="psc">${badge(S.hi,1)}<b class="px">${S.w[0]} : ${S.w[1]}</b>${badge(S.lo,1)}</div><div class="psn"><span>${TEAMS[S.hi].nm}</span><span>${TEAMS[S.lo].nm}</span></div>
    ${S.games.map((g,i)=>`<div class="pg"><span>${i+1}차전</span><span>${TEAMS[g.a].ab} ${g.as} : ${g.hs} ${TEAMS[g.h].ab}</span><span>${badge(g.win)}</span></div>`).join('')}
</section>`:'';
  return `<section class="pn"><h3>${G.year} 포스트시즌</h3>${bracketHtml()}${P.ours?`<p class="chip" style="margin:8px 0 0">${esc(P.ours)}</p>`:''}</section>${cur}
  ${done?`<section class="pn"><h3>지난 시리즈</h3>${done}</section>`:''}
  <section class="pn"><button class="btn w" style="width:100%" data-a="postall">포스트시즌 끝까지 진행</button>
  <p class="muted" style="font-size:13px;margin:8px 0 0">상금: 우승 ${won(POST_PRIZE.champ)} · 준우승 ${won(POST_PRIZE.runner)} · PO ${won(POST_PRIZE.po)} · 준PO ${won(POST_PRIZE.spo)} · WC ${won(POST_PRIZE.wc)}</p></section>${mailList()}`}
// 포스트시즌 대진표 (계단식: 와일드카드 승자가 한 칸씩 위로). 위에서부터 한국시리즈 → 와일드카드
function bracketHtml(){const P=G.post,sd=P.seed,rows=[];
  for(let k=3;k>=0;k--){const hi=k===0?sd[3]:sd[3-k],lo=k===0?sd[4]:(P.log[k-1]?P.log[k-1].W:null),L=P.log[k],cur=P.stage===k&&P.ser?P.ser:null;
    const slot=(t,lab)=>t==null?`<span class="bsl q"><i>?</i><small>${lab}</small></span>`:`<span class="bsl${t===0?' me':''}${L?(L.W===t?' win':' lose'):''}">${badge(t)}<small>${TEAMS[t].ab}</small></span>`;
    const w=L?L.w:cur?cur.w:null,sc=w?`<b class="px">${w[0]}:${w[1]}</b>`:'<b class="px">VS</b>';
    rows.push(`<div class="brow${cur?' now':''}"><span class="bnm">${POST_ST[k][0]}<small>${POST_ST[k][1]}선승${k===0?' · 4위 1승':''}</small></span><div class="bm">${slot(hi,(sd.indexOf(hi)+1)+'위')}${sc}${slot(lo,POST_ST[k-1]?POST_ST[k-1][0].replace('플레이오프','PO').replace('와일드카드','WC')+' 승자':'')}</div></div>`)}
  const ch=P.champ!=null?`<div class="bch">${pxi('🏆')} 우승 ${badge(P.champ)} ${TEAMS[P.champ].nm}</div>`:`<div class="bch">${pxi('🏆')} 우승 상금 ${won(POST_PRIZE.champ)}</div>`;
  return `<div class="brk">${ch}${rows.join('<div class="bup">▲</div>')}</div>`}
// FA 영입 성공 팝업: 회색 FA 유니폼 → 우리 구단 유니폼으로 바뀌는 연출(CSS .fasg)
function faSignModal(){const f=V.faSign,p=f&&G.P[f.id];if(!p||p.t!==0){V.faSign=null;return ''}
  const gray=avatarCanvas(p.ap,'#9a9aa8','#ffffff',isP(p),p.pos==='C').toDataURL();
  return `<div class="modal" data-a="fasx"><div class="mbox fasg" data-a="noop"><div class="fasv"><img class="g" src="${gray}" alt=""><img class="t" src="${av(p)}" alt=""><i></i></div>
  <h3 style="margin:8px 0 4px">${esc(p.nm)} 입단</h3><p class="muted" style="margin:0 0 12px;font-size:14px">${esc(f.msg.replace(/^.*?영입 성공! \((.*)\)$/,'$1'))}</p>
  <button class="btn g" style="width:100%" data-a="fasx">확인</button></div></div>`}
function postModal(){if(!G||!G.post||V.v!=='hub')return '';const P=G.post;
  if(V.postRes&&P.last){const L=P.lst&&P.lst.length?P.lst:[P.last],nx=G.phase==='post'&&postMatch(),ours=nx&&(nx.h===0||nx.a===0);
    const nxt=G.phase!=='post'?'포스트시즌이 끝났어요.':nx?`다음 경기: ${P.ser.nm} ${nx.gi+1}차전 ${TEAMS[nx.a].ab} @ ${TEAMS[nx.h].ab}${ours?` — ${CK()} 경기`:''}`:'';
    const row=x=>`<div style="padding:8px 0;border-top:1px solid #0001"><div style="display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1">${x.nm} ${x.gi+1}차전</span>${badge(x.a)}<b class="px">${x.as} : ${x.hs}</b>${badge(x.h)}</div>
      <div class="muted" style="font-size:13px;margin-top:2px">${TEAMS[x.win].ab} 승리 · 시리즈 ${TEAMS[x.hi].ab} ${x.w[0]} : ${x.w[1]} ${TEAMS[x.lo].ab}${x.end?` — <b>${TEAMS[x.win].ab} ${x.nm==='한국시리즈'?'우승!':'다음 라운드 진출'}</b>`:''}</div></div>`;
    return `<div class="modal" data-a="postresx"><div class="mbox" data-a="noop"><h3 style="margin:0 0 8px">${L[0].nm} 결과</h3>
    <div style="max-height:55vh;overflow:auto">${L.map(row).join('')}</div>
    <p class="muted" style="margin:10px 0 12px;font-size:13px">${nxt}</p><button class="btn g" style="width:100%" data-a="postresx">확인</button></div></div>`}
  if(P.pop&&G.phase==='post')return `<div class="modal" data-a="postpopx"><div class="mbox" data-a="noop"><h3 style="margin:0 0 8px">${G.year} 포스트시즌 대진표</h3>
    ${bracketHtml()}<button class="btn g" style="width:100%;margin-top:12px" data-a="postpopx">확인</button></div></div>`;
  return ''}
// ---- 시즌 결산 페이지
// ================= 시상식 연출 =================
// 수상자 한 줄 기록: 타자는 타율·홈런·타점, 투수는 승·ERA·탈삼진
function awStat(p){if(!p||!p.s)return '';const s=p.s;return isP(p)?`${s.w||0}승 · ERA ${era(s)} · ${s.kp||0}K${s.sv?` · ${s.sv}세이브`:''}`:`타율 ${avg(s)} · ${s.hr||0}홈런 · ${s.rbi||0}타점`}
// 시상식 정장 아바타(20×24): 모자 대신 머리카락(모자 색 = 머리색), 검은 정장 + 구단 색 넥타이. tro: 'glove'면 금장갑 트로피, 'cup'이면 작은 컵을 가슴 앞에 든다
function suitAv(p,T,tro){const hr=HAIR[p.ap.hc]||HAIR[0],a=avatarCanvas({...p.ap},hr,hr,false,false),q=a.getContext('2d'),g=(aa,bb,w,h,col)=>{q.fillStyle=col;q.fillRect(aa,bb,w,h)};
  const SU='#1c1c26',O='#2a1d14',sk=SKIN[p.ap.sk]||SKIN[0];
  g(4,14,12,7,O);g(5,14,10,6,SU);g(8,14,4,1,'#fff');g(8,15,1,1,'#fff');g(11,15,1,1,'#fff');g(9,15,2,1,T.c1);g(9,16,2,3,T.c1);g(9,19,2,1,'#0004');
  g(2,15,2,2,SU);g(16,15,2,2,SU);g(2,17,2,2,sk);g(16,17,2,2,sk);
  g(5,20,10,3,O);g(6,20,3,2,SU);g(11,20,3,2,SU);g(5,23,4,1,'#0b0b10');g(11,23,4,1,'#0b0b10');g(6,22,3,1,SU);g(11,22,3,1,SU);
  const GO='#ffd23f',GD='#c99a1a',GL='#fff3a8';
  if(tro==='glove'){   // 금빛 글러브 트로피: 손가락 4개 + 엄지 + 받침
    g(6,14,8,8,O);g(7,15,1,1,GO);g(8,14,1,2,GO);g(9,14,1,2,GO);g(10,14,1,2,GO);g(11,15,1,1,GO);g(5,16,2,3,O);g(6,16,1,2,GO);
    g(7,16,6,3,GO);g(8,14,1,1,GL);g(8,16,2,1,GL);g(11,17,2,2,GD);g(8,19,4,1,GD);g(7,20,6,1,'#5a3414');g(8,20,4,1,'#7a4a22')}
  else if(tro==='cup'){g(6,13,8,8,O);g(7,14,6,4,GO);g(8,14,1,3,GL);g(12,14,1,4,GD);g(5,14,1,3,O);g(14,14,1,3,O);g(9,18,2,1,GD);g(8,19,4,1,GO);g(7,20,6,1,'#5a3414')}
  return a}
// MVP 사진: 검은 정장 + 트로피, 무대 조명·꽃가루·구단 색 배경막 (픽셀 캔버스 120×84)
const mvpC={};
function mvpPhoto(p,T,key){if(mvpC[key])return mvpC[key];const W=120,H=84,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  // 무대 배경: 짙은 남색 → 구단 색 배경막 줄무늬 → 무대 바닥
  for(let y=0;y<62;y++){const k=y/62;f(0,y,W,1,`rgb(${12+k*18|0},${14+k*14|0},${40+k*30|0})`)}
  x.globalAlpha=.35;for(let xx=0;xx<W;xx+=16){f(xx,8,8,46,T.c1)}x.globalAlpha=.18;for(let xx=8;xx<W;xx+=16){f(xx,8,8,46,T.c2)}x.globalAlpha=1;
  // 스포트라이트
  x.globalAlpha=.22;x.fillStyle='#fff7cf';x.beginPath();x.moveTo(52,0);x.lineTo(68,0);x.lineTo(92,70);x.lineTo(28,70);x.fill();x.globalAlpha=1;
  f(0,62,W,22,'#2a1d3a');f(0,62,W,1,'#ffd23f');x.globalAlpha=.25;x.fillStyle='#fff7cf';x.beginPath();x.ellipse(60,70,34,6,0,0,Math.PI*2);x.fill();x.globalAlpha=1;
  // 꽃가루·플래시
  const cf=['#ffd23f','#ffffff',T.c1,T.c2,'#ff8fd0'];for(let i=0;i<46;i++){const a=(i*37+key.length*7)%W,b=(i*53)%58;f(a,b,i%3?1:2,1,cf[i%cf.length])}
  for(const [a,b] of [[10,14],[106,20],[18,44],[100,48]]){f(a,b,3,3,'#fff');f(a-1,b+1,5,1,'#fff');f(a+1,b-1,1,5,'#fff')}
  const a=suitAv(p,T),O='#2a1d14';
  const px=40,py=14;x.drawImage(a,0,0,20,24,px,py,40,48);
  // 트로피: 가슴 앞에서 두 손으로 든다
  const tx=px+12,ty=py+24,GO='#ffd23f',GD='#c99a1a',GL='#fff3a8';
  f(tx-1,ty-1,18,13,O);f(tx,ty,16,11,GO);f(tx+2,ty+1,3,7,GL);f(tx+12,ty+1,2,9,GD);
  f(tx-4,ty+2,4,5,O);f(tx-3,ty+3,2,3,GO);f(tx+16,ty+2,4,5,O);f(tx+17,ty+3,2,3,GO);
  f(tx+5,ty+11,6,4,O);f(tx+6,ty+11,4,3,GD);f(tx+2,ty+15,12,4,O);f(tx+3,ty+15,10,3,GO);f(tx+5,ty+16,6,1,GD);
  f(tx+6,ty+3,4,4,GL);f(tx+7,ty+4,2,2,GO);
  x.drawImage(a,0,21,20,3,px,py+42,40,6);   // 구두는 트로피 받침 위로 다시 그림
  return mvpC[key]=c.toDataURL()}
function awardStage(R,AWN){const ent=Object.entries(R.aw);if(!ent.length)return '';
  const mv=R.aw.mvp,mp=mv&&awP(mv),T=mv?TEAMS[mv.t]:null;
  const hero=mp?`<div class="mvp${mv.t===0?' mine':''}" ${G.P[mv.id]?`data-p="${mv.id}"`:''}><img src="${mvpPhoto(mp,T,'m'+R.y+mp.id)}" alt="${esc(mp.nm)} MVP 수상 사진"><div class="mvpt"><span class="mvpl">${R.y} MVP</span><b>${esc(mp.nm)}</b><small>${badge(mv.t)} ${TEAMS[mv.t].nm}${mp.pos?' · '+PNAME[mp.pos]:''}</small><small>${mv.st||awStat(G.P[mv.id])}</small></div></div>`:'';
  const rest=ent.filter(([k])=>k!=='mvp').map(([k,x])=>{const p=awP(x);return `<button class="awc${x.t===0?' mine':''}" ${G.P[x.id]?`data-p="${x.id}"`:''}><span class="awr">${AWN[k]}</span>${p?`<img class="av" src="${suitUrl(p,x.t,'cup')}" alt="">`:''}<b>${esc(x.nm)}</b><small>${badge(x.t)} ${TEAMS[x.t].ab}</small>${x.st||G.P[x.id]?`<small class="aws">${x.st||awStat(G.P[x.id])}</small>`:''}</button>`}).join('');
  return `<section class="pn awstage"><h3>🏆 ${R.y} 픽셀리그 시상식</h3>${hero}<div class="awg">${rest}</div></section>`}
// 골든글러브: 야구장에 포지션별 수상자를 선발 라인업처럼 세운다 (외야 3명은 좌·중·우, 지명타자는 오른쪽 아래)
// 골든글러브 전용 배치(360×470): 다섯 줄을 92씩 띄워 카드가 겹치지 않게
const GG_XY={CF:[180,50],LF:[62,142],RF:[298,142],SS:[118,234],'2B':[242,234],'3B':[58,326],SP:[180,326],'1B':[302,326],C:[180,418],DH:[302,418]};
const ggpos=k=>{const q=GG_XY[k]||GG_XY.DH;return `left:${(q[0]/360*100).toFixed(2)}%;top:${(q[1]/470*100).toFixed(2)}%`};
// 시상 기록의 선수가 은퇴·FA 미계약으로 지워져도 저장해 둔 외형(ap)으로 사진을 그림(v0.97.65)
// v0.97.66~67: 외형을 저장하기 전 예전 기록은 우리 레전드면 저장된 진짜 얼굴, 아니면 선수 번호로 정해지는 얼굴(makeAp과 같은 범위, 이름이 FOR에 있으면 외국인 범위, 볼 때마다 같음)
const apSeed=(id,fg)=>{let v=(id*2654435761)>>>0;const r=()=>(v=(v*1664525+1013904223)>>>0)/4294967296,rr=(a,b)=>a+Math.floor(r()*(b-a+1)),pk=a=>a[Math.floor(r()*a.length)];
  return {sk:fg?rr(0,5):pk([0,1,2,4]),hc:fg?pk([0,1,2,3,4,6,7]):pk([0,0,0,1,1,5,6]),hs:pk([0,1,2,3,4,5,6,0,1,3,7]),ey:rr(0,6),mo:rr(0,6),fc:pk([0,0,0,1,2,3,4]),ac:0,bd:0,gl:false}};
const awP=x=>{if(G.P[x.id])return G.P[x.id];const L=x.t===0&&(G.legends||[]).find(l=>l.id===x.id);return {id:x.id,ap:x.ap||(L&&L.ap)||apSeed(x.id,FOR.includes(x.nm)),pos:x.pos||(L&&L.pos),nm:x.nm}};
const suitC={},suitUrl=(p,t,tro)=>{const k=p.id+':'+t+':'+tro;return suitC[k]||(suitC[k]=suitAv(p,TEAMS[t],tro).toDataURL())};
const GG_POS={'투수':'SP','포수':'C','1루수':'1B','2루수':'2B','3루수':'3B','유격수':'SS','지명타자':'DH'};
function ggStage(R){if(!R.gg||!R.gg.length)return '';let of=0;const OFP=['LF','CF','RF'];
  const cards=R.gg.map(x=>{const pos=x.lb==='외야수'?OFP[of++]||'CF':GG_POS[x.lb]||'DH',p=awP(x);
    return `<button class="ggc${x.t===0?' mine':''}" ${G.P[x.id]?`data-p="${x.id}"`:''} style="${ggpos(pos)}"><span class="ggp">${x.lb}</span>${p?`<img class="av" src="${suitUrl(p,x.t,'glove')}" alt="">`:''}<span class="ggn">${esc(x.nm)}</span><span class="ggt" style="background:${TEAMS[x.t].c1};color:${TEAMS[x.t].c2}">${TEAMS[x.t].ab}</span></button>`}).join('');
  const mine=R.gg.filter(x=>x.t===0).length;
  return `<section class="pn ggstage"><h3>🧤 ${R.y} 골든글러브<small>포지션별 최고의 선수 ${R.gg.length}명</small></h3>
  <div class="lufield ggf">${FIELD_SVG}<div class="ggsky" aria-hidden="true"></div>${cards}</div>
  ${mine?`<p class="ggmine">🎉 ${CK()} 수상자 ${mine}명: ${R.gg.filter(x=>x.t===0).map(x=>esc(x.nm)).join(', ')}</p>`:`<p class="muted" style="font-size:13px;margin:8px 0 0">올해는 ${CK()} 수상자가 없어요.</p>`}</section>`}
const AWN={mvp:'MVP',roy:'신인왕',hr:'홈런왕',avg:'타격왕',w:'다승왕',sv:'세이브왕'};
// 시즌 결산 조각: 요약 / 팀 리더 / 구단 운영 (결산 화면과 오프시즌 첫 팝업이 같이 쓴다)
function revParts(R){
  const tag=(t,nm,id)=>`<span class="${t===0?'mine':''}" ${id?`data-p="${id}" style="cursor:pointer"`:''}>${badge(t)} ${esc(nm)}</span>`;
  const f=G.lastFin||{},sum=g=>Object.entries(f).reduce((a,[k,v])=>k!=='y'&&v*g>0?a+v*g:a,0),inc=sum(1),exp=sum(-1);   // 재정 표의 모든 항목
  return {summ:`<section class="pn review"><h3>${R.y} 시즌 결산</h3>
  <div class="kv"><div><b>${R.rank}위</b><small>정규시즌</small></div><div><b>${R.w}-${R.l}${R.d?'-'+R.d:''}</b><small>승-패${R.d?'-무':''}</small></div><div><b>${R.rs}/${R.ra}</b><small>득점/실점</small></div></div>
  <div class="kv" style="margin-top:8px"><div><b style="font-size:14px">${esc(R.post||'-')}</b><small>포스트시즌</small></div><div><b>${R.ks!=null?TEAMS[R.ks].ab:'-'}</b><small>한국시리즈 우승</small></div><div><b>${R.prize?won(R.prize):'-'}</b><small>상금</small></div></div></section>`,
  lead:`<section class="pn review"><h3>${CK()} 팀 리더</h3><div class="aw">${R.ld.map(x=>`<div><small>${x.l}</small>${tag(0,x.nm,x.id)}<b>${x.l==='세이브'?String(x.v).replace(/세$/,'세이브'):x.v}</b></div>`).join('')}</div></section>`,
  ops:`<section class="pn review"><h3>구단 운영</h3><div class="kv"><div><b>${won(inc)}</b><small>수입</small></div><div><b>${won(exp)}</b><small>지출</small></div><div><b>${Math.round(R.fans0)}→${Math.round(G.fans)}</b><small>팬 열기</small></div></div>
  <p class="muted" style="font-size:13px;margin:8px 0 0">남은 자금 ${won(G.money)}</p></section>`}}
function reviewPage(){const R=G.review;if(!R){const h=G.hist[G.hist.length-1];return `<section class="pn"><h3>${h.y} 시즌 결산</h3><p>${h.rank}위 · ${wlT(h.w,h.l,h.d)}</p></section>`}
  const P=revParts(R);return P.summ+awardStage(R,AWN)+ggStage(R)+P.lead+P.ops}
// 오프시즌 첫 화면 팝업 3장: ① 결산·팀 리더·구단 운영 → ② 골든글러브 → ③ MVP·개인 타이틀. 버튼을 눌러야 넘어간다
// 은퇴식 팝업 (오프시즌 은퇴 단계에서 사진 카드를 누르면 열림, 우리 은퇴 선수를 한 명씩)
const RT_WORDS=['팬 여러분 덕분에 매일 그라운드가 즐거웠습니다.','이 유니폼을 입은 모든 날이 자랑스러웠습니다.','마지막 경기까지 응원해 주셔서 고맙습니다.','이제는 관중석에서 함께 응원하겠습니다.','처음 이곳에 온 날을 잊지 못할 거예요.'];
// ================= 한국시리즈 우승 세레머니: 헹가래 (v0.98.0) =================
// 도트 모양 유지: 그림은 미리 그려 두고 정수 위치로만 옮김(회전은 90도뿐)
function ksScene(cv){const W=176,H=112,x=cv.getContext('2d'),T=TEAMS[0],c1=T.c1,c2=T.c2;x.imageSmoothingEnabled=false;
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  const ps=G.teams[0].ids.map(i=>G.P[i]).filter(Boolean).sort((a,b)=>ovr(b)-ovr(a)).slice(0,12);
  const A=ps.map(p=>{const [c,cx]=cnv(20,24);cx.drawImage(avatarCanvas(p.ap,c1,c2,false,false),0,0);cx.clearRect(2,15,2,4);cx.clearRect(16,15,2,4);return {c,sk:SKIN[p.ap.sk]}});   // 내린 팔은 지우고 만세 팔을 따로
  const ma=mgrFace(G.mgr),[MU,ux,uf]=cnv(20,28);ux.drawImage(avatarCanvas(ma,'#2b1d12','#ffd23f',false),0,0);
  const g='#ffcf3a',d='#b8860b',hl='#fff3b0',tc=10,tt=13,O='#2a1d14',msk=SKIN[ma.sk];   // 감독이 가슴에 트로피를 안음
  uf(tc-5,tt,10,7,g);uf(tc-4,tt+7,8,1,g);uf(tc-2,tt+8,4,1,g);uf(tc-1,tt+9,2,3,d);uf(tc-3,tt+12,6,2,d);
  uf(tc-7,tt+1,2,1,g);uf(tc-7,tt+1,1,3,g);uf(tc-7,tt+4,2,1,g);uf(tc+5,tt+1,2,1,g);uf(tc+6,tt+1,1,3,g);uf(tc+5,tt+4,2,1,g);uf(tc-4,tt+1,1,4,hl);
  uf(2,17,3,3,O);uf(15,17,3,3,O);uf(3,18,2,1,msk);uf(15,18,2,1,msk);
  const [MG,mx2]=cnv(28,20);mx2.translate(0,20);mx2.rotate(-Math.PI/2);mx2.drawImage(MU,0,0);   // 트로피째 눕힘
  const rnd=s=>{s=Math.sin(s*127.1)*43758.5453;return s-Math.floor(s)},CF=['#ffd23f','#ff5a4f','#4ade80','#7fe0ff','#fff',c1,c2];
  const N=12,ring=[...Array(N)].map((_,i)=>{const a=i/N*6.283;return {i:i%A.length,px:88+Math.cos(a)*30-10|0,py:74+Math.sin(a)*7|0}}).sort((p,q)=>p.py-q.py);
  return t=>{x.clearRect(0,0,W,H);nightPark(x,f,W,H,70,3);
    f(48,4,80,22,'#111');f(49,5,78,20,'#1b2140');x.font='8px "Press Start 2P"';x.textAlign='center';x.textBaseline='middle';   // 이 글꼴은 8px에서만 선명
    if(((t*3)|0)%2||t>1){x.fillStyle='#ffd23f';x.fillText('CHAMPIONS',88,12)}x.fillStyle='#fff';x.fillText(String(G.year),88,21);
    f(0,70,W,42,'#2f8a3e');f(60,88,56,10,'#b9844f');
    const toss=(t%1.2)/1.2,my=58-Math.sin(toss*Math.PI)*33,push=toss<.25?3:0;x.drawImage(MG,74,(my|0)+2);
    if(A.length)for(const r of ring){const a=A[r.i],px=r.px,py=r.py;x.drawImage(a.c,px,py);
      for(const ax of [2,16]){f(px+ax-1,py+6-push,4,8+push,O);f(px+ax,py+9-push,2,4+push,'#fafafa');f(px+ax,py+7-push,2,2,a.sk)}}
    for(let i=0;i<4;i++){const e=(t+i*.35)%1.4,cx=40+i*30,cy=60-e*40|0;if(e<1.2){f(cx,cy,6,3,c1);f(cx+1,cy-2,4,2,c1)}}   // 날아가는 모자
    for(let i=0;i<50;i++){const sp=12+rnd(i)*18,y=((rnd(i+.3)*H+t*sp)%(H+10))-6,xx=(rnd(i+.7)*W+Math.sin(t*2+i)*4)%W;f(xx|0,y|0,i%3?1:2,1+(i%2),CF[i%CF.length])}}}
var ksRaf=0;   // var: render가 이 줄보다 먼저 불림
function ksModal(){if(!G||!G.ksPop||V.v!=='hub'||V.postRes)return '';
  return `<div class="rvm" role="dialog" aria-modal="true" aria-label="${G.ksPop} 한국시리즈 우승"><div class="rvbox"><div class="rvin"><section class="pn kspop"><canvas id="kscv" width="176" height="112"></canvas>
  <h3>${G.ksPop} 한국시리즈 우승</h3><p class="muted">${CN()} · 통산 ${G.ksWins||1}번째 우승</p></section></div><button class="btn g rvnx" data-a="ksx">확인</button></div></div>`}
function ksStart(){cancelAnimationFrame(ksRaf);const cv=document.getElementById('kscv');if(!cv)return;const draw=ksScene(cv),t0=performance.now();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw(1.5);return}   // 움직임 줄이기: 한 장면만
  const loop=now=>{if(!cv.isConnected)return;draw((now-t0)/1000);ksRaf=requestAnimationFrame(loop)};ksRaf=requestAnimationFrame(loop)}
function retModal(){if(V.retPop==null)return '';if(!G||V.v!=='hub'||G.phase!=='off'||!G.off||G.off.step!==1){V.retPop=null;return ''}
  const ours=G.off.ret.map(i=>G.P[i]).filter(p=>p&&p.t===0),i=V.retPop,p=ours[i];if(!p)return '';
  const c=sumCar(p),rn=G.rnum.some(r=>r.num===p.num),aw=p.aw||{},last=i>=ours.length-1;
  const st=isP(p)?[['경기',c.g||0],['승',c.w||0],['세이브',c.sv||0],['ERA',era(c)]]:[['경기',c.gp||0],['타율',avg(c)],['홈런',c.hr||0],['타점',c.rbi||0]];
  const awl=Object.entries({mvp:'MVP',gg:'골든글러브',roy:'신인왕',hr:'홈런왕',avg:'타격왕',w:'다승왕',sv:'세이브왕'}).filter(([k])=>aw[k]).map(([k,n])=>`<span>🏆 ${n}${aw[k]>1?' ×'+aw[k]:''}</span>`).join('');
  const rnBox=rn?`<div class="rtrn on">🎽 영구결번 #${p.num}<small>홈구장 외야 벽에 걸렸어요</small></div>`:`<p class="muted" style="margin:0;font-size:13px;text-align:center">${rnOk(p)?(p.rnWant===1?`영구결번 자리(최대 ${RN_MAX}명)가 다 차서 적용되지 않았어요.`:`등번호 ${p.num}번은 영구결번하지 않기로 했어요.`):`${CK()}에서 ${RN_MIN}시즌 미만이라 영구결번 대상이 아니에요.`}</p>`;
  return `<div class="rvm" role="dialog" aria-modal="true" aria-label="${esc(p.nm)} 은퇴식"><div class="rvbox">${ours.length>1?`<div class="rvdots">${ours.map((_,k)=>`<i class="${k===i?'on':k<i?'done':''}"></i>`).join('')}</div>`:''}<div class="rvin">
  <section class="pn rtpop"><div class="rtst"><img src="${retirePhoto(p,rn)}" alt="${esc(p.nm)} 은퇴식">${typeof confetti==='function'?confetti(34):''}<div class="rtrib">${G.year} 은퇴식</div></div>
  <div class="rtnm"><span class="rtno">#${p.num}</span><div><b>${esc(p.nm)}</b><small>${PNAME[p.pos]} · ${p.age}세 · ${CK()}에서 ${clubYrs(p)}시즌</small></div></div>
  <div class="rtsg">${st.map(([l,v])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>
  ${awl?`<div class="rtaw">${awl}</div>`:''}
  <p class="rtq">“${RT_WORDS[(G.year+i)%RT_WORDS.length]}”<small>— ${esc(p.nm)}</small></p>
  ${rnBox}</section></div>
  <button class="btn g rvnx" data-rtp="${last?'x':i+1}">${last?'은퇴식 닫기':'다음 은퇴식 ▶'}</button></div></div>`}
function revModal(){const R=G&&G.review;if(!R||!R.pop||V.v!=='hub'||G.phase!=='off'||V.postRes||G.ksPop)return '';const P=revParts(R),pg=R.pop;
  const body=pg===1?P.summ+P.lead+P.ops:pg===2?ggStage(R):awardStage(R,AWN)||`<section class="pn"><h3>${R.y} 시상식</h3><p class="muted" style="margin:0">수상자가 없어요.</p></section>`;
  const nx=pg===1?'골든글러브 시상식 ▶':pg===2?'MVP·개인상 시상식 ▶':'결산 닫기';
  return `<div class="rvm" role="dialog" aria-modal="true" aria-label="${R.y} 시즌 결산"><div class="rvbox"><div class="rvdots">${[1,2,3].map(i=>`<i class="${i===pg?'on':i<pg?'done':''}"></i>`).join('')}</div><div class="rvin">${body}</div><button class="btn g rvnx" data-rvp="1">${nx}</button></div></div>`}

// ---- 스카우터
function scoutBtn(p){scInit();const S=G.sc2,job=S.jobs.find(j=>j.id===p.id);
  if(job)return `<p class="chip" style="margin:8px 0 0">🔭 스카우팅 중 · ${job.ready<0?'다음 단계에서':Math.max(0,job.ready-G.day)+'일 뒤'} 도착</p>`;
  const again=p.sc&&!(p.sc.lv>=S.lv&&p.sc.y===G.year);
  if(p.sc&&!again)return '';
  return `<button class="btn g" data-scout="${p.id}" style="width:100%;margin-top:8px" ${S.jobs.length>=SC_MAN?'disabled':''}>🔭 ${again?'다시 ':''}스카우트 보내기 (${G.phase==='off'?'다음 단계에서 도착':SC_DAYS[S.lv]+'일'} · 진행 ${S.jobs.length}/${SC_MAN})</button>`}
function scoutCenter(){scInit();const S=G.sc2,c=S.crit;
  const segs=(k,opts)=>`<div class="seg wrap">${opts.map(([v,l])=>`<button data-scc="${k}:${v}" aria-pressed="${String(c[k])===String(v)}">${l}</button>`).join('')}</div>`;
  const jobs=S.jobs.map(j=>{const p=G.P[j.id];return p?`<div class="pl">${plRow(p,`${j.ready<0?'다음 단계에서':Math.max(0,j.ready-G.day)+'일 뒤'} 도착`)}</div>`:''}).join('');
  const reps=S.reps.slice(0,12).map(r=>G.P[r.id]).filter(p=>p&&p.sc).map(p=>`<div class="pl">${plRow(p,`${r0(p)} · 잠재 ${potTxt(p)}`)}</div>`).join('');
  return `<section class="pn"><h3>직접 스카우팅<small>진행 ${S.jobs.length}/${SC_MAN}</small></h3>${jobs||'<p class="muted" style="margin:0;font-size:14px">진행 중인 스카우팅 없음</p>'}</section>
  <section class="pn"><h3><span>🤖 자동 스카우팅</span><small>조건에 맞는 선수 최대 ${SC_AUTO}명</small></h3>
  ${S.auto?`<p class="chip" style="white-space:normal;margin:0">진행 중 · ${S.auto.ready<0?'다음 단계에서':Math.max(0,S.auto.ready-G.day)+'일 뒤'} 도착</p>`:`

  <p class="muted" style="font-size:13px;margin:8px 0 4px">포지션</p>${segs('pos',[['any','전체'],['B','타자'],['P','투수'],['C','포수'],['SS','유격'],['CF','중견'],['SP','선발'],['RP','불펜']])}
  <p class="muted" style="font-size:13px;margin:8px 0 4px">최소 종합</p>${segs('minOvr',[[40,'40+'],[55,'55+'],[65,'65+'],[72,'72+'],[78,'78+']])}
  <p class="muted" style="font-size:13px;margin:8px 0 4px">나이</p>${segs('ageMax',[[22,'22세 이하'],[26,'26세 이하'],[30,'30세 이하'],[40,'상관없음']])}
  <p class="muted" style="font-size:13px;margin:8px 0 4px">연봉 상한</p>${segs('maxSal',[[0,'상관없음'],[30000,'3억'],[80000,'8억'],[150000,'15억']])}
  <button class="btn g" data-a="scauto" style="width:100%;margin-top:10px">자동 스카우팅 시작 (지금 조건 ${scPool(c).length}명 중)</button>`}</section>
  ${reps?`<section class="pn"><h3>최근 리포트</h3>${reps}</section>`:''}`}
const r0=p=>p.t>0?TEAMS[p.t].ab:p.t===-1?'드래프트 후보':p.t===-2?'FA':`${CK()}`;

// ---- 확인 팝업 (방출)
// 보상형 광고: 앱은 St.reward(AdMob 보상 이벤트 뒤에만 지급), 웹은 버튼을 숨긴다(radOn)
const radOn=()=>St.native||noAds();
function adStart(k,p){if(!radCan(k,p))return;St.reward(()=>{radGive(k,p);render()})}
// 특성 카드 팝업 (선수 화면 특성 누르면)
const TR_CARD={lg:'LEGEND',gd:'RARE',sv:'NORMAL',bz:'BAD'};
function trModal(){const t=V.trCard;if(!t||V.tab!=='player'||!TRAITS[t]){V.trCard=null;return ''}const k=trTier(t),lab=TR_CARD[k];
  return `<div class="modal tcm" data-a="trclose"><div class="tcd ${k}"><div class="tci"><div class="tct"><i>${lab}</i></div><div class="tr ${k} tcchip">${TR_ICON[k]} ${t}</div><div class="tcds">${TRAITS[t][1]}</div></div></div><div class="tcx">아무 곳이나 누르면 닫혀요</div></div>`}
// 전설 특성이 있는 선수 특성 리롤 확인
// 14세 미만 앱 결제 전 보호자 확인
// 14세 미만 구글 계정 연결 전 보호자 동의(v0.99.17, 한 번 받으면 `SAVE+'_gdn'`)
// 확인 창(되돌릴 수 없는 일·큰돈): askCf(제목, 설명 HTML, 확인 글자, 실행 함수)
function askCf(t,b,ok,go){V.cf={t,b,ok,go};render()}
function cfModal(){const c=V.cf;if(!c)return '';
  return `<div class="modal" data-a="cfno"><div class="mbox" data-a="noop"><h3 style="margin:0 0 10px">${c.t}</h3><p style="margin:0 0 12px;font-size:14px;line-height:1.5">${c.b}</p>
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-a="cfno">취소</button><button class="btn g" style="flex:1" data-a="cfok">${c.ok}</button></div></div></div>`}
// 경기 중 앱이 꺼졌을 때(play.js liveGet): 이어하기 / 자동으로 끝내기 중 하나는 꼭 고른다(바깥을 눌러도 안 닫힘)
function wkPanel(){const o=wkGet();return `<section class="pn"><h3>주간 미션<small>월요일마다 새로</small></h3>${WK_M.map(([k,n,t,gm],i)=>{const v=Math.min(o.c[k],n),got=o.got.includes(i);
  return `<div class="wkr"><div style="flex:1"><b>${t}</b><div class="meter"><i style="width:${v/n*100}%"></i></div></div><small>${v}/${n}</small>${got?'<span class="muted" style="font-size:13px">받음</span>':`<button class="btn ${v>=n?'g':'w'}" data-wk="${i}" ${v>=n?'':'disabled'}>💎 ${gm}</button>`}</div>`}).join('')}</section>`}
// 출석 팝업: 홈에서 하루 한 번(다른 창·처음 안내가 없을 때)
function attModal(){if(V.v!=='hub'||V.tab!=='home'||!attCan()||(typeof liveGet==='function'&&!PL&&liveGet())||(G&&G.tutNew&&!localStorage.getItem(SAVE+'_tut')))return '';const k=attGet().k%7;
  return `<div class="modal"><div class="mbox"><h3 style="margin:0 0 10px">출석 보상</h3><div class="attg">${ATT_R.map((n,i)=>`<div class="${i<k?'on':i===k?'now':''}"><small>${i+1}일</small><b>💎${n}</b></div>`).join('')}</div><button class="btn g" style="width:100%;margin-top:12px" data-a="attok">💎 ${ATT_R[k]} 받기</button></div></div>`}
function liveModal(){if(V.v!=='hub'||typeof liveGet!=='function'||PL)return '';const o=liveGet();if(!o)return '';const g=o.g,h=g.t[1],a=g.t[0];
  return `<div class="modal"><div class="mbox"><h3 style="margin:0 0 10px">진행 중이던 경기</h3><p style="margin:0 0 12px;font-size:14px;line-height:1.5">${esc(TEAMS[a].ab)} ${g.sc[0]} : ${g.sc[1]} ${esc(TEAMS[h].ab)} · ${g.over?'경기가 끝났어요.':`${g.inn}회${g.half?'말':'초'}에서 멈췄어요.`}</p>
  <div style="display:flex;gap:8px">${g.over?'':'<button class="btn w" style="flex:1" data-a="lvauto">자동으로 끝내기</button>'}<button class="btn g" style="flex:1" data-a="lvgo">${g.over?'결과 보기':'이어하기'}</button></div></div></div>`}
function gdnModal(){if(!V.gdnAsk)return '';
  return `<div class="modal" data-cl="gno"><div class="mbox" data-a="noop"><h3 style="margin:0 0 10px">보호자 동의가 필요해요</h3>
  <p style="margin:0 0 12px;font-size:14px">만 14세 미만은 보호자의 동의를 받아야 구글 계정을 연결할 수 있어요. 연결하면 이메일 주소와 게임 세이브가 서버에 저장돼요.</p>
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-cl="gno">취소</button><button class="btn g" style="flex:1" data-cl="gok">동의받았어요</button></div></div></div>`}
function parModal(){if(!V.parAsk)return '';
  return `<div class="modal" data-a="parno"><div class="mbox" data-a="noop"><h3 style="margin:0 0 10px">보호자 동의를 받았나요?</h3>
  <p style="margin:0 0 12px;font-size:14px">만 14세 미만은 보호자의 동의를 받은 뒤에 결제할 수 있어요.</p>
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-a="parno">취소</button><button class="btn g" style="flex:1" data-a="parok">동의받았어요</button></div></div></div>`}
function trAskModal(){const p=V.trAsk&&G&&G.P[V.pid];if(!p||V.tab!=='player'){V.trAsk=null;return ''}
  return `<div class="modal" data-a="trno"><div class="mbox" data-a="noop"><h3 style="margin:0 0 10px">정말 리롤하시겠습니까?</h3>
  <p style="margin:0 0 12px;font-size:14px">${esc(p.nm)}의 전설 특성이 사라질 수 있어요. 특성은 전부 새로 뽑혀요.</p>
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-a="trno">취소</button><button class="btn" style="flex:1;background:#e5483e;color:#fff" data-a="tryes">리롤하기</button></div></div></div>`}
function offModal(){if(!V.offAsk||!G||G.phase!=='off'){V.offAsk=0;return ''}const s=G.off.step;
  const left=s===2?(G.off.exp||[]).filter(e=>e.res!=='재계약'&&G.P[e.id]&&G.P[e.id].t===0&&G.P[e.id].yrs<=0).length:0;
  const msg=s===2?(left?`재계약하지 않은 선수 <b>${left}명</b>은 FA로 팀을 떠나요.`:'계약 만료 선수 정리가 끝났어요.'):s===3?'FA 시장이 닫혀요. 남은 FA 선수는 다른 구단으로 가요.':'드래프트를 마치고 다음 단계로 가요.';
  return `<div class="modal" data-a="offno"><div class="mbox" data-a="noop"><h3 style="margin:0 0 10px">${OFFSTEP[s]} 단계를 넘길까요?</h3>
  <p style="margin:0 0 6px;font-size:14px">${msg}</p><p class="muted" style="margin:0 0 12px;font-size:13px">다음은 '${OFFSTEP[s+1]}' 단계예요. 넘기면 되돌릴 수 없어요.</p>
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-a="offno">취소</button><button class="btn g" style="flex:1" data-a="offok">넘기기</button></div></div></div>`}
function modalHtml(){if(!G||V.relAsk==null)return '';const p=G.P[V.relAsk];if(!p||p.t!==0){V.relAsk=null;return ''}
  const cost=relCost(p),ok=G.money>=cost;
  return `<div class="modal" data-a="relno"><div class="mbox" data-a="noop">
  <h3 style="margin:0 0 10px">선수 방출</h3>
  <div style="display:flex;gap:10px;align-items:center"><img class="av${tierC(p)}" src="${av(p)}" alt="" style="width:48px;height:58px;image-rendering:pixelated"><div><b>${esc(p.nm)}</b> ${p.flag||''}<br><small class="muted">${PNAME[p.pos]} · ${p.age}세 · 종합 ${ovr(p)}</small></div></div>
  <dl class="deal" style="margin:12px 0"><dt>연봉</dt><dd>${won(p.sal)}</dd><dt>남은 계약</dt><dd>${relYrs(p)}년</dd><dt>위약금</dt><dd><b style="color:#c0392b">${won(cost)}</b></dd><dt>방출 후 자금</dt><dd>${won(G.money-cost)}</dd></dl>
  <p style="margin:0 0 12px;font-size:14px">정말 ${esc(p.nm)}${jo(esc(p.nm),'을','를')} 방출할까요? 위약금은 바로 나가고 되돌릴 수 없어요.</p>
  ${ok?'':`<p class="debtn">⚠️ 운영 자금이 모자라서 방출하면 잔고가 <b>${won(G.money-cost)}</b>이 돼요. 시즌이 끝날 때(연봉 지급 후)까지 마이너스면 다음 시즌 승수가 <b>${debtPen(G.money-cost)}승 이상</b> 깎여요. 그 전에 흑자로 돌려놓으면 괜찮아요.</p>`}
  <div style="display:flex;gap:8px"><button class="btn w" style="flex:1" data-a="relno">취소</button><button class="btn" style="flex:1;background:#e5483e;color:#fff" data-a="relok">${ok?'방출하기':'그래도 방출'}</button></div></div></div>`}

// ---- 뒤로가기: 선수 정보를 열기 직전 화면(탭·펼친 목록·스크롤)을 기억했다가 그대로 돌아간다
const NAVH=[];
// 다른 저장 칸을 열거나 새로 시작할 때: 앞 커리어에서 보던 화면·안내 문구를 지운다
function vReset(){V={v:'hub',tab:'home',sq:'bat',pid:null,mail:null,sel:null,team:null,mgr:V.mgr,toast:V.toast,pmode:V.pmode};NAVH.length=0}
function navPush(){const s={};for(const k in V)if(k!=='toast')s[k]=V[k];NAVH.push({s,y:window.scrollY});if(NAVH.length>20)NAVH.shift()}
function navBack(){const h=NAVH.pop();if(!h){V.tab=V.from||'squad';render();scrollTo(0,0);return}Object.assign(V,h.s);render();requestAnimationFrame(()=>scrollTo(0,h.y))}
// 안드로이드 뒤로 버튼(store.js가 앱에서만 연결): 열린 창 닫기 → 경기 중이면 메뉴 → 화면의 뒤로 버튼 → 홈 탭 → 두 번 누르면 종료
let hwBackAt=0;
function hwBack(){const q=s=>[...document.querySelectorAll(s)].pop(),
  m=q('.modal[data-a],.modal[data-cl],.pmod[data-a],.agdim [data-cl=gno]');if(m){m.click();return}
  syncPros();   // 유망주 이름을 적던 중이면 지워지지 않게
  if(V.hofSel!=null&&V.v==='hall'){V.hofSel=null;render();return}
  if(V.retPop!=null){V.retPop=null;render();return}
  const nx=q('.rvm .rvnx');if(nx){nx.click();return}
  if(V.tset){V.tset=0;render();return}
  if(V.v==='play'){const b=document.querySelector('[data-a=pmenu]');if(b){b.click();return}}
  const bk=document.querySelector('#app [data-a=goback],#app [data-a=back],#app [data-a=title],#app [data-cl=back]');if(bk){bk.click();return}
  if(V.v==='hub'&&V.tab!=='home'){V.tab='home';render();scrollTo(0,0);return}
  if(Date.now()-hwBackAt<2000){try{Capacitor.Plugins.App.exitApp()}catch(e){}return}
  hwBackAt=Date.now();toast('뒤로 버튼을 한 번 더 누르면 종료돼요');render()}
