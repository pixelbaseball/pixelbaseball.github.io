// ================= 기본 데이터 =================
const TEAMS=[
 {nm:'물빛 개구리즈',ab:'개구리',ic:'개',c1:'#3fbf6b',c2:'#ffe066',str:.88,home:'물빛'},
 {nm:'서해 돌고래즈',ab:'돌고래',ic:'돌',c1:'#2f80ed',c2:'#ffffff',str:1.06,home:'서해'},
 {nm:'은하 혜성즈',ab:'혜성',ic:'혜',c1:'#7b5cd6',c2:'#ffd23f',str:1.08,home:'은하'},
 {nm:'철강 로봇츠',ab:'로봇',ic:'로',c1:'#5b6b7a',c2:'#ff9a5c',str:1.02,home:'철강'},
 {nm:'남풍 여우스',ab:'여우',ic:'여',c1:'#ff7a3d',c2:'#fff3e0',str:.99,home:'남풍'},
 {nm:'백야 부엉이즈',ab:'부엉이',ic:'부',c1:'#2c3e66',c2:'#cfd8ff',str:.97,home:'백야'},
 {nm:'산맥 산양스',ab:'산양',ic:'산',c1:'#8d6e4f',c2:'#f4e2c2',str:.96,home:'산맥'},
 {nm:'화산 도마뱀즈',ab:'도마뱀',ic:'도',c1:'#d64545',c2:'#2b1d12',str:1.01,home:'화산'},
 {nm:'꽃잎 나비즈',ab:'나비',ic:'나',c1:'#e85d9a',c2:'#fff3e0',str:.98,home:'꽃잎'},
 {nm:'청록 거북스',ab:'거북',ic:'거',c1:'#00a3a3',c2:'#ffffff',str:1.0,home:'청록'}
];
// ---- 우리 구단 이름·엠블럼 (새 게임에서 직접 정함). 기본값은 물빛 개구리즈
const CLUB0={home:'물빛',nick:'개구리즈',ab:'개구리',ic:'개',c1:'#3fbf6b',c2:'#ffe066',sh:0};
function applyClub(c){c=Object.assign({},CLUB0,c||{});const T=TEAMS[0];
  Object.assign(T,{home:c.home,nick:c.nick,nm:c.home+' '+c.nick,ab:c.ab,ic:c.ic,c1:c.c1,c2:c.c2,sh:c.sh||0});
  T.mas=c.nick.replace(/즈$/,'')||c.nick;T.park=c.home+' '+T.mas+' 파크';
  teamColorFix();if(typeof clearSprites==='function')clearSprites();for(const c of [typeof avc,typeof sceneC,typeof photoC,typeof mvpC,typeof suitC].every(x=>x==='object')?[avc,sceneC,photoC,mvpC,suitC]:[])for(const k in c)delete c[k]}   // 새 게임은 선수 id를 1부터 다시 쓰므로 얼굴 그림·사진 캐시도 비움
// 우리 메인 색과 비슷한(RGB 거리 < COL_NEAR) AI 구단은 다른 유니폼으로: 원래 색에서 매번 다시 계산하므로 세이브에 저장하지 않는다
const TEAM_C0=TEAMS.map(t=>[t.c1,t.c2]),COL_NEAR=80,
  ALT_C=[['#20b2aa','#ffffff'],['#e85d9a','#fff3e0'],['#f2c94c','#2b1d12'],['#7a1f3d','#ffd23f'],['#0e7490','#e0f7ff'],['#4a4a52','#ffd23f'],['#1f8a4c','#ffe066'],['#b45309','#fff3e0']];
function colDist(a,b){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}
function teamColorFix(){const my=TEAMS[0].c1;
  for(let t=1;t<TEAMS.length;t++){TEAMS[t].c1=TEAM_C0[t][0];TEAMS[t].c2=TEAM_C0[t][1]}
  for(let t=1;t<TEAMS.length;t++){if(colDist(TEAMS[t].c1,my)>=COL_NEAR)continue;
    const alt=ALT_C.find(([c])=>TEAMS.every((T,i)=>i===t||colDist(T.c1,c)>=COL_NEAR));if(alt){TEAMS[t].c1=alt[0];TEAMS[t].c2=alt[1]}}}
const CN=()=>TEAMS[0].nm,CK=()=>TEAMS[0].nick||'개구리즈',CH=()=>TEAMS[0].home,CP=()=>TEAMS[0].park||'물빛 개구리 파크',CM=()=>TEAMS[0].mas||'개구리';
applyClub(CLUB0);

const SUR='김이박최정강조윤장임한오서신권황안송류홍전고문양손배백허유남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모'.split('');
const GIV=['민준','서준','도윤','예준','시우','하준','주원','지호','지후','준서','준우','현우','도현','건우','우진','선우','서진','민재','현준','연우','유준','정우','승우','승현','시윤','준혁','은우','지환','승민','지우','유찬','윤우','민성','준영','시후','진우','지원','수호','재윤','태윤','한결','다온','태양','범수','동하','강민','상우','재민','기찬','형준'];
const FOR=['로페즈','마르티네스','존슨','윌리엄스','가르시아','앤더슨','레예스','톰슨','클라크','모랄레스','에르난데스','브라운','카브레라','피터스','오코너','산체스','밀러','데이비스','테일러','토마스','잭슨','해리스','마틴','루이스','워커','앨런','라이트','스콧','그린','애덤스','넬슨','베이커','캠벨','미첼','카터','로버츠',
  '곤살레스','페레스','라미레스','토레스','리베라','플로레스','고메스','디아스','크루스','오르티스','구티에레스','멘도사','바르가스','로메로','메디나','알바레스','바스케스','히메네스','콜린스','스튜어트','모리스','머피','쿠퍼','하워드','브룩스','그레이','왓슨','헨더슨','콜먼','젠킨스','파월','패터슨','휴즈','버틀러','심슨','포스터','그리핀','딕슨'];
// 게임 안에 같은 이름이 없게 다시 뽑음(감독이 지어 준 유망주 이름도 피함)
const nmUniq=f=>{const u=new Set(G?[...Object.values(G.P||{}),...(G.newPros||[]),...Object.values(G.staff||{}),...(G.staffPool||[])].map(p=>p.nm):[]);let n=f();for(let k=0;k<30&&u.has(n);k++)n=f();return n};
const FLAG=['🇺🇸','🇩🇴','🇻🇪','🇲🇽','🇨🇺','🇵🇷'];
const BAT_POS=['C','C','1B','2B','3B','SS','LF','CF','RF','OF','IF','IF','OF'];   // v0.96.7: 선수 포지션 '지명타자'는 없앰(지명타자는 타순 자리로만)
const PIT_POS=['SP','SP','SP','SP','SP','RP','RP','RP','RP','RP','RP','RP','CL'];
const PNAME={C:'포수','1B':'1루수','2B':'2루수','3B':'3루수',SS:'유격수',LF:'좌익수',CF:'중견수',RF:'우익수',DH:'지명타자',IF:'내야수',OF:'외야수',SP:'선발',RP:'구원',CL:'마무리'};
const PSHORT={SP:'선발',RP:'구원',CL:'마무리',C:'포',DH:'지명','1B':'1루','2B':'2루','3B':'3루',SS:'유격',LF:'좌익',CF:'중견',RF:'우익',IF:'내야',OF:'외야'};
const PCLS=p=>({SP:'p',RP:'p',CL:'p',C:'c',LF:'o',CF:'o',RF:'o',OF:'o',DH:'d'}[p]||'i');
const BA={con:'컨택',pow:'파워',eye:'선구안',spd:'스피드',stl:'도루',br:'주루 센스',rng:'수비 범위',fld:'포구',arm:'송구'};
const PA={velo:'구속',stf:'구위',ctl:'제구',stm:'스태미나',hld:'견제'};
const MA={wrk:'노력',ldr:'리더십',cmp:'침착함',det:'근성'};
const FA={sta:'체력',dur:'부상 내성'};
const PITCHES=['포심','슬라이더','커브','체인지업','포크','싱커','커터'];
// 투구폼: 오버핸드 82% · 사이드암 12% · 언더핸드 6%. 사이드 포심은 투심처럼, 언더 포심은 떠오르듯. 사이드·언더는 포크를 못 던진다
const ARMS={O:'오버핸드',S:'사이드암',U:'언더핸드'},FB_TAG={S:'투심',U:'라이징'};
// 세부 폼: 오버핸드 투수는 id로 4가지 중 하나(정통 8·하이 스리쿼터 36·로우 스리쿼터 28·하이킥 10, 합 82)를 늘 같게 고른다
const FORM_NM={O1:'정통 오버핸드',O2:'하이 스리쿼터',O3:'로우 스리쿼터',O4:'하이킥 와인드업',S:'사이드암',U:'언더핸드'};
function pForm(p){if(p.arm==='S'||p.arm==='U')return p.arm;let h=0;for(const c of String(p.id))h=Math.imul(h^c.charCodeAt(0),2654435761);const x=(h>>>0)%82;return x<8?'O1':x<44?'O2':x<72?'O3':'O4'}
// 언더핸드: 구속 −15 대신 구위 +10, OVR에 들어가는 나머지(제구·스태미나·최고 구종) +2로 시작
//  OVR 그대로: 15×.24 = 3.6 ≈ 10×.28 + 2×(.24+.12+.12) = 3.76 (선발 기준), 구속 성장 0.5배, 견제 ×0.5
const UND_VELO=15,UND_STF=10,UND_ALL=2,UND_VG=.5,UND_HLD=.5;
const pickArm=()=>{const x=R()*100;return x<82?'O':x<94?'S':'U'};
const ptName=(p,nm)=>nm==='포심'&&FB_TAG[p.arm]?`포심(${FB_TAG[p.arm]})`:nm;
// 사이드·언더 투수의 포크를 아직 없는 다른 구종으로 바꾼다(수치는 그대로)
function noFork(p){for(const L of [p.pt,p.ptBak]){if(!L)continue;const i=L.findIndex(x=>x.nm==='포크');if(i<0)continue;
  const nm=PITCHES.slice(1).find(n=>n!=='포크'&&!L.some(x=>x.nm===n));if(nm)L[i].nm=nm;else L.splice(i,1)}}
const TRAITS={
 '클러치 히터':['b','득점권에서 더 잘 친다'],'새가슴':['b','접전 후반에 위축된다'],'초구 킬러':['b','초구부터 과감하게 휘두른다'],
 '당겨치기':['b','타구가 당기는 쪽으로 쏠리고 홈런·2루타가 늘어난다'],'슬로 스타터':['a','시즌 초반엔 컨디션이 늦게 올라온다'],
 '탈삼진 머신':['p','삼진을 더 많이 잡는다'],'땅볼 유도':['p','땅볼이 많고 홈런을 덜 맞는다'],'이닝이터':['p','더 긴 이닝을 버틴다'],
 '위기관리':['p','주자가 득점권에 있을 때 강하다'],'제구 난조':['p','가끔 볼넷을 남발한다'],
 '노력파':['a','성장 속도가 빠르다'],'천재형':['a','잠재력에 빨리 도달한다'],'유리몸':['a','잔부상이 잦다'],'철인':['a','쉬지 않아도 끄떡없다'],
 '리더':['a','더그아웃 분위기를 이끈다'],
 '매의 눈':['b','볼은 거르고 삼진을 덜 당한다'],'조커 플레이어':['b','경기 후반 대타로 나와 강하다'],'연쇄 폭발':['b','안타를 치면 다음 타석에 더 잘 친다'],
 '프랜차이즈 스타':['a','재계약 때 연봉을 깎아 주고 팀에 남으려 한다'],'분위기 메이커':['a','팀이 연패에 덜 흔들린다'],'빅게임 플레이어':['a','포스트시즌과 경기 후반 접전에 강하다'],
 // 희귀 특성 (3번째 값 1): 특성 하나를 뽑을 때 20% 확률로 희귀 풀에서 나온다
 '홈런왕 기질':['b','타고난 거포. 홈런이 확 늘어난다',1],'도루 장인':['b','틈만 나면 뛰고, 거의 살아남는다',1],'해결사':['b','득점권에서 무시무시하게 강하다',1],
 '마구':['p','아무도 못 치는 공. 삼진이 늘고 장타를 덜 맞는다',1],'강철 어깨':['p','지치지 않는 어깨. 훨씬 긴 이닝을 던진다',1],
 '불로장생':['a','나이가 들어도 기량이 거의 떨어지지 않는다',1],'슈퍼스타':['a','관중과 팬을 몰고 다닌다',1],
 // 전설 특성 (3번째 값 2)
 '황금 배트':['b','안타도 홈런도 다 되는 전설의 방망이. 안타·홈런이 늘고 삼진이 준다',2],
 '황금 부츠':['b','누구도 못 따라잡는 발. 도루는 거의 다 살고 3루타·내야 안타가 늘어난다',2],
 '황금 글러브':['p','원하는 곳에 꽂는 전설의 공. 삼진이 크게 늘고 볼넷·피홈런이 준다',2],
 '너클볼 마스터':['p','구종이 직구+너클볼로 바뀐다. 너클볼은 춤추듯 흔들려 헛스윙·땅볼이 늘고 장타가 준다',2]
};
const isRareTr=t=>TRAITS[t]&&TRAITS[t][2]===1;
const isLegTr=t=>TRAITS[t]&&TRAITS[t][2]===2;
// 특성 등급 색: 안 좋은 일반 = 브론즈, 좋은 일반 = 실버, 희귀 = 골드, 전설(3번째 값 2) = 홀로그램
const BAD_TR=['새가슴','슬로 스타터','제구 난조','유리몸'];
const trTier=t=>{const r=TRAITS[t]&&TRAITS[t][2];return r===2?'lg':r?'gd':BAD_TR.includes(t)?'bz':'sv'};
const TR_ICON={bz:'🟤',sv:'⚪',gd:'✨',lg:'🌈'};
function pickTrait(p,have){const ok=k=>(TRAITS[k][0]==='a'||TRAITS[k][0]===(isP(p)?'p':'b'))&&!have.includes(k)&&!(k==='유리몸'&&have.includes('철인'))&&!(k==='철인'&&have.includes('유리몸'));
  // 한 개 뽑을 때: 일반 77% · 희귀 20% · 전설 3%
  const r=R(),tier=r<.03?2:r<.23?1:0,lv=k=>(TRAITS[k][2]||0),pool=Object.keys(TRAITS).filter(k=>ok(k)&&lv(k)===tier);const alt=Object.keys(TRAITS).filter(k=>ok(k)&&lv(k)===0);return pick(pool.length?pool:alt.length?alt:Object.keys(TRAITS).filter(ok))}
// 너클볼 마스터: 구종을 포심+너클볼(숙련도 100)로 바꾸고, 특성이 없어지면 원래 구종으로 되돌린다
function knuckleSync(p){if(!p||!isP(p))return;const has_=p.tr&&p.tr.includes('너클볼 마스터');
  if(has_&&!p.ptBak){p.ptBak=p.pt;const fb=(p.pt||[]).find(x=>x.nm==='포심');p.pt=[{nm:'포심',v:fb?fb.v:55},{nm:'너클볼',v:100}]}
  else if(!has_&&p.ptBak){const fb=p.pt.find(x=>x.nm==='포심');p.pt=p.ptBak;const f2=p.pt.find(x=>x.nm==='포심');if(fb&&f2)f2.v=Math.max(f2.v,fb.v);delete p.ptBak}}
const ZN=['몸쪽 높은','가운데 높은','바깥쪽 높은','몸쪽','한가운데','바깥쪽','몸쪽 낮은','가운데 낮은','바깥쪽 낮은'];
const ZL=['콜드','쿨','보통','웜','핫'],ZC=['#6fa0ff','#b7d0ff','#f2ecdf','#ffb39a','#ff6b5c'];
const SKIN=['#f6d2b0','#e8b48a','#c98d5e','#8d5a3b','#ffe3cc','#5e3a24'],HAIR=['#2b1d12','#4a2f1d','#7a4a22','#e2b84a','#c4552d','#1d2440','#9a9aa6','#f0d78c'];
const SAVE='pixelClubSave1';
const FACN={stad:['🏟️','구장','관중 수용과 입장 수입'],train:['🏋️','훈련장','선수 성장 속도']/*scout 시설은 스카우터 레벨로 대체*/,youth:['🌱','유소년 아카데미','다음 시즌 드래프트 유망주 품질']};
// 시설 업그레이드 비용 (구장·훈련장·유소년 공통, 만원). Lv1→2 5억, →3 10억, →4 16억, →5 25억 (시설 하나 합계 56억)
const FCOST=[0,50000,100000,160000,250000];

// ================= 도구 =================
const $=s=>document.querySelector(s);
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const joW=w=>{w=String(w||'').trim();const d='0123456789'.indexOf(w.slice(-1));const e=w.slice(-1);return d>=0?'십일이삼사오육칠팔구'[d]:/[a-z]/i.test(e)?({l:'엘',m:'엠',n:'엔'}[e.toLowerCase()]||(e==='R'?'알':'이')):w};   // 숫자·영어로 끝나면 읽는 소리로(80→십, KIM→엠, LG→이)
const jo=(w,a,b)=>{w=joW(w);const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&!(c%28)?b:a};   // 이/가 같은 조사: 받침 없으면 b (외국 이름 등 한글 아님 → a)
const ro=w=>{w=joW(w);const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28&&c%28!==8?'으로':'로'};   // (으)로: 받침 있으면 '으로', 받침 없거나 ㄹ 받침이면 '로'
const rn=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VER='v0.99.32';
const dOf=(i,y)=>new Date(y||(G?G.year:2027),2,20+i);   // y: 지난해 메일·뉴스처럼 올해가 아닌 날
const fD=(i,y)=>{const d=dOf(i,y);return `${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`};
const fDs=(i,y)=>{const d=dOf(i,y);return `${d.getMonth()+1}/${d.getDate()} ${'일월화수목금토'[d.getDay()]}`};
const won=v=>(v=Math.round(v))<0?'−'+won(-v):!v?'0원':v>=10000?`${(v/10000).toFixed(1)}억`:`${v.toLocaleString()}만`;
const isP=p=>['SP','RP','CL'].includes(p.pos);
const A=(p,k)=>(p.a[k]??50)/5;   // 엔진 계산용(0~24 환산). 저장·표시는 0~120
const has=(p,t)=>p.tr.includes(t);
const hsh=(a,b)=>{let h=(a*2654435761^b*40503)>>>0;h=(h^(h>>>15))*2246822519>>>0;return (h%1000)/1000};

let G=null;
let V={v:'title',tab:'home',sq:'bat',pid:null,mail:null,sel:null,team:null,mgr:{nm:'',hair:0},toast:[]};

// ================= 픽셀 아바타 =================
var avc={};   // var: 위의 applyClub(CLUB0)이 먼저 불려도 오류 없게
function avatarCanvas(ap,c1,c2,pitcher,catcher){
  const c=document.createElement('canvas');c.width=20;c.height=24;const x=c.getContext('2d');
  const f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  const O='#2a1d14',sk=SKIN[ap.sk],hr=HAIR[ap.hc],E='#1d1410';
  f(5,0,10,1,O);f(4,1,12,5,O);f(5,1,10,4,c1);f(6,1,3,1,'#ffffff55');f(9,2,2,2,c2);
  f(3,5,14,1,O);f(4,5,12,1,c1);
  f(4,6,1,6,O);f(15,6,1,6,O);f(5,12,1,1,O);f(14,12,1,1,O);f(6,13,8,1,O);
  f(5,6,10,6,sk);f(6,12,8,1,sk);
  // 머리 모양 0~7: 짧은 옆머리·옆머리·장발 옆·민 앞머리·뱅 앞머리·긴 머리·곱슬·삭발
  const hs=ap.hs||0;
  if(hs===0){f(5,6,1,2,hr);f(14,6,1,2,hr)}
  else if(hs===1){f(5,6,1,4,hr);f(14,6,1,4,hr)}
  else if(hs===2){f(3,6,1,5,hr);f(16,6,1,5,hr);f(5,6,1,3,hr);f(14,6,1,3,hr)}
  else if(hs===3)f(5,6,10,1,hr);
  else if(hs===4){f(5,6,10,1,hr);f(5,7,2,1,hr);f(13,7,2,1,hr);f(9,7,1,1,hr)}
  else if(hs===5){f(3,6,2,8,hr);f(15,6,2,8,hr);f(5,6,1,4,hr);f(14,6,1,4,hr);f(3,6,1,8,O);f(16,6,1,8,O)}
  else if(hs===6){f(3,6,2,2,hr);f(15,6,2,2,hr);f(3,9,2,2,hr);f(15,9,2,2,hr);f(5,6,1,2,hr);f(14,6,1,2,hr);f(3,8,1,1,O);f(16,8,1,1,O)}
  // hs===7 삭발: 머리카락 없음
  // 눈 0~6: 점눈·웃는 눈·처진 눈·초롱 눈·실눈·윙크·짙은 눈썹
  const ey=ap.ey||0;
  if(ey===0){f(7,9,1,2,E);f(12,9,1,2,E)}
  else if(ey===1){f(6,10,1,1,E);f(7,9,1,1,E);f(8,10,1,1,E);f(11,10,1,1,E);f(12,9,1,1,E);f(13,10,1,1,E)}
  else if(ey===2){f(7,9,2,1,E);f(11,9,2,1,E);f(8,10,1,1,E);f(11,10,1,1,E)}
  else if(ey===3){f(7,9,2,2,E);f(11,9,2,2,E);f(7,9,1,1,'#fff');f(11,9,1,1,'#fff')}
  else if(ey===4){f(7,10,2,1,E);f(11,10,2,1,E)}
  else if(ey===5){f(7,9,1,2,E);f(11,10,1,1,E);f(12,9,1,1,E);f(13,10,1,1,E)}
  else{f(6,8,3,1,hr==='#f0d78c'||hr==='#e2b84a'?'#7a4a22':hr);f(11,8,3,1,hr==='#f0d78c'||hr==='#e2b84a'?'#7a4a22':hr);f(7,9,1,2,E);f(12,9,1,2,E)}
  // 얼굴 0~4: 볼터치·맨얼굴·주근깨·진한 홍조·점
  const fc=ap.fc||0,ac=ap.ac||0;
  if(ac!==1){if(fc===0||fc===4){f(6,11,1,1,'#ff9aa2');f(13,11,1,1,'#ff9aa2')}
    else if(fc===2){f(6,10,1,1,'#b9784a');f(7,11,1,1,'#b9784a');f(12,11,1,1,'#b9784a');f(13,10,1,1,'#b9784a')}
    else if(fc===3){f(6,10,2,2,'#ff8a96');f(12,10,2,2,'#ff8a96')}}
  if(fc===4)f(12,12,1,1,'#3a2416');
  // 입 0~6: 일자·벌린 입·작은 입·활짝·이 보이는 웃음·메롱·풍선껌
  const mo=ap.mo||0;
  if(mo===0)f(9,11,2,1,'#7a2e1f');else if(mo===1)f(9,11,2,2,'#c0392b');else if(mo===2)f(9,12,2,1,'#7a2e1f');
  else if(mo===3){f(8,11,4,1,'#7a2e1f');f(9,12,2,1,'#c0392b')}
  else if(mo===4){f(8,11,4,1,'#ffffff');f(8,12,4,1,'#7a2e1f')}
  else if(mo===5){f(9,11,2,1,'#7a2e1f');f(10,12,1,1,'#ff7a8a')}
  else{f(9,11,1,1,'#7a2e1f');f(10,11,3,2,'#ff8fd0');f(11,11,1,1,'#ffd6f0')}
  if(ap.bd)f(6,12,8,1,hr);
  if(ap.gl){f(6,8,3,3,O);f(11,8,3,3,O);f(7,9,1,1,'#bfe6ff');f(12,9,1,1,'#bfe6ff');f(9,9,2,1,O)}
  // 액세서리 0~8: 없음·아이블랙·선글라스·반창고·콧수염·턱수염·귀걸이·목걸이(유니폼 뒤에 그림)·손목밴드(뒤에 그림)
  if(ac===1){f(6,11,2,1,'#111');f(12,11,2,1,'#111')}
  else if(ac===2){f(6,9,3,2,'#111');f(11,9,3,2,'#111');f(9,9,2,1,'#111');f(6,9,1,1,'#6f7dff');f(11,9,1,1,'#6f7dff')}
  else if(ac===3){f(12,8,2,1,'#f3c98f');f(13,9,1,1,'#f3c98f');f(12,8,1,1,'#e0a873')}
  else if(ac===4){f(8,11,1,1,hr);f(11,11,1,1,hr);f(7,12,1,1,hr);f(12,12,1,1,hr)}
  else if(ac===5){f(6,12,8,1,hr);f(5,11,1,1,hr);f(14,11,1,1,hr);f(9,13,2,1,hr)}
  else if(ac===6){f(4,11,1,1,'#ffd23f');f(15,11,1,1,'#ffd23f')}
  f(4,14,12,7,O);f(5,14,10,6,'#fafafa');f(5,14,10,1,c1);f(9,16,2,2,c1);f(5,19,10,1,c1);
  f(2,15,2,4,O);f(16,15,2,4,O);f(2,15,2,2,'#fafafa');f(16,15,2,2,'#fafafa');f(2,17,2,2,sk);f(16,17,2,2,sk);
  if(ac===7){f(7,14,6,1,'#ffd23f');f(9,15,2,1,'#ffd23f')}
  if(ac===8){f(2,17,2,1,c2==='#ffffff'?c1:c2);f(16,17,2,1,c2==='#ffffff'?c1:c2)}
  // 투수 글러브: 손 위에 크게 (가죽·포켓·웹·끈)
  if(pitcher){f(14,13,6,8,O);f(15,14,4,6,'#b5732f');f(15,15,3,3,'#8a5222');f(18,14,1,2,'#d9984d');f(16,14,1,1,'#5a3414');f(15,19,4,1,'#5a3414');f(19,15,1,4,'#9b6331')}
  if(catcher){const G1='#2f2f3a',G2='#4a4a58';                       // 포수 장비: 헬멧 귀덮개·마스크·프로텍터·레그가드
    f(3,5,14,1,O);f(4,5,12,1,G1);f(3,6,2,5,O);f(15,6,2,5,O);f(3,7,1,3,G2);f(16,7,1,3,G2);
    f(5,7,10,1,G1);f(5,10,10,1,G1);f(7,6,1,7,G1);f(12,6,1,7,G1);f(5,7,1,6,G1);f(14,7,1,6,G1);f(7,13,6,1,G1);
    f(6,14,8,6,O);f(7,14,6,5,G2);f(9,15,2,3,c1);f(7,14,6,1,G1);
    f(6,20,3,2,G1);f(11,20,3,2,G1);f(6,20,3,1,G2);f(11,20,3,1,G2)}
  f(5,20,10,3,O);f(6,20,3,2,'#e9e9f2');f(11,20,3,2,'#e9e9f2');f(6,22,3,1,c1);f(11,22,3,1,c1);
  f(5,23,4,1,'#1b1b22');f(11,23,4,1,'#1b1b22');
  return c;
}
function av(p){
  const key=p.id+':'+p.t+':'+p.pos;if(avc[key])return avc[key];
  const T=p.t>=0?TEAMS[p.t]:{c1:'#9a9aa8',c2:'#ffffff'};
  return avc[key]=avatarCanvas(p.ap,T.c1,T.c2,isP(p),p.pos==='C').toDataURL();
}
// 본래 포지션이 아닌 수비 위치에서 뛸 때 오버롤 저하(0~100 기준). 지명타자·같은 포지션은 0
const IFS=['1B','2B','3B','SS'],OFS=['LF','CF','RF'];
function posPen(p,pos){const n=p.pos;if(!pos||['DH','SP','RP','CL'].includes(pos)||n===pos)return 0;
  if(isP(p))return 20;if(pos==='C')return 15;if(n==='DH')return 10;if(n==='C')return pos==='1B'?4:8;
  if(n==='IF')return IFS.includes(pos)?0:8;if(n==='OF')return OFS.includes(pos)?0:8;
  const gp=x=>IFS.includes(x)?'I':OFS.includes(x)?'O':x;return gp(n)===gp(pos)?(pos==='1B'?2:4):8}
// 종합 능력치(별) 등급별 카드 배경: 2★ 이하 브론즈, 2.5★ 실버, 3★ 골드, 3.5~4★ 에메랄드, 4.5★ 다이아, 5★ 레인보우
const tierC=p=>{if(!p)return '';const s=st5(ovr(p));return s>=5?' tr5':s>=4.5?' tr4':s>=3.5?' tr3':s>=3?' tr2':s>=2.5?' tr1':' tr0'};
// 구단 엠블럼 벡터 그림 24×24 (M=글자 색, D=뚫린 디테일 → mask). 세이브에는 이모지 그대로 저장, 화면에서만 그림으로 바꿈
const EV_S=(d,w)=>`<path d="${d}" fill="none" stroke="D" stroke-width="${w||1.3}" stroke-linecap="round" stroke-linejoin="round"/>`;
const EV_C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'M'}"/>`;
const EV_P=(d,f)=>`<path d="${d}" fill="${f||'M'}"/>`;
const EV_LEAF=`${EV_C(10,6.4,2.7)}${EV_C(14,6.4,2.7)}${EV_P('M7.5 7.6 L12 12.2 L16.5 7.6Z')}`;
const EMB_V={
'🐸':EV_C(7,8,3.4)+EV_C(17,8,3.4)+`<ellipse cx="12" cy="14.5" rx="9.5" ry="6.5" fill="M"/>`+EV_C(7,8,1.5,'D')+EV_C(17,8,1.5,'D')+EV_S('M6.5 15 Q12 19.5 17.5 15',1.5)+EV_C(9.5,12.5,.6,'D')+EV_C(14.5,12.5,.6,'D'),
'🐯':EV_C(5.5,6.2,2.9)+EV_C(18.5,6.2,2.9)+EV_C(12,13,8.3)+EV_C(9,11.8,1.2,'D')+EV_C(15,11.8,1.2,'D')+EV_P('M10.4 15h3.2l-1.6 1.7z','D')+EV_S('M12 5v3M8.3 6l1 2.4M15.7 6l-1 2.4M4.3 12.4h2.6M4.6 15.2h2.4M17.1 12.4h2.6M17 15.2h2.4M12 16.7v1.2')+EV_C(5.5,6.2,1.2,'D')+EV_C(18.5,6.2,1.2,'D'),
'🦅':EV_P('M12 10 C9 5.5 4.5 4.5 1 6 C3.5 7 5 8.5 5.5 10 C3.8 10.2 2.6 11 2 12.3 C5.5 12 8.2 12.4 10.2 13.6 L12 20 L13.8 13.6 C15.8 12.4 18.5 12 22 12.3 C21.4 11 20.2 10.2 18.5 10 C19 8.5 20.5 7 23 6 C19.5 4.5 15 5.5 12 10Z')+EV_C(12,7.6,2.5)+EV_P('M12 8.3 l2.4 .6 -2.4 1.2z','D')+EV_C(11.3,7.2,.55,'D'),
'🐻':EV_C(5.8,5.8,3.1)+EV_C(18.2,5.8,3.1)+EV_C(12,13,8.4)+EV_C(5.8,5.8,1.4,'D')+EV_C(18.2,5.8,1.4,'D')+EV_C(8.8,11.2,1.15,'D')+EV_C(15.2,11.2,1.15,'D')+`<ellipse cx="12" cy="15.6" rx="3.6" ry="2.8" fill="none" stroke="D" stroke-width="1.1"/>`+`<ellipse cx="12" cy="14.6" rx="1.5" ry="1" fill="D"/>`,
'🦁':[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return EV_C((12+8.2*Math.cos(a)).toFixed(2),(12.5+8.2*Math.sin(a)).toFixed(2),3.2)}).join('')+EV_C(12,12.5,8.4)+`<circle cx="12" cy="12.5" r="6" fill="none" stroke="D" stroke-width="1.2"/>`+EV_C(9.8,11.2,1,'D')+EV_C(14.2,11.2,1,'D')+EV_P('M10.6 14h2.8L12 15.6z','D')+EV_S('M12 15.6v1M10.2 17.1q1.8 1 3.6 0',1.1),
'🐉':EV_P('M3 22 C2.6 16.5 4.6 11.8 8.2 9.4 L5 3 L10.4 7.4 C11.6 7 12.8 6.9 14 7.1 L13.4 2.8 L16.8 7.9 C18.8 8.5 20.8 9.6 22.4 11.2 L22.4 13.2 L17.4 13.8 L21.2 16.3 C18.4 17.4 15.4 17.4 13.4 16.8 C12.4 18.4 12 20.2 12.4 22Z')+EV_P('M4.6 12.2 L1.2 12.4 L4 14.8Z')+EV_P('M3.6 16.4 L.8 17.4 L3.4 19Z')+EV_P('M13.2 10.2 Q14.4 9 15.8 10.2 Q14.4 11.2 13.2 10.2Z','D')+EV_C(20.5,11.4,.55,'D')+EV_S('M22.4 13.2 L17.2 13.8M6.5 17 Q8.5 18.5 9.5 21M8.6 14.2 Q10.5 15.5 11 18'),
'🐺':EV_P('M3.5 2.5 L9 8 H15 L20.5 2.5 L20.5 12 L12 21.5 L3.5 12Z')+EV_P('M7 11.5 L10.6 12.6 L7.6 13.6Z','D')+EV_P('M17 11.5 L13.4 12.6 L16.4 13.6Z','D')+EV_P('M10.4 17h3.2L12 19z','D')+EV_S('M6 4.8L8 7.5M18 4.8L16 7.5'),
'🦈':EV_P('M1 13.5 C5 10.2 9.5 9.2 12.5 9.2 L14.8 3.2 L17.5 9.8 C19.6 10.6 21.2 11.4 22 12.2 L23 8.5 L23 18 L21.7 14.8 C18.5 16.8 14 17.4 10 17 L8 20.5 L7.2 16.5 C4.8 16 2.6 15 1 13.5Z')+EV_C(5.4,12.8,.9,'D')+EV_S('M9.5 12v2.6M11 11.8v2.8M12.5 11.8v2.8')+EV_S('M2.5 14.2 Q5 15.6 8 15.2'),
'⚓':`<g fill="none" stroke="M" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="4.6" r="2.2"/><path d="M12 6.8V21M7 9.6h10M4 13.5C4.5 18.5 8 21 12 21S19.5 18.5 20 13.5"/></g>`+EV_P('M2 15.5 L4 12 L6.2 15.3Z')+EV_P('M17.8 15.3 L20 12 L22 15.5Z'),
'⭐':EV_P('M12 1.8 L14.9 8.3 L22 9 L16.6 13.7 L18.2 20.8 L12 17.1 L5.8 20.8 L7.4 13.7 L2 9 L9.1 8.3Z')+EV_P('M12 6 L13.4 9.5 L12 13Z','D'),
'🔥':EV_P('M12 1.5 C13.5 6 19 8.5 19 14.5 C19 18.7 15.9 22 12 22 C8.1 22 5 18.7 5 14.5 C5 11.3 7 9.2 8.5 7.3 C9 10.3 10.7 10.8 10.9 8.6 C11.1 6.3 10.8 4.2 12 1.5Z')+EV_P('M12.2 11.5 C13.4 14 15.6 15.3 15.6 17.8 C15.6 19.8 14 21 12 21 C10 21 8.4 19.8 8.4 17.8 C8.4 15.9 10.2 14.8 11 13.4 C11.4 14.6 12.6 14.4 12.2 11.5Z','D'),
'⚡':EV_P('M14.5 1.5 L4 13.8 H11 L8.8 22.5 L20 9.6 H13Z'),
'🌊':EV_P('M1.5 17.5 C5 17.5 5.5 9.5 12 7.6 C16.6 6.3 21 8.4 21 12 C18 9.8 14.2 10.8 14.2 14 C14.2 16.3 16.4 17.4 18.4 17.2 C20.2 17 21.3 16 22.5 15 L22.5 21.5 L1.5 21.5Z')+EV_S('M4 19.5 Q8 18 11 19.8'),
'🌙':EV_P('M14.5 2.2 A9.6 9.6 0 1 0 21.8 15.5 A7.6 7.6 0 1 1 14.5 2.2Z')+EV_C(18.5,4.5,1.1)+EV_C(21,8,.7),
'🍀':[0,90,180,270].map(r=>`<g transform="rotate(${r} 12 12.2)">${EV_LEAF}</g>`).join('')+EV_S('M12 12.2 Q13.5 17.5 17 21.5',2)+EV_S('M12 12.2V7.6M12 12.2H16.6M12 12.2H7.4M12 12.2V16.8',.9),
'👑':EV_P('M3 17.5 L1.8 6.5 L7.5 10.8 L12 3.5 L16.5 10.8 L22.2 6.5 L21 17.5Z')+`<rect x="3" y="18.6" width="18" height="2.8" rx=".8" fill="M"/>`+EV_C(12,13.8,1.5,'D')+EV_C(7.2,14.4,1,'D')+EV_C(16.8,14.4,1,'D')+EV_C(1.8,6.5,1.3)+EV_C(12,3.5,1.3)+EV_C(22.2,6.5,1.3)};
let embN=0;
const embSvg=ic=>{const s=EMB_V[ic];if(!s)return null;const id='em'+(embN++);
  return `<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" style="display:block;overflow:visible"><mask id="${id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">${s.replace(/"M"/g,'"#fff"').replace(/"D"/g,'"#000"')}</mask><rect x="-2" y="-2" width="28" height="28" fill="currentColor" mask="url(#${id})"/></svg>`};
const badge=(t,big)=>{const T=TEAMS[t];return `<span class="bd${big?' l':''}${T.sh?' s'+T.sh:''}" style="background:${T.c1};color:${T.c2}">${embSvg(T.ic)||esc(T.ic)}</span>`};

// ================= 선수 생성 =================
let NID=1;
function makeAp(foreign){return {sk:foreign?ri(0,5):pick([0,1,2,4]),hc:foreign?pick([0,1,2,3,4,6,7]):pick([0,0,0,1,1,5,6]),hs:pick([0,1,2,3,4,5,6,0,1,3,7]),ey:ri(0,6),mo:ri(0,6),fc:pick([0,0,0,1,2,3,4]),ac:R()<.35?ri(1,8):0,bd:0,gl:R()<.08}}
// 리그 전체 선수 기본 수준 (높일수록 주전 대부분이 별 2½~3½에 모인다)
const LQ=12.25,AB_SHIFT=.6; // 별 기준 +3에 맞춰 모든 선수 능력치 +3 (q +0.6 = 세부 능력치 +3)
// ===== 능력치 상한: 세부 능력치 최대 120(스타의 강점은 100을 넘을 수 있다), OVR 최대 100 =====
const AMAX=120,PTMAX=100,OMAX=100;
// ===== 포지션별 OVR 가중치 (합 1) — 핵심 능력치 비중이 커서, 비핵심 능력치가 낮아도 OVR이 높을 수 있다 =====
const OW={
 C:{con:.18,pow:.18,eye:.12,fld:.22,arm:.20,rng:.06,spd:.01,br:.02,stl:.01},
 '1B':{con:.32,pow:.36,eye:.20,fld:.05,rng:.03,arm:.02,spd:.01,br:.01,stl:0},
 DH:{con:.35,pow:.40,eye:.23,spd:.01,br:.01,rng:0,fld:0,arm:0,stl:0},
 '2B':{con:.22,pow:.12,eye:.12,rng:.22,fld:.16,arm:.08,spd:.05,br:.02,stl:.01},
 SS:{con:.18,pow:.12,eye:.10,rng:.24,fld:.18,arm:.12,spd:.04,br:.01,stl:.01},
 '3B':{con:.24,pow:.26,eye:.12,rng:.12,fld:.12,arm:.12,spd:.01,br:.01,stl:0},
 CF:{con:.22,pow:.16,eye:.12,rng:.24,spd:.14,fld:.06,arm:.04,br:.01,stl:.01},
 LF:{con:.28,pow:.30,eye:.16,rng:.10,spd:.06,fld:.05,arm:.04,br:.01,stl:0},
 RF:{con:.27,pow:.28,eye:.15,rng:.10,spd:.05,fld:.05,arm:.09,br:.01,stl:0},
 IF:{con:.22,pow:.16,eye:.12,rng:.20,fld:.16,arm:.10,spd:.02,br:.01,stl:.01},
 OF:{con:.26,pow:.24,eye:.14,rng:.16,spd:.10,fld:.05,arm:.04,br:.01,stl:0}};
// ===== 타자 유형: 능력치 보정(실력값 q 단위, 1 = 능력치 5) =====
// 실제로 쓰는 보정 = 유형 보정 − Σ(포지션 가중치×유형 보정) → 평균 OVR은 유형과 상관없이 같다
const ARCH={
 bal:{nm:'균형형',d:{}},
 con:{nm:'교타자',d:{con:1.8,eye:1.2,pow:-3.6,spd:.6,stl:.4,arm:-1}},
 pow:{nm:'거포',d:{pow:2.2,con:-.6,eye:.2,spd:-4,stl:-5,br:-3,rng:-3.4,fld:-2.4,arm:-1}},
 def:{nm:'수비형',d:{rng:2,fld:2,arm:1.6,con:-1,pow:-3.8,eye:-1,br:-1}},
 spd:{nm:'준족',d:{spd:2.6,stl:3,br:2,rng:1,pow:-4,con:.2,arm:-1.4}}};
// 포지션별 유형 확률 (1루수·지명타자는 거포가 많지만 교타자·균형형도 나온다)
const ARCH_P={C:{def:.45,pow:.2,bal:.25,con:.1},'1B':{pow:.55,con:.25,bal:.2},DH:{pow:.6,con:.25,bal:.15},
 '2B':{def:.3,spd:.25,con:.3,bal:.15},SS:{def:.4,spd:.25,con:.2,bal:.15},'3B':{pow:.35,def:.25,con:.15,bal:.25},
 CF:{spd:.45,def:.2,con:.2,bal:.15},LF:{pow:.35,con:.25,spd:.15,bal:.25},RF:{pow:.35,con:.2,spd:.1,def:.1,bal:.25},
 IF:{def:.3,con:.3,spd:.2,bal:.2},OF:{spd:.3,con:.3,pow:.2,bal:.2}};
function pickArch(pos){const t=ARCH_P[pos]||{bal:1};let r=R();for(const k in t){r-=t[k];if(r<=0)return k}return 'bal'}
// ===== 정신·체력 능력치(노력·리더십·침착함·근성·체력·부상 내성): 실력과 거의 따로 =====
// 값 = MB + MK×(실력 − 64) + 흔들림(표준편차 MSD), 15~99
const MS={MB:62,MK:.2,MSD:11};
const mentalVal=lvl=>Math.round(cl(MS.MB+MS.MK*(lvl-64)+rn()*MS.MSD,15,99));
const BN=1.9,NK=-.8;   // BN: 타자 능력치별 흔들림, NK: 포지션 비핵심 능력치(가중치 ≤0.06) 보정 (q 단위)
// 노력파·리더: 특성이 있으면 노력·리더십 75 이상, 특성이 빠지면 올리기 전 값(wrk0·ldr0)으로 되돌린다
function traitStat(p){for(const [t,k] of [['노력파','wrk'],['리더','ldr']]){const b=k+'0';if(has(p,t)){if(p[b]==null&&p.a[k]<75){p[b]=p.a[k];p.a[k]=75}}else if(p[b]!=null){p.a[k]=p[b];delete p[b]}}}
// 같은 조건이면 선발은 조금 높게, 불펜은 조금 낮게 태어난다(OVR 각각 약 ±1.2, 투수 전체 평균은 그대로). 목표 OVR로 만드는 genAt은 영향 없음
const PIT_Q={SP:.4,RP:-.4,CL:-.4};
function genPlayer(t,pos,o={}){
  const T=TEAMS[Math.max(0,t)],foreign=o.foreign||false;
  const age=o.age||cl(Math.round(27+rn()*4.2),19,37);
  const youth=age<=19?-2.4:age<=22?-1.6:age<=24?-.7:age>=34?-.4:0;
  const q=(o.q||LQ*T.str)+rn()*(o.q?1.6:1.1)+youth+(foreign?1.4:0)+(o.raw?0:AB_SHIFT)+(typeof G!=='undefined'&&G&&G.hard&&t>0?.8:0)+(PIT_Q[pos]||0);
  const g=b=>Math.round(cl((q+b+rn()*2.4)*5,1,AMAX));
  const p={id:NID++,t,pos,age,foreign,nm:nmUniq(()=>foreign?pick(FOR):pick(SUR)+pick(GIV)),ap:makeAp(foreign),tr:[],a:{},ch:{},s:{},num:0,last:-9,
    mor:ri(55,75),kn:t===0?100:ri(8,30),car:{},cy:0,log:[],ms:{},mentor:0};
  if(foreign)p.flag=pick(FLAG);
  if(isP(p)){
    const sp=pos==='SP';
    p.a={velo:g(.3),stf:g(.15),ctl:g(0),stm:g(sp?2.5:-2),hld:g(-.5)};
    p.arm=pickArm();if(p.arm==='U'){p.a.velo=Math.max(1,p.a.velo-UND_VELO);p.a.stf=Math.min(AMAX,p.a.stf+UND_STF);for(const k of ['ctl','stm'])p.a[k]=Math.min(AMAX,p.a[k]+UND_ALL);p.a.hld=Math.max(1,Math.round(p.a.hld*UND_HLD))}const n=sp?ri(3,4):ri(2,3),list=['포심',...PITCHES.slice(1).filter(nm=>p.arm==='O'||nm!=='포크').sort(()=>R()-.5).slice(0,n-1)];
    p.pt=list.map((nm,i)=>({nm,v:Math.round(cl((q+(i?0:1)+rn()*3)*5,1,PTMAX))}));
    if(p.arm==='U'){const b=p.pt.reduce((a,x)=>x.v>a.v?x:a);b.v=Math.min(PTMAX,b.v+UND_ALL)}   // OVR은 최고 구종만 본다
    p.thr=R()<.28?'L':'R';p.bats=p.thr;
    p.pz=Array.from({length:9},()=>cl(Math.round(rn()*.8),-2,2));
  }else{
    const b={C:{arm:2,fld:1,spd:-2,rng:-1},'1B':{pow:2,rng:-2,spd:-1},'2B':{rng:1,spd:1},'3B':{arm:1.5,pow:1},SS:{rng:2,spd:1,arm:1,pow:-1},LF:{pow:.5},CF:{spd:2,rng:2},RF:{arm:2},DH:{pow:2.2,fld:-3,rng:-3},IF:{rng:.5},OF:{spd:.5}}[pos]||{};
    const ar=o.arch||pickArch(pos),ad=ARCH[ar].d,w=OW[pos]||OW.IF;p.arch=ar;
    // 약점 하나: 가중치가 작은 능력치 중 하나를 크게 깎는다(같은 OVR이어도 선수마다 다르게)
    const weak=pick(Object.keys(BA).filter(k=>(w[k]||0)<=.06&&!(ad[k]>0)));
    const tot=k=>(b[k]||0)+(ad[k]||0)+(k===weak?-2.4:0)+((w[k]||0)<=.06?NK:0),sh=Object.keys(BA).reduce((s,k)=>s+(w[k]||0)*tot(k),0);
    const gB=x=>Math.round(cl((q+x+rn()*BN)*5,1,AMAX));for(const k in BA)p.a[k]=gB(tot(k)-sh);
    p.bats=R()<.3?'L':R()<.05?'S':'R';p.thr=['C','SS','2B','3B'].includes(pos)?'R':(R()<.25?'L':'R');
    const strong=(p.a.con+p.a.pow)/10;
    p.z=Array.from({length:9},(_,i)=>cl(Math.round(rn()*.85+(i===4?.6:0)+(strong-10)*.08),-2,2));
  }
  {const lvl=q*5;for(const k in MA)p.a[k]=mentalVal(lvl);for(const k in FA)p.a[k]=mentalVal(lvl)}
  const nt=R()<.45?1:R()<.8?2:3;while(p.tr.length<nt)p.tr.push(pickTrait(p,p.tr));
  traitStat(p);knuckleSync(p);
  const now=ovr(p);
  p.pot=POT_UP+(o.pot||Math.min(96,Math.round(age<=21?now+ri(8,24):age<=24?now+ri(3,15):age<=27?now+ri(0,7):now+ri(0,2))));
  p.sal=askSal(p);p.yrs=o.yrs||ri(1,4);
  // 게임 시작 전 경력(베테랑은 통산 기록을 갖고 시작). 90경기 시즌 6번을 자동으로 돌려 잰 능력치별 평균에 맞춤 (v0.99.29, 예전엔 통산 타율이 .4~.6)
  if(t>=0&&age>=23){const yrs=Math.min(age-21,15),k=yrs*(.55+R()*.35),n=v=>Math.max(0,Math.round(v));p.prevSeasons=yrs;
    if(isP(p)){const sp=pos==='SP',outs=n((sp?300:112)*k),era=cl(9.5-now*.07+(R()-.5)*.6,2.3,6.8);
      p.car={g:n((sp?18:27)*k),w:n((sp?cl(now*.09-.9,2,9):2)*k),l:n((sp?cl(11.5-now*.08,3,9):2)*k),sv:sp?0:n((pos==='CL'?now*.2:1)*k),kp:n(outs/27*(4+now*.05)),outs,er:n(outs/27*era)}}
    else{const ab=n(320*k),h=n(ab*(.098+now*.0022+(R()-.5)*.024)),hr=n(ab*Math.max(.003,(p.a.pow-20)*.001));
      p.car={gp:n(84*k),ab,h,hr,rbi:n(h*.3+hr*1.4),bb:n(ab*(now*.0018-.02)),k:n(ab*(.41-now*.0027)),sb:n(ab*Math.max(0,(p.a.stl-39)*.0009))}}
    p.car.lg=90*yrs;p.car.ns=yrs}   // 명예의 전당 점수는 거친 시즌들의 경기 수로 나눔
  if(age>=32&&R()<.35)p.ap.bd=1;
  return p;
}
// 연봉: 능력치가 오를수록 가파르게 (별3≈2억, 별4≈5~8억, 별5≈17~30억). 외국인은 25% 비싸다
// 전성기(31세) 지나면 요구 연봉 할인: 배율 = max(0.6, 1 − 0.08 × (나이 − 31)) (v0.97.8)
const SAL_AGE=a=>a<=31?1:Math.max(.6,1-.08*(a-31));
function askSal(p){const o=ovr(p);return Math.round(Math.max(3000,6.9*Math.pow(Math.max(0,o-48),2.74)*SAL_AGE(p.age))*(p.foreign?1.25:1)/100)*100}
function ovr(p){
  const a=p.a;
  if(isP(p)){const best=p.pt?Math.max(...p.pt.map(x=>x.v)):50;
    const v=a.velo*.24+a.stf*.28+a.ctl*.24+best*.12+a.stm*(p.pos==='SP'?.12:.06);return Math.min(OMAX,Math.round(v/(p.pos==='SP'?1:.94)))}
  const w=OW[p.pos]||OW.IF;let v=0;for(const k in w)v+=(a[k]||0)*w[k];
  return Math.min(OMAX,Math.round(v));
}
// 별점 기준: ★★★ = 65~69, ★★★★★ = 88 이상
const ST_CUT=[45,50,55,60,65,70,75,81,88];
const st5=v=>.5+ST_CUT.filter(t=>v>=t).length*.5;
function stars(v,fuzzy){const s=st5(v);return `<span class="stars${fuzzy?' fz':''}" style="--v:${s/5*100}%" aria-label="별 ${s}개">★★★★★</span>`}
const acol=v=>v>=100?'#8e44d8':v>=80?'#2f80ed':v>=60?'#2ea55a':v>=40?'#e0a12a':'#e5483e';
const moodE=m=>m>=75?'😄':m>=55?'🙂':m>=35?'😐':'😠';   // 메일 글처럼 글자만 쓰는 곳
// 기분 얼굴 그림(외곽선 만화풍): 최고 초록·좋음 연두·보통 노랑·나쁨 빨강
const moodI=m=>{const i=m>=75?0:m>=55?1:m>=35?2:3,c=['#22a559','#8cc63f','#f2b632','#e5484d'][i],k='#24170f',L=`stroke="${k}" stroke-width="1.6" stroke-linecap="round" fill="none"`;
  const eye=i?`<circle cx="8.8" cy="9.6" r="1.4" fill="${k}"/><circle cx="15.2" cy="9.6" r="1.4" fill="${k}"/>`:`<path d="M7.2 9.6q1.6-2 3.2 0M13.6 9.6q1.6-2 3.2 0" ${L}/>`;
  return `<svg class="mood" viewBox="0 0 24 24" width="1.05em" height="1.05em" style="vertical-align:-.15em" role="img" aria-label="${['기분 최고','기분 좋음','기분 보통','기분 나쁨'][i]}"><circle cx="12" cy="12" r="10.5" fill="${c}" stroke="${k}" stroke-width="1.6"/>${eye}${i===3?`<path d="M6.8 6.6l3.4 1.4M17.2 6.6l-3.4 1.4" ${L}/>`:''}<path d="${['M7 13.5q5 4 10 0','M8 14q4 2.5 8 0','M8 14.5h8','M8 16q4-3 8 0'][i]}" ${L} stroke-width="1.7"/></svg>`};
const moodT=m=>m>=75?'아주 좋음':m>=55?'좋음':m>=35?'보통':'불만';

// ---- 스카우팅: 아는 만큼만 보인다
// 현재 능력치: 별은 항상 정확히 보이고, 세부 수치는 스카우팅 60% 이상이면 공개. 잠재력은 potView로 계속 추정만
// 다른 팀 선수: 종합 능력치·핫콜드존은 공개, 세부 능력치는 범위, 특성·잠재력은 스카우트를 보내야 공개
const known=p=>p.t===0||!!p.sc;
function attrView(p,k,v){
  if(known(p))return {txt:String(Math.round(v)),v:Math.round(v),ok:true};
  const err=21,h=hsh(p.id,k.length*7+k.charCodeAt(0));
  const lo=Math.round(cl(v-err*h,1,AMAX)),hi=Math.round(cl(lo+err,1,AMAX));
  return {txt:err<2?String(Math.round(v)):`${lo}~${hi}`,v:(lo+hi)/2,ok:false};
}
function ovrView(p){return ovr(p);const err=(100-p.kn)/100*24;return ovr(p)+(hsh(p.id,3)-.5)*err}
function potView(p){if(p.potRev)return p.pot;if(p.t===0){const e=scErr(p,G&&G.sc2?G.sc2.lv:3);return Math.max(ovr(p),p.pot+(hsh(p.id,9)*2-1)*e)}if(p.sc)return Math.max(ovr(p),p.sc.est??((p.sc.lo+p.sc.hi)/2));if(p.t===-1)return Math.max(ovr(p),p.pot+(hsh(p.id,9)*2-1)*scErr(p,3));return ovr(p)}
const potKnown=p=>p.potRev||p.t===0||p.t===-1||!!p.sc;   // 드래프트 후보(t=-1)는 스카우트 없이 Lv.3 추정(v0.97.29)
// 잠재력 추정 범위: 스카우트 오차(scErr)만큼 위아래로. 확정이면 한 숫자, 모르면 null
// 범위 = [max(현재, 추정−오차), min(99, 추정+오차)]
function potRange(p){if(p.potRev)return [p.pot,p.pot];const lv=p.t===0?(G&&G.sc2?G.sc2.lv:3):p.sc?p.sc.lv:p.t===-1?3:0;if(!lv)return null;
  const c=potView(p),e=scErr(p,lv),o=ovr(p);return [Math.round(Math.max(o,c-e)),Math.round(Math.min(99,Math.max(o,c+e)))]}
function potTxt(p){const r=potRange(p);if(!r)return '<span class="muted">?</span>';const col=acol((r[0]+r[1])/2);return r[0]===r[1]?`<b style="color:${col}">${r[0]}</b>`:`<b style="color:${col}">${r[0]}~${r[1]}</b>`}
function plog(p,t){p.log=p.log||[];p.log.unshift({y:G.year,d:G.day,t});if(p.log.length>30)p.log.pop()}

// ================= 일정 =================
// 시즌 길이: 10팀이 서로 SCYC번씩 → 팀당 9×SCYC경기 (10 → 90경기, v0.97.55 전엔 8팀×12 = 84경기). 팀 수는 G.teams.length(예전 세이브는 다음 시즌까지 8팀). 경기·주 단위로 쌓이는 값은 SK()(= 42 ÷ 경기 수)를 곱해 42경기 때 시즌 합계에 맞춘다
const SCYC=10,SK=()=>42/((G&&G.sched&&G.sched.length)||42),SFR=f=>Math.round(((G&&G.sched&&G.sched.length)||42)*f);
function makeSchedule(){
  const n=G.teams.length,ids=[...Array(n).keys()],rounds=[];
  for(let cyc=0;cyc<SCYC;cyc++){
    const arr=[...ids];
    for(let r=0;r<n-1;r++){
      const ms=[];for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];const flip=(r+cyc+i)%2;ms.push({h:flip?a:b,a:flip?b:a,res:null})}
      rounds.push(ms);arr.splice(1,0,arr.pop());
    }
  }
  const days=[];let d=7;while(days.length<rounds.length){if(dOf(d).getDay()!==1)days.push(d);d++}
  G.sched=rounds.map((ms,i)=>({day:days[i],ms,done:false}));
}
const roundOn=d=>G.sched.findIndex(r=>r.day===d);
const ourM=r=>G.sched[r].ms.find(m=>m.h===0||m.a===0);
function nextOur(){for(let i=0;i<G.sched.length;i++)if(!G.sched[i].done)return i;return -1}

// ================= 저장 =================
// 저장 슬롯 3칸: 1번은 예전 키 그대로(기존 세이브 유지). 옆에 목록용 요약(_m)을 따로 둬서 슬롯 화면이 큰 세이브를 읽지 않게 한다
const SLOTS=3,slotKey=n=>n===1?SAVE:SAVE+'_'+n,metaKey=n=>slotKey(n)+'_m';let SLOT=1,saveErr=0;
const clubNm=c=>{c=Object.assign({},CLUB0,c||{});return c.home+' '+c.nick};
const slotMeta=d=>{const t=(d.teams||[])[0]||{};return {club:clubNm(d.club),c1:(d.club||CLUB0).c1||CLUB0.c1,mgr:(d.mgr||{}).nm||'',year:d.year,day:d.day||0,phase:d.phase,w:t.w||0,l:t.l||0,dr:t.d||0,at:Date.now()}};
// 다이아는 슬롯 밖 기기 공통 {n,at}. 세이브에는 G.gp로 사본을 실어, 다른 기기에서 불러오면 더 최근 값으로 맞춤
const GEM_K=SAVE+'_gem';
function gemPool(){for(const k of [GEM_K,GEM_K+'2'])try{const o=JSON.parse(localStorage.getItem(k)||'null');if(o&&typeof o.n==='number')return o}catch(e){}return {n:0,at:0}}   // 2: 깨졌을 때 읽는 사본
function gemPut(n,fp){const o=gemPool(),s=JSON.stringify({n:Math.max(0,Math.round(n)||0),at:Math.max(Date.now(),o.at+1),fp:fp||o.fp||[]});try{localStorage.setItem(GEM_K,s)}catch(e){return false}try{localStorage.setItem(GEM_K+'2',s)}catch(e){}vQ(0,1);return true}   // fp: 첫 구매 2배를 이미 받은 묶음
function gemBind(g){if(!g)return;const d=Object.getOwnPropertyDescriptor(g,'gem');if(d&&d.get)return;
  const old=d&&typeof d.value==='number'?d.value:0;delete g.gem;
  if(old>0&&!g.gemAcc)gemPut(gemPool().n+old);g.gemAcc=1;   // 예전 세이브의 다이아는 한 번만 공통으로 옮김
  if(g.gp&&g.gp.at>gemPool().at)try{localStorage.setItem(GEM_K,JSON.stringify(g.gp))}catch(e){}
  Object.defineProperty(g,'gem',{get:()=>gemPool().n,set:v=>gemPut(v),enumerable:false,configurable:true})}
let savedAt=0;   // 이 탭이 마지막으로 저장하거나 불러온 때
// 저장 칸 읽기·쓰기는 모두 여기로. 저장소가 꽉 차면 메모리(SMEM)에 두고 예비 저장(safe.js)에 적어, 다음에 켤 때 거기서 읽는다
const SMEM={},V_DEL=SAVE+'_vdel',vQ=(n,now)=>{if(typeof vQueue==='function')vQueue(n,now)};
const slotRaw=n=>SMEM[n]?SMEM[n].raw:localStorage.getItem(slotKey(n)),slotMetaRaw=n=>SMEM[n]?SMEM[n].meta:localStorage.getItem(metaKey(n));
function slotPut(n,raw,meta,bk){try{localStorage.setItem(slotKey(n),raw);localStorage.setItem(metaKey(n),meta);delete SMEM[n]}catch(e){if(!bk&&!(typeof VT!=='undefined'&&VT.ok))throw e;SMEM[n]={raw,meta}}vDelMark(n,0);vQ(n)}   // bk: 예비에서 되돌리는 중
function vDelMark(n,v){let a=[];try{a=JSON.parse(localStorage.getItem(V_DEL)||'[]')}catch(e){}if(v==null)return a.includes(n);if(a.includes(n)!==!!v)try{localStorage.setItem(V_DEL,JSON.stringify(v?[...a,n]:a.filter(x=>x!==n)))}catch(e){}}   // 지운 칸 표시: 예비에서 되살아나지 않게
function save(){try{gemBind(G);G.gp=gemPool();G.nid=NID;const m=slotMeta(G);slotPut(SLOT,JSON.stringify(G),JSON.stringify(m));savedAt=m.at;saveErr=0;typeof cloudQueue==='function'&&cloudQueue(SLOT)}
  catch(e){saveFail()}}
function saveFail(){if(!(saveErr++%10)&&typeof toast==='function')toast('⚠️ 저장에 실패했어요. 기기 저장 공간을 확인해 주세요')}
function slotInfo(n){try{const m=slotMetaRaw(n);if(m)return JSON.parse(m);const d=slotRaw(n);if(!d)return null;const i=slotMeta(JSON.parse(d));i.at=0;return i}catch(e){return null}}
function delSlot(n){delete SMEM[n];vDelMark(n,1);vQ(n,1);try{localStorage.removeItem(slotKey(n));localStorage.removeItem(metaKey(n));localStorage.removeItem(SAVE+'_live'+n)}catch(e){}}
// v0.97.27: 모든 선수 잠재력 +1(새로 만드는 선수는 genPlayer·makeRookie에서, 예전 세이브는 migrate에서 한 번)
const POT_UP=1;
function migrate(d){
  for(const id in d.P){const p=d.P[id];if(p&&p.a&&p.a.velo!=null&&p.a.hld==null)p.a.hld=Math.round(Math.max(20,Math.min(95,p.a.ctl*.7+15+(Math.random()-.5)*20)))}
  if(d.v===1){for(const id in d.P){const p=d.P[id];for(const k in p.a)p.a[k]=Math.round(p.a[k]*5);if(p.pt)p.pt.forEach(x=>x.v=Math.round(x.v*5))}d.v=2}
  // 무브먼트 → 구위(stf): 구속·무브먼트 평균으로 시작하고 무브먼트는 없앤다 (예전 홈런 공식의 구위와 같은 값)
  for(const id in d.P){const p=d.P[id];if(p&&p.a&&p.a.mov!=null){if(p.a.stf==null)p.a.stf=Math.round((p.a.velo+p.a.mov)/2);delete p.a.mov}}
  if(d.v===2){
    for(const id in d.P){const p=d.P[id];p.mor=p.mor??65;p.kn=p.kn??(p.t===0?100:ri(10,30));p.car=p.car||{};p.cy=p.cy??0;p.log=p.log||[];p.ms=p.ms||{};p.mentor=p.mentor||0}
    Object.assign(d,{v:3,year:2027,phase:'season',fac:{stad:1,train:1,scout:1,youth:1},focus:-1,goals:{},rnum:[],hist:[],legends:[],prospects:[],dp:{hr:0,k:0,w:0},att:0});
    d.retired=undefined;
  }
  if(d.v===3&&!d.staff){d.staff={bat:genCoach('bat',2),pit:genCoach('pit',2),fld:genCoach('fld',2),trn:genCoach('trn',2)};d.staffPool=null;for(const id in d.P){const p=d.P[id];p.cond=p.cond??90;p.tf=p.tf||'bal'}}
  return d;
}
function load(n){const s0=SLOT,g0=G,bad=()=>{SLOT=s0;if(G!==g0){G=g0;applyClub(g0&&g0.club)}return false};   // 못 읽으면 보던 칸으로 되돌린다(하던 게임이 그 칸을 덮어쓰지 않게)
  if(n)SLOT=n;try{let d=JSON.parse(slotRaw(SLOT)||'null');if(!d||!d.P||!d.teams)return bad();
  G=d;const gm=!d.gemAcc;gemBind(G);if(gm)try{slotPut(SLOT,JSON.stringify(G),slotMetaRaw(SLOT)||JSON.stringify(slotMeta(G)))}catch(e){}migrate(G);applyClub(G.club);
  // 롱릴리프 2명으로 바뀐 뒤 처음 불러올 때: 기존 불펜 구성에서 추격조 뒤쪽(모자라면 필승조 뒤쪽) 투수를 롱릴리프로 옮김
  // 추격조 최대 3명: 넘치는 투수는 엔트리 제외로
  // 정신·체력 능력치를 실력과 따로 다시 뽑는다(전에는 실력과 같이 높았음)
  if(!G.statFix){G.statFix=1;for(const id in G.P){const p=G.P[id];const lvl=ovr(p);for(const k in MA)p.a[k]=mentalVal(lvl);for(const k in FA)p.a[k]=mentalVal(lvl);delete p.wrk0;delete p.ldr0;traitStat(p)}}
  // 구종 최대 100으로 바뀐 뒤 처음 불러올 때 넘는 값을 100으로
  // 투구폼이 생기기 전 세이브: 투수마다 한 번 뽑고, 사이드·언더면 포크를 다른 구종으로
  if(!G.armFix){G.armFix=1;for(const id in G.P){const p=G.P[id];if(p.pt&&!p.arm){p.arm=pickArm();if(p.arm!=='O')noFork(p)}}}
  if(!G.undFix){G.undFix=1;for(const id in G.P){const p=G.P[id];if(p.arm==='U'&&p.a)p.a.velo=Math.max(1,p.a.velo-UND_VELO)}}   // 기존 언더핸드 투수도 구속을 낮춘다(한 번만)
  if(!G.undFix2){G.undFix2=1;for(const id in G.P){const p=G.P[id];if(p.arm==='U'&&p.a)p.a.stf=Math.min(AMAX,p.a.stf+13)}}   // 낮춘 구속만큼 구위를 올린다(한 번만, v0.86.2 값)
  if(!G.undFix3){G.undFix3=1;for(const id in G.P){const p=G.P[id];if(p.arm==='U'&&p.a){p.a.stf=Math.max(1,p.a.stf-5);if(p.pt)p.pt.forEach(x=>{if(x.nm!=='너클볼')x.v=Math.min(PTMAX,x.v+12)})}}}   // v0.86.3: 구위 +13 → +8, 구종 +12(한 번만)
  if(!G.undFix4){G.undFix4=1;for(const id in G.P){const p=G.P[id];if(p.arm==='U'&&p.a){p.a.stf=Math.min(AMAX,p.a.stf+2);for(const k of ['ctl','stm','hld'])p.a[k]=Math.min(AMAX,p.a[k]+UND_ALL);if(p.pt)p.pt.forEach(x=>{if(x.nm!=='너클볼')x.v=Math.max(1,x.v-10)})}}}   // v0.86.4: 구위 +8 → +10, 구종 +12 → +2, 제구·스태미나·견제 +2(한 번만)
  if(!G.potUp){G.potUp=1;for(const id in G.P){const p=G.P[id];if(p&&p.pot!=null)p.pot+=POT_UP}}
  if(!G.undFix5){G.undFix5=1;for(const id in G.P){const p=G.P[id];if(p.arm!=='U'||!p.a)continue;   // v0.86.5: 견제·나머지 구종 +2는 되돌리고 견제를 절반으로(한 번만)
    p.a.hld=Math.max(1,Math.round((p.a.hld-UND_ALL)*UND_HLD));if(p.pt){const b=p.pt.reduce((a,x)=>x.v>a.v?x:a);p.pt.forEach(x=>{if(x!==b&&x.nm!=='너클볼')x.v=Math.max(1,x.v-UND_ALL)})}}}
  if(!G.armFix2){G.armFix2=1;for(const id in G.P){const p=G.P[id];if(p.arm&&p.arm!=='O')noFork(p)}}   // 능력치 다시 뽑기에서 폼만 안 바뀌어 생긴 사이드·언더 포크 정리
  if(!G.ptCap){G.ptCap=1;for(const id in G.P){const p=G.P[id];if(p.pt)p.pt.forEach(x=>x.v=Math.min(PTMAX,x.v))}}
  // 불펜 그룹 인원 제한(v0.97.7): 필승조 3·추격조 3·롱릴리프 2를 넘는 선수는 엔트리 제외로
  if(!G.penFix){G.penFix=1;for(const tm of G.teams||[]){if(!tm.pen)continue;const [w,c]=penSplit(tm),g=[tm.pen.slice(0,w),tm.pen.slice(w,w+c),tm.pen.slice(w+c)].map((x,i)=>x.slice(0,PEN_MAX[i]));tm.pen=g.flat();tm.pg=[g[0].length,g[1].length]}}
  if(!G.chaseFix){G.chaseFix=1;for(const tm of G.teams||[]){if(!tm.pen||!tm.pg)continue;const [w,cc]=tm.pg;if(cc>3){const drop=tm.pen.slice(w+3,w+cc);tm.pen=tm.pen.filter(i=>!drop.includes(i));tm.pg=[w,3]}}}
  // v0.96.7: 포지션이 지명타자인 선수는 팀에서 가장 적은 수비 포지션 중 OVR이 가장 높게 나오는 곳으로 옮김(능력치는 그대로)
  if(!G.dhFix){G.dhFix=1;const FP=['C','1B','2B','3B','SS','LF','CF','RF'];
    for(const id in G.P){const p=G.P[id];if(p.pos!=='DH')continue;const tm=p.t>=0&&G.teams[p.t];
      const cnt=pos=>tm?tm.ids.filter(i=>G.P[i]&&G.P[i].pos===pos).length:0,lo=Math.min(...FP.map(cnt));
      const ov=pos=>{p.pos=pos;return ovr(p)};p.pos=FP.filter(x=>cnt(x)===lo).sort((a,b)=>ov(b)-ov(a))[0]}}
  if(!G.longFix){G.longFix=1;for(const tm of G.teams||[]){if(!tm.pen||!tm.pg)continue;const n=tm.pen.length;let [w,cc]=tm.pg;w=Math.min(w,n);cc=Math.min(cc,n-w);let l=n-w-cc;
    while(l<2&&n>=5){if(cc>0)cc--;else if(w>1)w--;else break;l++}tm.pg=[w,cc]}}NID=Math.max(G.nid||0,...Object.keys(G.P).map(k=>+k+1));
  if(!G.nwid&&G.news){const n=G.nwid=G.news.length;G.news.forEach((x,i)=>x.id=n-i)}   // 전에는 뉴스 번호가 겹쳐 다른 기사가 열렸다
  if(!G.prospects.length)makeProspects();if(!G.staffPool)genStaffPool();if(typeof gemFlush==='function')gemFlush();savedAt=(slotInfo(SLOT)||{}).at||0;return true}catch(e){console.error(e)}return bad()}
function hasSave(){try{for(let n=1;n<=SLOTS;n++)if(slotRaw(n))return true}catch(e){}return false}
// 앱을 닫거나 다른 앱으로 갈 때도 저장(휴대폰은 밀어서 끌 때 pagehide가 안 와서 뒤로 갈 때 미리). 바뀐 게 없으면 저장 시각을 새로 찍지 않는다(클라우드는 시각이 최근인 쪽을 쓰므로)
// 다른 탭에서 더 나중에 저장했으면(savedAt보다 새것) 덮어쓰지 않는다. 다른 탭에서 지운 칸도 되살리지 않는다
const saveBye=()=>{if(G&&slotRaw(SLOT)&&((slotInfo(SLOT)||{}).at||0)<=savedAt&&JSON.stringify(G)!==slotRaw(SLOT))save()};
addEventListener('pagehide',saveBye);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveBye()});

// ================= 부상·체력·훈련·코치 =================
// 부상 종류: [이름, 최소 일수, 최대 일수, 나올 확률 가중치]
const INJ_B=[['손목 타박상',3,7,3],['무릎 타박상',3,8,3],['옆구리 결림',5,14,2],['허리 근육통',5,15,2],['발목 염좌',7,21,2],['햄스트링 통증',10,25,2],['햄스트링 파열',30,60,.5],['손목 골절',40,80,.3]];
const INJ_P=[['손가락 물집',3,7,3],['허리 근육통',5,15,2],['옆구리 결림',7,18,2],['어깨 염증',10,25,2],['팔꿈치 통증',20,45,1],['팔꿈치 인대 손상',60,120,.2]];
const TF_B={bal:['균형','모든 능력치를 고르게'],con:['컨택','컨택'],pow:['파워','파워'],eye:['선구안','선구안'],run:['주루','스피드·도루·주루 센스'],def:['수비','수비 범위·포구·송구']};
const TF_P={bal:['균형','모든 능력치를 고르게'],velo:['구속','구속'],stf:['구위','구위'],ctl:['제구','제구'],mov:['구종','구종 능력치'],stm:['체력','스태미나']};
const TF_KEYS={con:['con'],pow:['pow'],eye:['eye'],run:['spd','stl','br'],def:['rng','fld','arm'],velo:['velo'],stf:['stf'],ctl:['ctl'],mov:['pt'],stm:['stm','sta']};
const STAFF={bat:['🏏','타격코치','타자 성장 속도'],pit:['⚾','투수코치','투수 성장 속도'],fld:['🧤','수비·주루코치','수비·주루 능력치 성장'],trn:['🩺','트레이너','부상 확률↓·회복 속도↑·체력 회복↑']};
function genCoach(role,stars){const st=stars||cl(Math.round(1.5+R()*3.5),1,5);return {role,nm:nmUniq(()=>pick(SUR)+pick(GIV)),st,sal:Math.round((1500+st*st*900)/100)*100,age:ri(38,64),ap:makeAp(false)}}
const injured=p=>!!(p&&p.inj&&p.inj.d>0);
