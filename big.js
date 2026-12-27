/* Крупный шрифт для отдельных сотрудников. Кому включён — список BIG (идентификатор из таблицы profiles).
   Страница целиком увеличивается (zoom), а самые мелкие подписи сначала поднимаются до 14px.
   Печатные формы (КП, заявка, путевой лист, PDF) не меняются. */
(()=>{
const BIG=['u_DwxWJgsbFM85c9jjFs1SdQ' /* Бурковский Николай */];
const MIN=14,SKIP=/qdoc|docwrap|\.doc\b|\.pg\b|pdfroot|leaflet/;
const CSS=`
html.big{--bz:1.3}
@media(max-width:700px){html.big{--bz:1.15}}
html.big :is(.wrap,.sheet,.dp,dialog.addd,#toast){zoom:var(--bz)}
html.big body{line-height:1.5}
@media print{html.big :is(.wrap,.sheet,.dp,dialog.addd,#toast){zoom:1}}
html.big .muted,html.big small{color:color-mix(in srgb,var(--ink) 82%,var(--bg))}
html.big input,html.big select,html.big textarea{border-color:color-mix(in srgb,var(--ink) 45%,var(--bg))}
html.big #npanel{max-height:55vh;width:min(380px,calc((100vw - 32px)/var(--bz)))}
html.big .pan{max-height:calc((100vh - 24px)/var(--bz))}
html.big .wrap .tbl{max-height:none}
html.big .dp{width:min(560px,calc(100vw/var(--bz)))!important}
html.big dialog.addd{width:min(520px,calc((100vw - 24px)/var(--bz)))}
/* карта: координаты щелчка считаются без увеличения */
html.big #rmap{zoom:calc(1/var(--bz))}
`;
let made=false;
function build(){
  /* только экраны CRM: печатные формы и заготовки PDF остаются как есть; :where не меняет старшинство правил */
  const R=['.wrap','.sheet','.dp','dialog.addd','#toast'],D=['.qdoc','.docwrap','.doc','.pg','#q-docwrap','#pp_wrap','#pdfroot','#rmap'];
  let s=CSS;const N=`:where(${R},${R.map(x=>x+' *')}):not(:where(${D.map(x=>x+' *')}))`;
  /* мелкие размеры из таблиц стилей страницы */
  for(const sh of document.styleSheets){
    if(sh.href||(sh.ownerNode&&sh.ownerNode.id==='docCss'))continue;
    let rs;try{rs=sh.cssRules}catch(e){continue}
    for(const r of rs){const f=r.style&&parseFloat(r.style.fontSize);if(!f||!/px$/.test(r.style.fontSize)||f>=MIN||SKIP.test(r.selectorText))continue;
      s+=r.selectorText.split(',').map(x=>{const[a,b]=x.trim().split('::');return'html.big '+a+N+(b?'::'+b:'')}).join()+`{font-size:${MIN}px}\n`}
  }
  /* и заданные прямо в разметке */
  for(let p=9;p<MIN;p+=.5)s+=`html.big [style*="font-size:${p}px"]${N}{font-size:${MIN}px!important}\n`;
  s+=`html.big .wrap small${N}{font-size:${MIN}px}\n`;
  const e=document.createElement('style');e.id='bigCss';e.textContent=s;document.head.appendChild(e);made=true;
}
window.bigSet=on=>{on=!!on;if(on&&!made)build();document.documentElement.classList.toggle('big',on)};
window.bigFor=uid=>{const on=BIG.includes(uid);try{on?localStorage.setItem('crm_big','1'):localStorage.removeItem('crm_big')}catch(e){}bigSet(on);return on};
window.bigHas=uid=>BIG.includes(uid);
/* до ответа сервера берём прошлое значение, чтобы страница не прыгала */
document.addEventListener('DOMContentLoaded',()=>{try{if(localStorage.getItem('crm_big')&&localStorage.getItem('crm_sb_session'))bigSet(true)}catch(e){}});
})();
