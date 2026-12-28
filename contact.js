(()=>{
const SB='https://edbxwmcqjlmstjnunuav.supabase.co',KEY='sb_publishable_DmH7Fs9kcnmO-ETlmQl4JQ_ebudTduc',CD='pxbContactAt',$=i=>document.getElementById(i);
const ver=(new URLSearchParams(location.search).get('v')||'').slice(0,20),ua=navigator.userAgent.slice(0,300);
$('info').textContent='함께 보내는 정보: 게임 버전·회원번호 '+(ver||'알 수 없음')+' · 기기 '+ua.slice(0,60);   // textContent라 버전 문자열은 그대로 글자로만 나옴
const st=(t,bad)=>{$('st').textContent=t;$('st').className=bad?'bad':'ok'};
$('msg').addEventListener('input',()=>{$('cnt').textContent=$('msg').value.length+' / 2000'});
$('f').addEventListener('submit',async e=>{
  e.preventDefault();
  const msg=$('msg').value.trim(),mail=$('mail').value.trim();
  if(document.querySelector('[name=site]').value)return st('문의를 보냈어요. 답장은 적어 주신 메일로 드려요(메일을 안 적었으면 답장은 없어요).');   // 봇: 성공인 척, 전송 안 함
  if(msg.length<5||msg.length>2000)return st('내용을 5자 이상 2000자 이하로 적어 주세요.',1);
  if(mail&&(mail.length>100||!$('mail').checkValidity()))return st('이메일 주소를 확인해 주세요.',1);
  if(mail&&!$('age').checked)return st('이메일을 적으려면 만 14세 이상이어야 해요. 만 14세 미만이면 이메일을 비워 주세요.',1);
  const last=+localStorage.getItem(CD)||0;
  if(Math.abs(Date.now()-last)<60000)return st('잠시 뒤에 다시 보내 주세요. (60초에 한 번만 보낼 수 있어요)',1);
  $('go').disabled=true;
  try{
    const r=await fetch(SB+'/rest/v1/contact',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({cat:$('cat').value,msg,mail:mail||null,ver,ua})});
    if(!r.ok)throw 0;
    localStorage.setItem(CD,Date.now());$('f').reset();$('cnt').textContent='0 / 2000';
    st('문의를 보냈어요. 답장은 적어 주신 메일로 드려요(메일을 안 적었으면 답장은 없어요).');
  }catch(_){st('보내지 못했어요. 잠시 뒤 다시 시도해 주세요.',1)}
  $('go').disabled=false;
});
})();
