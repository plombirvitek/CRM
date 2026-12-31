/* Раздел «Премия»: годовая премия за сезон 2027. Пока видят только Виктор и Мякишева.
   Стоп-цены база отдаёт только администраторам, поэтому расчёт идёт прямо в браузере.
   Перед тем как открывать раздел менеджерам, расчёт нужно перенести в базу: стоп-цены им отдавать нельзя. */
(()=>{
const SEE=['u_hgT9ICEs5lsbeakc9Uzojg','u_myakisheva'];
const HEADS=['Жукашев Абай','Бурковский Николай','Екатеринский Вячеслав'];
const YEAR='2027',NDS=1.16;
let pct=100,who='';
window.bonusOn=()=>SEE.includes(myUid)&&!isAgro()&&!isAcct()&&!isLite();

/* доля предоплаты до отгрузки; null — в сделке не указана */
function prepay(d){
  const q=d.quoteId&&byId(S.quotes,d.quoteId);
  if(q){const p=q.payEmpty===false?q.pct:(q.payEmpty||!nf(q.pct)?100:qCalc(q).pct);return qPayEff(q,nf(p))}
  return d.prepayPct==null||d.prepayPct===''?null:nf(d.prepayPct);
}
/* стоп-цена для премии: от 70% предоплаты — уровень 100%, от 30% — уровень 50%, ниже — уровень 0% */
const level=p=>p>=70?0:p>=30?1:3;
function deal(d){
  const p=prepay(d),lv=level(p==null?100:p),items=(Array.isArray(d.items)?d.items:[]).filter(i=>i.name&&nf(i.qty));
  let sum=0,margin=0;const rows=items.map(i=>{const qty=nf(i.qty),price=nf(i.price),it=prFind(i.name),stop=it?prStopOf(it,lv):0;
    const m=stop?Math.max(0,price-stop)*qty/NDS:0;sum+=qty*price;margin+=m;
    return {name:i.name,qty,unit:i.unit||'л',price,stop,margin:m,note:!it?'нет в прайсе, не посчитано':!stop?'нет стоп-цены, не посчитано':price<=stop?'не выше стоп-цены, премия 0':''}});
  return {d,p,rows,sum:sum||nf(d.amount),margin,miss:!items.length||rows.some(r=>!r.stop),done:d.stage==='ship'||d.stage==='paid'};
}
const headOf=m=>HEADS.find(h=>h!==m&&(teamList(h)||[]).includes(m))||'';
function calc(){
  const list=S.deals.filter(d=>d.manager&&(d.stage==='contract'||((d.stage==='ship'||d.stage==='paid')&&String(d.shipDate||'').slice(0,4)===YEAR))).map(deal);
  const M={},get=m=>M[m]||(M[m]={m,head:HEADS.includes(m),deals:[],sum:0,own:0,team:0,teamRows:{},wait:0});
  for(const x of list){const m=x.d.manager,r=get(m),rate=r.head?.2:.17,h=headOf(m);x.bonus=x.margin*rate;r.deals.push(x);
    if(!x.done){r.wait+=x.bonus;continue}
    r.sum+=x.sum;r.own+=x.bonus;
    if(h){const H=get(h),b=x.margin*.03;H.team+=b;H.teamRows[m]=(H.teamRows[m]||0)+b}}
  return Object.values(M).sort((a,b)=>b.own+b.team-a.own-a.team||a.m.localeCompare(b.m,'ru'));
}
const t=n=>Math.round(n).toLocaleString('ru-RU'),T=n=>t(n)+' ₸';
const total=rows=>rows.reduce((s,r)=>s+r.own+r.team,0);
const pick=()=>{const all=calc(),m=viewAs||who;return {all,m,one:m?all.find(r=>r.m===m)||{m,head:HEADS.includes(m),deals:[],sum:0,own:0,team:0,teamRows:{},wait:0}:null}};
/* Сбор дебиторки сезона 2026 на конец года. Оплаты с датой после 31.12 в него не входят;
   поступившие с 1 января по последний день февраля доплачиваются отдельно. Оплаты без даты — до конца года. */
const DZ_YEAR=2026;
let DZ=null,dzAt=0,dzBusy=false;
function dzLoad(){
  if(dzBusy||Date.now()-dzAt<60000)return;dzBusy=true;
  Promise.all(['dz/managers','dz/contractors'].map(c=>db.collection(c).get().then(s=>s.docs.map(x=>x.data()||{}))))
    .then(([m,c])=>{DZ={m,c}}).catch(e=>console.error(e)).finally(()=>{dzBusy=false;dzAt=Date.now();if(tab==='bonus')render()});
}
function dzStat(m){
  const cs=DZ.c.filter(c=>c.manager===m.name),end=`${DZ_YEAR}-12-31`,mar=`${DZ_YEAR+1}-03-01`;
  let debt=0,after=0,late=0;
  for(const c of cs){debt+=(c.start||0)-(c.paid||0);for(const p of c.pays||[])if(p.d>end){after+=p.s;if(p.d<mar)late+=p.s}}
  const real=m.realized||0,paid=real-debt-after;
  return {name:m.name,real,paid,late,pct:real>0?paid/real*100:0,latePct:real>0?late/real*100:0};
}
function dzPanel(one){
  dzLoad();
  if(!DZ)return '';
  const rows=DZ.m.filter(m=>m.realized>0&&!m.fired&&(!one||m.name===one)).map(dzStat).sort((a,b)=>b.pct-a.pct);
  if(!rows.length)return '';
  const pc=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%';
  return `<div class="panel" style="margin-top:14px"><h3>Сбор дебиторки за ${DZ_YEAR} год</h3>${table(['Менеджер','Реализовано','Оплачено на 31.12','% на 31.12','Доплачено с 1.01 до 1.03'],rows.map(r=>`<tr><td><b>${esc(r.name)}</b></td><td class="r">${money(r.real)}</td><td class="r">${money(r.paid)}</td><td class="r"><b>${pc(r.pct)}</b></td><td class="r">${r.late?`${money(r.late)} (+${pc(r.latePct)})`:'—'}</td></tr>`).join(''))}<p class="muted" style="margin:8px 0 0">Даты поступления вносятся на странице «Остатки и долги». Оплаты без даты считаются поступившими до конца года.</p></div>`;
}
/* строка на «Сводке» */
window.bonusChip=()=>{
  if(!bonusOn()||!prItems().length)return '';
  const all=calc(),r=viewAs&&all.find(x=>x.m===viewAs),v=viewAs?(r?r.own+r.team:0):total(all);
  return `<button type="button" class="pl btn bonus-chip" data-tab="bonus" style="background:#ffc24d;color:#2a1118;font-weight:700">Премия ${YEAR}: ${T(v)} →</button>`;
};
const kpi=(l,v,s,id)=>`<div class="panel kpi"><h3>${l}</h3><div class="v"${id?` id="${id}"`:''}>${v}</div><div class="s">${s}</div></div>`;
const table=(head,rows)=>`<div class="tbl"><table><thead><tr>${head.map((h,i)=>`<th${i?' class="r"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
window.vBonus=()=>{
  if(!prItems().length)return '<div class="empty">Загружаю прайс…</div>';
  const {all,m,one}=pick(),accr=one?one.own+one.team:total(all);
  const names=[...new Set(all.map(r=>r.m).concat(viewAs?[viewAs]:[]))];
  let h=`<div class="spread" style="margin-bottom:14px"><h2 style="margin:0">Премия за ${YEAR} год</h2><select id="bn-who" aria-label="Чья премия"${viewAs?' disabled':''}><option value="">Все менеджеры</option>${names.map(n=>`<option${n===m?' selected':''}>${esc(n)}</option>`).join('')}</select></div>
  <div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">${kpi('Начислено',T(accr),'по отгруженным и оплаченным сделкам')}${kpi('К выплате',T(accr*pct/100),`<label for="bn-pct">если собрано <b id="bn-pv">${pct}%</b> дебиторки</label><input id="bn-pct" type="range" min="0" max="100" value="${pct}" data-accr="${accr}" style="width:100%;accent-color:var(--accent)">`,'bn-pay')}${kpi('Продано',money(one?one.sum:all.reduce((s,r)=>s+r.sum,0)),one&&one.wait?`после отгрузки договоров добавится ${T(one.wait)}`:`сезон ${YEAR}`)}</div>`;
  if(!one){
    const rows=all.map(r=>`<tr class="click" data-act="bn-who" data-arg="${esc(r.m)}"><td><b>${esc(r.m)}</b>${r.head?' <span class="chip">руководитель</span>':''}</td><td class="r">${money(r.sum)}</td><td class="r">${T(r.own)}</td><td class="r">${r.head?T(r.team):'—'}</td><td class="r"><b>${T(r.own+r.team)}</b></td><td class="r">${r.wait?T(r.wait):'—'}</td></tr>`).join('');
    h+=`<div class="panel"><h3>По менеджерам</h3>${all.length?table(['Менеджер','Продано','Свои продажи','3% с команды','Начислено','Ждёт отгрузки'],rows):'<p class="muted">Пока нет ни договоров, ни отгрузок сезона.</p>'}</div>`;
  }else{
    const rate=one.head?20:17;
    const rows=one.deals.map(x=>`<tr><td><b>${esc(x.d.client||x.d.title||'Без клиента')}</b>${x.done?'':' <span class="chip warn">договор, не отгружено</span>'}<div class="muted" style="font-size:12.5px">${x.rows.map(r=>`${esc(r.name)}, ${t(r.qty)} ${esc(r.unit)} по ${t(r.price)} ₸${r.note?` <span style="color:var(--bad)">(${r.note})</span>`:''}`).join('<br>')||'в сделке нет препаратов, не посчитано'}</div></td><td class="r">${x.p==null?'<span class="chip warn">не указана, взята 100%</span>':Math.round(x.p)+'%'}</td><td class="r">${money(x.sum)}</td><td class="r"><b>${T(x.bonus)}</b></td></tr>`).join('');
    h+=`<div class="panel"><h3>Свои сделки, ${rate}% маржи без НДС</h3>${one.deals.length?table(['Хозяйство и препараты','Предоплата','Продано','Премия'],rows):'<p class="muted">Договоров и отгрузок сезона пока нет.</p>'}</div>`;
    if(one.head){const tr=Object.entries(one.teamRows).map(([n,v])=>`<tr><td>${esc(n)}</td><td class="r"><b>${T(v)}</b></td></tr>`).join('');
      h+=`<div class="panel" style="margin-top:14px"><h3>3% с продаж команды</h3>${tr?table(['Менеджер','Начислено'],tr):'<p class="muted">У команды пока нет отгрузок сезона.</p>'}</div>`}
  }
  return h+dzPanel(m)+`<p class="muted" style="margin-top:12px;max-width:80ch">Маржа: фактическая цена минус стоп-цена, без НДС. Стоп-цена зависит от предоплаты до отгрузки: от 70% по прайсу для 100%, от 30% уровень 50%, ниже уровень 0%. Процент сбора пока выбирается ползунком: дебиторки за ${YEAR} год в базе ещё нет. Долг, погашенный после 31 декабря и до 1 марта, доплачивается с тем же процентом. Квартальные бонусы добавим позже.</p>`;
};
document.addEventListener('input',e=>{if(e.target.id!=='bn-pct')return;pct=+e.target.value;$('#bn-pv').textContent=pct+'%';$('#bn-pay').textContent=T(+e.target.dataset.accr*pct/100)});
document.addEventListener('change',e=>{if(e.target.id!=='bn-who')return;who=e.target.value;e.target.blur();render()});
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('[data-act="bn-who"]');if(r){who=r.dataset.arg;render();scrollTo(0,0)}});
})();
