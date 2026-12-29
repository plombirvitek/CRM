/* «Агроном, ИИ»: чат сбоку от заявки на КП (на телефоне — во весь экран).
   Отвечает серверная функция agronom (supabase/functions/agronom): она знает каталог и базу знаний и сама проверяет, кому открыт доступ.
   Кому показана кнопка — список AGRO_AI (идентификатор из таблицы profiles); тот же список ALLOW есть в функции.
   Наружу уходят вопрос, подразделение и препараты заявки. Название хозяйства, цены и суммы не отправляются. */
const AGRO_AI=['u_hgT9ICEs5lsbeakc9Uzojg' /* Виктор */];
window.agOn=()=>AGRO_AI.includes(myUid)&&!viewAs;
(()=>{
const KEY='crm_agronom',EX=['Программа на яровую пшеницу, 1000 га, СКО','Чем убрать овсюг в пшенице и можно ли смешать с 2,4-Д?','Что можно сеять после Арбалета?','Чем защитить рапс от капустной моли?'];
let M=[],busy=false,t0=0,tick=0;
try{M=JSON.parse(sessionStorage.getItem(KEY))||[]}catch(e){}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(M.slice(-40)))}catch(e){}};
const num=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:3}).format(n||0);
const css=`
.agp{position:fixed;top:0;right:0;bottom:0;z-index:25;width:min(460px,100vw);display:flex;flex-direction:column;background:var(--surface);color:var(--ink);border-left:1px solid var(--line);box-shadow:-10px 0 30px rgba(0,0,0,.18);font-size:15px;line-height:1.45}
.agp[hidden]{display:none}
.agp header{display:flex;align-items:flex-start;gap:8px;padding:14px 16px;border-bottom:1px solid var(--line)}
.agp header>div{flex:1;min-width:0}.agp h2{margin:0;font-size:20px;line-height:1.2}
.agp .ag-ctx{font-size:13px;color:var(--muted);margin-top:2px;overflow-wrap:anywhere}
.agp .ag-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain}
.agp .ag-q{align-self:flex-end;max-width:85%;background:var(--accent-soft);border-radius:14px 14px 4px 14px;padding:9px 13px;white-space:pre-wrap;overflow-wrap:anywhere}
.agp .ag-a{overflow-wrap:anywhere}.agp .ag-a p{margin:0 0 8px;white-space:pre-line}
.agp .ag-err{color:var(--bad);background:var(--bad-soft);border-radius:10px;padding:10px 12px}
.agp .ag-v{border:1px solid var(--line);border-radius:12px;padding:12px;margin:10px 0}
.agp .ag-v h3{margin:0;font-size:16px}.agp .ag-v ul{list-style:none;margin:8px 0;padding:0}
.agp .ag-v li{padding:8px 0;border-top:1px solid var(--line)}
.agp .ag-v li div{display:flex;justify-content:space-between;gap:10px}.agp .ag-v li b{font-weight:650}
.agp .ag-v li .r{white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
.agp small{font-size:13px;color:var(--muted);line-height:1.35;display:block}.agp small.w{color:var(--bad)}
.agp .ag-r{background:var(--warn-soft);border-radius:10px;padding:10px 12px;margin:10px 0}.agp .ag-r ul{margin:4px 0 0;padding-left:18px}
.agp .ag-b{display:flex;flex-wrap:wrap;gap:8px}
.agp .ag-ex{display:flex;flex-direction:column;gap:8px;align-items:stretch}.agp .ag-ex .btn{text-align:left;justify-content:flex-start;white-space:normal}
.agp form{display:flex;gap:8px;align-items:flex-end;padding:12px 16px 6px;border-top:1px solid var(--line)}
.agp textarea{flex:1;min-width:0;resize:none;font:inherit;font-size:16px;max-height:140px;border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:var(--surface);color:var(--ink)}
.agp .ag-f{padding:0 16px max(12px,env(safe-area-inset-bottom,0px))}
@media(min-width:1100px){body.ag-open #modal{right:460px}}
@media(max-width:600px){.agp{border:0}}
@media print{.agp{display:none}}`;
let P;
function build(){
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  P=document.createElement('aside');P.className='dp agp';P.hidden=true;P.setAttribute('aria-label','Агроном, ИИ');
  P.innerHTML=`<header><div><h2>Агроном, ИИ</h2><div class="ag-ctx"></div></div><button type="button" class="btn sm" data-ag="new">Новый разговор</button><button type="button" class="x" data-ag="close" aria-label="Закрыть">×</button></header>
  <div class="ag-log" aria-live="polite"></div>
  <form><textarea rows="2" maxlength="4000" aria-label="Вопрос агроному" placeholder="Спросите про препарат, норму, смесь"></textarea><button class="btn pri">Спросить</button></form>
  <small class="ag-f">ИИ может ошибаться. Программу для клиента проверяет агроном.</small>`;
  document.body.appendChild(P);
  P.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const t=P.querySelector('textarea');if(ask(t.value))t.value=''});
  P.querySelector('textarea').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();P.querySelector('form').requestSubmit()}});
  P.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
}
const quote=()=>QW&&$('#qf')?qRead():null;
/* что уходит вместе с вопросом: без клиента, цен и сумм */
function context(){
  const q=quote();if(!q)return '';
  const it=q.items.filter(i=>i.name).map(i=>i.name+(i.qty?' '+i.qty+' '+(i.unit||''):''));
  return [q.dept&&'подразделение '+q.dept,it.length&&'уже в заявке: '+it.join('; ')].filter(Boolean).join('. ');
}
function paintCtx(){const q=quote();P.querySelector('.ag-ctx').textContent=q?'К заявке № '+(q.num||'')+(q.client?', '+q.client:''):'Отвечает по нашему каталогу и базе знаний'}
const para=t=>String(t||'').split(/\n{2,}/).map(x=>`<p>${esc(x.trim())}</p>`).join('');
const rate=i=>num(i.rate)+' '+i.unit,vol=i=>i.qty?num(i.qty)+' '+i.unit.split('/')[0]:'';
function answer(m,n){
  const a=m.a;
  return `<div class="ag-a">${para(a.reply)}${a.variants.map((v,k)=>`<section class="ag-v"><h3>${esc(v.title)}</h3>${v.summary?`<small>${esc(v.summary)}</small>`:''}<ul>${v.items.map(i=>`<li><div><span><b>${esc(i.name.split(',')[0])}</b> (${esc(i.active)})</span><span class="r">${esc(rate(i))}${vol(i)?`<br><b>${esc(vol(i))}</b>`:''}</span></div><small>${esc([i.phase,i.note].filter(Boolean).join('. '))}</small>${i.warn?`<small class="w">⚠ ${esc(i.warn)}</small>`:''}</li>`).join('')}</ul><div class="ag-b"><button type="button" class="btn sm pri" data-ag="add" data-n="${n}" data-k="${k}">Добавить в заявку</button></div></section>`).join('')}${a.risks.length?`<div class="ag-r"><b>Где можно ошибиться</b><ul>${a.risks.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`:''}<div class="ag-b" style="align-items:center"><button type="button" class="btn sm" data-ag="copy" data-n="${n}">Скопировать</button><small>${a.check?'Покажите агроному до отправки клиенту. ':''}Ответ стоил $${a.usd.toFixed(3).replace('.',',')}</small></div></div>`;
}
function paint(){
  paintCtx();const L=P.querySelector('.ag-log');
  L.innerHTML=(M.length?'':`<div class="ag-ex"><span>Назовите культуру, площадь и область или спросите про препарат. Например:</span>${EX.map(x=>`<button type="button" class="btn" data-ag="ex">${esc(x)}</button>`).join('')}</div>`)
    +M.map((m,n)=>m.role==='user'?`<div class="ag-q">${esc(m.text)}</div>`:answer(m,n)).join('')
    +(busy?'<div class="muted ag-wait"></div>':'')+(paint.err?`<div class="ag-err" role="alert">${esc(paint.err)} <button type="button" class="btn sm" data-ag="retry">Повторить</button></div>`:'');
  P.querySelector('form .btn').disabled=busy;wait();
  const last=L.lastElementChild;if(last&&M.length)last.scrollIntoView({block:busy||paint.err?'end':'start'});
}
function wait(){const w=P.querySelector('.ag-wait');if(!w)return;const s=Math.round((Date.now()-t0)/1000);w.textContent=(s<8?'Смотрю каталог и регистрации…':s<25?'Подбираю препараты, проверяю смеси и последействие…':'Считаю программу, это может занять до двух минут…')+' '+s+' с'}
/* ответ обычным текстом: для истории разговора и для «Скопировать» */
const plain=a=>[a.reply].concat(a.variants.map(v=>v.title+(v.summary?': '+v.summary:'')+'\n'+v.items.map(i=>`- ${i.name.split(',')[0]} (${i.active}) ${rate(i)}${vol(i)?', всего '+vol(i):''}${i.phase?'; '+i.phase:''}${i.note?'; '+i.note:''}`).join('\n'))).concat(a.risks.length?'Где можно ошибиться:\n'+a.risks.map(r=>'- '+r).join('\n'):[]).join('\n\n');
function ask(t){t=String(t||'').trim();if(!t||busy)return false;M.push({role:'user',text:t});save();run();return true}
async function run(){
  busy=window.agBusy=true;paint.err='';t0=Date.now();tick=setInterval(wait,1000);const my=M;paint();
  try{
    const user=await window.claude.use('user');
    const a=await user.agronom({messages:my.map(m=>({role:m.role,text:m.a?plain(m.a):m.text})),context:context()});
    if(my===M){M.push({role:'assistant',a});save()}
  }catch(e){if(my===M)paint.err=e.message||'Не получилось'}
  if(my!==M)return;
  clearInterval(tick);busy=window.agBusy=false;paint();
}
/* препараты варианта — в открытую заявку; если её нет, создаём новую */
function add(v){
  const sum=new Map();
  v.items.forEach(i=>{const u=i.unit.split('/')[0],s=sum.get(i.name)||{name:i.name,unit:u,qty:0};s.qty+=i.qty||0;sum.set(i.name,s)});
  const q=quote(),t=q&&q.ptype||'farm',pct=q?qPct():100;
  const items=[...sum.values()].map(s=>({name:s.name,unit:s.unit,qty:s.qty?String(Math.round(s.qty*100)/100):'',price:String(prPrice(s.name,t,pct)||''),date:''}));
  if(q){
    const have=QW.items.filter(i=>i.name||i.qty||i.price),names=new Set(have.map(i=>i.name)),fresh=items.filter(i=>!names.has(i.name));
    const d=(have[have.length-1]||{}).date||'';QW.items=have.concat(fresh.map(i=>({...i,date:d})));qRows();qUpd();
    const skip=items.length-fresh.length;toast('Добавлено в заявку: '+fresh.length+(skip?'. Уже были: '+skip:''));
  }else{qEdit(null,{items});toast('Новая заявка: '+items.length+' поз. Впишите контрагента')}
  if(innerWidth<1100)close();else paintCtx();
}
function open(){if(!P)build();P.hidden=false;document.body.classList.add('ag-open');paint();if(innerWidth>700)P.querySelector('textarea').focus()}
function close(){P.hidden=true;document.body.classList.remove('ag-open');const b=$('#qf [data-ag=open]')||$('#agBtn');if(b)b.focus()}
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-ag]');if(!b)return;const a=b.dataset.ag,m=M[+b.dataset.n];
  if(a==='open')open();
  else if(a==='close')close();
  else if(a==='ex')ask(b.textContent);
  else if(a==='retry')run();
  else if(a==='new'){clearInterval(tick);busy=window.agBusy=false;paint.err='';M=[];save();paint();P.querySelector('textarea').focus()}
  else if(a==='add')add(m.a.variants[+b.dataset.k]);
  else if(a==='copy'){try{await navigator.clipboard.writeText(plain(m.a));toast('Скопировано')}catch(x){toast('Браузер не дал скопировать')}}
});
/* другая заявка открылась или закрылась — обновить подпись */
new MutationObserver(()=>{if(P&&!P.hidden)paintCtx()}).observe($('#modal'),{childList:true,attributes:true,attributeFilter:['hidden']});
})();
