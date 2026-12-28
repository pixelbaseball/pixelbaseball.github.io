// ================= 경기 엔진 =================
// 한 타석 = (결과 결정) + (결과 적용). 자동 시뮬과 직접 플레이가 같은 '적용' 함수를 쓴다.
function newGameSim(h,a,live){penFill(G.teams[h]);penFill(G.teams[a]);
  const g={t:[a,h],sc:[0,0],hits:[0,0],line:[[0],[]],inn:1,half:0,outs:0,bases:[null,null,null],bi:[0,0],over:false,cur:[null,null],used:[[],[]],bx:{},lead:-1,wP:null,lP:null,live,feed:[],lu:[],lastSc:[0,0]};
  [a,h].forEach((t,i)=>{const tm=G.teams[t],sp=startSP(tm);g.lu[i]=gameLineup(tm,live);
    g.cur[i]={id:sp,pc:0,runs:0,start:true,lead:0};g.used[i].push(sp);bx(g,sp).gs=1});
  return g;
}
// 다음 경기 선발: 로테이션 순서대로 하되 다쳤거나 어제 던졌거나 체력 50 미만이면 다음 투수(예고 선발·라인업 화면도 이 함수를 쓴다). 모두 지쳤으면 그중 체력이 가장 좋은 선발, 나올 선발이 없으면 불펜
function startSP(tm){const n=tm.rotn.length;if(!n)return null;const c=id=>G.P[id].cond??90,fit=id=>G.P[id]&&!injured(G.P[id]),turn=tm.rotn.map((_,k)=>tm.rotn[(tm.rot+k)%n]);
  const ok=turn.filter(id=>fit(id)&&G.day-(G.P[id].last??-9)>1);
  return ok.find(id=>c(id)>=50)??ok.sort((a,b)=>c(b)-c(a))[0]??tm.pen.find(fit)??turn[0]}
// 포스트시즌 시리즈 1차전 선발: 나흘 넘게 쉰 선발 중 순서가 앞선 투수(없으면 원래 차례대로)
function seriesSP(tm){const k=tm.rotn.findIndex(id=>{const p=G.P[id];return p&&!injured(p)&&(p.cond??90)>=80&&G.day-(p.last??-9)>=4});if(k>=0)tm.rot=k}
// 오늘 경기 타순: 부상자는 같은 계열 벤치 최고 선수로, AI 팀은 많이 지친 선수도 쉬게 한다
function gameLineup(tm,live){
  const ids=tm.lu.map(x=>x.id),used=new Set(ids),OF=['LF','CF','RF','OF'],IF=['SS','2B','3B','1B','IF'];
  const L=[...ids],hurt=x=>!G.P[x.id]||injured(G.P[x.id]),tired=x=>tm.t!==0&&(G.P[x.id].cond??90)<40;
  // 다친 선수 자리를 먼저 채우고, 벤치가 남으면 지친 선수를 쉬게 한다(상대 팀만)
  for(const x of [...tm.lu.filter(hurt),...tm.lu.filter(x=>!hurt(x)&&tired(x))]){
    const grp=x.pos==='C'?['C']:OF.includes(x.pos)?OF:IF.includes(x.pos)?IF:null;
    const c=tm.ids.map(i=>G.P[i]).filter(q=>q&&!isP(q)&&!used.has(q.id)&&!injured(q)).sort((a,b)=>(grp&&grp.includes(b.pos)?8:0)+ovr(b)-((grp&&grp.includes(a.pos)?8:0)+ovr(a)))[0];
    if(!c)break;used.add(c.id);L[ids.indexOf(x.id)]=c.id}
  return L;
}
function bx(g,id){return g.bx[id]||(g.bx[id]={ab:0,h:0,d2:0,d3:0,hr:0,rbi:0,bb:0,k:0,r:0,outs:0,ha:0,er:0,bbp:0,kp:0,pc:0,g:1,gs:0,w:0,l:0,sv:0,hra:0})}
// 한계 투구 수는 포지션이 아니라 '맡은 칸'으로 정한다: 선발 칸은 길게(한 번 던지고 길게 쉼), 불펜 칸은 짧게, 롱릴리프는 그 중간
const lim=(p,role)=>role==='start'?62+A(p,'stm')*2.6+(has(p,'이닝이터')?14:0)+(has(p,'강철 어깨')?28:0):role==='long'?30+A(p,'stm')*2.2+(has(p,'이닝이터')?7:0)+(has(p,'강철 어깨')?14:0):14+A(p,'stm')*1.3+(has(p,'이닝이터')?5:0)+(has(p,'강철 어깨')?10:0);
// 지금 던지는 투수의 실제 한계: 체력(컨디션)이 떨어져 있으면 그만큼 줄어든다
// 지친 투수 능력 저하(0~20 단위): 체력 80 미만부터, 체력 1당 0.06 → 체력 50이면 1.8(0~100 기준 9) 떨어짐
// 피로·회복 숫자 모음 (타자: 경기당 감소 bD−회복력×bS, 하루 회복 bR+회복력×bRs+bLo×(100−체력)÷100 / 투수: 투구당 감소 선발 spK·불펜 rpK, 하루 회복 pR+회복력×pRs)
var FAT={bD:8.2,bS:.22,bR:1.5,bRs:.12,bLo:2,pR:6,pRs:.12,spK:.5,rpK:.8,clK:1.2,mon:4};
// 보직 불일치 페널티(0~100 기준 3): 선발↔불펜(롱릴리프 제외), 마무리 자리에 마무리 아닌 투수. 마무리(CL)는 어느 불펜이든 괜찮음
const ROLE_PEN=3;
function pRole(p){const tm=p&&p.t>=0&&G&&G.teams?G.teams[p.t]:null;if(!tm)return null;if(tm.rotn&&tm.rotn.includes(p.id))return 'start';if(tm.cl===p.id)return 'cl';
  if(tm.pen&&tm.pen.includes(p.id))return penGroups(tm).L.includes(p.id)?'long':'pen';return null}
function rolePen(p,role){if(!p||!isP(p))return 0;role=role??pRole(p);if(!role||role==='long')return 0;
  if(role==='start')return p.pos==='SP'?0:ROLE_PEN;if(role==='pen')return p.pos==='SP'?ROLE_PEN:0;if(role==='cl')return p.pos==='CL'?0:ROLE_PEN;return 0}
const pFat=p=>Math.max(0,80-(p.cond??90))*.06+rolePen(p)/5;
const curLim=(cur,p)=>lim(p,cur.start?'start':cur.long?'long':'pen')*cl((p.cond??90)/90,.5,1.05);
// 불펜 3그룹: tm.pen 앞에서부터 필승조 · 추격조 · 롱릴리프 (tm.pg=[필승조 수, 추격조 수])
const LONG_N=2,CHASE_MAX=3,PEN_MAX=[3,CHASE_MAX,LONG_N],PEN_NM=['필승조','추격조','롱릴리프'];   // 그룹별 최대 인원: 필승조 3 · 추격조 3 · 롱릴리프 2 (v0.97.7)
function penSplit(tm){const n=tm.pen.length;let w,c;
  if(tm.pg){w=Math.min(tm.pg[0],n);c=Math.min(tm.pg[1],n-w)}
  else{const l=n>=5?LONG_N:n>=4?1:0;w=Math.min(3,n-l);c=n-w-l}
  return [w,c,n-w-c]}
// 불펜 빈자리 자동 채우기(v0.97.89): 엔트리 제외 투수(부상 아님) 중 OVR 높은 순으로 필승조 → 추격조 → 롱릴리프 빈칸(PEN_MAX까지)
function penFill(tm){if(!tm||!tm.pen)return 0;const [w,c]=penSplit(tm),g=[tm.pen.slice(0,w),tm.pen.slice(w,w+c),tm.pen.slice(w+c)],used=new Set([...(tm.rotn||[]),...tm.pen,tm.cl]);
  const sp=tm.ids.map(i=>G.P[i]).filter(p=>p&&isP(p)&&!used.has(p.id)&&!injured(p)).sort((a,b)=>ovr(b)-ovr(a));let ch=0;
  for(let k=0;k<3;k++)while(g[k].length<PEN_MAX[k]&&sp.length){g[k].push(sp.shift().id);ch=1}
  if(ch){tm.pen=g.flat();tm.pg=[g[0].length,g[1].length]}return ch}
function penGroups(tm){const [w,c]=penSplit(tm);return {W:tm.pen.slice(0,w),C:tm.pen.slice(w,w+c),L:tm.pen.slice(w+c)}}
function say(g,t,c){if(g.live)g.feed.push({t,c})}
// 긴급 등판 후보: 오늘 안 던진 로테이션 선발, 체력 높은 순
const emergSP=(g,ft)=>(G.teams[g.t[ft]].rotn||[]).filter(id=>G.P[id]&&!injured(G.P[id])&&!g.used[ft].includes(id)).map(id=>G.P[id]).sort((a,b)=>(b.cond??90)-(a.cond??90));
function relieve(g,ft,force,dry){
  const tm=G.teams[g.t[ft]],cur=g.cur[ft],p=G.P[cur.id],lead=g.sc[ft]-g.sc[1-ft];
  // 마무리 등판: ① 9회 이후 0~3점 차 리드·동점(이닝 시작) ② 3일 이상 못 던졌으면 9회 이후 4점 차 이내(감각 유지) ③ 8회 1~3점 차 리드인데 2아웃 득점권 위기(멀티이닝 세이브)
  // 체력 80 이상이면 이틀 연속도 던진다 (v0.99.29, 예전엔 하루 쉬어야 해서 세이브가 여러 투수에게 흩어졌음)
  const C=G.P[tm.cl],clOk=!!C&&!injured(C)&&!g.used[ft].includes(tm.cl)&&(C.cond??90)>=(C.last<G.day-1?70:80)&&cur.id!==tm.cl;
  const save9=g.inn>=9&&lead>=0&&lead<=3,sharp=g.inn>=9&&Math.abs(lead)<=4&&C&&G.day-(C.last??-99)>=4,early8=g.inn===8&&lead>=1&&lead<=3&&g.outs===2&&!!(g.bases[1]||g.bases[2]);
  const wantCl=clOk&&(((save9||sharp)&&g.outs===0)||early8);
  const need=force||cur.pc>curLim(cur,p)||(cur.start&&cur.runs>=6)||(!cur.start&&cur.runs>=4)||wantCl;
  if(!need)return false;
  let nid=null;
  if(clOk&&(save9||sharp||early8))nid=tm.cl;
  // 불펜 3그룹: 5회까지 강판 → 롱릴리프, 7회 이후 접전·리드 → 필승조, 그 밖(6회, 크게 지거나 크게 이길 때) → 추격조. 그룹 안에서는 칸 순서대로, 전날 던진 투수는 뒤로
  let long=false;
  if(!nid){const P3=penGroups(tm),ok=id=>!g.used[ft].includes(id)&&G.P[id]&&!injured(G.P[id]);
    const fresh=q=>(q.cond??90)>=70,pick=arr=>{const c=arr.filter(ok).map(id=>G.P[id]);return c.find(q=>fresh(q)&&!(q.last>=G.day-1))||c.find(fresh)||null};
    const pickAny=arr=>{const c=arr.filter(ok).map(id=>G.P[id]).sort((a,b)=>(b.cond??90)-(a.cond??90));return c[0]||null};
    // 필승조: 7회 이후 −2~+4점, 6회 2점 차 이내 접전
    const order=g.inn<=5?[P3.L,P3.C,P3.W]:(g.inn>=7&&lead>=-2&&lead<=4)||(g.inn===6&&Math.abs(lead)<=2)?[P3.W,P3.C,P3.L]:[P3.C,P3.L,P3.W];
    for(const arr of order){const q=pick(arr);if(q){nid=q.id;long=P3.L.includes(q.id);break}}
    if(!nid)for(const arr of order){const q=pickAny(arr);if(q){nid=q.id;long=P3.L.includes(q.id);break}}}
  if(!nid&&!g.used[ft].includes(tm.cl)&&G.P[tm.cl]&&!injured(G.P[tm.cl]))nid=tm.cl;
  if(!nid){const q=emergSP(g,ft)[0];if(q)nid=q.id}   // 불펜이 바닥나면 쉬는 선발이 긴급 등판(체력 높은 순)
  if(!nid)return false;
  if(dry){const why=nid===tm.cl&&(save9||sharp||early8)?(!lead?'동점이라 마무리를 올릴 때예요':early8&&g.inn===8?'8회 리드를 지킬 때예요':save9?'세이브 상황이에요':'마무리 감각 유지 등판이 필요해요'):cur.pc>curLim(cur,p)?`투구 수 ${cur.pc}개로 지쳤어요`:cur.runs>=4?`${cur.runs}점을 내줬어요`:'바꿀 때예요';
    return {nid,long,why}}
  subPitcher(g,ft,nid,long);return true;
}
// 투수 교체 실행 (자동·코치 제안 수락·직접 교체 공용)
function subPitcher(g,ft,nid,long){const tm=G.teams[g.t[ft]],lead=g.sc[ft]-g.sc[1-ft],o=g.cur[ft];
  // 홀드: 3점 차 이내 리드에 구원 등판해 아웃 1개 이상 잡고 리드를 지킨 채 교체
  if(o&&!o.start&&o.lead>=1&&o.lead<=3&&lead>=1&&o.id!==g.wP&&bx(g,o.id).outs>0)bx(g,o.id).hld=1;if(long==null)long=penGroups(tm).L.includes(nid);
  g.cur[ft]={id:nid,pc:0,runs:0,start:false,lead,long};g.used[ft].push(nid);bx(g,nid);
  say(g,`⚾ 투수 교체: ${G.P[nid].nm}(${PNAME[G.P[nid].pos]}) 등판`,'h')}
// 직접 경기 중 '자동 교체'를 끄면 우리 팀 투수 교체는 코치 제안으로 바뀐다. 제안 창이 없는 바로 결과·문자중계에서는 자동으로 바꾼다
const coachHold=(g,ft)=>!!g.live&&typeof PL!=='undefined'&&!!PL&&PL.g===g&&g.t[ft]===0&&!!G.opt&&G.opt.autoSub===false&&!g.fullAuto;
function coachSuggest(g,ft){if(g.sugg)return;const r=relieve(g,ft,false,true);if(!r)return;const key=g.cur[ft].id+':'+r.nid+':'+g.inn+':'+Math.floor(g.cur[ft].pc/15);if(g.decl&&g.decl[key])return;g.sugg={...r,key}}
const c0Of=p=>p.cond??90;
function relieveOrSuggest(g,ft){if(coachHold(g,ft))coachSuggest(g,ft);else relieve(g,ft)}
function ctxPA(g){
  const bt=g.half,ft=1-bt,bid=g.lu[bt][g.bi[bt]%9];
  return {bt,ft,b:G.P[bid],p:G.P[g.cur[ft].id],cur:g.cur[ft]};
}
// 수비 팀 능력: 범위(rng)·포구(fld)·송구(arm) 평균 (0~20 환산)
function defense(g,ft){
  const tm=G.teams[g.t[ft]],m={};tm.lu.forEach((x,k)=>{const id=(g.lu[ft]&&g.lu[ft][k])??x.id;if(x.pos!=='DH'&&G.P[id])m[x.pos]=G.P[id]});   // 오늘 실제 출전 선수(대타·대주자 포함) 기준
  // 낯선 자리에서 뛰면 수비 능력(범위·포구·송구)이 오버롤 저하의 1.5배만큼 떨어진다
  const pp={};for(const k in m)pp[m[k].id]=posPen(m[k],k)*1.5/5;
  const inf=['1B','2B','SS','3B'].map(k=>m[k]).filter(Boolean),of=['LF','CF','RF'].map(k=>m[k]).filter(Boolean);
  const av=(arr,k)=>arr.length?arr.reduce((a,p)=>a+A(p,k)-pp[p.id],0)/arr.length:10;
  return {rng:av([...inf,...of],'rng'),fld:av([...inf,...of],'fld'),ifArm:av(inf,'arm'),ofArm:av(of,'arm'),cArm:m.C?A(m.C,'arm')-pp[m.C.id]:10,cFld:m.C?A(m.C,'fld')-pp[m.C.id]:10,C:m.C};
}
var SBP={b:.71,s:.04,v:.02,c:.04,h:.02};   // 기본·도루·스피드·포수 송구·투수 견제
// 도루 한 번 실행: from=0이면 1루→2루, 1이면 2루→3루. 투수 견제 능력·포수 송구가 막고, 3루 도루는 조금 더 어렵다
function stealProb(g,from){const bt=g.half,ft=1-bt,r=G.P[g.bases[from].id],d=defense(g,ft),p=G.P[g.cur[ft].id],ace=has(r,'도루 장인'),gb=has(r,'황금 부츠');
  const v=SBP.b+(A(r,'stl')-10)*SBP.s+(A(r,'spd')-10)*SBP.v-(d.cArm-10)*SBP.c-(A(p,'hld')-10)*SBP.h-(from===1?.03:from===2?.42:0)+(ace?.12:0)+(gb?.25:0);
  if(from===2)return gb?cl(v,.3,.7):cl(v,.05,.45);   // 홈스틸은 예전 확률 그대로(매우 드묾)
  // 2·3루 도루: 송구·주루 경주. 공 = 투구 동작 1.30초(견제 능력치 좋을수록 빠름) + 공 0.45초 + 포수 준비 0.95초(어깨 좋을수록 빠름) + 송구
  //  주자 = 출발 0.30초(도루 능력치·도루 장인) + 남은 거리(2루 24.4m·3루 21.4m) ÷ 주자 속도. 성공 확률 = 1 ÷ (1 + e^(−여유÷0.3))
  const cA=d.cArm,tBall=1.30-(A(p,'hld')-10)*.02+.45+.95-(cA-10)*.02+(from?27.43:38.8)/thrV(cA*5),
    tRun=.30-(A(r,'stl')-10)*.03-(ace?.3:0)+(from?21.4:24.4)/runV(r);
  return cl(1/(1+Math.exp(-(tBall-tRun)/.3)),.05,.98)}   // from=2: 홈스틸(매우 어려움)
// 여러 주자 동시 도루. 포수는 보통 맨 앞 주자에게 던지고 나머지는 안전 진루.
// 1·3루 더블 스틸은 포수가 반반 확률로 2루(1루 주자) 또는 홈(3루 주자, 홈스틸 +15%p)에 던진다. 송구로 3아웃이 되면 그 플레이의 득점은 인정 안 됨
const ptTx=(g,n)=>n>0?` → ${TEAMS[g.t[g.half]].ab} ${n}점!`:'';   // 득점 꼬리말(주요 장면이 이 글자로 찾는다)
function multiSteal(g,sel){const bt=g.half,ft=1-bt,bs=g.bases;sel=[...new Set(sel)].filter(b=>bs[b]).sort((a,b)=>b-a);if(!sel.length)return null;
  let tgt=sel[0],bonus=0;if(sel.includes(2)&&sel.includes(0)&&!sel.includes(1)){if(R()<.5)tgt=0;else bonus=.15}
  const pr=tgt===2?cl(stealProb(g,2)+bonus,.05,.6):stealProb(g,tgt),ok=R()<pr,out=[],safe=[];let runs=0;
  const tr=G.P[bs[tgt].id];
  if(!ok&&g.outs+1>=3){bs[tgt]=null;g.outs++;bx(g,g.cur[ft].id).outs++;const B=bx(g,tr.id);B.cs=(B.cs||0)+1;say(g,`🏃 ${tr.nm}, ${tgt===2?'홈':tgt+2+'루'} 도루 실패! 3아웃`,'');halfEnd(g);return {ok:false,tgt,out:[tr.nm],safe:[],runs:0,end:true}}
  for(const b of sel){const ro=bs[b],r=G.P[ro.id],B=bx(g,r.id);
    if(b===tgt&&!ok){bs[b]=null;g.outs++;bx(g,g.cur[ft].id).outs++;B.cs=(B.cs||0)+1;out.push(r.nm);continue}
    if(ok)B.sb=(B.sb||0)+1;safe.push(r.nm+(b===2?'(홈인)':''));bs[b]=null;if(b===2){score(g,bt,ro,null,true);runs++}else bs[b+1]=ro}   // 한 명이라도 잡히면 나머지 주자도 도루로 치지 않음(야구 규칙)
  say(g,`🏃 도루! ${safe.length?safe.join(', ')+' 성공':''}${out.length?(safe.length?' · ':'')+out.join(', ')+' 아웃':''}${ptTx(g,runs)}`,'');
  if(g.half===1&&g.inn>=9&&g.sc[1]>g.sc[0]){end(g,true);return {ok,tgt,out,safe,runs,end:true,walk:true}}
  return {ok,tgt,out,safe,runs,end:false}}
function doSteal(g,from){const bt=g.half,ft=1-bt,bs=g.bases,r=G.P[bs[from].id],ok=R()<stealProb(g,from),B=bx(g,r.id),to=from+1;
  if(ok){bs[to]=bs[from];bs[from]=null;B.sb=(B.sb||0)+1;say(g,`🏃 ${r.nm}, ${to+1}루 도루 성공!`,'')}
  else{bs[from]=null;g.outs++;bx(g,g.cur[ft].id).outs++;B.cs=(B.cs||0)+1;say(g,`🏃 ${r.nm}, ${to+1}루 도루 실패! 송구에 걸립니다`,'');if(g.outs>=3)halfEnd(g)}
  return {ok,nm:r.nm,to:to+1}}
// 견제사 시도: 1루 주자를 견제로 잡음 (견제 능력이 좋을수록 조금 더 자주). 직접 경기 화면 알림용으로 g.flash를 남긴다
function pickoffTry(g){const bt=g.half,ft=1-bt,bs=g.bases,p=G.P[g.cur[ft].id];if(g.outs>=3||!bs[0]||bs[1]||!p)return false;
  if(R()>=.003+Math.max(0,A(p,'hld')-10)*.0015)return false;
  const r=G.P[bs[0].id];bs[0]=null;g.outs++;bx(g,p.id).outs++;say(g,`🎯 ${p.nm}의 견제! ${r.nm} 1루에서 견제사`,'');
  g.flash={type:'pick',fieldTeam:g.t[ft],p:p.nm,r:r.nm,end:g.outs>=3};if(g.outs>=3)halfEnd(g);return true}
// 패스트볼: 주자가 있을 때 타석마다 확률 = 0.6% − (포수 포구 − 10)×0.05%p (0.1~1.2%), 모든 주자 한 베이스 진루(득점은 비자책)
// 직접 플레이는 투구마다 이 확률 ÷ 4로 판정(play.js pitchDone, 평균 타석당 약 4구)
function pbP(g){return cl(.006-(defense(g,1-g.half).cFld-10)*.0005,.001,.012)}
function pbDo(g){const bt=g.half,bs=g.bases,c=defense(g,1-bt).C,nm=c?c.nm:'',run=bs[2]?1:0;
  if(bs[2]){score(g,bt,bs[2],null,false);bs[2]=null}if(bs[1]){bs[2]=bs[1];bs[1]=null}if(bs[0]){bs[1]=bs[0];bs[0]=null}
  say(g,`🧤 포수 공을 놓칩니다! 주자 한 베이스씩 진루${ptTx(g,run)}`,'');if(g.half===1&&g.inn>=9&&g.sc[1]>g.sc[0])end(g,true);return nm}
function passedBall(g){if(g.outs>=3||!g.bases.some(x=>x)||R()>=pbP(g))return false;pbDo(g);return true}
function trySteal(g){
  const bt=g.half,ft=1-bt,bs=g.bases;if(g.outs>=2)return;
  const p=G.P[g.cur[ft].id];
  // 견제사: 1루 주자를 견제로 잡음 (견제 능력이 좋을수록 조금 더 자주)
  if(pickoffTry(g))return;
  const hold=p?(A(p,'hld')-10)*.012:0;
  if(bs[1]&&!bs[2]){const r=G.P[bs[1].id];if(r&&R()<cl(((A(r,'stl')-11)*.04+(has(r,'도루 장인')?.1:0))*.35-hold*.5,0,.15)){const res=doSteal(g,1);if(g.live)g.flash={type:'steal',fieldTeam:g.t[ft],ok:res.ok,r:res.nm,to:res.to};return}}
  if(!bs[0]||bs[1])return;
  const r=G.P[bs[0].id];if(!r)return;
  const ace=has(r,'도루 장인')||has(r,'황금 부츠');if(R()>cl((A(r,'stl')-9)*.04+(ace?.15:0)-hold,0,ace?.5:.32))return;
  const res=doSteal(g,0);if(g.live)g.flash={type:'steal',fieldTeam:g.t[ft],ok:res.ok,r:res.nm,to:res.to};
}
function pickZone(p){
  const zp=p.pz?p.pz.map(v=>Math.max(.1,1+v*.5+.3)):Array(9).fill(1);let tz=zp.reduce((a,b)=>a+b,0),rz=R()*tz;
  for(let i=0;i<9;i++){rz-=zp[i];if(rz<=0)return i}return 4;
}
// 타격 밸런스: 인플레이 타구 안타 확률 = h0 + hk×(컨택−투수 구위) …, 안타 중 홈런 비율 = hr0 + hrk×(파워−10) …
const BAL={h0:.282,hk:.0065,hs:.0025,hr0:.160,hrk:.024,hrMin:.003};
// 큰 점수 차 완화: 공격 팀이 d점 이상 앞서면 그 팀 타자의 컨택·선구 −con, 파워 −pow (능력치 0~24 기준)
const BLOW={d:9,con:5,pow:3};
// 구종 고르기: 수치가 높을수록 자주 (가중치 (수치/50)², 포심 ×1.3 — 직접 플레이 aiPitch와 같은 기준)
function ptPick(pt){const w=pt.map(x=>Math.pow(x.v/50,2)*(x.nm==='포심'?1.3:1));let r=R()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pt.length;i++){r-=w[i];if(r<=0)return pt[i]}return pt[pt.length-1]}
// 상황·컨디션에 따른 보정(자동 경기·직접 플레이 공통). h=안타 확률(직접은 정타도)에, k=삼진 확률(직접은 헛스윙·정타도)에 더함
const lateG=g=>g.inn>=7&&Math.abs(g.sc[0]-g.sc[1])<=2,grit=p=>1-(A(p,'det')-10)*.04;   // 근성: 지쳤을 때 나빠지는 폭
function sitQ(g,b,p){const bt=g.half,late=lateG(g),risp=!!(g.bases[1]||g.bases[2]),slow=G.round<SFR(10/42),ch=(G.chem??50)-50,bc=(b.cond??90)-80;let h=((b.mor??60)-60)*.0006,k=((p.mor??60)-60)*.0005;
  if(risp){if(has(b,'클러치 히터'))h+=.04;if(has(b,'해결사'))h+=.08;if(has(p,'위기관리'))h-=.035}
  if(late&&has(b,'새가슴'))h-=.04;if(slow){if(has(b,'슬로 스타터'))h-=.02;if(has(p,'슬로 스타터'))h+=.02}
  h+=bc*.0007*(bc<0?grit(b):1);if(g.t[bt]===0)h+=ch*.0004;else if(g.t[1-bt]===0){k+=ch*.0003;h-=ch*.0002}   // 팀 케미
  if(late){h+=(A(b,'cmp')-10)*.003;k+=(A(p,'cmp')-10)*.003}   // 침착함: 접전 후반
  return {h,k}}
// cnt: 직접 하던 타석을 자동으로 넘길 때의 볼카운트. 유리·불리함이 이어진다
function autoPA(g,cnt){
  if(g.over)return;
  {const h0=g.half;if(!passedBall(g))trySteal(g);if(g.over||g.half!==h0)return}
  const {bt,ft}=ctxPA(g);relieveOrSuggest(g,ft);jokerSub(g,bt);
  const {b,p,cur}=ctxPA(g);
  const zone=pickZone(p),zl=b.z?b.z[zone]:0,pzl=p.pz?p.pz[zone]:0,sq=sitQ(g,b,p);   // pzl: 투수 핫존은 더 날카롭게
  const late=lateG(g);
  // 무리하게 끌고 가면 페널티: ① 한계를 넘긴 투구 수만큼 점점 더 맞음 ② 많이 내준 뒤에도 남겨두면 흔들려서 더 맞고 볼넷도 늘어남
  const over=Math.max(0,cur.pc-curLim(cur,p)),shaken=Math.min(.08,Math.max(0,cur.runs-(cur.start?5:3))*.015);
  const tired=(over>0?(.04+over*.0015)*grit(p):0)+shaken,D=defense(g,ft);
  const pitch=p.pt?(p.pt.some(x=>x.nm==='너클볼')?(R()<.75?p.pt.find(x=>x.nm==='너클볼'):p.pt.find(x=>x.nm!=='너클볼')||p.pt[0]):ptPick(p.pt)):{nm:'포심',v:50};
  const kn=pitch.nm==='너클볼';
  const pf=pFat(p),bl=g.sc[bt]-g.sc[ft]>=BLOW.d,bc=bl?BLOW.con:0,bp=bl?BLOW.pow:0;
  let pK=.2+((A(p,'velo')+A(p,'stf')+pitch.v/5)/3-pf-(A(b,'eye')+A(b,'con'))/2+bc)*.012-zl*.03+pzl*.01-tired+sq.k;
  if(has(p,'탈삼진 머신'))pK+=.05;if(has(p,'마구'))pK+=.06;
  let pBB=.085+(A(b,'eye')-bc-A(p,'ctl')+pf)*.007+tired*.5;if(has(p,'제구 난조')&&R()<.3)pBB+=.07;
  let pH=BAL.h0+(A(b,'con')-bc-(A(p,'stf')*.8+A(p,'velo')*.2+pitch.v/5)/2+pf)*BAL.hk+(A(b,'spd')-10)*BAL.hs+zl*.04-pzl*.012+tired+sq.h;
  pH-=(D.rng-10)*.006;   // 수비 범위가 넓으면 안타가 아웃으로
  // 전설 특성
  if(has(b,'황금 배트')){pH+=.045;pK-=.025}if(has(b,'황금 부츠'))pH+=.02;
  if(has(p,'황금 글러브')){pK+=.10;pBB*=.4}if(kn){pK+=.09;pBB+=.01;pH-=.01}
  const big=bigG(g,late);   // 빅게임: 포스트시즌 또는 7회 이후 2점 차 이내
  if(big&&has(b,'빅게임 플레이어'))pH+=.04;if(big&&has(p,'빅게임 플레이어')){pH-=.03;pK+=.02}
  if(has(b,'초구 킬러')&&R()<.3){pH+=.06;pBB-=.03}   // 30% 타석은 초구에 승부
  if(has(b,'매의 눈')){pBB+=.03;pK-=.03}if(g.ph&&g.ph.includes(b.id)&&has(b,'조커 플레이어')){pH+=.06;pK-=.03}if(g.hot&&g.hot[b.id]&&has(b,'연쇄 폭발'))pH+=.05;   // v0.98.3 새 특성
  pK=cl(pK,.05,.42);pBB=cl(pBB,.025,.2);pH=cl(pH,.17,.48);
  if(cnt){pK=Math.min(.6,pK*[1,1.3,2.1][cnt.s]*[1,.85,.65,.35][cnt.b]);pBB=Math.min(.65,pBB*[1,.6,.3][cnt.s]*[1,1.7,3.5,7.5][cnt.b])}
  const r=R();let type,crs=null;
  if(r<.009)type='HBP';else if(r<.009+pBB)type='BB';else if(r<.009+pBB+pK)type='K';
  else if(R()<pH){
    const stuff=A(p,'stf')-pf;
    const hr=cl(BAL.hr0+(A(b,'pow')-bp-10)*BAL.hrk-(stuff-10)*.012+(10-A(p,'ctl')+pf)*.004+zl*.025-(has(p,'땅볼 유도')?.035:0)+(has(b,'당겨치기')?.03:0)+(has(b,'홈런왕 기질')?.06:0)-(has(p,'마구')?.03:0),BAL.hrMin,.45),tri=cl(.014+(A(b,'spd')-10)*.003,0,.06),dbl=cl(.2+(A(b,'pow')-10)*.006-(stuff-10)*.004+(has(b,'당겨치기')?.03:0),.1,.35);
    crs=pickCourse(b);const cm=COURSE[crs],sp=A(b,'spd')-10;
    const dbl2=cl((dbl+sp*.004)*cm.d*.93,.06,.4),tri2=cl((tri)*cm.t,0,.12);
    let hr2=hr*(has(b,'황금 배트')?1.35:1)-(has(p,'황금 글러브')?.03:0)-(kn?.04:0);hr2=cl(hr2,.005,.6);const tri3=tri2*(has(b,'황금 부츠')?2:1),dbl3=dbl2*(kn?.75:1);
    const x=R();type=x<hr2?'HR':x<hr2+tri3?'3B':x<hr2+tri3+dbl3?'2B':'1B';
  }else{const gb=.44+(has(p,'땅볼 유도')?.15:0)+(kn?.15:0),x=R();type=x<gb?(R()<cl(.026-(D.fld-10)*.0018,.004,.05)?'E':'GO'):x<gb+.4?'FO':'LO';
    if(type==='GO'){const arm=D.ifArm;
      if(R()<cl(.05+(A(b,'spd')-10)*.012-(arm-10)*.007,.01,.2)+(has(b,'황금 부츠')?.08:0)){type='1B';var inf=true}}}
  resolvePA(g,{type,zone,zl,pitch:pitch.nm,pc:Math.max(type==='BB'?4-(cnt?cnt.b:0):type==='K'?3-(cnt?cnt.s:0):1,ri(3,5)-(cnt?cnt.n:0)),inf:typeof inf!=='undefined'&&inf,crs});
}
function score(g,bt,runner,rbiId,earned){
  g.sc[bt]++;g.line[bt][g.inn-1]=(g.line[bt][g.inn-1]||0)+1;
  if(runner){bx(g,runner.id).r++;bx(g,runner.pid).er+=earned&&!runner.ue?1:0;const fc=g.cur[1-bt];if(runner.pid===fc.id)fc.runs++}
  if(rbiId)bx(g,rbiId).rbi++;
  const nl=g.sc[0]>g.sc[1]?0:g.sc[1]>g.sc[0]?1:-1;
  if(nl!==g.lead&&nl!==-1){g.wP=g.cur[nl].id;g.lP=(runner&&runner.pid&&G.P[runner.pid])?runner.pid:g.cur[1-nl].id}   // 패전: 역전 주자를 내보낸 투수(승계 주자면 앞 투수)
  if(nl===-1){g.wP=null;g.lP=null}
  g.lead=nl;
}
const DIR1=['좌익수 앞','중견수 앞','우익수 앞','3유간을 빠지는','1·2루간을 뚫는','투수 키를 넘기는'];
// 단타 방향: 잡은 외야수(없으면 타구 코스)에 맞는 말만 고른다
const dir1=o=>DIR1[pick({LF:[0,3],CF:[1,5],RF:[2,4]}[o.fld]||{LL:[0],LC:[0,3],C:[1,5],RC:[2,4],RL:[2]}[o.crs]||[0,1,2,3,4,5])];
const DIR2=['좌중간을 가르는','우중간을 가르는','좌익선상','우익선상','펜스 직격'];
// 장타 코스: 선상은 2루타가 잘 나오고, 우익선상·우중간은 3루까지 먼 송구라 3루타가 잘 나옴. 정중앙은 중견수 정면이라 장타가 적음
// w=안타 코스 비중, d=2루타 배율, t=3루타 배율
const COURSE={LL:{nm:'좌익선상',tx:'좌익선상을 타고 흐르는',w:12,d:1.25,t:.6,s:[-45,-33]},LC:{nm:'좌중간',tx:'좌중간을 가르는',w:22,d:1.3,t:1.1,s:[-33,-12]},
  C:{nm:'중앙',tx:'중견수 키를 넘기는',w:32,d:.45,t:.7,s:[-12,12]},RC:{nm:'우중간',tx:'우중간을 가르는',w:22,d:1.3,t:1.6,s:[12,33]},RL:{nm:'우익선상',tx:'우익선상을 타고 흐르는',w:12,d:1.25,t:1.4,s:[33,45]}};
const courseOf=sp=>sp<-33?'LL':sp<-12?'LC':sp<=12?'C':sp<=33?'RC':'RL';
const bigG=(g,late)=>G.phase==='post'||(late??(g.inn>=7&&Math.abs(g.sc[0]-g.sc[1])<=2));
const pullSide=b=>b.bats==='L'?['RL','RC']:['LL','LC'];
function pickCourse(b){const pull=has(b,'당겨치기'),ps=pullSide(b);const ks=Object.keys(COURSE),w=ks.map(k=>COURSE[k].w*(pull&&ps.includes(k)?1.5:1));let x=R()*w.reduce((a,c)=>a+c,0);for(let i=0;i<ks.length;i++){x-=w[i];if(x<0)return ks[i]}return 'C'}
const DIR3=['좌측','좌중간','가운데','우중간','우측'];
// 주자 진루 계획: 타구 종류별로 각 주자의 목표 루(1~3, 4=득점, -1=아웃)를 정한다. 직접 플레이 연출과 결과가 같은 계획을 쓴다
const SF_D=75;   // 희생플라이 리플레이에 쓰는 깊은 뜬공 기준(m)
// 송구·주루 경주: 여유(초) = 공이 베이스에 닿는 시간 − 주자가 닿는 시간. 0보다 크면 세이프
//  주자 속도 = 6 + 스피드×0.12 m/s(+황금 부츠 1.5), 송구 속도 = 18 + 송구 능력치×0.22 m/s, 외야 긴 송구는 ×0.75(바운드·중계)
const runV=q=>6+A(q,'spd')*.12+(has(q,'황금 부츠')?1.5:0),thrV=a=>18+a*.22,ofT=(m,a)=>m/(thrV(a)*.75);
//  3루 코치는 눈대중(±0.2초, 주루 센스가 좋을수록 정확)으로 여유가 SEND_M(0.05초)보다 크면 보낸다. 결과는 여유 ± 송구 흔들림 0.1초
//  반환: 1 세이프 · −1 아웃 · 0 안 뜀
function sendRun(q,runM,tBall,r){const m=tBall-runM/runV(q);if(m+(r()-.5)*.4*cl(1.2-(A(q,'br')-10)*.04,.5,1.6)<=SEND_M)return 0;return m+(r()-.5)*.2>0?1:-1}
const SEND_M=.05;
function planAdv(g,type,rr,hint){
  rr=rr||[];const r=()=>rr.length?rr.shift():R();const bs=g.bases,bt=g.half,OA=defense(g,1-bt).ofArm,arm=hint&&hint.arm!=null?hint.arm:OA*5,hd=hint&&hint.d!=null?hint.d:null;
  const res2d=(x,ok,hold)=>x===1?ok:x===-1?-1:hold;
  const IA=defense(g,1-bt).ifArm,runP=(id,base)=>{const q=G.P[id];return base+(A(q,'spd')-10)*.02+(A(q,'br')-10)*.012-(IA-10)*.018+(has(q,'황금 부츠')?.15:0)};
  const d=[bs[0]?1:null,bs[1]?2:null,bs[2]?3:null];let bat=0,dp=false;
  if(type==='HR'){d.forEach((x,i)=>{if(x)d[i]=4});bat=4}
  else if(type==='3B'){d.forEach((x,i)=>{if(x)d[i]=4});bat=3}
  // 2루타: 1루 주자 홈 승부(자동 경기: 외야 펜스 쪽 공 줍기 3.9초 + 거리÷40, 직접 플레이: 실제 공 줍는 시각) + 중계·준비 1.1초 + 송구, 주자 출발 0.15초
  else if(type==='2B'){if(bs[2])d[2]=4;if(bs[1])d[1]=4;if(bs[0]){const D=hd??75+r()*30,tP=hint&&hint.tp!=null?hint.tp+.5:3.9+D/40+1.1;d[0]=res2d(sendRun(G.P[bs[0].id],82.3,tP+ofT(D,arm)-.15,r),4,3)}bat=2}
  // 단타: 2루 주자 홈 승부·1루 주자 3루 승부(자동 경기: 외야수 공 줍기 3.3초 + 거리÷40, 직접 플레이: 실제 공 줍는 시각) + 준비 0.5초 + 송구
  else if(type==='1B'){const D=hd??45+r()*30,tP=(hint&&hint.tp!=null?hint.tp:3.3+D/40)+.5-.15;if(bs[2])d[2]=4;   // −0.15: 주자 출발 반응
    if(bs[1])d[1]=res2d(sendRun(G.P[bs[1].id],54.86,tP+ofT(D,arm),r),4,3);
    if(bs[0])d[0]=d[1]===3?2:res2d(sendRun(G.P[bs[0].id],54.86,tP+ofT(Math.max(20,D-15),arm),r),3,2);bat=1}
  else if(type==='E'){if(bs[2])d[2]=4;if(bs[1])d[1]=3;if(bs[0])d[0]=2;bat=1}
  else if(type==='GO'){bat=-1;
    // 병살 코스: 땅볼 방향(누가 잡나)과 타구 세기에 따라 병살 가능성이 다르다
    //  유격수·2루수 정면(6-4-3, 4-6-3)·투수(1-6-3)가 가장 쉽고, 3루수(5-4-3)는 조금 어렵고, 1루수(3-6-3)는 어렵다
    //  약한 땅볼은 시간이 걸려 병살이 거의 안 되고, 강한 땅볼은 더 쉽다
    const bq=G.P[g.lu[bt][g.bi[bt]%9]],DD=defense(g,1-bt);
    const DIRS={'3B':[18,.85,'5-4-3','3루수'],SS:[30,1,'6-4-3','유격수'],'2B':[30,1,'4-6-3','2루수'],'1B':[15,.55,'3-6-3','1루수'],P:[7,1,'1-6-3','투수']};
    let fk=hint&&DIRS[hint.f]?hint.f:null;if(!fk){let x=r()*100;for(const k in DIRS){x-=DIRS[k][0];if(x<=0){fk=k;break}}fk=fk||'SS'}
    const ev=hint&&hint.ev?hint.ev:120+(bq?(A(bq,'pow')-10)*3:0)+(r()-.5)*50,sp=ev<105?'약한':ev>145?'강한':'';
    const dpP=cl((.54-(bq?(A(bq,'spd')-10)*.025:0)+((DD.fld+DD.ifArm)/2-10)*.015)*DIRS[fk][1]*(sp==='약한'?.25:sp==='강한'?1.25:1),.03,.8);
    var gdir={f:fk,code:DIRS[fk][2],nm:DIRS[fk][3],sp};
    // 2루 주자는 타구가 자기 뒤(1·2루수 쪽)로 갈 때만 3루로 뛴다. 앞(유격수·3루수·투수)이면 대부분 멈춘다
    const go2=()=>r()<runP(bs[1].id,{'1B':.85,'2B':.8,SS:.25,'3B':.08,P:.1}[fk]);
    if(hint&&hint.lead!=null){const L=hint.lead;let m=0;while(m<3&&bs[m])m++;   // 직접 플레이: 화면에서 정한 송구(선행 주자 L루 포스, 1=타자만)
      dp=L>1&&g.outs<2&&r()<dpP*(L>2?.8:1);bat=L>1&&!dp?1:-1;
      for(let j=0;j<3;j++){if(!bs[j])continue;if(j===L-2)d[j]=-1;else if(j<m)d[j]=j+2}
      if(bs[1]&&m===0&&d[2]!==3&&go2())d[1]=3}   // 포스가 아닌 3루 주자는 땅볼에 홈으로 안 뜀(안타·희생플라이 때만)
    else if(bs[0]&&g.outs<2&&r()<dpP){dp=true;if(bs[1]&&bs[2]){d[2]=-1;d[1]=3;d[0]=2}else{d[0]=-1;if(g.outs===0&&bs[1])d[1]=3}}   // 만루 병살은 홈 → 1루
    else if(g.outs<2){if(bs[0]){d[0]=2;if(bs[1]){d[1]=3;if(bs[2]){d[2]=-1;bat=1}}}   // 만루: 홈 포스 아웃 우선, 타자는 1루
      else if(bs[1]&&d[2]!==3&&go2())d[1]=3}}
  // 희생플라이: 포구 뒤 태그업(반응 0.15초) vs 외야수 홈 송구(준비 0.7초). 자동 경기는 포구 거리를 55~100m에서 뽑음
  else if(type==='FO'){bat=-1;if(bs[2]&&g.outs<2){const fd=hd??55+r()*45;d[2]=res2d(sendRun(G.P[bs[2].id],27.43,.55+ofT(fd,arm),r),4,3)}}
  else bat=-1;
  return {type,d,bat,dp,dir:typeof gdir!=='undefined'?gdir:null};
}
// 끝내기: 9회 이후 말 공격이 앞서는 순간 경기 끝 — 홈런이 아니면 그 뒤 주자의 득점은 인정 안 함
const woDone=(g,bt)=>bt===1&&g.inn>=9&&g.sc[1]>g.sc[0];
function applyPlan(g,bt,P,me,bid,rbi,earned=true){
  const bs=g.bases,nb=[null,null,null];
  [2,1,0].forEach(i=>{const x=P.d[i];if(!bs[i]||x==null)return;if(x===4){if(!woDone(g,bt))score(g,bt,bs[i],rbi?bid:null,earned)}else if(x>0)nb[x-1]=bs[i]});
  if(P.bat===4)score(g,bt,me,bid,true);else if(P.bat>0)nb[P.bat-1]=me;
  g.bases=nb;
}
// o: {type, zone, zl, pitch, pc, dir}
function resolvePA(g,o){
  const {bt,b,p,cur}=ctxPA(g),sc0=g.sc[bt],bid=b.id,B=bx(g,bid),Pp=bx(g,p.id),bs=g.bases,me={id:bid,pid:p.id},OA=defense(g,1-bt).ofArm;
  const runP=(id,base)=>{const r=G.P[id];return base+(A(r,'spd')-10)*.02+(A(r,'br')-10)*.012-(OA-10)*.018+(has(r,'황금 부츠')?.15:0)};
  const zt=o.zl!=null&&b.z?(o.zl>=1?' (핫존!)':o.zl<=-1?' (콜드존)':''):'';
  const zs=o.zone!=null?ZN[o.zone]+' ':'';
  cur.pc+=o.pc??4;Pp.pc+=o.pc??4;
  let ev='',cls='';const ab0=B.ab,h0=B.h;
  const PP=o.plan&&o.plan.type===o.type?o.plan:planAdv(g,o.type,null,o.inf?{d:30,tp:1.2}:null);   // 내야 안타: 공이 내야(약 30m, 1.2초에 잡음)에 있으니 2루 주자 홈·1루 주자 3루 승부는 거의 없음
  const f=o.fld||(o.type==='LO'?pick(['SS','2B','3B','CF']):o.type==='FO'?pick(['LF','CF','RF']):null),FN={LF:'좌익수',CF:'중견수',RF:'우익수',SS:'유격수','2B':'2루수','3B':'3루수','1B':'1루수',P:'투수'};
  if(g.live)g.lastPA={type:o.type,f:o.type==='GO'&&PP.dir?PP.dir.f:f,inf:o.inf,crs:o.crs||null,bs0:bs.map(x=>x&&{...x}),outs0:g.outs,sc0:[...g.sc],inn0:g.inn,bid,half:bt,PP};
  const xOut=['1B','2B','FO'].includes(o.type)?PP.d.filter((x,i)=>x===-1&&bs[i]).length:0;const xBs=bs.slice();   // 홈·3루 승부에서 잡힌 주자
  const walk=()=>{if(bs[0]){if(bs[1]){if(bs[2])score(g,bt,bs[2],bid,true);bs[2]=bs[1]}bs[1]=bs[0]}bs[0]=me};
  switch(o.type){
   case 'HBP':walk();ev=`${b.nm}, 몸에 맞는 공으로 출루`;break;
   case 'BB':walk();B.bb++;Pp.bbp++;ev=`${b.nm}, 볼넷을 골라 나갑니다`;break;
   case 'K':B.ab++;B.k++;Pp.kp++;Pp.outs++;g.outs++;ev=`${b.nm}, ${zs}${o.pitch||''}에 ${o.look?'루킹':o.look===false?'헛스윙':R()<.5?'헛스윙':'루킹'} 삼진${o.zl<=-1?' (콜드존)':''}`;cls='k';break;
   case 'HR':{B.ab++;B.h++;B.hr++;Pp.ha++;Pp.hra++;g.hits[bt]++;const n=1+bs.filter(Boolean).length;[2,1,0].forEach(i=>bs[i]&&score(g,bt,bs[i],bid,true));g.bases=[null,null,null];score(g,bt,me,bid,true);
     ev=`${b.nm}, ${zs}${o.pitch||'공'}${jo(o.pitch||'공','을','를')} 받아쳐 ${o.crs?DIR3[['LL','LC','C','RC','RL'].indexOf(o.crs)]:pick(DIR3)} 담장을 넘깁니다! ${n===4?'만루 홈런':n>1?n+'점 홈런':'솔로 홈런'}!${zt}`;cls='k';break}
   case '3B':B.ab++;B.h++;B.d3++;Pp.ha++;g.hits[bt]++;[2,1,0].forEach(i=>bs[i]&&!woDone(g,bt)&&score(g,bt,bs[i],bid,true));g.bases=[null,null,me];ev=`${b.nm}, ${o.crs?COURSE[o.crs].tx:pick(DIR2)} 3루타!${zt}`;cls='k';break;
   case '2B':{B.ab++;B.h++;B.d2++;Pp.ha++;g.hits[bt]++;applyPlan(g,bt,PP,me,bid,true);ev=`${b.nm}, ${o.crs?COURSE[o.crs].tx:pick(DIR2)} 2루타${zt}`;break}
   case '1B':{B.ab++;B.h++;Pp.ha++;g.hits[bt]++;applyPlan(g,bt,PP,me,bid,true);ev=`${b.nm}, ${zs}${o.pitch||'공'}${jo(o.pitch||'공','을','를')} ${o.inf?'내야 안타로 만듭니다':(/B|S|P/.test(o.fld||'')?FN[o.fld]+' 앞':dir1(o))+' 안타'}${zt}`;break}
   case 'E':B.ab++;me.ue=1;g.err=g.err||[0,0];g.err[1-bt]++;applyPlan(g,bt,PP,me,null,false,false);ev=`${b.nm}의 땅볼, 내야 실책으로 출루!`;break;
   case 'GO':B.ab++;
     {const dr=PP.dir||{nm:pick(['유격수','2루수','3루수','1루수','투수']),code:'',sp:''};
     if(PP.dp){g.outs+=2;Pp.outs+=2;B.gdp=(B.gdp||0)+1;if(g.live)g.flash={type:'dp',fieldTeam:g.t[1-bt],b:b.nm,code:dr.code,nm:dr.nm};if(g.outs<3)applyPlan(g,bt,PP,me,null,false);ev=`${b.nm}, ${dr.nm} 앞 ${dr.sp?dr.sp+' ':''}땅볼 — ${dr.code} 병살타`}
     else{g.outs++;Pp.outs++;if(g.outs<3)applyPlan(g,bt,PP,me,bid,true);ev=PP.bat===1?`${b.nm}, ${dr.nm} 땅볼 — 선행 주자 포스 아웃`:`${b.nm}, ${dr.nm} ${dr.sp?dr.sp+' ':''}땅볼 아웃`}}
     break;
   case 'FO':case 'PO':g.outs++;Pp.outs++;
     if(o.type==='FO'&&g.outs<3&&PP.d[2]===4){applyPlan(g,bt,PP,me,bid,true);ev=`${b.nm}, 희생플라이`}
     else{B.ab++;if(o.type==='FO'&&PP.d[2]===-1)bs[2]=null;ev=o.type==='PO'?`${b.nm}, 내야 뜬공 아웃`:`${b.nm}, ${FN[f]} 뜬공 아웃`}break;
   default:B.ab++;g.outs++;Pp.outs++;ev=`${b.nm}, 잘 맞은 타구가 ${FN[f]} 정면으로… 직선타 아웃`;
  }
  if(xOut&&!woDone(g,bt))for(const i of [2,1,0]){if(PP.d[i]!==-1||!xBs[i]||g.outs>=3)continue;g.outs++;Pp.outs++;ev+=` — ${G.P[xBs[i].id].nm}, ${o.type==='1B'&&i===0?'3루':'홈'}에서 태그 아웃!`}   // 앞선 주자부터, 끝내기·3아웃 뒤에는 세지 않음
  {const k=bid+':'+p.id,v=(g.vs=g.vs||{})[k]||(g.vs[k]={pa:0,ab:0,h:0});v.pa++;v.w=(v.w||0)+(o.type==='BB'||o.type==='HBP');v.ab+=B.ab-ab0;v.h+=B.h-h0}   // 오늘 이 투수 상대 전적
  g.bi[bt]++;
  const add=g.sc[bt]-sc0;   // 이 타석에서 난 점수만(패스트볼·홈스틸 점수는 빼고)
  say(g,ev+ptTx(g,add),cls||(add>0?'k':''));
  g.lastSc=[...g.sc];g.lastType=o.type;(g.hot=g.hot||{})[bid]=B.h>h0;   // 연쇄 폭발: 이번 타석 안타 여부
  if(g.half===1&&g.inn>=9&&g.sc[1]>g.sc[0]){end(g,true);return}
  if(g.outs>=3)halfEnd(g);
}
const POST_INN=30;
function halfEnd(g){
  g.sugg=null;   // 앞 수비 때 나온 투수 교체 제안을 상대 투수에게 쓰지 않게
  g.outs=0;g.bases=[null,null,null];
  if(g.half===0){
    if(g.inn>=9&&g.sc[1]>g.sc[0]){g.line[1].push('X');end(g);return}
    g.half=1;g.line[1].push(0);say(g,`— ${g.inn}회말 ${TEAMS[g.t[1]].ab} 공격 —`,'h');if(g.live)g.halfFlag=1;
  }else{
    if(g.inn>=9&&g.sc[0]!==g.sc[1]){end(g);return}
    if(g.inn>=(G.phase==='post'?POST_INN:12)){end(g);return}   // 정규시즌 12회 무승부, 포스트시즌은 승부가 날 때까지(안전장치 POST_INN회)
    g.inn++;g.half=0;g.line[0].push(0);say(g,`— ${g.inn}회초 ${TEAMS[g.t[0]].ab} 공격 —`,'h');if(g.live)g.halfFlag=1;
  }
}
function end(g,walkoff){
  g.over=true;
  if(walkoff)say(g,`🎉 끝내기! ${TEAMS[g.t[1]].nm} 승리!`,'k');
  const win=g.sc[0]>g.sc[1]?0:g.sc[1]>g.sc[0]?1:-1;
  if(win>=0){
    // 선발은 5이닝(아웃 15개) 이상 던져야 승리투수. 모자라면 이긴 팀 구원투수 중 가장 많이 던진 투수
    if(g.wP&&g.bx[g.wP]&&g.bx[g.wP].gs&&g.bx[g.wP].outs<15){const rl=g.used[win].slice(1);if(rl.length){g.wP=rl.reduce((a,c)=>bx(g,c).outs>bx(g,a).outs?c:a);bx(g,g.wP).hld=0}}
    if(g.wP)bx(g,g.wP).w=1;if(g.lP)bx(g,g.lP).l=1;
    const fin=g.cur[win];
    if(fin.id!==g.wP&&!fin.start&&fin.lead>=1&&fin.lead<=3)bx(g,fin.id).sv=1;
  }
  g.used.forEach(u=>{const b=g.bx[u[0]];if(b&&b.gs&&b.outs>=18&&b.er<=3)b.qs=1});   // QS: 선발 6이닝 이상 3자책 이하
  g.win=win;
}
function runSim(g){let n=0;while(!g.over&&n<400){autoPA(g);n++}}
// 경기 뒤 처리: 기록 → 체력·부상 → 선발 순서. 포스트시즌(post)은 정규시즌 기록·승패에 넣지 않는다
function commit(g,post){
  for(const id in g.bx){const p=G.P[id];if(!p)continue;const b=g.bx[id],s=p.s;if(!post)for(const k in b)s[k]=(s[k]||0)+b[k];if(isP(p))p.last=G.day}
  const trn=G.staff?G.staff.trn.st:2;
  for(const id of new Set([...g.lu[0],...g.lu[1],...(g.out||[])])){const p=G.P[id],s=p.s;if(!post)s.gp=(s.gp||0)+1;
    p.cond=cl((p.cond??90)-(FAT.bD-A(p,'sta')*FAT.bS)*(has(p,'철인')?.6:1),0,100);
    let ch=.0045*(1.6-p.a.dur/100)*(has(p,'유리몸')?2.2:has(p,'철인')?.3:1)*((p.cond??90)<50?1.6:1)*(p.t===0?1.2-.1*trn:1);
    if(!injured(p)&&R()<ch)injure(p,false)}
  for(const i of[0,1])for(const id of g.used[i]){const p=G.P[id],b=g.bx[id];if(!p||!b)continue;
    const tmI=G.teams[g.t[i]],role=b.gs?'start':penGroups(tmI).L.includes(id)?'long':'pen',ovr2=Math.max(0,b.pc-lim(p,role)*cl(c0Of(p)/90,.5,1.05));
    const c0=p.cond??90;p.cond=cl(c0-b.pc*(b.gs?FAT.spK:id===tmI.cl?FAT.clK:FAT.rpK)*(has(p,'철인')?.6:1)-ovr2*.5,0,100);   // 마무리는 매번 전력투구라 더 지침 · 한계를 넘긴 공은 체력을 더 깎음
    if(b.er>=(b.gs?7:5))p.mor=cl((p.mor??60)-6,0,100);   // 난타당하고도 끝까지 던지면 자신감(사기) 하락
    // 지친 채로 던지면 부상 위험 증가: 체력 70 미만 1.4배, 50 미만 2배
    let ch=.0032*(b.pc/25)*(1.6-p.a.dur/100)*(has(p,'유리몸')?2.2:has(p,'철인')?.3:1)*(p.t===0?1.2-.1*trn:1)*(c0<50?2:c0<70?1.4:1)*(1+ovr2/25);   // 한계를 25구 넘길 때마다 부상 위험 +100%
    if(!injured(p)&&R()<ch)injure(p,true)}
  [0,1].forEach(i=>{const tm=G.teams[g.t[i]],k=tm.rotn.indexOf(g.used[i][0]);tm.rot=k<0?tm.rot+1:k+1;if(post)return;   // 다음 선발은 오늘 실제로 던진 투수의 다음 차례(앞 투수가 다쳐 건너뛰었어도 이틀 연속 나오지 않게)
    tm.rs+=g.sc[i];tm.ra+=g.sc[1-i];
    const r=g.win===-1?'T':g.win===i?'W':'L';if(r==='W')tm.w++;else if(r==='L')tm.l++;else tm.d++;tm.form.push(r);if(tm.form.length>10)tm.form.shift()});
}

// ================= 라인업 자동 =================
// 수비 위치별 선수 고르기: ① 그 포지션 선수(posPen 0) 먼저 ② 그중 OVR 높은 순. 맞는 선수가 없으면 OVR−포지션 감점이 높은 선수.
// fresh면 체력을 먼저 본다: 부상·체력 45 미만은 맨 뒤, 체력 65 미만은 그다음. 부상자는 fresh가 아니어도 맨 뒤
const LU_ORD=['C','SS','2B','CF','3B','1B','LF','RF'],TIRED=65,EXHAUST=45;
function pickLu(tm,fresh){const bat=tm.ids.map(i=>G.P[i]).filter(p=>p&&!isP(p)),used=new Set(),m={};
  const tier=p=>injured(p)?2:!fresh?0:(p.cond??90)<EXHAUST?2:(p.cond??90)<TIRED?1:0;
  const worse=(x,y)=>tier(x)-tier(y)||ovr(y)-ovr(x);   // <0 이면 x가 더 나음
  // ① 자기 포지션 선수부터(그 포지션 중 OVR 높은 순)
  for(const pos of LU_ORD){const c=bat.filter(p=>!used.has(p.id)&&p.pos===pos).sort(worse)[0];if(c){used.add(c.id);m[pos]=c.id}}
  // ② 내야수(IF)·외야수(OF)는 나중에: 그 그룹 빈자리를 채우거나, 그룹에서 가장 못한 주전보다 나으면 그 자리와 바꿈
  for(const u of bat.filter(p=>!used.has(p.id)&&(p.pos==='IF'||p.pos==='OF')).sort(worse)){
    const grp=(u.pos==='IF'?IFS:OFS).filter(pos=>LU_ORD.includes(pos)),empty=grp.find(pos=>m[pos]==null);
    if(empty){used.add(u.id);m[empty]=u.id;continue}
    const wp=grp.sort((a,b)=>worse(G.P[m[b]],G.P[m[a]]))[0];
    if(worse(u,G.P[m[wp]])<0){used.delete(m[wp]);used.add(u.id);m[wp]=u.id}}
  // ③ 남은 빈자리는 아무나(포지션 맞는 쪽 우선, OVR−포지션 감점 순)
  for(const pos of LU_ORD){if(m[pos]!=null)continue;const c=bat.filter(p=>!used.has(p.id)).sort((x,y)=>tier(x)-tier(y)||(posPen(x,pos)>0)-(posPen(y,pos)>0)||(ovr(y)-posPen(y,pos))-(ovr(x)-posPen(x,pos)))[0];
    if(!c)break;used.add(c.id);m[pos]=c.id}
  const dh=bat.filter(p=>!used.has(p.id)).sort((x,y)=>tier(x)-tier(y)||(A(y,'con')+A(y,'pow'))-(A(x,'con')+A(x,'pow')))[0];if(dh)m.DH=dh.id;
  return m}
// 자동 교체: 위 기준을 체력 우선으로 다시 적용한다. 타순 자리는 그대로 두고 그 자리의 선수만 바꾼다.
// 지친 불펜(체력 50 미만)도 쉬고 있는 투수로 바꾼다. 바뀐 내용을 문자열 배열로 돌려준다
function restRotate(){const tm=G.teams[0],ch=[],cond=p=>p.cond??90,m=pickLu(tm,true);
  const old=new Map(tm.lu.map(x=>[x.id,x.pos])),nw=new Set(Object.values(m));
  tm.lu.forEach(x=>{const p=G.P[x.id];if(!nw.has(x.id))ch.push(injured(p)||cond(p)<TIRED?`${p.nm}(${injured(p)?'부상':'체력 '+Math.round(cond(p))}) 휴식`:`${p.nm} 벤치로`)});
  for(const x of tm.lu){const nid=m[x.pos];if(nid==null||nid===x.id)continue;const q=G.P[nid];
    ch.push(old.has(nid)?`${q.nm} ${PSHORT[old.get(nid)]||old.get(nid)}→${PSHORT[x.pos]||x.pos}`:`${q.nm} 출전`);x.id=nid}
  const used=new Set([...tm.rotn,tm.cl,...tm.pen]);
  tm.pen=tm.pen.map(id=>{const p=G.P[id];if(!(injured(p)||cond(p)<50))return id;
    const q=tm.ids.map(i=>G.P[i]).filter(c=>isP(c)&&!used.has(c.id)&&!injured(c)&&cond(c)>=80).sort((a,b)=>ovr(b)-ovr(a))[0];
    if(!q)return id;used.add(q.id);ch.push(`${p.nm}→${q.nm}`);return q.id});
  return ch}
function autoTeam(tm){
  const ps=tm.ids.map(i=>G.P[i]),pit=ps.filter(isP);
  const m=pickLu(tm,false),lu=[...LU_ORD,'DH'].filter(pos=>m[pos]!=null).map(pos=>({id:m[pos],pos}));
  const off=p=>A(p,'con')+A(p,'pow')+A(p,'eye')*.6;
  const s=[...lu].sort((a,b)=>off(G.P[b.id])-off(G.P[a.id]));
  const lead=[...s].sort((a,b)=>(A(G.P[b.id],'spd')+A(G.P[b.id],'eye'))-(A(G.P[a.id],'spd')+A(G.P[a.id],'eye')))[0];
  const rest=s.filter(x=>x!==lead);
  tm.lu=[lead,rest[1],rest[0],...rest.slice(2)].filter(Boolean);
  let sps=pit.filter(p=>p.pos==='SP').sort((a,b)=>ovr(b)-ovr(a));
  const rps=pit.filter(p=>p.pos!=='SP').sort((a,b)=>ovr(b)-ovr(a));
  if(sps.length<5)sps=[...sps,...pit.filter(p=>p.pos!=='SP'&&p.pos!=='CL').sort((a,b)=>A(b,'stm')-A(a,'stm')).slice(0,5-sps.length)];
  tm.rotn=sps.slice(0,5).map(p=>p.id);
  const extra=sps.slice(5);
  const inRot=new Set(tm.rotn);   // 마무리는 로테이션에 안 든 투수에서(선발이 모자라 구원으로 채웠을 때 겹치던 문제), 없을 때만 로테이션에서
  const clp=rps.find(p=>p.pos==='CL'&&!inRot.has(p.id))||rps.find(p=>!inRot.has(p.id))||pit.find(p=>!inRot.has(p.id))||sps[sps.length-1]||pit[0];tm.cl=clp?clp.id:null;let rp2=rps.filter(p=>p.id!==tm.cl&&!inRot.has(p.id));const tail=extra.filter(p=>p.id!==tm.cl&&!inRot.has(p.id));
  // 롱릴리프 2명: 남는 선발을 우선, 모자라면 필승조(상위 3명)를 뺀 불펜 중 스태미나 높은 투수로 채움
  if(tail.length<LONG_N){const pick2=rp2.slice(3).sort((a,b)=>A(b,'stm')-A(a,'stm')).slice(0,LONG_N-tail.length);rp2=rp2.filter(p=>!pick2.includes(p));tail.unshift(...pick2)}
  tm.pen=[...rp2.slice(0,3),...rp2.slice(3,3+CHASE_MAX),...tail.slice(0,LONG_N)].map(p=>p.id);   // 그룹별 최대 인원(PEN_MAX), 남는 불펜은 엔트리 제외
  tm.pg=null;{const sp=penSplit(tm);tm.pg=[sp[0],sp[1]]}
}

// 경기 중 야수 교체: 대타(지금 타석) · 대주자(루 위 주자). 바뀐 선수는 그 자리 수비 위치를 이어받고, 빠진 선수는 다시 못 나온다
function benchFor(g,side){const tm=G.teams[g.t[side]],on=new Set(g.lu[side]),out=new Set(g.out||[]);
  return tm.ids.map(i=>G.P[i]).filter(p=>p&&!isP(p)&&!on.has(p.id)&&!out.has(p.id)&&!injured(p)).sort((a,b)=>ovr(b)-ovr(a))}
function subBatter(g,side,slot,nid){const old=g.lu[side][slot];g.lu[side][slot]=nid;(g.ph=g.ph||[]).push(nid);(g.out=g.out||[]).push(old);bx(g,nid);
  say(g,`🔄 대타: ${G.P[nid].nm} (← ${G.P[old].nm})`,'h')}
// 조커 플레이어 자동 대타: 7회 이후 2점 차 이내, 팀마다 한 경기 한 번. 직접 플레이 중인 우리 팀은 감독이 직접 고름
function jokerSub(g,side){if(g.inn<7||Math.abs(g.sc[0]-g.sc[1])>2)return;g.jk=g.jk||[0,0];if(g.jk[side])return;
  if(g.t[side]===0&&typeof PL!=='undefined'&&PL&&PL.g===g)return;
  const j=benchFor(g,side).find(p=>has(p,'조커 플레이어'));if(!j)return;const slot=g.bi[side]%9,cur=G.P[g.lu[side][slot]];
  if(!cur||has(cur,'조커 플레이어')||ovr(cur)>ovr(j)+6)return;g.jk[side]=1;subBatter(g,side,slot,j.id)}
function subRunner(g,side,base,nid){const r=g.bases[base];if(!r)return;const old=r.id,slot=g.lu[side].indexOf(old);if(slot>=0)g.lu[side][slot]=nid;r.id=nid;(g.out=g.out||[]).push(old);(g.pr=g.pr||[]).push(nid);bx(g,nid);
  say(g,`🏃 대주자: ${G.P[nid].nm} (← ${G.P[old].nm}, ${base+1}루)`,'h')}
