// ---- hero kayıp rakamı: hesaplayıcıya canlı bağlı ----
let heroAnimating=true;
const heroEl=document.getElementById('heroLoss');

// ---- tasarruf hesaplayıcı ----
const presets={
  klinik:{workLabel:'Aylık restoratif vaka', work:[20,500,10,120], rpt:10, cost:[100,1000,25,500]},
  lab:{workLabel:'Aylık üretim adedi',      work:[100,2000,25,300], rpt:8,  cost:[50,600,25,200]}
};
const $=id=>document.getElementById(id);
const rWork=$('rWork'), rRpt=$('rRpt'), rCost=$('rCost');
const fmt=n=>'$'+Math.round(n).toLocaleString('tr-TR');
function paint(r){ const p=(r.value-r.min)/(r.max-r.min)*100; r.style.setProperty('--p',p+'%'); }
function calc(){
  const yearly=rWork.value*12;
  const now=yearly*(rRpt.value/100)*rCost.value;
  const target=yearly*0.03*rCost.value;
  const save=Math.max(0, now-target);
  $('vWork').textContent=Number(rWork.value).toLocaleString('tr-TR');
  $('vRpt').textContent='%'+rRpt.value;
  $('vCost').textContent=fmt(rCost.value);
  $('oNow').textContent='−'+fmt(now);
  $('oT').textContent='−'+fmt(Math.min(now,target));
  $('oSave').textContent = (rRpt.value<=3) ? 'Zaten hedef banttasınız 👏' : '+'+fmt(save);
  [rWork,rRpt,rCost].forEach(paint);
  window._curLoss=now;
  if(!heroAnimating) heroEl.textContent=fmt(now);   // başlıktaki büyük rakamı canlı güncelle
}
[rWork,rRpt,rCost].forEach(r=>r.addEventListener('input',()=>{heroAnimating=false;calc();}));
// detay sayfasından gelen kalem-kalem maliyet: önce URL (?rc=), sonra localStorage
try{
  let v=0;
  const rc=new URLSearchParams(location.search).get('rc');
  if(rc && +rc>0) v=+rc;
  else { const ls=+localStorage.getItem('mash_remake_cost'); if(ls>0) v=ls; }
  if(v>0){ rCost.step=1; rCost.max=Math.max(Number(rCost.max), v); rCost.value=v; }
}catch(_){}
document.querySelectorAll('#segMode button').forEach(b=>{
  b.addEventListener('click',()=>{
    document.querySelectorAll('#segMode button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    const p=presets[b.dataset.mode];
    $('lWork').textContent=p.workLabel;
    rWork.min=p.work[0]; rWork.max=p.work[1]; rWork.step=p.work[2]; rWork.value=p.work[3];
    rRpt.value=p.rpt;
    rCost.min=p.cost[0]; rCost.max=p.cost[1]; rCost.step=p.cost[2]; rCost.value=p.cost[3];
    calc();
  });
});
calc();
// giriş animasyonu: 0 → mevcut kayıp (sonra canlı güncellemeye bırakır)
(function(){ let s=null; const tgt=window._curLoss||0;
  function a(ts){ if(!heroAnimating) return; if(!s)s=ts; const p=Math.min((ts-s)/1500,1); const e=1-Math.pow(1-p,3);
    heroEl.textContent=fmt(tgt*e); if(p<1) requestAnimationFrame(a); else heroAnimating=false; }
  requestAnimationFrame(a);
})();
