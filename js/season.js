// ================= 새 게임 =================
// AI 국내 스타: 시작 OVR 88~92, 잠재력 최대 97 (첫 시즌에 98 이상이 나오지 않게)
const STAR_LO=88,STAR_HI=92,STAR_POT=97+POT_UP;
// 외국인은 포수·불펜으로 만들지 않는다(v0.99.23). fgnSlots = 시작 로스터에서 외국인이 들어갈 자리 n개(선발은 두 배 확률: 불펜 몫까지 맡아 투수·타자 비율이 예전처럼 반반)
const fgnOk=pos=>!['C','RP','CL'].includes(pos);
function fgnSlots(n){const ok=[...BAT_POS,...PIT_POS].flatMap((p,i)=>!fgnOk(p)?[]:p==='SP'?[i,i]:[i]),fs=new Set();while(fs.size<n)fs.add(pick(ok));return fs}
// AI 구단 로스터: 외국인 FLIM명(A 1·B 나머지) + 국내 선수(스타 후보 22~30세, v0.97.62), 팀당 평균 0.8명꼴로 현재 85+ 스타 (자연 발생 포함 약 0.9명)
function aiRoster(tm,t){const P=G.P,fs=fgnSlots(FLIM);const fA=[...fs].sort((a,b)=>a-b)[0];
  [...BAT_POS,...PIT_POS].forEach((pos,i)=>{const p=fs.has(i)?aiFgnInit(t,pos,i===fA?'A':'B'):genPlayer(t,pos,{foreign:false});P[p.id]=p;tm.ids.push(p.id)});
  const n=(R()<.75?1:0)+(R()<.05?1:0);const cand=tm.ids.map(id=>P[id]).filter(p=>!p.foreign&&p.age>=22&&p.age<=30&&p.pos!=='RP'&&p.pos!=='CL').sort(()=>R()-.5).slice(0,n);
  cand.forEach(p=>{for(let k=0;k<60&&(ovr(p)<STAR_LO||ovr(p)>STAR_HI);k++){const q=genPlayer(t,p.pos,{age:p.age,q:15.4+R()*1.2,arch:p.arch});p.a=q.a;if(q.pt){p.pt=q.pt;p.arm=q.arm}}p.pot=Math.min(STAR_POT,Math.max(p.pot,ovr(p)+ri(0,4)));p.sal=askSal(p)})}
// 리그 확장(v0.97.55): 8팀 세이브는 새 시즌 시작(makeSchedule 앞)에서 TEAMS 수까지 신생 구단을 만든다
function expandLeague(){const n0=G.teams.length;if(n0>=TEAMS.length)return;const nm=[];
  for(let t=n0;t<TEAMS.length;t++){const tm={t,w:0,l:0,d:0,form:[],rot:0,lu:[],rotn:[],pen:[],cl:null,ids:[],rs:0,ra:0};G.teams.push(tm);aiRoster(tm,t);
    tm.ids.forEach(id=>{const p=G.P[id];if(p.cy===0&&!p.custom)p.cy=ri(0,cl(p.age-19,0,4));p.num=freeNum(tm);p.cond=90;p.tf='bal';plog(p,`${G.year} 신생 구단 ${TEAMS[t].nm} 창단 멤버`)});autoTeam(tm);nm.push(TEAMS[t].nm)}
  news(`픽셀리그 ${TEAMS.length}구단 시대! ${nm.join('·')} 창단`,'🎉');
  mail('픽셀리그 사무국',`${G.year} 시즌부터 ${TEAMS.length}구단 체제`,`이번 시즌부터 신생 구단 ${nm.join(', ')}가 리그에 합류합니다.\n\n팀당 ${(TEAMS.length-1)*SCYC}경기를 치르고, 포스트시즌은 그대로 5위까지 진출합니다.`,'🎉')}
function newGame(nm,hair,pros,club){
  if(typeof liveClear==='function')liveClear();   // 이 칸에서 하다 만 옛 커리어의 경기는 버린다
  applyClub(club);NID=1;const P={};G={club:Object.assign({},CLUB0,club||{}),newPros:pros,tutNew:1,v:3,year:2027,mgr:{nm,hair},day:0,P,teams:[],mail:[],round:0,over:false,phase:'season',potUp:1,statFix:1,armFix:1,armFix2:1,ptCap:1,penFix:1,chaseFix:1,dhFix:1,longFix:1,undFix:1,undFix2:1,undFix3:1,undFix4:1,undFix5:1,fans:30,money:420000,
    fac:{stad:1,train:1,scout:1,youth:1},focus:-1,goals:{},rnum:[],hist:[],legends:[],prospects:[],dp:{hr:0,k:0,w:0},att:0};
  G.teams=TEAMS.map((T,t)=>({t,w:0,l:0,d:0,form:[],rot:0,lu:[],rotn:[],pen:[],cl:null,ids:[],rs:0,ra:0}));
  G.teams.forEach((tm,t)=>{
    if(t>0)aiRoster(tm,t);
    else{const fs=fgnSlots(2);
    // 개구리즈: 망한 구단을 인수한 신생 구단 컨셉 — 기존 선수는 현재 71 이하, 잠재 81 이하로 제한
    [...BAT_POS,...PIT_POS].forEach((pos,i)=>{let p=fs.has(i)?userFgnInit(pos):genPlayer(t,pos,{foreign:false});
      if(!fs.has(i))for(let k=0;k<30&&(ovr(p)>74||p.pot>84+POT_UP);k++){NID--;p=genPlayer(t,pos,{foreign:false})}
      p.pot=Math.max(ovr(p),Math.min(p.pot,84+POT_UP));P[p.id]=p;tm.ids.push(p.id)});
    }
    if(t===0){
      const fit=(p,lo,hi,mk)=>{for(let k=0;k<999&&(ovr(p)<lo||ovr(p)>hi);k++){const q=mk();Object.assign(p,{a:q.a,pt:q.pt,arm:q.arm,arch:q.arch})}if(p.pot<ovr(p))p.pot=ovr(p);return p};
      // 유망주 2명: 감독이 직접 만든 이름·포지션·외형, 현재 41~55, 잠재 78~90 (평균 84 정규분포)
      const PR=(G.newPros&&G.newPros.length===2)?G.newPros:[{pos:'SS'},{pos:'SP'}];
      const [gem1,gem2]=PR.map((c,i)=>{const pos=c.pos||(i?'SP':'SS'),age=i?20:19,pot=cl(Math.round(87+rn()*2.6),81,93);
        const p=fit(genPlayer(0,pos,{age,q:11.8,pot}),44,58,()=>genPlayer(0,pos,{age,q:11.8}));p.pot=Math.max(pot+POT_UP,ovr(p));p.sal=askSal(p);   // fit이 능력치를 바꿨으니 연봉도 다시
        if(c.nm)p.nm=c.nm;if(c.ap)p.ap={...c.ap};if(c.bats)p.bats=c.bats;if(c.thr)p.thr=['C','SS','2B','3B'].includes(pos)?'R':c.thr;if(isP(p))p.bats=p.thr;
        p.tr=i?['노력파',isP(p)?'탈삼진 머신':'클러치 히터']:['천재형',isP(p)?'위기관리':'분위기 메이커'];if(i)p.a.wrk=85;p.custom=1;P[p.id]=p;return p});
      delete G.newPros;
      // 프랜차이즈 베테랑: 현재 82~85 (한 번에 맞을 확률이 약 6%라 fit 반복을 넉넉히 둔다)
      const vet=genPlayer(0,'1B',{age:35,q:13.6,yrs:1});vet.tr=['리더','클러치 히터'];vet.z=[1,2,0,1,2,1,-1,0,-2];vet.cy=9;
      fit(vet,82,85,()=>genPlayer(0,'1B',{age:35,q:13.6}));vet.pot=ovr(vet);vet.a.ldr=90;
      for(const k in vet.car)vet.car[k]=Math.round(vet.car[k]*vet.cy/vet.prevSeasons);vet.prevSeasons=vet.cy;   // 우리 팀에서만 9시즌: 통산도 9시즌 치
      [gem1,gem2,vet].forEach(p=>{P[p.id]=p;tm.ids.push(p.id)});
      plog(vet,`${CK()} 원클럽맨, 10번째 시즌 시작`);
    }
    tm.ids.forEach(id=>{const p=P[id];if(p.cy===0&&!p.custom)p.cy=ri(0,cl(p.age-19,0,4));p.num=freeNum(tm);plog(p,'2027 시즌 개막 로스터 합류')});
  });
  G.staff={};for(const r of ['bat','pit','fld','trn'])G.staff[r]=genCoach(r,1);genStaffPool();
  Object.values(G.P).forEach(p=>{p.cond=90;p.tf='bal'});
  G.teams.forEach(autoTeam);
  makeSchedule();makeProspects();
  mail('구단주실',`${CN()} 인수를 축하드립니다`,`${nm} 구단주 겸 감독님, 환영합니다.\n\n${CN()}${jo(CN(),'은','는')} 3년 연속 최하위를 기록한 팀입니다. 관중석은 비어 있고, 선수들은 지는 데 익숙해져 있어요.\n\n이제 이 팀의 모든 결정은 감독님 몫입니다. 라인업, 선발 로테이션, 시즌이 끝나면 재계약·FA·드래프트까지요.\n\n개막전은 3월 27일입니다. 화면 위의 '계속' 버튼으로 날짜를 넘길 수 있어요. 구단 탭에서 '구단 목표'도 확인해 보세요.`,'🏠');
  mail('수석코치 박정훈','선수단 첫 보고서',squadReport(),'📋');
  save();
}
function freeNum(tm){const used=new Set(tm.ids.map(i=>G.P[i]&&G.P[i].num).filter(Boolean));if(tm.t===0)G.rnum.forEach(r=>used.add(r.num));let n,k=0;do n=ri(1,99);while(used.has(n)&&++k<2000);return n}
function squadReport(){
  const ps=G.teams[0].ids.map(i=>G.P[i]);
  const best=[...ps].sort((a,b)=>ovr(b)-ovr(a))[0],yng=[...ps].filter(p=>p.age<=21).sort((a,b)=>b.pot-a.pot)[0];
  const bats=ps.filter(p=>!isP(p)),pits=ps.filter(isP);
  const bv=bats.reduce((s,p)=>s+ovr(p),0)/bats.length,pv=pits.reduce((s,p)=>s+ovr(p),0)/pits.length;
  return `감독님, 선수단을 훑어봤습니다.\n\n· 팀의 기둥은 ${best.nm}(${PNAME[best.pos]}, ${best.age}세)입니다.${best.age>=32?' 다만 나이가 많아 언제 기량이 꺾일지 몰라요.':''}\n· 가장 기대되는 유망주는 ${yng.nm}(${PNAME[yng.pos]}, ${yng.age}세)입니다. 지금은 거칠지만 잠재력은 리그 최상급이에요.\n· 타선 평균 ${Math.round(bv)}점, 마운드 평균 ${Math.round(pv)}점으로 ${bv>pv?'마운드가':'타선이'} 더 약합니다.\n\n다른 구단 선수들의 능력치는 아직 대략적으로만 보여요. 이적 → 스카우트에서 사람을 보내면 정보가 빨리 쌓입니다.`;
}
function mail(from,sub,body,ic,acts){G.mid=Math.max((G.mid||0)+1,Date.now());G.mail.unshift({id:G.mid,from,sub,body,ic:ic||'✉️',day:G.day,y:G.year,rd:false,acts:acts||null,done:false});if(G.mail.length>80){const i=G.mail.map(m=>!(m.acts&&!m.done)).lastIndexOf(true);if(i>=0)G.mail.splice(i,1)}}
function toast(t){V.toast.push(t)}

// ================= 신인 드래프트 후보 =================
// 드래프트 후보 잠재력: 유소년 레벨별 중앙값을 가진 잘린 정규분포
// 드래프트 잠재력: 왜도(알파)가 있는 정규분포(skew-normal). 중앙값 Lv1 별3(64) → Lv5 별3.8(72)
// 레벨이 오를수록 알파↑. Lv1만 별4 이상(72+)이 뽑히면 절반 확률로 별3 미만(62 미만)으로 다시 뽑는다 → 왼쪽(낮은 별) 꼬리는 짧아지고 오른쪽(높은 별) 꼬리는 길어져 아주 드물게 90 중반도 나온다
const PRO_MID=[0,67,70,73,76,79],PRO_ALPHA=[0,0,1,2,3,4],PRO_W=9,PRO_MAX=97,PRO_N=10;
const SN_MED={'-1.5':-.62,'0':0,'1':.546,'2':.655,'3':.671,'4':.674};
function proPot(yl){let v=proPot0(yl);if(yl===1&&v>=75&&R()<.5){for(let k=0;k<60;k++){const w=proPot0(1);if(w<65)return w}}return v}
function proPot0(yl){const a=PRO_ALPHA[yl],d=a/Math.sqrt(1+a*a),u=Math.abs(rn()),z=d*u+Math.sqrt(1-d*d)*rn();
  return cl(Math.round(PRO_MID[yl]-PRO_W*SN_MED[String(a)]+PRO_W*z),30,PRO_MAX)}
// 대학 출신(35%): 22~23세, 현재 능력이 높고(주로 50~62) 잠재력과의 차이가 작음 / 고졸: 18~19세, 현재 능력 낮음(주로 35~50)
// 맹타 메일 별명: 어느 구단이든 어울리는 공통 별명. 끝 글자 받침에 따라 '라는/이라는'을 붙인다
const HOT_NICK=['안타 제조기','타격 기계','불방망이 사나이','안타 자판기','해결사','방망이 장인','타격 머신','안타 요정','교타 장인','멀티히트 메이커','타점 머신','라인드라이브 장인'];
const hotNick=p=>{const used=new Set(G.teams[0].ids.map(i=>G.P[i]&&G.P[i].nick).filter(Boolean)),free=HOT_NICK.filter(w=>!used.has(w)),l=free.length?free:HOT_NICK,w=l[Math.floor(R()*l.length)],c=w.charCodeAt(w.length-1)-0xAC00;if(p)p.nick=w;return `'${w}'${c>=0&&c<11172&&c%28?'이라는':'라는'}`};
const COL_P=.35,HS=['물빛고','서해고','철강고','백야고','산맥고','화산공고','한빛고'],COL=['은하대','남풍대','중앙대','동해대','청운대'];
function makeRookie(t,yl){const pos=R()<.5?pick(BAT_POS.filter(x=>x!=='DH')):pick(['SP','SP','RP','RP']),col=R()<COL_P,age=col?ri(22,23):ri(18,19);
  const pot=cl(proPot(yl)+(pos==='SP'?2:pos==='RP'?-2:0),30,PRO_MAX),cur=col?cl(Math.round(52+(pot-67)*.4+rn()*4),42,pot-5):cl(Math.round(38+(pot-67)*.2+(age-18)*1.5+rn()*4),25,pot-15),
  yb=age<=19?2.4:age<=22?1.6:.7;
  let q=cur/5+yb,p=genPlayer(t,pos,{age,q});for(let k=0;k<200&&(Math.abs(ovr(p)-cur)>3||ovr(p)>pot-(col?3:5));k++){NID--;q+=(Math.min(cur,pot-(col?4:6))-ovr(p))/6;p=genPlayer(t,pos,{age,q})}
  p.pot=Math.max(pot+POT_UP,ovr(p)+1);p.cy=0;p.yrs=3;p.sal=3000;p.school=pick(col?COL:HS);p.col=col?1:0;return p}
function makeProspects(){
  for(const id of G.prospects||[])if(G.P[id]&&G.P[id].t===-1)delete G.P[id];
  G.prospects=[];const yl=G.fac.youth;
  for(let i=0;i<PRO_N;i++){const p=makeRookie(-1,yl);p.kn=30;G.P[p.id]=p;G.prospects.push(p.id)}
}

// ================= 경기 후 처리 =================
function playRound(r,ourG){
  // 코치·스카우터 연봉은 경기를 치를 때마다 나눠서 나간다 (레벨을 올린 기간만큼만 지급)
  staffInit();fin('staff',-Math.round(staffSal()/G.sched.length));{const w=G.coWk=G.coWk||{};for(const r in G.staff)w[r]=Math.min(w[r]??5,G.staff[r].st)}
  const rd=G.sched[r];
  rd.ms.forEach(m=>{let g;if(ourG&&(m.h===0||m.a===0))g=ourG;else{g=newGameSim(m.h,m.a,false);runSim(g)}
    commit(g);m.res={a:g.sc[0],h:g.sc[1],inn:g.inn}});
  rd.done=true;G.round=r+1;
  const our=ourM(r),me=our.h===0?1:0,us=me?our.res.h:our.res.a,them=me?our.res.a:our.res.h,tm=G.teams[0],win=us>them,loss=us<them;
  // 관중·수입
  if(our.h===0){const cap=[0,12000,16000,20000,25000,30000][G.fac.stad];const wp=tm.w+tm.l?tm.w/(tm.w+tm.l):.3;
    // 관중 = min(수용, (2500 + 팬×140 + 승률×3000 + 난수×1500) × (1 + 0.15×(구장Lv−1)) × (1.36 − 0.3×티켓값))
    const tp=TICKET[1][0],att=Math.round(Math.min(cap,(2500+G.fans*FAN.att+wp*3000+R()*1500)*(1+STAD_DEM*(G.fac.stad-1))*(1.36-.3*tp)));G.lastAtt=att;G.att=Math.max(G.att||0,att);fin('gate',Math.round(att*tp*SK()));
    fanAdd((tp<=.8?FAN.t08:tp>=2.2?FAN.t22:tp>=1.6?FAN.t16:0)*SK())}
  {let ls=0;for(let i=tm.form.length-1;i>=0&&tm.form[i]==='L';i--)ls++;
   // 팬 변화 = 결과(승 +1.6 / 패 −0.6 / 무 +0.2) − 연패 벌점(4연패부터) min(2, 0.4×(연패−3)) − 대패(5점 차 이상) 0.7 + 슈퍼스타×0.3
   fanAdd(SK()*((win?FAN.win:loss?FAN.loss:FAN.tie)-(loss&&ls>=4?Math.min(FAN.strkMax,FAN.strk*(ls-3)):0)+(loss&&them-us>=5?FAN.blow:0)+G.teams[0].ids.filter(i=>G.P[i]&&has(G.P[i],'슈퍼스타')).length*.3))}fin('bonus',Math.round((win?3000:1000)*SK()));
  // 사기
  if(ourG)G.st9=[...ourG.lu[me],...(ourG.out||[])].filter(i=>tm.ids.includes(i)&&!(ourG.ph||[]).includes(i)&&!(ourG.pr||[]).includes(i));   // 오늘 선발로 나간 야수(다친 주전의 대체 선수 포함, 대타·대주자 제외)
  const inLu=new Set([...tm.lu.map(x=>x.id),...(G.st9||[]),...(ourG?ourG.used[me]:[])]);
  const lu=tm.lu.map(x=>G.P[x.id]),minLu=Math.min(...lu.map(ovr)),hasMaker=tm.ids.some(i=>has(G.P[i],'분위기 메이커'));
  tm.ids.forEach(id=>{const p=G.P[id];let d=win?1.2:loss?(hasMaker?-.4:-.8):0;
    if(inLu.has(id))d+=.5;else if(!isP(p)&&!injured(p)&&ovr(p)>=minLu&&p.age>=23)d-=.7;
    p.mor=cl((p.mor??60)+d,0,100)});
  // 약속 체크
  tm.ids.forEach(id=>{const p=G.P[id];if(p.prom&&(G.st9||[]).includes(id)){plog(p,'약속대로 주전 기회를 얻었다');p.prom=0}   // 기한 안에 한 번이라도 선발로 나가면 지킨 것
    if(p.prom&&injured(p))p.prom=Math.max(p.prom,G.day+7);   // 다친 동안은 약속을 미루고, 낫고 나서 일주일 더 기다린다
    if(p.prom&&G.day>=p.prom){p.mor=cl(p.mor-25,0,100);plog(p,'감독이 출전 약속을 지키지 않았다');mail(p.nm,...pick([['약속하셨잖아요',`감독님, 2주 안에 기회를 주신다고 하셨는데 여전히 벤치네요.\n\n솔직히 실망했습니다.`],['제 자리는 없는 건가요',`2주를 기다렸습니다. 그런데 라인업에 제 이름은 없더군요.\n\n이제 뭘 믿어야 할지 모르겠습니다.`],['약속은 어디 갔나요',`감독님 말씀만 믿고 준비했는데, 결국 오늘도 벤치였습니다.\n\n다른 팀에서 뛰는 게 나을지도 모르겠어요.`]]),'😠');p.prom=0}});
  milestones();
  const streak=(()=>{let n=0,c=tm.form[tm.form.length-1];for(let i=tm.form.length-1;i>=0&&tm.form[i]===c;i--)n++;return {n,c}})();
  if(streak.n===3&&streak.c==='W'&&!(G.w3r!=null&&G.w3y===G.year&&G.round-G.w3r<12)){const w31=G.w3y!==G.year;G.w3r=G.round;G.w3y=G.year;const [s,b]=w3Story(w31);minfo('미디어',s,b,'📰')}
  if(streak.n===5&&streak.c==='L'&&!(G.l5r!=null&&G.l5y===G.year&&G.round-G.l5r<12)){G.l5r=G.round;G.l5y=G.year;const [f,s,b,ic]=l5Story();mail(f,s,b,ic)}
  roundNews(r);checkGoals();
  if(G.round>=G.sched.length)startPost();
  save();
}
const MS_S=[['hr',[1,30,40,50],'홈런'],['h',[150,200],'안타'],['w',[10,15],'승'],['sv',[20,30],'세이브'],['kp',[150,200],'탈삼진']];   // 90경기 시즌 기준
const MS_C=[['hr',[100,200,300],'홈런'],['h',[500,1000,1500,2000],'안타'],['w',[50,100,150],'승'],['sv',[100,200],'세이브'],['kp',[500,1000,1500],'탈삼진']];   // 통산(이전 시즌 car + 이번 시즌 s)
// 우리 팀에 온 날: 다른 팀에서 이미 세운 기록(s0)은 구단 기록에서 빼고, 이미 넘긴 이정표는 조용히 표시해 둔다. 겨울에 오면 개막할 때 1년차가 되게 cy를 -1로
function joinUs(p){if(p.st!==0){p.cy=G.phase==='off'?-1:0;p.s0={...p.s};p.jn=1}   // 이번 시즌을 우리 팀에서 마치고 같은 겨울에 돌아온 선수는 그대로
  for(const [k,a] of MS_S)a.forEach(n=>{if((p.s[k]||0)>=n)p.ms[G.year+k+n]=1});
  for(const [k,a] of MS_C)a.forEach(n=>{if((p.car[k]||0)+(p.s[k]||0)>=n)p.ms['c'+k+n]=1})}
// 우리 팀을 떠나는 날: 구단 기록을 G.recs에 남기고, 우리 팀 통산 중 p.hist에 없는 몫을 cx로 옮겨 둔다(같은 해 돌아와도 이어지게). 시즌이 끝난 뒤면(st=0) 올해 기록은 hist로 들어간다
function leaveUs(p){delete p.ps;G.recs=clubRec(p);p.cyx=clubYrs(p)-(p.hist||[]).filter(h=>h.t===0).length-(p.st?0:1);const c=clubCar(p),out=s=>{for(const k in s)c[k]=(c[k]||0)-s[k]};delete c.lg;delete c.ns;
  (p.hist||[]).filter(x=>x.t===0).forEach(x=>out(ourS(x.s,x.s0)));if(p.st===0)out(ourS(p.s,p.s0));else p.s0={...p.s};p.cx=c;p.jn=1}
const ourS=(s,s0)=>s0?Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v-(s0[k]||0)])):s;
function milestones(){
  const tm=G.teams[0];
  tm.ids.forEach(id=>{const p=G.P[id],s=p.s;
    for(const [k,arr,lab] of MS_C){const b4=(p.car&&p.car[k])||0,tot=b4+(s[k]||0);for(const n of arr){const key='c'+k+n;if(tot<n||p.ms[key])continue;p.ms[key]=1;if(b4>=n)continue;   // 이미 넘긴 기록(예전 시즌)은 조용히 표시만
      plog(p,`통산 ${n}${lab} 달성`);p.mor=cl(p.mor+5,0,100);G.fans=cl(G.fans+1,0,100);
      minfo('홍보팀',`${p.nm}, 통산 ${n}${lab} 달성!`,pick([`${p.nm}${jo(p.nm,'이','가')} 프로 통산 ${n}${lab}${jo(lab,'을','를')} 달성했습니다. 기념 행사를 준비할게요.`,`통산 ${n}${lab}! ${p.nm}${jo(p.nm,'이','가')} 리그 역사에 이름을 새겼습니다. 기념 유니폼을 구단 역사관에 걸어 둘게요.`,`${p.nm}의 통산 ${n}번째 ${lab}${jo(lab,'이','가')} 나왔습니다. 관중석에서 축하 현수막이 올라왔어요.`]),'🏆')}}
    for(const [k,arr,lab] of MS_S){const v=s[k]||0;for(const n of arr){const key=G.year+k+n;if(v>=n&&!p.ms[key]){p.ms[key]=1;
      if(n===1){if(!(p.car.hr>0)){const F=p.foreign?'픽셀리그':'프로';plog(p,`${F} 첫 홈런!`);minfo('홍보팀',...pick([[`${p.nm}, ${F}${p.foreign?'':' 데뷔'} 첫 홈런!`,`${p.nm}(${p.age}세)${jo(p.nm,'이','가')} ${F} 첫 홈런을 쏘아 올렸습니다. 기념구는 구단 역사관에 보관할게요.`],[`${p.nm}의 첫 홈런 공, 찾았습니다`,`${p.nm}(${p.age}세)의 ${F} 첫 홈런! 공을 잡은 팬이 기꺼이 돌려주셨어요. 사인 배트로 답례했습니다.`],[`손맛 본 ${p.nm}, ${p.foreign?F:'생애'} 첫 아치`,`${p.nm}(${p.age}세)${jo(p.nm,'이','가')} 드디어 첫 홈런을 쳤습니다. 더그아웃에서는 물세례 축하가 이어졌어요.`]]),'🎉');p.mor=cl(p.mor+6,0,100);fanAdd(.5)}}
      else{plog(p,`시즌 ${n}${lab} 달성`);minfo('홍보팀',`${p.nm}, 시즌 ${n}${lab} 달성`,pick([`${p.nm}${jo(p.nm,'이','가')} ${G.year} 시즌 ${n}${lab}${jo(lab,'을','를')} 기록했습니다.`,`${p.nm}${jo(p.nm,'이','가')} 시즌 ${n}${lab} 고지를 밟았습니다. 관중석에서 기립 박수가 터졌어요.`,`${n}${lab}! ${p.nm}의 ${G.year} 시즌이 뜨겁습니다. 기념 영상을 구단 채널에 올릴게요.`])+(n===arr[arr.length-1]?' 구단 역사에 남을 시즌이에요!':''),'🏅');p.mor=cl(p.mor+4,0,100);G.fans=cl(G.fans+.6,0,100)}}}}
  });
}

// ================= 주간 처리 =================
// 성장 속도 = 잠재 대비 진행률 f=OVR÷잠재: f<0.75 → ×0.85, 0.75~1 → 0.85에서 0.20까지 직선으로 감소, 잠재 이상 → ×0.08
const GROW_K=.75,GROW_LO=.85,GROW_HI=.20;
// 스타 유지(v0.97.62): AI 구단 선수만 잠재력 80 초과분에 성장 보정 1+TAL_K×(잠재−80). 우리 팀은 그대로
const TAL_K=.03,talK=p=>p.t>0&&p.pot>80?1+TAL_K*(p.pot-80):1;
// 각성: 새 시즌 시작 때 국내 85+가 WAKE_N명 미만이면 AI 구단 23~29세·잠재 88+·OVR 74~84 선수를 +5~8(잠재 한도)
const WAKE_N=9;
function wakeStars(){const dom=()=>Object.values(G.P).filter(p=>p.t>=0&&!p.foreign&&ovr(p)>=85).length;
  const c=Object.values(G.P).filter(p=>p.t>0&&!p.foreign&&p.age>=23&&p.age<=29&&p.pot>=88&&ovr(p)>=74&&ovr(p)<85).sort((a,b)=>b.pot-a.pot);
  for(const p of c){if(dom()>=WAKE_N)break;const o0=ovr(p),tg=Math.min(p.pot,o0+ri(5,8));
    for(let k=0;k<40&&ovr(p)<tg;k++){for(const x in p.a){if(x in MA)continue;p.a[x]=Math.min(AMAX,p.a[x]+1)}if(p.pt)p.pt.forEach(y=>{if(y.nm!=='너클볼')y.v=Math.min(PTMAX,y.v+1)})}
    plog(p,`${G.year} 겨울 훈련으로 각성 (${o0} → ${ovr(p)})`);news(`[각성] ${TEAMS[p.t].nm} ${p.nm}, 겨울 동안 한 단계 성장 (${o0} → ${ovr(p)})`,'⚡')}}
const growMul=(o,pot)=>{const f=o/Math.max(1,pot);return f>=1?.08:f<GROW_K?GROW_LO:GROW_LO-(f-GROW_K)/(1-GROW_K)*(GROW_LO-GROW_HI)};
function weekly(){
  // 팬 피로: 50을 넘는 만큼의 4%씩 매주 감소 (팬 100 → 주당 −2). 30 밑이면 골수팬이 돌아와 모자란 만큼의 20%씩 회복
  if(G.phase==='season'){if(G.fans>50)fanAdd(-(G.fans-50)*FAN.decay*SK());else if(G.fans<FAN.floor)fanAdd((FAN.floor-G.fans)*FAN.back*SK())}
  const ch=[],tl=G.fac.train,wk=G.phase==='season'?SK():1;   // 시즌 중 주간 성장은 시즌 길이만큼 나눔
  for(const id in G.P){const p=G.P[id];if(p.t===-9)continue;const o0=ovr(p);
    let rate=p.age<=21?.16:p.age<=24?.11:p.age<=27?.06:p.age<=31?.015:p.age<=33?-.03:p.age<=35?-.08:-.14;
    if(rate>0){rate*=1+(A(p,'wrk')-10)*.05+(has(p,'노력파')?.5:0);if(has(p,'천재형')&&o0<p.pot-8)rate*=1.6;rate*=growMul(o0,p.pot)*talK(p);
      if(p.t===0)rate*=1+.12*(tl-1);if(p.mentor>0){rate*=1.5;p.mentor--}if(p.boost>0){rate*=GROW_X;p.boost--}}
    else{if(p.boost>0)p.boost--;if(has(p,'불로장생'))rate*=.25;else if(has(p,'철인'))rate*=.6}
    p.ch={};const tk=p.t===0&&p.tf&&p.tf!=='bal'?TF_KEYS[p.tf]:null;
    const coach=isP(p)?cMul('pit'):cMul('bat');
    for(const k in p.a){if(k in MA)continue;const before=p.a[k];
      let m=rate>0?(p.t===0?coach*(['rng','fld','arm','spd','stl','br'].includes(k)?cMul('fld'):1):1):1;if(tk&&rate>0)m*=tk.includes(k)?1.8:.7;if(k==='velo'&&p.arm==='U'&&rate>0)m*=UND_VG;
      const d=(rate*m*(.4+R()*1.2)+rn()*.05)*5*wk;p.a[k]=cl(+(before+d).toFixed(2),1,AMAX);
      if(Math.round(p.a[k])!==Math.round(before))p.ch[k]=p.a[k]>before?1:-1}
    if(p.pt){const pm=rate>0&&tk?(tk.includes('pt')?1.8:.7):1;p.pt.forEach(x=>{const d=rate*pm*(rate>0&&p.t===0?coach:1)*(.4+R()*1.2)*5*wk;x.v=x.nm==='너클볼'?100:cl(+(x.v+d).toFixed(2),1,PTMAX)})}
    const o1=ovr(p);if(p.t===0&&o1!==o0)ch.push([p,o1-o0]);if(p.t===0&&o1>(p.pk||0))p.pk=o1;
    // 스카우팅 지식
    /* 주간 자동 정보 수집 없음: 스카우트를 보내야 알 수 있다 */
  }
  if(G.coWk)G.coWk={};
  // 성장 리포트는 한 달치를 모아 달이 바뀐 첫 주에 보낸다
  G.grAcc=G.grAcc||{};for(const [p,d] of ch)G.grAcc[p.id]=(G.grAcc[p.id]||0)+d;
  const mo=dOf(G.day).getMonth();if(G.grMo==null)G.grMo=mo;
  if(mo!==G.grMo){const lm=G.grMo+1;G.grMo=mo;const ac=Object.entries(G.grAcc).map(([id,d])=>[G.P[id],d]).filter(([p,d])=>p&&p.t===0&&d);G.grAcc={};
   if(ac.length){ac.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
    mail('육성 코치 한지수','월간 성장 리포트',`${lm}월 훈련 결과입니다.\n\n${ac.slice(0,8).map(([p,d])=>`${d>0?'▲':'▼'} ${p.nm} (${PNAME[p.pos]}, ${p.age}세) 종합 ${d>0?'+':''}${d}`).join('\n')}\n\n젊은 선수는 꾸준히 크고, 서른을 넘긴 선수는 조금씩 기량이 떨어집니다.`,'📈')}}
  if(R()<SK())storyEvent();aiOffer();aiTrade();G.tradeShock=Math.max(0,(G.tradeShock||0)-2);calcChem();
  const tired=G.teams[0].lu.map(x=>G.P[x.id]).filter(p=>p&&(p.cond??90)<45);
  if(tired.length&&G.phase==='season')mail('트레이너실',pick(['지친 주전들이 있어요','휴식이 필요한 선수들','체력 경고']),`${pick(['체력이 많이 떨어진 선수','숨이 찬 선수들','오늘 몸이 무거워 보이는 선수'])}: ${tired.map(p=>`${p.nm}(${Math.round(p.cond)})`).join(', ')}\n\n체력이 낮으면 타격이 무뎌지고 부상 위험이 커져요. 며칠 벤치에서 쉬게 하면 회복돼요. 선수단 → 라인업에서 바꿀 수 있어요.`,'🔋');
}
function storyEvent(){
  const tm=G.teams[0];if(G.phase!=='season'||G.round<3)return;
  const ps=tm.ids.map(i=>G.P[i]),inLu=new Set([...tm.lu.map(x=>x.id),...(G.st9||[])]),minLu=Math.min(...tm.lu.map(x=>ovr(G.P[x.id])));
  const bench=ps.filter(p=>!isP(p)&&!injured(p)&&!inLu.has(p.id)&&!p.prom&&!G.mail.some(m=>!m.done&&(m.acts||[]).some(a=>a.k==='promise'&&a.pid===p.id))&&p.mor<52&&ovr(p)>=minLu-2&&p.age>=22).sort((a,b)=>ovr(b)-ovr(a))[0];
  if(bench&&R()<.7){mail(bench.nm,...pick([['출전 기회를 원합니다',`감독님, ${bench.nm}입니다.\n\n벤치에만 앉아 있으니 답답합니다. 저도 주전으로 뛸 실력이 있다고 생각해요. 기회를 주실 수 있나요?`],['한 번만 믿어 주세요',`감독님, ${bench.nm}입니다.\n\n훈련에서는 자신 있습니다. 실전에서 보여 드릴 기회를 한 번만 주세요.`],['면담을 요청합니다',`${bench.nm}입니다. 요즘 제 역할이 뭔지 잘 모르겠습니다.\n\n주전 경쟁을 할 수 있게 기회를 주실 수 있을까요?`]]),moodE(bench.mor),
    [{lb:'2주 안에 기회를 주겠다',k:'promise',pid:bench.id},{lb:'지금은 기다려라',k:'deny',pid:bench.id}]);return}
  const vet=ps.find(p=>has(p,'리더')&&p.age>=30),yng=ps.filter(p=>p.age<=22&&!p.mentor&&!p.mtd&&vet&&isP(p)===isP(vet)).sort((a,b)=>b.pot-a.pot)[0];
  if(vet&&yng&&R()<.35&&!G.mentorAsked){G.mentorAsked=1;const y=yng.nm,yr=y+jo(y,'을','를'),yi=y+jo(y,'이','가'),yu=y+jo(y,'은','는'),pt=isP(vet),wk=pt?'불펜에서 공 던지는 것':'타격 훈련';
    mail(vet.nm,...pick([   // 멘토링 제안 문구 여러 가지(v0.98.1)
      [`${yr} 맡아도 될까요?`,`감독님, ${y} 말인데요. 재능은 확실한데 아직 프로 생활에 서툴러요.\n\n제가 한 달 정도 옆에 끼고 가르쳐 보고 싶습니다.`],
      [`${y}, 제가 좀 봐줘도 될까요`,`${yi} 요즘 혼자 남아서 연습하는 걸 자주 봐요. 열심인데 방향을 못 잡는 것 같더라고요.\n\n제가 겪어 본 시행착오, 이 친구는 안 겪었으면 합니다. 한 달만 맡겨 주세요.`],
      [`어린 ${y} 얘기입니다`,`감독님, ${yu} 제 신인 때랑 많이 닮았어요. 공 하나에 일희일비하는 것까지요.\n\n${wk}부터 마음가짐까지 옆에서 잡아 주고 싶습니다. 허락해 주시겠어요?`],
      [`${y} 멘토 자청합니다`,`${y} 같은 재능은 몇 년에 한 번 나와요. 그냥 두기 아깝습니다.\n\n제 루틴을 한 달 동안 같이 하면서 프로에서 버티는 법을 알려 주고 싶어요.`],
      [`${y}${jo(y,'과','와')} 한 달만 붙어 있겠습니다`,`감독님, 요즘 ${yi} 경기 끝나고 표정이 어둡더라고요. 실력보다 마음이 먼저 지친 것 같아요.\n\n밥도 같이 먹고 ${wk}도 같이 하면서 챙겨 보겠습니다.`],
      [`후배 하나 키워 보고 싶습니다`,`제 야구 인생도 이제 후반전이잖아요. 남은 시간 동안 뭔가 남기고 싶습니다.\n\n${yr} 제대로 키워 보고 싶어요. 한 달이면 달라진 모습 보여 드릴게요.`]
    ]),'🤝',
    [{lb:'좋다, 맡겨보겠다',k:'mentorY',pid:yng.id,pid2:vet.id},{lb:'괜찮다, 혼자 크게 둬라',k:'mentorN',pid:yng.id,pid2:vet.id}]);return}
  const hot=ps.filter(p=>!isP(p)&&!injured(p)&&(p.s.ab||0)>=30).sort((a,b)=>(b.s.h/b.s.ab)-(a.s.h/a.s.ab))[0];
  if(hot&&hot.s.h/hot.s.ab>=.33&&R()<.4&&!hot.nick&&!Object.keys(hot.ms).some(k=>k.endsWith('hotmail'))){hot.ms[G.year+'hotmail']=1;minfo('미디어',`${CK()} ${hot.nm}, 타율 ${(hot.s.h/hot.s.ab).toFixed(3).replace(/^0/,'')}의 맹타`,`${hot.nm}의 방망이가 뜨겁다. 팬들은 벌써 ${hotNick(hot)} 별명을 붙였다.`,'📰');hot.mor=cl(hot.mor+5,0,100);plog(hot,'언론이 맹타를 주목하다')}
}
// 3연승 기사: 예상 순위(expRank)와 지금 순위로 이야기를 고른다
function w3Story(first=true){const exp=expRank(),cur=+rank(0)||G.teams.length,lastY=(G.hist||[]).slice(-3),bot=lastY.length?lastY.every(h=>h.rank>=(h.nt||8)-1):true,k=CK(),n=CN();
  const S=cur===1?[[`${k}, 3연승으로 선두 굳히기`,`선두 ${n}${jo(n,'이','가')} 3연승을 달리며 2위와의 격차를 벌렸다. 이대로라면 정규시즌 우승도 꿈이 아니다.`],[`1위 ${k}, 멈출 줄 모른다`,`3연승. 리그 1위 ${n}의 기세가 무섭다. 상대 팀들은 "빈틈이 안 보인다"고 혀를 내둘렀다.`]]
   :exp>=G.teams.length-2&&cur<=3?[[`예상 ${exp}위 ${k}, 3연승 돌풍`,`시즌 전 하위권으로 꼽혔던 ${n}${jo(n,'이','가')} 3연승으로 ${cur}위까지 올라섰다. 전문가들의 예상이 빗나가고 있다.`],[`${k}의 반란, 3연승으로 ${cur}위`,`아무도 기대하지 않았던 ${n}${jo(n,'이','가')} 3연승을 달렸다. 팬들은 "올해는 진짜 다르다"며 들떠 있다.`]]
   :bot&&exp>=G.teams.length-1&&(first||cur<=G.teams.length/2)?[...(cur<=G.teams.length/2?[[`${k}, 3연승! 이변의 시작?`,`최근 몇 년 하위권을 맴돌던 ${n}${jo(n,'이','가')} 3연승을 달렸다. 팬들 사이에서 이번엔 다르다는 이야기가 조금씩 나오고 있다.`]]:[]),...(first?[[`하위권 ${k}, 모처럼 3연승`,`오랜만에 웃은 ${n}. ${cur>=G.teams.length-1?`순위는 아직 ${cur}위지만 3연승으로 분위기를 바꿨다`:`3연승으로 ${cur}위까지 올라왔다`}. 이 흐름이 이어질지 관심이 쏠린다.`]]:[])]
   :exp<=3&&cur>=G.teams.length-3?[[`강팀 ${k}, 3연승으로 반등 신호`,`시즌 전 상위권 후보였지만 ${cur}위에 머물던 ${n}${jo(n,'이','가')} 3연승으로 살아나고 있다. 본래 전력이 나오기 시작했다는 평가다.`],[`${k}, 드디어 3연승`,`부진하던 ${n}${jo(n,'이','가')} 3연승을 달렸다. "이제부터가 진짜"라는 선수단 목소리가 나온다.`]]
   :exp<=3&&cur<=3?[[`${k}, 강팀다운 3연승`,`우승 후보 ${n}${jo(n,'이','가')} 3연승으로 ${cur}위를 달리고 있다. 투타 균형이 돋보인다는 평가다.`],[`${k} 3연승, 상위권 경쟁 불붙어`,`${n}${jo(n,'이','가')} 3연승을 달리며 ${cur}위. 선두 다툼이 점점 뜨거워지고 있다.`]]
   :cur>=G.teams.length-2?[[`${k}, 3연승으로 분위기 반전`,`순위는 아직 ${cur}위지만 ${n}의 더그아웃 분위기가 확 달라졌다. 3연승으로 중위권과의 거리도 조금씩 좁히고 있다.`],[`${k} 3연승, 반등 신호탄 될까`,`${cur}위에 머물던 ${n}${jo(n,'이','가')} 3연승을 달렸다. 팬들은 이 기세가 이어지길 바라고 있다.`]]
   :[[`${k}, 3연승으로 ${cur}위`,`${n}${jo(n,'이','가')} 3연승을 달렸다. 중위권 싸움에서 한 발 앞서 나가는 모양새다.`],[`상승세 ${k}, 3연승`,`${n}의 분위기가 좋다. 3연승으로 ${cur}위, 가을야구 경쟁에 다시 불이 붙었다.`]];
  return S[Math.floor(R()*S.length)]}
// 5연패 메일: 순위·부상·기대 순위에 따라 보내는 사람과 이야기를 고른다
function l5Story(){const tm=G.teams[0],cur=+rank(0)||G.teams.length,exp=expRank(),inj=tm.ids.map(i=>G.P[i]).filter(injured),tired=tm.lu.map(x=>G.P[x.id]).filter(p=>p&&!injured(p)&&(p.cond??90)<55),cap=tm.ids.map(i=>G.P[i]).filter(p=>!isP(p)).sort((a,b)=>b.age-a.age)[0],L='선수단 → 라인업에서 바꿀 수 있어요.';
  const L5=G.sched.filter(r=>r.done).map(r=>r.ms.find(m=>m.h===0||m.a===0)).filter(m=>m&&m.res).slice(-5),runs=k=>L5.reduce((a,m)=>a+((m.h===0)===k?m.res.h:m.res.a),0),rs=runs(true),ra=runs(false);   // 최근 5경기 득점·실점
  const S=[];
  if(inj.length>=3)S.push(['수석코치 박정훈','부상 공백이 큽니다',`5연패입니다. ${inj.slice(0,3).map(p=>p.nm).join('·')} 등 ${inj.length}명이 빠져 있어서 버티기가 쉽지 않네요. 복귀 전까지는 대체 선수로 버텨야 합니다. 이적 센터에서 임시 전력을 알아보는 것도 방법이에요.`,'🩹']);
  if(tired.length>=2)S.push(['컨디셔닝 코치','선수들이 지쳐 있어요',`5연패 동안 ${tired.slice(0,2).map(p=>p.nm).join('·')} 선수의 체력이 많이 떨어졌어요. 며칠 쉬게 하면 회복됩니다. ${L}`,'🔋']);
  if(cur<=3){S.push(['수석코치 박정훈','순위는 아직 괜찮습니다',`5연패지만 아직 ${cur}위입니다. 여기서 끊으면 문제없어요. 선발 순서만 한번 점검해 보시죠.`,'📋']);
    S.push(['미디어',`${CK()}, 5연패로 선두권 흔들`,`잘 나가던 ${CN()}${jo(CN(),'이','가')} 5연패에 빠졌다. ${cur}위는 지켰지만 뒤따라오는 팀들과의 격차가 좁혀졌다.`,'📰'])}
  else if(exp<=3){S.push(['미디어',`우승 후보 ${CK()}, 5연패 충격`,`시즌 전 상위권 후보로 꼽혔던 ${CN()}${jo(CN(),'이','가')} 5연패로 ${cur}위까지 내려앉았다. 감독의 선택에 관심이 쏠린다.`,'📰'])}
  else if(cur>=G.teams.length-1){S.push(['구단주실','팬들이 걱정하고 있습니다',`5연패에 ${cur}위… 홈구장 분위기가 많이 가라앉았어요. 그래도 감독님을 믿습니다. 작은 변화라도 한번 시도해 보시죠.`,'🏟️'])}
  if(cap)S.push([cap.nm,'선수들끼리 이야기해 봤습니다',`감독님, 5연패라 다들 마음이 무겁습니다. 선수들끼리 미팅을 했어요. 다음 경기부터 다시 집중하겠습니다.`,'🧢']);
  S.push(['수석코치 박정훈','분위기가 가라앉았습니다',`5연패입니다. 라인업이나 선발 순서를 한번 바꿔보시는 건 어떨까요? ${L}`,'📋']);
  if(rs<=17)S.push(['타격코치','방망이가 식었습니다',`최근 5경기 동안 타선이 좀처럼 터지지 않네요. 타순을 조금 바꿔서 흐름을 바꿔 보는 것도 방법입니다. ${L}`,'🏏']);
  if(ra>=28)S.push(['투수코치','마운드 점검이 필요합니다',`5연패 동안 실점이 많았어요. 지친 투수가 있으면 불펜 순서를 바꿔 보시죠. ${L}`,'⚾']);
  return S[Math.floor(R()*S.length)]}
function mailAct(m,a){
  const p=G.P[a.pid],q=a.pid2?G.P[a.pid2]:null;
  if(!p||(/^(promise|deny|mentor)/.test(a.k)&&(p.t!==0||(q&&q.t!==0)))){m.done='무효(선수 이동됨)';save();return}
  if((a.k==='promise'||a.k==='deny')&&(m.y!==G.year||G.phase!=='season')){m.done='무효(지난 요청)';save();return}
  if(a.k==='promise'){p.prom=G.day+14;p.mor=cl(p.mor+12,0,100);plog(p,'감독에게 출전 기회를 약속받다')}
  if(a.k==='deny'){p.mor=cl(p.mor-10,0,100);plog(p,'출전 요청이 거절되다')}
  if(a.k==='mentorY'){p.mentor=4;p.mtd=1;p.mor=cl(p.mor+6,0,100);if(q){q.mor=cl(q.mor+4,0,100);plog(q,`${p.nm}의 멘토가 되다`)}plog(p,`${q?q.nm:'선배'}에게 멘토링을 받기 시작하다`)}
  if(a.k==='mentorN'&&q){q.mor=cl(q.mor-4,0,100)}
  if(a.k==='retnum'){retireNum(p)}
  if(a.k==='rnY'){if(rnFree()<=0){toast(`🎽 영구결번 자리(최대 ${RN_MAX}명)가 다 찼어요. '하지 않는다'를 골라 주세요`);return}p.rnWant=1;plog(p,`은퇴 후 ${p.num}번 영구결번 확정`)}
  if(a.k==='rnN'){p.rnWant=0}
  if(a.k==='tradeAcc'){const ours=G.P[a.pid2],no=(why,msg)=>{m.done=`무효(${why})`;if(msg)toast(msg);save()};
    if(!ours||ours.t!==0||p.t<1||!m.from.startsWith(TEAMS[p.t].nm))return no('선수 이동됨','선수가 팀을 옮겨서 받을 수 없어요');
    if(m.y!==G.year||G.phase!=='season')return no('지난 제안','지난 제안이라 받을 수 없어요');
    if(retiring(ours))return no('은퇴 예정 선수',`👋 ${ours.nm}${jo(ours.nm,'은','는')} 은퇴 예정이라 트레이드할 수 없어요`);
    if(ours.foreign||p.foreign)return no('외국인 선수','외국인 선수는 트레이드할 수 없어요');
    if(relYrs(ours)<=0)return no('계약 만료',`${ours.nm}${jo(ours.nm,'은','는')} 계약이 끝났어요. 먼저 재계약해 주세요`);
    if(retOff(p))return no('은퇴 예정 선수',`👋 ${p.nm}${jo(p.nm,'은','는')} 은퇴 예정이라 트레이드할 수 없어요`);
    if(!tradeOpen())return no('트레이드 마감','트레이드 마감이 지났어요');
    {const h=[ours,p].find(injured);if(h)return no('부상 선수',`🩹 ${h.nm}${jo(h.nm,'이','가')} 다쳐서 제안이 취소됐어요`)}
    {const f=fewMsg([ours.id],[p.id]);if(f){toast('⚠ '+f);return}}
    if(!capOk(p.sal,[ours.id])){toast('⚠ '+capMsg(p.sal-nowSal(ours)));return}   // 캡을 늘리고 다시 수락할 수 있게 메일은 그대로 둔다
    tradeDo(p.id,[ours.id])}
  m.done=a.lb;save();
}

// ================= 목표 =================
const GOALS=[
 ['w1','첫 승리','시즌 첫 승을 거둔다',()=>G.teams[0].w>=1,[10000,3]],
 ['st3','3연승','3경기 연속으로 이긴다',()=>{const f=G.teams[0].form;return f.length>=3&&f.slice(-3).every(x=>x==='W')},[15000,3]],
 ['att','만원 관중의 꿈','홈 관중 1만 명을 모은다',()=>G.att>=10000,[20000,4]],
 ['p40','이제 만만치 않다','시즌 절반쯤 치르고 승률 4할을 넘긴다',()=>{const t=G.teams[0];return t.w+t.l>=SFR(20/42)&&t.w/(t.w+t.l)>=.4},[20000,4]],
 ['dphr','내 손으로 홈런','직접 플레이로 홈런을 친다',()=>G.dp.hr>=1,[10000,2]],
 ['dpk','삼진 10개','직접 플레이로 삼진 10개를 잡는다(누적)',()=>G.dp.k>=10,[10000,2]],
 ['fac3','투자의 시작','시설 하나를 Lv.3까지 올린다',()=>Object.values(G.fac).some(v=>v>=3),[0,5]],
 ['thr50','홈런 군단','한 시즌 팀 홈런 100개',()=>teamHr()>=100,[25000,5]],
 ['n7','탈꼴찌','시즌을 꼴찌가 아닌 순위로 마친다',()=>G.lastRank&&G.lastRank<(G.lastNt||8),[30000,6]],
 ['p50','5할 승률','시즌을 5할 이상으로 마친다',()=>G.lastPct>=.5,[40000,8]],
 ['ps','가을야구','시즌을 5위 이상으로 마친다',()=>G.lastRank&&G.lastRank<=5,[60000,10]],
 ['ch','정규시즌 우승','시즌 1위로 마친다',()=>G.lastRank===1,[100000,15]],
 ['rn','첫 영구결번','구단 레전드의 등번호를 영구결번한다',()=>G.rnum.length>=1,[0,8]],
 ['draft1','미래를 뽑다','드래프트 1라운드에서 선수를 지명한다',()=>G.drafted1,[5000,2]]
];
function checkGoals(){
  for(const [id,nm,,f,[m,fan]] of GOALS){if(!G.goals[id]&&f()){G.goals[id]={y:G.year,d:G.day};if(m)fin('goal',m);G.fans=cl(G.fans+fan,0,100);toast(`🏆 구단 목표 달성: ${nm}${m?` · 보상 ${won(m)}`:''}${fan?` · 팬 +${fan}`:''}`)}}
  checkAch();
}

// ================= 업적 =================
// 계정 공통: 저장 슬롯과 상관없이 업적마다 한 번만 달성. 보상 다이아는 달성한 순간의 저장 파일로 들어간다
const ACH_K=SAVE+'_ach';
const ourP=()=>G.teams[0].ids.map(i=>G.P[i]).filter(Boolean),teamHr=()=>ourP().reduce((s,p)=>s+(ourS(p.s,p.s0).hr||0),0);
const winRun=n=>{const f=G.teams[0].form;return f.length>=n&&f.slice(-n).every(x=>x==='W')};
const ACH=[
 ['w1','첫 승리','첫 승을 거둔다',()=>G.teams[0].w>=1,10],
 ['w20','40승','한 시즌 40승을 거둔다',()=>G.teams[0].w>=40,15],
 ['w30','60승 고지','한 시즌 60승을 거둔다',()=>G.teams[0].w>=60,30],
 ['st5','5연승','5경기 연속으로 이긴다',()=>winRun(5),15],
 ['st8','파죽지세','8경기 연속으로 이긴다',()=>winRun(8),30],
 ['dphr','손맛','직접 플레이로 홈런을 친다',()=>G.dp.hr>=1,10],
 ['dphr10','홈런 타자','직접 플레이로 홈런 10개(누적)',()=>G.dp.hr>=10,20],
 ['dpk','첫 삼진','직접 플레이로 삼진을 잡는다',()=>G.dp.k>=1,10],
 ['dpk50','닥터 K','직접 플레이로 삼진 50개(누적)',()=>G.dp.k>=50,25],
 ['hr15','거포 탄생','우리 타자가 한 시즌 홈런 30개',()=>ourP().some(p=>(ourS(p.s,p.s0).hr||0)>=30),20],
 ['w10p','에이스','우리 투수가 한 시즌 12승',()=>ourP().some(p=>(ourS(p.s,p.s0).w||0)>=12),20],
 ['sv15','수호신','우리 투수가 한 시즌 20세이브',()=>ourP().some(p=>(ourS(p.s,p.s0).sv||0)>=20),20],
 ['thr60','대포 군단','한 시즌 팀 홈런 120개',()=>teamHr()>=120,20],
 ['att1','만원 관중','홈 관중 1만 명',()=>G.att>=10000,10],
 ['att2','2만 관중','홈 관중 2만 명',()=>G.att>=20000,25],
 ['fan80','인기 구단','팬 지수 80 달성',()=>G.fans>=80,20],
 ['fac3','첫 투자','시설 하나를 Lv.3까지',()=>Object.values(G.fac).some(v=>v>=3),10],
 ['fac5','최고의 시설','시설 하나를 Lv.5까지',()=>Object.values(G.fac).some(v=>v>=5),25],
 ['facA','꿈의 구장','모든 시설을 Lv.5까지',()=>Object.keys(FACN).every(k=>G.fac[k]>=5),50],
 ['rich','부자 구단','구단 자금 100억 모으기',()=>G.money>=1000000,25],
 ['n7','탈꼴찌','시즌을 꼴찌가 아닌 순위로 마친다',()=>G.hist.some(h=>h.rank<(h.nt||8)),10],
 ['ps','가을야구','시즌을 5위 이상으로 마친다',()=>G.hist.some(h=>h.rank<=5),20],
 ['ch','정규시즌 우승','시즌 1위로 마친다',()=>G.hist.some(h=>h.rank===1),30],
 ['ks','한국시리즈 우승','한국시리즈에서 우승한다',()=>(G.ksWins||0)>=1,50],
 ['ks3','왕조','한국시리즈 3회 우승',()=>(G.ksWins||0)>=3,50],
 ['mvp','MVP 배출','우리 선수가 시즌 MVP를 받는다',()=>G.hist.some(h=>h.mvp&&h.mvp.t===0),30],
 ['y3','3년차 감독','3시즌을 마친다',()=>G.hist.length>=3,15],
 ['y10','장수 감독','10시즌을 마친다',()=>G.hist.length>=10,40],
 ['draft1','미래를 뽑다','드래프트 1라운드 지명',()=>G.drafted1,10],
 ['rn1','첫 영구결번','레전드의 등번호를 영구결번한다',()=>G.rnum.length>=1,15],
 ['rn3','명예의 벽','영구결번 3명',()=>G.rnum.length>=3,30]
];
function achGet(){try{return JSON.parse(localStorage.getItem(ACH_K)||'{}')||{}}catch(e){return {}}}
function checkAch(){if(!G||!G.teams)return;const a=achGet();let n=0;shopInit();
  for(const [id,nm,,f,gem] of ACH){if(a[id])continue;let ok=false;try{ok=!!f()}catch(e){}
    if(ok){a[id]=Date.now();G.gem+=gem;n++;toast(`🏅 업적 달성: ${nm} · 💎 ${gem}`)}}
  if(n)try{localStorage.setItem(ACH_K,JSON.stringify(a))}catch(e){}}

// ================= 시설 =================
function upgrade(k){const lv=G.fac[k];if(lv>=5)return;const c=FCOST[lv];if(G.money<c)return;fin('facility',-c);G.fac[k]++;
  mail('구단 운영팀',`${FACN[k][1]} Lv.${G.fac[k]} 공사 완료`,`${FACN[k][1]} 업그레이드가 끝났습니다. (${FACN[k][2]} 향상)`,FACN[k][0]);checkGoals();save()}

// ================= 진행 =================
function advDays(){
  if(typeof V==='object')V.xMsg='';   // 이적 센터 안내('7일 뒤' 등)는 그날 것만: 날이 넘어가면 지운다
  for(let k=0;k<10;k++){
    G.day++;const before=G.mail.length;dayTick();
    if(dOf(G.day).getDay()===1)weekly();
    if(G.day===3&&G.year===2027)mail('스카우트 팀장 오세영','눈여겨볼 선수들',scoutMail(),'🔭');
    if(G.day===6)minfo('미디어',`${G.year} 시즌 전망`,expRank()===1?`야구 전문가들이 뽑은 올해 1위는 ${CK()}.\n\n새 시즌, ${mgrT()}의 ${CK()}${jo(CK(),'은','는')} 예상대로 정상에 설 수 있을까?`:`야구 전문가들이 예상한 ${CK()}의 순위는 ${expRank()}위.\n\n새 시즌, ${mgrT()}의 ${CK()}${jo(CK(),'은','는')} 예상을 뒤집을 수 있을까?`,'📰');
    if(G.mail.length>before||roundOn(G.day)>=0)break;
  }
}
// 일정에서 고른 경기(라운드 ti)까지 우리 경기를 빠른 시뮬로 치르며 진행. 필독 메일이 오면 멈춤
const SKIP_N=5;   // 일정 건너뛰기는 한 번에 최대 5경기(다음 경기 포함, v0.97.35 — 예전엔 5일 기준)
function simTo(ti){let w=0,l=0,n=0,why='';if(G.sched[ti]&&ti-nextOur()>=SKIP_N)return {n:0,w:0,l:0,why:'far'};
  for(let k=0;k<2000;k++){
    if(G.phase!=='season'||G.over){why='season';break}
    if(G.round>ti)break;
    if(pendReq()){why='mail';break}
    const r=roundOn(G.day);
    if(r>=0&&!G.sched[r].done){const m=ourM(r),g=newGameSim(m.h,m.a,false);runSim(g);wkCount(g);playRound(r,g);
      const me=m.h===0?1:0,us=g.sc[me],th=g.sc[1-me];n++;if(us>th)w++;else if(us<th)l++}
    else advDays()}
  save();return {n,w,l,why}}
function cont(){
  if(V.tab==='mail')V.tab='home';   // 날이 넘어가면 새 메일이 보이게
  if(G.phase==='off'){offNext();return}
  if(G.phase==='post'){if(postOurs()){V.v='pre';render();scrollTo(0,0);return}const L=[];for(let k=0;k<9&&G.phase==='post'&&!postOurs()&&postMatch();k++){postNext();L.push(G.post.last);if(G.post.last.end)break}G.post.lst=L;V.postRes=1;save();V.v='hub';V.tab='home';render();return}
  if(G.over)return;
  const r=roundOn(G.day);
  if(r>=0&&!G.sched[r].done){V.v='pre';render();scrollTo(0,0);return}
  advDays();
  save();
  if(roundOn(G.day)>=0&&!G.sched[roundOn(G.day)].done){V.v='pre';render();scrollTo(0,0);return}
  V.v='hub';render();
}
function scoutMail(){
  const ps=G.prospects.map(i=>G.P[i]).sort((a,b)=>potView(b)-potView(a)).slice(0,3);
  const pr=p=>{const r=potRange(p);return r?(r[0]===r[1]?`${r[0]}`:`${r[0]}~${r[1]}`):'?'};
  return `올해 드래프트에 나올 아마추어 선수들을 살펴보고 왔습니다.\n\n${ps.map(p=>`· ${p.nm} (${p.school}, ${PNAME[p.pos]}, ${p.age}세) · 잠재 ${pr(p)}`).join('\n')}\n\n이적 → 드래프트에서 후보 전체를 볼 수 있어요.`;
}
// ---- 운영 자금 적자 페널티 (금액 단위: 만원, 10억 = 100000)
// 차감 승수 = min(최대, 기본 + ⌊적자 ÷ 10억⌋). 시즌 종료(연봉 지급 직후) 잔고로 정하고 다음 시즌 순위표에서 승수를 뺀다.
const DEBT_P0=3,DEBT_STEP=100000,DEBT_PMAX=10,DEBT_EVERY=7;
const debtPen=m=>m>=0?0:Math.min(DEBT_PMAX,DEBT_P0+Math.floor(-m/DEBT_STEP));
// 잔고가 마이너스인 동안 7일마다 경고 메일 (force=1이면 바로)
function debtWarn(force){if(!G||G.money>=0)return;const now=G.year*400+G.day;if(!force&&G.debtW!=null&&now-G.debtW<DEBT_EVERY)return;G.debtW=now;
  const n=debtPen(G.money);mail('구단주실',`⚠️ 운영 자금 적자 ${won(-G.money)}`,`현재 운영 자금이 ${won(G.money)}입니다.\n\n시즌이 끝나는 시점(연봉 지급 후)에 잔고가 마이너스면 리그 규정에 따라 다음 시즌 승수가 깎입니다.\n· 차감 승수 = 기본 ${DEBT_P0}승 + 적자 10억마다 1승 (최대 ${DEBT_PMAX}승)\n· 지금 잔고 그대로라면: ${n}승 차감\n\n연봉 정리(방출·트레이드), 시설 투자 보류 등으로 적자를 줄여 주세요. 잔고가 플러스가 될 때까지 이 메일은 ${DEBT_EVERY}일마다 옵니다.`,'💸')}
function table(){
  return G.teams.map(t=>({...t,pct:t.w+t.l?(t.w-(t.wpen||0))/(t.w+t.l):0})).sort((a,b)=>b.pct-a.pct||(b.rs-b.ra)-(a.rs-a.ra)||b.w-a.w);
}
const rank=t=>{const x=G.teams[t];return x.w+x.l+x.d?table().findIndex(y=>y.t===t)+1:'-'};
const rankT=t=>rank(t)==='-'?'':rank(t)+'위';   // 첫 경기 전에는 순위가 없음
const wlT=(w,l,d)=>`${w}승 ${l}패${d?` ${d}무`:''}`;   // 승패 글자(무승부는 있을 때만)
const rec=t=>{const x=G.teams[t];return wlT(x.w,x.l,x.d)};
const mgrT=(nm=G.mgr.nm)=>/감독$/.test(nm)?nm:nm+' 감독';   // 이름을 '김감독'으로 지어도 '김감독 감독'이 안 되게
// 시즌 전 예상 순위: 첫 시즌은 꼴찌, 그 뒤엔 지난 시즌 순위 ±1 (한 시즌 안에서는 늘 같은 값 — 전망·연승·연패 기사가 같이 쓴다)
const expRank=()=>{const h=G.hist[G.hist.length-1],n=G.teams.length;return h?cl(h.rank+Math.floor(hsh(G.year,7)*3)-1,1,n):n};
// 지난 시즌 꼴찌(첫 시즌은 인수 전 3년 연속 꼴찌)에서 벗어났나 (G.hist에 이번 시즌을 넣은 뒤에 부른다)
const upLast=pos=>{const h=G.hist[G.hist.length-2];return pos<G.teams.length&&(!h||h.rank===(h.nt||8))};

// ================= 시즌 종료 · 오프시즌 =================
// 신인왕 자격(v0.98.2): 프로 첫 시즌(지난 시즌 출전 기록 p.hist·게임 시작 전 경력 prevSeasons 없음) · 국내 선수 · 24세 이하 · 신인왕 받은 적 없음
const isRookie=p=>!p.foreign&&p.age<=24&&!p.prevSeasons&&!(p.hist&&p.hist.length)&&!(p.aw&&p.aw.roy);
function awardScore(p){const s=p.s;return isP(p)?(s.w||0)*4+(s.kp||0)*.3-(s.er||0)*.5+(s.sv||0)*2+(s.outs||0)*.12:(s.h||0)+(s.hr||0)*3+(s.rbi||0)+(s.bb||0)*.5+(s.r||0)*.5}
function seasonEnd(){
  G.over=true;const t=table(),pos=t.findIndex(x=>x.t===0)+1,me=G.teams[0];
  G.lastRank=pos;G.lastNt=G.teams.length;G.lastPct=me.w+me.l?me.w/(me.w+me.l):0;
  // 시즌 종료 팬 변화: 팬 × 0.9 − max(0, 순위−5) × 3 × 3 ÷ (팀 수−5)  (10팀: 6위 −1.8 … 10위 −9, 8팀: 6위 −3 … 8위 −9)
  {const f0=G.fans;G.fans=cl(G.fans*FAN.offKeep-Math.max(0,pos-5)*FAN.rankPen*3/(G.teams.length-5),5,100);G.fanEnd={f0,f1:G.fans}}
  const all=Object.values(G.P).filter(p=>p.t>=0),bat=all.filter(p=>!isP(p)),pit=all.filter(isP);
  const by=(arr,f)=>[...arr].sort((a,b)=>f(b)-f(a))[0];
  const qual=bat.filter(qualB);   // 규정 타석(순위표와 같은 기준)
  const aw={mvp:by(all,awardScore),roy:by(all.filter(isRookie),awardScore),hr:by(bat,p=>p.s.hr||0),avg:by(qual,p=>p.s.h/p.s.ab),w:by(pit,p=>p.s.w||0),sv:by(pit,p=>p.s.sv||0)};
  const L=k=>aw[k]?`${aw[k].nm} (${TEAMS[aw[k].t].ab})`:'-';
  Object.entries(aw).forEach(([k,p])=>{if(p){p.aw=p.aw||{};p.aw[k]=(p.aw[k]||0)+1;plog(p,`${G.year} ${{mvp:'MVP',roy:'신인왕',hr:'홈런왕',avg:'타격왕',w:'다승왕',sv:'세이브왕'}[k]}`);if(p.t===0){p.mor=cl(p.mor+10,0,100)}}});
  // 골든글러브: 포지션별 최고 선수 (타자는 규정 타석 근처 이상)
  const ggQ=bat.filter(p=>(p.s.ab||0)>=G.sched.length*2),gsc=p=>awardScore(p)+(A(p,'rng')+A(p,'fld'))*.8;
  const GGP=[['투수',pit,awardScore,1],['포수',ggQ.filter(p=>p.pos==='C'),gsc,1],['1루수',ggQ.filter(p=>p.pos==='1B'),gsc,1],['2루수',ggQ.filter(p=>p.pos==='2B'||p.pos==='IF'),gsc,1],['3루수',ggQ.filter(p=>p.pos==='3B'),gsc,1],['유격수',ggQ.filter(p=>p.pos==='SS'),gsc,1],['외야수',ggQ.filter(p=>['LF','CF','RF','OF'].includes(p.pos)),gsc,3],['지명타자',ggQ,awardScore,1]];
  const gg=[];GGP.forEach(([lb,arr,f,n])=>arr.filter(p=>!gg.some(x=>x.id===p.id)).sort((a,b)=>f(b)-f(a)).slice(0,n).forEach(p=>{gg.push({lb,id:p.id,nm:p.nm,t:p.t,ap:{...p.ap}});p.aw=p.aw||{};p.aw.gg=(p.aw.gg||0)+1;plog(p,`${G.year} 골든글러브 (${lb})`);if(p.t===0)p.mor=cl(p.mor+8,0,100)}));
  {const og=gg.filter(x=>x.t===0);news(`[골든글러브] ${G.year} 수상자 ${gg.length}명 발표${og.length?` — ${CK()} ${og.length}명`:''}`,'🧤',null,gg.map(x=>`${x.lb} · ${x.nm} (${TEAMS[x.t].ab})`).join('\n')+(og.length?`\n\n${CK()} 수상자: ${og.map(x=>x.nm).join(', ')}`:''))}
  const ours=me.ids.map(i=>G.P[i]),ob=ours.filter(p=>!isP(p)&&(p.s.ab||0)>=30),op=ours.filter(isP),best=(arr,f)=>arr.length?[...arr].sort((a,b)=>f(b)-f(a))[0]:null;
  const ld=[['타율',best(ob.some(qualB)?ob.filter(qualB):ob,p=>p.s.h/p.s.ab),p=>avg(p.s)],['홈런',best(ob,p=>p.s.hr||0),p=>(p.s.hr||0)+'개'],['타점',best(ob,p=>p.s.rbi||0),p=>(p.s.rbi||0)+'점'],['다승',best(op,p=>p.s.w||0),p=>(p.s.w||0)+'승'],['탈삼진',best(op,p=>p.s.kp||0),p=>(p.s.kp||0)+'개'],['세이브',best(op,p=>p.s.sv||0),p=>(p.s.sv||0)+'세이브']].filter(x=>x[1]).map(([l,p,f])=>({l,id:p.id,nm:p.nm,v:f(p)}));
  G.review={y:G.year,rank:pos,w:me.w,l:me.l,d:me.d,rs:me.rs,ra:me.ra,post:G.post?G.post.ours:null,ks:G.post?G.post.champ:null,ksRu:G.post?G.post.runner:null,
    aw:Object.fromEntries(Object.entries(aw).filter(([k,p])=>p).map(([k,p])=>[k,{nm:p.nm,t:p.t,id:p.id,ap:{...p.ap},pos:p.pos,st:awStat(p)}])),gg,ld,fans0:G.fans0??G.fans,fans:G.fans,prize:G.post?G.post.prize:0,pop:1};
  G.recs=clubRec();
  for(const m of G.mail)if(m.acts&&!m.done&&/^(promise|deny)$/.test(m.acts[0].k))m.done='무효(지난 요청)';
  for(const p of Object.values(G.P))if(p.t>=0)p.st=p.t;   // 이번 시즌을 마친 팀: 겨울에 옮겨도 선수 기록에는 이 팀으로 남는다
  G.hist.push({y:G.year,rank:pos,nt:G.teams.length,w:me.w,l:me.l,d:me.d,champ:t[0].t,ks:G.post?G.post.champ:null,mvp:aw.mvp?{nm:aw.mvp.nm,t:aw.mvp.t}:null});
  if(!G.hardOk&&!G.hard&&G.hist.filter(h=>h.rank===1).length>=3){G.hardOk=1;
    mail('픽셀리그 총재','[초대장] 하드 모드에 감독님을 모십니다',`${mgrT()}님께.\n\n3년 연속 최하위였던 ${CN()}${jo(CN(),'을','를')} 맡으신 지 ${G.hist.length}시즌. 감독님은 정규시즌 1위를 세 번이나 차지했습니다. 처음 그 빈 관중석을 기억하는 사람이라면 아무도 예상하지 못한 일이었죠.\n\n이제 리그가 감독님께 더 큰 무대를 제안합니다. 하드 모드에 들어오시면 다른 ${G.teams.length-1}개 구단이 감독님을 꺾기 위해 한 단계 강해집니다. 도전을 받아들이시는 날, 리그가 축하금 ${won(HARD_PRIZE)}을 드립니다.\n\n준비가 되셨을 때 구단 → 시설 탭에서 들어오시면 됩니다. 서두르실 필요는 없어요.`,'🔥');
    G.mail[0].hm=G.hist.filter(h=>h.rank===1).map(h=>({y:h.y,w:h.w,l:h.l,d:h.d}))}
  // 모기업 지원금 = 기본금 5억 + 순위 보너스 + (승률 − 0.5) × 20억 (5할 미만은 0)
  {const wp=me.w/Math.max(1,me.w+me.l),rb=SUP_RANK[pos-1]||0,wb=Math.max(0,Math.round((wp-.5)*SUP_WP)),sup=SUP_BASE+rb+wb;fin('support',sup);G.lastSup={base:SUP_BASE,rb,wb,sup};
    mail('구단주실',`${G.year} 시즌 모기업 지원금`,`한 해 동안 수고 많았습니다.\n\n기본 지원금: ${won(SUP_BASE)}\n순위 보너스 (${pos}위): ${won(rb)}\n승률 보너스 (${wp.toFixed(3).replace(/^0/,'')}): ${won(wb)}\n\n합계 ${won(sup)}${jo(won(sup),'을','를')} 운영 자금으로 입금했습니다.`,'🏢')}
  const pay=me.ids.reduce((s,i)=>s+nowSal(G.P[i]),0);fin('salary',-pay);me.ids.forEach(i=>delete G.P[i].ps);G.prevFin=G.lastFin;G.lastFin={...G.fin,y:G.year};
  {const n=debtPen(G.money);G.debtPen=n?{y:G.year+1,n,m:G.money}:null;
   if(n){G.debtW=G.year*400+G.day;mail('픽셀리그 사무국',`[필독] ${G.year+1} 시즌 ${n}승 차감 징계`,`시즌 종료 시점 운영 자금이 마이너스입니다 (잔고 ${won(G.money)}).\n\n리그 재정 규정에 따라 ${G.year+1} 시즌 순위표에서 ${n}승을 차감합니다.\n· 차감 승수 = 기본 ${DEBT_P0}승 + 적자 10억마다 1승 (최대 ${DEBT_PMAX}승)\n· ${DEBT_P0} + ⌊${(-G.money/10000).toFixed(1)}억 ÷ 10억⌋ = ${DEBT_P0+Math.floor(-G.money/DEBT_STEP)}승${n<DEBT_P0+Math.floor(-G.money/DEBT_STEP)?` → 최대치 ${n}승 적용`:''}\n\n승률은 (승 − ${n}) ÷ (승 + 패)로 계산되고, 순위표의 승 옆에 빨간 −${n} 표시가 붙습니다.`,'⚖️');G.mail[0].req=1}}
  news(`[시상식] ${G.year} MVP ${L('mvp')}`,'🏆',null,`정규시즌 우승: ${TEAMS[t[0].t].nm}\n\nMVP: ${L('mvp')}\n신인왕: ${L('roy')}\n홈런왕: ${L('hr')} · ${aw.hr?aw.hr.s.hr||0:0}개\n타격왕: ${L('avg')}${aw.avg?' · '+(aw.avg.s.h/aw.avg.s.ab).toFixed(3).replace(/^0/,''):''}\n다승왕: ${L('w')} · ${aw.w?aw.w.s.w||0:0}승\n세이브왕: ${L('sv')} · ${aw.sv?aw.sv.s.sv||0:0}세이브`);
  mail('구단주실',`${G.year} 시즌 종료 — 최종 ${pos}위`,`한 시즌 수고 많으셨습니다. 최종 순위는 ${pos}위(${rec(0)})입니다.${upLast(pos)?'\n\n드디어 꼴찌를 벗어났어요!':''}\n\n선수 연봉 ${won(pay)}을 지급했습니다. 남은 운영 자금은 ${won(G.money)}입니다.${G.fanEnd?`\n\n비시즌이 되면서 팬 열기가 ${Math.round(G.fanEnd.f0)} → ${Math.round(G.fanEnd.f1)}${ro(Math.round(G.fanEnd.f1))} 식었어요.${pos>=6&&!upLast(pos)?' 하위권 성적에 실망한 팬도 있어요.':''}`:''}\n\n이제 오프시즌입니다. 은퇴 → 재계약 → FA 시장 → 신인 드래프트 순서로 진행돼요. 위의 '다음 단계' 버튼을 누르세요.`,'📋');
  checkGoals();
  // 게임 오버: 첫 3시즌은 유예, 4번째 시즌부터 3년 연속 꼴찌면 운영권 회수
  {const hs=G.hist.slice(3);let st=0;for(let i=hs.length-1;i>=0&&hs[i].rank===(hs[i].nt||8);i--)st++;G.lastStreak=st;
   if(st>=3){G.fired={y:G.year,seasons:G.hist.length};mail(`${CH()}시 · 픽셀리그 사무국`,'구단 운영권 회수 통보',`${CK()}${jo(CK(),'이','가')} ${st}시즌 연속 최하위를 기록했습니다. 리그 규정에 따라 구단 운영권을 회수합니다.\n\n그동안 고생 많으셨습니다.`,'⛔')}
   else if(st===2){mail(`${CH()}시 · 픽셀리그 사무국`,'[필독] 최후 경고: 한 시즌 더 꼴찌면 운영권 회수',`${CK()}${jo(CK(),'이','가')} 2시즌 연속 최하위입니다. 다음 시즌에도 최하위로 끝나면 구단 운영권이 회수되고 게임이 끝납니다.\n\n전력 보강이 시급합니다.`,'🚨');G.mail[0].req=1}
   else if(st===1&&G.hist.length>3)mail(`${CH()}시 · 픽셀리그 사무국`,'경고: 최하위 시즌',`${hs.slice(0,-1).some(h=>h.rank===(h.nt||8))?'':'유예 기간(첫 3시즌)이 끝난 뒤 처음으로 '}최하위를 기록했습니다. 3시즌 연속 최하위면 구단 운영권이 회수됩니다.`,'⚠️')}
  G.phase='off';G.off={step:0};
  // 시즌 중에 보낸 스카우트: 오프시즌엔 날짜가 안 가니 외국인은 바로, 나머지는 다음 단계에서 돌아온다
  scInit();[...G.sc2.jobs,G.sc2.auto].forEach(j=>{if(j)j.ready=-1});fsInit();if(G.fs.req){G.fs.req.ready=G.day;fscoutTick()}
  // 은퇴 대상 결정
  // 우리 선수는 시즌 중에 미리 정해 메일로 알린 명단(retPlan)대로. 계획이 없으면(중간 저장 등) 지금 정하고 메일을 보낸다
  if(!G.retPlan||G.retPlan.y!==G.year)retPlan();
  const ret=G.retPlan.ids.filter(i=>G.P[i]&&G.P[i].t===0);
  for(const p of Object.values(G.P)){if(p.t<1)continue;if(R()<retProb(p))ret.push(p.id)}
  G.off.ret=ret;G.off.rn=[];
}
const RET_B=[.05,.1,.2,.35,.55,.75,.9,.97]; // 34~41세 기본 은퇴 확률
function retProb(p){const o=ovr(p),rm=o>=83?1/3:o>=73?.5:o>=63?1:o>=53?2:3.5;return p.age>=42?1:p.age>=34?Math.min(1,RET_B[p.age-34]*rm):p.age>=31&&o<43?.3:0}
// 시즌 60% 지점(몇 달 전)에 우리 팀 은퇴 예정자를 정하고 본인 메일로 알린다. 영구결번 자격자는 결정해야 진행 가능(req+need)
const RET_AT=.6;
// 은퇴 예고 메일을 보낸 우리 선수: 시즌 끝까지 트레이드 불가
const retOff=p=>!!(p&&G.phase==='off'&&G.off.step<2&&(G.off.ret||[]).includes(p.id));   // 이번 겨울 은퇴하는 선수(다른 구단 포함)
const retiring=p=>!!(p&&p.t===0&&G.retPlan&&G.retPlan.y===G.year&&G.retPlan.ids.includes(p.id));
function retPlanTick(){if(G.phase==='season'&&(!G.retPlan||G.retPlan.y!==G.year)&&G.round>=Math.floor(G.sched.length*RET_AT))retPlan()}
function retPlan(){G.retPlan={y:G.year,ids:[]};for(const id of G.teams[0].ids){const p=G.P[id];if(p&&R()<retProb(p)){G.retPlan.ids.push(id);retMail(p)}}}
function retMail(p){const full=rnOk(p)&&rnFree()<=0,ok=rnOk(p)&&!full;
  mail(p.nm,`${ok?'[필독] ':''}이번 시즌을 끝으로 은퇴하겠습니다`,`감독님, ${p.nm}입니다.\n\n오래 고민했는데, 이번 시즌이 끝나면 유니폼을 벗기로 했습니다. ${CK()}에서 ${clubYrs(p)}시즌 동안 정말 행복했어요. 남은 경기도 최선을 다하겠습니다.${full?`\n\n— 단장실 메모 —\n영구결번 자리(최대 ${RN_MAX}명)가 다 차서 이번에는 영구결번할 수 없어요.`:''}${ok?`\n\n— 단장실 메모 —\n${CK()}에서 ${RN_MIN}시즌 이상 뛴 선수라 영구결번 자격이 있어요. 등번호 ${p.num}번을 영구결번할지 정해 주세요. 정해야 다음으로 진행할 수 있어요. (은퇴식 때 적용)`:''}`,'👋',
    ok?[{lb:`${p.num}번 영구결번한다`,k:'rnY',pid:p.id},{lb:'영구결번하지 않는다',k:'rnN',pid:p.id}]:null);
  if(ok){G.mail[0].req=1;G.mail[0].need=1}}
// 진행을 막는 필독 메일: 안 읽었거나, 답이 필요한데 아직 안 고른 것. 먼저 온 것부터
function pendReq(){for(let i=G.mail.length-1;i>=0;i--){const m=G.mail[i];if(m.req&&(!m.rd||(m.need&&!m.done)))return m}return null}
const OFFSTEP=['시즌 결산','은퇴','재계약','FA 시장','신인 드래프트','새 시즌'];
function offNext(){purgeOld();debtWarn();
  scoutTick(true);
  const o=G.off;
  if(o.step===0){o.step=1;for(const i of o.ret||[]){const q=G.P[i];if(q&&q.t===0&&q.rnWant)retireNum(q)}if((o.ret||[]).some(i=>G.P[i]&&G.P[i].t===0))V.retPop=0}   // 은퇴 단계에 들어서면 우리 선수 은퇴식 팝업을 바로 연다
  else if(o.step===1){
    for(const id of o.ret){const p=G.P[id];if(!p)continue;const tm=G.teams[p.t];
      if(p.t===0){G.legends.push({id:p.id,nm:p.nm,num:p.num,pos:p.pos,cy:clubYrs(p)-1,y:G.year,ap:p.ap,car:clubCar(p)})}
      if(tm){tm.ids=tm.ids.filter(i=>i!==id)}delete G.P[id]}
    // 계약 만료
    o.exp=[];G.fa=[];
    const aiExp=[];
    for(const p of Object.values(G.P)){if(p.t<0)continue;p.yrs--;
      if(p.yrs<=0){if(p.t===0){const ask=askFr(p);o.exp.push({id:p.id,ask,will:p.mor>=35||frK(p)<1,yrs:p.age>=33?1:ri(2,3)})}else aiExp.push(p)}}
    // AI 재계약: 좋은 선수부터, 구단별 샐러리캡 안에서만
    aiExp.sort((a,b)=>ovr(b)-ovr(a));
    for(const p of aiExp){const ask=askFr(p);
      if(R()<(frK(p)<1?.98:ovr(p)>=88?.93:ovr(p)>=75?.88:.55)&&(p.foreign?aiPayF(p.t)+ask<=AIF_CAP:aiPay(p.t)+ask<=aiCap(p.t))){p.yrs=ri(1,3);p.sal=ask}else toFA(p)}
    o.step=2;
  }
  else if(o.step===2){
    for(const e of o.exp){const p=G.P[e.id];if(p&&p.t>=0&&p.yrs<=0)toFA(p)}
    for(let i=0;i<3;i++){const pos=pick([...BAT_POS.slice(2,9),'SP','SP']);const p=genPlayer(-2,pos,{foreign:true,age:ri(26,31),q:12.4});p.kn=30;G.P[p.id]=p;G.fa.push(p.id)}
    G.fa.forEach(id=>{const p=G.P[id];p.ask=askSal(p)});o.step=3;
  }
  else if(o.step===3){
    // AI 구단 FA 영입
    const pool=()=>[...new Set(G.fa)].map(i=>G.P[i]).filter(p=>p&&p.t===-2).sort((a,b)=>ovr(b)-ovr(a));
    for(let round=0;round<4;round++)for(let t=1;t<G.teams.length;t++){const tm=G.teams[t];if(tm.ids.length>=28)continue;const c=pool().filter(x=>!x.foreign)[ri(0,3)];if(c&&R()<.7&&aiPay(t)+c.ask<=aiCap(t))sign(c,t,c.ask,ri(1,3))}
    // 남은 FA: 오버롤 55 이상 국내 선수는 할인된 연봉(요구액의 90%, 1년)으로 AI 구단이 흡수 → 좋은 선수가 리그에서 사라지지 않게
    for(const p of pool().filter(p=>!p.foreign&&ovr(p)>=55)){if(p.t!==-2)continue;const ts=G.teams.slice(1).map(x=>x.t).filter(t=>G.teams[t].ids.length<29);if(!ts.length)break;
      const grp=t=>G.teams[t].ids.map(i=>G.P[i]).filter(q=>isP(q)===isP(p)).length+G.teams[t].ids.length*.1+R();const sal=Math.max(3000,Math.round(askSal(p)*.9/100)*100),ok=ts.filter(t=>aiPay(t)+sal<=aiCap(t));if(!ok.length)continue;const t=ok.sort((a,b)=>grp(a)-grp(b))[0];
      sign(p,t,sal,1);if(!p.artDone)news(`[FA] ${TEAMS[t].ab}, ${p.nm}(${PNAME[p.pos]}) 1년 계약`,'✍️')}
    for(const p of pool()){delete G.P[p.id]}G.fa=[];
    aiForeignFill();
    o.draft={picks:0,max:3,log:[]};o.step=4;aiRookies();
  }
  else if(o.step===4){
    draftAuto();
    o.step=5;if(G.teams[0].ids.length<ROS_MIN||fewWhy())cheapGen(0,true);
  }
  else if(o.step===5){const n=G.teams[0].ids.length;
    if(n<ROS_MIN){cheapGen(0,true);toast(`선수가 ${n}명이에요. 최소 ${ROS_MIN}명을 채워야 개막할 수 있어요.`);V.v='hub';render();return}
    if(n>ROS_MAX){toast(`선수가 ${n}명이에요. 방출해서 ${ROS_MAX}명 이하로 맞춰야 개막할 수 있어요.`);V.v='hub';render();return}
    {const w=fewWhy();if(w){cheapGen(0,true);toast(w);V.v='hub';render();return}}
    aiRosterFix();startSeason();return}
  fixLineups();save();V.v='hub';V.tab='home';render();scrollTo(0,0);
}
function sumCar(p){const c={...p.car};for(const k in p.s)c[k]=(c[k]||0)+p.s[k];return c}
function toFA(p){if(p.t===-2)return;const tm=G.teams[p.t];if(tm)tm.ids=tm.ids.filter(i=>i!==p.id);if(p.t===0){leaveUs(p);plog(p,'FA로 팀을 떠나다');p.kn=100;knowOwn(p)}p.prevT=p.t;p.t=-2;p.yrs=0;p.tried=p.gone=0;G.fa.push(p.id);p.ask=askSal(p)}
function sign(p,t,sal,yrs,bonus,how){   // how: 우리 팀에 온 길(없으면 FA·외국인 계약) — 선수 이야기에 한 줄로 적는다
  const tm=G.teams[t];const pv=p.prevT;p.t=t;p.sal=sal;p.yrs=yrs;p.num=freeNum(tm);tm.ids.push(p.id);penFill(tm);if(t===0){p.kn=100;joinUs(p);p.mor=70;plog(p,`${how||(p.foreign?'외국인 계약으로':'FA 계약으로')} ${CK()} 입단 (${yrs}년 ${won(sal)})`)}G.fa=(G.fa||[]).filter(i=>i!==p.id);p.artDone=signArt(p,t,sal,yrs,bonus)}
// FA 계약금 = 계약 총액(연봉×연수) × 비율, 사인할 때 한 번에 지급
// 비율 = 40% + 3%×(OVR−70) (OVR 70 이하는 40%, 최대 100%) → OVR 80: 70%, 85: 85%, 90 이상: 100%
const FA_BR0=.4,FA_BRK=.03,FA_BRMAX=1;
const faRate=p=>p?Math.min(FA_BRMAX,FA_BR0+FA_BRK*Math.max(0,ovr(p)-70)):FA_BR0;
const faBonus=(sal,yrs,p)=>Math.round(sal*yrs*faRate(p)/100)*100;
function faOffer(id,mult,yrs){
  const p=G.P[id];if(!p||p.t!==-2)return '';
  const sal=Math.max(3000,Math.round(p.ask*mult/100)*100);if(G.money<faBonus(sal,yrs,p))return `계약금이 부족해요 (필요 ${won(faBonus(sal,yrs,p))}).`;
  if(G.teams[0].ids.length>=ROS_MAX)return `로스터가 꽉 찼어요(최대 ${ROS_MAX}명).`;
  if(!capOk(sal))return capMsg(sal);
  if(p.foreign&&fCount(0)>=FLIM)return `외국인 선수는 최대 ${FLIM}명까지예요. 먼저 이적 탭에서 외국인 선수를 정리해 주세요.`;
  const interest=cl(40+G.fans*.4+(8-(G.lastRank||8))*4+(p.prevT===0?10:0),5,95)/100;
  const ok=R()<interest*Math.pow(mult,3)*(yrs>=2?1.05:1);
  p.tried=(p.tried||0)+1;
  if(ok){const bn=faBonus(sal,yrs,p);sign(p,0,sal,yrs,bn);fin('fa',-bn);return `✅ ${p.nm} 영입 성공! (${yrs}년, 연봉 ${won(sal)} · 계약금 ${won(bn)})`}
  if(p.tried>=2){p.gone=1}
  return `❌ ${p.nm}${jo(p.nm,'이','가')} 제안을 거절했어요.${p.tried>=2?' 다른 구단과 협상하러 떠났어요.':' 조건을 올려 한 번 더 제안할 수 있어요.'}`;
}
function resign(id,yes){
  const e=G.off.exp.find(x=>x.id===id),p=G.P[id];if(!e||!p||p.t!==0)return;
  if(yes){if(!e.will){e.res='거절';return}if(capCounted(p)&&!capOk(e.ask,[p.id])){toast('⚠ '+capMsg(e.ask));return}p.yrs=e.yrs;p.sal=e.ask;p.mor=cl(p.mor+5,0,100);plog(p,`재계약 (${e.yrs}년 ${won(e.ask)})`);e.res='재계약'}
  else{toFA(p);e.res='방출'}
}
const RN_MIN=5;   // 영구결번: 우리 구단에서 5시즌 이상 뛴 선수만 (cy는 0부터 세므로 cy+1이 시즌 수)
// cyx: 나갔다 올 때 p.hist에 없는 시즌 수(인수 전, 12시즌에서 밀려난 것). 우리 구단에서 뛴 시즌 합계: 나갔다 다시 와도 앞서 뛴 시즌을 더한다(p.hist의 우리 팀 시즌 + 지금 시즌) (v0.97.10)
const clubYrs=p=>Math.max((p.cy||0)+1,(p.cyx||0)+(p.hist||[]).filter(h=>h.t===0).length+(p.t===0&&!p.st?1:0));
const rnOk=p=>clubYrs(p)>=RN_MIN;
// 구단 기록(한 시즌 s · 통산 c의 1위). lv=시즌 중에 떠나는 선수: 남은 선수의 올해 타율은 아직 변하므로 뺀다. 우리 팀에서 낸 기록만. 시즌이 끝날 때 G.recs에 남겨 은퇴·이적한 선수 기록도 보존한다
const REC_K=[['hr'],['h'],['rbi'],['sb'],['avg'],['w',1],['kp',1],['sv',1]];
// 우리 팀 통산: 처음부터 우리 팀이던 선수(인수 전 경력도 전부 우리 팀, 예전 저장의 베테랑은 9시즌)는 전체 통산, 아니면 우리 팀에서 마친 시즌만 더한다
function clubCar(p){const h=p.hist||[];if(!p.jn&&(p.cy||0)>=h.length+Math.min(9,p.prevSeasons||0)&&h.every(x=>x.t===0))return sumCar(p);
  const c={...ourS(p.s,p.s0),...(p.car.ns?{lg:p.car.lg,ns:p.car.ns}:{})};for(const k in p.cx||{})c[k]=(c[k]||0)+p.cx[k];   // cx: p.hist(12시즌)에서 밀려난 우리 팀 기록. lg·ns는 시즌 길이 환산용
  h.filter(x=>x.t===0).forEach(x=>{const s=ourS(x.s,x.s0);for(const k in s)c[k]=(c[k]||0)+s[k]});return c}
function clubRec(lv){const o=G.recs||{s:{},c:{}},R={s:{...o.s},c:{...o.c}},put=(T,k,x)=>{if(x.v>0&&(!T[k]||x.v>T[k].v))T[k]=x};
  if(!G.recs)(G.legends||[]).forEach(L=>REC_K.forEach(([k,pit])=>{if(k!=='avg'&&L.car&&!!pit===isP(L))put(R.c,k,{id:L.id,nm:L.nm,v:L.car[k]||0})}));
  G.teams[0].ids.map(i=>G.P[i]).filter(Boolean).forEach(p=>{const ss=[...(p.hist||[]).filter(x=>x.t===0),{y:G.year,s:p.s,s0:p.s0}].map(x=>({y:x.y,s:ourS(x.s,x.s0)})),car=clubCar(p);
    REC_K.forEach(([k,pit])=>{if(!!pit!==isP(p))return;
      ss.forEach(({y,s})=>put(R.s,k,k==='avg'?{id:p.id,nm:p.nm,y,v:(s.ab||0)>=80&&(!lv||p===lv||y!==G.year)?s.h/s.ab:0,h:s.h,ab:s.ab}:{id:p.id,nm:p.nm,y,v:s[k]||0}));
      if(k!=='avg')put(R.c,k,{id:p.id,nm:p.nm,v:car[k]||0})})});
  return R}
const RN_MAX=4;   // 영구결번은 구단 전체 최대 4명. 이미 '한다'로 정해둔 은퇴 예정자도 자리를 차지한다
const rnFree=()=>RN_MAX-G.rnum.length-Object.values(G.P).filter(q=>q.t===0&&q.rnWant===1&&!G.rnum.some(r=>r.num===q.num)).length;
function retireNum(p0){
  const L=G.legends.find(x=>x.id===p0.id)||p0;if(G.rnum.some(r=>r.num===L.num)||!rnOk(L)||G.rnum.length>=RN_MAX)return;
  G.rnum.push({num:L.num,nm:L.nm,y:G.year,pos:L.pos,ap:L.ap});
  mail('구단주실',`${L.num}번, 영구결번`,`${L.nm}의 등번호 ${L.num}번이 ${CN()}의 영구결번이 되었습니다.\n\n홈구장 외야 벽에 ${L.num}번이 걸렸어요. 앞으로 누구도 이 번호를 달 수 없습니다.`,'🎽');
  G.fans=cl(G.fans+5,0,100);checkGoals();
  Object.assign(G.rnum[G.rnum.length-1],{aw:{...(p0.aw||{})},ovr:Math.max(p0.pk||0,ovr(p0)),zone:((isP(p0)?p0.pz:p0.z)||[]).slice(),tr:(p0.tr||[]).slice()});hofScan();
}
// ================= 처음 화면 명예의 전당: 영구결번 레전드 (계정 공통 · 서버로 다른 감독과 공유) =================
// 서버: Supabase 프로젝트 주소와 공개(anon) 키. 비어 있으면 '다른 감독들'은 준비 중으로 보인다. 공개 키는 앱에 들어가는 값이라 비밀이 아님(쓰기 규칙은 서버 RLS가 막음)
const HOF_SV={url:'https://edbxwmcqjlmstjnunuav.supabase.co',key:'sb_publishable_DmH7Fs9kcnmO-ETlmQl4JQ_ebudTduc'};
// 새 방식 키(sb_publishable_)는 JWT가 아니라 apikey 머리글로만 보낸다. 옛 anon 키(JWT)면 Authorization도 같이
const hofHd=x=>Object.assign({apikey:HOF_SV.key},HOF_SV.key.startsWith('sb_')?{}:{Authorization:'Bearer '+HOF_SV.key},x||{});
const HOF_K=SAVE+'_hof2',HOF_MAX=3,HOF_CAR=['g','ab','h','hr','rbi','sb','w','l','sv','kp','outs','er','lg','ns'],HOF_AW=['mvp','roy','hr','avg','w','sv','gg'];
function hofDev(){try{let d=localStorage.getItem(SAVE+'_dev');if(!d){d=Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem(SAVE+'_dev',d)}return d}catch(e){return 'x'}}
function hofLocal(){try{const a=JSON.parse(localStorage.getItem(HOF_K)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function hofSaveL(a){try{localStorage.setItem(HOF_K,JSON.stringify(a))}catch(e){}}
// 서버에서 내 줄을 지울 때 쓰는 비밀값: 서버에 같이 저장되지만 누구도 읽을 수 없다(docs/supabase_hof_v2.sql)
function hofSec(){try{let k=localStorage.getItem(SAVE+'_sec');if(!k){k=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem(SAVE+'_sec',k)}return k}catch(e){return ''}}
// 랭킹 이름 거르기(욕설·음란·혐오, 애플 심사 지침 1.2). 숫자·기호를 빼고 비교. 번개새즈·제일베스트·Yamashita처럼 우연히 겹치는 이름은 피해서 적는다
const BAD_RE=/[시씨쉬씌쓰][이ㅣ]*[발벌팔빨펄]|[ㅅㅆ]ㅂ|ㄱㅅㄲ|ㅗ|[병븅]신|지랄|좆|존나|씹|개[새색세쉐][끼기]|미친[놈년새]|[썅쌍][년놈]|썅|창녀|보지|자지|[섹쎅]스|야동|강간|매춘|성매매|느금|니[애에]미|엠창|일베(?![스이])|짱깨|쪽바리|깜둥이|히틀러|fuck|fck|shit(?!a)|bitch|nigg[ae]|cunt|porn|pussy|penis|vagina|whore|slut|faggot|asshole|dildo|hitler/;
const badNm=s=>BAD_RE.test(String(s||'').normalize('NFC').toLowerCase().replace(/[^a-zㄱ-ㅎㅏ-ㅣ가-힣]/g,''));
// 연고지와 팀 이름은 따로 본다('인천시 발키리즈')
const hofBad=r=>{const c=String(r.club||''),n=String(r.nick||'');return [r.nm,r.mgr,r.ic,r.pos,n,n&&c.endsWith(n)?c.slice(0,-n.length):c].some(badNm)};
// 명예의 전당 등록(랭킹에 올림)은 최대 HOF_MAX명. 꽉 찼으면 false, 이름이 걸리면 'bad'
function hofToggle(lid){const L=hofLocal(),r=L.find(x=>x.lid===lid);if(!r)return true;
  if(!r.on&&hofBad(r))return 'bad';
  if(!r.on&&L.filter(x=>x.on).length>=HOF_MAX)return false;r.on=r.on?0:1;hofSaveL(L);hofUpload();return true}
const hofPick=(o,ks)=>{const r={};for(const k of ks)if(o&&+o[k])r[k]=Math.round(+o[k]);return r};
// 랭킹 점수 = 최고 OVR×10 + 핫/콜드 존 합×10 + 특성 점수 + 통산 기록 점수(그 구단에서)
// 특성: 전설 150 · 희귀 60 · 좋은 일반 20 · 나쁜 일반 −20 (개수만큼 더함). 기록: 타자 안타×0.2+홈런×0.8+타점×0.15+도루×0.2, 투수 승×2.5+세이브×1.2+탈삼진×0.15
const HOF_TRP=t=>!TRAITS[t]?0:isLegTr(t)?150:isRareTr(t)?60:BAD_TR.includes(t)?-20:20;
const hofZone=z=>Array.isArray(z)&&z.length===9?z.map(v=>cl(Math.round(+v)||0,-2,2)):[];
const hofTr=a=>Array.isArray(a)?a.filter(t=>typeof t==='string'&&TRAITS[t]).slice(0,3):[];
function hofScore(r){const c=r.car||{},pit=['SP','RP','CL'].includes(r.pos);
  const o=(r.ovr||0)*10,z=(r.zone||[]).reduce((a,v)=>a+v,0)*10,t=(r.tr||[]).reduce((a,x)=>a+HOF_TRP(x),0),
    sc=c.lg&&c.ns?42*c.ns/c.lg:1,   // 통산 기록은 42경기 시즌 기준으로 환산 (lg=거친 시즌들의 팀당 경기 수 합, ns=시즌 수)
    k=Math.round(sc*(pit?(c.w||0)*2.5+(c.sv||0)*1.2+(c.kp||0)*.15:(c.h||0)*.2+(c.hr||0)*.8+(c.rbi||0)*.15+(c.sb||0)*.2));
  return {o,z,t,k,tot:o+z+t+k}}
// 한 저장 파일(d)의 영구결번 → 명예의 전당 기록. 커리어 구분값은 저장 파일에 없으면 감독·구단 이름으로 만든다(슬롯을 불러오지 않아도 같은 값)
function hofFromSave(d){const out=[];if(!d||!Array.isArray(d.rnum)||!d.rnum.length)return out;
  const club=Object.assign({},CLUB0,d.club||{}),cid=d.cid||'h'+admHash((d.mgr&&d.mgr.nm||'')+'|'+club.home+'|'+club.nick),dev=hofDev();
  d.rnum.forEach(r=>{const live=Object.values(d.P||{}).find(q=>q.t===0&&q.num===r.num&&q.nm===r.nm),L=(d.legends||[]).find(x=>x.num===r.num&&x.nm===r.nm),src=live||L||r;
    const car=live?clubCar(live):(L&&L.car)||{},aw=(live&&live.aw)||r.aw||{};
    out.push({lid:(dev+'-'+cid+'-'+r.num+'-'+r.nm).slice(0,60),dev,nm:String(r.nm).slice(0,20),num:r.num|0,pos:String(src.pos||r.pos||'').slice(0,3),club:(club.home+' '+club.nick).slice(0,24),nick:String(club.nick).slice(0,24),ic:String(club.ic||'').slice(0,2),c1:club.c1,c2:club.c2,
      mgr:String(d.mgr&&d.mgr.nm||'').slice(0,20),y:r.y|0,sea:live?clubYrs(live):((src.cy||0)+1)|0,ap:hofPick(src.ap||r.ap,Object.keys(src.ap||r.ap||{})),car:hofPick(car,HOF_CAR),aw:hofPick(aw,HOF_AW),
      // 존·특성은 은퇴(영구결번) 순간에 rnum에 찍어 둔 값. 옛 기록(값 없음)만 지금 선수에서 읽는다
      ovr:Math.max(r.ovr|0,live?Math.max(live.pk||0,ovr(live)):0),zone:hofZone(r.zone||(live&&(isP(live)?live.pz:live.z))),tr:hofTr(r.tr||(live&&live.tr))});out[out.length-1].score=hofScore(out[out.length-1]).tot});
  return out}
// 지금 게임 + 모든 저장 슬롯을 훑어 새 레전드를 계정 명예의 전당에 넣는다 (이미 있는 기록은 그대로: 은퇴 순간의 기록이 남도록)
function hofScan(){const L=hofLocal(),have=new Set(L.map(x=>x.lid)),room=r=>!hofBad(r)&&L.filter(x=>x.on).length<HOF_MAX?1:0;let add=0;
  L.forEach(r=>{if(r.on&&hofBad(r)){r.on=0;add++}});
  const push=d=>hofFromSave(d).forEach(r=>{const i=L.findIndex(x=>x.lid===r.lid);if(i>=0&&L[i].score==null){L[i]=Object.assign(r,{at:L[i].at||Date.now(),on:L[i].on,up:L[i].up});add++}else if(!have.has(r.lid)){have.add(r.lid);L.push(Object.assign(r,{at:Date.now(),on:room(r)}));add++}});
  if(G)push(G);
  for(let n=1;n<=SLOTS;n++){try{const raw=slotRaw(n);if(raw)push(JSON.parse(raw))}catch(e){}}
  // 등록 칸이 생기기 전 기록: 오래된 순으로 HOF_MAX명까지 등록
  L.slice().sort((a,b)=>(a.at||0)-(b.at||0)).forEach(r=>{if(r.on==null){r.on=room(r);add++}});
  if(add)hofSaveL(L);hofUpload();return L}
let hofUping=0;
// 서버를 등록 상태에 맞춘다: 등록했는데 안 올라간 선수는 올리고, 등록을 내린 선수는 지운다
async function hofUpload(){if(!HOF_SV.url||hofUping||isU14())return;hofUping=1;
  try{let again=1;while(again){again=0;const L=hofLocal(),sec=hofSec(),hd=hofHd({'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'});const done=[];
    for(const r of L){if(!!r.on===!!r.up)continue;let res;
      if(r.on){const {at,up,on,...body}=r;res=await fetch(HOF_SV.url+'/rest/v1/hof?on_conflict=lid',{method:'POST',headers:hd,body:JSON.stringify(Object.assign(body,{sec}))})}
      else res=await fetch(HOF_SV.url+'/rest/v1/rpc/hof_del',{method:'POST',headers:hd,body:JSON.stringify({p_lid:r.lid,p_sec:sec})});
      if(!res.ok)break;done.push([r.lid,r.on?1:0])}
    // 올리는 동안 사용자가 등록을 또 바꿨을 수 있으니 저장된 목록에 결과만 반영
    if(done.length){const L2=hofLocal();done.forEach(([lid,u])=>{const x=L2.find(y=>y.lid===lid);if(x)x.up=u});hofSaveL(L2);again=L2.some(x=>!!x.on!==!!x.up)&&done.length>0}}
  }catch(e){}finally{hofUping=0}}
// 다른 감독의 레전드: 서버 값은 믿지 않고 형식을 다시 맞춘다(화면에 넣을 때도 esc)
const hofClean=r=>{const t=(x,n)=>String(x==null?'':x).slice(0,n),c=x=>/^#[0-9a-fA-F]{3,8}$/.test(x||'')?x:'#888888',ap={};
  if(r&&r.ap&&typeof r.ap==='object')for(const k of ['sk','hc','hs','ey','mo','ac','bd','fc','gl'])if(k in r.ap)ap[k]=cl(Math.round(+r.ap[k])||0,0,15);
  return {lid:t(r.lid,60),dev:t(r.dev,30),nm:t(r.nm,20),num:cl(r.num|0,0,99),pos:t(r.pos,3),club:t(r.club,24),nick:t(r.nick,24),ic:t(r.ic,2),c1:c(r.c1),c2:c(r.c2),mgr:t(r.mgr,20),y:r.y|0,sea:cl(r.sea|0,0,40),ap,car:hofPick(r.car,HOF_CAR),aw:hofPick(r.aw,HOF_AW),ovr:cl(r.ovr|0,0,100),zone:hofZone(r.zone),tr:hofTr(r.tr)}};
// 조작된 줄 거르기: 통산 점수는 42경기 시즌당 50점 안팎이 최고라 시즌당 150점을 넘거나 무한대면 뺀다(docs/supabase_guard.sql과 같은 기준)
const hofSane=r=>{const s=hofScore(r);return s.k>=0&&s.k<=150*Math.max(1,r.sea)&&s.tot<=5000};
// 랭킹은 하루 한 번만 서버에서 받는다(기기 날짜 기준, 받은 목록은 SAVE+'_hofrk'에 저장). 서버 전송량 절약
const HOF_RK_K=SAVE+'_hofrk',hofToday=()=>{const t=new Date();return t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()};
async function hofFetch(){if(!HOF_SV.url)return {st:'off',list:[]};
  let c=null;try{c=JSON.parse(localStorage.getItem(HOF_RK_K)||'null')}catch(e){}
  const ok=c&&Array.isArray(c.list),mk=(list,d)=>({st:'ok',d,list:list.map(hofClean).filter(r=>r.nm&&!hofBad(r)&&hofSane(r))});
  if(ok&&c.d===hofToday())return mk(c.list,c.d);
  const r=await hofFetchNet();
  if(r.st==='ok'){try{localStorage.setItem(HOF_RK_K,JSON.stringify({d:hofToday(),list:r.list}))}catch(e){}return mk(r.list,hofToday())}
  return ok?mk(c.list,c.d):r}   // 못 받으면 예전 랭킹이라도 보여 준다
async function hofFetchNet(){
  try{const res=await fetch(HOF_SV.url+'/rest/v1/hof?select=lid,dev,nm,num,pos,club,nick,ic,c1,c2,mgr,y,sea,ap,car,aw,ovr,zone,tr,score&order=score.desc.nullslast,created_at.asc&limit=100',{headers:hofHd()});
    if(!res.ok)return {st:'err',list:[]};const a=await res.json();return {st:'ok',list:Array.isArray(a)?a.slice(0,100):[]}}catch(e){return {st:'err',list:[]}}}
// 다른 감독 신고·차단: 신고는 문의 표(contact)로 가고 운영자가 확인해 서버에서 지운다. 차단은 이 기기에만 저장(기기 id 목록)
const HOF_BL_K=SAVE+'_hofbl';
function hofBl(){try{const a=JSON.parse(localStorage.getItem(HOF_BL_K)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function hofBlock(dev){try{localStorage.setItem(HOF_BL_K,JSON.stringify([...new Set(hofBl().concat(dev))]))}catch(e){}}
async function hofReport(r,why){
  try{const res=await fetch(HOF_SV.url+'/rest/v1/contact',{method:'POST',headers:hofHd({'Content-Type':'application/json',Prefer:'return=minimal'}),
    body:JSON.stringify({cat:'etc',msg:`[명예의 전당 신고] ${why}\n선수: ${r.nm} #${r.num}\n구단: ${r.club}\n감독: ${r.mgr}\nlid: ${r.lid}\ndev: ${r.dev}`,ver:VER+' #'+memNo()})});return res.ok}catch(e){return false}}
function draftAI(){
  const d=G.off.draft;
  while(d.idx<d.order.length&&d.order[d.idx]!==0){
    const t=d.order[d.idx],c=G.prospects.map(i=>G.P[i]).filter(p=>p&&p.t===-1).sort((a,b)=>(b.pot+rn()*6)-(a.pot+rn()*6))[0];
    if(c)drafted(c,t,Math.floor(d.idx/G.teams.length)+1);d.idx++;
  }
}
function drafted(p,t,rd){const tm=G.teams[t];p.t=t;p.drafted=1;p.num=freeNum(tm);p.yrs=3;p.sal=rd===1?5000:3000;tm.ids.push(p.id);p.cy=-1;
  if(t===0){p.kn=100;p.mor=80;plog(p,`${G.year+1} 신인 드래프트 ${rd}라운드 지명 (${p.school})`);if(rd===1)G.drafted1=1}
  G.off.draft.log.push({t,id:p.id,nm:p.nm,pos:p.pos,rd})}
// 드래프트: 개구리즈만 후보 10명 중에서 고르고, 다른 구단은 각자 무작위 신인 3명을 따로 뽑는다
function normDraft(){const o=G.off;if(!o.draft||o.draft.order){const log=(o.draft&&o.draft.log)||[];o.draft={picks:log.filter(x=>x.t===0).length,max:3,log}}return o.draft}
function aiRookies(){const d=normDraft();for(let t=1;t<G.teams.length;t++)for(let r=1;r<=3;r++){const p=makeRookie(-1,G.hard?ri(4,5):ri(3,5));p.kn=5;G.P[p.id]=p;drafted(p,t,r)}}
function draftPick(id){const d=normDraft(),p=G.P[id];if(!p||p.t!==-1||d.picks>=d.max)return;d.picks++;drafted(p,0,d.picks);checkGoals();save()}
function draftAuto(){const d=normDraft();while(d.picks<d.max){const c=G.prospects.map(i=>G.P[i]).filter(p=>p&&p.t===-1).sort((a,b)=>potView(b)-potView(a))[0];if(!c)break;d.picks++;drafted(c,0,d.picks)}checkGoals()}
function ensureRoster(tm){
  const ps=()=>tm.ids.map(i=>G.P[i]);
  if(tm.t!==0)while(tm.ids.length>30){const w=ps().filter(p=>p.age>=27).sort((a,b)=>ovr(a)-ovr(b))[0]||ps().sort((a,b)=>ovr(a)-ovr(b))[0];tm.ids=tm.ids.filter(i=>i!==w.id);delete G.P[w.id]}
  const full=()=>tm.t===0&&tm.ids.length>=ROS_MAX&&ps().filter(p=>!isP(p)).length>=BAT_MIN&&ps().filter(isP).length>=10;   // 우리 팀이 최대 인원이면 경기를 못 치를 정도가 아닌 한 더 붙이지 않는다
  const need=[['C',2],['SS',1],['2B',1],['3B',1],['1B',1],['CF',1],['LF',1],['RF',1]];
  for(const [pos,n] of need){const have=ps().filter(p=>p.pos===pos||(pos!=='C'&&(p.pos==='IF'&&['SS','2B','3B','1B'].includes(pos)||p.pos==='OF'&&['LF','CF','RF'].includes(pos)))).length;
    for(let i=have;i<n&&!full();i++)addFill(tm,pos)}
  while(ps().filter(p=>!isP(p)).length<12&&!full())addFill(tm,pick(['IF','OF']));
  while(ps().filter(p=>p.pos==='SP').length<5&&!full())addFill(tm,'SP');
  while(ps().filter(p=>isP(p)).length<12&&!full())addFill(tm,'RP');
  if(tm.t!==0)aiTrim(tm);
}
function addFill(tm,pos){const p=genPlayer(tm.t,pos,{age:ri(21,26),q:8.8*TEAMS[tm.t].str/.95,yrs:1});p.sal=3000;p.num=freeNum(tm);G.P[p.id]=p;tm.ids.push(p.id);if(tm.t===0)plog(p,'육성선수 계약으로 1군 합류')}
function startSeason(){G.coWk={};if(G.fs)G.fs.cands=[];
  // 남은 드래프트 후보 정리
  for(const id of G.prospects){const p=G.P[id];if(p&&p.t===-1)delete G.P[id]}
  for(const p of Object.values(G.P)){
    if(p.t<0){delete G.P[p.id];continue}
    p.hist=p.hist||[];if(p.s.gp||p.s.g)p.hist.push({y:G.year,t:p.st??p.t,s:p.s,...(p.st===0&&p.s0?{s0:p.s0}:{})});if(p.hist.length>12){const x=p.hist.shift();if(x.t===0){p.cyx=(p.cyx||0)+1;const s=ourS(x.s,x.s0);p.cx=p.cx||{};for(const k in s)p.cx[k]=(p.cx[k]||0)+s[k]}}
    for(const k in p.s)p.car[k]=(p.car[k]||0)+p.s[k];if(p.s.g||p.s.gp){p.car.lg=(p.car.lg||0)+G.sched.length;p.car.ns=(p.car.ns||0)+1}
    p.s={};delete p.st;delete p.s0;p.age++;p.cy++;p.ch={};p.prom=0;p.mor=cl((p.mor??60)*.7+20,0,100);p.last=-9;
    if(p.age>=33&&R()<.3)p.ap.bd=1;
  }
  for(const k in avc)delete avc[k];
  G.year++;G.day=0;G.round=0;G.over=false;G.phase='season';G.off=null;G.att=G.att||0;G.mentorAsked=0;G.grMo=null;G.grAcc={};G.cheapAlert=0;wakeStars();
  G.teams.forEach(tm=>{tm.ids=tm.ids.filter(i=>G.P[i]);ensureRoster(tm);tm.w=tm.l=tm.d=0;tm.rs=tm.ra=0;tm.form=[];tm.rot=0;tm.wpen=tm.t===0&&G.debtPen&&G.debtPen.y===G.year?G.debtPen.n:0;autoTeam(tm)});
  // 오프시즌 지출(시설 공사·FA 등)은 시즌 종료 기록 뒤에 생기므로, 지우기 전에 지난 시즌 기록에 합친다
  if(G.lastFin&&G.fin)G.lastFin={...G.fin,y:G.lastFin.y};
  G.fin={};const sp=FAN.spBase+Math.round(G.fans*FAN.spPer);fin('sponsor',sp);genStaffPool();
  Object.values(G.P).forEach(p=>{p.cond=95;if(p.inj){p.inj.d=Math.max(0,p.inj.d-60);if(p.inj.d<=0)p.inj=null}});
  expandLeague();makeSchedule();makeProspects();calcChem();
  mail('구단주실',`${G.year} 시즌을 시작합니다`,`${(()=>{const lr=G.lastRank||G.teams.length;return (G.hist[G.hist.length-1]||{}).ks===0?'챔피언의 자존심을 걸고 다시 시작합니다.':lr===1?pick(['지난 시즌 1위, 정말 대단했어요. 이번엔 지키는 시즌입니다.','이번엔 우승까지 가 봅시다.']):lr<=5?pick(['지난 시즌 좋은 흐름을 이어 가 봅시다.','상위권 경쟁, 올해는 한 계단 더 올라가 봐요.']):lr>=8?pick(['지난 시즌은 아쉬웠지만, 새 시즌은 새 마음으로!','팬들이 반등을 기다리고 있어요. 힘내 봅시다.']):pick(['새 시즌입니다. 가을야구를 목표로 가 봅시다.','중위권 탈출, 올해는 가능합니다.'])})()} 스폰서 수입 ${won(sp)}이 들어왔어요.\n\n선수들은 한 살씩 나이를 먹었고, 코치진이 새 라인업을 짰습니다. 새로 합류한 선수들도 확인해 보세요.`,'🌸');
  save();V.v='hub';V.tab='home';render();scrollTo(0,0);
}

function fixLineups(){
  G.teams.forEach(tm=>{const ok=id=>id!=null&&G.P[id]&&G.P[id].t===tm.t;
    if(tm.lu.length<9||tm.lu.some(x=>!ok(x.id))||tm.rotn.some(id=>!ok(id))||!ok(tm.cl)||tm.pen.some(id=>!ok(id))||tm.rotn.includes(tm.cl)){const o={...tm};autoTeam(tm);
      // 우리 팀은 빈자리가 생긴 쪽만 새로 짠다(투수가 나가도 내가 짠 타순은 그대로, 반대도)
      if(tm.t===0){if(o.lu.length===9&&o.lu.every(x=>ok(x.id)))tm.lu=o.lu;
        if(o.rotn.length&&[...o.rotn,...o.pen,o.cl].every(ok)&&!o.rotn.includes(o.cl))Object.assign(tm,{rotn:o.rotn,pen:o.pen,cl:o.cl,pg:o.pg})}}});
}

function genStaffPool(){G.staffPool=[];for(const r of Object.keys(STAFF))for(let i=0;i<3;i++)G.staffPool.push(genCoach(r))}
function hire(i){const c=G.staffPool[i];if(!c)return;const fee=c.sal;if(G.money<fee)return '자금이 부족해요';
  const old=G.staff[c.role];G.staff[c.role]=c;G.staffPool.splice(i,1);fin('staff',-fee);
  mail('구단 운영팀',`${STAFF[c.role][1]} ${c.nm} 영입`,`${'★'.repeat(c.st)} ${STAFF[c.role][1]} ${c.nm}(${c.age}세)${jo(c.nm,'과','와')} 계약했습니다. 연봉 ${won(c.sal)} 중 첫해분을 바로 지급했어요.\n\n${old?`전임 ${old.nm} 코치는 팀을 떠났습니다.`:''}`,STAFF[c.role][0]);save();return ''}
const coLv=r=>{const s=G.staff&&G.staff[r]?G.staff[r].st:2;return Math.min(s,(G.coWk||{})[r]??s)};   // 이번 주 경기 날(연봉 낸 날) 가운데 가장 낮은 레벨까지만 효과가 난다
const cMul=r=>1+.08*(coLv(r)-2);
// ---- 부상
function injure(p,pitcher){
  // 종류별 기간 + 지친 채로 다치면 더 오래: 체력 70 미만 ×1.2, 50 미만 ×1.5
  const T=pitcher?INJ_P:INJ_B,tw=T.reduce((a,x)=>a+x[3],0);let r=R()*tw,it=T[0];for(const x of T){r-=x[3];if(r<=0){it=x;break}}
  const cd=p.cond??90,nm=it[0],d=Math.round(ri(it[1],it[2])*(cd<50?1.5:cd<70?1.2:1)),long=d>=14;
  p.inj={nm,d,tot:d};
  if(p.t===0){plog(p,`${nm}${ro(nm)} ${d}일 이탈`);mail('트레이너실',`${p.nm}, ${nm}${ro(nm)} 이탈`,`${pick([`${p.nm}(${PNAME[p.pos]})${jo(p.nm,'이','가')} ${nm}${ro(nm)} 약 ${d}일 동안 뛸 수 없습니다.`,`검사 결과 ${p.nm}(${PNAME[p.pos]})${jo(p.nm,'은','는')} ${nm} 진단을 받았습니다. 복귀까지 약 ${d}일 걸려요.`,`${p.nm}(${PNAME[p.pos]})${jo(p.nm,'이','가')} 경기 중 ${nm}${jo(nm,'을','를')} 당했습니다. 약 ${d}일 쉬어야 해요.`])}${long?'\n\n장기 부상이에요. 라인업과 로테이션을 다시 점검해 주세요.':'\n\n코치진이 경기마다 대신 뛸 선수를 넣을게요.'}`,'🩹');p.mor=cl(p.mor-6,0,100)}
}
// 읽은 메일·본 뉴스는 14일이 지나면 정리 (안 읽은 메일, 답을 안 한 선택지 메일, 안 본 뉴스는 남김)
const KEEP_DAYS=14,absDay=(y,d)=>y*400+(d||0);
function purgeOld(){const now=absDay(G.year,G.day),old=(y,d)=>now-absDay(y,d)>KEEP_DAYS;
  if(G.mail)G.mail=G.mail.filter(m=>(m.acts&&!m.done)||!old(m.y,m.day)||(!m.rd&&!old(m.y,(m.day||0)+KEEP_DAYS)));   // 읽은 메일 14일, 안 읽은 메일 28일 뒤 삭제(시상식 결과도), 결정이 남은 메일만 남김
  if(G.news)G.news=G.news.filter(n=>!n.rd||!old(n.y,n.d))}
function dayTick(){
  scoutTick();purgeOld();debtWarn();
  offerFix();if(G.phase==='season'&&!tradeOpen())G.mail.forEach(m=>{if(!m.done&&(m.acts||[]).some(a=>a.k==='tradeAcc'))m.done='무효(트레이드 마감)'});   // 마감이 지난 제안은 닫는다(홈 배지에 남지 않게)
  if(G.phase==='season'){rosterCheck();retPlanTick()}
  fscoutTick();
  const trn0=G.staff?coLv('trn'):2;
  for(const p of Object.values(G.P)){if(p.t<0)continue;
    const trn=p.t===0?trn0:2;   // 트레이너는 우리 선수만 돌본다
    p.cond=cl((p.cond??90)+(isP(p)?FAT.pR+A(p,'sta')*FAT.pRs:FAT.bR+A(p,'sta')*FAT.bRs+FAT.bLo*(100-(p.cond??90))/100)+trn*.3+(dOf(G.day).getDay()===1?FAT.mon:0),0,100);   // 하루 회복
    if(p.inj&&p.inj.d>0){p.inj.d-=1+(R()<.06*(trn-2)?1:0);if(p.inj.d<=0){p.inj=null;if(p.t===0){plog(p,'부상에서 복귀');mail('트레이너실',`${p.nm} 복귀`,pick([`${p.nm}${jo(p.nm,'이','가')} 부상을 털고 돌아왔습니다. 다시 뛸 수 있어요.`,`${p.nm}, 재활 끝! 몸 상태가 좋아 보입니다. 다시 뛸 수 있어요.`,`${p.nm}${jo(p.nm,'이','가')} "빨리 뛰고 싶다"며 훈련장에 돌아왔어요. 다시 뛸 수 있어요.`]),'💪')}}}}
}

// ================= 재정 장부 =================
function fin(k,v){G.fin=G.fin||{};G.fin[k]=(G.fin[k]||0)+v;G.money+=v}
// ---- 팬 열기 (상한 100 유지). 팬당 수입을 늘리고, 자주 떨어지게
// 스폰서 = 10억 + 팬×0.25억 (팬 100 → 35억) · 관중 수요의 팬 몫 = 팬×140명
const FAN={win:1.6,loss:-.6,tie:.2,strk:.4,strkMax:2,blow:-.7,t08:.25,t16:-.1,t22:-.5,decay:.04,floor:30,back:.2,star:-4,rankPen:3,offKeep:.9,spBase:100000,spPer:2500,att:140};
const fanAdd=d=>{G.fans=cl(G.fans+d,5,100)};
// 팀 내 OVR 상위 3명인지 (스타 이탈 판정)
const isStar=p=>G.teams[0].ids.map(i=>G.P[i]).filter(Boolean).sort((a,b)=>ovr(b)-ovr(a)).slice(0,3).includes(p);
const STAD_DEM=.15; // 구장 레벨당 관중 수요 +15%
// 티켓 가격은 보통(1만 2천원) 고정(v0.99.19, 고르는 칸 없앰. 옛 세이브의 G.tix는 무시)
const TICKET=[[.8,'8천원','관중↑ 팬↑'],[1.2,'1만 2천원','보통'],[1.6,'1만 6천원','관중↓ 수입↑ 팬 조금↓'],[2.2,'2만 2천원','관중↓↓ 팬↓']];

// ================= 뉴스 =================
// 결정할 게 없는 소식(기록 달성·연승 기사·시즌 전망)은 메일 대신 뉴스로. 같은 날 같은 제목 뉴스가 이미 있으면 건너뜀
function minfo(from,sub,body,ic){if((G.news||[]).some(x=>x.t===sub&&x.d===G.day&&x.y===G.year))return;news(sub,ic||'📰',null,body)}
function news(t,ic,art,b){G.news=G.news||[];G.nwid=(G.nwid||0)+1;G.news.unshift({id:G.nwid,y:G.year,d:G.day,t,ic:ic||'📰',art:art||null,...(b?{b}:{})});if(G.news.length>40)G.news.length=40}
// ---- 기사: 오버롤 높은 선수(75+) 계약·트레이드는 사진 기사로
const ART_OVR=75;
const snapP=(p,t)=>({id:p.id,nm:p.nm,pos:p.pos,age:p.age,ovr:ovr(p),ap:{...p.ap},pit:isP(p),cat:p.pos==='C',t,num:p.num,flag:p.flag||'',fg:!!p.foreign});
function signArt(p,t,sal,yrs,bonus){if(ovr(p)<ART_OVR||t<0)return false;const fg=!!p.foreign,from=p.prevT>=0&&p.prevT!==t?TEAMS[p.prevT].ab:fg?'해외':'';
  news(`[${fg?'외국인':'FA'}] ${TEAMS[t].ab}, ${p.nm} 영입 — ${yrs}년 연봉 ${won(sal)}`,'📸',{k:fg?'fgn':'sign',pl:snapP(p,t),t,yrs,sal,bonus:bonus??(fg?Math.round(sal*.3/100)*100:faBonus(sal,yrs,p)),from});return true}
// 사진 없는 트레이드 기사 본문 (사진 기사 artBody와 같은 내용, 글자만)
function tradeTxt(ta,tb,aIds,bIds){const L=ids=>ids.map(i=>G.P[i]).filter(Boolean).map(p=>`${p.nm}(${PNAME[p.pos]}, ${p.age}세, 오버롤 ${Math.round(ovr(p))})`).join(', '),A=TEAMS[ta].nm,B=TEAMS[tb].nm;
  return `${A}${jo(A,'과','와')} ${B}${jo(B,'이','가')} 트레이드에 합의했습니다.\n\n➡️ ${TEAMS[tb].ab} 유니폼: ${L(aIds)}\n➡️ ${TEAMS[ta].ab} 유니폼: ${L(bIds)}`}
function tradeArt(ta,tb,aIds,bIds){const A=aIds.map(i=>G.P[i]).filter(Boolean),B=bIds.map(i=>G.P[i]).filter(Boolean);if(![...A,...B].some(p=>ovr(p)>=ART_OVR))return null;
  return {k:'trade',ta,tb,a:A.map(p=>snapP(p,tb)),b:B.map(p=>snapP(p,ta))}}
function roundNews(r){
  const rd=G.sched[r];
  rd.ms.forEach(m=>{const a=m.res.a,h=m.res.h,w=a>h?m.a:m.h,l=a>h?m.h:m.a,diff=Math.abs(a-h);
    if(diff>=10)news(`${TEAMS[w].ab}, ${TEAMS[l].ab}에 ${Math.max(a,h)}-${Math.min(a,h)} 대승`,'💥');
  });
  const t=table();if(G.round>5&&G.lastTop!=null&&t[0].t!==G.lastTop)news(`순위 변동! ${TEAMS[t[0].t].nm}, 1위 등극`,'🏆');G.lastTop=t[0].t;
  G.teams.forEach(tm=>{const f=tm.form;if(f.length>=6&&f.slice(-6).every(x=>x==='W')&&f[f.length-7]!=='W')news(`${TEAMS[tm.t].nm}, 6연승 질주`,'🔥');
    if(f.length>=6&&f.slice(-6).every(x=>x==='L')&&f[f.length-7]!=='L')news(`${TEAMS[tm.t].nm}, 6연패 늪`,'🌧️')});
  for(const p of Object.values(G.P)){if(p.t<1)continue;const hr=p.s.hr||0;
    for(const n of[30,50])if(hr>=n&&!p.ms[G.year+'nhr'+n]){p.ms[G.year+'nhr'+n]=1;news(`${TEAMS[p.t].ab} ${p.nm}, 시즌 ${n}호 홈런`,'💣')}
    if((p.s.w||0)>=12&&!p.ms[G.year+'nw12']){p.ms[G.year+'nw12']=1;news(`${TEAMS[p.t].ab} ${p.nm}, 시즌 12승 돌파`,'⚾')}}
}

// ================= 트레이드 =================
// 트레이드 가치: 나이에 따라 잠재력을 반영한 '기대 능력치'를 만들고, 능력치가 오를수록 가치가 가파르게(지수적으로) 오른다.
// 30대부터는 나이 배율로 가치가 크게 떨어진다.
const PV_POTW=a=>a<=21?.7:a<=24?.55:a<=27?.35:a<=29?.1:0;
const PV_AGE=a=>a<=31?1:[.93,.86,.78,.69,.59,.48,.37,.27,.18,.12][a-32]??.1;   // 32세부터 완만하게 하락, 급락 구간 35~38세
function pvalOld(p){const o=ovr(p);let v=o*o/50+Math.max(0,p.pot-o)*(p.age<=24?1.1:.35)-Math.max(0,p.age-31)*3.5;if(injured(p))v*=.8;return Math.max(1,Math.round(v))}
function pval(p){const o=ovr(p),eff=o+Math.max(0,p.pot-o)*PV_POTW(p.age);let v=100*Math.exp((eff-63)/13)*PV_AGE(p.age);if(injured(p))v*=.8;return Math.max(1,Math.round(v))}
const TR_PREM=1.03,TR_NEED=1.15;   // 트레이드: 상대가 요구하는 웃돈, 약한 포지션을 채워 줄 때 보너스
const posGrp=p=>p.pos==='CL'?'RP':p.pos;
// 상대 팀의 가장 약한 포지션 3곳 (데려갈 선수 ex는 빼고 계산, 난수 없음). 야수는 그 포지션 1등, SP는 4번째, RP는 3번째 투수 OVR 기준
function aiWeak(t,ex,k=3){const ps=G.teams[t].ids.filter(i=>i!==ex).map(i=>G.P[i]).filter(Boolean),cand=['C','1B','2B','3B','SS','LF','CF','RF','SP','RP'];
  const sc=pos=>{const m=ps.filter(p=>posGrp(p)===pos).map(ovr).sort((a,b)=>b-a);return pos==='SP'?(m[3]??40):pos==='RP'?(m[2]??40):(m[0]??40)};
  return cand.map(x=>[x,sc(x)]).sort((a,b)=>a[1]-b[1]).slice(0,k).map(x=>x[0])}
const TDL=()=>SFR(30/42),tdlD=()=>fD(G.sched[TDL()-1].day);   // 트레이드 마감: 이 번째 경기를 치르면 닫힘 / 그 경기 날짜
const tradeOpen=()=>G.phase==='off'?(G.off.step>=1&&G.off.step<=4):G.round<TDL();
function tradeEval(tid,give){
  const tgt=G.P[tid];if(!tgt)return {ok:false,r:0,weak:[]};
  // 원하는 가치 = 대상 가치 × 프리미엄(1.03)
  // 주는 가치 = Σ(선수 가치 × 계열 배수(같으면 1, 다르면 0.85) × 필요 포지션 배수(상대 약점이면 1.15)) × (1 − 0.06×(인원−1))
  const weak=aiWeak(tgt.t,tid),want=pval(tgt)*TR_PREM,got=give.reduce((a,id)=>{const p=G.P[id];return a+pval(p)*(p.pos===tgt.pos||isP(p)===isP(tgt)?1:.85)*(weak.includes(posGrp(p))?TR_NEED:1)},0)*(1-.06*Math.max(0,give.length-1));
  return {ok:got>=want,r:got/want,want,got,weak};
}
function doTrade(tid,give){
  const tgt=G.P[tid];if(!tgt||tgt.t<1||give.some(i=>!G.P[i]||G.P[i].t!==0))return '이미 팀을 옮긴 선수예요. 다시 골라 주세요.';
  const ot=tgt.t;
  if(!tradeOpen())return '지금은 트레이드 기간이 아니에요.';
  if(!give.length)return '보낼 선수를 골라 주세요.';if(give.length>3)return '한 번에 보낼 수 있는 선수는 최대 3명이에요.';
  if(tgt.foreign||give.some(i=>G.P[i].foreign))return '외국인 선수는 트레이드할 수 없어요.';
  if(give.some(i=>retiring(G.P[i])))return '은퇴를 예고한 선수는 트레이드할 수 없어요.';
  if(give.some(i=>relYrs(G.P[i])<=0))return '계약이 끝난 선수예요. 먼저 재계약해 주세요.';
  if(relYrs(tgt)<=0)return `${tgt.nm}${jo(tgt.nm,'은','는')} 올해로 계약이 끝나는 선수예요.`;
  if(retOff(tgt))return `${tgt.nm}${jo(tgt.nm,'은','는')} 은퇴를 예고한 선수예요.`;
  {const addS=capCounted(tgt)?tgt.sal:0;if(!capOk(addS,give))return capMsg(addS-give.reduce((a,i)=>a+(capCounted(G.P[i])?nowSal(G.P[i]):0),0))}
  if(G.phase!=='off'){const f=fewMsg(give,[tid]);if(f)return f}
  const ev=tradeEval(tid,give);
  if(!ev.ok)return `${TEAMS[ot].ab}: "그 조건으론 어렵겠네요."`;
  tradeDo(tid,give);save();return `✅ 트레이드 성사! ${tgt.nm}${jo(tgt.nm,'이','가')} ${CK()}에 합류했어요.`;
}
// 우리 선수나 상대 선수가 팀을 떠난 트레이드 제안은 닫는다
function offerFix(){G.mail.forEach(m=>{const a=!m.done&&(m.acts||[]).find(a=>a.k==='tradeAcc');if(!a)return;const o=G.P[a.pid2],p=G.P[a.pid];if(!o||o.t!==0||!p||p.t<1||!m.from.startsWith(TEAMS[p.t].nm))m.done='무효(선수 이동됨)'})}
// 선수 맞바꾸기(이적 센터·메일 수락 공통)
function tradeDo(tid,give){
  const tgt=G.P[tid],ot=tgt.t,oteam=G.teams[ot],us=G.teams[0];
  const starOut=give.filter(i=>isStar(G.P[i])).length;if(starOut)fanAdd(FAN.star*starOut);
  give.forEach(i=>leaveUs(G.P[i]));us.ids=us.ids.filter(i=>!give.includes(i));oteam.ids=oteam.ids.filter(i=>i!==tid);
  give.forEach(id=>{const p=G.P[id];knowOwn(p);p.t=ot;p.num=freeNum(oteam);oteam.ids.push(id);p.kn=60;plog(p,`${TEAMS[ot].nm}로 트레이드`);p.prom=0});
  tgt.t=0;tgt.num=freeNum(us);us.ids.push(tid);tgt.kn=100;joinUs(tgt);tgt.mor=cl(tgt.mor+5,0,100);plog(tgt,`트레이드로 ${CK()} 합류`);tgt.tf='bal';
  aiTrim(oteam,give);offerFix();autoTeam(oteam);fixLineups();G.tradeShock=(G.tradeShock||0)+3*give.length;calcChem();
  const names=give.map(i=>G.P[i].nm).join(', ');
  mail('단장실',`트레이드 성사: ${tgt.nm} 영입`,`${TEAMS[ot].nm}에 ${names}${jo(names,'을','를')} 보내고 ${tgt.nm}(${PNAME[tgt.pos]}, ${tgt.age}세)${jo(tgt.nm,'을','를')} 데려왔습니다.\n\n새 등번호는 ${tgt.num}번이에요. 라인업을 확인해 주세요.${starOut?`\n\n팀의 간판선수를 보내서 팬들이 서운해해요. (팬 열기 ${FAN.star*starOut})`:''}`,'🔁');
  {const art=tradeArt(0,ot,give,[tid]);news(`[트레이드] ${CK()} ${names} ↔ ${TEAMS[ot].ab} ${tgt.nm}`,art?'📸':'🔁',art,art?null:tradeTxt(0,ot,give,[tid]))}
}
function aiOffer(){
  if(G.phase!=='season'||G.round<SFR(5/42)||!tradeOpen()||R()>.22*SK())return;
  const ok=p=>!p.foreign&&!p.tmp,ours=G.teams[0].ids.map(i=>G.P[i]).filter(p=>ok(p)&&!injured(p)&&!retiring(p)&&ovr(p)>=58).sort(()=>R()-.5)[0];if(!ours)return;
  const t=ri(1,G.teams.length-1),cands=G.teams[t].ids.map(i=>G.P[i]).filter(p=>ok(p)&&!injured(p)&&pval(p)>=pval(ours)*.9&&pval(p)<=pval(ours)*1.5);
  const pk=cands.sort(()=>R()-.5)[0];if(!pk)return;
  mail(`${TEAMS[t].nm} 단장`,`트레이드 제안: ${ours.nm} ↔ ${pk.nm}`,`안녕하세요, ${TEAMS[t].nm}입니다.\n\n귀 구단의 ${ours.nm}(${PNAME[ours.pos]}, ${ours.age}세)${jo(ours.nm,'을','를')} 원합니다. 대신 저희 ${pk.nm}(${PNAME[pk.pos]}, ${pk.age}세, 종합 약 ${Math.round(ovrView(pk))})${jo(pk.nm,'을','를')} 드리고 싶어요.\n\n트레이드 마감이 ${tdlD()}이니 그 전에 답 주시면 고맙겠습니다.`,'📨',
    [{lb:'제안 수락',k:'tradeAcc',pid:pk.id,pid2:ours.id},{lb:'거절',k:'tradeNo',pid:pk.id,pid2:ours.id}]);
}
// AI끼리 트레이드: 시즌 중 트레이드 기간에 주마다 AIT_N번, 한 번에 AIT_P 확률로 시도.
// A팀 약한 포지션(aiWeak 하위 AIT_K곳)의 선수를 B팀(그 포지션 2명 이상)에서 데려오고, A팀이 그 포지션에서 약해지지 않는 선수를 보냄. 가치 비율 pval(준 선수)÷pval(받은 선수) = 0.9~1.15.
// 연봉: 늘어나는 쪽은 트레이드 뒤 국내 연봉 ≤ max(캡, 지금 연봉) + AIT_SAL(1억) — 이미 캡을 넘긴 팀이 많아서
const AIT_N=2,AIT_P=.35,AIT_R=[.9,1.15],AIT_SAL=10000,AIT_K=5;
function aiTrade(){if(G.phase!=='season'||G.round<SFR(5/42)||!tradeOpen())return;for(let k=0;k<AIT_N;k++)if(R()<AIT_P)aiTrade1()}
const payOk=(t,d)=>d<=0||aiPay(t)+d<=Math.max(aiCap(t),aiPay(t))+AIT_SAL;
function aiTrade1(){
  const n=G.teams.length;if(n<3)return;const a=ri(1,n-1);let b=ri(1,n-2);if(b>=a)b++;
  const ok=p=>p&&!p.foreign&&!p.tmp&&!injured(p)&&ovr(p)>=58,P=t=>G.teams[t].ids.map(i=>G.P[i]).filter(ok);
  const wA=aiWeak(a,null,AIT_K);
  for(const c of P(b).filter(c=>wA.includes(posGrp(c))&&G.teams[b].ids.filter(i=>G.P[i]&&posGrp(G.P[i])===posGrp(c)).length>=2).sort(()=>R()-.5)){
    const vc=pval(c),wB=aiWeak(b,c.id);
    const gs=P(a).filter(g=>{const r=pval(g)/vc;return r>=AIT_R[0]&&r<=AIT_R[1]&&!aiWeak(a,g.id).includes(posGrp(g))&&payOk(a,c.sal-g.sal)&&payOk(b,g.sal-c.sal)});
    if(!gs.length)continue;
    const g=gs.sort((x,y)=>(wB.includes(posGrp(y))-wB.includes(posGrp(x)))||R()-.5)[0],ta=G.teams[a],tb=G.teams[b];
    ta.ids=ta.ids.filter(i=>i!==g.id);tb.ids=tb.ids.filter(i=>i!==c.id);
    g.t=b;g.num=freeNum(tb);tb.ids.push(g.id);g.cy=0;plog(g,`${TEAMS[b].nm}로 트레이드`);
    c.t=a;c.num=freeNum(ta);ta.ids.push(c.id);c.cy=0;plog(c,`${TEAMS[a].nm}로 트레이드`);
    offerFix();autoTeam(ta);autoTeam(tb);
    {const art=tradeArt(a,b,[g.id],[c.id]);news(`[트레이드] ${TEAMS[a].ab} ${g.nm} ↔ ${TEAMS[b].ab} ${c.nm}`,art?'📸':'🔁',art,art?null:tradeTxt(a,b,[g.id],[c.id]))}
    return true}
}
// ================= 연장계약 =================
// 프랜차이즈 스타: 지금 구단과 재계약·연장 연봉 ×0.85, 우리 팀이면 사기와 상관없이 재계약 의사, AI 구단은 98% 잔류
const FRAN_K=.85,frK=p=>has(p,'프랜차이즈 스타')?FRAN_K:1;
const askFr=(p,m=1)=>Math.max(3000,Math.round(askSal(p)*frK(p)*m/100)*100);   // 할인해도 최저 연봉 3,000만
const nowSal=p=>p.ps||p.sal;   // 올해 나갈 연봉. ps: 연장계약으로 내년부터 연봉이 내려가는 선수의 올해 연봉(시즌이 끝나면 지움)
function extendAsk(p,yrs){return askFr(p,1+.04*yrs)}   // 나이 할인은 askSal에 들어 있음
function extend(id,yrs){
  const p=G.P[id];if(!p||p.t!==0)return '';
  if(retiring(p))return '은퇴를 예고한 선수와는 연장계약을 할 수 없어요.';
  if(p.extTried===G.year)return `${p.nm}${jo(p.nm,'은','는')} 올해 이미 협상했어요. 시즌이 끝나면 다시 이야기해요.`;
  if(capCounted(p)&&!capOk(extendAsk(p,yrs),[p.id]))return capMsg(extendAsk(p,yrs)-p.sal);
  p.extTried=G.year;const ask=extendAsk(p,yrs),ok=R()<cl(.25+p.mor/100*.85-(p.age<=26&&p.pot-ovr(p)>10?.15:0),.05,.97);
  if(!ok){p.mor=cl(p.mor-3,0,100);save();return `❌ ${p.nm}: "지금은 FA 시장에 나가 보고 싶어요."`}
  if(ask<p.sal&&G.phase!=='off')p.ps=nowSal(p);p.yrs+=yrs;p.sal=ask;p.mor=cl(p.mor+8,0,100);plog(p,`${yrs}년 연장계약 (연봉 ${won(ask)})`);news(`${CK()}, ${p.nm}${jo(p.nm,'과','와')} ${yrs}년 연장계약`,'✍️');save();
  return `✅ ${p.nm} 연장계약! ${yrs}년 추가, 연봉 ${won(ask)}`;
}

// ================= 팀 케미 =================
// 팀 케미: 기본 45에서 아래 요소를 더한다. 최근 10경기·연승연패·부상·기복 때문에 시즌 중에 오르내린다
function calcChem(){
  const tm=G.teams[0],ps=tm.ids.map(i=>G.P[i]).filter(Boolean);if(!ps.length)return 50;
  const mor=ps.reduce((a,p)=>a+(p.mor??60),0)/ps.length;
  const leaders=ps.filter(p=>has(p,'리더')||A(p,'ldr')>=16).length,makers=ps.filter(p=>has(p,'분위기 메이커')).length;
  const lu=tm.lu.map(x=>G.P[x.id]).filter(Boolean),stable=lu.filter(p=>p.cy>=1).length/Math.max(1,lu.length);
  const f=tm.form,w10=f.slice(-10),wins=w10.filter(x=>x==='W').length;
  let st=0;for(let k=f.length-1;k>=0&&f[k]===f[f.length-1];k--)st++;const sk=f.length&&st>=3?(f[f.length-1]==='W'?1:-1)*Math.min(8,(st-2)*2):0;
  const top=[...ps].sort((a,b)=>ovr(b)-ovr(a)).slice(0,12),inj=top.filter(injured).length;
  G.chemMood=cl((G.chemMood||0)*.9+(R()-.5)*3,-6,6);
  const parts={사기:Math.round((mor-65)*.5),리더:Math.min(5,leaders*2),'분위기 메이커':Math.min(3,Math.round(makers*1.5)),'팀 적응도':Math.round((stable-.7)*15),
    '최근 10경기':w10.length>=4?Math.round((wins-w10.length/2)*2.5):0,[sk>=0?'연승':'연패']:sk<0&&makers?Math.round(sk/2):sk,'부상 공백':-Math.min(8,inj*2),'분위기 기복':Math.round(G.chemMood),'트레이드 여파':-Math.round(G.tradeShock||0)};
  const v=cl(Math.round(45+Object.values(parts).reduce((a,b)=>a+b,0)),0,100);
  G.chem=v;G.chemParts=parts;return v;
}
// 인게임 명예의 전당 헌액(hofCheck·G.hof)은 v0.97.69에서 없앰 — 처음 화면 명예의 전당(영구결번 레전드)만 남김

// ===== 상점 (유료 재화: 다이아) =====
const SHOP_IT={
  zone:{sd:'고른 1칸 + 무작위 1칸 다시 뽑기',nm:'핫/콜드 존 리롤권',ic:'🎲',gem:100,ds:'내가 고른 한 칸 + 무작위 한 칸, 총 2칸을 다시 뽑아요. 나머지 7칸은 그대로예요.'},
  pot:{sd:'선수 1명의 잠재력을 숫자로 확인',nm:'잠재력 확인권',ic:'🔍',gem:60,ds:'선수 한 명의 정확한 잠재력을 0~100 숫자로 확인해요. 스카우트 오차 없이 확정돼요.'},
  trait:{sd:'특성 전부(0~3개) 새로 뽑기',nm:'특성 리롤권',ic:'🃏',gem:200,ds:'우리 선수의 특성을 전부 새로 뽑아요. 개수(0~3개)도, 무슨 특성인지도 완전 랜덤!'},
  grow:{sd:'8주간 성장 속도 2배',nm:'성장 촉진제',ic:'🧪',gem:80,ds:'우리 선수 한 명의 성장 속도가 8주 동안 2배가 돼요. 겹쳐 쓰면 기간만 8주씩 늘어나요(최대 16주). 잠재력을 넘을 수는 없고, 나이 든 선수의 하락은 막지 못해요.'},
  draft:{sd:'드래프트 후보 10명 다시 뽑기',nm:'드래프트 리롤권',ic:'🔄',gem:200,ds:'올해 드래프트 후보 10명을 새로 뽑아요. 지명이 시작되기 전에만 쓸 수 있어요.'}};
const CASH_PK=[[100,50000,0],[500,250000,10000],[1000,500000,20000]]; // [다이아, 다이아 1개당 500만, 보너스] → 5억 · 25억+1억 · 50억+2억
function buyCash(i){shopInit();const k=CASH_PK[i];if(!k)return;if(G.gem<k[0]){toast('다이아가 부족해요');return}G.gem-=k[0];fin('gem',k[1]+k[2]);toast(`💰 구단 자금 ${won(k[1]+k[2])} 입금!${k[2]?` (보너스 ${won(k[2])} 포함)`:''}`);save()}
const GEM_PK=[[100,'1,500원'],[330,'4,900원'],[550,'7,900원'],[1200,'15,000원'],[3000,'33,000원'],[6500,'66,000원']]; // 다이아 1개 15원 → 큰 묶음일수록 싸게(10.2원)
// 관리자 코드는 출시 때 없앴다. admHash는 구단 id 계산에만 쓴다
const admHash=s=>{let x=2166136261;for(const c of s){x^=c.codePointAt(0);x=Math.imul(x,16777619)>>>0}return x.toString(16)};
function shopInit(){gemBind(G);if(G&&!G.inv){G.gem=G.gem||0;G.inv={zone:0,pot:0,draft:0,trait:0}}if(G&&G.inv&&G.inv.trait==null)G.inv.trait=0;if(G&&G.inv&&G.inv.grow==null)G.inv.grow=0;if(G&&G.mail&&!G.mailFix){const seen=new Set();let mx=Date.now();G.mail.forEach(m=>{while(seen.has(m.id))m.id=++mx;seen.add(m.id)});G.mid=Math.max(G.mid||0,mx);G.mailFix=1}
  if(G&&G.gem==null){G.gem=0;G.inv={zone:0,pot:0,draft:0,trait:0}}}
// 광고 제거: 계정 공통(저장 슬롯과 상관없이 한 번). 광고는 앱 출시 때 넣을 예정이라 지금은 표시만 바뀐다 — 광고 코드는 noAds()를 보고 건너뛸 것
const NOAD_K=SAVE+'_noad',NOAD_PR='4,900원';
function noAds(){try{return localStorage.getItem(NOAD_K)==='1'}catch(e){return false}}
// 앱에서 14세 미만이면 결제 전에 보호자 동의 확인(ui.js parModal)
function buyAsk(id){if(St.native&&isU14()){V.parAsk={id};render()}else St.buy(id)}
function buyNoAd(){if(noAds())return;buyAsk('no_ads')}
function noAdGrant(){try{localStorage.setItem(NOAD_K,'1')}catch(e){}vQ(0,1);toast('🚫 광고 제거 완료');if(G)save()}
// 결제 지급: 같은 거래 id는 한 번만(재시작 때 미확정 거래 재전달 대비). 다이아는 기기 공통(core.js gemPool)이라 슬롯이 안 열려도 바로 넣는다
const TX_K=SAVE+'_txids',GQ_K=SAVE+'_gemq';
function gemGrant(n,tx){let ids=[];try{ids=JSON.parse(localStorage.getItem(TX_K)||'[]')||[]}catch(e){}
  if(tx&&ids.includes(tx))return true;
  const o=gemPool(),fp=o.fp||[],x2=GEM_PK.some(k=>k[0]===n)&&!fp.includes(n);   // 묶음마다 첫 구매 1번은 2배
  if(!gemPut(o.n+n*(x2?2:1),x2?[...fp,n]:fp)){toast('⚠️ 저장 공간이 부족해 다이아를 넣지 못했어요. 공간을 비우고 게임을 다시 켜 주세요');return false}   // false면 거래를 끝내지 않아 스토어가 다시 보내 준다
  if(tx){ids.push(tx);try{localStorage.setItem(TX_K,JSON.stringify(ids.slice(-200)))}catch(e){}}
  toast(x2?`💎 ${n}+${n} 지급 · 첫 구매 2배`:`💎 ${n} 지급`);if(G){shopInit();save()}if(typeof render==='function')render();return true}
// 출석(계정 공통 SAVE+'_att' {d:마지막 받은 날, k:받은 횟수}): 하루 한 번, 7일째마다 큰 보상. 연속이 아니어도 이어짐
const ATT_K=SAVE+'_att',ATT_R=[10,10,10,10,10,10,50],today=()=>new Date().toLocaleDateString('sv');
function attGet(){try{return JSON.parse(localStorage.getItem(ATT_K)||'null')||{d:'',k:0}}catch(e){return {d:'',k:0}}}
function attCan(){return attGet().d!==today()}
function attTake(){const a=attGet();if(a.d===today())return 0;const n=ATT_R[a.k%7];if(!gemPut(gemPool().n+n))return 0;try{localStorage.setItem(ATT_K,JSON.stringify({d:today(),k:a.k+1}))}catch(e){}if(G)save();return n}
// 주간 미션(계정 공통 SAVE+'_wk' {w:그 주 월요일, c:{g 경기,w 승,p 직접 플레이}, got:[받은 번호]})
const WK_K=SAVE+'_wk',WK_M=[['g',10,'경기 10번 하기',10],['w',5,'5번 이기기',15],['p',1,'직접 플레이로 1경기 끝내기',10]];
function wkKey(){const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toLocaleDateString('sv')}
function wkGet(){let o=null;try{o=JSON.parse(localStorage.getItem(WK_K)||'null')}catch(e){}return o&&o.w===wkKey()?o:{w:wkKey(),c:{g:0,w:0,p:0},got:[]}}
function wkCount(g){const o=wkGet(),me=g.t.indexOf(0);o.c.g++;if(me>=0&&g.sc[me]>g.sc[1-me])o.c.w++;if(typeof PL!=='undefined'&&PL&&PL.g===g)o.c.p++;try{localStorage.setItem(WK_K,JSON.stringify(o))}catch(e){}}
function wkTake(i){const o=wkGet(),m=WK_M[i];if(!m||o.got.includes(i)||o.c[m[0]]<m[1])return 0;if(!gemPut(gemPool().n+m[3]))return 0;o.got.push(i);try{localStorage.setItem(WK_K,JSON.stringify(o))}catch(e){}if(G)save();return m[3]}
function gemFlush(){let q=0;try{q=+localStorage.getItem(GQ_K)||0}catch(e){}if(!q||!gemPut(gemPool().n+q))return;try{localStorage.removeItem(GQ_K)}catch(e){}toast(`💎 ${q} 지급`)}   // 예전 대기열(v0.99.17까지)
// 보상형 광고: 하루 횟수는 계정 공통(실제 날짜 기준, 저장 슬롯을 바꿔도 같이 줄어듦). 부상 단축은 부상마다 한 번
const RAD_K=SAVE+'_rad',RADS={gem:{n:5,v:10},grow:{n:1,v:2},inj:{v:7}};
function radGet(){const d=new Date().toLocaleDateString('sv');let o={};try{o=JSON.parse(localStorage.getItem(RAD_K)||'{}')||{}}catch(e){}return o.d===d?o:{d}}
function radLeft(k){return RADS[k].n-(radGet()[k]||0)}
function radCan(k,p){if(k==='inj')return !!(p&&p.t===0&&p.inj&&p.inj.d>1&&!p.inj.ad);if(k==='grow'&&(!p||p.t!==0||(p.boost||0)>=GROW_MAX||p.age>=32))return false;return radLeft(k)>0}
function radGive(k,p){shopInit();if(!radCan(k,p))return;
  if(k==='gem'){G.gem+=RADS.gem.v;toast(`🎬 광고 보상: 💎 ${RADS.gem.v}`)}
  else if(k==='inj'){p.inj.ad=1;p.inj.d=Math.max(1,p.inj.d-RADS.inj.v);plog(p,'광고 보상: 부상 회복 단축');toast(`🎬 ${p.nm} 회복 ${RADS.inj.v}일 단축 · 남은 ${p.inj.d}일`)} // 최소 1일: 복귀 메일은 원래 하루 처리에서 나가게
  else{p.boost=Math.min(GROW_MAX,(p.boost||0)+RADS.grow.v);plog(p,`광고 보상: 성장 촉진 ${RADS.grow.v}주 (남은 ${p.boost}주)`);toast(`🎬 ${p.nm} ${RADS.grow.v}주 동안 성장 ×${GROW_X}`)}
  if(k!=='inj'){const o=radGet();o[k]=(o[k]||0)+1;try{localStorage.setItem(RAD_K,JSON.stringify(o))}catch(e){}}
  save()}
function buyGem(i){const k=GEM_PK[i];if(k)buyAsk('gem_'+k[0])}
// 성장 촉진제: 주간 성장 속도 × 2, 8주(최대 16주까지 연장)
// 확률형 아이템 확률 표시(게임산업법 확률 공개 의무). 코드의 뽑기 규칙을 바꾸면 이 숫자도 같이 고칠 것
// 드래프트: 유소년 아카데미 레벨별 후보 1명의 잠재력 구간 확률(%) [90+, 85~89, 80~84, 70~79, 69 이하] · 10명 중 90+ 1명 이상(%) — proPot 40만 회 측정
// v0.93.1: 신인 선발 잠재력 +2·불펜 −2 반영해 다시 측정(40만 명씩)
// v0.97.27: 잠재력 +1(POT_UP) 반영해 다시 측정(40만 명씩)
const DRAFT_PROB={1:[[0.5,1.3,3.4,28.2,66.6],4.5],2:[[1,3.3,9.2,44.4,42.1],9.6],3:[[1.9,5.3,13.9,56.6,22.2],17.5],4:[[4.2,9.5,21,59.1,6.1],35.2],5:[[8.7,15.9,29.5,45.5,0.4],59.5]};
const GROW_X=2,GROW_W=8,GROW_MAX=16;   // 84경기(14주) 시즌 기준
function useGrow(p){shopInit();if(!p||p.t!==0||G.inv.grow<1)return;if((p.boost||0)>GROW_MAX-GROW_W){toast(`아직 ${p.boost}주 남아 있어요. ${GROW_MAX-GROW_W}주 이하로 남았을 때 쓸 수 있어요`);return}
  if(p.age>=32){toast('32세부터는 성장하지 않아서 쓸 수 없어요');return}
  G.inv.grow--;p.boost=Math.min(GROW_MAX,(p.boost||0)+GROW_W);plog(p,`성장 촉진제 사용 (남은 ${p.boost}주)`);toast(`🧪 ${p.nm} 성장 촉진! ${p.boost}주 동안 성장 ×${GROW_X}${p.age>=28?' · 28세 이상은 효과가 작아요':''}`);save()}
function buyItem(k){shopInit();const it=SHOP_IT[k];if(!it)return;if(G.gem<it.gem){toast('다이아가 부족해요');return}G.gem-=it.gem;G.inv[k]++;toast(`${it.ic} ${it.nm} 구매! (보유 ${G.inv[k]}개)`);save()}
function useZone(p,ci){shopInit();if(!p||p.t!==0||G.inv.zone<1||!(ci>=0&&ci<9))return;const arr=isP(p)?p.pz:p.z;if(!arr)return;
  const roll=i=>{const o=arr[i],nv=pick([-2,-1,0,1,2].filter(v=>v!==o));arr[i]=nv;return {i,o,nv}};
  const r2=pick([0,1,2,3,4,5,6,7,8].filter(i=>i!==ci));const A1=roll(ci),A2=roll(r2);G.inv.zone--;V.zoneFx={pid:p.id,cells:[ci,r2],txt:[`🎯 ${ZN[ci]}: ${ZL[A1.o+2]} → ${ZL[A1.nv+2]}`,`🎲 ${ZN[r2]}: ${ZL[A2.o+2]} → ${ZL[A2.nv+2]}`]};save()}   // 결과는 존 칸 아래 줄에(v0.97.37, 토스트 대신)
function usePot(p){shopInit();if(!p||p.potRev||G.inv.pot<1)return;G.inv.pot--;p.potRev=1;toast(`🔍 ${p.nm}의 잠재력: ${p.pot}`);save()}
function canDraftReroll(){return (G.prospects||[]).length>0&&G.prospects.every(id=>G.P[id]&&G.P[id].t===-1)}
function useDraft(){shopInit();if(G.inv.draft<1||!canDraftReroll())return;G.inv.draft--;makeProspects();toast('🔄 드래프트 후보 10명이 새로 뽑혔어요');save()}

function useTrait(p){shopInit();if(!p||p.t!==0||G.inv.trait<1)return;const old=p.tr.slice();
  const r=R(),n=r<.1?0:r<.5?1:r<.8?2:3,nt=[];
  while(nt.length<n)nt.push(pickTrait(p,nt));
  p.tr=nt;knuckleSync(p);G.inv.trait--;traitStat(p);
  const f=a=>a.length?a.join(', '):'없음';V.trFx={pid:p.id,all:1,old:f(old),n:(V.trFx&&V.trFx.pid===p.id?V.trFx.n||0:0)+1};if(nt.some(isLegTr))toast(`🌈 전설 특성 ${nt.filter(isLegTr).join(', ')} 획득!!`);if(nt.some(isRareTr))toast(`✨ 희귀 특성 ${nt.filter(isRareTr).join(', ')} 획득!`);save()}

// ================= 이적 센터: 외국인 선수 제한 & 외국인 스카우팅 =================
const ROS_MIN=26,ROS_MAX=32,AVAIL_MIN=22,BAT_MIN=10,FLIM=3,FS_DAYS=7;
// 외국인 스카우트 파견 3단계: [스카우터 레벨 효과, 비용(만), 이름]
const FS_LV=[[1,1000,'기본 파견'],[3,2000,'숙련 파견'],[5,5000,'최정예 파견']],fsLv=lv=>FS_LV.find(x=>x[0]===lv)||FS_LV[1];
// AI 구단 외국인 스카우팅: 외국인 선수가 빠진 자리만큼 새로 생성
// 오버롤 = 평균 86, 표준편차 3.5인 정규분포에서 뽑되 73~99 밖이면 다시 뽑음 (양 끝 근처는 각 1~2% 정도)
// A등급 1명: 평균 86 · 표준편차 4, 73~99 / B등급 2명: 평균 81 · 표준편차 3.5, 72~90 (범위 밖이면 다시 뽑음)
const AIF={A:{lo:73,hi:99,mu:86,sd:4},B:{lo:72,hi:90,mu:81,sd:3.5}},AIF_NA=1;
function aiFgnOvr(k='A'){const d=AIF[k];for(let j=0;j<50;j++){const v=Math.round(d.mu+d.sd*rn());if(v>=d.lo&&v<=d.hi)return v}return d.mu}
function genAt(t,pos,target,o){let q=target/5,p=null,best=null;
  for(let k=0;k<25;k++){p=genPlayer(t,pos,{...o,q});const d=target-ovr(p);if(!best||Math.abs(d)<Math.abs(target-ovr(best)))best=p;if(Math.abs(d)<=1)break;q+=d/5}
  return best}
function genFgn(t,pos,k){const up=G.hard?HARD_UP:0,d={lo:AIF[k].lo+up,hi:AIF[k].hi+up};let p;for(let j=0;j<6;j++){p=genAt(t,pos,aiFgnOvr(k)+up+(pos==='SP'?1.5:0),{foreign:true,age:ri(25,32)});if(ovr(p)>=d.lo&&ovr(p)<=d.hi)break}p.fgT=k;p.sal=askSal(p);return p}
// 우리 팀 시작 외국인 2명: 실속형(스카우터 Lv.3) 기준 평균 74 · 표준편차 3.5 · 66~84
function userFgnInit(pos){const d=FS_DIST.low;let tg=d.mu;for(let k=0;k<50;k++){const v=Math.round(d.mu+d.sd*rn());if(v>=d.lo&&v<=d.hi){tg=v;break}}
  let p;for(let j=0;j<6;j++){p=genAt(0,pos,tg,{foreign:true,age:ri(25,31)});if(ovr(p)>=d.lo&&ovr(p)<=d.hi)break}p.pot=Math.max(p.pot||0,ovr(p));p.sal=askSal(p);return p}
function aiFgnInit(t,pos,k){return genFgn(t,pos,k)}
// ---- 로스터 유지 (A: 26~32명, B: 시즌 중 가용 22명 미만이면 보충)
function needPosCnt(t){const ps=G.teams[t].ids.map(i=>G.P[i]).filter(p=>p&&!injured(p)),np=ps.filter(isP).length,nb=ps.length-np;
  if(nb>=BAT_MIN&&np<12&&np/Math.max(1,ps.length)<.47)return pick(['SP','RP','RP']);const BP=['C','1B','2B','SS','3B','LF','CF','RF'];
  const cnt=k=>ps.filter(p=>p.pos===k||(k==='C'&&p.pos==='C')).length;return [...BP].sort((a,b)=>cnt(a)-cnt(b)+(R()-.5))[0]}
function cheapPlayer(t,pos){const p=genAt(t,pos,ri(47,57),{age:ri(24,33)});p.sal=3000;p.yrs=1;p.pot=Math.max(ovr(p),p.pot||0);return p}
function aiSignCheap(t,why,tmp){const p=cheapPlayer(-4,needPosCnt(t));G.P[p.id]=p;sign(p,t,3000,1);if(tmp)p.tmp=1;news(`[영입] ${TEAMS[t].ab}, ${why} ${PNAME[p.pos]} ${p.nm} 영입`,'✍️')}
function aiRosterFix(){for(let t=1;t<G.teams.length;t++){const tm=G.teams[t];
  for(let k=0;k<10&&tm.ids.length<ROS_MIN;k++)aiSignCheap(t,'로스터 보강으로');
  aiTrim(tm)}}
// AI 구단이 최대 인원(32명)을 넘으면 여유 있는 자리의 가장 약한 선수부터 방출(keep은 남김)
function aiTrim(tm,keep=[]){while(tm.ids.length>ROS_MAX){const all=tm.ids.map(i=>G.P[i]),nb=all.filter(p=>!isP(p)).length,np=all.length-nb,sp=all.filter(p=>p.pos==='SP').length,c=all.filter(p=>p.pos==='C').length;
  const ok=p=>!p.foreign&&!keep.includes(p.id)&&(isP(p)?(np>12&&(p.pos!=='SP'||sp>5)):(nb>12&&(p.pos!=='C'||c>2)));const w=all.filter(ok).sort((a,b)=>ovr(a)-ovr(b))[0];if(!w)break;
  tm.ids=tm.ids.filter(i=>i!==w.id);w.t=-9;plog(w,`${TEAMS[tm.t].nm}에서 방출`)}}
// 우리 팀 보충 후보 3명 (최저 연봉 3,000만 · 1년)
const isPPos=pos=>pos==='SP'||pos==='RP';
function cheapGen(t0,force){if(!force&&G.cheap&&G.cheap.length)return;(G.cheap||[]).forEach(i=>{if(G.P[i]&&G.P[i].t===-4)delete G.P[i]});
  const n0=needPosCnt(0),ps=[n0,isPPos(n0)?pick(['C','2B','SS','CF','3B']):pick(['SP','RP']),pick(['1B','LF','RF','RP','C'].filter(x=>x!==n0))];
  G.cheap=ps.map(pos=>{const p=cheapPlayer(-4,pos);p.kn=100;G.P[p.id]=p;return p.id})}
function cheapSign(id){const p=G.P[id];if(!p||p.t!==-4)return '';if(G.teams[0].ids.length>=ROS_MAX)return `로스터가 꽉 찼어요(최대 ${ROS_MAX}명).`;
  sign(p,0,3000,1,0,'최저 연봉으로');if(G.phase==='off'&&G.off.step<2)p.yrs++;G.cheap=G.cheap.filter(i=>i!==id);fixLineups();save();return `✅ ${p.nm} 영입! (1년 · ${won(3000)})`}
function rosterCheck(){
  // 임시 영입 선수: 부상자가 돌아와 임시 선수 없이도 가용 인원이 충분하면 바로 내보냄
  for(let t=1;t<G.teams.length;t++){const tm=G.teams[t],ps=tm.ids.map(i=>G.P[i]).filter(Boolean),tmp=ps.filter(p=>p.tmp);if(!tmp.length)continue;
    let total=ps.filter(p=>!injured(p)).length,bat=ps.filter(p=>!injured(p)&&!isP(p)).length,cut=0;
    for(const p of tmp){if(total-1<AVAIL_MIN)break;if(!isP(p)&&!injured(p)&&--bat<BAT_MIN){bat++;continue}tm.ids=tm.ids.filter(i=>i!==p.id);p.t=-9;p.tmp=0;plog(p,`${TEAMS[t].nm}에서 임시 계약 종료`);total--;cut++}
    if(cut)autoTeam(tm)}
  for(let t=0;t<G.teams.length;t++){const tm=G.teams[t],fit=tm.ids.map(i=>G.P[i]).filter(p=>p&&!injured(p)),av=fit.length,nb=fit.filter(p=>!isP(p)).length;
  if(av>=AVAIL_MIN&&nb>=BAT_MIN)continue;
  if(t>0){if(tm.ids.length>=ROS_MAX&&nb<BAT_MIN){const ps=tm.ids.map(i=>G.P[i]).filter(p=>p&&isP(p)&&p.pos!=='SP'&&!p.foreign).sort((a,b)=>ovr(a)-ovr(b)),w=ps.length>7&&ps[0];if(w){tm.ids=tm.ids.filter(i=>i!==w.id);w.t=-9;plog(w,`${TEAMS[t].nm}에서 방출`);autoTeam(tm)}}   // 꽉 찬 명단에 타자가 모자라면 남는 불펜 자리를 비운다
    if(tm.ids.length<ROS_MAX)aiSignCheap(t,'부상 공백을 메우려 임시로',1)}
  else if(!G.cheapAlert||G.day-G.cheapAlert>=7){G.cheapAlert=G.day;cheapGen(0,true);mail('단장실',pick(['뛸 수 있는 선수가 부족해요','엔트리가 비어 갑니다']),`부상자를 빼면 출전 가능한 ${av<AVAIL_MIN?`선수가 ${av}명뿐이에요 (최소 ${AVAIL_MIN}`:`타자가 ${nb}명뿐이에요 (최소 ${BAT_MIN}`}명 권장).\n\n이적 → FA 시장에서 최저 연봉(${won(3000)}, 1년) 선수 3명을 바로 영입할 수 있어요.`,'🩹')}}}
function aiNeedPos(t){const ps=G.teams[t].ids.map(i=>G.P[i]).filter(Boolean),cand=[...BAT_POS.slice(2,9),'SP','SP'];
  const sc=pos=>{const m=ps.filter(p=>p.pos===pos||(pos==='SP'&&p.pos==='SP')).map(ovr).sort((a,b)=>b-a);return pos==='SP'?(m[3]??40):(m[0]??40)};
  return [...cand].sort((a,b)=>sc(a)-sc(b)+(R()-.5)*6)[0]}
// v0.97.63: A등급은 꼬리표(fgT)가 아니라 지금 OVR로 판단(`AIF_AQ` 이상). 에이스급이 없고 외국인이 꽉 찼으면 가장 약한 외국인을 내보내고 A등급을 새로 뽑음
const AIF_AQ=84;
function aiForeignFill(){for(let t=1;t<G.teams.length;t++){const tm=G.teams[t],fa0=tm.ids.map(i=>G.P[i]).filter(p=>p&&p.foreign);
  if(fa0.length>=FLIM&&fa0.filter(p=>ovr(p)>=AIF_AQ).length<AIF_NA){const w=fa0.sort((a,b)=>ovr(a)-ovr(b))[0];tm.ids=tm.ids.filter(i=>i!==w.id);w.t=-9;plog(w,`${TEAMS[t].nm}에서 방출`);news(`[외국인] ${TEAMS[t].ab}, ${w.nm}(${PNAME[w.pos]}) 방출 — 새 에이스를 찾는다`,'🌏')}
  for(let k=0;k<4&&fCount(t)<FLIM;k++){const fa=tm.ids.map(i=>G.P[i]).filter(p=>p&&p.foreign),nA=fa.filter(p=>ovr(p)>=AIF_AQ).length,kind=nA<AIF_NA?'A':'B';
    const room=AIF_CAP-aiPayF(t),pos=aiNeedPos(t);let p=null;for(let j=0;j<10;j++){const q=genFgn(-3,pos,kind);if(q.sal<=room){p=q;break}if(!p||q.sal<p.sal)p=q}
    p.sal=Math.max(3000,Math.min(p.sal,room));p.kn=ri(8,30);G.P[p.id]=p;sign(p,t,p.sal,ri(1,2));if(!p.artDone)news(`[외국인] ${TEAMS[t].ab}, 새 외국인 ${PNAME[p.pos]} ${p.nm} 영입`,'🌏')}}}
const fCount=t=>G.teams[t].ids.filter(i=>G.P[i]&&G.P[i].foreign).length;
// 우리 팀 외국인 스카우팅: 스카우터 Lv.3 기준 실속형 74 · 주전급 81 · 에이스급 85, 레벨 1당 평균 ±2 (범위도 함께 이동, 최대 99)
const FS_DIST={low:{mu:74,sd:3.5,lo:66,hi:84},mid:{mu:81,sd:3.5,lo:72,hi:90},high:{mu:85,sd:4,lo:75,hi:97}};
function fsDist(tier,lv){const b=FS_DIST[tier],sh=((lv||3)-3)*2;return {mu:b.mu+sh,sd:b.sd,lo:b.lo+sh,hi:Math.min(99,b.hi+sh)}}
const FS_POS={C:'포수','1B':'1루수','2B':'2루수','3B':'3루수',SS:'유격수',LF:'좌익수',CF:'중견수',RF:'우익수',SP:'선발 투수',RP:'불펜 투수'};
const FS_TIER={low:['실속형','연봉 부담 적은 선수 위주',11.0],mid:['주전급','바로 주전으로 뛸 선수',12.3],high:['에이스급','최고 수준, 몸값도 최고',13.6]};
function fsInit(){if(!G.fs)G.fs={req:null,cands:[]}}
function fsRequest(pos,tier,lv){fsInit();const [L,fee,nm]=fsLv(lv);if(G.fs.req)return '이미 스카우트가 출장 중이에요.';if(G.money<fee)return '운영 자금이 부족해요.';
  fin('staff',-fee);G.fs.cands.forEach(id=>{if(G.P[id]&&G.P[id].t===-3)delete G.P[id]});G.fs.cands=[];
  G.fs.req={pos,tier,lv:L,day:G.day,ready:G.phase==='off'?G.day:G.day+FS_DAYS,off:G.phase==='off'};if(G.phase==='off')fscoutTick();save();
  return `🔭 ${nm} 스카우트가 ${FS_POS[pos]} (${FS_TIER[tier][0]}) 찾으러 떠났어요. ${G.phase==='off'?'바로':FS_DAYS+'일 뒤'} 리포트가 도착해요.`}
function fsReport(p){const keys=isP(p)?Object.keys(PA):['con','pow','eye','spd','rng','fld','arm'],nm=isP(p)?PA:BA;
  const ks=keys.map(k=>[k,p.a[k]]).sort((a,b)=>b[1]-a[1]),hi=ks.slice(0,2).map(x=>nm[x[0]]),lo=nm[ks[ks.length-1][0]];
  const o=ovr(p),gap=p.pot-o,verdict=o>=88?'리그를 지배할 수 있는 선수':o>=78?'바로 중심 타선·로테이션에 들어갈 선수':o>=68?'주전으로 쏠쏠하게 쓸 선수':'기대치를 낮춰야 할 선수';
  const extra=[p.age<=26&&gap>=6?'아직 성장 여지가 보여요':'',p.age>=31?'나이가 있어 길게 보긴 어려워요':'',p.tr.length?`특성: ${p.tr.join(', ')}`:''].filter(Boolean).join(' · ');
  return `강점은 ${hi.join('·')}, 약점은 ${lo}. ${verdict}입니다.${extra?' '+extra+'.':''}`}
function fscoutTick(){fsInit();const r=G.fs.req;if(!r||(G.day<r.ready&&r.ready<=G.day+9))return;   // 9일보다 먼 날짜는 지난 시즌에 보낸 것(예전 저장) → 바로
  const n=3,d=fsDist(r.tier,r.lv);
  for(let i=0;i<n;i++){let p;const tg=(()=>{for(let k=0;k<50;k++){const v=Math.round(d.mu+d.sd*rn());if(v>=d.lo&&v<=d.hi)return v}return d.mu})();for(let j=0;j<6;j++){p=genAt(-3,r.pos,tg,{foreign:true,age:ri(24,32)});if(ovr(p)>=d.lo&&ovr(p)<=d.hi)break}p.kn=30;scoutReveal(p,true,r.lv||3);const m=1.3+R()*.4;p.ask=Math.round(askSal(p)/100)*100;p.askY=ri(1,2);p.fee=Math.round(p.ask*((m-1)*p.askY+.3*m)/100)*100;p.rep=fsReport(p);G.P[p.id]=p;G.fs.cands.push(p.id)}
  G.fs.req=null;mail('해외 스카우트 팀','외국인 선수 스카우팅 리포트 도착',`${FS_POS[r.pos]} 후보 ${n}명을 찾아왔습니다. 이적 → 외국인에서 리포트를 확인하고 계약해 주세요.`,'🔭')}
// 외국인 후보를 지금 영입할 수 없는 이유(되면 '') — 리포트 카드에 바로 보여 줌
// 외국인 계약금(v0.97.30): 연봉은 기준 연봉 그대로, 예전 웃돈(배율 m 1.3~1.7)은 계약금으로 = 연봉×((m−1)×연수 + 0.3×m) → 계약 기간 총액은 예전과 같음. 옛 후보는 p.fee 없음 → 연봉의 30%
const fsFee=p=>p.fee??Math.round(p.ask*.3);
function fsWhy(p){
  if(G.phase==='post')return '포스트시즌 중에는 새 외국인 선수와 계약할 수 없어요. 시즌이 끝나면 계약해 주세요.';   // 연봉이 바로 나가고 1년 계약은 곧 끝나므로
  if(fCount(0)>=FLIM)return `외국인 선수는 최대 ${FLIM}명까지예요. 먼저 기존 외국인 선수를 방출해 주세요.`;
  if(G.teams[0].ids.length>=ROS_MAX)return `로스터가 꽉 찼어요(최대 ${ROS_MAX}명). 먼저 선수를 방출해 주세요.`;
  if(!capOk(p.ask))return `샐러리캡이 ${won(payroll()+p.ask-capNow())} 모자라요. 지금 연봉 합계 ${won(payroll())} + 이 선수 ${won(p.ask)} = ${won(payroll()+p.ask)}, 캡 ${won(capNow())}. 위에서 캡을 늘리거나 선수를 방출해 주세요.`;
  const fee=fsFee(p);if(G.money<fee)return `계약금이 ${won(fee-G.money)} 모자라요 (필요 ${won(fee)}, 운영 자금 ${won(G.money)}).`;
  return ''}
function fsSign(id){fsInit();const p=G.P[id];if(!p||p.t!==-3)return '';
  const why=fsWhy(p);if(why)return why;const fee=fsFee(p);
  p.t=-2;G.fa=G.fa||[];sign(p,0,p.ask,p.askY,fee,'해외 스카우트 추천으로');if(G.phase==='off'&&G.off.step<2)p.yrs++;   // 재계약 단계에서 모두 1년씩 줄기 전이라, 계약 기간은 다음 시즌부터 세게
  fin('fa',-fee);G.fs.cands=G.fs.cands.filter(x=>x!==id);
  if(!p.artDone)news(`[영입] ${CK()}, 외국인 ${PNAME[p.pos]} ${p.nm} 영입`,'✈️');fixLineups();save();return `✅ ${p.nm} 영입! (${p.askY}년, 연봉 ${won(p.ask)} · 계약금 ${won(fee)})`}
// 방출 비용 = 연봉 × 50% × 남은 계약 연수. 결산·은퇴 단계(계약 연수가 줄기 전)에는 이번 시즌 연봉을 이미 냈으므로 1년을 뺀다
const relYrs=p=>Math.max(0,p.yrs-(G.phase==='off'&&G.off.step<2?1:0)),relCost=p=>Math.round(.5*(G.phase==='off'?p.sal*relYrs(p):nowSal(p)*(1+(G.phase==='post'?1:G.round/G.sched.length))+p.sal*(relYrs(p)-1)));   // 남은 계약의 50% + 올해 이미 뛴 만큼은 전부(연봉은 시즌 끝에 나가므로)
// 경기를 치를 최소 인원(타자 10·투수 10)
function fewWhy(){const L=G.teams[0].ids.map(i=>G.P[i]),np=L.filter(isP).length,nb=L.length-np;return nb<BAT_MIN?`타자가 ${nb}명이에요. 최소 ${BAT_MIN}명은 있어야 개막할 수 있어요.`:np<10?`투수가 ${np}명이에요. 최소 10명은 있어야 개막할 수 있어요.`:''}
const fewMsg=(out,inn=[])=>{const L=G.teams[0].ids.filter(i=>!out.includes(i)).concat(inn).map(i=>G.P[i]),np=L.filter(isP).length,n=(a,f)=>a.filter(i=>isP(G.P[i])===f).length;
  return L.length-np<BAT_MIN&&n(out,false)>n(inn,false)?`타자가 ${BAT_MIN}명보다 적으면 경기를 할 수 없어요. 먼저 타자를 데려와 주세요.`:np<10&&n(out,true)>n(inn,true)?'투수가 10명보다 적으면 경기를 할 수 없어요. 먼저 투수를 데려와 주세요.':''};
function releaseP(id){const p=G.P[id];if(!p||p.t!==0)return '';if(retOff(p))return `${p.nm}${jo(p.nm,'은','는')} 은퇴를 예고한 선수예요.`;if(G.phase!=='off'){const f=fewMsg([id]);if(f)return '⚠ '+f}const cost=relCost(p);   // 자금이 모자라도 방출은 된다(잔고가 마이너스로 내려가고 적자 경고 메일이 온다)
  fin('salary',-cost);if(isStar(p))fanAdd(FAN.star);leaveUs(p);const tm=G.teams[0];tm.ids=tm.ids.filter(i=>i!==id);plog(p,`${CK()}에서 방출`);p.t=-9;
  G.mail.forEach(m=>{if(!m.done&&(m.acts||[]).some(a=>/^rn/.test(a.k)&&a.pid===id)){m.done='무효(선수 이동됨)';m.req=0}});
  offerFix();fixLineups();penFill(tm);news(`[방출] ${CK()}, ${p.nm} 방출`,'👋');if(G.money<0)debtWarn(1);save();return `👋 ${p.nm}${jo(p.nm,'을','를')} 방출했어요. 위약금 ${won(cost)}${G.money<0?` · 운영 자금 ${won(G.money)}`:''}`}

// ================= 샐러리캡 (외국인·신인 포함 전체 연봉 합계) =================
const CAP0=800000,AI_CAP0=450000,AIF_CAP=450000,CAP_STEP=50000,CAP_MAX=2000000,AI_CAP_MAX=1000000; // 우리 캡 80억 시작, 상한 200억 (증액 24회, 회당 10억, v0.97.6)
const capNow=()=>CAP0+CAP_STEP*(G.capX||0);
const capCost=()=>100000;
const capCounted=p=>true;
const expPend=p=>p.yrs<=0&&G.phase==='off'&&G.off&&G.off.exp&&G.off.exp.some(e=>e.id===p.id&&e.res!=='재계약');
// AI 구단 샐러리캡(국내 선수만): 45억 + 구단 규모별 2~8회 증액분(5억씩) → 55~85억, 2시즌마다 +5억. 외국인은 별도 한도 45억
const aiCap=t=>Math.min(AI_CAP_MAX+(G.hard?100000:0),AI_CAP0+CAP_STEP*(cl(Math.round((TEAMS[t].str-.93)*55),2,8)+Math.floor(Math.max(0,G.year-2027)/2)+(G.hard?2:0))); // 2시즌마다 5억씩 증액
const aiPay=t=>G.teams[t].ids.map(i=>G.P[i]).filter(p=>p&&p.yrs>0&&!p.foreign).reduce((a,p)=>a+p.sal,0);   // 국내 선수 연봉
const aiPayF=t=>G.teams[t].ids.map(i=>G.P[i]).filter(p=>p&&p.yrs>0&&p.foreign).reduce((a,p)=>a+p.sal,0);
function payroll(ex){return G.teams[0].ids.map(i=>G.P[i]).filter(p=>p&&capCounted(p)&&!expPend(p)&&!(ex||[]).includes(p.id)).reduce((a,p)=>a+nowSal(p),0)}
function capOk(add,ex){return payroll(ex)+add<=capNow()}
const capMsg=add=>`샐러리캡 초과예요 (${won(payroll()+add)} / ${won(capNow())}). 구단 탭이나 이적 센터에서 캡을 늘릴 수 있어요.`;
function buyCap(){if(capNow()>=CAP_MAX)return `샐러리캡은 최대 ${won(CAP_MAX)}까지만 늘릴 수 있어요.`;const c=capCost();if(G.money<c)return `운영 자금이 부족해요 (필요 ${won(c)}).`;fin('facility',-c);G.capX=(G.capX||0)+1;save();return `💰 샐러리캡이 ${won(capNow())}${ro(won(capNow()))} 늘었어요. (비용 ${won(c)})`}

// ================= 포스트시즌 (KBO식: 5위까지 진출) =================
// 와일드카드(4위 1승 어드밴티지, 최대 2경기) → 준PO(5전3선승) → PO(5전3선승) → 한국시리즈(7전4선승)
// 시즌 끝 예상 잔고 = 지금 잔고 + 경기당 수입(입장+승리 보너스, 올해 평균)×남은 경기 − 연봉 합계(시즌 끝 지급) − 남은 경기 코치 연봉 + 지원금(지금 순위·승률로)
function finProj(){if(G.phase!=='season')return null;const me=G.teams[0],gp=me.w+me.l+(me.d||0),left=G.sched.filter(x=>!x.done).length;if(gp<1)return null;
  const f=G.fin||{},inc=Math.round(((f.gate||0)+(f.bonus||0))/gp*left),pay=me.ids.reduce((s,i)=>s+(nowSal(G.P[i])||0),0);
  const pos=table().findIndex(t=>t.ids===me.ids)+1,staff=Math.round(staffSal()/G.sched.length)*left,wp=me.w/Math.max(1,me.w+me.l),sup=SUP_BASE+(SUP_RANK[pos-1]||0)+Math.max(0,Math.round((wp-.5)*SUP_WP));
  return {inc,pay,sup,staff,left,v:G.money+inc-pay-staff+sup}}
const SUP_BASE=50000,SUP_RANK=[100000,70000,50000,30000,20000,0,0,0,0,0],SUP_WP=200000;   // 모기업 지원금 (단위: 만원)
const POST_PRIZE={champ:300000,runner:100000,po:50000,spo:30000,wc:10000};
// 포스트시즌 날짜: 시리즈마다 하루 쉬고 시작해 날마다 한 경기. 하루가 지날 때마다 체력·부상 회복(dayTick)
function dayTo(n){while(G.day<n){G.day++;dayTick()}}
function startPost(){const t=table().slice(0,5).map(x=>x.t);G.phase='post';G.fans0=G.fans;
  G.post={seed:t,stage:0,ser:null,log:[],ours:t.includes(0)?null:'포스트시즌 진출 실패',champ:null,runner:null,prize:0};
  newSeries();G.post.pop=1;mail('픽셀리그 사무국',`${G.year} 포스트시즌 개막`,`정규시즌 상위 5팀이 포스트시즌에 진출했습니다.\n\n${t.map((x,i)=>`${i+1}위 ${TEAMS[x].nm}`).join('\n')}${t.includes(0)?`\n\n🎉 ${CK()} 포스트시즌 진출!`:''}`,'🏆')}
const POST_ST=[['와일드카드',2,1],['준플레이오프',3,0],['플레이오프',3,0],['한국시리즈',4,0]];
function newSeries(){dayTo(G.day+2);const P=G.post,sd=P.seed;let hi,lo;
  if(P.stage===0){hi=sd[3];lo=sd[4]}else{hi=sd[3-P.stage];lo=P.lastWin}
  [hi,lo].forEach(t=>seriesSP(G.teams[t]));
  const [nm,need,adv]=POST_ST[P.stage];P.ser={nm,hi,lo,need,w:[adv,0],games:[]}}
// 다음 포스트시즌 경기 대진 {h,a,gi}. 홈: 1·3·5·7차전(와일드카드는 둘 다) 상위 시드
function postMatch(){const S=G.post&&G.post.ser;if(!S)return null;const gi=S.games.length,h=gi%2===0||S.need===2?S.hi:S.lo;return {h,a:h===S.hi?S.lo:S.hi,gi}}
const postOurs=()=>{const m=G.phase==='post'&&postMatch();return !!m&&(m.h===0||m.a===0)};
// 우리 경기의 대진·끝난 경기 처리: 정규시즌은 일정, 포스트시즌은 시리즈
const curM=()=>G.phase==='post'?postMatch():ourM(roundOn(G.day));
function ourDone(g){if(typeof liveClear==='function')liveClear();wkCount(g);if(G.phase==='post'){postGame(g);save()}else playRound(roundOn(G.day),g)}
function postNext(){const m=postMatch();if(!m)return;const g=newGameSim(m.h,m.a,false);runSim(g);if(g.t.includes(0))wkCount(g);postGame(g)}
function postGame(g){const P=G.post,S=P.ser;if(!S)return;commit(g,1);const home=g.t[1],away=g.t[0],gi=S.games.length;
  let hs=g.sc[1],as=g.sc[0];if(hs===as){if(R()<.5)hs++;else as++}
  const win=hs>as?home:away;S.w[win===S.hi?0:1]++;S.games.push({h:home,a:away,hs,as,win});
  P.last={nm:S.nm,gi,h:home,a:away,hs,as,win,hi:S.hi,lo:S.lo,w:[...S.w],need:S.need,end:false};
  if(S.w[0]>=S.need||S.w[1]>=S.need){const W=S.w[0]>=S.need?S.hi:S.lo,L=W===S.hi?S.lo:S.hi;P.log.push({nm:S.nm,W,L,w:[...S.w]});P.last.end=true;
    news(`[${S.nm}] ${TEAMS[W].ab}, ${TEAMS[L].ab} 꺾고 ${P.stage===3?'우승!':'다음 라운드 진출'} (${Math.max(...S.w)}-${Math.min(...S.w)})`,'🏆');
    if(L===0){const k=['wc','spo','po','runner'][P.stage];P.prize=POST_PRIZE[k];P.ours=`${S.nm} 탈락`+(P.stage===3?' (준우승)':'')}
    if(P.stage===3){P.champ=W;P.runner=L;if(W===0){P.prize=POST_PRIZE.champ;P.ours='🏆 한국시리즈 우승!';G.ksPop=G.year;G.fans=cl(G.fans+15,0,100);G.ksWins=(G.ksWins||0)+1;
        G.teams[0].ids.forEach(i=>{const p=G.P[i];p.mor=cl(p.mor+15,0,100);plog(p,`${G.year} 한국시리즈 우승`)})}
      if(P.prize)fin('bonus',P.prize);
      mail('픽셀리그 사무국',`${G.year} 한국시리즈 결과`,`${TEAMS[W].nm}${jo(TEAMS[W].nm,'이','가')} ${TEAMS[L].nm}${jo(TEAMS[L].nm,'을','를')} ${Math.max(...S.w)}승 ${Math.min(...S.w)}패로 꺾고 우승했습니다!${P.prize?`\n\n${CK()} 포스트시즌 상금: ${won(P.prize)}`:''}`,W===0?'🏆':'⚾');
      P.ser=null;seasonEnd();return}
    P.lastWin=W;P.stage++;newSeries()}
  else dayTo(G.day+1)}
function postAll(){let n=0;while(G.phase==='post'&&n<40){postNext();n++}}

// ================= 스카우터 (레벨 1~5, 연봉을 올려 레벨업) =================
const SC_ERR=[0,26,21,16,12,9],SC_BUST=[0,.1,.06,.03,.01,0],SC_DAYS=[0,5,4,3,3,2],SC_MAN=5,SC_AUTO=3;
function scInit(){if(!G.sc2)G.sc2={lv:3,jobs:[],auto:null,crit:{src:'team',pos:'any',minOvr:65,ageMax:30,maxSal:0},reps:[]};G.sc2.lv=3;G.sc2.crit.src='team';if(G.sc2.crit.minOvr===68)G.sc2.crit.minOvr=65}   // 자동 스카우팅 대상은 다른 구단만(v0.97.28)   // 스카우터는 Lv.3 고정, 연봉 없음(v0.97.5)
function knowOwn(p){p.kn=100;p.sc={est:p.pot,lv:5,y:G.year}}
// 스카우팅 결과: 세부 능력치·특성 공개 + 잠재력 추정 별 (오차 안에서 무작위, 낮은 레벨은 가끔 크게 빗나감)
// 성장 여지가 클수록, 현재 능력치가 낮을수록 더 크게 틀린다 (최대 ±40)
const scErr=(p,lv)=>{const g=Math.max(0,p.pot-ovr(p)),o=ovr(p);return Math.min(40,SC_ERR[lv]*cl((g+2)/20,.15,1.7)*(1+Math.max(0,58-o)/40))};
function scoutReveal(p,silent,lv0){scInit();const lv=lv0||G.sc2.lv,e=scErr(p,lv);let off=(R()-.5)*e;if(R()<SC_BUST[lv]*Math.min(1,e/SC_ERR[lv]*1.5))off=(R()<.5?-1:1)*(e+4+R()*4);
  // 오차 범위 안에서 하나를 무작위로 골라 그 값의 별로만 보여준다
  if(Math.abs(off)<=e)off=(R()*2-1)*e;p.sc={est:Math.round(cl(p.pot+off,ovr(p),99)),lv,y:G.year};p.kn=100}
function scSend(id){scInit();const p=G.P[id];if(!p||p.t===0)return '';const S=G.sc2;
  if(S.jobs.some(j=>j.id===id))return '이미 스카우트가 보고 있는 선수예요.';
  if(p.sc&&p.sc.lv>=S.lv&&p.sc.y===G.year)return '올해 같은 레벨 스카우터가 이미 본 선수예요.';
  if(S.jobs.length>=SC_MAN)return `직접 스카우팅은 동시에 ${SC_MAN}명까지예요.`;
  const off=G.phase==='off';S.jobs.push({id,ready:off?-1:G.day+SC_DAYS[S.lv]});save();
  return `🔭 ${p.nm} 스카우팅 시작 · ${off?'다음 단계에서':SC_DAYS[S.lv]+'일 뒤'} 리포트 도착`}
function scAutoStart(){scInit();const S=G.sc2;if(S.auto)return '자동 스카우팅이 이미 진행 중이에요.';const off=G.phase==='off';S.auto={crit:{...S.crit},ready:off?-1:G.day+SC_DAYS[S.lv]};save();
  return `🤖 자동 스카우팅 시작 · 조건에 맞는 선수 최대 ${SC_AUTO}명 · ${off?'다음 단계에서':SC_DAYS[S.lv]+'일 뒤'} 리포트 도착`}
function scPool(c){const all=Object.values(G.P);let ps=c.src==='fa'?all.filter(p=>p.t===-2):c.src==='draft'?all.filter(p=>p.t===-1):all.filter(p=>p.t>=1);
  return ps.filter(p=>(c.pos==='any'||(c.pos==='P'?isP(p):c.pos==='B'?!isP(p):p.pos===c.pos))&&ovr(p)>=c.minOvr&&p.age<=c.ageMax&&(!c.maxSal||(p.t===-2?p.ask||askSal(p):p.sal)<=c.maxSal)&&!(p.sc&&p.sc.lv>=G.sc2.lv&&p.sc.y===G.year))}
function scoutTick(force){if(!G)return;scInit();const S=G.sc2,due=j=>j.ready===-1?force:G.day>=j.ready||j.ready>G.day+9;   // 9일보다 먼 날짜는 지난 시즌에 보낸 것(예전 저장) → 바로
  const done=S.jobs.filter(due);S.jobs=S.jobs.filter(j=>!due(j));
  done.forEach(j=>{const p=G.P[j.id];if(!p)return;scoutReveal(p);S.reps.unshift({id:p.id,y:G.year,day:G.day,auto:0})});
  if(done.length){const ps=done.map(j=>G.P[j.id]).filter(p=>p&&p.t!==-9);if(ps.length)mail(`스카우터 (Lv.${S.lv})`,`스카우팅 리포트 ${ps.length}건 도착`,ps.map(p=>`· ${p.nm} (${p.t>=0?TEAMS[p.t].ab:p.t===-1?'드래프트 후보':'FA'}, ${PNAME[p.pos]}) — 추정 잠재 ${starTxt(p.sc.est)}${p.tr.length?' · 특성: '+p.tr.join(', '):''}`).join('\n')+'\n\n세부 능력치와 특성이 공개됐어요.','🔭')}
  if(S.auto&&due(S.auto)){const c=S.auto.crit,ps=scPool(c).sort((a,b)=>ovr(b)-ovr(a)).slice(0,SC_AUTO);S.auto=null;
    ps.forEach(p=>{scoutReveal(p);S.reps.unshift({id:p.id,y:G.year,day:G.day,auto:1})});
    mail(`스카우터 (Lv.${S.lv})`,`자동 스카우팅 결과 ${ps.length}명`,ps.length?ps.map(p=>`· ${p.nm} (${p.t>0?TEAMS[p.t].ab:p.t===-1?'드래프트 후보':'FA'}, ${PNAME[p.pos]}, 종합 ${ovr(p)}) — 추정 잠재 ${starTxt(p.sc.est)}`).join('\n'):'조건에 맞는 선수를 찾지 못했어요. 조건을 넓혀 보세요.','🤖')}
  S.reps=S.reps.slice(0,30)}

const starTxt=v=>{const s=st5(v);return '★'.repeat(Math.floor(s))+(s%1?'½':'')};

// ================= 코치진 (레벨 1~5, 연봉을 올려 레벨업) =================
const CO_SAL=[0,3000,8000,20000,35000,60000];   // 코치 연봉(만원) Lv1~5: 0.3억·0.8억·2억·3.5억·6억 (예전의 약 절반)
function staffInit(){scInit();if(!G.staff)return;for(const r in G.staff){const c=G.staff[r];c.st=cl(c.st||2,1,5);c.sal=CO_SAL[c.st]}}
const staffSal=()=>Object.values(G.staff||{}).reduce((a,c)=>a+CO_SAL[c.st],0);
function coachLevel(r,lv){staffInit();const c=G.staff[r];if(!c||lv<1||lv>5)return '';c.st=lv;c.sal=CO_SAL[lv];save();return `${STAFF[r][1]} ${c.nm} Lv.${lv} · 연봉 ${won(CO_SAL[lv])} (경기마다 나눠서 지급)`}

// ================= 하드 모드 =================
// 정규시즌 1위 3회로 해금. 다른 구단 선수 능력치 +4, 이후 AI 선수 생성·신인 품질·AI 샐러리캡 상향
const HARD_UP=4,HARD_PRIZE=500000;   // 하드 모드로 옮기면 축하금 50억
function goHard(){if(!G.hardOk||G.hard)return '';G.hard=1;
  for(const p of Object.values(G.P)){if(p.t<1)continue;for(const k in p.a)p.a[k]=Math.min(AMAX,p.a[k]+HARD_UP);if(p.pt)p.pt.forEach(x=>x.v=Math.min(PTMAX,x.v+HARD_UP));p.pot=Math.min(99,Math.max(p.pot+HARD_UP,ovr(p)))}
  fin('hard',HARD_PRIZE);news('픽셀리그, 전체 수준 상승 — 하드 모드 돌입','🔥');save();return `🔥 하드 모드로 옮겼어요. 축하금 ${won(HARD_PRIZE)}을 받았어요.`}
