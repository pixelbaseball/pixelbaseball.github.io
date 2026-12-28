// ================= 직접 플레이 (컴프야식 세로 한 손 조작) =================
// 타격: 커서를 드래그로 옮기고, 공이 존을 지날 때 탭해서 스윙. 커서 크기 = 컨택 + 그 칸의 핫/콜드
// 투구: 구종 선택 → 코스 지정(드래그/탭) → '투구' → 줄어드는 링을 타이밍 맞춰 탭
// 타격 화면 카메라: 높이 PCAMY(m)·지평선 PHZ. 존 화면 위치 = PHZ+(PCAMY−Y)×ZS 이라 PCAMY를 낮춘 만큼(×ZS) PHZ를 내리면 존은 그대로, 배경·투수만 내려온다
const PW=180,PH=320,ZS=118,PD=6,PF=ZS*PD,PCAMY=.8,UP=25,PHZ=191-UP,PCX=90,BGD=PHZ-156;   // UP: 장면 전체(존·타자·투수·배경)를 위로 올린 픽셀(하늘↓ 그라운드↑). BGD: 예전(1.1m·156) 대비 배경 이동
const ZXm=.22,ZTOP=.72,ZBOT=.12,ZMID=(ZTOP+ZBOT)/2,ZH=ZTOP-ZBOT,ZK=ZH/.6;   // 크기는 원래(.48~1.08m)와 같고 위치만 2등신 타자의 무릎~가슴으로 내림. ZK: 원래 높이 대비 비율
const prj=(X,Y,Z)=>{const s=PF/(Z+PD);return [PCX+X*s,PHZ+(PCAMY-Y)*s,s]};
const zx=X=>PCX+X*ZS,zy=Y=>PHZ+(PCAMY-Y)*ZS;
const ZLx=zx(-ZXm),ZRx=zx(ZXm),ZTy=zy(ZTOP),ZBy=zy(ZBOT),CWd=(ZRx-ZLx)/3,CHt=(ZBy-ZTy)/3;
const SLOW=.45;   // 직접 플레이 난이도는 쉬움 고정(v0.99.19, 예전 보통 .6·프로 .8)
const FB_ARM={S:[-5,-8.5,-2],U:[-2,-3,-5]};   // 사이드 포심 = 투심(팔 쪽으로 휘며 가라앉음), 언더 포심 = 라이징(덜 떨어져 떠오르는 느낌, 조금 느림)
// 결과 글자 색: 내가 타자든 투수든 같게 — 안타·출루·세이프 하늘색, 아웃 주황
const C_SAFE='#7fe0ff',C_OUT='#ff9a7a';
const PT={너클볼:[0,-10.5,0],포심:[-2.5,-6,0],슬라이더:[5.5,-9.5,-14],커브:[3,-16,-27],체인지업:[-4,-10.5,-16],포크:[-1,-13,-12],싱커:[-4.5,-9,-4],커터:[2.5,-7.5,-6]};
const cellOf=(X,Y)=>{const c=Math.min(2,Math.max(0,Math.floor((X+ZXm)/(2*ZXm/3)))),r=Math.min(2,Math.max(0,Math.floor((ZTOP-Y)/((ZTOP-ZBOT)/3))));return r*3+c};
const inZ=(X,Y)=>Math.abs(X)<=ZXm+.037&&Y<=ZTOP+.037&&Y>=ZBOT-.037;
const cellXY=i=>[-ZXm+(i%3+.5)*(2*ZXm/3),ZTOP-((i/3|0)+.5)*((ZTOP-ZBOT)/3)];
const scrToM=(x,y)=>[(x-PCX)/ZS,PCAMY-(y-PHZ)/ZS];

let PL=null,pRaf=0,pg=null;

// ---------- 배경 (한 번만) ----------
let PBG=null;
function playBg(){
  const rk=PL&&PL.me===1&&G.rnum?G.rnum.map(r=>r.num).join(','):'';   // 영구결번 명판은 우리 홈경기에만
  if(PBG&&PBG.rk===rk)return PBG;const b=document.createElement('canvas');b.rk=rk;b.width=PW;b.height=PH;const x=b.getContext('2d');
  const fr=(a,c,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(c),w,h)};
  for(let y=0;y<150+BGD;y++){const t=Math.max(0,y-BGD)/150;fr(0,y,PW,1,`rgb(${14+t*10|0},${14+t*8|0},${44+t*16|0})`)}
  x.translate(0,BGD);
  const crowd=['#e85d75','#f2c14e','#6fb3e0','#e9ebf5','#9b7fd4','#4a4686','#2e2a5c'];
  for(let y=46;y<141;y+=2){const st=y<92?3:2;for(let i=(y/2%2)|0;i<PW;i+=st)if(((i*31+y*17)%11)>1)fr(i,y,1+(y>100?1:0),1,crowd[(i*7+y*13)%crowd.length])}
  fr(0,90,PW,3,'#1a1740');fr(0,92,PW,1,'#3b3670');
  if(rk){const ns=rk.split(','),W=16,GAP=6,tot=ns.length*(W+GAP)-GAP,x0=Math.round(PW/2-tot/2),c1=TEAMS[0].c1,O='#2a1d14';   // 최대 4개(RN_MAX)
    fr(0,87,PW,10,'#1a1740');fr(0,87,PW,1,'#3b3670');fr(0,96,PW,1,'#3b3670');                                  // 2층 난간 띠(명판 자리)
    ns.forEach((n,i)=>{const X=x0+i*(W+GAP);fr(X-1,86,W+2,12,O);fr(X,87,W,10,'#fafafa');fr(X,87,W,2,c1);
      String(n).split('').forEach((d,j,a)=>{const pat=DIG[d];if(!pat)return;const dx=X+W/2-(a.length*4-1)/2+j*4;for(let k=0;k<15;k++)if(pat[k]==='1')fr(dx+k%3,90+Math.floor(k/3),1,1,c1)})});
    for(const lx of[x0-5,x0+tot+3])fr(lx,90,2,2,'#ffd23f')}
  for(const lx of[8,166]){fr(lx-4,6,12,7,'#fff8d2');fr(lx-6,4,16,11,'#fff8d222');fr(lx,13,3,34,'#3a3a52')}
  fr(0,141,PW,23,'#173a2b');fr(0,141,PW,1,'#f2c14e');
  for(let i=4;i<PW;i+=22)fr(i,150,10,6,'#21523c');
  x.setTransform(1,0,0,1,0,0);
  const img=x.getImageData(0,0,PW,PH),dd=img.data;
  for(let y=164+BGD;y<PH;y++){const z=PF*PCAMY/(y+.5-PHZ)-PD,s=PF/(z+PD);
    for(let i=0;i<PW;i++){const X=(i+.5-PCX)/s,r=Math.hypot(X,z),ang=Math.abs(Math.atan2(X,z)),dm=Math.hypot(X,z-18.4);
      let c=(Math.floor(z/3.2)%2)?[43,114,56]:[49,124,62];
      if(ang>Math.PI/4)c=[c[0]-8,c[1]-14,c[2]-8];
      const inF=Math.abs(X)+Math.abs(z-19.4)<17.6||z<6;   // 홈 근처 6m까지는 잔디(아래 홈 흙 경계가 정함)
      // 홈 흙 경계: 가운데가 조금 더 먼 완만한 곡선 → 화면에서는 위로 볼록. z경계 = 2.6 − 0.3×X²
      if((dm<29&&!inF&&ang<=Math.PI/4+.02)||dm<2.75||z<2.6-.3*X*X)c=dm<2.75?[190,134,80]:[168,112,63];
      if(Math.abs(Math.abs(X)-z)<.09&&z>0&&r<105)c=[236,236,228];
      if(z<1.3&&z>-1.3){const ax=Math.abs(X);if((Math.abs(ax-.33)<.03||Math.abs(ax-1.55)<.03)||(Math.abs(Math.abs(z)-1.2)<.03&&ax>.33&&ax<1.55))c=[230,226,214]}
      const pz=-z;if(pz>=0&&pz<=.43&&Math.abs(X)<=(pz<.215?.215:.215-(pz-.215)))c=[250,250,250];
      const fog=Math.max(0,Math.min(1,(z-30)/90))*.35;c=c.map(v=>v*(1-fog)+30*fog);
      const k=(y*PW+i)*4;dd[k]=c[0];dd[k+1]=c[1];dd[k+2]=c[2];dd[k+3]=255}}
  x.putImageData(img,0,0);
  const [rx,ry,rs]=prj(0,.25,18.4);fr(rx-.3*rs,ry,.6*rs,1,'#fff');
  return PBG=b;
}

// ---------- 그리기 도구 ----------
const fr=(x,y,w,h,c)=>{pg.fillStyle=c;pg.fillRect(Math.round(x),Math.round(y),w,h)};
function thick(x0,y0,x1,y1,w,c){pg.fillStyle=c;const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));const o=w/2;
  for(let i=0;i<=n;i++){const t=i/n;pg.fillRect(Math.round(x0+(x1-x0)*t-o),Math.round(y0+(y1-y0)*t-o),Math.max(1,Math.round(w)),Math.max(1,Math.round(w)))}}
function disc(x,y,r,c){x=Math.round(x);y=Math.round(y);const rr=Math.max(0,Math.round(r));pg.fillStyle=c;
  if(rr<1){pg.fillRect(x,y,1,1);return}for(let dy=-rr;dy<=rr;dy++){const hw=Math.floor(Math.sqrt(rr*rr-dy*dy+.5));pg.fillRect(x-hw,y+dy,hw*2+1,1)}}
function ring(x,y,r,c,w=1){pg.fillStyle=c;const n=Math.max(12,Math.round(r*6));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pg.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),w,w)}}
function ballD(x,y,r){disc(x,y,r,'#fdfdf6');const rr=Math.round(r);if(rr>=2){fr(x-rr*.5,y-rr*.4,1,1,'#d22');fr(x+rr*.4,y+rr*.3,1,1,'#d22')}}

// ---------- 투수 ----------
const POSE={
 set:{hd:[0,1.78,18.4],nk:[0,1.55,18.4],hp:[0,.98,18.4],rh:[.02,1.3,18.2],lh:[.06,1.3,18.2],re:[-.2,1.25,18.3],le:[.22,1.25,18.3],rk:[-.14,.5,18.4],lk:[.14,.5,18.4],rf:[-.16,0,18.4],lf:[.16,0,18.4]},
 kick:{hd:[-.05,1.82,18.5],nk:[-.05,1.58,18.5],hp:[-.04,1,18.5],rh:[0,1.42,18.3],lh:[.04,1.42,18.3],re:[-.2,1.35,18.4],le:[.22,1.35,18.4],rk:[-.12,.5,18.5],lk:[.2,1.02,18.2],rf:[-.14,0,18.5],lf:[.12,.62,18.3]},
 stride:{hd:[.05,1.65,18],nk:[.04,1.42,18],hp:[0,.9,18.2],rh:[-.66,1.72,18.7],lh:[.45,1.45,17.7],re:[-.44,1.5,18.5],le:[.32,1.4,17.9],rk:[-.2,.45,18.5],lk:[.22,.5,17.6],rf:[-.2,0,18.6],lf:[.2,0,17.2]},
 rel:{hd:[.02,1.55,17.6],nk:[0,1.35,17.7],hp:[0,.85,18],rh:[-.42,1.78,17],lh:[.25,1.05,17.9],re:[-.38,1.55,17.3],le:[.22,1.2,17.8],rk:[-.18,.5,18.3],lk:[.18,.48,17.3],rf:[-.15,.1,18.6],lf:[.2,0,17.2]},
 fol:{hd:[.06,1.35,17.4],nk:[.05,1.15,17.5],hp:[0,.82,17.8],rh:[.38,.72,17.3],lh:[.3,1,17.8],re:[.12,1,17.3],le:[.3,1.15,17.7],rk:[-.1,.65,18],lk:[.18,.48,17.3],rf:[-.08,.4,18.3],lf:[.2,0,17.2]}
};
const KEY=[[0,'set'],[450,'kick'],[800,'stride'],[900,'rel'],[1150,'fol'],[2400,'fol'],[2800,'set']];
const REL_MS=900;
function poseAt(ms){
  let a=KEY[0],b=KEY[KEY.length-1];
  for(let i=0;i<KEY.length-1;i++)if(ms>=KEY[i][0]&&ms<KEY[i+1][0]){a=KEY[i];b=KEY[i+1];break}
  if(ms>=b[0])return POSE[b[1]];
  let t=(ms-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);
  const A0=POSE[a[1]],B0=POSE[b[1]],o={};for(const k in A0)o[k]=A0[k].map((v,i)=>v+(B0[k][i]-v)*t);return o;
}
const PSC=1,MOUND_Y=Math.round(prj(0,.25,18.4)[1]);
// 지친 투수: 이번 경기 투구 수가 한계(curLim)를 넘으면 머리 옆에 땀방울
const pTired=()=>PL&&PL.g&&PL.ft!=null&&PL.p&&PL.g.cur[PL.ft]&&PL.g.cur[PL.ft].id===PL.p.id&&PL.g.cur[PL.ft].pc>curLim(PL.g.cur[PL.ft],PL.p);
function sweat(hx,hy,sc,now){for(let k=0;k<3;k++){const ph=(now/700+k/3)%1,x=hx+[-10,9,13][k]*sc,y=hy+([2,0,6][k]+ph*7)*sc;pg.globalAlpha=1-ph;fr(Math.round(x),Math.round(y),Math.max(1,Math.round(1.5*sc)),Math.max(2,Math.round(2.5*sc)),'#9fe3ff');fr(Math.round(x),Math.round(y),Math.max(1,Math.round(.8*sc)),Math.max(1,Math.round(.8*sc)),'#fff')}pg.globalAlpha=1}
function drawPitcher(ms,p,now){
  const img=pitcherAnim(p,ms,false),lefty=p.thr==='L';
  const bob=ms<250?Math.round(Math.sin(now/400)*.6):0;
  const w=PSW*PSC,h=PSH*PSC,left=PCX-32*PSC,top=MOUND_Y-PFOOT*PSC+bob;
  pg.globalAlpha=.3;disc(PCX,MOUND_Y+1,5,'#000');pg.globalAlpha=1;
  if(lefty){pg.save();pg.translate(PCX*2,0);pg.scale(-1,1);pg.drawImage(img,left,top,w,h);pg.restore()}else pg.drawImage(img,left,top,w,h);
  if(pTired())sweat(PCX,top+6*PSC,PSC,now);
}
function relPoint(p){const R=pRelPx(p),sx0=PCX+(R[0]-32)*PSC,sy=MOUND_Y+(R[1]-PFOOT)*PSC,sx=p.thr==='L'?PCX*2-sx0:sx0;const s=PF/(17+PD);return [(sx-PCX)/s,PCAMY-(sy-PHZ)/s,17]}
// 수비수 (보기 좋은 위치에 배치한 치비)
// 예전 카메라(1.1m·지평선 156)에서 잡은 발 위치 → 지금 카메라로: 땅 위 점은 y = PHZ + 높이×s
const FANCH=Object.fromEntries(Object.entries({LF:[34,163,11],CF:[118,161,10],RF:[150,163,11],SS:[58,170,17],'2B':[124,170,17],'3B':[24,180,20],'1B':[158,180,20]}).map(([k,[x,y,h]])=>[k,[x,Math.round(PHZ+PCAMY*(y-156)/1.1),h]]));
function drawFielders(now){
  const F=fielders(PL.g,PL.ft);   // 이번 타석의 수비 팀(3아웃 뒤 공수가 바뀌어도 결과 화면이 끝날 때까지 그대로)
  for(const k of['LF','CF','RF','SS','2B','3B','1B']){const p=F[k],[x,y,h]=FANCH[k],w=Math.round(h*20/24),bob=Math.round(Math.sin(now/500+x)*.5);
    pg.globalAlpha=.3;fr(x-w/2,y-1,w,2,'#000');pg.globalAlpha=1;pg.drawImage(avC(p),Math.round(x-w/2),Math.round(y-h+bob),w,h)}
}
// ---------- 타자 (앞쪽 크게) ----------
const lerp=(a,b,t)=>a+(b-a)*t;
const BSC=2.8,BLEFT=-22,BFOOT=290-UP;   // 발 위치: 타석 박스 가운데(홈플레이트 옆, z≈0)
function drawBatter(now,b,sw,hold){
  let img=sw?batterSwing(b,now-sw.t):null;
  if(!img&&hold)img=batterStride(b,now-(PL.holdT||now));   // 누르는 동안 로딩→스트라이드→착지
  const S2=2.1,bob=img?0:Math.round(Math.sin(now/450));img=img||batterFrame3(b);
  const w=BAT2_W*S2,h=BAT2_H*S2,left=-36,top=BFOOT-(BAT2_H-1)*S2+bob;
  if(b.bats==='L'){pg.save();pg.translate(PW,0);pg.scale(-1,1);pg.drawImage(img,left,top,w,h);pg.restore()}else pg.drawImage(img,left,top,w,h);
}
// ---------- 소리 ----------
let AC=null;
// 효과음·진동은 기기 공통(SAVE+'_dopt'). 아직 안 골랐으면 예전 세이브 값(G.mute·G.opt.noVib)을 따름
const DOPT_K=SAVE+'_dopt';
function dopt(){try{return JSON.parse(localStorage.getItem(DOPT_K)||'{}')||{}}catch(e){return {}}}
function doptSet(k,v){const o=dopt();o[k]=v;try{localStorage.setItem(DOPT_K,JSON.stringify(o))}catch(e){}}
function isMute(){const o=dopt();return 'm' in o?!!o.m:!!(G&&G.mute)}
function noVib(){const o=dopt();return 'v' in o?!!o.v:!!(G&&G.opt&&G.opt.noVib)}
function ac(){if(isMute())return null;try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();acOn()}catch(e){AC=null}return AC}
// 아이폰은 전화·다른 앱 뒤에 상태가 'suspended'가 아니라 'interrupted'라 running이 아니면 모두 깨운다
function acOn(){if(AC&&AC.state!=='running')AC.resume().catch(()=>{})}
// 배경음악: 처음 화면(title)은 빠르고 신나는 곡(하이햇·통통 베이스), 운영 화면(hub)은 통통 튀는 8마디 칩튠, 명예의 전당(hall)은 느리고 웅장한 곡(톱니파 주선율 + 화음). 0.25초 앞까지 미리 예약해 반복.
// 기기 공통 dopt b(끄면 true), 효과음을 꺼도 같이 꺼짐. 다른 화면(처음 화면·경기 등)은 조용히
const BGM={
  hub:{m:'E5 G5 A5 G5 E5 D5 C5 D5 E5 E5 G5 E5 D5 - - - C5 E5 G5 A5 G5 E5 D5 C5 D5 E5 D5 C5 A4 - - - F4 A4 C5 A4 G4 B4 D5 B4 E5 G5 A5 G5 E5 D5 C5 D5 C5 E5 D5 B4 C5 - E5 - C5 - - - - - - -'.split(' '),b:'C3 C3 G3 G3 A2 A2 E3 E3 F2 F2 C3 C3 G2 G2 G2 G2'.split(' '),s:.2,lt:'square',lv:.025,bt:'triangle',bv:.05},
  title:{m:'G4 C5 E5 G5 E5 C5 G5 - A5 G5 E5 C5 D5 E5 C5 - G4 C5 E5 G5 A5 G5 E5 C5 D5 - E5 - D5 - - - F5 E5 D5 C5 A4 C5 F5 - E5 D5 C5 G4 C5 E5 G5 - A5 G5 F5 E5 D5 C5 B4 D5 C5 - G5 - C6 - - -'.split(' '),b:'C3 C4 C3 C4 C3 C4 C3 C4 F2 F3 F2 F3 G2 G3 G2 G3 C3 C4 C3 C4 A2 A3 A2 A3 F2 F3 F2 F3 G2 G3 G2 G3'.split(' '),s:.15,lt:'square',lv:.028,bt:'square',bv:.03,bs:2,hat:1},
  hall:{m:'C4 - G4 - C5 - - - E5 - D5 C5 G4 - - - A4 - C5 - F5 - - - E5 - D5 - C5 - - - G4 - C5 - E5 - G5 - - - A5 - G5 F5 E5 - D5 - C5 - G4 - E5 - D5 - C5 - - - - -'.split(' '),b:'C2 C2 E2 E2 F2 F2 C2 C2 F2 F2 C2 C2 G2 G2 C2 C2'.split(' '),s:.32,lt:'sawtooth',lv:.018,bt:'triangle',bv:.07,pad:1}};
const nf=n=>440*2**(('C D EF G A B'.indexOf(n[0])+12*(+n.slice(-1)-4)-9)/12);
let bgmT=0,bgmI=0,bgmIv=0,bgmK='';
function bgmOn(){return !dopt().b&&!isMute()}
function bgmTick(){const a=AC,k=V.v,tr=BGM[k];if(!a||!bgmOn()||!tr||document.hidden){bgmStop();return}
  if(k!==bgmK){bgmK=k;bgmI=0;bgmT=0}
  if(bgmT<a.currentTime)bgmT=a.currentTime+.05;
  while(bgmT<a.currentTime+.25){const m=tr.m[bgmI%tr.m.length];
    if(m!=='-')bgmNote(a,tr.lt,nf(m),bgmT,tr.s*(tr.pad?1.6:.9),tr.lv);
    if(tr.hat&&bgmI%2)bgmHat(a,bgmT);   // 엇박 하이햇으로 신나게
    const bs=tr.bs||4;if(bgmI%bs===0){const b=nf(tr.b[Math.floor(bgmI/bs)%tr.b.length]);bgmNote(a,tr.bt,b,bgmT,tr.s*(bs-.1)*.9,tr.bv);
      if(tr.pad){bgmNote(a,'triangle',b*2,bgmT,tr.s*3.8,.03);bgmNote(a,'triangle',b*3,bgmT,tr.s*3.8,.02);bgmNote(a,'triangle',b*5,bgmT,tr.s*3.8,.012)}}   // 근음 위 옥타브·5도·3도 화음
    bgmT+=tr.s;bgmI++}}
function bgmNote(a,type,f,t,d,v){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
function bgmHat(a,t){const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*.04|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);n.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=a.createGain();g.gain.value=.05;n.connect(f).connect(g).connect(a.destination);n.start(t)}
function bgmStart(){if(bgmIv||!bgmOn()||!BGM[V.v])return;const a=ac();if(!a)return;bgmT=0;bgmIv=setInterval(bgmTick,100);bgmTick()}
function bgmStop(){if(bgmIv){clearInterval(bgmIv);bgmIv=0}}
for(const e of ['pointerdown','click'])document.addEventListener(e,()=>{try{acOn()}catch(e){}if(typeof V!=='undefined')bgmStart()},true);   // 브라우저는 첫 터치 뒤에만 소리를 냄
// 효과음(모두 Web Audio로 합성). nz: 걸러 낸 잡음을 t초에 시작, 필터 주파수 f0→f1로 미끄러짐
function nz(t,dur,type,f0,f1,vol,q=1){const a=ac();if(!a)return;t=Math.max(t||0,a.currentTime);const n=a.createBufferSource(),buf=a.createBuffer(1,Math.max(1,a.sampleRate*dur|0),a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=buf;const f=a.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f).connect(g).connect(a.destination);n.start(t);n.stop(t+dur+.02)}
function tn(t,f0,f1,dur,vol,type='sine'){const a=ac();if(!a)return;t=Math.max(t||0,a.currentTime);const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
const aNow=()=>{const a=ac();return a?a.currentTime:0};
const sfx={
  crack:q=>{const t=aNow();nz(t,.05,'highpass',3000,2000,.6+.5*q);nz(t,.12,'bandpass',1700,900,.5*q+.15,3);tn(t,180,90,.1,.35*q+.1,'triangle')},   // 나무 배트 '딱': 높은 잡음 + 울림 + 낮은 쿵
  mitt:()=>{const t=aNow();nz(t,.06,'lowpass',900,300,.9);tn(t,130,70,.07,.3)},   // 미트 '팡'
  whoosh:()=>nz(aNow(),.22,'bandpass',300,1800,.4,1.2),   // 배트 휘두르는 '휙'(낮은 음 → 높은 음)
  pitch:()=>nz(aNow(),.18,'bandpass',600,1400,.12,1.5),   // 공 던지는 '슉'
  cheer:()=>{const t=aNow();nz(t,2.2,'bandpass',900,1300,.35,.5);nz(t+.15,1.8,'bandpass',1500,2000,.22,.6);for(let i=0;i<8;i++)nz(t+.2+i*.12+Math.random()*.05,.05,'bandpass',2200,1800,.12,2)},   // 함성 + 높은 환호 + 박수
  cheerS:()=>{const t=aNow();nz(t,1.1,'bandpass',1000,1200,.18,.5);for(let i=0;i<5;i++)nz(t+.1+i*.11,.04,'bandpass',2000,1700,.08,2)},   // 작은 환호(안타·삼진 잡음)
  groan:()=>nz(aNow(),1.2,'bandpass',900,350,.2,.7),   // '아~' 탄식(음이 내려감)
  roar:()=>{const t=aNow();nz(t,2.8,'bandpass',800,1200,.5,.35);nz(t+.25,2,'bandpass',1400,1900,.35,.4);for(let i=0;i<14;i++)nz(t+.2+i*.1+Math.random()*.05,.05,'bandpass',2200,1800,.15,2)},
  tick:()=>tn(aNow(),900,900,.05,.12),
  chant:()=>{const t=aNow()+.05,B=.24;   // 응원: 북 + 3·3·7 박수
    [0,1,2,4,5,6,8,9,10,11,12,13,14].forEach(k=>{nz(t+k*B,.05,'bandpass',1800,1500,.16,1.6);if(k===0||k===4||k===8||k===14)tn(t+k*B,90,50,.18,.3)})}};
// 관중 웅성거림: 직접 플레이 화면에 있는 동안 아주 작게 계속(2초 잡음 버퍼 반복)
let ambN=null;
function ambSync(){const on=V.v==='play'&&PL&&!PL.paused&&!isMute()&&!document.hidden;
  if(on&&!ambN){const a=ac();if(!a)return;const buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const n=a.createBufferSource();n.buffer=buf;n.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.6;const g=a.createGain();g.gain.value=.035;n.connect(f).connect(g).connect(a.destination);n.start();ambN=n}
  else if(!on&&ambN){try{ambN.stop()}catch(e){}ambN=null}}

// ---------- 투구 물리 ----------
function makePitch(p,nm,X,Y,acc){
  const rel=relPoint(p);
  const t=(nm==='포심'&&FB_ARM[p.arm])||PT[nm]||PT['포심'],rating=(p.pt.find(x=>x.nm===nm)||{v:50}).v,mv=(.7+p.a.stf/100*.6)*(.8+rating/100*.4)*(.97+.03*(acc??1));
  const fatigue=PL&&PL.g?Math.max(0,(PL.g.cur[PL.ft].pc-curLim(PL.g.cur[PL.ft],p))/30)*grit(p):0;
  const kn=nm==='너클볼';   // 너클볼: 80~90km/h, 회전이 없어 공이 좌우·상하로 춤춘다(도착점은 그대로)
  const kmh=kn?Math.round(80+p.a.velo*.1+R()*2-fatigue*2):Math.round((122.4+p.a.velo*.34+t[2]-(p.arm==='U'?6:0))*(.97+.03*(acc??1))-fatigue*3),v=kmh/3.6*.93,T=rel[2]/v;
  const ax=kn?(R()-.5)*2:t[0]*mv*(p.thr==='L'?-1:1),ay=t[1]*(t[1]<-6.5?mv:1);
  return {nm,kmh,v,T,rel,ax,ay,X,Y,vx:(X-rel[0]-.5*ax*T*T)/T,vy:(Y-rel[1]-.5*ay*T*T)/T,inZone:inZ(X,Y),cell:cellOf(X,Y),rating,kn:kn?{ax:(R()<.5?-1:1)*(.08+R()*.06),ay:(R()<.5?-1:1)*(.05+R()*.04),mx:ri(2,3),my:ri(2,4)}:null};
}
const pAt=(pc,t)=>{const k=pc.kn,u=Math.min(1,t/pc.T),fx=k?k.ax*Math.sin(Math.PI*k.mx*u)*Math.sin(Math.PI*u):0,fy=k?k.ay*Math.sin(Math.PI*k.my*u)*Math.sin(Math.PI*u):0;
  return [pc.rel[0]+pc.vx*t+.5*pc.ax*t*t+fx,pc.rel[1]+pc.vy*t+.5*pc.ay*t*t+fy,pc.rel[2]-pc.v*t]};
function flight(ev,la,spray){
  const v=ev/3.6,a=la*Math.PI/180,sp=spray*Math.PI/180;
  let vx=v*Math.cos(a)*Math.sin(sp),vz=v*Math.cos(a)*Math.cos(sp),vy=v*Math.sin(a),x=0,y=.9,z=.3;
  const pts=[],fence=99+23*(1-Math.min(1,Math.abs(spray)/45));let land=null,hr=false,bo=0;
  for(let t=0;t<6;t+=1/60){
    const s=Math.hypot(vx,vy,vz),k=.0042;vx-=k*s*vx/60;vz-=k*s*vz/60;vy+=(-9.8-k*s*vy)/60;x+=vx/60;y+=vy/60;z+=vz/60;
    const dist=Math.hypot(x,z);
    // 펜스: 땅에 닿기 전에 펜스 높이(3m)보다 높게 넘으면 홈런, 아니면(굴러온 공 포함) 펜스에 맞고 튕겨 나온다
    if(!hr&&dist>=fence&&Math.abs(spray)<=45){if(!land&&y>3)hr=true;else{const nx=x/dist,nz=z/dist,vr=vx*nx+vz*nz;if(vr>0){vx-=1.35*vr*nx;vz-=1.35*vr*nz;vx*=.8;vz*=.8}x=nx*(fence-.05);z=nz*(fence-.05)}}
    if(y<=0){y=0;if(!land)land={d:dist,t};if(++bo>4||Math.abs(vy)<1.5){vy=0;vx*=.96;vz*=.96}else{vy=-vy*.35;vx*=.7;vz*=.7}}
    pts.push([x,y,z]);if((hr&&dist>fence+25)||(vy===0&&Math.hypot(vx,vz)<1))break;
  }
  return {pts,land,hr,fence};
}
function classify(ev,la,spray,fl,b){
  if(Math.abs(spray)>45)return 'FOUL';if(fl.hr)return 'HR';
  const D=PL?defense(PL.g,1-PL.g.half):{rng:10},rg=(D.rng-10)*.02;
  const r=R()+rg,d=fl.land?fl.land.d:0,sp=A(b,'spd'),cm=COURSE[courseOf(spray)],line=Math.abs(spray)>33;
  // 장타 확률: 코스 배율(cm.d, cm.t) × 주력 보정
  const xb=(base)=>cl(base*cm.d*(1+(sp-10)*.03),0,.9),x3=()=>R()<cl(.08*cm.t*(1+(sp-10)*.1),0,.35);
  if(la<10){const hit=r<(ev>=150?.72:ev>=125?.3:.12)+(sp-10)*.01;if(!hit)return 'GO';return line&&ev>=150&&R()<xb(.3)?'2B':'1B'}
  if(la<26){if(d>85&&ev>150&&r<xb(.55)+.1)return d>95&&x3()?'3B':'2B';return r<.68?'1B':'LO'}
  if(la<50){if(d>=95&&r<xb(.4)){return x3()?'3B':'2B'}if(d<55&&r<.35)return '1B';return 'FO'}
  const e=fl.pts[fl.pts.length-1];return (fl.land?d:Math.hypot(e[0],e[2]))>=50?'FO':'PO';   // 멀리 간 높은 공은 외야 뜬공(주자가 태그업할 수 있다)
}

// ---------- 흐름 ----------
function startPlay(mode){V.toast=[];{const t=document.getElementById("toasts");if(t)t.remove()}
  const m=curM();
  const g=newGameSim(m.h,m.a,true);say(g,`— 1회초 ${TEAMS[m.a].ab} 공격 —`,'h');
  PL=plNew(g,mode,m.h===0?1:0);liveSave();
  LG=g;V.v='play';render();scrollTo(0,0);
  playGo();
}
// 경기 시계: 다른 앱에 갔다 오면 멈춤(PL.paused, 화면을 눌러 계속), 2배속(기기 공통 dopt f)은 직접 조작하지 않는 연출 동안만 빠르게
let pcR=0,pcV=0;
function pNow(){const r=performance.now();if(!pcR){pcR=r;pcV=r}const dt=r-pcR;pcR=r;if(!(PL&&PL.paused))pcV+=dt;return pcV}
document.addEventListener('visibilitychange',()=>{if(typeof ambSync==='function')ambSync();if(document.hidden&&PL&&V.v==='play'&&PL.st!=='over'){pNow();PL.paused=1;PL.menu=0;try{paintPlay()}catch(e){}}});
function plNew(g,mode,me){return {g,mode,me,st:'idle',cur:{x:PCX,y:(ZTy+ZBy)/2},tgt:{x:PCX,y:(ZTy+ZBy)/2},pt:null,cnt:{b:0,s:0,n:0},msg:'',sub:'',ticker:[],sw:null,hit:null,fx:null,shake:0,ft:0,res:null}}
// 경기 중 앱이 꺼져도 이어서(또는 자동으로 끝내게): 타석마다 경기 상태를 기기에 둔다. 세이브 G는 경기 끝(ourDone)에만 바뀌므로 다시 시작해 결과를 바꿀 수 없다
const liveK=()=>SAVE+'_live'+SLOT;   // 저장 칸마다 따로
function liveId(){const m=curM()||{},p=G.post&&G.post.ser;return [SLOT,G.year,G.phase,G.day,m.h,m.a,p?p.games.length:''].join('|')}
function liveSave(g,mode,me,cnt){if(!g){g=PL.g;mode=PL.mode;me=PL.me;cnt=PL.cnt}try{localStorage.setItem(liveK(),JSON.stringify({id:liveId(),mode,me,g,cnt}))}catch(e){}}   // cnt: 볼카운트(cnt.k가 같은 타석일 때만 이어서 씀)
function liveGet(){try{const o=JSON.parse(localStorage.getItem(liveK())||'null');if(o&&G&&o.g&&o.id===liveId())return o}catch(e){}return null}
function liveClear(){try{localStorage.removeItem(liveK())}catch(e){}}
// 직접 플레이를 처음 하면 어느 길로 들어와도 조작법부터
function playGo(){if(!G.tutPlay){PL.st='tut';paintPlay()}else setTimeout(()=>nextPA(true),300)}
function resumePlay(o){if(o.mode==='txt'){LG=o.g;V.v='live';render();scrollTo(0,0);return}V.toast=[];PL=plNew(o.g,o.mode,o.me);if(o.cnt)PL.cnt=o.cnt;PL.ticker=['— 이어서 시작 —'];LG=o.g;V.v='play';render();scrollTo(0,0);playGo()}
// 문자 중계 → 직접 하기(같은 경기를 이어서)
function liveToPlay(){stopLive();V.toast=[];PL=plNew(LG,V.pmode||'hl',LG.t[1]===0?1:0);V.v='play';render();scrollTo(0,0);playGo()}
function liveAuto(o){const g=o.g;g.fullAuto=true;g.sugg=null;g.halfFlag=0;runSim(g);ourDone(g);LG=g;liveClear();toast(`경기를 자동으로 끝냈어요 (${g.sc[0]}:${g.sc[1]})`)}
function ctrl(g){
  const ourBat=g.t[g.half]===0,m=PL.mode;
  if(m==='all')return true;if(m==='bat')return ourBat;if(m==='pit')return !ourBat;
  return !!(g.bases[1]||g.bases[2])||(g.inn>=7&&Math.abs(g.sc[0]-g.sc[1])<=3);
}
// 상대 타자가 자동 타석에서 공을 맞히면, 실제 결과에 맞는 타구를 만들어 필드 화면으로 보여준다
const REPLAY_T=['1B','2B','3B','HR','GO','FO','LO','PO','E'];
// 공수는 그 타석 기준으로 잠깐 되돌린다(3아웃으로 공수가 바뀐 뒤라도 그 타석의 수비 팀으로 그리려고)
// 홈런 배너(직접 투구·타석 자동 리플레이 공통). 시즌 홈런 수 = 지난 경기까지(p.s) + 이번 경기 기록(g.bx, 이 홈런 포함)
function hrBanner(b,bb){vib([80,50,160]);const x=PL.g.bx&&PL.g.bx[b.id];PL.banner={k:'hr',nm:b.nm,n:(b.s.hr||0)+(x?x.hr||0:0),mine:b.t===0,t:pNow(),ev:bb&&bb.ev,la:bb&&bb.la,d:bb&&bb.d}}
function startReplay(lp){const g=PL.g,b=G.P[lp.bid];if(!b)return false;const want=lp.type==='E'||lp.inf?'GO':lp.type;
  const sb=g.bases,so=g.outs,sbb=PL.b,sh=g.half;g.bases=lp.bs0;g.outs=lp.outs0;g.half=lp.half;PL.b=b;PL.ft=1-lp.half;if(!PL.p||PL.p.t===g.t[lp.half])PL.p=G.P[g.cur[PL.ft].id];let o=null,fl=null;
  const laR={GO:[-14,9],LO:[11,25],FO:[27,48],PO:[52,70],HR:[24,34]}[want]||[2,30],cs=lp.crs&&COURSE[lp.crs]?COURSE[lp.crs].s:null;let alt=null;
  for(let k=0;k<900&&!o;k++){const ev=want==='HR'?ri(158,182):ri(90,178),la=ri(laR[0],laR[1]),spray=cs?ri(cs[0],cs[1]):lp.f?ri(-44,44):cl(Math.round(rn()*22),-44,44);
    const f=flight(ev,la,spray);if(classify(ev,la,spray,f,b)===want&&!(want==='FO'&&lp.PP&&lp.PP.d&&lp.PP.d[2]===4&&!(f.land&&f.land.d>=SF_D))){alt=alt||[{ev,la,spray},f];if(!lp.f||whoCatch(want,f)===lp.f){o={ev,la,spray};fl=f}}}   // 중계에 나온 수비수가 잡는 타구만
  if(!o&&alt)[o,fl]=alt;
  if(!o){g.bases=sb;g.outs=so;g.half=sh;PL.b=sbb;return false}
  const now=pNow();PL.noInf=lp.PP&&lp.PP.d?{...lp.PP,inf:lp.inf,err:lp.type==='E'}:1;PL.hit={fl,start:now+60,o,q:.6,type:want};setupFieldView(now+120,fl,want,o);PL.noInf=0;
  PL.plan=null;g.bases=sb;g.outs=so;g.half=sh;PL.hs={sc:lp.sc0,inn:lp.inn0,half:lp.half,outs:lp.outs0,bases:lp.bs0};
  PL.st='replay';PL.until=PL.fv.t0+PL.fv.dur*1000;PL.msg='';PL.sub='';if(want==='HR'){hrBanner(b,{ev:o.ev,la:o.la,d:Math.round(fl.land?fl.land.d:Math.hypot(fl.pts[fl.pts.length-1][0],fl.pts[fl.pts.length-1][2]))});PL.until+=1200}paintPlay();return true}
function nextPA(first){if(!PL)return;   // 0.3초 뒤에 부르는 곳이 있어, 그새 나갔으면 그만
  const g=PL.g,key0=g.inn+'-'+g.half+'-'+g.bi[g.half],mid=first&&PL.cnt.n>0&&PL.cnt.k===key0&&PL.cnt.b<4&&PL.cnt.s<3;let auto=0;liveSave();   // mid: 하던 타석을 이어서(자동 진행·투수 교체 없이)
  if(!first&&g.t[g.half]===0&&R()<.4)sfx.chant();   // 우리 공격 타석 사이 가끔 응원 박수
  let rep=null;
  // 내가 안 하는 반 이닝은 공수 교대 화면·병살 같은 가운데 알림 없이 넘긴다(문자 줄에만 남김)
  if(g.halfFlag&&!ctrl(g))g.halfFlag=0;
  while(!mid&&!g.over&&!ctrl(g)&&!g.sugg&&auto<400){const f0=g.feed.length;g.lastPA=null;g.halfFlag=0;autoPA(g);auto++;g.flash=null;PL.ticker.push(...g.feed.slice(f0).map(x=>x.t));
}
  if(g.halfFlag&&!ctrl(g))g.halfFlag=0;
  if(rep&&startReplay(rep)){PL.ticker=PL.ticker.slice(-3);return}
  PL.ticker=PL.ticker.slice(-3);
  if(auto)liveSave();   // 자동으로 넘어간 타석까지 저장(껐다 켜서 다시 굴리지 못하게)
  if(g.over){PL.st='over';paintPlay();return}
  // 도루·견제 결과는 화면 가운데에 띄우지 않고 상단 문자 줄(ticker)에만 남긴다
  if(g.flash&&g.flash.type!=='dp'){g.flash=null}
  if(g.flash){const f=g.flash;g.flash=null;const mine=f.fieldTeam===0;
    if(f.type==='dp'){PL.msg='병살!';PL.col=C_OUT;PL.sub=mine?`🧤 ${f.nm||''} ${f.code||''} — ${f.b} 병살 처리!`:`😣 ${f.b}, ${f.code||''} 병살타`}
    else if(f.type==='pick'){PL.msg=mine?'견제 성공!':'견제사';PL.col=C_OUT;PL.sub=mine?`🎯 ${f.p}의 견제로 ${f.r} 아웃`:`😱 ${f.r}, 1루에서 견제에 걸렸어요`}
    else{PL.msg=mine?(f.ok?'도루 허용':'도루 저지!'):(f.ok?'도루 성공!':'도루 실패');PL.col=f.ok?C_SAFE:C_OUT;PL.sub=`🏃 ${f.r} ${f.to}루 ${f.ok?'도루 성공':'도루 실패'}`}
    PL.st='steal';paintPlay();setTimeout(()=>{if(!PL||PL.st!=='steal')return;PL.msg='';nextPA()},1600);return}
  if(g.halfFlag){showHalf();return}
  // 직접 하는 타석 시작 전: 견제(양 팀)·상대 도루(내가 수비할 때) — 타석마다 한 번만
  {const key=g.inn+'-'+g.half+'-'+g.bi[g.half];if(g.pkKey!==key){g.pkKey=key;const h0=g.half;if(g.t[g.half]!==0)trySteal(g);else pickoffTry(g);if(g.over){PL.st='over';paintPlay();return}}}
  if(g.flash||g.halfFlag){nextPA(first);return}
  const bt=g.half,ft=1-bt;PL.ft=ft;
  const prevP=g.cur[ft].id,f0=g.feed.length;if(!mid)relieveOrSuggest(g,ft);PL.ticker.push(...g.feed.slice(f0).map(x=>x.t));PL.ticker=PL.ticker.slice(-3);
  const changed=g.cur[ft].id!==prevP&&!first;
  if(!mid)PL.cnt={b:0,s:0,n:0,k:g.inn+'-'+g.half+'-'+g.bi[g.half]};const wasBat=PL.bat;PL.bat=g.t[bt]===0;if(PL.bat)G.hintN=(G.hintN||0)+1;if(wasBat!==PL.bat)setTimeout(fitPlay,0);
  const {b,p}=ctxPA(g);PL.b=b;PL.p=p;
  if(g.sugg){PL.cnt={b:0,s:0,n:0};PL.st='sugg';PL.msg='';PL.sub='';paintPlay();return}
  if(auto&&!first){PL.msg='';PL.sub=`자동 진행 ${auto}타석`}
  PL.st='gap';PL.until=pNow()+(auto?900:500);
  if(changed){PL.cut={pid:g.cur[ft].id,op:prevP,team:g.t[ft],t:pNow()};PL.until=pNow()+2600}
  else PL.cut=null;
  PL.stat={t:pNow()+(changed?2600:0),b:b.id};
  paintPlay();
}
function beginPitch(){PL.pb=null;PL.aiSwung=false;
  PL.sw=null;PL.hit=null;PL.fx=null;PL.res=null;PL.fv=null;PL.msg='';PL.sub='';
  if(PL.bat){const pc=aiPitch();PL.pt=pc;PL.peek=R()<eyeRead(PL.b);if(PL.hold){PL.st='wind';PL.tw=pNow()}else{PL.st='await';PL.sub='화면을 누르면 투수가 투구 준비를 해요'}}
  else{PL.st='select';if(!PL.sel||!PL.p.pt.some(x=>x.nm===PL.sel))PL.sel=PL.p.pt[0].nm;if(!PL.tgtSet){PL.tgt={x:PCX,y:qzy(ZMID)};PL.tgtSet=1}}
  paintPlay();
}
// 선구안 간파: 공 도착 위치를 미리 보여 줄 확률 = (선구안 − 8) × 3%, 0~45%
const eyeRead=b=>cl((A(b,'eye')-8)*.03,0,.45);
function aiPitch(){
  const {p,b}=PL,c=PL.cnt;
  const w=p.pt.map(x=>Math.pow(x.v/50,2)*(x.nm==='포심'?1.3:1)*(c.s===2&&x.nm!=='포심'?1.4:1));let tw=w.reduce((a,b)=>a+b,0),r=R()*tw,nm=p.pt[0].nm;
  for(let i=0;i<w.length;i++){r-=w[i];if(r<=0){nm=p.pt[i].nm;break}}
  let X,Y;const q=R();
  if(c.b>=3||c.b-c.s>=2){X=(R()*2-1)*.14;Y=ZMID+(-.16+R()*.34)*ZK}
  else if(c.s===2&&q<.45){X=(R()<.5?-1:1)*(ZXm+.05+R()*.08);Y=ZBOT-.02+R()*.2}
  else if(q<.4&&b.z&&b.z.some(v=>v<0)){const cold=b.z.map((v,i)=>[v,i]).filter(x=>x[0]<0);const i=pick(cold)[1];[X,Y]=cellXY(i)}
  else if(q<.85){X=(R()*2-1)*(ZXm-.02);Y=ZBOT+.02+R()*(ZTOP-ZBOT-.04)}
  else{X=(R()<.5?-1:1)*(ZXm+.08+R()*.1);Y=ZBOT+R()*(ZTOP-ZBOT)}
  const sd=(.025+(100-p.a.ctl)*.0007)*(has(p,'황금 글러브')?.4:1)*(has(p,'제구 난조')?1.3:1);X+=rn()*sd;Y=Math.max(.04,Y+rn()*sd*ZK);
  return makePitch(p,nm,X,Y,1);
}
// 직접 투구 난이도(v0.99.24): ms=링이 줄어드는 시간, ok=초록 구간(반지름 5에서 ±px), w=정확도가 0이 되는 거리(px), 흔들림 배수=s0-정확도×s1
const PTG={ms:650,ok:1.6,w:7,s0:3.7,s1:2.6};
function throwPitch(acc){
  const {p}=PL,[tx,ty]=scrToMB(PL.tgt.x,PL.tgt.y);
  const sd=(.02+(100-p.a.ctl+pFat(p)*5)*.0007)*(PTG.s0-acc*PTG.s1)*(has(p,'황금 글러브')?.4:1)*(has(p,'제구 난조')?1.3:1)+Math.max(0,(PL.g.cur[PL.ft].pc-curLim(PL.g.cur[PL.ft],p))/400)*grit(p);
  const X=tx+rn()*sd,Y=Math.max(.04,ty+rn()*sd*ZK);
  const pc=makePitch(p,PL.sel,X,Y,acc);PL.pt=pc;PL.acc=acc;
  PL.ai=aiSwing(pc,acc);PL.st='wind';PL.tw=pNow();
}
function aiSwing(pc,acc){
  const {b,p}=PL,c=PL.cnt,heat=pc.inZone&&b.z?b.z[pc.cell]:0;
  const edge=Math.min(1,Math.max(Math.abs(pc.X)/ZXm,Math.abs(pc.Y-ZMID)/(ZH/2)));
  const out=pc.inZone?0:Math.max(Math.abs(pc.X)-ZXm,ZBOT-pc.Y,pc.Y-ZTOP);
  let sp=pc.inZone?.62+(c.s===2?.15:0)+heat*.06-edge*.1:.32-(A(b,'eye')-10)*.012+(c.s===2?.12:0)-out*2.5-(has(b,'매의 눈')?.1:0);
  const sq=sitQ(PL.g,b,p),fst=c.n===0&&has(b,'초구 킬러'),pzl=pc.inZone&&p.pz?p.pz[pc.cell]:0;if(fst)sp+=.12;
  if(R()>cl(sp,.03,.95))return {swing:false};
  const stuff=(A(p,'velo')+A(p,'stf')+pc.rating/5)/3-pFat(p)+acc*2-Math.max(0,(PL.g.cur[PL.ft].pc-curLim(PL.g.cur[PL.ft],p))/20)*grit(p);
  const conP=.8+(A(b,'con')-10)*.02-(stuff-10)*.022+heat*.07-edge*.04-(pc.inZone?0:.22)-(has(p,'탈삼진 머신')?.04:0)-(has(p,'마구')?.05:0)-(has(p,'황금 글러브')?.08:0)-(pc.kn?.12:0)+(has(b,'황금 배트')?.05:0)-sq.k-pzl*.01;
  if(R()>cl(conP,.2,.96))return {swing:true,contact:false};
  const big=bigG(PL.g),q=cl(.42+(A(b,'con')+A(b,'pow')-20)*.012-(stuff-10)*.015+heat*.08-edge*.08+rn()*.18-(pc.inZone?0:.12)+(big&&has(b,'빅게임 플레이어')?.05:0)-(big&&has(p,'빅게임 플레이어')?.04:0)+(has(b,'황금 배트')?.04:0)-(has(p,'황금 글러브')?.03:0)+(PL.g.hot&&PL.g.hot[b.id]&&has(b,'연쇄 폭발')?.04:0)+(PL.g.ph&&PL.g.ph.includes(b.id)&&has(b,'조커 플레이어')?.05:0)+(fst?.06:0)+sq.h-pzl*.02,0,1);
  if((q<.35&&R()<.6)||R()<.22)return {swing:true,contact:true,foul:true,q};
  const ev=Math.round(80+q*75+A(b,'pow')*1.6-(A(p,'stf')-10)*1.2+(has(b,'홈런왕 기질')?8:0)+(has(b,'황금 배트')?8:0)-(pc.kn?8:0)),la=Math.round(10+(pc.Y-ZMID)/ZK*45+rn()*14+(A(b,'pow')-10)*.6-(has(p,'땅볼 유도')?6:0)-(pc.kn?9:0));
  return {swing:true,contact:true,q,ev,la,spray:Math.round(rn()*25+(has(b,'당겨치기')?(b.bats==='L'?10:-10):0))};
}
function userSwing(x,y,now){
  const pc=PL.pt,b=PL.b;PL.sw={t:now,x,y};sfx.whoosh();
  const dt=(now-PL.t0)/1000-pc.T/SLOW;
  const bx=zx(pc.X),by=zy(pc.Y),[cxm,cym]=scrToM(PL.cur.x,PL.cur.y);
  const heat=inZ(cxm,cym)&&b.z?b.z[cellOf(cxm,cym)]:-1;
  const ez=1.25;
  const rc=curR(),win=(.1+A(b,'con')*.002+heat*.012)*ez*1.5*(has(b,'황금 배트')?1.12:1)*(has(PL.p,'황금 글러브')?.85:1),dist=Math.hypot(PL.cur.x-bx,PL.cur.y-by);
  PL.swTiming=dt;PL.lastT={dt,win,t:now};
  if(Math.abs(dt)>win||dist>rc+3){PL.res={k:'whiff'};return}
  const g=PL.g,P0=PL.p,sq=sitQ(g,b,P0),pzl=pc.inZone&&P0.pz?P0.pz[pc.cell]:0;   // 상황 특성·침착함·사기·체력은 자동 경기와 같은 폭으로
  const big=bigG(g);let q=cl(.55*(1-Math.abs(dt)/win)+.45*(1-dist/(rc+3))+heat*.04+rn()*.04+(big&&has(b,'빅게임 플레이어')?.04:0)-(big&&has(P0,'빅게임 플레이어')?.03:0)+(g.hot&&g.hot[b.id]&&has(b,'연쇄 폭발')?.04:0)+(g.ph&&g.ph.includes(b.id)&&has(b,'조커 플레이어')?.05:0)+(PL.cnt.n===0&&has(b,'초구 킬러')?.06:0)
    -(has(P0,'탈삼진 머신')?.04:0)-(has(P0,'마구')?.05:0)+sq.h-sq.k-pzl*.02,0,1);
  if(q<.12){PL.res={k:'foul',q};doContact(now,q,{ev:70,la:40,spray:60});return}
  const ev=Math.round(94+q*50+A(b,'pow')*2.4-(pc.rating-50)*.1-(A(P0,'stf')-pFat(P0)-10)*.9+(has(b,'황금 배트')?8:0)+(has(b,'홈런왕 기질')?8:0)-(pc.kn?8:0)),la=Math.round(14+(PL.cur.y-by)*2.3+rn()*7-(has(P0,'땅볼 유도')?6:0)-(pc.kn?6:0));
  const spray=Math.round((dt/win*42+rn()*8)*(b.bats==='L'?-1:1));
  const pulled=has(b,'당겨치기')&&(b.bats==='L'?spray>8:spray<-8);   // 당겨친 타구는 더 강하게
  doContact(now,q,{ev:ev+(pulled?5:0)+(la>=20&&la<=40?5:0),la,spray});   // 잘 띄운 타구는 더 멀리(직접 타격 홈런 보정)
}
// 아이폰 사파리는 진동 API가 없다 → iOS 18의 스위치 체크박스를 눌렀다 떼는 햅틱 '틱'으로 대신(패턴의 울림 수만큼, 120ms 간격)
// shortcut: 애플이 막으면 아이폰은 조용해짐, 앱(네이티브)으로 낼 때 햅틱 API로 바꾼다
let hapL=null;function hapTick(){try{if(!hapL){hapL=document.createElement('label');hapL.style.cssText='position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
  const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');hapL.appendChild(i);document.body.appendChild(hapL)}hapL.click()}catch(e){}}
function vib(pt){if(noVib())return;try{if(navigator.vibrate){navigator.vibrate(pt);return}const a=Array.isArray(pt)?pt:[pt];for(let i=0;i<a.length;i+=2)setTimeout(hapTick,i*60)}catch(e){}}
// 꽃가루: 정해진 색 조각을 흩뿌린다(위치·지연은 무작위)
// 불꽃놀이: 화면 위쪽 여러 곳에서 차례로 터짐(우리 팀 홈런)
function fireworks(n){const col=['#ffd23f','#ff5a4f','#4ade80','#7fe0ff','#ff8ad8','#fff'];let s='<div class="fwk">';
  for(let b=0;b<n;b++){const c=col[b%col.length],d=(b*.28+Math.random()*.15).toFixed(2);s+=`<div class="fb" style="left:${8+Math.round(Math.random()*84)}%;top:${6+Math.round(Math.random()*50)}%;--c:${c};--d:${d}s;--r:${56+Math.round(Math.random()*40)}px">`;
    for(let k=0;k<18;k++)s+=`<i style="--a:${Math.round(k*20)}deg"></i>`;s+='</div>'}return s+'</div>'}
function confetti(n){const col=['#ffd23f','#ff5a4f','#4ade80','#7fe0ff','#fff'];let s='<div class="cfx">';for(let i=0;i<(n||28);i++)s+=`<i style="left:${Math.round(Math.random()*100)}%;background:${col[i%5]};animation-delay:${(Math.random()*.6).toFixed(2)}s;animation-duration:${(1.4+Math.random()*.9).toFixed(2)}s"></i>`;return s+'</div>'}
function curR(){const b=PL.b,[cxm,cym]=scrToM(PL.cur.x,PL.cur.y);const heat=inZ(cxm,cym)&&b.z?b.z[cellOf(cxm,cym)]:-1;return Math.max(3,(3.5+A(b,'con')*.22+heat*1.4+2)*.8)}   // 커서 크기: 예전 파워형과 같은 ×0.8
function doContact(now,q,o){
  const fl=flight(o.ev,o.la,o.spray),type=o.spray>45||o.spray<-45||q<.12?'FOUL':classify(o.ev,o.la,o.spray,fl,PL.b);
  const pc=PL.pt;PL.hit={fl,start:now+130,o,q,type};PL.st='contact';if(!PL.bat){PL.sub='';paintPlay()}   // 맞으면 'PERFECT!' 같은 투구 평가는 지운다
  if(type!=='FOUL')setupFieldView(now+230,fl,type,o);PL.fx={x:zx(pc.X),y:zy(pc.Y),t:now+60,q};PL.shake=q>.6?3+5*q:2;
  vib(q>.75?[45]:q>.4?[25]:[10,40,10]);   // 정타는 길게, 빗맞으면 두 번 짧게
  setTimeout(()=>sfx.crack(q),60);
  PL.until=PL.fv?PL.fv.t0+PL.fv.dur*1000:now+130+Math.min(2600,Math.max(1400,fl.pts.length/60*1000*.6));
  if(PL.hit.type==='HR'&&PL.bat){G.dp.hr++;save()}
  {const g=JSON.parse(JSON.stringify(PL.g)),c=PL.cnt;g.cur[PL.ft].pc++;bx(g,PL.p.id).pc++;if(PL.hit.type==='FOUL')liveSave(g,PL.mode,PL.me,{...c,n:c.n+1,s:Math.max(c.s,Math.min(2,c.s+1))});else{resolvePA(g,paRes(PL.hit.type));liveSave(g,PL.mode,PL.me)}}   // 결과가 정해진 순간 끝난 상태로 저장(타구를 보고 앱을 꺼서 다시 치지 못하게)
}
// 끝난 타석의 결과를 resolvePA에 넘길 모양으로
function paRes(type,look){const pc=PL.pt,zone=pc.inZone?pc.cell:null;return {type,zone,zl:zone!=null&&PL.b.z?PL.b.z[zone]:null,pitch:pc.nm,pc:0,look,plan:PL.plan,crs:PL.hit&&PL.hit.o?courseOf(PL.hit.o.spray):null,fld:PL.hit&&PL.fv?PL.fv.catcher:null,inf:type==='1B'&&!!PL.infHit}}
function pitchDone(kind,extra){
  // kind: ball | strike | foul | inplay
  const c=PL.cnt,pc=PL.pt;c.n++;PL.g.cur[PL.ft].pc++;bx(PL.g,PL.p.id).pc++;
  let end=null;
  if(kind==='ball'){c.b++;PL.msg='BALL';PL.col='#4ade80';if(c.b>=4)end={type:'BB'}}
  else if(kind==='strike'){c.s++;PL.msg=extra&&extra.look?'STRIKE':'SWING & MISS';PL.col='#ffd23f';if(c.s>=3)end={type:'K',look:!!(extra&&extra.look)}}
  else if(kind==='foul'){if(c.s<2)c.s++;PL.msg='FOUL';PL.col='#fff'}
  else end={type:extra.type};
  const tm=PL.swTiming;PL.sub=PL.bat&&PL.sw?(tm==null?'':Math.abs(tm)<.03?'PERFECT 타이밍':`타이밍 ${Math.round(Math.abs(tm)*1000)}ms ${tm<0?'빠름':'늦음'}`):`${pc.nm} ${pc.kmh}km/h`;

  PL.fb={t:pNow(),nm:pc.nm,kmh:pc.kmh,X:pc.X,Y:pc.Y,inZ:pc.inZone,dt:PL.bat&&PL.sw&&PL.lastT?PL.lastT.dt:null,win:PL.lastT?PL.lastT.win:1,
    bb:PL.hit&&kind==='inplay'?{ev:PL.hit.o.ev,la:PL.hit.o.la,d:Math.round(PL.hit.fl.land?PL.hit.fl.land.d:Math.hypot(...[PL.hit.fl.pts[PL.hit.fl.pts.length-1][0],PL.hit.fl.pts[PL.hit.fl.pts.length-1][2]]))}:null};
  PL.swTiming=null;
  const sc0=[...PL.g.sc];
  if(end){
    if(end.type==='K'&&!PL.bat)G.dp.k++;
    const big={BB:'WALK',K:'STRIKE OUT',HR:'HOME RUN!','1B':'SINGLE','2B':'DOUBLE','3B':'TRIPLE',GO:'GROUND OUT',E:'ERROR',FO:'FLY OUT',LO:'LINE OUT',PO:'POP OUT'}[end.type]||end.type;
    PL.msg=big;PL.col=end.type==='HR'?'#ffd23f':['1B','2B','3B','BB','E'].includes(end.type)?C_SAFE:C_OUT;
    {const us=PL.g.t[PL.g.half]===0,good=['1B','2B','3B','BB','E','HR'].includes(end.type);   // 홈 관중 = 우리 팀 편
      if(end.type==='HR')(us?sfx.cheer:sfx.groan)();else if(good)(us?sfx.cheerS:sfx.groan)();else if(end.type==='K')(us?sfx.groan:sfx.cheerS)();else if(us)sfx.groan()}
    const f0=PL.g.feed.length;
    const o0=PL.g.outs,h0=PL.g.half,i0=PL.g.inn;
    resolvePA(PL.g,paRes(end.type,end.look));liveSave();PL.plan=null;
    {const ch=PL.g.half!==h0||PL.g.inn!==i0,no=ch?3:PL.g.outs;if(no>o0)PL.outB={n:no,t:pNow()+250}}
    PL.ticker.push(...PL.g.feed.slice(f0).map(x=>x.t));PL.ticker=PL.ticker.slice(-3);
    PL.st='paend';PL.until=pNow()+1500;
    const gained=PL.g.sc.map((v,i)=>v-sc0[i]);
    {const j=gained[0]>0?0:gained[1]>0?1:-1;if(j>=0&&sc0[j]<sc0[1-j]&&PL.g.sc[j]>=PL.g.sc[1-j]){sfx.roar();PL.shake=Math.max(PL.shake||0,10);vib([60,40,60,40,120])}}   // 역전·동점
    if(end.type==='HR'){hrBanner(PL.b,PL.fb.bb);PL.until+=1200}
    if(gained.some(v=>v>0)){PL.banner2={k:'score',t:pNow()+(end.type==='HR'?1800:1100)};PL.until+=end.type==='HR'?1000:1500}   // 안타 글자를 1.1초 보여 준 뒤 점수판
  }else{PL.st='res';PL.until=pNow()+1000;const g=PL.g;
    if(kind!=='foul'&&g.bases.some(x=>x)&&R()<pbP(g)/4){const f0=g.feed.length,sc1=[...g.sc];pbDo(g);   // 패스트볼: 공이 미트를 맞고 뒤로 빠짐
      PL.ticker.push(...g.feed.slice(f0).map(x=>x.t));PL.ticker=PL.ticker.slice(-3);PL.pb={t:pNow()};
      PL.msg='PASSED BALL';PL.col=C_SAFE;PL.sub='';PL.until+=900;sfx.mitt();
      if(g.sc.some((v,i)=>v>sc1[i]))PL.banner2={k:'score',t:pNow()+1100};if(g.over){PL.st='paend';PL.until+=600}}
    liveSave()}
  paintPlay();
}

// ---------- 루프 ----------
function pUpdate(now){
  const st=PL.st;
  if(st==='gap'&&now>PL.until)beginPitch();
  if(st==='wind'&&now-PL.tw>=REL_MS){PL.st='flight';PL.t0=now;sfx.pitch()}
  if(PL.st==='flight'){
    const pc=PL.pt,t=(now-PL.t0)/1000*SLOW,z=pAt(pc,t)[2];
    if(PL.bat){
      if(PL.res&&PL.res.k==='whiff'&&z<-1.1){sfx.mitt();pitchDone('strike')}
      else if(!PL.sw&&z<-1.1){sfx.mitt();pitchDone(pc.inZone?'strike':'ball',{look:true})}
    }else{
      const ai=PL.ai;
      if(ai.swing&&!PL.aiSwung&&t>=pc.T-.02){PL.aiSwung=true;PL.sw={t:now-70,x:zx(pc.X)+(ai.contact?0:ri(-14,14)),y:zy(pc.Y)+(ai.contact?0:ri(-10,10))};sfx.whoosh();
        if(ai.contact){if(ai.foul){PL.res={k:'foul'};doContact(now,ai.q,{ev:75,la:45,spray:(R()<.5?-1:1)*ri(50,70)})}else doContact(now,ai.q,{ev:ai.ev,la:ai.la,spray:ai.spray})}}
      if(PL.st==='flight'&&z<-1.1){sfx.mitt();PL.aiSwung=false;pitchDone(ai.swing?'strike':pc.inZone?'strike':'ball',{look:!ai.swing})}
    }
  }
  if(PL.st==='replay'&&now>PL.until){PL.fv=null;PL.hit=null;PL.st='gap';nextPA();return}
  if(PL.st==='contact'&&now>PL.until){PL.aiSwung=false;const h=PL.hit;pitchDone(h.type==='FOUL'?'foul':'inplay',{type:h.type})}
  if(PL.st==='gauge'){const k=(now-PL.gt)/PTG.ms;PL.gr=26*(1-k);if(PL.gr<=0){PL.gr=0;throwPitch(0);paintPlay()}}
  if((PL.st==='res')&&now>PL.until)beginPitch();
  if(PL.st==='paend'&&now>PL.until){if(PL.g.over){PL.st='over';paintPlay()}else nextPA()}
  if(PL.shake>0)PL.shake=Math.max(0,PL.shake-.35);
  if(PL.lastT&&now-PL.lastT.t>1600&&!PL.lastT.cleared){PL.lastT.cleared=1;paintPlay()}
  paintOverlays(false);
}
function pDraw(now){
  const c=document.getElementById('pc');if(!c)return;pg=c.getContext('2d');pg.imageSmoothingEnabled=false;
  pg.save();if(PL.shake>0)pg.translate(Math.round((Math.random()-.5)*PL.shake),Math.round((Math.random()-.5)*PL.shake));
  pg.drawImage(playBg(),0,0);
  const g=PL.g;if(PL.fv&&now>=PL.fv.t0){drawFieldView(now);pg.restore();return}
  if(!PL.p){pg.restore();return}
  const st=PL.st,ms=st==='wind'?now-PL.tw:(st==='flight'||st==='contact'||st==='res'||st==='paend')&&PL.t0?REL_MS+(now-PL.t0):0;
  {const fn=document.getElementById('pfn');if(fn&&!(PL.fv&&now>=PL.fv.t0))fn.style.display='none'}
  if(!PL.bat){drawPitchCam(now);pg.restore();return}
  drawFielders(now);
  drawPitcher(ms,PL.p,now);
  // 존: 타격 땐 우리 타자의 핫/콜드, 투구 땐 스카우팅된 만큼 상대 타자 존
  const b=PL.b,showZ=b&&b.z;
  for(let i=0;i<9;i++){const x=ZLx+(i%3)*CWd,y=ZTy+(i/3|0)*CHt;
    if(showZ){const v=b.z[i];const col=['#2f6bff','#7fb0ff',null,'#ff9a7a','#ff3b2f'][v+2];if(col){pg.globalAlpha=.24;fr(x,y,Math.round(CWd),Math.round(CHt),col);pg.globalAlpha=1}}}
  pg.globalAlpha=.35;for(let k=1;k<3;k++){fr(ZLx+k*CWd,ZTy,1,ZBy-ZTy,'#fff');fr(ZLx,ZTy+k*CHt,ZRx-ZLx,1,'#fff')}
  pg.globalAlpha=.85;fr(ZLx,ZTy,ZRx-ZLx,1,'#fff');fr(ZLx,ZBy,ZRx-ZLx+1,1,'#fff');fr(ZLx,ZTy,1,ZBy-ZTy,'#fff');fr(ZRx,ZTy,1,ZBy-ZTy,'#fff');pg.globalAlpha=1;
  // 투구 공
  if(PL.pt&&(st==='flight'||(st==='contact'&&now<PL.hit.start))){
    let t=(now-PL.t0)/1000*SLOW;if(st==='contact')t=PL.pt.T;
    const [X,Y,Z]=pAt(PL.pt,t);if(Z>-1.2){const [sx,sy,s]=prj(X,Y,Z),r=.037*s;const [hx,hy]=prj(X,0,Z);pg.globalAlpha=.35;fr(hx-r,hy,Math.max(1,2*r),1,'#000');pg.globalAlpha=1;ballD(sx,sy,r)}
  }
  if(PL.peek&&PL.pt&&st==='flight'&&now-PL.t0<320&&(now-PL.t0)%200<120){const mx=zx(PL.pt.X),my=zy(PL.pt.Y);pg.globalAlpha=.45;disc(mx,my,6,'#ff2d2d');pg.globalAlpha=1}   // 선구안 간파: 도착 위치를 두 번 깜빡(0~120·200~320ms)이고 사라짐
  if((st==='res'||st==='paend')&&PL.pt&&!PL.hit){const mx=zx(PL.pt.X),my=zy(PL.pt.Y);pg.globalAlpha=.9;disc(mx,my,4,'#ffd23f');pg.globalAlpha=1;ballD(mx,my,3)}
  // 타구
  if(PL.hit&&now>=PL.hit.start){const h=PL.hit,e=(now-h.start)/1000,k=Math.min(h.fl.pts.length-1,Math.floor(e*60)),[X,Y,Z]=h.fl.pts[k];
    const [gx,gy,gs]=prj(X,0,Math.max(Z,.3));pg.globalAlpha=.45;fr(gx-Math.max(1,.05*gs),gy,Math.max(1,.1*gs),1,'#000');pg.globalAlpha=1;
    const [sx,sy,s]=prj(X,Y,Math.max(Z,.3));if(sy>-4)ballD(sx,sy,Math.max(.6,.037*s*1.4));else fr(Math.max(2,Math.min(PW-6,sx-2)),2,4,2,'#fff')}
  drawBatter(now,PL.b,PL.sw,PL.bat&&PL.hold);
  if(PL.fx&&now>=PL.fx.t&&now-PL.fx.t<220){const e=(now-PL.fx.t)/220,rr=4+e*18*(.5+PL.fx.q);pg.globalAlpha=1-e;
    for(let a=0;a<12;a++){const an=a/12*Math.PI*2;fr(PL.fx.x+Math.cos(an)*rr,PL.fx.y+Math.sin(an)*rr,2,2,PL.fx.q>.7?'#ffd23f':'#fff')}
    if(e<.3)disc(PL.fx.x,PL.fx.y,6+PL.fx.q*6,'#fff');pg.globalAlpha=1}
  // 커서
  if(PL.bat&&['gap','await','wind','flight','res'].includes(st)){const r=curR();ring(PL.cur.x,PL.cur.y,r,'#ffe066',1);ring(PL.cur.x,PL.cur.y,r+1,'#3b2a1a80',1);fr(PL.cur.x-1,PL.cur.y,3,1,'#ffe066');fr(PL.cur.x,PL.cur.y-1,1,3,'#ffe066')}
  if(!PL.bat&&(st==='select'||st==='gauge')){const x=PL.tgt.x,y=PL.tgt.y;ring(x,y,6,'#fff',1);fr(x-9,y,5,1,'#fff');fr(x+5,y,5,1,'#fff');fr(x,y-9,1,5,'#fff');fr(x,y+5,1,5,'#fff');
    if(st==='gauge'){const ok=Math.abs(PL.gr-5)<PTG.ok;ring(x,y,Math.max(1,PL.gr),ok?'#4ade80':'#ff5a4f',2)}}
  pg.restore();
}
function pLoop(){ambSync();if(!PL||V.v!=='play')return;const now=pNow();pUpdate(now);pDraw(now);pRaf=requestAnimationFrame(pLoop)}
function stopPlay(){cancelAnimationFrame(pRaf)}

// ---------- 화면 ----------
function vPlay(){
  return `<div class="pv"><div class="pstage"><canvas id="pc" width="${PW}" height="${PH}"></canvas><div class="pfn" id="pfn"></div>
  <div class="phud"><div class="psb" id="psb"></div><div class="pcards"><div class="pcard" id="pcl"></div><div class="pcard" id="pcr"></div></div></div>
  <div class="pmsg"><div id="pbig" class="px"></div><div id="psub"></div></div><div class="ptime" id="ptime"></div>
  <div class="ptick" id="ptick"></div><div class="pmini" id="pmini"></div><div class="psteal" id="psteal"></div><div class="pfb" id="pfb"></div><div class="pstat" id="pstat"></div><div class="pban" id="pban"></div><div class="pcut" id="pcut"></div><div class="hcA" id="phalf" data-a="halfgo" hidden></div><div class="pbar" id="pbar"></div><div class="pover" id="pover" hidden></div><div class="ptut" id="ptut" hidden></div></div>
  <div class="pctl" id="pctl"></div><div class="pmenu" id="pmenu"></div></div>`;
}
// 경기 화면이 스크롤 없이 한 화면에 들어오도록: 아래 조작부 실제 높이를 빼고 남은 높이에 맞춘다
function fitPlay(){const c=document.getElementById('pc');if(!c)return;const k=document.getElementById('pctl'),k2=document.getElementById('pmenu'),kh=(k?k.offsetHeight:150)+(k2?k2.offsetHeight+6:0),pv=getComputedStyle(c.closest('.pv')),avail=Math.min(innerWidth,520)-22,hAvail=innerHeight-kh-18-parseFloat(pv.paddingTop)-parseFloat(pv.paddingBottom);
  const s=Math.max(1.2,Math.min(avail/PW,hAvail/PH));c.style.width=Math.round(PW*s)+'px';c.style.height=Math.round(PH*s)+'px'}
let pctlRO=null;
function initPlay(){fitPlay();{const k=document.getElementById('pctl');if(k&&window.ResizeObserver){if(pctlRO)pctlRO.disconnect();pctlRO=new ResizeObserver(()=>fitPlay());pctlRO.observe(k)}}paintPlay();cancelAnimationFrame(pRaf);pRaf=requestAnimationFrame(pLoop);
  const c=document.getElementById('pc');let down=null;
  c.addEventListener('pointerdown',e=>{e.preventDefault();ac();c.setPointerCapture&&c.setPointerCapture(e.pointerId);const r=c.getBoundingClientRect();
    down={x:e.clientX,y:e.clientY,t:pNow(),moved:0,sx:r.width/PW};if(PL&&PL.cut&&pNow()-PL.cut.t<2500){PL.cut.t-=2500;PL.until=Math.min(PL.until,pNow()+200);down=null;return}if(PL&&skipTap()){down=null;return}if(PL){PL.hold=true;PL.holdT=pNow();if(PL.bat&&PL.st==='await'){PL.st='wind';PL.tw=pNow();PL.sub='';paintPlay()}}
    if(PL&&!PL.bat&&PL.st==='select'){/* 탭 위치에 바로 코스 지정 */down.tap=[(e.clientX-r.left)/down.sx,(e.clientY-r.top)/down.sx]}});
  c.addEventListener('pointermove',e=>{if(!down||!PL)return;const dx=(e.clientX-down.x)/down.sx,dy=(e.clientY-down.y)/down.sx;down.moved+=Math.abs(dx)+Math.abs(dy);down.x=e.clientX;down.y=e.clientY;
    if(PL.bat){const o=PL.cur;o.x=cl(o.x+dx*1.15,ZLx-28,ZRx+28);o.y=cl(o.y+dy*1.15,ZTy-28,ZBy+28)}else if(PL.st==='select'){const o=PL.tgt;o.x=cl(o.x+dx*.7,QZL-14,QZR+14);o.y=cl(o.y+dy*.7,QZT-14,QZB+14)}});
  const up=e=>{if(!down||!PL)return;PL.hold=false;const quick=down.moved<5&&pNow()-down.t<350;
    if(PL.bat){if(PL.st==='flight'&&!PL.sw)userSwing(PL.cur.x,PL.cur.y,pNow())}
    else if(quick)tapPlay(down.tap);
    down=null};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{down=null;if(PL)PL.hold=false});
  addEventListener('resize',fitPlay);
}
// 타구 장면 건너뛰기(흔한 야구 게임처럼 화면 탭). 스윙 탭이 그대로 이어지지 않게 공을 맞힌 뒤 0.4초부터
function skipTap(){const now=pNow(),st=PL.st;
  if(!((st==='contact'&&PL.fv&&PL.hit&&now-PL.hit.start>400)||st==='replay'||st==='paend'))return false;
  PL.until=Math.min(PL.until,now);return true}
function tapPlay(tap){
  const now=pNow();
  if(PL.cut&&now-PL.cut.t<2500){PL.cut.t=now-2500;PL.until=Math.min(PL.until,now+200);return}
  if(PL.bat&&PL.st==='flight'&&!PL.sw){const pc=PL.pt;userSwing(PL.cur.x,PL.cur.y,now);if(PL.res&&PL.res.k==='whiff'){}return}
  if(!PL.bat&&PL.st==='select'&&tap){PL.tgt.x=cl(tap[0],QZL-14,QZR+14);PL.tgt.y=cl(tap[1],QZT-14,QZB+14);return}
  if(!PL.bat&&PL.st==='gauge')gaugeStop();
}
function gaugeStop(){if(PL.st!=='gauge')return;const acc=cl(1-Math.abs(PL.gr-5)/PTG.w,0,1);sfx.tick();throwPitch(acc);
  PL.sub=acc>.85?'PERFECT!':acc>.55?'GREAT!':'BAD…';paintPlay()}
function ops(st){const ab=st.ab||0,h=st.h||0,bb=st.bb||0;if(!ab)return '.000';const obp=(h+bb)/(ab+bb),slg=(h+(st.d2||0)+2*(st.d3||0)+3*(st.hr||0))/ab;return (obp+slg).toFixed(3).replace(/^0/,'')}
function cardB(b,g,side){const today=g.bx[b.id]||{ab:0,h:0},o=ovr(b),kn=true/*종합 능력치·별은 항상 공개*/,order=g.lu[side].indexOf(b.id)+1;
  return `<div class="ch"><img class="av${tierC(b)}" src="${av(b)}" alt=""><div><b class="ov" style="color:${kn?acol(o):'#ccc'}">${kn?o:'?'}</b><span class="ps">${PSHORT[b.pos]}</span><div class="nm">${esc(b.nm)}</div></div></div>
  <table><tr><th>타율</th><th>홈런</th><th>타점</th><th>OPS</th></tr><tr><td>${avg(b.s)}</td><td>${b.s.hr||0}</td><td>${b.s.rbi||0}</td><td>${ops(b.s)}</td></tr></table>
  <div class="ft"><span>${order}번 · ${avg(b.s)}</span><span>오늘 ${today.ab}타수 ${today.h}안타</span></div>`}
function cardP(p,g,ft){const o=ovr(p),kn=true/*종합 능력치·별은 항상 공개*/,bx0=g.bx[p.id]||{outs:0,kp:0};
  return `<div class="ch"><img class="av${tierC(p)}" src="${av(p)}" alt=""><div><b class="ov" style="color:${kn?acol(o):'#ccc'}">${kn?o:'?'}</b><span class="ps">${PSHORT[p.pos]}</span><div class="nm">${esc(p.nm)}</div></div></div>
  <table><tr><th>ERA</th><th>승-패</th><th>세</th><th>탈삼진</th></tr><tr><td>${era(p.s)}</td><td>${p.s.w||0}-${p.s.l||0}</td><td>${p.s.sv||0}</td><td>${p.s.kp||0}</td></tr></table>
  <div class="ft"><span>ERA ${era(p.s)} · ${g.cur[ft].id===p.id?g.cur[ft].pc:bx0.pc||0}구</span><span>${ip(bx0.outs)}이닝 ${bx0.kp}K</span></div>`}
function paintPlay(){
  if(!PL||V.v!=='play')return;if(PL.st==='over')PL.msg=PL.sub='';const g=PL.st==='replay'&&PL.hs?{...PL.g,...PL.hs}:PL.g,a=g.t[0],h=g.t[1],c=PL.cnt;   // 다시보기 동안은 그 타석 전 점수판
  const dots=(n,m,col)=>Array.from({length:m},(_,i)=>`<i style="background:${i<n?col:'#ffffff30'}"></i>`).join('');
  const bases=`<svg viewBox="0 0 30 22" width="26" height="19" style="shape-rendering:crispEdges"><path d="M15 1l6 6-6 6-6-6z" fill="${g.bases[1]?'#ffd23f':'#ffffff40'}"/><path d="M24 9l5 5-5 5-5-5z" fill="${g.bases[0]?'#ffd23f':'#ffffff40'}"/><path d="M6 9l5 5-5 5-5-5z" fill="${g.bases[2]?'#ffd23f':'#ffffff40'}"/></svg>`;
  document.getElementById('psb').innerHTML=`<div class="tms"><div style="background:${TEAMS[a].c1}"><span>${TEAMS[a].ab}</span><b>${g.sc[0]}</b></div><div style="background:${TEAMS[h].c1}"><span>${TEAMS[h].ab}</span><b>${g.sc[1]}</b></div></div>
   <div class="inn"><div><b>${g.inn}</b>${g.half?'▼':'▲'} ${bases}</div><div class="cn"><b>${c.b}-${c.s}</b>${dots(g.outs,2,'#ff5a4f')}</div></div><button class="hudt" data-a="hudt">${G.opt&&G.opt.hudFull?'기록 접기 ▴':'기록 ▾'}</button>`;
  {const hd=document.querySelector('.phud');if(hd)hd.classList.toggle('mini',!(G.opt&&G.opt.hudFull))}
  {const pl=document.getElementById('pline');if(pl){const us=a===0?0:1,th=1-us,mine=g.sc[us],opp=g.sc[th],res=mine>opp?'lead':mine<opp?'trail':'tie',atk=g.half===us;
    pl.innerHTML=`<span class="plt"><i style="background:${TEAMS[0].c1}"></i>${esc(TEAMS[0].ab)}</span><b class="pls ${res}">${mine}</b><span class="plc">:</span><b class="pls">${opp}</b><span class="plt"><i style="background:${TEAMS[us?a:h].c1}"></i>${esc(TEAMS[us?a:h].ab)}</span><span class="pli">${g.inn}회${g.half?'말':'초'} · ${g.outs}아웃 · ${atk?'⚾ 공격':'🧤 수비'}</span>`}}
  const ft=PL.ft??1-g.half;
  if(PL.b&&PL.p){document.getElementById('pcl').innerHTML=cardB(PL.b,g,1-ft);document.getElementById('pcr').innerHTML=cardP(PL.p,g,ft)}
  const big=document.getElementById('pbig');big.textContent=PL.msg||'';big.style.color=PL.col||'#fff';document.getElementById('psub').textContent=PL.sub||'';
  const tk=document.getElementById('ptick');tk.innerHTML=PL.ticker.map(t=>`<p>${esc(t)}</p>`).join('');tk.style.display=PL.fv||PL.st==='select'||PL.st==='gauge'?'none':'';
  const tm=document.getElementById('ptime');
  if(PL.lastT&&pNow()-PL.lastT.t<1600&&PL.bat){const k=cl(PL.lastT.dt/PL.lastT.win,-1,1);tm.innerHTML=`<span>빠름</span><div><i style="left:${50+k*50}%"></i><em></em></div><span>늦음</span>`;tm.style.display='flex'}else tm.style.display='none';
  const ov=document.getElementById('pover');
  if(PL.st==='over'){ov.hidden=false;if(!PL.ovS){PL.ovS=1;liveSave()}const me=PL.me,w=g.sc[me]>g.sc[1-me];const wo=g.feed.some(x=>/끝내기/.test(x.t));if(wo&&!PL.woV){PL.woV=1;vib([100,60,100,60,220])}
    ov.innerHTML=`${wo&&w?confetti(40):''}${wo?`<div class="wob px">WALK-OFF</div><div style="font-size:13px">${esc(TEAMS[g.t[1]].nm)} 끝내기 승리</div>`:''}<div class="px" style="font-size:18px;color:var(--yel)">GAME SET</div><div class="px" style="font-size:24px">${g.sc[0]} : ${g.sc[1]}</div><div>${w?'승리':g.sc[0]===g.sc[1]?'무승부':'패배'}</div><button class="btn g" data-a="playpost">경기 결과 보기</button>`}
  else ov.hidden=true;
  const tu=document.getElementById('ptut');
  if(PL.paused){tu.hidden=false;tu.innerHTML=`<div class="tbox"><b>일시정지</b><p>다른 앱에 다녀오는 동안 경기를 멈춰 뒀어요.</p><button class="btn g" data-a="presume">계속하기</button></div>`}
  else if(PL.st==='tut'||PL.help){tu.hidden=false;tu.innerHTML=`<div class="tbox"><b>직접 플레이 방법</b>
   <p>🏏 <b>타격</b> — 화면을 <b>누른 채</b> 끌어서 노란 커서를 공이 올 곳에 맞추세요. 누르고 있으면 타자가 레그킥을 하고, 공이 존을 지나는 순간 <b>손을 떼면</b> 스윙해요.</p>
   <p>⚾ <b>투구</b> — 구종을 고르고 존을 탭해 코스를 정한 뒤 '투구'. 줄어드는 링이 <b>초록색</b>일 때 탭하면 제구가 정확해요.</p>
   ${PL.help?'<button class="btn g" data-a="phelpx">닫기</button>':'<button class="btn g" data-a="tutok">플레이볼!</button>'}</div>`}else tu.hidden=true;
  paintOverlays(true);
  const b=PL.b,p=PL.p,ctl=document.getElementById('pctl'),bar=document.getElementById('pbar');bar.style.visibility=PL.fv||PL.st==='contact'||(PL.cut&&pNow()-PL.cut.t<2500)?'hidden':'';
  {const st=document.getElementById('psteal');if(st)st.innerHTML=''}
  {const mn=document.getElementById('pmenu'),on=PL.st!=='over'&&PL.st!=='tut';if(!on)PL.menu=0;
   if(mn){const g=PL.g,ob=PL.bat&&g.t[g.half]===0,as=!(G.opt&&G.opt.autoSub===false),nv=noVib();
    const it=ob?`<button class="btn w" data-a="phit">대타</button>${g.bases.some(Boolean)?'<button class="btn w" data-a="prun">대주자</button>':''}`
      :`<button class="btn w" data-a="asub">자동교체 ${as?'ON':'OFF'}</button>${!PL.bat&&g.t[PL.ft]===0?'<button class="btn w" data-a="pchg">투수 교체</button>':''}`;
    mn.innerHTML=on?`<div class="pmrow"><button class="pmb" data-a="autopa" aria-label="타석 자동"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="2.5" height="12" fill="currentColor"/><path d="M6.5 2l8 6-8 6z" fill="currentColor"/></svg><span>타석 자동</span></button><button class="pmb" data-a="pmenu" aria-label="메뉴" aria-expanded="${!!PL.menu}">${PL.menu?'✕':'☰'}<span>${PL.menu?'닫기':'메뉴'}</span></button></div>${PL.menu?`<div class="pmp"><button class="btn w" data-a="autoall">${PL.askAll?'한 번 더!':'끝까지 자동'}</button>${it}<hr><button class="btn w" data-a="phelp">조작법</button><button class="btn w" data-a="pmute">효과음 ${isMute()?'꺼짐':'켜짐'}</button><button class="btn w" data-a="pvib">진동 ${nv?'꺼짐':'켜짐'}</button><hr><button class="btn w pmh" data-a="phome">${PL.askHome?'한 번 더 누르면 홈으로':'홈으로 가기'}</button>${PL.askHome?'<small>남은 경기는 자동으로 끝내요</small>':''}</div>`:''}`:''}}
  if(!b||PL.st==='over'||PL.st==='tut'){ctl.innerHTML='';bar.innerHTML='';return}
  if(PL.st==='sugg'&&PL.g.sugg){const sg=PL.g.sugg,np=G.P[sg.nid],cp=G.P[PL.g.cur[PL.ft].id],tm=G.teams[0],P3=penGroups(tm),role=sg.nid===tm.cl?'마무리':P3.W.includes(sg.nid)?'필승조':P3.L.includes(sg.nid)?'롱릴리프':'추격조';
    bar.innerHTML='';ctl.innerHTML=`<div class="pmod" data-a="noop"><div class="psug" data-a="noop"><b>🧢 코치 제안</b><div class="sgv"><div class="sgp out"><img class="av${tierC(cp)}" src="${av(cp)}" alt=""><b>${esc(cp.nm)}</b><small>오버롤 ${ovr(cp)} · 오늘 ${PL.g.cur[PL.ft].pc||0}구</small></div><div class="sga">▶</div><div class="sgp"><img class="av${tierC(np)}" src="${av(np)}" alt=""><b>${esc(np.nm)}</b><small>${role} · 오버롤 ${ovr(np)} · 체력 ${Math.round(np.cond??90)}</small></div></div><p>${sg.why}. 바꿀까요?<br><small style="color:#ffd23f">그대로 두면 더 지치거나 흔들려서 많이 맞고, 부상 위험과 사기 저하가 생길 수 있어요.</small></p><div class="ctl"><button class="btn g" data-a="sgok">교체</button><button class="btn w" data-a="sgno">그대로</button></div></div></div>`;return}
  if(PL.st==='spick'){const g=PL.g,bs=g.bases,sel=PL.ssel||[];
    const row=k=>{const r=G.P[bs[k].id],on=sel.includes(k),pr=Math.round(stealProb(g,k)*100);
      return `<button class="pkr srun${on?' on':''}" data-a="stog" data-v="${k}"><span class="sck">${on?'✔':''}</span><span><b>${k+1}루 ${esc(r.nm)}</b> <small>→ ${k===2?'홈':k+2+'루'} · 단독 성공 ${pr}% · 도루 ${Math.round(r.a.stl||0)} 스피드 ${Math.round(r.a.spd)}</small></span><span></span></button>`};
    const note='';
    bar.innerHTML='';ctl.innerHTML=`<div class="pmod" data-a="pickx"><div class="psug" data-a="noop"><b>🏃 누가 뛸까요?</b><div class="pkl">${[2,1,0].filter(k=>bs[k]).map(row).join('')}</div>${note}<div class="ctl"><button class="btn g" data-a="sgo" ${sel.length?'':'disabled'}>뛰어!</button><button class="btn w" data-a="pickx">취소</button></div></div></div>`;return}
  if(PL.st==='bpick'){const g=PL.g,side=g.half,list=benchFor(g,side),m=PL.bmode,tgt=m==='ph'?G.P[g.lu[side][g.bi[side]%9]]:null;
    const bases=g.bases.map((r,k)=>r?k:-1).filter(k=>k>=0);
    const head=m==='ph'?`🔄 ${esc(tgt.nm)} 대신 칠 타자`:`🏃 대주자 — 어느 루?`;
    const baseSel=m!=='ph'?`<div class="sg bsel">${bases.map(k=>`<button data-a="rbase" data-v="${k}" aria-pressed="${PL.rbase===k}">${k+1}루 ${esc(G.P[g.bases[k].id].nm)}</button>`).join('')}</div>`:'';
    const row=q=>`<button class="pkr" data-a="bsel" data-v="${q.id}"><img class="av${tierC(q)}" src="${av(q)}" alt=""><span><b>${esc(q.nm)}</b> <small>${PSHORT[q.pos]} · 오버롤 ${ovr(q)} · ${m==='ph'?`컨택 ${Math.round(q.a.con)} 파워 ${Math.round(q.a.pow)}`:`주력 ${Math.round(q.a.spd)} 주루 ${Math.round(q.a.br??0)}`}</small></span><i class="cbar"><b style="width:${Math.round(q.cond??90)}%;background:${(q.cond??90)<45?'#e5483e':(q.cond??90)<70?'#e0a12a':'#2ea55a'}"></b></i></button>`;
    const sorted=m==='ph'?list:[...list].sort((a,b)=>b.a.spd-a.a.spd);
    bar.innerHTML='';ctl.innerHTML=`<div class="pmod" data-a="pickx"><div class="psug" data-a="noop"><b>${head}</b>${baseSel}<div class="pkl">${sorted.map(row).join('')||'<span class="muted">벤치에 나올 수 있는 선수가 없어요</span>'}</div><button class="btn w" data-a="pickx" style="width:100%;margin-top:6px">취소</button></div></div>`;return}
  if(PL.st==='pick'){const tm=G.teams[0],P3=penGroups(tm),g=PL.g,ok=id=>G.P[id]&&!injured(G.P[id])&&!g.used[PL.ft].includes(id);
    const row=(id,lb)=>{const q=G.P[id];return `<button class="pkr" data-a="pick" data-v="${id}"><img class="av${tierC(q)}" src="${av(q)}" alt=""><span><b>${esc(q.nm)}</b> <small>${lb} · 오버롤 ${ovr(q)}</small></span><i class="cbar"><b style="width:${Math.round(q.cond??90)}%;background:${(q.cond??90)<45?'#e5483e':(q.cond??90)<70?'#e0a12a':'#2ea55a'}"></b></i></button>`};
    const list=[...P3.W.filter(ok).map(id=>row(id,'필승조')),...P3.C.filter(ok).map(id=>row(id,'추격조')),...P3.L.filter(ok).map(id=>row(id,'롱릴리프')),...(ok(tm.cl)?[row(tm.cl,'마무리')]:[])];
    if(!list.length)emergSP(g,PL.ft).forEach(q=>list.push(row(q.id,'긴급 · 선발')));   // 불펜이 바닥나면 쉬는 선발
    bar.innerHTML='';ctl.innerHTML=`<div class="pmod" data-a="pickx"><div class="psug" data-a="noop"><b>🧢 누구를 올릴까요?</b><div class="pkl">${list.join('')||'<span class="muted">나올 수 있는 투수가 없어요</span>'}</div><button class="btn w" data-a="pickx" style="width:100%;margin-top:6px">취소</button></div></div>`;return}
  if(PL.bat){bar.innerHTML='';
    const ourBat=PL.g.t[PL.g.half]===0,bs=PL.g.bases,canSt=PL.g.outs<3&&bs.some(Boolean);
    if(ourBat&&canSt)document.getElementById('psteal').innerHTML='<button class="btn g" data-a="steal">도루</button>';
    ctl.innerHTML=''}
  else{bar.innerHTML=`<div class="sg pt">${p.pt.map(x=>`<button data-pt="${esc(x.nm)}" aria-pressed="${PL.sel===x.nm}" ${PL.st!=='select'?'disabled':''}>${ptName(p,x.nm)}<small>${Math.round(x.v)}</small></button>`).join('')}</div>`;
    if(PL.st==='half'){bar.innerHTML='';ctl.innerHTML='';return}
    ctl.innerHTML=`<button class="btn g pthrow" data-a="throw" ${PL.st==='select'||PL.st==='gauge'?'':'disabled'}>${PL.st==='gauge'?'지금! (아무 데나 탭)':'투구'}</button>`}
}
// 공수 교대 화면(A안): 지난 이닝 종료 · 새 이닝 · 점수표 · 다음 타자 3명. 2.8초 뒤 자동 진행, 누르면 바로
function showHalf(){const g=PL.g,el=document.getElementById('phalf');if(!el){g.halfFlag=0;nextPA();return}
  const bt=g.half,t=g.t[bt],prev=bt===1?`${g.inn}회초 종료`:`${g.inn-1}회말 종료`;
  const K=Array.from({length:9},(_,k)=>k+Math.max(0,g.inn-9));   // 연장이면 최근 9이닝
  const row=(i)=>`<span class="t">${esc(TEAMS[g.t[i]].ab)}</span>${K.map(k=>`<span>${k<g.line[i].length?g.line[i][k]:''}</span>`).join('')}<span class="r">${g.sc[i]}</span><span>${g.hits[i]||0}</span><span>${(g.err||[0,0])[i]}</span>`;
  // 지난 공격 하이라이트: 마지막 머리글 직전 반 이닝의 득점·패스트볼 장면
  const fd=g.feed||[];let e1=fd.length-1;while(e1>=0&&fd[e1].t[0]!=='—')e1--;let e0=e1-1;while(e0>=0&&fd[e0].t[0]!=='—')e0--;
  const hl=fd.slice(e0+1,Math.max(e1,0)).filter(x=>/점!|놓칩니다/.test(x.t)).slice(-3);
  const nx=[0,1,2].map(k=>G.P[g.lu[bt][(g.bi[bt]+k)%9]]).filter(Boolean);
  el.innerHTML=`<div class="end">${prev}</div><div class="inn px">${g.inn}회${bt?'말':'초'}</div><div class="who">${badge(t,1)}<b>${esc(TEAMS[t].nm)} 공격</b></div>
  <div class="sc"><span class="t"></span>${K.map(k=>`<span>${k+1}</span>`).join('')}<span class="r">R</span><span>H</span><span>E</span>${row(0)}${row(1)}</div>${hl.length?`<div class="hl">${hl.map(x=>`<p>${esc(x.t)}</p>`).join('')}</div>`:''}
  <div class="nx">${nx.map((p,k)=>`<div><img src="${av(p)}" class="av${tierC(p)}" alt=""><span>${(g.bi[bt]+k)%9+1}. ${esc(p.nm)}</span></div>`).join('')}</div><div class="tap">화면을 누르면 바로 시작</div>`;
  el.hidden=false;PL.st='half';PL.halfT=setTimeout(halfGo,2800);
  for(const id of ['pctl','pbar']){const c=document.getElementById(id);if(c)c.innerHTML=''}}   // 공수 교대 중엔 아래 투구 버튼·구종 줄 숨김
function halfGo(){if(!PL||PL.st!=='half')return;clearTimeout(PL.halfT);const el=document.getElementById('phalf');if(el)el.hidden=true;PL.g.halfFlag=0;PL.st='gap';nextPA()}
function playAct(a,d){
  if(!['pmenu','pmute','pvib','autoall','phome','asub'].includes(a))PL.menu=0;
  if(a==='pmenu'){halfGo();PL.menu=!PL.menu;PL.askHome=0;paintPlay();return}
  if(a==='pmute'){doptSet('m',!isMute());paintPlay();return}
  if(a==='pvib'){doptSet('v',!noVib());paintPlay();return}
  if(a==='phome'){if(!(PL.askHome&&pNow()-PL.askHome<3000)){PL.askHome=pNow();paintPlay();setTimeout(()=>{if(PL&&PL.askHome){PL.askHome=0;paintPlay()}},3000);return}
    const g=PL.g;clearTimeout(PL.halfT);g.fullAuto=true;g.sugg=null;g.halfFlag=0;runSim(g);stopPlay();ourDone(g);LG=g;PL=null;V.v='hub';V.tab='home';render();scrollTo(0,0);return}
  if(a==='halfgo'){halfGo();return}
  if(a==='presume'){pNow();PL.paused=0;paintPlay();return}
  if(a==='phelp'){PL.help=1;PL.menu=0;paintPlay();return}
  if(a==='phelpx'){PL.help=0;paintPlay();return}
  if(a==='tutok'){G.tutPlay=1;save();PL.st='idle';paintPlay();setTimeout(()=>nextPA(true),200);return}
  if(a==='throw'){if(PL.st==='select'){PL.st='gauge';PL.gt=pNow();PL.gr=26;paintPlay()}else if(PL.st==='gauge')gaugeStop();return}
  if(a==='autopa'){if(['gap','await','select','wind','flight','res'].includes(PL.st)){const f0=PL.g.feed.length;PL.g.lastPA=null;autoPA(PL.g,PL.cnt);liveSave();PL.ticker.push(...PL.g.feed.slice(f0).map(x=>x.t));PL.ticker=PL.ticker.slice(-3);PL.pt=null;PL.sw=null;PL.fv=null;PL.hit=null;PL.msg='';PL.sub='';
    // 내가 투수일 때(상대 타석) 타석 자동으로 넘겨도 상대가 공을 맞히면 필드 화면으로 보여준다
    const lp=PL.g.lastPA;if(lp&&!PL.g.over&&PL.g.t[lp.half]!==0&&REPLAY_T.includes(lp.type)&&startReplay(lp)){return}
    if(PL.g.over){PL.st='over';paintPlay()}else nextPA()}return}
  if(a==='hudt'){G.opt=G.opt||{};G.opt.hudFull=!G.opt.hudFull;save();paintPlay();return}
  if(a==='asub'){G.opt=G.opt||{};G.opt.autoSub=G.opt.autoSub===false;save();PL.sub=G.opt.autoSub?'🔄 자동 교체 ON — 코치가 알아서 바꿔요':'🧢 자동 교체 OFF — 바꿀 때가 되면 코치가 제안해요';if(G.opt.autoSub&&PL.g.sugg){PL.g.sugg=null;nextPA()}else paintPlay();return}
  if(a==='sgok'){const g=PL.g,sg=g.sugg,op=g.cur[PL.ft].id;g.sugg=null;subPitcher(g,PL.ft,sg.nid,sg.long);nextPA();PL.cut={pid:sg.nid,op,team:0,t:pNow()};PL.until=pNow()+2600;return}
  if(a==='sgno'){const g=PL.g;g.decl=g.decl||{};g.decl[g.sugg.key]=1;g.sugg=null;nextPA();return}
  if(a==='steal'){if(!['gap','await'].includes(PL.st))return;PL.prevSt=PL.st;PL.ssel=[];PL.st='spick';paintPlay();return}
  if(a==='stog'){const bs=PL.g.bases,k=+d.v;let sel=new Set(PL.ssel||[]);
    // 켜면: 바로 앞 루가 차 있으면 그 주자도 자동으로 같이 뜀(연쇄). 끄면: 그 뒤에서 이 루로 오려던 주자도 같이 해제
    if(sel.has(k)){sel.delete(k);for(let b=k-1;b>=0&&bs[b]&&sel.has(b);b--)sel.delete(b)}
    else{sel.add(k);for(let b=k+1;b<=2&&bs[b];b++)sel.add(b)}
    PL.ssel=[...sel];paintPlay();return}
  if(a==='sgo'){const g=PL.g,h0=g.half;if(!(PL.ssel||[]).length)return;const res=multiSteal(g,PL.ssel);liveSave();PL.ssel=[];if(!res){PL.st=PL.prevSt||'await';paintPlay();return}
    const end=g.over||g.half!==h0,prev=PL.prevSt||'await';
    PL.msg=res.ok?(res.runs?'홈스틸 성공!':'도루 성공!'):'도루 실패';PL.col=res.ok?C_SAFE:C_OUT;
    PL.sub=[res.safe.length?'🏃 '+res.safe.join(', ')+' 성공':'',res.out.length?'❌ '+res.out.join(', ')+' 아웃':'',res.walk?'🎉 끝내기!':end?'3아웃 공수 교대':''].filter(Boolean).join(' · ');
    PL.st='steal';paintPlay();
    setTimeout(()=>{if(!PL||PL.st!=='steal')return;PL.msg='';if(g.over){PL.st='over';paintPlay()}else if(end)nextPA();else{PL.st=prev;paintPlay()}},end?1800:1300);return}
  if(a==='phit'||a==='prun'){if(['gap','await'].includes(PL.st)){PL.prevSt=PL.st;PL.bmode=a==='phit'?'ph':'pr';PL.rbase=PL.g.bases.findIndex(Boolean);PL.st='bpick';paintPlay()}return}
  if(a==='rbase'){PL.rbase=+d.v;paintPlay();return}
  if(a==='bsel'){const g=PL.g,side=g.half,nid=+d.v;
    if(PL.bmode==='ph'){subBatter(g,side,g.bi[side]%9,nid);PL.b=G.P[nid];PL.sub=`🔄 대타 ${G.P[nid].nm}`}
    else if(PL.rbase>=0){subRunner(g,side,PL.rbase,nid);PL.sub=`🏃 대주자 ${G.P[nid].nm}`}
    liveSave();PL.st=PL.prevSt||'await';paintPlay();return}
  if(a==='pchg'){if(['gap','await','select'].includes(PL.st)){PL.prevSt=PL.st;PL.st='pick';paintPlay()}return}
  if(a==='pickx'){PL.st=PL.prevSt||'select';paintPlay();return}
  if(a==='pick'){const g=PL.g,nid=+d.v,op=PL.p.id;subPitcher(g,PL.ft,nid);liveSave();PL.p=G.P[nid];if(!PL.p.pt.some(x=>x.nm===PL.sel))PL.sel=PL.p.pt[0].nm;PL.st=PL.prevSt||'select';PL.cut={pid:nid,op,team:0,t:pNow()};PL.until=pNow()+2600;paintPlay();return}
  if(a==='autoall'){if(!(PL.askAll&&pNow()-PL.askAll<3000)){PL.askAll=pNow();PL.sub='한 번 더 누르면 남은 경기를 끝까지 자동으로 진행해요 · 직접 플레이로 돌아올 수 없어요';paintPlay();setTimeout(()=>{if(PL&&PL.askAll){PL.askAll=0;paintPlay()}},3000);return}PL.askAll=0;PL.g.fullAuto=true;PL.g.sugg=null;PL.g.halfFlag=0;{const el=document.getElementById('phalf');if(el)el.hidden=true}runSim(PL.g);PL.st='over';PL.pt=null;paintPlay();return}
  if(a==='playpost'){stopPlay();ourDone(PL.g);LG=PL.g;PL=null;V.v='post';render();scrollTo(0,0);return}
}

// ================= 타구 추적 화면 (경기장 전체) =================
const FK=1.75,FHX=90,FHY=314;
const fm=(x,z)=>[FHX+x*FK,FHY-z*FK];
const BASES=[[0,0],[19.4,19.4],[0,38.8],[-19.4,19.4],[0,0]];
let FVBG=null;
function fieldBg(){
  if(FVBG)return FVBG;const c=canv(PW,PH),x=c.getContext('2d'),img=x.createImageData(PW,PH),d=img.data;
  const crowd=[[232,93,117],[242,193,78],[111,179,224],[233,235,245],[155,127,212],[63,191,107]];
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){
    const X=(px-FHX)/FK,Z=(FHY-py)/FK,r=Math.hypot(X,Z),ang=Math.atan2(X,Z)*180/Math.PI,aa=Math.min(45,Math.abs(ang)),fair=Math.abs(ang)<=45&&Z>-2;
    const fence=99+23*(1-aa/45),past=r-fence;let col;
    if(past>0&&Z>0){
      if(past<2.2)col=past<.6?[242,193,78]:[22,64,44];                       // 외야 펜스(노란 선 + 초록 벽)
      else if(past<3.2)col=[14,40,30];
      else if(past<26){const tier=Math.floor((past-3.2)/2.2),u=Math.floor((ang+90)*2.2+tier*3);  // 계단식 관중석
        const seat=tier%2?[52,48,104]:[40,36,86];col=seat;
        if((u*7+tier*13)%5<3&&(past-3.2)%2.2<1.4)col=crowd[(u*3+tier)%crowd.length];
        if(Math.floor(past-3.2)%9===8)col=[26,23,58]}
      else{const k=Math.min(1,(past-26)/30);col=[Math.round(26-k*12),Math.round(24-k*10),Math.round(60-k*16)]}  // 밤하늘
    }else{col=(Math.floor(r/6)%2)?[43,114,56]:[49,124,62];if(!fair)col=[col[0]-6,col[1]-12,col[2]-6];
      if(past>-4&&fair)col=[150,104,62];
      const dm=Math.hypot(X,Z-18.4),inF=Math.abs(X)+Math.abs(Z-19.4)<17.2;
      if((dm<29&&!inF&&fair)||dm<2.7||r<4)col=dm<2.7?[190,134,80]:[168,112,63];
      if(Math.abs(Math.abs(X)-Z)<.35&&Z>0&&r<fence)col=[236,236,228]}
    const k=(py*PW+px)*4;d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=255}
  x.putImageData(img,0,0);
  // 조명탑
  for(const lx of[14,166]){x.fillStyle='#fff8d2';x.fillRect(lx-6,4,12,6);x.fillStyle='#fff8d230';x.fillRect(lx-9,2,18,10);x.fillStyle='#3a3a52';x.fillRect(lx-1,10,2,14)}
  BASES.slice(1,4).forEach(([bx,bz])=>{const [a,b]=fm(bx,bz);x.fillStyle='#fff';x.fillRect(a-2,b-2,4,4)});
  const [hx,hy]=fm(0,0);x.fillStyle='#fff';x.fillRect(hx-2,hy-1,4,3);
  return FVBG=c;
}
// 수비수는 펜스 안쪽(관중석 X)과 파울 지역 안에서만 움직인다
function fieldClamp(x,z){let r=Math.hypot(x,z),ang=Math.atan2(x,z);const lim=50*Math.PI/180;ang=cl(ang,-lim,lim);
  const fence=99+23*(1-Math.min(1,Math.abs(ang*180/Math.PI)/45));r=Math.min(r,fence-3);z=Math.max(-2,r*Math.cos(ang));return [r*Math.sin(ang),z]}
const nearF=(x,z,keys)=>keys.map(k=>[k,Math.hypot(FPOS[k][0]-x,FPOS[k][1]-z)]).sort((a,b)=>a[1]-b[1])[0][0],OFK=['LF','CF','RF'],IFK=['1B','2B','SS','3B','P'];
const landIx=fl=>fl.land?Math.min(fl.pts.length-1,Math.round(fl.land.t*60)):fl.pts.length-1;
// 뜬공·직선타·땅볼을 잡을 수비수
function whoCatch(type,fl){const pts=fl.pts,i=landIx(fl);
  if(type==='GO'){const q=pts[Math.min(i+20,pts.length-1)];return nearF(q[0],q[2],IFK)}
  const [x,,z]=pts[Math.max(1,i-1)];return nearF(x,z,type==='PO'?[...IFK,'C']:[...OFK,...IFK])}
function setupFieldView(t0,fl,type,o){PL.infHit=0;
  const g=PL.g,F=fielders(g),pts=fl.pts;
  const landI=landIx(fl);
  const fenceI=fl.hr?Math.max(0,pts.findIndex(q=>Math.hypot(q[0],q[2])>=fl.fence)):-1;
  let ballEnd=pts.length-1,catcher=null,catchI=-1,throwTo=null,text='',info='';
  const dist=Math.round(fl.land?fl.land.d:Math.hypot(pts[ballEnd][0],pts[ballEnd][2]));
  if(['FO','LO','PO'].includes(type)){catchI=Math.max(1,landI-1);catcher=whoCatch(type,fl);ballEnd=catchI}
  else if(type==='GO'){const k=whoCatch(type,fl);const fd=Math.hypot(...FPOS[k])-2;
    catchI=pts.findIndex(q=>Math.hypot(q[0],q[2])>=fd);if(catchI<0)catchI=pts.length-1;catcher=k;ballEnd=catchI;throwTo=k==='1B'?null:[FPOS['1B'][0]-.5,FPOS['1B'][1]-6]}
  else if(type==='HR'){catcher=nearF(pts[fenceI][0],pts[fenceI][2],OFK);catchI=fenceI}
  else{const [x,,z]=pts[pts.length-1];catcher=Math.hypot(x,z)<45?nearF(x,z,IFK):nearF(x,z,OFK);catchI=pts.length-1;throwTo=[0,38.8]}
  // 송구: 수비수의 송구(arm)·포구(fld) 능력치로 송구 속도와 준비 시간이 정해진다
  const fp0=F[catcher];let armV=fp0&&fp0.a.arm!=null?fp0.a.arm:(fp0?fp0.a.velo:50);let fldV=fp0&&fp0.a.fld!=null?fp0.a.fld:50;
  const pen=fp0&&!isP(fp0)?posPen(fp0,catcher)*1.5:0;armV-=pen;fldV-=pen;   // 낯선 자리: 자동 경기와 같게 OVR 저하×1.5만큼 송구·포구 감점
  const thrSpd=18+armV*.22,transfer=.55-fldV*.003;
  let tThrow=0;
  if(throwTo){const c0=pts[catchI];tThrow=transfer+Math.hypot(throwTo[0]-c0[0],throwTo[1]-c0[2])/thrSpd}
  const spdR=6+A(PL.b,'spd')*.12+(has(PL.b,'황금 부츠')?1.5:0);
  const forced=PL.noInf&&PL.noInf.d?PL.noInf:null;   // 리플레이: 시뮬이 이미 정한 결과대로 그린다
  // 땅볼 판단: 포스 아웃이 되는 선행 주자를 득점권(홈·3루)부터 노리고, 안 되면 2루, 1루. 다 늦으면 내야 안타
  //  여유 = 주자 도착 시간 − (포구 + 송구 준비 + 거리÷송구 속도), 4m 안이면 직접 밟는다
  let lead=null;
  if(type==='GO'){const c=pts[catchI],toB=(k,x)=>{const B=BASES[k],dd=Math.hypot(B[0]-c[0],B[1]-c[2]);return dd<4?catchI/60+dd/6:catchI/60+transfer+x+dd/thrSpd};
    if(forced&&forced.inf){type='1B';PL.hit.type='1B';PL.infHit=1}   // 자동 타석의 내야 안타
    else if(forced&&forced.err){type='E';PL.hit.type='E'}
    else if(forced){const i=forced.d.indexOf(-1);lead=i>=0?i+2:forced.bat===-1?1:null}
    else{const bs=g.bases,jit=()=>(R()-.5)*.3,mg={};let m=0;while(m<3&&bs[m])m++;
      mg[1]=PL.noInf?9:.9+27.43/spdR-toB(1,0)+jit();
      for(let k=2;k<=m+1;k++){const q=G.P[bs[k-2].id];mg[k]=.2+24.4/(6+A(q,'spd')*.12)-toB(k,.15)+jit()}
      const ok=Object.keys(mg).map(Number).filter(k=>mg[k]>0);
      lead=g.outs===2?(ok.includes(4)?4:ok.sort((a,b)=>mg[b]-mg[a])[0]??null):(ok.filter(k=>k>1).sort((a,b)=>b-a)[0]??(ok.includes(1)?1:null));   // 홈 승부 우선, 2아웃이면 그다음은 가장 확실한 곳
      if(lead==null){type='1B';PL.hit.type='1B';PL.infHit=1}
      else if(R()<cl(.026-(fldV/5-10)*.0018,.004,.05)){type='E';PL.hit.type='E';lead=null}}}   // 실책 확률 = 2.6% − (포구 − 10)×0.18%p
  const plan=forced||planAdv(g,type,null,{f:catcher,ev:o.ev,lead,d:pts[catchI]?Math.hypot(pts[catchI][0],pts[catchI][2]):null,arm:armV,tp:catchI/60});PL.plan=forced?null:plan;
  const runB={E:1,'1B':1,'2B':2,'3B':3,HR:4,GO:1,FO:1,LO:1,PO:1}[type]||0;   // 타자는 잡힐지 모르니 일단 1루까지 달린다
  const tCatch=catchI/60,tRun=runB*27.43/spdR;
  // 내야 수비 움직임: 1루수 베이스 커버·투수 1루 커버·병살 때 2루 커버·안타 때 2루 커버, 나머지 내야수는 타구 쪽으로 반응
  const B1=BASES[1],B2=BASES[2],moves={},c0=pts[Math.min(catchI,pts.length-1)],cp=[c0[0],c0[2]];let throws=[];
  const thr=(from,to,s,arm,k)=>{const sp=(18+(arm??50)*.22)*(k||1),e2=s+Math.hypot(to[0]-from[0],to[1]-from[1])/sp;throws.push({from,to,s,e:e2});return e2};
  let step=null,leadT=null;
  if(type==='GO'){const lk=lead??1,P1=catcher==='1B'&&(lk>1||Math.hypot(cp[0]-B1[0],cp[1]-B1[1])>=4);   // 1루수가 베이스를 떠나 있으면 투수가 1루 커버
    if(catcher!=='1B')moves['1B']={to:[B1[0]-.6,B1[1]-.4],t0:0,t1:.7};else if(P1)moves.P={to:[B1[0]-.3,B1[1]-.8],t0:.1,t1:tCatch+.45};
    const NUM={P:1,C:2,'1B':3,'2B':4,'3B':5,SS:6},code=[NUM[catcher]],B=BASES[lk],dd=Math.hypot(B[0]-cp[0],B[1]-cp[1]);let cov=catcher,e1;
    if(dd<4){step={to:[B[0],B[1]],t0:tCatch,t1:tCatch+.1+dd/6};e1=step.t1}
    else if(lk===1)e1=thr(cp,P1?[B1[0],B1[1]]:throwTo,tCatch+transfer,armV);
    else{cov=lk===4?'C':lk===3?(catcher==='3B'?'SS':'3B'):(['2B','1B'].includes(catcher)?'SS':'2B');
      if(cov!=='C')moves[cov]={to:[B[0]+(lk===3?.6:cov==='SS'?-.7:.7),B[1]-.4],t0:0,t1:Math.max(.5,tCatch+.1)};
      e1=thr(cp,B,tCatch+transfer+.15,armV);code.push(NUM[cov])}
    if(lk>1){leadT=e1;const cf=F[cov],ca=cf&&cf.a.arm;
      if(plan.dp){thr(B,B1,e1+.35,ca);code.push(P1?1:3)}
      else if(g.outs<2){const fl2=Math.hypot(B1[0]-B[0],B1[1]-B[1])/(18+(ca??50)*.22);thr(B,B1,Math.max(e1+.35,tRun+.15-fl2),ca)}}   // 병살 실패: 1루로 던지지만 타자가 먼저 닿는다
    if(plan.dp&&plan.dir&&!forced)plan.dir.code=code.join('-');throwTo=null}
  else if(type==='E'){const L=Math.hypot(cp[0],cp[1])||1,rp=fieldClamp(cp[0]+cp[0]/L*7,cp[1]+cp[1]/L*7);   // 실책: 공이 글러브 밑으로 빠져 뒤로 7m 굴러감, 잡은 선수가 쫓아감, 1루는 베이스 커버만
    throws.push({from:cp,to:rp,s:tCatch,e:tCatch+.9,roll:1});step={to:rp,t0:tCatch+.15,t1:tCatch+1.3};throwTo=null;
    if(catcher!=='1B')moves['1B']={to:[B1[0]-.6,B1[1]-.4],t0:0,t1:.7};else moves.P={to:[B1[0]-.3,B1[1]-.8],t0:.1,t1:tCatch+.45}}
  else if(type==='FO'&&[4,-1].includes(plan.d[2])&&g.bases[2]){leadT=thr(cp,BASES[4],tCatch+.7,armV,.75)}   // 희생플라이 태그업: 외야수 홈 송구
  else if(throwTo){const hb=type==='2B'?[4,-1].includes(plan.d[0])&&g.bases[0]:type==='1B'&&[4,-1].includes(plan.d[1])&&g.bases[1],
      tb=type==='1B'&&!hb&&[3,-1].includes(plan.d[0])&&g.bases[0];   // 홈 승부 우선, 아니면 1루 주자 3루 승부
    if(tb&&catcher!=='3B')moves['3B']={to:[BASES[3][0]+.6,BASES[3][1]-.4],t0:.2,t1:Math.max(.8,tCatch)};   // 3루 승부: 3루수가 베이스 커버
    if(hb||tb)leadT=thr(cp,BASES[hb?4:3],tCatch+(type==='2B'?1.1:.5),armV,.75);else thr(cp,throwTo,tCatch+transfer,armV);
    if(['1B','2B','3B'].includes(type)){const cov=cp[0]<0?'2B':'SS';moves[cov]={to:[B2[0]+(cov==='SS'?-.7:.7),B2[1]-.4],t0:.2,t1:Math.max(.8,tCatch)}}}
  for(const k of ['1B','2B','SS','3B']){if(k===catcher||moves[k])continue;const [fx,fz]=FPOS[k];moves[k]={to:[fx+(cp[0]-fx)*.12,fz+(cp[1]-fz)*.12],t0:0,t1:.6}}
  const lastE=throws.length?throws[throws.length-1].e:step?step.t1:tCatch+tThrow;
  // 아웃이 되는 순간: 뜬공은 잡을 때, 땅볼은 1루(병살은 마지막 송구, 포스 아웃만이면 그 루)에 공이 닿을 때
  const fc=type==='GO'&&leadT!=null&&!plan.dp,fly=['FO','LO','PO'].includes(type);
  const outT=fly?tCatch:type==='GO'&&!PL.infHit&&lead!=null?(fc?leadT:lastE):null,batOut=fly||(outT!=null&&!fc);
  const empty=!g.bases.some(x=>x);   // 주자가 없으면 타자가 1루에 닿을 때까지 기다리지 않는다
  const dur=Math.min(type!=='GO'&&leadT!=null?leadT+1:5,Math.max(lastE+.9,outT!=null&&empty?0:Math.min(tRun,3.4)+.5,1.6));
  const fp=F[catcher];
  const pos={1:'1루',2:'2루',3:'3루'};
  info=`비거리 ${dist}m · 타구속도 ${o.ev}km/h · 발사각 ${o.la}°`;
  text={FO:`${FNAME[catcher]} ${fp.nm} 포구! 뜬공 아웃`,LO:`${FNAME[catcher]} ${fp.nm} 직선타 처리`,PO:`${FNAME[catcher]} ${fp.nm} 내야 뜬공 처리`,GO:`${FNAME[catcher]} ${fp.nm} 땅볼 처리 → 1루 아웃`,E:`${FNAME[catcher]} ${fp.nm} 포구 실책! 공이 뒤로 빠졌다, 타자 출루`,HR:`담장을 넘어갑니다! ${FNAME[catcher]} ${fp.nm}${jo(fp.nm,'이','가')} 바라만 봅니다`,'1B':`${FNAME[catcher]} 앞 안타`,'2B':`${COURSE[courseOf(o.spray)].nm} 2루타!`,'3B':`${COURSE[courseOf(o.spray)].nm} 3루타!`}[type]||'';
  if(PL.infHit)text=`${FNAME[catcher]} ${fp.nm}의 송구보다 빨랐다! 내야 안타`;
  if(['1B','2B','FO'].includes(type)&&leadT!=null){const oi=plan.d.findIndex((x,i)=>x===-1&&g.bases[i]),hm=!(type==='1B'&&!([4,-1].includes(plan.d[1])&&g.bases[1]))?'홈':'3루';   // 송구·주루 경주 결과
    text+=oi>=0?` — ${hm} 송구, 태그 아웃!`:` — ${type==='FO'?'태그업, ':''}${hm} 승부… 세이프!`}
  if(type==='GO'&&!PL.infHit){if(plan.dp)text=`${FNAME[catcher]} ${fp.nm} 땅볼 → ${plan.dir?plan.dir.code+' ':''}병살!`;else if(fc)text=`${FNAME[catcher]} ${fp.nm} 땅볼 → ${['','','2루','3루','홈'][lead]} 포스 아웃`;else if(step)text=`${FNAME[catcher]} ${fp.nm} 땅볼 → 직접 베이스 터치, 아웃`;else if(moves.P)text=`${FNAME[catcher]} ${fp.nm} 땅볼 → 투수 1루 커버, 아웃`}
  // 호수비: 뜬공·직선타를 8m+ 달려가 잡거나(필요 속도 8.5m/s 이상), 강한 땅볼(175km/h+)을 아웃으로 → NICE PLAY + 슬로
  let nice=false;{const c=pts[Math.min(catchI,pts.length-1)],[fx,fz]=FPOS[catcher]||[0,0],run=Math.hypot(c[0]-fx,c[2]-fz),arr=Math.max(.35,catchI/60);
    if(fly)nice=(run>=8&&run/arr>=8.5)||(type==='LO'&&o.ev>=155&&IFK.includes(catcher));
    else if(type==='GO'&&!PL.infHit&&outT!=null)nice=o.ev>=175}
  // 세이프: 내야 안타(타자 1루), 병살 실패(타자 1루), 2루·1루 주자가 안타 때 홈까지(슬라이딩)
  let safeT=null;const slides=[];
  if(PL.infHit)safeT=tRun;
  else if(fc&&g.outs<2&&!plan.dp)safeT=tRun;
  if(['1B','2B'].includes(type))g.bases.forEach((x,i)=>{if(!x||plan.d[i]!==4||i>1||(type==='1B'&&i<1))return;const q=G.P[x.id];if(!q)return;const ta=.15+(4-(i+1))*27.43/(6+A(q,'spd')*.12);slides.push(i);safeT=Math.max(safeT??0,ta)});
  const slow=nice?[Math.max(0,tCatch-.3),tCatch+.25,.35]:null;   // [시작, 끝, 속도] 게임 시간 기준
  let dur2=Math.max(dur,safeT!=null?Math.min(5.5,safeT+.9):0);if(slow)dur2+=(slow[1]-slow[0])*(1/slow[2]-1);
  PL.fv={outT,batOut,fc,leadT,step,spdR,deep:dist>=70,plan,bs0:g.bases.map(x=>x&&x.id),t0,pts,ballEnd,catcher,catchI,throwTo,runB,tRun,dur:dur2,text,info,shown:false,F,type,tThrow,transfer,moves,throws,nice,slow,safeT,slides,fair:Math.abs(o.spray)>=35&&Math.abs(o.spray)<=45&&type!=='HR'&&!fly};
  PL.sub=info;
}
// 필드 화면의 게임 시간(초): 호수비 슬로 구간 [a,b]는 s배 속도
function fvE(v,now){const r=(now-v.t0)/1000;if(!v.slow)return r;const [a,b,s]=v.slow,L=(b-a)/s;return r<=a?r:r<=a+L?a+(r-a)*s:b+(r-a-L)}
function drawFieldView(now){
  const v=PL.fv,e=fvE(v,now);pg.drawImage(fieldBg(),0,0);
  // 수비수
  const T=TEAMS[PL.g.t[PL.ft??1-PL.g.half]];
  for(const k of['LF','CF','RF','SS','2B','3B','1B','P','C']){
    let [x,z]=FPOS[k];const p=v.F[k];
    if(k===v.catcher){const tgt=v.pts[Math.min(v.catchI,v.pts.length-1)],tz=v.type==='HR'?Math.min(Math.hypot(tgt[0],tgt[2]),v.pts[v.catchI]?110:110):0;
      const [gx,gz]=fieldClamp(tgt[0],tgt[2]);
      const arrive=Math.max(.35,v.catchI/60+(v.type==='1B'||v.type==='2B'||v.type==='3B'?.35:0)),k2=Math.min(1,e/arrive);x=x+(gx-x)*k2;z=z+(gz-z)*k2;
      if(v.step&&e>v.step.t0){const f=Math.min(1,(e-v.step.t0)/Math.max(.1,v.step.t1-v.step.t0));x+=(v.step.to[0]-x)*f;z+=(v.step.to[1]-z)*f}}
    let mv=false;if(k!==v.catcher&&v.moves&&v.moves[k]){const m=v.moves[k],f=Math.max(0,Math.min(1,(e-m.t0)/Math.max(.1,m.t1-m.t0)));x+=(m.to[0]-x)*f;z+=(m.to[1]-z)*f;mv=f>0&&f<1}
    const [sx,sy]=fm(x,z),run=(k===v.catcher&&e<v.catchI/60)||mv?Math.round(Math.sin(now/70+k.length)):0;
    pg.globalAlpha=.3;fr(sx-4,sy,8,2,'#000');pg.globalAlpha=1;pg.drawImage(avC(p),Math.round(sx-6),Math.round(sy-14+run),12,14);
  }
  // 루상 주자: 뜬공·직선타는 귀루(3루 주자는 포구 후 태그업), 땅볼·안타는 진루 계획대로 달린다
  {const fly=['FO','LO','PO'].includes(v.type),tC=v.catchI/60,path=(s0,dist)=>{let sg=s0;while(dist>27.43&&sg<4){dist-=27.43;sg++}if(sg>=4)return BASES[4];const A0=BASES[sg],B0=BASES[sg+1],f=Math.min(1,dist/27.43);return [A0[0]+(B0[0]-A0[0])*f,A0[1]+(B0[1]-A0[1])*f]};
   v.bs0.forEach((id,i)=>{if(!id)return;const r=G.P[id],s0=i+1,dst=v.plan.d[i],sp=6+A(r,'spd')*.12;let dist=0,alpha=1;
    if(fly){if((dst===4||dst===-1)&&s0===3){dist=e<tC?0:Math.min(27.43,(e-tC-.15)*sp);if(dst===-1){const tO=(v.leadT??tC+.3)+.1;if(e>tO)alpha=Math.max(0,1-(e-tO)*2)}}else{const lead=Math.min(v.deep&&v.type==='FO'?11:4,e*sp*.6),l0=Math.min(v.deep&&v.type==='FO'?11:4,tC*sp*.6);dist=e<tC?lead:Math.max(0,l0-(e-tC)*sp)}}
    else if(dst===-1){dist=Math.min((['1B','2B'].includes(v.type)?(v.type==='1B'&&s0===1?3:4)-s0:1)*27.43,Math.max(0,e-.15)*sp);   // 안타 때 홈·3루 승부에서 잡힌 주자는 그 루까지 달림
     const tO=(v.leadT??tC+.3)+.1;if(e>tO)alpha=Math.max(0,1-(e-tO)*2)}
    else{const tgt=((dst||s0)-s0)*27.43;dist=Math.min(tgt,Math.max(0,e-.15)*sp)}
    dist=Math.max(0,dist);const [x0,z0]=path(s0,dist),[sx,sy]=fm(x0,z0),mv=dist>0&&dist<((dst>0?dst:s0+1)-s0)*27.43-.1;
    if(alpha<=0)return;
    const tg=((dst>0?dst:s0+1)-s0)*27.43;
    if(v.slides&&v.slides.includes(i)&&dist>tg-3.2){   // 홈 슬라이딩: 발부터 눕고 흙먼지
      const k=Math.min(1,(dist-(tg-3.2))/3.2);pg.save();pg.translate(Math.round(sx),Math.round(sy-3));pg.rotate(-1.25*k);pg.drawImage(avC(r),-6,-11,12,14);pg.restore();
      if(dist>=tg-1.2){const tA=.15+tg/sp,de=e-tA;if(de<.7){pg.globalAlpha=Math.max(0,.75-de);for(let d=0;d<7;d++){const ang=d*.9,rr=2+de*14+(d%3);fr(Math.round(sx+Math.cos(ang)*rr*1.3),Math.round(sy-1-Math.abs(Math.sin(ang))*rr*.6),2,2,d%2?'#c8a070':'#a57c4f')}pg.globalAlpha=1}}
      return}
    pg.globalAlpha=alpha;pg.drawImage(avC(r),Math.round(sx-6),Math.round(sy-14+(mv?Math.round(Math.sin(now/60+i)):0)),12,14);pg.globalAlpha=1})}
  // 타자 주자
  {const flyO=['FO','LO','PO'].includes(v.type),goO=v.type==='GO'&&!PL.infHit,maxB=flyO?1.15:v.runB;
   const tr=Math.min(maxB,e/Math.max(.3,v.tRun)*v.runB);let seg=Math.floor(tr),f=tr-seg;if(seg>=4){seg=3;f=1}
   const a=BASES[seg],b=BASES[seg+1],rx=a[0]+(b[0]-a[0])*f,rz=a[1]+(b[1]-a[1])*f;const [rsx,rsy]=fm(rx,rz);
   const endT=v.batOut?v.outT:v.tRun;let al=1;if(v.batOut&&e>endT+.15)al=Math.max(0,1-(e-endT-.15)*2.2);   // 아웃이면 그 순간 타자가 사라진다
   const moving=tr<maxB;if(al>0){pg.globalAlpha=al;pg.drawImage(avC(PL.b),Math.round(rsx-6),Math.round(rsy-14+(moving?Math.round(Math.sin(now/60)):0)),12,14);pg.globalAlpha=1}}
  // 공
  let bx,by,bh;
  const i=Math.floor(e*60);
  if(i<=v.ballEnd){const q=v.pts[Math.min(i,v.pts.length-1)];bx=q[0];bh=q[1];by=q[2]}
  else{const q=v.pts[v.ballEnd];bx=q[0];by=q[2];bh=0;
    if(v.throws&&v.throws.length){let seg=null;for(const t of v.throws){if(e>=t.s)seg=t}
      if(seg){const tt=Math.max(0,Math.min(1,(e-seg.s)/Math.max(.15,seg.e-seg.s)));bx=seg.from[0]+(seg.to[0]-seg.from[0])*tt;by=seg.from[1]+(seg.to[1]-seg.from[1])*tt;bh=seg.roll?(tt<1?0:.8):tt<1?Math.sin(tt*Math.PI)*2:.8}else bh=1.2}
    else if(v.throwTo){const tt=Math.max(0,Math.min(1,(e-v.ballEnd/60-v.transfer)/Math.max(.2,v.tThrow-v.transfer)));bx=bx+(v.throwTo[0]-bx)*tt;by=by+(v.throwTo[1]-by)*tt;bh=Math.sin(tt*Math.PI)*2}
    else if(v.type!=='HR'&&v.catcher){const [cx,cz]=[v.pts[v.catchI][0],v.pts[v.catchI][2]];bx=cx;by=cz;bh=1.2}}
  const [gx,gy]=fm(bx,by);pg.globalAlpha=.4;fr(gx-1,gy,3,1,'#000');pg.globalAlpha=1;
  const yy=gy-bh*FK*.9;if(yy>-4)disc(gx,yy,1+Math.min(2,bh*.04),'#fff');
  if(v.fair&&!v.fairShown&&v.pts[Math.min(i,v.pts.length-1)][1]<=.2&&i>10){v.fairShown=true;PL.banner={k:'fair',t:pNow()};paintPlay()}
  if(!v.shown&&e>=Math.min(v.catchI/60+.05,v.dur-.8)){v.shown=true;if(!v.outShown&&!v.safeShown)PL.msg='';PL.sub=v.text+'\n'+v.info;paintPlay()}
  if(v.nice&&!v.niceShown&&e>=v.catchI/60){v.niceShown=true;PL.banner={k:'nice',t:pNow()};sfx.cheer();paintPlay()}
  if(v.safeT!=null&&!v.safeShown&&e>=v.safeT){v.safeShown=true;PL.msg='SAFE';PL.col=C_SAFE;sfx.tick();paintPlay()}
  if(v.outT!=null&&!v.outShown&&e>=v.outT){v.outShown=true;PL.msg=v.plan&&v.plan.dp?'병살!':v.fc?'FORCE OUT':{FO:'FLY OUT',LO:'LINE OUT',PO:'POP OUT',GO:'GROUND OUT'}[v.type];PL.col=C_OUT;sfx.mitt();paintPlay()}
  // 공 궤적 선
  pg.globalAlpha=.55;pg.fillStyle='#c58cff';for(let j=0;j<Math.min(i,v.ballEnd);j+=2){const q=v.pts[j],[tx,ty]=fm(q[0],q[2]);pg.fillRect(Math.round(tx),Math.round(ty-q[1]*FK*.9),1,1)}pg.globalAlpha=1;
  // 공 쫓는 수비수 이름
  {const k=v.catcher,p=v.F[k];if(p){let [x,z]=FPOS[k];const tgt=v.pts[Math.min(v.catchI,v.pts.length-1)],[gx2,gz2]=fieldClamp(tgt[0],tgt[2]),arr=Math.max(.35,v.catchI/60),k2=Math.min(1,e/arr);x+=(gx2-x)*k2;z+=(gz2-z)*k2;const [sx,sy]=fm(x,z);
    const fn=document.getElementById('pfn');if(fn){if(fn.textContent!==p.nm)fn.textContent=p.nm;fn.style.left=(sx/PW*100)+'%';fn.style.top=((sy+2)/PH*100)+'%';fn.style.display='block'}}}
}

// ================= 투구 카메라 (투수 뒤에서 홈 쪽을 봄) =================
const QF=1845,QCZ=22.5,QCY=1.6,QHZ=83,QS=QF/QCZ;
const qprj=(X,Y,Z)=>{const d=Math.max(1.5,QCZ-Z),s=QF/d;return [PCX-X*s,QHZ+(QCY-Y)*s,s]};
const qzx=X=>PCX-X*QS,qzy=Y=>QHZ+(QCY-Y)*QS;
const scrToMB=(x,y)=>[-(x-PCX)/QS,QCY-(y-QHZ)/QS];
const QZL=qzx(ZXm),QZR=qzx(-ZXm),QZT=qzy(ZTOP),QZB=qzy(ZBOT);
let QBG=null;
function pitchBg(){
  if(QBG)return QBG;const c=canv(PW,PH),x=c.getContext('2d'),img=x.createImageData(PW,PH),d=img.data;
  const crowd=[[232,93,117],[242,193,78],[111,179,224],[233,235,245],[155,127,212],[63,191,107]];
  for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){let col;
    if(py<18){col=[14+py,14+py,40+py]}
    else if(py<132){const row=Math.floor((py-18)/5),u=Math.floor((px+row*3)/3);col=row%2?[46,42,96]:[38,34,80];
      if((py-18)%5<3&&(u*7+row*11)%5<3)col=crowd[(u*3+row)%crowd.length];if((py-18)%23>20)col=[26,23,58]}
    else if(py<136)col=[242,193,78];
    else if(py<154){col=[22,64,44];if(((px/22|0)+(py>144?1:0))%2&&py>139&&py<151)col=[30,82,58]}
    else{const dd=QF*QCY/Math.max(1,py+.5-QHZ),Z=QCZ-dd,X=-(px+.5-PCX)/(QF/dd),r=Math.hypot(X,Z);
      col=(Math.floor(Z/3.2)%2)?[43,114,56]:[49,124,62];
      if(r<4.3)col=[168,112,63];
      if(Math.abs(Math.abs(X)-Z)<.06*dd/10&&Z>0)col=[236,236,228];
      if(Math.abs(Z)<1.3){const ax=Math.abs(X);if(Math.abs(ax-.33)<.03*dd/10||Math.abs(ax-1.55)<.03*dd/10||(Math.abs(Math.abs(Z)-1.2)<.04&&ax>.33&&ax<1.55))col=[230,226,214]}
      const pz=-Z;if(pz>=0&&pz<=.43&&Math.abs(X)<=(pz<.215?.215:.215-(pz-.215)))col=[250,250,250];
      const dm=Math.hypot(X,Z-18.4);if(dm<2.75)col=[190,134,80];
    }
    const k=(py*PW+px)*4;d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=255}
  x.putImageData(img,0,0);return QBG=c;
}
const QPSC=3.2,QPL=-34,QPB=336,QBS=3.6,QCX=QPL+20*QPSC+8;   // 뒷모습 투수: 배율 QBS, 몸 가운데(x=32)를 QCX에(팔로스루에서 화면 밖으로 덜 나가게 8px 안쪽)
function qHand(p){const pRight=PL&&PL.b&&PL.b.bats==='L',flip=p.thr!=='L',B=pRelPx(p);let sx=QCX+(B[0]-32)*QBS;if(flip!==pRight)sx=QCX-(B[0]-32)*QBS;if(pRight)sx=PW-sx;const sy=QPB+(B[1]-PFOOT)*QBS;return [sx,sy]}
function drawPitchCam(now){
  pg.drawImage(pitchBg(),0,0);
  const g=PL.g,b=PL.b,p=PL.p,st=PL.st;
  // 포수
  const ft=PL.ft??1-g.half,cat=fielders(g,ft).C;
  const cs=catcherSprite(cat);pg.drawImage(cs,PCX-38,qzy(0)-62,77,64);
  // 타자 (우타=화면 오른쪽)
  const swing=PL.sw&&now-PL.sw.t<400,bs=batterFront(b,swing),bw=34*2.8,bh=26*2.8,right=b.bats!=='L';
  const bx=right?PCX+44:PCX-44,by=qzy(0)+2;
  pg.globalAlpha=.3;fr(bx-18,by-2,36,3,'#000');pg.globalAlpha=1;
  if(right){pg.save();pg.translate(bx*2,0);pg.scale(-1,1);pg.drawImage(bs,bx-bw/2,by-bh,bw,bh);pg.restore()}else pg.drawImage(bs,bx-bw/2,by-bh,bw,bh);
  // 존 (스카우팅된 만큼 핫/콜드)
  const showZ=!!b.z;const cw=(QZR-QZL)/3,ch=(QZB-QZT)/3;
  for(let i=0;i<9;i++){const zx0=QZL+(i%3)*cw,zy0=QZT+(i/3|0)*ch;const v=showZ?b.z[2-(i%3)+(i/3|0)*3]:0;const col=['#2f6bff','#7fb0ff',null,'#ff9a7a','#ff3b2f'][v+2];
    if(col){pg.globalAlpha=.3;fr(zx0,zy0,Math.round(cw),Math.round(ch),col);pg.globalAlpha=1}}
  pg.globalAlpha=.4;for(let k=1;k<3;k++){fr(QZL+k*cw,QZT,1,QZB-QZT,'#fff');fr(QZL,QZT+k*ch,QZR-QZL,1,'#fff')}
  pg.globalAlpha=.9;fr(QZL,QZT,QZR-QZL,1,'#fff');fr(QZL,QZB,QZR-QZL+1,1,'#fff');fr(QZL,QZT,1,QZB-QZT,'#fff');fr(QZR,QZT,1,QZB-QZT,'#fff');pg.globalAlpha=1;
  // 공
  if(PL.pt&&(st==='flight'||(st==='contact'&&now<PL.hit.start))){
    let t=(now-PL.t0)/1000*SLOW;if(st==='contact')t=PL.pt.T;
    const [X,Y,Z]=pAt(PL.pt,t);if(Z>-1){const [sx,sy,s]=qprj(X,Y,Z),h=qHand(p),w=Math.min(1,Math.pow(t/PL.pt.T,.6)),r=cl(.037*s,1.5,7);ballD(h[0]+(sx-h[0])*w,h[1]+(sy-h[1])*w,r)}}
  if(PL.pb&&st==='res'&&PL.pt&&!PL.hit){const e=Math.min(1,(now-PL.pb.t)/1000),d=PL.b.bats!=='L'?-1:1,x0=qzx(PL.pt.X),y0=qzy(PL.pt.Y),gy=qzy(0)-4;let x,y,r;   // 패스트볼(내가 투수): 미트를 맞고 옆 땅으로 튄 뒤 포수 뒤로 굴러감
    const yb=Math.min(gy,y0+14);if(e<.25){const f=e/.25;x=x0+d*f*22;y=y0+(yb-y0)*f-Math.sin(f*Math.PI)*10;r=3}else{const f=(e-.25)/.75;x=x0+d*(22+f*30);y=yb-f*30-Math.abs(Math.sin(f*Math.PI*2))*5*(1-f);r=3-f*.8}   // 투수 등에 가리지 않게 포수 옆·뒤쪽(화면 위)으로
    pg.globalAlpha=.35;fr(x-2,(e<.25?yb:y)+2,5,2,'#000');pg.globalAlpha=1;ballD(x,y,r)}
  else if((st==='res'||st==='paend')&&PL.pt&&!PL.hit){const mx=qzx(PL.pt.X),my=qzy(PL.pt.Y);disc(mx,my,3,'#ffd23f');ballD(mx,my,2)}
  // 목표 커서 + 게이지
  if(st==='select'||st==='gauge'){const x=PL.tgt.x,y=PL.tgt.y;ring(x,y,5,'#fff',1);fr(x-8,y,4,1,'#fff');fr(x+5,y,4,1,'#fff');fr(x,y-8,1,4,'#fff');fr(x,y+5,1,4,'#fff');
    if(st==='gauge'){const ok=Math.abs(PL.gr-5)<PTG.ok;ring(x,y,Math.max(1,PL.gr),ok?'#4ade80':'#ff5a4f',2)}}
  // 투수(뒷모습, 크게)
  const ms=st==='wind'?now-PL.tw:(st==='flight'||st==='contact'||st==='res'||st==='paend')&&PL.t0?REL_MS+(now-PL.t0):0;
  const img=pitcherAnim(p,ms,true);
  // 투수는 타자 반대쪽에 서서 타자를 가리지 않게 (좌타자=화면 왼쪽 → 투수는 오른쪽)
  const pRight=!right,flip=p.thr!=='L';   // 뒷모습 원본은 왼팔 투구 → 우투수는 좌우 반전
  pg.save();
  if(pRight){pg.translate(PW,0);pg.scale(-1,1)}
  if(flip!==pRight){pg.translate(QCX*2,0);pg.scale(-1,1)}
  pg.drawImage(img,QCX-32*QBS,QPB-PFOOT*QBS,PSW*QBS,PSH*QBS);if(pTired())sweat(QCX,QPB-PFOOT*QBS+5*QBS,QBS,now);pg.restore();
}

// ================= 컴프야식 연출 오버레이 =================
function abbr(nm){return {너클볼:'KN',포심:'4FB',슬라이더:'SL',커브:'CB',체인지업:'CH',포크:'FRK',싱커:'SNK',커터:'CUT'}[nm]||nm}
let ovKey='';
// NICE PLAY·FAIR 배너는 결과 글자(아웃·세이프)를 아래에 같이 보여 줌(.pmsg는 배너가 뜨면 숨겨지므로)
function paintOverlays(force){
  if(!PL)return;const now=pNow(),g=PL.g;
  const banOn=PL.banner&&now-PL.banner.t<(PL.banner.k==='hr'?2600:PL.banner.k==='nice'?1500:1300);
  const ban2On=PL.banner2&&now>=PL.banner2.t&&now-PL.banner2.t<1500;
  const cutOn=PL.cut&&now-PL.cut.t<2500;
  const statOn=PL.stat&&now>=PL.stat.t&&now-PL.stat.t<2000&&['gap','await','select'].includes(PL.st);
  const fbOn=!statOn&&PL.fb&&now-PL.fb.t<2600&&!['wind','flight'].includes(PL.st);
  const outOn=!banOn&&!ban2On&&PL.outB&&now>=PL.outB.t&&now-PL.outB.t<1300;
  const key=[outOn,fbOn,banOn,banOn?PL.msg:'',ban2On,cutOn,statOn,g.bases.map(Boolean).join(),PL.st==='over',!!PL.fv].join('|');
  {const bar=document.getElementById('pbar'),ctl=document.getElementById('pctl');if(bar)bar.style.visibility=PL.fv||PL.st==='contact'||cutOn?'hidden':'';if(ctl)ctl.style.visibility=cutOn?'hidden':''}   // 투수 교체 연출 중엔 투구 버튼·구종 줄 숨김
  if(!force&&key===ovKey)return;ovKey=key;
  const $$=id=>document.getElementById(id);if(!$$('pfb'))return;
  $$('pfb').parentNode.classList.toggle('fvon',!!PL.fv);   // 필드 화면: 결과 글자·배너를 위 정보판 아래로 내림(겹침 방지)
  // 주자 미니맵
  const b3=g.bases;$$('pmini').innerHTML=PL.st==='over'?'':`<svg viewBox="0 0 40 40" width="46" height="46"><path d="M20 4l16 16-16 16L4 20z" fill="#0b082099" stroke="#fff8" stroke-width="1"/>${[[36,20,0],[20,4,1],[4,20,2]].map(([x,y,i])=>`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" transform="rotate(45 ${x} ${y})" fill="${b3[i]?'#ff4d4d':'#fff'}"/>`).join('')}<rect x="17" y="33" width="6" height="5" fill="#fff"/></svg>`;
  // 스윙 피드백 판
  const fb=PL.fb;
  if(fbOn){const k=fb.dt==null?null:cl(fb.dt/fb.win,-1,1),lab=k==null?'':Math.abs(k)<.18?'좋음':k<-.55?'빠름':k<0?'조금 빠름':k>.55?'늦음':'조금 늦음';
    const ang=k==null?0:k*70,mx=cl(20+(fb.X/.4)*16,4,36),my=cl(22-((fb.Y-ZMID)/ZK/.45)*16,4,40);
    $$('pfb').innerHTML=`<div class="g"${PL.bat?'':' style="display:none"'}>${k==null?'<div class="na">스윙 없음</div>':`<svg viewBox="0 0 60 36" width="66" height="40"><defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#ff5a4f"/><stop offset=".3" stop-color="#ffd23f"/><stop offset=".5" stop-color="#4ade80"/><stop offset=".7" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff5a4f"/></linearGradient></defs><path d="M6 32 A24 24 0 0 1 54 32" fill="none" stroke="url(#rb)" stroke-width="7"/><line x1="30" y1="32" x2="30" y2="8" stroke="#fff" stroke-width="2" transform="rotate(${ang} 30 32)"/></svg><div class="lb">${lab}</div>`}</div>
      <div class="z"><svg viewBox="0 0 40 44" width="40" height="44"><rect x="8" y="6" width="24" height="32" fill="none" stroke="#fff" stroke-width="1"/><path d="M16 6v32M24 6v32M8 16.7h24M8 27.3h24" stroke="#fff6" stroke-width=".7"/><circle cx="${mx}" cy="${my}" r="3" fill="${fb.inZ?'#ffd23f':'#7fb0ff'}" stroke="#000" stroke-width=".6"/></svg><small>${abbr(fb.nm)} ${fb.kmh}km/h</small></div>
      ${fb.bb?`<div class="s"><span>타구 속도</span><b>${fb.bb.ev}<i>km/h</i></b><span>타구 각도</span><b>${fb.bb.la}<i>°</i></b><span>타구 거리</span><b>${fb.bb.d}<i>m</i></b></div>`:''}`;
    $$('pfb').classList.toggle('top',!!PL.fv);$$('pfb').style.display='flex'}else $$('pfb').style.display='none';
  // 배너: HOMERUN / FAIR
  if(banOn){const B=PL.banner;$$('pban').innerHTML=B.k==='hr'?`${B.mine?fireworks(9)+confetti(60):''}<div class="hr${B.mine?' mine':''}"><b class="px">HOMERUN</b><div class="who">${esc(B.nm||'')} · 시즌 ${B.n}호</div>${B.ev?`<div class="hs"><span>${B.ev}<i>km/h</i></span><span>${B.la}<i>°</i></span><span>${B.d}<i>m</i></span></div>`:''}</div>`:`<div class="bwrap">${B.k==='nice'?`<div class="nice px">NICE PLAY!</div>`:`<div class="fair px">FAIR</div>`}${PL.msg?`<div class="bmsg px" style="color:${PL.col||'#fff'}">${esc(PL.msg)}</div>`:''}</div>`;$$('pban').style.display='flex'}
  else if(ban2On){const a=g.t[0],h=g.t[1];$$('pban').innerHTML=`<div class="scg"><div style="background:${TEAMS[a].c1}">${badge(a)}<span>${TEAMS[a].ab}</span></div><b class="px">${g.sc[0]} - ${g.sc[1]}</b><div style="background:${TEAMS[h].c1}"><span>${TEAMS[h].ab}</span>${badge(h)}</div><small>AWAY</small><small></small><small>HOME</small></div>`;$$('pban').style.display='flex'}
  else if(outOn){$$('pban').innerHTML=`<div class="outb px">${PL.outB.n} OUT</div>`;$$('pban').style.display='flex'}
  else $$('pban').style.display='none';
  {const m=document.querySelector('.pmsg');if(m)m.style.visibility=$$('pban').style.display==='flex'?'hidden':''}   // 배너가 뜨면 큰 글자는 숨김(겹침 방지)
  // 투수 교체 컷신
  if(cutOn){const np=G.P[PL.cut.pid],ours=PL.cut.team===0,mgr=ours?avatarCanvas(mgrFace(G.mgr),'#2b1d12','#ffd23f',false).toDataURL():avatarCanvas({sk:1,hc:5,hs:0,ey:2,mo:2,bd:1,gl:false},TEAMS[PL.cut.team].c1,TEAMS[PL.cut.team].c2,false).toDataURL();
    const op=G.P[PL.cut.op],ob=op&&g.bx[op.id];
    $$('pcut').innerHTML=`<div class="t">투수 교체</div>${ob?`<div class="out">${esc(op.nm)} 강판 · ${ip(ob.outs)}이닝 ${ob.ha}피안타 ${ob.er}자책 ${ob.kp}삼진 · ${ob.pc}구</div>`:''}<div class="row"><img class="av mg" src="${mgr}" alt=""><span class="ar">➜</span><img class="av${tierC(np)}" src="${av(np)}" alt=""></div><div class="card"><b>${np.num} ${esc(np.nm)}</b><span class="ps">${PSHORT[np.pos]}</span><div>ERA ${era(np.s)} · ${np.s.w||0}승 ${np.s.l||0}패 ${np.s.sv||0}세 · 탈삼진 ${np.s.kp||0}</div></div><small>${ours?'감독이 마운드에 올라 공을 건넵니다':TEAMS[PL.cut.team].ab+' 벤치가 움직입니다'} · 탭하면 넘기기</small>`;$$('pcut').style.display='flex'}
  else $$('pcut').style.display='none';
  // 오늘의 타자 (타자 소개 하단 자막) + 오늘 이 투수 상대 전적
  if(statOn){const b=PL.b,td=g.bx[b.id]||{ab:0,h:0},t=TEAMS[b.t];
    $$('pstat').innerHTML=`<div class="tag">오늘의 타자</div><div class="ln" style="border-color:${t.c1}"><b>${g.lu[g.half].indexOf(b.id)+1}번 ${esc(b.nm)}</b><span>오늘 ${td.ab}타수 ${td.h}안타</span><span>시즌 ${avg(b.s)} · ${b.s.hr||0}홈런 · ${b.s.rbi||0}타점</span>${(()=>{const v=g.vs&&g.vs[b.id+':'+PL.p.id];return v&&v.pa?`<span class="vsp">vs ${esc(PL.p.nm)} 오늘 ${v.ab}타수 ${v.h}안타${v.w?` · ${v.w}볼넷·사구`:''}</span>`:''})()}${b.tr.slice(0,2).map(x=>`<em>${x}</em>`).join('')}</div>`;$$('pstat').style.display='block'}
  else $$('pstat').style.display='none';
}
