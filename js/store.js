// 결제·광고·동의 창구 St. 아래는 웹용 기본값(앱 전용 기능 막음)이고, 앱에서는 St.init이 실제 구현으로 덮어쓴다
var RST_MS=3000;
var INTER_N=3;   // 전면 광고는 경기가 진행된 ⏩ 이만큼에 한 번(횟수는 계정 공통 SAVE+'_ic', 앱을 다시 켜도 이어짐)   // 구매 복원: 승인 콜백이 늦게 올 수 있어 이만큼 기다린 뒤 '없음'으로 안내
const St={
  native:!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()),
  buy(id){toast('앱에서 구매할 수 있어요');render()},
  price(id){return null},
  ios:!!(window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios'),
  init(){},restore(){},consent(){},reward(onOk){},inter(){},privacyForm(){}
};
// 아이폰 앱은 화면 끝까지 쓰고, 카메라 구멍·홈 막대 자리는 index.html의 env(safe-area-inset-*) 여백으로 비운다
if(St.ios)document.querySelector('meta[name=viewport]').content+=',viewport-fit=cover';
// 광고 ID: 모두 법인 AdMob 계정의 진짜 ID (APP 앱 · RW 보상형 · IN 전면)
const AD_APP='ca-app-pub-2453797707827134~9661554246',AD_RW='ca-app-pub-2453797707827134/9984667070',AD_IN='ca-app-pub-2453797707827134/5722309233';
const IOS_APP='ca-app-pub-2453797707827134~8792673204',IOS_RW='ca-app-pub-2453797707827134/7663745163',IOS_IN='ca-app-pub-2453797707827134/8601101517';
// 앱: deviceready 뒤 St.init이 결제 플러그인(cordova-plugin-purchase, 구글 결제·애플 인앱결제)을 연결해 St의 웹 기본값을 덮어쓴다
// 광고: 나이를 알기 전에는 AdMob을 초기화하지 않는다(미성년 태그가 초기화 때 정해지므로). deviceready에 나이가 있으면 바로, 없으면 나이 답(d.age → St.consent) 때 초기화한다
function adsInit(){
  const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.AdMob;if(!A)return;
  let busyAt=0,pend=null,up=null;
  const busy=()=>Date.now()-busyAt<60000;   // 보상형·전면 공용. 60초 넘게 안 끝나면 풀어 준다(멈춘 광고가 세션 내내 막지 않게)
  const ready=()=>up||(up=Promise.resolve(A.initialize({tagForChildDirectedTreatment:false,tagForUnderAgeOfConsent:isU14()})).catch(()=>{}));
  A.addListener('onRewardedVideoAdReward',()=>{const f=pend;pend=null;if(f)f()});   // 보상은 이 이벤트로만. 그냥 닫으면 안 줌
  const fail=()=>{if(!busyAt)return;busyAt=0;pend=null;toast('광고를 불러오지 못했어요');render()};
  A.addListener('onRewardedVideoAdDismissed',()=>{busyAt=0});   // 끝까지 안 보고 닫으면 showRewardVideoAd가 끝나지 않으므로 여기서 풀어 준다
  A.addListener('onRewardedVideoAdFailedToShow',fail);
  for(const k of ['onRewardedVideoAd','interstitialAd']){   // 광고 소리와 게임 음악이 겹치지 않게(아이폰은 광고 중에도 document.hidden이 그대로일 수 있음)
    A.addListener(k+'Showed',()=>{if(AC)AC.suspend().catch(()=>{})});A.addListener(k+'Dismissed',acOn)}
  St.reward=onOk=>{
    if(noAds()){onOk();return}
    if(busy())return;busyAt=Date.now();pend=onOk;
    (async()=>{try{await ready();await A.prepareRewardVideoAd({adId:St.ios?IOS_RW:AD_RW,npa:isU14()});await A.showRewardVideoAd();busyAt=0}catch(e){fail()}})()};
  St.inter=()=>{if(noAds()||busy())return;
    const k=SAVE+'_ic',c=(+localStorage.getItem(k)||0)+1;try{localStorage.setItem(k,c%INTER_N)}catch(e){}if(c<INTER_N)return;
    busyAt=Date.now();
    (async()=>{try{await ready();await A.prepareInterstitial({adId:St.ios?IOS_IN:AD_IN,npa:isU14()});await A.showInterstitial()}catch(e){}finally{busyAt=0}})()};
  St.privacyForm=()=>{Promise.resolve(A.showPrivacyOptionsForm()).catch(()=>{})};
  St.consent=async()=>{await ready();if(isU14())return;
    try{const i=await A.requestConsentInfo();if(i.isConsentFormAvailable&&i.status==='REQUIRED')await A.showConsentForm()}catch(e){}
    if(St.ios)try{if((await A.trackingAuthorizationStatus()).status==='notDetermined')await A.requestTrackingAuthorization()}catch(e){}};   // 아이폰 추적 허용 창(애플 필수). 거절해도 광고는 나옴
  if(localStorage.getItem(SAVE+'_age'))St.consent();   // 이미 나이·동의를 마친 기기: 매 실행마다 동의 상태 확인
}
let stInit=0;   // 두 번 이상 호출돼도 한 번만 실행
St.init=function(){
  if(!St.native||stInit)return;stInit=1;
  try{Capacitor.Plugins.App.addListener('backButton',()=>hwBack())}catch(e){}
  adsInit();
  const C=window.CdvPurchase;if(!C){console.log('CdvPurchase 없음');return}
  const {store,ProductType,Platform}=C,GP=St.ios?Platform.APPLE_APPSTORE:Platform.GOOGLE_PLAY;let rst=0;   // 구매 복원 진행 중(결과 토스트는 한 번만)
  const grant=()=>{if(!rst)return noAdGrant();rst=0;try{localStorage.setItem(NOAD_K,'1')}catch(e){}vQ();toast('광고 제거를 복원했어요')};   // 복원 중이면 일반 '완료' 토스트 대신 복원 토스트 하나만
  store.register([...GEM_PK.map(k=>({id:'gem_'+k[0],type:ProductType.CONSUMABLE,platform:GP})),{id:'no_ads',type:ProductType.NON_CONSUMABLE,platform:GP}]);
  store.when().approved(tx=>{const run=()=>{
    // 예비 파일 확인이 끝난 뒤에 지급한다. 먼저 넣으면 새 기록으로 보여 예비에 있던 다이아를 못 되돌린다
    // 거래 id가 전혀 없으면 중복 지급을 막을 수 없어 다이아는 주지 않는다(광고 제거는 여러 번 해도 같아서 허용)
    let hold=0;   // 지급 못 한 다이아는 verify·finish 하지 않아야 Play가 다시 보내 준다
    const tid=tx.transactionId||tx.purchaseId||(tx.nativePurchase&&tx.nativePurchase.purchaseToken);
    (tx.products||[]).forEach(p=>{const m=/^gem_(\d+)$/.exec(p.id);if(m){if(tid){if(!gemGrant(+m[1],tid))hold=1}else{hold=1;console.log('거래 id 없음: 다이아 지급 안 함')}}else if(p.id==='no_ads')grant()});
    render();if(!hold){const go=()=>tx.verify();if(typeof VT==='object'&&VT.ok)Promise.race([vNow(),new Promise(r=>setTimeout(r,3000))]).then(go);else go()}   // 예비 파일에도 적힌 뒤에 거래를 끝낸다(끝내면 스토어가 다시 안 보내 줌)
    };if(typeof VT==='object'&&!VT.done)Promise.race([VT.boot,new Promise(r=>setTimeout(r,5000))]).then(run);else run()
  }).verified(r=>r.finish());
  St.buy=id=>{const o=store.get(id,GP)?.getOffer();if(o)o.order().then(e=>{if(e&&e.code!==(C.ErrorCode||{}).PAYMENT_CANCELLED){toast('결제를 완료하지 못했어요');render()}}).catch(()=>{toast('결제를 완료하지 못했어요');render()});else toast('지금은 구매할 수 없어요')};
  St.price=id=>store.get(id)?.pricing?.price||null;
  St.restore=()=>{rst=1;return store.restorePurchases().then(()=>{
    if(!rst)return;   // 승인 콜백이 먼저 와서 이미 안내함
    if(store.owned('no_ads')||noAds())grant()
    else return new Promise(r=>setTimeout(r,RST_MS)).then(()=>{if(rst){rst=0;toast('복원할 구매가 없어요')}})},
    ()=>{rst=0;toast('복원하지 못했어요')}).then(render)};
  return store.initialize([GP]).then(()=>{if(store.owned('no_ads')&&!noAds())noAdGrant();render()});
};
if(St.native){document.addEventListener('deviceready',()=>St.init())}
