// ================= 치비 도트 스프라이트 (타이틀 캐릭터와 같은 스타일) =================
const SPC={};
function canv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tcol(p){const T=p.t>=0?TEAMS[p.t]:{c1:'#9a9aa8',c2:'#fff'};return T}
// 정면 아바타(20x24) 캔버스 캐시
function avC(p){const k='a'+p.id+':'+p.t;if(SPC[k])return SPC[k];const T=tcol(p);return SPC[k]=avatarCanvas(p.ap,T.c1,T.c2,isP(p),p.pos==='C')}

// ---- 투수: 투구폼 6종 관절 애니메이션 (디자인 캔버스와 같은 키프레임·보간)
// 64×50 캔버스, 우투 기준(던지는 팔 = 화면 왼쪽 = 3루 쪽), 발바닥 y≈47. 정면(타격 화면)과 뒷모습(투구 화면)을 같은 관절로 그린다
const PSW=64,PSH=50,PFOOT=47,PREL=930,PLOOP=2300;
// th=공 놓을 때 팔 각도(°), tl=그때 몸 기울기(+글러브 쪽), cr=무릎 굽힘, kick=다리 드는 높이
const FORMS={
  O1:{th:82,tl:22,cr:0,kick:11},
  O2:{th:60,tl:12,cr:1,kick:10},
  O3:{th:38,tl:4,cr:2,kick:9},
  O4:{th:64,tl:15,cr:1,kick:17,over:true},
  S:{th:4,tl:-38,cr:4,kick:11,ro820:.75,diag:true,
    ov:{2:{P:[34,33],tl:-20,fx:.08,kb:[27,40],fb:[23,46],kf:[42,40],ff:[46,47],hv:[-10,1],ev:[-5,1]},
        3:{P:[37,34],tl:-38,fx:.12,kb:[29,42],fb:[23,46],kf:[42,41],ff:[46,47],hv:[-11,-7],ev:[-6,-4]},
        4:{P:[37,33],tl:2,fx:.05,ro:-.85,kb:[35,41],fb:[33,44],kf:[41,41],ff:[46,47],h:[45,33],g:[40,30]},
        5:{ro:-.25}},
    add:[{t:990,P:[36,33],tl:-20,fx:.08,ro:-.45,kb:[31,42],fb:[26,45],kf:[41,41],ff:[46,47],h:[50,27],g:[41,29]}]},
  U:{th:-30,tl:-50,cr:12,kick:11,fx680:.2,diag:true,
    ov:{2:{P:[34,37],tl:-22,fx:.3,kb:[27,43],fb:[22,46],kf:[42,41],ff:[47,47],hv:[-4,11],ev:[-3,6]},
        3:{P:[36,41],tl:-50,fx:.35,ro:.35,kb:[29,45],fb:[23,46],kf:[42,42],ff:[48,47],hv:[-9,5],ev:[-5,2]},
        4:{P:[37,36],tl:0,fx:.3,kb:[32,43],fb:[28,43],kf:[42,41],ff:[47,47],h:[45,27],g:[41,31]}},
    add:[{t:990,P:[36,39],tl:-22,fx:.3,ro:.1,kb:[30,44],fb:[24,46],kf:[42,42],ff:[48,47],h:[46,42],g:[41,34]}]}
};
const RAD=Math.PI/180,pss=u=>u*u*(3-2*u),plerp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
// 키프레임(ms): 0 준비, 380 몸 닫기, 520 키킹, 650 밸런스, 730 내딛기 시작, 820 스트라이드, 930 릴리스, 1080 팔로스루, 1450 마무리, 2300 다시 준비
function pKeys(f){
  const th=f.th*RAD,cockY=-3-7*Math.sin(Math.max(th,-.6));
  const B=[
    {t:0,P:[32,29],tl:0,kb:[29,37],fb:[29,46],kf:[35,37],ff:[35,46],h:[31,22],g:[33,22]},
    {t:520,P:[31,28],tl:-3,kb:[29,37],fb:[29,46],kf:[41,33-f.kick*.45],ff:[38,43-f.kick*.55],h:f.over?[30,8]:[31,20],g:f.over?[33,8]:[33,20]},
    {t:820,P:[34,31+f.cr*.5],tl:f.tl*.3,kb:[27,39],fb:[24,46],kf:[41,39],ff:[44,47],h:'cock',cockY,g:'reach'},
    {t:PREL,P:[35,32+f.cr],tl:f.tl,kb:[28,40+f.cr*.2],fb:[24,46],kf:[41,40],ff:[44,47],h:'rel',g:'tuck'},
    {t:1080,P:[36,33+f.cr*.8],tl:f.tl*.6+8,kb:[31,40],fb:[27,42],kf:[40,40],ff:[44,47],h:f.th<20?[44,38]:[42,40],g:[40,27]},
    {t:1450,P:[35,30],tl:0,kb:[32,38],fb:[31,46],kf:[38,38],ff:[40,46],h:[34,26],g:[37,25]}
  ].map((K,i)=>f.ov&&f.ov[i]?Object.assign({},K,f.ov[i]):K);
  // 몸통 회전 ro: 1 = 3루 쪽을 보는 옆모습, 0 = 포수 정면. 키킹 무릎은 3루 쪽으로 들었다가 내려오며 포수 쪽으로 쓸려 나간다
  B[1]=Object.assign({},B[1],{P:[32,28],ro:1,kb:[31,37],fb:[31,46],kf:[23,31-f.kick*.5],ff:[26,40-f.kick*.45],h:f.over?[30,8]:[28,20],g:f.over?[32,8]:[29,20]});
  B[2]=Object.assign({},B[2],{ro:f.ro820??.45});
  if(f.add)f.add.forEach(k=>B.push(k));
  B.push({t:380,P:[32,29],tl:0,ro:1,kb:[30,37],fb:[30,46],kf:[33,37],ff:[33,46],h:[28,22],g:[29,22]});
  B.push(Object.assign({},B[1],{t:650}));
  B.push({t:730,P:[33,30+(f.fx680||0)*6],tl:-2,ro:.85,fx:f.fx680||0,kb:[30,38],fb:[29,46],kf:[36,35],ff:[39,43],h:[26,24],g:[35,23]});
  return B.sort((a,b)=>a.t-b.t).map(K=>pBody(K,f));
}
function pBody(K,f){
  const tl=K.tl*RAD,d=[Math.sin(tl),-Math.cos(tl)],pp=[-Math.cos(tl),-Math.sin(tl)];
  const fx=K.fx||0,tlen=9*(1-fx*.5),N=[K.P[0]+d[0]*tlen,K.P[1]+d[1]*tlen];   // 앞으로 숙이면 몸통이 짧아 보인다
  const ro=K.ro||0,sw=4*(1-Math.abs(ro)*.75);   // 옆으로 돌면 어깨 폭이 좁아 보인다
  const sb=[N[0]+pp[0]*sw,N[1]+pp[1]*sw],sf=[N[0]-pp[0]*sw,N[1]-pp[1]*sw];
  const hd=[N[0]+d[0]*7*(1-fx*.3),N[1]+d[1]*7*(1-fx*.3)];   // 머리 1.5배(PHEAD)라 목에서 7px
  let h=K.h,g=K.g;const th=f.th*RAD;
  if(K.hv)h=[sb[0]+K.hv[0],sb[1]+K.hv[1]];
  if(h==='rel')h=[sb[0]-Math.cos(th)*11,sb[1]-Math.sin(th)*11];
  if(h==='cock')h=[sb[0]-8,sb[1]+K.cockY];
  if(g==='reach')g=[sf[0]+7,sf[1]-1];
  if(g==='tuck')g=[sf[0]+1,sf[1]+5];
  const e=K.ev?[sb[0]+K.ev[0],sb[1]+K.ev[1]]:[(sb[0]+h[0])/2-1,(sb[1]+h[1])/2+1];
  return Object.assign({},K,{N,sb,sf,hd,h,g,e,hb:[K.P[0]-3*(1-Math.abs(ro)*.6),K.P[1]],hf:[K.P[0]+3*(1-Math.abs(ro)*.6),K.P[1]],ro});
}
const PKEYS={};const pKeysOf=fm=>PKEYS[fm]||(PKEYS[fm]=pKeys(FORMS[fm]));
const PPTS=['P','kb','fb','kf','ff','N','sb','sf','hd','h','g','hb','hf','e'];
function pPose(B,tt){
  const last=B[B.length-1];let A,C,u;
  if(tt>=last.t){A=last;C=B[0];u=pss(Math.min(1,(tt-last.t)/(PLOOP-last.t)))}
  else{let i=0;while(B[i+1].t<=tt)i++;A=B[i];C=B[i+1];u=(tt-A.t)/(C.t-A.t);if(A.t<820||A.t>=PREL+150)u=pss(u)}
  const o={};PPTS.forEach(k=>{o[k]=plerp(A[k],C[k],u)});o.tl=A.tl+(C.tl-A.tl)*u;o.ro=(A.ro||0)+((C.ro||0)-(A.ro||0))*u;return o;
}
// 고개: 250ms부터 3루 쪽으로 돌렸다가 오버는 스트라이드 직전(740~800ms)에 포수를 본다. 사이드·언더(diag)는 스트라이드(800~880ms)에 사선, 릴리스(930ms) 전에 정면
function pLook(tt,f){
  if(tt<250||tt>(f.diag?920:800))return 0;
  if(tt<380)return pss((tt-250)/130);
  if(!f.diag)return tt<740?1:1-pss((tt-740)/60);
  if(tt<770)return 1;
  if(tt<880)return Math.max(.5,1-pss((tt-770)/30));
  return .5*(1-pss((tt-880)/40));
}
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const PDIG={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,2,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]};
// back=true: 뒷모습(투구 화면). 관절은 같고 앞뒤 그리는 순서와 머리·등번호만 다르다(좌우 반전은 그리는 쪽에서)
function drawPitcherPose(x,p,P,look,back,armIn){   // armIn: 손이 몸 앞(포수 쪽)에 있는 구간 → 뒷모습에서는 몸에 가린다
  const T=tcol(p),C1=T.c1,O='#24170f',W='#f4f5fa',WS='#cfd2de',PN='#e9eaf2',PNS='#c4c6d3',SHC='#1b1b22',sk=SKIN[p.ap.sk],hr=HAIR[p.ap.hc];
  let HZ=null;   // 머리를 그릴 때만 머리 가운데 기준으로 PHEAD배 키운다
  const px=(a,y,w,h,col)=>{x.fillStyle=col;if(HZ){const k=HZ.k,X0=Math.round(HZ.x+(a-HZ.x)*k),Y0=Math.round(HZ.y+(y-HZ.y)*k),X1=Math.round(HZ.x+(a+w-HZ.x)*k),Y1=Math.round(HZ.y+(y+h-HZ.y)*k);x.fillRect(X0,Y0,X1-X0,Y1-Y0);return}x.fillRect(Math.round(a),Math.round(y),w,h)};
  const ln=(a,b,w,col)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);x.fillStyle=col;
    for(let i=0;i<=n;i++){const t=i/n;x.fillRect(Math.round(a[0]+(b[0]-a[0])*t-(w-1)/2),Math.round(a[1]+(b[1]-a[1])*t-(w-1)/2),w,w)}};
  const limb=(pts,w,col)=>{for(let i=0;i<pts.length-1;i++)ln(pts[i],pts[i+1],w+2,O);for(let i=0;i<pts.length-1;i++)ln(pts[i],pts[i+1],w,col)};
  const elbow=(s,h,out)=>{const m=plerp(s,h,.5);return [m[0]+out[0],m[1]+out[1]]};
  const foot=f=>{px(f[0]-3,f[1]-3,7,4,O);px(f[0]-2,f[1]-2,5,2,SHC);px(f[0]-1,f[1]-4,3,2,C1)};
  const legB=()=>{limb([P.hb,P.kb,P.fb],4,PNS);foot(P.fb)},legF=()=>{limb([P.hf,P.kf,P.ff],4,PN);foot(P.ff)};
  const glove=()=>{limb([P.sf,elbow(P.sf,P.g,[1,1]),P.g],3,W);px(P.g[0]-3,P.g[1]-3,6,6,O);px(P.g[0]-2,P.g[1]-2,4,4,'#9b6331');px(P.g[0]-2,P.g[1]-2,4,1,'#c48a4e')};
  // 다리: 정면에서 몸 앞(카메라 쪽)에 오는 다리는 뒷모습에서는 몸 뒤로 간다
  const fr=P.ro>.5,bk=P.ro<-.5;
  if(!back){if(P.ro>=-.5)legB();if(P.ro<=.5)legF()}else{if(!bk)legB();if(!fr)legF();if(fr)legF();if(bk)legB();glove()}
  const arm=()=>{limb([P.sb,P.e,P.h],3,W);ln(P.sb,plerp(P.sb,P.h,.3),3,C1);px(P.h[0]-2,P.h[1]-2,4,4,O);px(P.h[0]-1,P.h[1]-1,2,2,sk)};
  if(back&&armIn)arm();
  // 몸통 (옆으로 돌수록 얇게)
  const tw=Math.abs(P.ro)>.5?7:9;
  limb([P.P,P.N],tw,W);ln(P.P,P.N,3,WS);
  if(!back){if(fr)legF();if(bk)legB()}
  const belt=plerp(P.P,P.N,.1);px(belt[0]-4,belt[1],9,1,C1);
  const chest=plerp(P.P,P.N,.62);
  if(Math.abs(P.ro)<.6){if(!back)px(chest[0]-1,chest[1]-1,3,3,C1);
    else{const n=String(p.num||0).padStart(2,' '),cx=Math.round(chest[0]),cy=Math.round(chest[1])-3;[...n].forEach((ch,i)=>{if(ch===' ')return;PDIG[ch].forEach((row,r)=>{for(let bit=0;bit<3;bit++)if(row&(4>>bit)){const o=i*4+bit;px(cx-3+(p.thr!=='L'?6-o:o),cy+r,1,1,C1)}})})}}   // 뒷모습 원본은 좌투라 우투는 화면에서 반전된다 → 번호를 미리 뒤집는다
  if(!back)glove();
  // 머리
  const hx=Math.round(P.hd[0]),hy=Math.round(P.hd[1]),BR=shade(C1,.75);
  const lk=look>.7?2:look>.25?1:0;   // 0 정면(뒷모습은 뒤통수), 1 비스듬히, 2 옆모습(3루 쪽)
  const hp=(dx,y,w,h,col)=>px(hx-dx-w+1,y,w,h,col);   // 머리 가운데 기준 좌우 반전
  HZ={x:hx+.5,y:hy-.5,k:PHEAD};
  px(hx-5,hy-6,11,11,O);px(hx-4,hy-5,9,4,C1);px(hx-1,hy-4,3,1,'#ffffff66');
  if(lk===2){hp(-4,hy-1,9,5,sk);hp(-4,hy-1,4,5,hr);hp(-3,hy+1,2,2,sk);hp(-2,hy-2,10,2,O);hp(-1,hy-2,8,1,BR);hp(5,hy+1,2,2,O);hp(5,hy+1,1,1,sk);hp(3,hy,1,2,O);hp(2,hy+3,3,1,hr)}
  else if(!back){
    if(lk===0){px(hx-4,hy-1,9,5,sk);px(hx-6,hy-2,13,2,O);px(hx-5,hy-2,11,1,BR);px(hx-4,hy+3,9,1,hr);px(hx-2,hy,1,2,O);px(hx+2,hy,1,2,O)}
    else{hp(-4,hy-1,9,5,sk);hp(-4,hy-1,2,4,hr);hp(-4,hy-2,12,2,O);hp(-3,hy-2,10,1,BR);hp(-2,hy+3,7,1,hr);hp(0,hy,1,2,O);hp(3,hy,1,2,O)}}
  else{   // 뒤통수: 모자 뒤 + 머리카락 + 목. 비스듬히면 3루 쪽 볼이 조금 보인다
    px(hx-4,hy-1,9,4,hr);px(hx-3,hy+3,7,1,sk);px(hx-4,hy-2,9,1,BR);px(hx-1,hy-2,3,1,C1);
    if(lk===1){px(hx-4,hy,2,3,sk);px(hx-6,hy-2,3,2,O);px(hx-5,hy-2,2,1,BR)}}
  HZ=null;
  // 던지는 팔 (맨 앞)
  if(!(back&&armIn))arm();
}
// ms: 투구 시작부터 시간(게임 릴리스 REL_MS=900 → 캔버스 시간 930에 맞춘다). 캔버스 1장을 매번 다시 그린다
const PCV={};
// 게임 비율(2등신에 가깝게): 머리 PHEAD배, 다리 PLEG배. 발은 땅(PGY)에 두고 다리를 줄인 만큼 상체를 내린다
const PHEAD=1.5,PLEG=.75,PGY=46.5,PLEGS=['kb','fb','kf','ff','hb','hf'],PUP=['P','N','sb','sf','hd','h','g','e'];
function pSquash(P){const o=Object.assign({},P),sh=(PGY-P.P[1])*(1-PLEG);
  PLEGS.forEach(k=>{o[k]=[P[k][0],PGY-(PGY-P[k][1])*PLEG]});PUP.forEach(k=>{o[k]=[P[k][0],P[k][1]+sh]});return o}
function pitcherAnim(p,ms,back){
  const k=back?'b':'f',c=PCV[k]||(PCV[k]=canv(PSW,PSH)),x=c.getContext('2d');x.clearRect(0,0,PSW,PSH);
  const f=FORMS[pForm(p)],B=pKeysOf(pForm(p)),tt=Math.min(PLOOP,Math.max(0,ms+30)),P=pSquash(pPose(B,tt));
  if(tt>840&&tt<1140)for(let k2=8;k2>=1;k2--){const Q=pSquash(pPose(B,tt-k2*14));x.globalAlpha=.5-k2*.055;x.fillStyle='#fff6d8';x.fillRect(Math.round(Q.h[0])-1,Math.round(Q.h[1])-1,2,2)}
  x.globalAlpha=1;drawPitcherPose(x,p,P,pLook(tt,f),back,tt<760||tt>=810);   // 760~810ms(팔을 2루 쪽으로 뺄 때)만 뒷모습에서 팔이 몸 앞, 스트라이드부터는 팔이 포수 쪽이라 몸 뒤
  if(tt>820&&tt<PREL){x.fillStyle='#ffffff';x.fillRect(Math.round(P.h[0])-1,Math.round(P.h[1])-1,2,2)}
  return c;
}
// 릴리스 순간 손 위치(64×50 좌표)
const pRelPx=p=>pSquash(pPose(pKeysOf(pForm(p)),PREL)).h;
function line2(x,c,x0,y0,x1,y1,w){x.fillStyle=c;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const t=i/n;x.fillRect(Math.round(x0+(x1-x0)*t),Math.round(y0+(y1-y0)*t),w,w)}}
// ---- 타자: 비스듬히 뒤에서 본 치비(우타 기준, 투수 쪽=오른쪽), 60x43
// ff = 앞다리(우타자의 왼다리, 투수 쪽이라 화면 안쪽=위), bf = 뒷다리(오른다리, 카메라 쪽=아래)
// 포수 쪽(뒤)에서 본 타자: 두 발이 투수 방향(화면 안쪽)으로 일렬. 뒷발=카메라 쪽(아래·크게), 앞발=투수 쪽(위·안쪽)
// 평소: 앞다리(왼다리)가 뒷다리(오른다리)에 거의 가려짐. 토스텝: 그 자세에서 왼무릎만 살짝 올라갔다 내려옴
const BFRAME={
  idle:{tx:12,hand:[26,16],tip:[30,0],ff:[17,38],fk:[18,33],bf:[14,42],bk:[14,36]},
  load:{tx:12,hand:[24,14],tip:[19,0],ff:[19,36],fk:[22,30],bf:[14,42],bk:[14,36]},
  load2:{tx:12,hand:[24,14],tip:[19,0],ff:[17,38],fk:[18,33],bf:[14,42],bk:[14,36]},
  stride:{tx:12,hand:[24,14],tip:[17,0],ff:[25,41],fk:[23,35],bf:[13,42],bk:[12,36]},
  swing:{tx:13,hand:[31,23],tip:[55,20],ff:[26,41],fk:[24,35],bf:[15,42],bk:[16,36]},
  hit:{tx:14,hand:[33,25],tip:[53,33],ff:[26,41],fk:[25,35],bf:[16,42],bk:[17,36]},
  fol:{tx:14,hand:[25,12],tip:[5,5],ff:[26,41],fk:[25,35],bf:[17,42],bk:[18,36]}
};
function batterFrame(b,name){
  const k='bf'+b.id+':'+b.t+name;if(SPC[k])return SPC[k];
  const c=canv(60,43),x=c.getContext('2d'),T=tcol(b),F=BFRAME[name],sk=SKIN[b.ap.sk],hr=HAIR[b.ap.hc],O='#2a1d14',W='#f4f5fa',PN='#dfe0ea';
  const tx=F.tx,f=(a,b2,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b2,w,h)};
  // 다리: 앞다리(안쪽) 먼저, 뒷다리(카메라 쪽) 나중에. 누르고 있으면 앞다리를 들어 올리는 키킹
  const legs=[[tx+6,27,F.ff,true],[tx+3,29,F.bf,false]];
  const drawLeg=([hx,hy,ft,front])=>{
    let kn=front?(F.fk||[(hx+ft[0])/2+1,(hy+ft[1])/2+1]):(F.bk||[(hx+ft[0])/2-1,(hy+ft[1])/2+1]);
    line2(x,O,hx-1,hy,kn[0]-1,kn[1],5);line2(x,O,kn[0]-1,kn[1],ft[0]-1,ft[1]-1,5);
    line2(x,front?'#cfd0dc':PN,hx,hy,kn[0],kn[1],3);line2(x,front?'#cfd0dc':PN,kn[0],kn[1],ft[0],ft[1]-2,3);
    f(ft[0]-1,ft[1]-3,4,2,T.c1);f(ft[0]-2,ft[1]-1,6,2,'#1b1b22')};
  if(!F.kick)drawLeg(legs[0]);drawLeg(legs[1]);
  // 몸통(등)·엉덩이
  f(tx-1,15,14,15,O);f(tx,25,12,4,PN);f(tx,16,12,9,W);f(tx,24,12,1,T.c1);f(tx+11,16,1,8,T.c1);
  const n=String(b.num||0).padStart(2,' ');
  const D={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,2,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]};
  [...n].forEach((ch,i)=>{if(ch===' ')return;D[ch].forEach((row,r)=>{for(let bit=0;bit<3;bit++)if(row&(4>>bit))f(tx+2+i*4+bit,18+r,1,1,T.c1)})});
  if(F.kick)drawLeg(legs[0]);   // 레그킥: 들어 올린 앞무릎이 몸 앞쪽으로 보이게
  // 머리: 헬멧 뒷모습 + 오른쪽 챙, 볼·귀
  const hx=tx-1;
  f(hx+2,0,12,1,O);f(hx+1,1,14,1,O);f(hx,2,16,9,O);f(hx+1,11,14,3,O);f(hx+3,14,10,1,O);
  f(hx+9,9,6,5,sk);f(hx+2,11,10,3,sk);f(hx+2,10,8,2,hr);
  f(hx+2,1,12,1,T.c1);f(hx+1,2,14,8,T.c1);f(hx+3,2,4,2,'#ffffff66');f(hx+2,4,2,2,'#ffffff44');
  f(hx+13,8,6,2,O);f(hx+13,8,5,1,T.c1);f(hx+13,11,1,1,'#d97f7f');
  // 배트
  line2(x,O,F.hand[0],F.hand[1],F.tip[0],F.tip[1],3);
  line2(x,'#7a5532',F.hand[0],F.hand[1],(F.hand[0]*2+F.tip[0])/3,(F.hand[1]*2+F.tip[1])/3,1);
  line2(x,'#d7a463',(F.hand[0]*2+F.tip[0])/3,(F.hand[1]*2+F.tip[1])/3,F.tip[0],F.tip[1],2);
  // 팔
  line2(x,O,tx+1,17,F.hand[0],F.hand[1],4);line2(x,W,tx+2,17,(tx+2+F.hand[0])/2,(17+F.hand[1])/2,2);
  line2(x,O,tx+11,17,F.hand[0],F.hand[1],4);line2(x,W,tx+11,17,(tx+11+F.hand[0])/2,(17+F.hand[1])/2,2);
  f(F.hand[0]-2,F.hand[1]-2,5,5,O);f(F.hand[0]-1,F.hand[1]-1,3,3,sk);
  return SPC[k]=c;
}
// ===== 타자 스프라이트 v5: 관절 키프레임 (64×56, 우타자, 포수 뒤 시점. 좌타는 play.js에서 좌우 반전) =====
// 폼 4종류(스탠스 st·오픈/클로즈 al·자세 po·배트 bat)를 선수 id로 정한다(formOf)
const BAT2_W=64,BAT2_H=56;
const {batterFrame3,batterSwing,batterStride} = (() => {
const T = { LOAD: 300, MID: 600, FP: 760, HR: 800, IMP: 870, EXT: 910, FT: 950, WR: 990, FIN: 1150, HOLD: 1500, LOOP: 2100 };
const DIG = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7] };
// 참고 시트(54×43) 좌표로 적고 64×56으로 옮긴다: x' = (x−22)×1.3 + 24, y' = y×1.3 + 2
const N = ([x, y]) => [(x - 22) * 1.3 + 24, y * 1.3 + 2];
// 관절: hd 헬멧 중심, sb/sf 어깨(뒤=카메라 쪽/앞), eb/ef 팔꿈치, h 손, hb/hf 골반, kb/kf 무릎, fb/ff 발. a 배트 각도, L 배트 길이(참고 px), sd 옆모습 정도(1 옆, 0 등)
const BK = [
  { t: 0, hd: [29, 8], sb: [23, 20], sf: [28, 19], eb: [22, 24], ef: [30, 23], h: [27, 22], hb: [24, 28], hf: [27, 28], kb: [24, 34], kf: [28, 34], fb: [23, 41], ff: [28, 41], a: -112, L: 22, sd: 1, bf: 1 },
  { t: T.LOAD, hd: [30, 8], sb: [24, 20], sf: [29, 20], eb: [23, 25], ef: [30, 24], h: [28, 22], hb: [24, 28], hf: [27, 28], kb: [24, 34], kf: [28, 34], fb: [23, 41], ff: [28, 41], a: -132, L: 22, sd: 1, bf: 1 },
  { t: T.MID, hd: [30, 8], sb: [24, 20], sf: [29, 20], eb: [23, 25], ef: [30, 24], h: [28, 22], hb: [24, 28], hf: [27, 28], kb: [24, 34], kf: [31, 29], fb: [23, 41], ff: [33, 34], a: -144, L: 22, sd: 1, bf: 1, tf: 1, bk: 1 },
  { t: T.FP, hd: [29, 8], sb: [23, 20], sf: [28, 20], eb: [22, 25], ef: [29, 24], h: [26, 22], hb: [23, 28], hf: [26, 28], kb: [23, 34], kf: [28, 31], fb: [22, 41], ff: [30, 37], a: -155, L: 22, sd: 1, bf: 1, bk: 1 },
  { t: T.HR, hd: [29, 8], sb: [23, 20], sf: [28, 20], eb: [24, 26], ef: [29, 25], h: [28, 25], hb: [23, 28], hf: [26, 28], kb: [24, 34], kf: [28, 31], fb: [22, 41], ff: [30, 37], a: -170, L: 20, sd: .8, bf: 1, tb: 1, bk: 1 },
  { t: T.IMP, hd: [28, 8], sb: [23, 20], sf: [27, 20], eb: [27, 26], ef: [30, 25], h: [33, 26], hb: [23, 28], hf: [26, 28], kb: [25, 35], kf: [28, 31], fb: [22, 41], ff: [30, 37], a: -2, L: 9, sd: .6, bf: 1, so: 0.3, bk: 1, ax: 2 },
  { t: T.EXT, hd: [29, 8], sb: [27, 20], sf: [32, 21], eb: [30, 23], ef: [32, 24], h: [36, 23], hb: [25, 28], hf: [28, 28], kb: [27, 35.5], kf: [28, 31], fb: [22, 41], ff: [30, 37], a: 9, L: 17, sd: .35, bf: 1, so: 0.6, bk: 1, ax: 4 },
  { t: T.FT, hd: [29, 7], sb: [28, 20], sf: [32, 20], eb: [31, 20], ef: [32, 19], h: [35, 16], hb: [26, 28], hf: [29, 28], kb: [29, 36], kf: [28, 32], fb: [24, 41], ff: [29, 38], a: -4, L: 6, sd: .2, bf: 1, so: 0.85, bk: 1, ax: 6 },
  { t: T.WR, hd: [33, 6], sb: [29, 20], sf: [36, 19], eb: [35, 14], ef: [31, 14], h: [32, 13], hb: [30, 28], hf: [33, 28], kb: [34, 36], kf: [33, 34], fb: [30, 41], ff: [33, 41], a: -156, L: 19, sd: 0, bf: 0, ab: 1, so: .85, bk: 1 },
];
const J = ['hd', 'sb', 'sf', 'eb', 'ef', 'h', 'hb', 'hf', 'kb', 'kf', 'fb', 'ff'], UPPER = ['hd', 'sb', 'sf', 'eb', 'ef', 'h', 'hb', 'hf'];
const cp = k => { const o = Object.assign({}, k); J.forEach(j => { o[j] = k[j].slice(); }); return o; };
const mv = (k, js, dx, dy) => js.forEach(j => { k[j] = [k[j][0] + dx, k[j][1] + dy]; });
// 폼 { st 스트라이드: LK 레그킥·TT 토탭·NS 노 스트라이드·SS 슬라이드 스텝, al 스탠스: SQ 스퀘어·OP 오픈·CL 클로즈드, po 몸 높이: N·CR 크라우칭·UP 업라이트, bat 배트: N·TP 세움 }
// 좌표는 참고 시트(54×43) 기준. 투수 쪽 = 화면 위(y−)
function build(o) {
  const K = BK.map(cp), S0 = K[0], L1 = K[1], MID = K[2], FP = K[3], after = K.slice(3);
  const st0 = L1.ff.slice(), sk0 = L1.kf.slice(), add = (t, ch) => { const k = cp(L1); k.t = t; k.free = 1; Object.assign(k, ch); K.push(k); return k; };
  if (o.st === 'LK') { MID.kf = [31, 27]; MID.ff = [33, 32]; add(450, { kf: [28, 31], ff: [29, 37], tf: 1, bk: 1 }); }   // 레그킥: 무릎을 더 높이
  else {
    K.splice(2, 1);   // 다리 들기 키를 빼고 폼마다 따로
    if (o.st === 'TT') { add(430, { kf: [27, 32], ff: [28, 38], tf: 1, bk: 1 }); add(520, { kf: [26, 34], ff: [27, 41], bk: 1 }); add(640, { kf: [28, 31], ff: [29, 37], tf: 1, bk: 1 }); }   // 토탭: 살짝 들어 콕 찍고 다시 들어 내딛는다
    else if (o.st === 'SS') { add(560, { kf: [27, 33], ff: [28, 39], tf: 1, bk: 1 }); add(690, { kf: [28, 32], ff: [29, 38], tf: 1, bk: 1 }); }   // 슬라이드 스텝: 발을 땅에 끌며 투수 쪽(위)으로
    else { add(560, { tf: 1, bk: 1 }); after.forEach(k => { if (k.t < T.WR) { k.ff = st0.slice(); k.kf = [sk0[0] - .5, sk0[1] - 1]; } }); }   // 노 스트라이드: 뒤꿈치만 들고 발은 그 자리
  }
  K.sort((x, y) => x.t - y.t);
  const pre = K.filter(k => k.t < T.FP), preAll = o.st === 'NS' ? K.filter(k => k.t < T.WR) : pre;
  if (o.al === 'OP') preAll.forEach(k => { k.ff = [k.ff[0] + 2, k.ff[1] + .5]; k.kf = [k.kf[0] + 1.5, k.kf[1]]; });   // 오픈: 앞발을 바깥(오른쪽)으로
  if (o.al === 'CL') preAll.forEach(k => { k.ff = [k.ff[0] - 1.5, k.ff[1] - .5]; k.kf = [k.kf[0] - 1, k.kf[1]]; });   // 클로즈드: 앞발을 안쪽(왼쪽)으로
  // 몸 높이: 기본(N)은 예전 업라이트 높이. UP 더 꼿꼿이, MD 살짝 낮춤(예전 보통), CR 크라우칭
  K.forEach(k => { mv(k, UPPER, 0, k.t <= T.FP ? -1.5 : -1); mv(k, ['kb', 'kf'], 0, -1); });
  if (o.po === 'MD' || o.po === 'CR') K.forEach(k => { mv(k, UPPER, 0, k.t <= T.FP ? 1.5 : 1); mv(k, ['kb', 'kf'], 0, 1); });
  if (o.po === 'CR') K.forEach(k => { mv(k, UPPER, 0, k.t <= T.FP ? 2 : 1); mv(k, ['kb'], -.5, 1); mv(k, ['kf'], .5, 1); });
  if (o.po === 'UP') K.forEach(k => { mv(k, UPPER, 0, k.t <= T.FP ? -1.5 : -1); mv(k, ['kb', 'kf'], 0, -1); });   // 업라이트: 기본보다 더 꼿꼿이
  if (o.bat === 'TP') { pre.forEach((k, i) => { k.a = -92 + (k.t / T.FP) * 12; }); K.filter(k => k.t === T.FP).forEach(k => { k.a = -75; }); }   // 배트를 거의 세운다
  K.forEach(k => { k.kb = [k.kb[0] + 1.5, k.kb[1]]; k.kf = [k.kf[0] + 1.5, k.kf[1]]; });
  // 오른다리(카메라 쪽)가 왼다리를 더 가리게: 왼다리 관절을 오른다리 쪽으로 절반 당긴다(다리 들기부터는 따로 정한다)
  K.forEach(k => (k.t < T.MID && !k.free ? [['hf', 'hb'], ['kf', 'kb'], ['ff', 'fb']] : [['hf', 'hb']]).forEach(([f, b]) => { k[f] = [k[b][0] + (k[f][0] - k[b][0]) * .5, k[f][1]]; }));
  K.forEach(k => J.forEach(j => { k[j] = N(k[j]); }));
  const last = K[K.length - 1], fin = Object.assign(cp(last), { t: T.FIN }), hold = Object.assign(cp(last), { t: T.HOLD }), back = Object.assign(cp(K[0]), { t: T.LOOP });
  return [...K, fin, hold, back];
}
const KC = {};
function formOf(b) {
  let h = 2166136261; for (const ch of String(b.id)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return { st: ['LK', 'TT', 'NS', 'SS'][h % 4], al: ['SQ', 'OP', 'CL'][(h >>> 2) % 3], po: ['N', 'UP', 'MD', 'CR'][(h >>> 4) % 4], bat: ['N', 'TP'][(h >>> 6) % 2] };
}
const keysOf = o => { const k = o.st + o.al + o.po + o.bat; return KC[k] || (KC[k] = build(o)); };
const ss = u => u * u * (3 - 2 * u);
function pose(KEYS, tt) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= tt) i++;
  const A = KEYS[i], C = KEYS[i + 1]; let u = Math.min(1, Math.max(0, (tt - A.t) / (C.t - A.t)));
  if (!(A.t >= T.HR && A.t < T.WR)) u = ss(u);
  const o = {}; J.forEach(k => { o[k] = [A[k][0] + (C[k][0] - A[k][0]) * u, A[k][1] + (C[k][1] - A[k][1]) * u]; });
  let da = C.a - A.a; o.a = A.a + da * u; o.L = (A.L + (C.L - A.L) * u) * 1.3; o.sd = A.sd + (C.sd - A.sd) * u; o.so = (A.so || 0) + ((C.so || 0) - (A.so || 0)) * u;
  const F = u < .5 ? A : C; o.bf = F.bf; o.bk = F.bk; o.ab = F.ab; o.tf = F.tf; o.tb = F.tb;
  { // 모든 프레임: 골반이 어깨를 조금 따라가 몸통이 덜 기울고 엉덩이가 튀어나오지 않게
    const d = ((o.sb[0] + o.sf[0]) - (o.hb[0] + o.hf[0])) / 2 * .35;
    ['hb', 'hf'].forEach(j => { o[j] = [o[j][0] + d, o[j][1]]; }); ['kb', 'kf'].forEach(j => { o[j] = [o[j][0] + d / 2, o[j][1]]; }); }
  { // 거북목 방지: 머리를 어깨 위로 절반 당기고 1px 내려 목을 짧게
    const scx = (o.sb[0] + o.sf[0]) / 2, scy = (o.sb[1] + o.sf[1]) / 2; o.hd = [scx + (o.hd[0] - scx) * .5, scy - 12.5]; }   // 목덜미가 어깨에 바로 닿게
  o.hd = [o.hd[0] - 1, o.hd[1]];   // 머리·목을 전체 프레임에서 왼쪽으로 1칸
  o.ax = ((A.ax || 0) + ((C.ax || 0) - (A.ax || 0)) * u) * 1.3;   // 5~7프레임: 팔 전체(어깨부터 손·배트까지)를 오른쪽으로
  ['eb', 'ef', 'h'].forEach(j => { o[j] = [o[j][0] + o.ax, o[j][1]]; }); o.asb = [o.sb[0] + o.ax, o.sb[1]]; o.asf = [o.sf[0] + o.ax, o.sf[1]];
  let r = o.a * Math.PI / 180; o.t = [o.h[0] + Math.cos(r) * o.L, o.h[1] + Math.sin(r) * o.L];
  if (A.t === T.HR) {   // 골반 회전 → 임팩트: 배트가 머리 위로 서지 않고 카메라 쪽으로 돌아 나온다. 배트 끝 방향을 직선으로 섞으면 가운데서 짧게(원근) 보인다
    const ra = A.a * Math.PI / 180, rc = C.a * Math.PI / 180, la = A.L * 1.3, lc = C.L * 1.3;
    const vx = Math.cos(ra) * la + (Math.cos(rc) * lc - Math.cos(ra) * la) * u, vy = Math.sin(ra) * la + (Math.sin(rc) * lc - Math.sin(ra) * la) * u + Math.sin(u * Math.PI) * 3;   // 가운데서 살짝 아래로(카메라 쪽)
    o.L = Math.max(3, Math.hypot(vx, vy)); o.a = Math.atan2(vy, vx) * 180 / Math.PI; o.t = [o.h[0] + vx, o.h[1] + vy]; }
  return o;
}
const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = [...c].map(z => z + z).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = (c, f) => { const [r, g, b] = hex(c), m = f < 0 ? 0 : 255, k = Math.abs(f); return `rgb(${Math.round(r + (m - r) * k)},${Math.round(g + (m - g) * k)},${Math.round(b + (m - b) * k)})`; };
function draw(x, P, b) {
  const NA = false;
  const C1 = tcol(b).c1, CD = mix(C1, -.35), CL = mix(C1, .22), O = '#1c1418', sk = SKIN[b.ap.sk], skd = mix(sk, -.2), hr = HAIR[b.ap.hc];
  const PW = '#eceef4', PS = '#b9bcc9', SO = '#4b4a55', SH = '#2a2730', GL = '#a7a9b6', GLL = '#d6d8e2', BT = '#b5793f', BTL = '#dba167';
  const px = (a, y, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(y), w, h); };
  const ln = (a, c, w, col) => { const n = Math.max(Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1]), 1); x.fillStyle = col;
    for (let i = 0; i <= n; i++) { const t = i / n; x.fillRect(Math.round(a[0] + (c[0] - a[0]) * t - (w - 1) / 2), Math.round(a[1] + (c[1] - a[1]) * t - (w - 1) / 2), w, w); } };
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  // 다리: 허벅지 바지(흰색) → 무릎 아래 짙은 양말 → 신발
  const leg = (hp, kn, ft, far, toe, so = 0) => {
    const lift = Math.round(so * 3), an = [ft[0] - so, ft[1] - 3 - lift];
    ln(hp, kn, 7, O); ln(kn, an, 6, O);
    ln(hp, kn, 5, far ? PS : PW); ln(lerp(kn, an, .2), an, 4, SO);
    if (!far) ln([hp[0] - 1, hp[1]], [kn[0] - 1, kn[1]], 1, PS);
    if (so > .05) {   // 뒤꿈치가 들리며 카메라 쪽으로 밑창이 보인다
      const hl = [ft[0] - 3, ft[1] - 3 - lift], to = [ft[0] + 3, ft[1] - 2], sh = [ft[0] - 3, ft[1] - 1 - lift + Math.round(so * 1.5)], st = [ft[0] + 2, ft[1]], sw = 1 + Math.round(so * 1.5);
      ln(sh, st, sw + 2, O); ln(hl, to, 5, O); ln(hl, to, 3, SH); ln(sh, st, sw, '#a7a2ae'); ln(sh, [sh[0] + 2, sh[1]], sw, '#c9c5cf'); }
    else if (toe) { ln([ft[0] - 2, ft[1] - 4], [ft[0] + 3, ft[1] - 1], 5, O); ln([ft[0] - 2, ft[1] - 4], [ft[0] + 3, ft[1] - 1], 3, SH); }
    else { px(ft[0] - 4, ft[1] - 4, 10, 5, O); px(ft[0] - 3, ft[1] - 3, 8, 3, SH); px(ft[0] + 1, ft[1] - 3, 2, 1, '#55525e'); }
  };
  const bat = () => { if (NA) return;
    const m = lerp(P.h, P.t, .4);
    ln(P.h, P.t, 4, O); ln(m, P.t, 5, O);
    ln(P.h, m, 2, BT); ln(m, P.t, 3, BT); ln(lerp(P.h, P.t, .55), P.t, 1, BTL);
    ln(lerp(P.t, P.h, .06), P.t, 3, mix(BT, -.15));
  };
  // md: 'o' 윤곽선만, 'f' 안만. 몸 앞으로 오는 팔은 윤곽선을 몸통보다 먼저 그려서 팔과 몸통 사이 경계선이 없게
  const arm = (s, e, h, far, md) => { if (NA) return; if (md !== 'f') { ln(s, e, 6, O); ln(e, h, 5, O); } if (md !== 'o') { ln(s, lerp(s, e, .6), 4, far && !md ? CD : C1); ln(lerp(s, e, .55), h, 3, far ? skd : sk); } };
  const glove = () => { if (NA) return;
    // 왼손(아래손): 배트 손잡이 끝(노브) 쪽으로 오른손 바로 아래. 배트가 짧게(원근) 보일수록 두 손이 겹친다
    const dx = P.t[0] - P.h[0], dy = P.t[1] - P.h[1], l = Math.hypot(dx, dy) || 1, k = Math.min(3, l * .35), lh = [P.h[0] - dx / l * k, P.h[1] - dy / l * k];
    px(lh[0] - 3, lh[1] - 3, 6, 6, O); px(lh[0] - 2, lh[1] - 2, 4, 4, mix(GL, -.18));
    px(P.h[0] - 3, P.h[1] - 3, 6, 6, O); px(P.h[0] - 2, P.h[1] - 2, 4, 4, GL); px(P.h[0] - 2, P.h[1] - 2, 2, 1, GLL); };
  // 1) 먼 쪽(앞다리·앞팔·뒤로 간 배트)
  leg(P.hf, P.kf, P.ff, true, P.tf);
  if (!P.bf) bat();
  if (P.ab) { arm(P.asf, P.ef, P.h, true); arm(P.asb, P.eb, P.h, false); glove(); }
  else if (P.sd > .5) arm(P.asf, P.ef, P.h, true);
  // 2) 뒷다리
  leg(P.hb, P.kb, P.fb, false, P.tb, P.so);
  if (!P.ab) { if (P.sd <= .5) arm(P.asf, P.ef, P.h, true, 'o'); arm(P.asb, P.eb, P.h, false, 'o'); }
  // 3) 몸통: 골반 → 가슴, 아래는 좁고 가슴은 넓게. 팀색 저지, 왼쪽(등 쪽) 그늘
  const RM = 'C', rA = RM === 'A' || RM === 'C', rB = RM === 'B' || RM === 'C';
  const f = 1 - Math.min(1, P.sd), fh = rB ? Math.min(1, f * 1.6 + (P.so > 0 || P.tb ? .15 : 0)) : f;   // f 어깨가 돈 정도, fh 골반이 돈 정도(시안 B: 골반이 먼저 돈다)
  const hc = lerp(P.hb, P.hf, .5), sc = lerp(P.sb, P.sf, .5), n = Math.ceil(hc[1] - sc[1]) + 1;
  const wAt = t => 11 + 3 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) - (t > .9 ? 2 : 0) + (P.sd < .5 ? 1 : 0);
  const row = (t, ex, col) => { const c = lerp(hc, sc, t), w = Math.round(wAt(t) + ex); px(c[0] - w / 2, c[1], w, 1, col); };
  for (let i = -1; i <= n + 1; i++) row(Math.max(0, Math.min(1, i / n)), 2, O);
  let backL = 0, backR = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, c = lerp(hc, sc, t), w = Math.round(wAt(t)), L0 = Math.round(c[0] - w / 2);
    px(L0, c[1], w, 1, C1); px(L0, c[1], 2, 1, CD); if (t > .55 && t < .85) px(L0 + w - 3, c[1], 1, 1, CL);
    if (rA) { const ft = fh + (f - fh) * t, sx = L0 + Math.round(w * ft);   // 시안 A: 옆선(등|가슴 경계). 아래(골반)부터 돌면 옆선이 비스듬해진다
      if (sx > L0 + 1 && sx < L0 + w - 1) { px(sx, c[1], 1, 1, CD); px(sx + 1, c[1], L0 + w - sx - 1, 1, CL); }
      if (t > .45 && t < .8) { backL = L0; backR = sx; } } }
  // 바지 윗부분과 벨트
  { const w = Math.round(wAt(0)); px(hc[0] - w / 2, hc[1] - 1, w, 2, '#2e2a36'); for (let r = 0; r < 3; r++) { const l = hc[0] - w / 2 + r; px(l - 1, hc[1] + 1 + r, 1, 1, O); px(l, hc[1] + 1 + r, w - r, 1, PW); px(l, hc[1] + 1 + r, 2, 1, PS); } }   // 엉덩이 아래 왼쪽을 둥글게 깎아 다리로 이어지게
  if (rB && fh > .1) { const w = Math.round(wAt(0)), L0 = Math.round(hc[0] - w / 2), pw = Math.max(1, Math.round(3 * Math.min(1, fh * 1.3))), pxx = L0 + 1 + Math.round((w - 4) * (1 - fh) * .5);
    px(pxx, hc[1] + 2, pw, 2, PS); px(pxx, hc[1] + 2, pw, 1, '#9a9daa');   // 뒷주머니
    px(L0 + Math.round(w * (.5 - fh * .3)), hc[1] - 1, 1, 2, '#6a6578'); }   // 벨트 고리
  // 등번호(등이 카메라 쪽으로 올수록 왼쪽에서 가운데로)
  if (rA) { const s = String(b.num ?? 0), sq = Math.min(1, f * 1.4), nw0 = s.length * 4 - 1, nw = Math.round(nw0 * sq), mir = b.bats === 'L', c = lerp(hc, sc, .62), ny = Math.round(c[1] - 2), nx = Math.round((backL + backR) / 2 - nw / 2);
    if (nw >= 2) [...s].forEach((ch, i) => (DIG[ch] || DIG[0]).forEach((rw, r) => { for (let bit = 0; bit < 3; bit++) if (rw & (4 >> bit)) { const o0 = i * 4 + bit, o = Math.floor(o0 * sq); px(nx + (mir ? nw - 1 - o : o), ny + r, 1, 1, '#f4f5fa'); } })); }
  else if (P.sd < .55) { const s = String(b.num ?? 0), nw = s.length * 4 - 1, mir = b.bats === 'L', c = lerp(hc, sc, .62), nx = Math.round(c[0] - nw / 2 - P.sd * 7), ny = Math.round(c[1] - 2);
    [...s].forEach((ch, i) => (DIG[ch] || DIG[0]).forEach((rw, r) => { for (let bit = 0; bit < 3; bit++) if (rw & (4 >> bit)) { const o = i * 4 + bit; px(nx + (mir ? nw - 1 - o : o), ny + r, 1, 1, '#f4f5fa'); } })); }
  // 4) 머리: 얼굴(옆얼굴) → 헬멧
  const [hx, hy] = P.hd.map(Math.round), face = P.sd > .25 && !P.bk;
  px(hx - 9, hy + 3, 18, 9, O); px(hx - 7, hy + 12, 14, 1, O);   // 헬멧 폭(−8~+7)을 꽉 채우는 머리
  px(hx - 8, hy + 4, 16, 7, face ? sk : hr); px(hx - 6, hy + 11, 12, 1, face ? skd : mix(hr, -.2));
  if (face) { const fx = Math.round((1 - P.sd) * 4);   // 몸이 돌수록 뒷머리가 넓어진다
    px(hx - 8, hy + 4, 8 + fx, 4, hr); px(hx - 8, hy + 8, 6 + fx, 2, hr);   // 뒷머리·구레나룻
    px(hx - 1 + fx, hy + 7, 2, 2, skd);   // 귀
    px(hx + 5, hy + 6, 1, 2, O); px(hx + 6, hy + 9, 1, 1, skd); }
  else { px(hx - 6, hy + 5, 1, 3, mix(hr, .12)); px(hx - 3, hy + 5, 1, 4, mix(hr, .12)); px(hx, hy + 5, 1, 5, mix(hr, .12)); px(hx + 3, hy + 5, 1, 3, mix(hr, .12));   // 뒷머리 결
    if (P.bk) { px(hx + 8, hy + 6, 2, 3, O); px(hx + 8, hy + 6, 1, 2, skd); px(hx - 2, hy + 12, 5, 2, skd); } }   // 오른쪽 귀 끝·목덜미
  // 헬멧: 둥근 모자 + 오른쪽(투수 쪽) 챙
  const R = [[-4, 4], [-6, 6], [-7, 7], [-8, 8], [-8, 8], [-9, 9], [-9, 9], [-9, 9], [-9, 9], [-9, 9], [-9, 9], [-8, 8], [-8, 8]];
  R.forEach(([l, r], i) => px(hx + l - 1, hy - 9 + i, r - l + 2, 1, O)); px(hx - 4, hy - 10, 8, 1, O); px(hx - 8, hy + 4, 17, 1, O);
  R.forEach(([l, r], i) => { px(hx + l, hy - 9 + i, r - l, 1, C1); px(hx + l + Math.round((r - l) * .62), hy - 9 + i, Math.max(0, Math.round((r - l) * .38)), 1, i > 2 ? CD : C1); });
  px(hx - 8, hy + 2, 16, 2, CD);   // 아래 테
  px(hx - 3, hy - 6, 3, 2, '#ffffffcc'); px(hx - 5, hy - 4, 2, 3, CL);   // 하이라이트
  if (P.sd > .1) { px(hx + 7, hy + 1, 8, 4, O); px(hx + 8, hy + 2, 6, 2, C1); px(hx + 8, hy + 3, 6, 1, CD); }   // 챙
  // 5) 가까운 쪽 팔·배트·손
  if (P.ab) return;
  if (P.sd <= .5) arm(P.asf, P.ef, P.h, true, 'f');
  arm(P.asb, P.eb, P.h, false, 'f');
  if (P.bf) bat();
  glove();
}
let SWC = null;
const frame = (b, tt, c) => { c = c || (SWC = SWC || canv(64, 56)); const x = c.getContext('2d'); x.clearRect(0, 0, 64, 56); draw(x, pose(keysOf(b.form || formOf(b)), tt), b); return c; };
return {
  batterFrame3(b) { const k = 'b5' + b.id + ':' + b.t; return SPC[k] || (SPC[k] = frame(b, 0, canv(64, 56))); },
  batterStride: (b, e) => frame(b, Math.max(0, Math.min(T.FP, e))),
  // 누른 뒤 e ms = 시안 780+e, 90ms에 임팩트. 2100ms면 준비 자세로 돌아와 null
  batterSwing: (b, e) => { const tt = 780 + Math.max(0, e); return tt >= T.LOOP ? null : frame(b, tt); } };
})();

function clearSprites(){for(const k in SPC)delete SPC[k]}

// ---- 수비 위치 (미터, x+는 1루/우익수 쪽, z는 홈에서 투수 방향 거리)
const FPOS={C:[0,-1.2],P:[0,18.4],'1B':[14.5,26],'2B':[8,36],SS:[-8.5,35],'3B':[-14.5,26],LF:[-29,74],CF:[0,88],RF:[29,74]};
const FNAME={C:'포수',P:'투수','1B':'1루수','2B':'2루수',SS:'유격수','3B':'3루수',LF:'좌익수',CF:'중견수',RF:'우익수'};
function fielders(g,ft0){
  const ft=ft0??1-g.half,t=g.t[ft],tm=G.teams[t],m={};
  tm.lu.forEach((x,k)=>{const id=(g.lu[ft]&&g.lu[ft][k])??x.id;if(x.pos!=='DH'&&G.P[id])m[x.pos]=G.P[id]});   // 대타·대주자로 바뀐 선수 기준
  m.P=G.P[g.cur[ft].id];
  for(const k in FPOS)if(!m[k])m[k]=m.P;
  return m;
}

// ---- 포수(정면, 웅크림) 24x18
function catcherSprite(p){
  const k='ct'+p.id+':'+p.t;if(SPC[k])return SPC[k];
  const c=canv(24,20),x=c.getContext('2d'),T=tcol(p),O='#2a1d14';
  x.drawImage(avC(p),0,0,20,14,2,0,20,14);
  x.fillStyle='#333a';x.fillRect(6,6,12,7);x.fillStyle=O;x.fillRect(3,13,18,7);x.fillStyle='#3a3f55';x.fillRect(4,13,16,5);
  x.fillStyle=T.c1;x.fillRect(4,17,16,1);x.fillStyle=O;x.fillRect(16,9,7,7);x.fillStyle='#9b6331';x.fillRect(17,10,5,5);
  return SPC[k]=c;
}
// ---- 타자(정면, 배트 든 모습) 28x26 : 투구 카메라에서 먼 곳에 서 있는 상대 타자
function batterFront(p,swing){
  const k='bfr'+p.id+':'+p.t+(swing?1:0);if(SPC[k])return SPC[k];
  const c=canv(34,26),x=c.getContext('2d'),O='#2a1d14';
  x.drawImage(avC(p),0,0,20,24,7,2,20,24);
  if(!swing){line2(x,O,9,16,3,0,3);line2(x,'#d7a463',9,16,4,1,2)}
  else{line2(x,O,14,17,33,15,3);line2(x,'#d7a463',14,17,32,15,2)}
  return SPC[k]=c;
}
