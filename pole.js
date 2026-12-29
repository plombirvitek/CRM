/* Оформление «поле на закате»: общая шапка-картина и тема для всех страниц CRM.
   Кому включено (Виктор, менеджеры и руководители) — список POLE (идентификатор из таблицы profiles); у остальных этот файл ничего не меняет.
   Внизу страницы есть кнопка «Прежний вид». Печатные формы (КП, договор, путевой лист, PDF) не затрагиваются.
   Устройство: gate (кому) → CSS → картина → шапка → блоки разделов index.html (берут данные из её глобальных S, quarterStats и т.п.). */
(()=>{
const POLE=['u_hgT9ICEs5lsbeakc9Uzojg' /* Виктор */,
 /* менеджеры и руководители */'u_Kc7b2jwajv2x6gozRW9pvA','u_DwxWJgsbFM85c9jjFs1SdQ','u_6L34r1z_Um6IZ1Z77DAd5A','u_bzTiB6PUCHcHedMvBD6ZTw','u_39IVrASp4NjfURShmDb1eQ','u_l_2SsOyWwp9OPxOgs714dg','u_N1mRRDMzV2FoeLW9ulv_1g','u_wN8aim6j7HDRRNVqEUd3PQ','u_usmanov'];
const root=document.documentElement,q=s=>document.querySelector(s);
const PG=(/(plan|stock|waybill)\.html/.exec(location.pathname)||[])[1]||'index';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const on=()=>root.classList.contains('pole');
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ru=n=>Math.round(n).toLocaleString('ru-RU');
const word=(n,a,b,c)=>{const x=Math.abs(n)%100,y=x%10;return x>10&&x<20?c:y===1?a:y>1&&y<5?b:c};

/* ---------- тема ---------- */
const DOC=':not(:where(.qdoc,.qdoc *,.docwrap *,.doc,.doc *,.pg,.pg *,#q-docwrap *,#pp_wrap *,#pdfroot *,#rmap *,body>div[style*="-10000px"] *))';
const CSS=`
html.pole:root{--bg:#fff;--surface:#fff;--surface2:#f5ece8;--ink:#2a1118;--muted:#6d4a50;--line:#efe3de;--accent:#7c1a2e;--accent-ink:#fff;--accent-soft:#fbe3dc;--orange:#eaa02c;--inp:#fff9ec;
 --good:#24693f;--good-soft:#d9eedd;--warn:#7a4a00;--warn-soft:#ffe7b3;--bad:#a3202f;--bad-soft:#fadcd8;color-scheme:light;
 --f-body:"Wix Madefor Text","Segoe UI",Arial,sans-serif;--f-num:"Wix Madefor Display","Segoe UI",Arial,sans-serif;--f:var(--f-body);--e-out:cubic-bezier(.23,1,.32,1);--pad:max(clamp(16px,3.4vw,52px),(100% - 1760px)/2)}
/* печатные формы и заготовки PDF (их страница добавляет прямо в body) остаются в прежних цветах */
html.pole :is(#pp_wrap,.qdoc,.docwrap,.pg,body>div[style*="-10000px"]){--ink:#262127;--muted:#63666A;--line:#dedddd;--surface:#fff;--surface2:#eeeded;--accent:#7C2529;--accent-soft:#f4e6e7;--good:#2a7d46;--good-soft:#dcefe2;--warn:#a85a00;--warn-soft:#ffeed8;--bad:#b42318;--bad-soft:#f8dedb;--f-body:"Onest",system-ui,sans-serif;--f-num:var(--f-body)}
html.pole body>div[style*="-10000px"]{font-family:"Onest",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:14px;line-height:1.45;color:#262127}
html.pole body{margin:0;background:#fff;font-family:var(--f-body);font-size:15px}
html.pole .wrap{max-width:none;padding:0 0 28px;display:block}
html.pole .wrap>:not(#pole){margin-inline:auto;width:calc(100% - 2*var(--pad));max-width:1760px}
html.pole :is(.wrap,.sheet,.dp,dialog) :is(h1,h2,h3)${DOC}{font-family:var(--f-num);letter-spacing:-.02em;text-transform:none;color:var(--ink)}
html.pole h2${DOC}{font-size:24px;font-weight:700}
html.pole h3${DOC}{font-size:19px;font-weight:700}
html.pole #view>h3${DOC},html.pole .panel>h3${DOC}{margin-bottom:12px}
html.pole :focus-visible{outline:3px solid #eaa02c;outline-offset:2px}
html.pole :is(.wrap,.sheet) a:not(.btn):not(.tab):not(.pl)${DOC}{color:#8a1f33}

/* кнопки, поля, вкладки */
html.pole .btn,html.pole .vtab{border:0;background:#f5ece8;color:#4a1a24;border-radius:22px;padding:10px 18px;min-height:42px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:6px;line-height:1.2}
html.pole .btn:hover,html.pole .vtab:hover{background:#ecdcd5}
html.pole .btn.pri{background:#7c1a2e;color:#fff;font-weight:650}html.pole .btn.pri:hover{background:#5e1222;filter:none}
html.pole .btn.sm{min-height:34px;padding:6px 14px;font-size:14px;border-radius:17px}
html.pole .row>.btn.sm.pri[data-act$="sub"],html.pole #jchips .btn.pri,html.pole .soft.on,html.pole .vtab.on{background:#2a1118;color:#fff}
html.pole .btn.danger{color:#a3202f;background:#fadcd8}html.pole .btn.danger.arm,html.pole .btn.del.sure{background:#a3202f;color:#fff}
html.pole .btn.del{background:#fadcd8}
html.pole :is(.wrap,.sheet,.dp,dialog) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),select,textarea)${DOC}{border:1px solid #d9c3bd;border-radius:12px;padding:9px 12px;min-height:42px;color:var(--ink)}
html.pole :is(.wrap,.sheet,.dp,dialog) input::placeholder{color:#8a6a6e}
html.pole input[type=checkbox],html.pole input[type=radio]{accent-color:#7c1a2e;width:18px;height:18px}
html.pole select.rk{min-height:0!important;padding:4px 8px!important;border-radius:14px!important;border-color:transparent!important}
html.pole .q,html.pole .pr,html.pole .sin,html.pole .pin,html.pole .dtab select,html.pole .qrow input,html.pole .qrow select,html.pole .itrow input,html.pole .itrow select{min-height:36px!important;padding:6px 8px!important;border-radius:9px!important}
html.pole .wrap>.tabs,html.pole .wrap>.vtabs{display:flex;gap:8px;border:0;margin-block:0 22px;padding:2px;flex-wrap:wrap}
html.pole .wrap>.tabs .tab{min-height:44px;padding:0 20px;border:0;border-radius:22px;background:#f5ece8;color:#4a1a24;font-weight:600;margin:0}
html.pole .wrap>.tabs .tab:hover{background:#ecdcd5}html.pole .wrap>.tabs .tab[aria-selected=true]{background:#2a1118;color:#fff}
html.pole .fld>span,html.pole .qa label{font-size:14px}

/* поверхности */
html.pole .panel{background:#faf4f1;border:0;border-radius:24px;padding:20px 24px}
html.pole .panel .btn:not(.pri):not(.danger):not(.del):not(:hover){background:#efe0d9}
html.pole .kpis{gap:14px;margin-bottom:22px}
html.pole .kpi{background:#faf4f1;border:0;border-radius:24px;padding:18px 22px}
html.pole .kpi.card:hover{background:#f5ece8}
html.pole .kpi h3,html.pole .kpi .l,html.pole .kpi .t{font:600 14px/1.3 var(--f-body);letter-spacing:0;text-transform:none;color:var(--muted);margin:0}
html.pole .kpi .v{font:700 34px/1.1 var(--f-num);letter-spacing:-.03em;margin-top:6px}html.pole .kpi .s{font-size:14px;margin-top:4px}
html.pole .kpi .v small{font-size:15px;letter-spacing:0}
html.pole .kpi.alert{background:#ffe7b3}
html.pole .tbl,html.pole .tw{border:0;border-radius:0;background:none}
html.pole .panel>.tbl{background:none}
html.pole :is(.wrap,.sheet,.dp) th${DOC}{font-size:13.5px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--muted);border-bottom:2px solid #ecdcd5}
html.pole :is(.wrap,.sheet,.dp) td${DOC}{border-bottom:1px solid #efe3de}
html.pole .panel:has(>table){overflow-x:auto}
html.pole #view .tbl:not(.panel *) :is(th,td):first-child{padding-left:8px}
html.pole :where(#view) .tbl td{padding-block:12px}
html.pole tr.click:hover td,html.pole tr.r:hover td{background:#faf4f1}html.pole .panel tr.click:hover td{background:#f5ece8}
html.pole .tw th{background:#fff}html.pole .tw tfoot td{background:#faf4f1;border-top:2px solid #ecdcd5}
html.pole .panel :is(th,td:first-child){background:#faf4f1}html.pole .panel tr.click:hover td:first-child{background:#f5ece8}
html.pole tr.grp td${DOC}{color:var(--ink);letter-spacing:-.01em;text-transform:none;font:700 17px/1.3 var(--f-num)}
html.pole .chip,html.pole .pill{font-size:13px;font-weight:600;padding:3px 11px;border-radius:13px}
html.pole .chip:not(.good):not(.bad):not(.warn):not(.acc):not(.gchip){background:#f1e4df;color:#5a353c}
html.pole .meter{background:#f1e4df}html.pole .meter i{background:#eaa02c}html.pole .meter.ok i{background:#2f7d4f}
html.pole .bar:not(div){background:#f1e4df}html.pole .bar:not(div) i{background:#eaa02c}
html.pole .bar.g i{background:#2f7d4f!important}html.pole .bar.r i{background:#a3202f!important}
html.pole .empty{border:0;background:#faf4f1;border-radius:24px;padding:36px 20px;font-size:16px}
html.pole .muted[style*="font-size:10"]${DOC},html.pole .muted[style*="font-size:12"]${DOC},html.pole .muted[style*="font-size:11"]${DOC}{font-size:13.5px!important}
html.pole [style*="opacity:.55"]${DOC}{opacity:1!important}html.pole .chip[style*="font-size:10"]{font-size:12.5px!important}
html.pole :is(.wrap,.sheet) .sub${DOC}{font-size:12.5px;line-height:1.35}html.pole .oc${DOC}{font-size:12px;padding:1px 7px;border-radius:8px}html.pole .fld a{display:inline-block;padding:5px 6px;margin:-5px 0;font-size:13.5px!important}
html.pole :is(p,.note,.rec p)${DOC}{text-wrap:pretty}html.pole :is(h1,h2,h3)${DOC}{text-wrap:balance}
html.pole #view .panel>p.muted,html.pole .wrap p.note{max-width:78ch}
html.pole .banner summary{padding:6px 0;margin:-6px 0}html.pole .banner a{display:inline-block;padding:4px 0;margin:-4px 0}
html.pole ::selection{background:#ffd98a;color:#2a1118}html.pole :is(input,textarea){caret-color:#7c1a2e}
html.pole .banner{background:#ffe7b3;color:#5a3500;border-radius:18px;padding:12px 20px!important;margin-bottom:12px}
#poleBan{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;margin-bottom:22px}#poleBan:not(:has(.banner)){display:none}#poleBan>*{flex:1 1 440px;min-width:0}#poleBan>:empty,#poleBan>:not(:has(.banner)){display:none}#poleBan #banner:has([data-act=qa-ok]){flex-basis:100%}html.pole #poleBan .banner{margin:0!important;border-radius:18px!important}html.pole #poleBan .banner+.banner{margin-top:12px!important}
html.pole #banner .banner:has([data-act=qa-ok]){background:#5e1222;color:#fff;border-radius:24px;padding:22px 26px!important;font-weight:400}
html.pole #banner .banner:has([data-act=qa-ok])>b{font:700 23px/1.2 var(--f-num);letter-spacing:-.02em}
html.pole #banner [data-act=qa-ok]{background:#ffc24b!important;color:#3a0c18}
html.pole .issues{border:0;background:#ffe7b3}
html.pole .seg{background:#f5ece8;border-radius:22px;padding:4px}html.pole .seg button{border-radius:18px;padding:8px 16px;min-height:36px;color:#4a1a24}html.pole .seg button.on{background:#2a1118;color:#fff;box-shadow:none}
html.pole .month{background:#f5ece8;border:0;border-radius:22px}
html.pole .log{background:#fff}

/* окна */
html.pole #modal,html.pole #modal2{background:rgba(50,8,24,.6)}
html.pole #drawer .ov{background:rgba(50,8,24,.6)}
html.pole dialog.addd::backdrop{background:rgba(50,8,24,.6)}
html.pole .sheet,html.pole dialog.addd{border:0;border-radius:28px;padding:26px 30px;box-shadow:0 30px 80px rgba(50,8,24,.4)}
html.pole .sheet-h h2{font-size:28px}
html.pole .sheet form.f{gap:16px}html.pole .sheet form.f>*{min-width:0}html.pole .sheet input,html.pole .sheet select,html.pole .sheet textarea{max-width:100%}
html.pole .sheet .panel{background:#faf4f1}
html.pole .x{flex:none;width:42px;height:42px;padding:0;border-radius:21px;background:#f5ece8;color:#4a1a24;font-size:22px}html.pole .x:hover{background:#ecdcd5}
html.pole .itrow .x,html.pole .qrow .x,html.pole .r .x{width:30px;height:30px;font-size:18px;background:none}
html.pole #npanel{border:0;border-radius:24px;box-shadow:0 24px 60px rgba(50,8,24,.35);color:var(--ink);top:78px;z-index:41}
html.pole #npanel .nh,html.pole #npanel .ni{padding:13px 20px}
html.pole .qa-list{border-radius:16px;border-color:#d9c3bd}
/* отклик на нажатие и появление окон: коротко; окно проявляется при открытии, а не при каждой перерисовке формы */
html.pole :is(.btn,.vtab,.soft,.pl,.tick i,.x,.bell,#pole .tab,.seg button){transition:transform .14s var(--e-out),background-color .14s ease}
html.pole :is(.pc,.card,.kpi.card,.rec){transition:background-color .14s ease}
@media(prefers-reduced-motion:no-preference){html.pole :is(.btn,.soft,.pl,.x,.bell,#pole .tab):active{transform:scale(.97)}
 html.pole :is(#modal,#modal2):not([hidden]){animation:poleIn .2s var(--e-out)}@keyframes poleIn{from{opacity:0}}}
html.pole #toast{background:#2a1118;color:#fff;border-radius:22px;padding:13px 24px;font-size:16px}

/* шапка-картина */
#pole{position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#46102a;display:flex;flex-direction:column;margin-bottom:26px}
#pole.home{min-height:690px;margin-bottom:36px}
#pole>svg{position:absolute;z-index:-3;left:0;bottom:0;width:100%;height:100%}
#pole>svg.fld{height:54px;z-index:-2}#pole.home>svg.fld{height:39%}
#pole .shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,rgba(40,6,20,.5),rgba(40,6,20,.22) 45%,rgba(40,6,20,0) 70%)}
#pole .top{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:10px 14px;padding:18px var(--pad) 0;margin:0;border:0}
#pole .top>.row{display:contents}
#pole .brand{order:1;gap:0}#pole .bt,#pole .brand>div,#pole .brand h1,#pole .brand small{display:none}
#pole .plate{border:0;border-radius:14px;padding:8px 14px;background:#fff}#pole .plate img{height:30px}
#pole nav{order:2;flex:1 1 0;min-width:0;display:flex;gap:2px;margin:0;border:0;overflow-x:auto;scrollbar-width:none}
#pole .tab{min-height:44px;padding:0 16px;border:0;border-radius:22px;margin:0;background:none;color:#fff;font-size:16px;font-weight:500;white-space:nowrap;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}
#pole .tab:hover{background:rgba(255,255,255,.16)}#pole .tab[aria-selected=true]{background:#fff;color:#5e1222;font-weight:650}
#pole .tab.lnk{display:none}
#pole .bell{order:3;width:46px;height:46px;border:0;border-radius:23px;background:rgba(58,12,24,.5);color:#fff}#pole .bell:hover{background:rgba(58,12,24,.8)}
#pole .bell .bdg{background:#ffc24b;color:#3a0c18}
#newActBtn{order:4}html.pole #pole #newActBtn{min-height:46px;padding:0 24px;border-radius:23px;background:#ffc24b;color:#3a0c18;font-weight:700}html.pole #pole #newActBtn:hover{background:#ffd98a}
#pole .top>.row::before{content:"";order:5;flex:1 0 100%;height:0;margin-top:-8px}
#pole .pl{order:6;display:inline-flex;align-items:center;min-height:36px;padding:0 15px;border-radius:18px;background:rgba(58,12,24,.45);color:#fff;font-size:15px;font-weight:500;text-decoration:none}
#pole #agBtn{border:0;cursor:pointer;font-family:inherit}#pole .pl:hover{background:rgba(58,12,24,.75)}#pole .pl.on{background:#fff;color:#5e1222;font-weight:650}
#pole label[for=me]{order:7;margin-left:auto;color:#fff}#pole #me{order:8}#pole #va{order:9}#pole label[for=me][hidden]~#va{margin-left:auto}
html.pole #pole select{min-height:36px;padding:0 10px;border:0;border-radius:18px;background:rgba(58,12,24,.6);color:#fff;font-size:15px;max-width:210px;width:auto}#pole select option{color:#2a1118;background:#fff}
#pole .ttl{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:18px 48px;padding:16px var(--pad) 70px}
#pole.home .ttl{padding:34px var(--pad) 60px}
#pole .ttl>div:first-child{flex:1 1 480px;max-width:820px}
#pole .ttl h1{display:block;color:#fff;font:700 clamp(30px,3.5vw,50px)/1.05 var(--f-num);letter-spacing:-.03em;text-wrap:balance;margin:0}
#pole.home .ttl h1{font-size:clamp(36px,4.8vw,70px)}
#pole .ttl p{margin:10px 0 0;font-size:17px;max-width:40em}#pole.home .ttl p{font-size:18.500px;margin-top:14px}
#pole .ctl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:22px}
#pole .mode{display:inline-flex;gap:2px;padding:4px;border-radius:26px;background:rgba(58,12,24,.6)}
html.pole #pole .ctl select{min-height:52px;border-radius:26px;padding:0 16px;font-size:16px}
#pole .ctl .pl{min-height:52px;border-radius:26px;padding:0 20px;font-size:16px;border:0;cursor:pointer;background:rgba(58,12,24,.6)}
#pole .side{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}
#pole .side .btn{background:#fff;color:#5e1222}#pole .side .btn:hover{background:#ffe7b3}#pole .side .btn.pri{background:#ffc24b;color:#3a0c18}
html.pole #pole .side select{min-height:42px;border-radius:21px;font-size:15px}
#pole .side .muted{color:#fff}
#pole .man{flex:0 1 350px;background:#fff;color:#2a1118;border-radius:24px;padding:20px 24px;margin-bottom:-40px;box-shadow:0 24px 60px rgba(50,8,24,.35)}
#pole .man h2{font-size:25px}#pole .man p{color:#6d4a50;font-size:15px;margin:3px 0 0}
#pole .man .mb{margin-top:12px}#pole .man .mb div:first-child{display:flex;justify-content:space-between}#pole .man .meter{margin-top:5px}
#pole .names{margin-top:auto;height:210px;display:flex}
#pole .strip{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;padding:0 2px 14px;border:0;background:none;color:#3a0c18;cursor:pointer}
#pole .strip:hover,#pole .strip.on{background:linear-gradient(0deg,rgba(255,255,255,.45),rgba(255,255,255,0) 75%)}
#pole .strip>span{position:relative;display:flex;flex-direction:column;align-items:center;max-width:100%}
#pole .strip b{font:750 clamp(18px,1.9vw,28px)/1.15 var(--f-num);letter-spacing:-.03em;white-space:nowrap}
#pole .strip .nm{font-size:clamp(12.500px,1.05vw,15.500px);font-weight:600;white-space:nowrap}
#pole .strip .z1 b,#pole .strip .z2 .nm{color:#fff3d6}
@media(prefers-reduced-motion:no-preference){#pole.grow .ripe{animation:poleGrow 1s cubic-bezier(.2,.7,.2,1) both}@keyframes poleGrow{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}}
 #pole .birds{animation:poleFly 26s ease-in-out infinite alternate}@keyframes poleFly{to{transform:translate(120px,-26px)}}}

/* Сводка */
html.pole .pcols{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.95fr);gap:clamp(30px,3.6vw,60px);margin-bottom:44px}
html.pole .pcols h2,html.pole .psec>h2{font-size:28px}
html.pole .pcols section>p,html.pole .psec>p{margin:4px 0 14px;color:var(--muted)}
html.pole .psec{border:0;margin-bottom:44px}
html.pole .pline{display:flex;align-items:center;gap:14px;border-bottom:1px solid #efe3de}
html.pole .pline .tick{flex:none;width:44px;height:44px;margin-left:-8px;border:0;background:none;padding:8px;cursor:pointer}
html.pole .tick i{display:grid;place-items:center;width:28px;height:28px;border-radius:14px;border:2px solid #cda9a2;color:transparent}html.pole .tick:hover i{background:#2f7d4f;border-color:#2f7d4f;color:#fff}
html.pole .pline .go{flex:1;min-width:0;display:flex;gap:12px;align-items:center;border:0;background:none;text-align:left;padding:13px 0;cursor:pointer}
html.pole .pline .go>span{flex:1;min-width:0}html.pole .pline .go b{display:block;font-size:17px}html.pole .pline .go:hover b{color:#8a1f33}
html.pole .pline small{font-size:14.500px;color:var(--muted);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html.pole .pline em{flex:none;font:650 15.500px var(--f-num);font-style:normal}html.pole .pline em.late{color:#a3202f}
html.pole .pst{display:grid;grid-template-columns:132px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;min-height:44px;border:0;background:none;padding:0;text-align:left;cursor:pointer}
html.pole .pst i{display:block;height:32px;border-radius:4px 16px 16px 4px;min-width:5px}html.pole .pst b{font:700 19px var(--f-num);white-space:nowrap}
html.pole .patch{display:block;width:100%;padding:0;border:0;border-radius:24px;overflow:hidden;background:#b98a52;cursor:pointer}html.pole .patch svg{display:block;width:100%}

/* Охват */
html.pole .gsp{background:none;padding:0!important;margin:0 0 14px!important;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}html.pole .gsp #gq{flex:1 1 320px}html.pole .gsp #gres{order:9;flex:1 0 100%}html.pole .gsp #gres:empty{display:none}html.pole .gsp>div{margin:0!important}
html.pole .gsp~.kpis .kpi{padding:13px 18px;border-radius:20px}html.pole .gsp~.kpis .kpi .v{font-size:26px;margin-top:3px}html.pole .gsp~.kpis .kpi .s{font-size:13.5px;line-height:1.35}
html.pole .aer{border-radius:26px;overflow-x:auto;overflow-y:hidden;background:#b98a52;margin:4px 0 10px}html.pole .aer svg{display:block;width:100%}
html.pole .cell{cursor:pointer}html.pole .cell:hover .f{filter:brightness(1.1)}html.pole .cell:hover .o{stroke:#fff;stroke-width:4}
html.pole .cell text{font-family:var(--f-body);pointer-events:none}
html.pole .leg{display:flex;flex-wrap:wrap;align-items:center;gap:10px;color:var(--muted);font-size:14.500px;margin:0 0 26px}html.pole .leg i{display:block;width:180px;height:12px;border-radius:6px;background:linear-gradient(90deg,rgb(240,205,130),rgb(150,170,80),rgb(38,104,62))}

/* Журнал */
html.pole .pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}html.pole .soft{min-height:40px;padding:0 16px;border:0;border-radius:20px;background:#f5ece8;color:#4a1a24;font-weight:600;cursor:pointer}html.pole .soft:hover{background:#ecdcd5}
html.pole #jf-mgr{display:none}
html.pole .day{margin:26px 0 2px;font-size:21px!important}
html.pole .rec{display:flex;gap:18px;padding:17px 8px;border-bottom:1px solid #efe3de;cursor:pointer;border-radius:4px}html.pole .rec:hover{background:#faf4f1}
html.pole .rec .ic{flex:none;width:46px;height:46px;border-radius:23px;display:grid;place-items:center}
html.pole .rec .bd{flex:1;min-width:0;max-width:900px}html.pole .rec h3{font-size:18.500px;margin:0}
html.pole .rec p{margin:3px 0 4px;font-size:16px;overflow-wrap:anywhere}html.pole .rec p.pl0{color:var(--muted);font-size:15px}
html.pole .rec .mt{color:var(--muted);font-size:14.500px}
html.pole .rec .st{margin-left:auto;flex:none;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
html.pole #jopen .panel{border-left:0!important;background:#fadcd8}html.pole #jopen .panel .btn:not(.pri){background:#fff}
html.pole #jopen .panel .row,html.pole #jcall .panel>.row{border-color:rgba(124,26,46,.16)!important}

/* Сделки */
html.pole .board{gap:14px;grid-auto-columns:minmax(236px,1fr)}
html.pole .col{background:none;padding:0;gap:10px;border-radius:0}
html.pole .col>header{flex-direction:column;align-items:flex-start;gap:0;border-radius:18px 18px 6px 6px;padding:14px 18px;color:#3a0c18}
html.pole .col>header b{font-size:17px;font-weight:650}html.pole .col>header .num{color:inherit;font:750 25px/1.25 var(--f-num)!important}
html.pole .col:nth-child(1)>header{background:#f3d3a0}html.pole .col:nth-child(2)>header{background:#f0ab54}html.pole .col:nth-child(3)>header{background:#e07a52}html.pole .col:nth-child(4)>header{background:#a83246;color:#fff}html.pole .col:nth-child(5)>header{background:#5e1222;color:#fff}
html.pole .board .card,html.pole .sheet .card{border:0;border-radius:18px;background:#faf4f1;padding:16px 18px}html.pole .card:hover{background:#f5ece8}
html.pole .board .card .num{font:700 23px/1.2 var(--f-num);letter-spacing:-.025em;order:-1}html.pole .board .card .spread{margin:0}
html.pole .board .card .muted[style]{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}html.pole .board .mv{margin-top:8px}html.pole .board .mv .btn{background:#ecdcd5}
html.pole .board .mv [aria-label="Дальше"]{font-size:0}html.pole .board .mv [aria-label="Дальше"]::after{content:"Дальше →";font-size:14px}

/* Препараты */
html.pole .cat{gap:14px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
html.pole .pc{border:0;border-radius:22px;background:#faf4f1;padding:18px 20px;background:color-mix(in srgb,var(--gc,#ecdcd5) 9%,#fbf7f5)}html.pole .pc:hover,html.pole .pc:focus-visible{background:color-mix(in srgb,var(--gc,#ecdcd5) 17%,#fbf7f5)}
html.pole .pc .pn{font:700 18px/1.2 var(--f-num);letter-spacing:-.02em}html.pole .pc .pp{font-size:14.500px}
html.pole .pmeta>div,html.pole .pan{background:#faf4f1;border-radius:16px;padding:12px 16px}html.pole .pmeta span{text-transform:none;letter-spacing:0;font-size:13px}

/* план, остатки, путевые листы */
html.pole .head h2{display:none}html.pole .head .sub{font-size:15px}
html.pole[data-pg=waybill] .wrap>*{margin-bottom:16px}html.pole[data-pg=waybill] .wrap>#pole{margin-bottom:26px}html.pole[data-pg=waybill] .wrap>:not(#pole){max-width:1240px}
html.pole[data-pg=waybill] .panel .plate{background:#fff}
html.pole .hd{text-transform:none;letter-spacing:0;font-size:13.5px}
html.pole .cmt{border:0;border-radius:12px;background:#ffe7b3}html.pole .ib{border:0;border-radius:15px;background:#f5ece8;height:34px;width:34px}
.poleSw{display:block;margin:40px auto 0;width:auto!important;border:0;background:none;color:#6d4a50;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:12px}

@media(max-width:1180px){html.pole .pcols{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}html.pole .pcols .cv{grid-column:1/-1}}
@media(max-width:900px){html.pole .pcols{grid-template-columns:minmax(0,1fr)}
 #pole nav{order:5;flex:1 0 100%;margin-inline:calc(-1*var(--pad));padding-inline:var(--pad);width:calc(100% + 2*var(--pad))}#pole .bell{margin-left:auto}html.pole .aer svg{width:1000px;max-width:none}}
@media(max-width:700px){#pole .tab.lnk{display:inline-flex}#pole .top>.row>.pl:not(#agBtn){display:none}#pole #agBtn{flex:1 0 100%;justify-content:center;min-height:44px;border-radius:22px;font-size:16px}#pole .top{padding-top:12px}
 #pole.home{min-height:0}#pole .ttl{padding:16px var(--pad) 60px}#pole.home .ttl{padding:22px var(--pad) 30px}#pole>svg.fld{height:46px}#pole.home>svg.fld{height:250px}html.pole .sheet form.f{grid-template-columns:minmax(0,1fr)}#pole .names{height:236px}
 #pole .ttl p{font-size:16px!important}#pole label[for=me]{display:none}#pole #me,#pole #va{flex:1 1 0;max-width:none!important;margin:0!important}
 #pole .strip{padding-inline:0}#pole .strip .of,#pole .air{display:none}#pole .strip b{font-size:17px}#pole .strip .lean{order:-1;margin-bottom:4px;transform-origin:50% 100%;transform:rotate(var(--a))}#pole .strip .z1 .nm,#pole .strip .z2 b{color:#fff3d6}#pole .strip .z1:not(.z2) b{color:#3a0c18}#pole .strip .nm{display:block;writing-mode:vertical-rl;transform:rotate(180deg);font-size:14px}
 #pole .man{margin-bottom:0;flex-basis:100%}#pole .ctl select,#pole .ctl .pl{min-height:44px!important}
 html.pole .rec{flex-wrap:wrap;gap:12px;padding-inline:0}html.pole .rec .bd{flex:1 1 200px}html.pole .rec .st{flex-direction:row;width:calc(100% - 58px);margin-left:58px;align-items:center;flex-wrap:wrap}
 html.pole .sheet{padding:20px 18px;border-radius:22px}html.pole .sheet-h{flex-wrap:wrap;gap:10px}html.pole .sheet-h>h2{flex:1 1 0;min-width:0;font-size:23px}html.pole .panel{padding:16px 18px;border-radius:20px}html.pole .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}html.pole .kpi{padding:14px 16px}html.pole .kpi .v{font-size:25px}html.pole .btn{white-space:normal}
 html.pole .pills{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}html.pole .soft{white-space:nowrap}}
@media print{#pole,.poleSw{display:none!important}}
`;

/* ---------- картина ---------- */
const SKY={dash:['#46102a','#9a2c45','#e06a45','#ffd07a'],kpi:['#46102a','#9a2c45','#e06a45','#ffd07a'],journal:['#231c46','#4d2c5c','#a8556a','#ffdcae'],reach:['#0f2c3a','#1f4a57','#61806f','#ffe0a0'],deals:['#4e121c','#8a2c22','#c4602c','#ffe08c'],agro:['#16301f','#39592c','#93803a','#ffe08c'],products:['#33103a','#6d2456','#c4586a','#ffd0a6'],data:['#2b1720','#5c3340','#a8604f','#ffd9a8'],
 plan:['#2a1240','#6a2350','#cf5f3f','#ffcf7d'],stock:['#3a1a10','#7c3a1c','#bd7230','#ffe19a'],waybill:['#14243f','#3c4470','#a8606c','#ffd39a']};
const scene=(c,home)=>`<svg viewBox="${home?'0 0 1440 700':'0 180 1440 330'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="psky" x1="0" y1="${home?0:.2}" x2="0" y2="1">${[0,.34,.55,.63].map((o,i)=>`<stop offset="${home?o:[.06,.24,.4,.53][i]}" stop-color="${c[i]}"/>`).join('')}</linearGradient>
<radialGradient id="pglow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb152" stop-opacity="0"/></radialGradient>
<linearGradient id="pfar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8475a"/><stop offset="1" stop-color="#d9785c"/></linearGradient><linearGradient id="pmid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d2140"/><stop offset="1" stop-color="#93364a"/></linearGradient></defs>
<rect width="1440" height="700" fill="url(#psky)"/>
<g class="air" fill="#fff" opacity=".16"><path d="M860 150C960 132 1050 146 1140 134C1240 122 1340 138 1460 126V146C1350 156 1250 150 1160 158C1050 168 960 158 860 150Z"/></g>
<g class="air" fill="#ffd9a0" opacity=".42"><path d="M700 300C800 286 890 296 980 286C1060 278 1130 290 1210 284C1130 300 1050 298 980 304C880 312 790 306 700 300Z"/></g>
<circle cx="1010" cy="418" r="${home?330:230}" fill="url(#pglow)"/><circle cx="1010" cy="414" r="62" fill="#fff6d6"/>
<path d="M0 408C110 380 200 392 320 378C450 362 560 392 690 384C820 376 900 398 1020 392C1160 384 1290 362 1440 384V470H0Z" fill="url(#pfar)"/><path d="M0 432C160 412 280 426 430 416C600 404 720 430 880 424C1050 418 1230 404 1440 420V480H0Z" fill="url(#pmid)"/>
<g fill="#4a1230"><path transform="translate(1010 -4)" d="M176 424V352H196V340H214V352H234V424ZM238 424V366C238 360 262 360 262 366V424ZM266 424V366C266 360 290 360 290 366V424ZM294 424V384L318 372L342 384V424Z"/>${home?'<path d="M520 424C516 404 530 396 534 408C536 392 552 390 553 408C560 394 574 398 572 412C582 400 598 404 594 416C606 406 622 412 618 426Z"/>':''}</g>
${home?'<g class="air birds" fill="none" stroke="#4a1230" stroke-width="2.4" stroke-linecap="round" opacity=".7"><path transform="translate(150 -46)" d="M716 262q9-9 17 0q8-9 17 0M764 240q7-7 13 0q7-7 13 0M676 288q6-6 11 0q6-6 11 0"/></g>':''}
<rect y="428" width="1440" height="272" fill="#7d2b35"/></svg>`;
/* поле: N полос сходятся к горизонту; r — доля нормы 0..1, r=null — просто спелое поле */
const F=N=>{const X=(i,y)=>{const t=330+i*448/N,b=i*1120/N-60;return t+(b-t)*Math.pow(y/272,1.25)};
 return {X,quad:(i,y)=>{let l='',r='';for(let k=0;k<=8;k++){const v=y+(272-y)*k/8;l+=(k?'L':'M')+X(i,v).toFixed(1)+' '+v.toFixed(1);r='L'+X(i+1,v).toFixed(1)+' '+v.toFixed(1)+r}return l+r+'Z'},
 rows:i=>{let o='';for(let j=1;j<7;j++)for(let k=0;k<=8;k++){const v=34*k;o+=(k?'L':'M')+X(i+j/7,v).toFixed(1)+' '+v.toFixed(1)}return o}}};
function field(R){const N=R.length,f=F(N);let o='';const P=(d,c)=>`<path d="${d}" fill="${c}"/>`,W=(i,c,a)=>`<path d="${f.rows(i)}" fill="none" stroke="${c}" stroke-width="1.1" opacity="${a}" vector-effect="non-scaling-stroke"/>`;
 for(let k=1;k<=Math.ceil(N*.8);k++)for(const i of [-k,N-1+k])o+=P(f.quad(i,0),k%2?'#742a37':'#64202f')+W(i,'#2f0a18',.35);
 R.forEach((r,i)=>{const y=272*(1-Math.pow(Math.min(1,r),.9));o+=`<g>${P(f.quad(i,0),i%2?'#5a7a40':'#4c6b3a')}${r>0?`<g class="ripe">${P(f.quad(i,Math.min(y,266)),i%2?'#f8c25c':'#f2ae3d')}</g>`:''}${W(i,'#7a3b10',.38)}</g>`});
 return `<svg class="fld" viewBox="0 0 1000 272" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`}

/* ---------- лоскутное поле районов ---------- */
const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
function patch(ds,o){
 const n=ds.length,C=o.cols,R=Math.ceil(n/C),W=o.w,H=o.h||R*o.rh,rh=H/R,A=rh*.1;
 const yl=(r,x)=>r===0?0:r===R?H:r*rh+A*Math.sin(x/(W*.13)+r*2.1);
 let out='',lab='',k=0;const river=Math.max(1,Math.round(R*.4));
 for(let r=0;r<R;r++){const m=Math.floor(n/R)+(r<n%R?1:0),cw=W/m,xe=c=>c===0?0:c===m?W:c*cw+((c*37+r*53)%5-2)*cw*.05;
  for(let c=0;c<m;c++){const d=ds[k++],x0=xe(c),x1=xe(c+1),p=d.farmCount?(d.contacted||0)/d.farmCount*100:0,P=Math.min(1,p/50),L=(x,rr)=>x.toFixed(1)+' '+yl(rr,x).toFixed(1);
   let e='';for(let j=0;j<=5;j++)e+=(j?'L':'M')+L(x0+(x1-x0)*j/5,r);for(let j=5;j>=0;j--)e+='L'+L(x0+(x1-x0)*j/5,r+1);e+='Z';
   let w='';for(let j=1;j<9;j++){const t=j/9;if((c+r)%2){const x=x0+(x1-x0)*t;w+='M'+L(x,r)+'L'+L(x,r+1)}else for(let z=0;z<=3;z++){const x=x0+(x1-x0)*z/3,a=yl(r,x);w+=(z?'L':'M')+x.toFixed(1)+' '+(a+(yl(r+1,x)-a)*t).toFixed(1)}}
   const fill=P<.5?mix([240,205,130],[150,170,80],P*2):mix([150,170,80],[38,104,62],P*2-1),tx=P>.72?'#fff':'#2a1118',cx=(x0+x1)/2,cy=(yl(r,cx)+yl(r+1,cx))/2;
   out+=`<g${o.lab?` class="cell" data-act="open-dist" data-id="${E(d.id)}"`:''}>${o.lab?`<title>${E(d.name)}, ${E(d.region)}: ${ru(d.contacted||0)} из ${ru(d.farmCount||0)} хозяйств</title>`:''}<path class="f" d="${e}" fill="${fill}"/><path d="${w}" fill="none" stroke="#2a1118" stroke-width="${o.lab?1.6:2}" opacity=".17"/><path class="o" d="${e}" fill="none" stroke="#7a5230" stroke-width="1.500"/>`;
   if(o.lab){const nm=String(d.name).replace(/ район$/,'').replace(/^(район|город) /i,'').replace(/ *\(.*\)$/,''),fs=Math.max(10,Math.min(17,cw*.86/nm.length/.64));out+=`<g text-anchor="middle" fill="${tx}"><text x="${cx.toFixed(1)}" y="${(cy+1).toFixed(1)}" font-size="${fs.toFixed(1)}" font-weight="600">${E(nm)}</text><text x="${cx.toFixed(1)}" y="${(cy+21).toFixed(1)}" font-size="16">${d.farmCount?Math.round(p)+'%':'нет хозяйств'}</text></g>`}
   out+='</g>'}}
 let rv='';if(R>1)for(let j=0;j<=24;j++){const x=-20+(W+40)*j/24;rv+=(j?'L':'M')+x.toFixed(1)+' '+yl(river,x).toFixed(1)}
 const bw=o.lab?13:15;
 return `<svg viewBox="${o.vb||`0 0 ${W} ${H.toFixed(0)}`}" ${o.sty||''} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Районы: чем зеленее поле, тем выше охват">${out}<g fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path d="${rv}" stroke="#3d7fa6" stroke-width="${bw}"/><path d="${rv}" stroke="#8fc3da" stroke-width="${bw/3.4}"/></g></svg>`}

/* ---------- шапка ---------- */
const V={mode:+(get('crm_pole_mode')||0)%3,man:'',grow:true};let H=null,home0=[],last='';
const NAV=[['dash','Сводка'],['journal','Журнал'],['reach','Охват'],['deals','Сделки'],['agro','Агроном'],['products','Препараты'],['data','Данные']],PAGES=[['plan','План продаж'],['waybill','Путевые листы'],['stock','Остатки и долги']];
const T={plan:['План продаж','Сколько литров и на какую сумму берёт каждый менеджер в сезоне.'],stock:['Остатки и долги','Что лежит на складах и кто сколько должен.'],waybill:['Путевые листы','Поездки, пробег и топливо по каждому водителю.']};
function css(){if(q('#poleCss'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Wix+Madefor+Display:wght@400..800&family=Wix+Madefor+Text:wght@400..800&display=swap';document.head.appendChild(l);
 const s=document.createElement('style');s.id='poleCss';s.textContent=CSS;document.head.appendChild(s)}
function build(){
 const wrap=q('.wrap'),top=q('.top');if(!wrap||!top||H)return;
 H=document.createElement('header');H.id='pole';H.innerHTML='<div class="shade"></div><div class="ttl"></div>';
 const move=(n,to,before)=>{if(!n)return;const m=document.createComment('');n.before(m);home0.push([n,m]);to.insertBefore(n,before||null)};
 wrap.prepend(H);move(top,H,H.querySelector('.ttl'));
 if(PG==='index'){move(q('#tabs'),top);['planLink','wbLink','stockLink','agBtn'].forEach(i=>{const a=q('#'+i);if(a){a.classList.add('pl');a.classList.remove('btn')}});
  const b=document.createElement('div');b.id='poleBan';b.className='pole-x';H.after(b);['#banner','#wbRemind','#wbSheets'].forEach(i=>move(q(i),b))}
 else{ /* те же вкладки, что и на главной: переход туда с нужным разделом */
  const n=document.createElement('nav');n.className='pole-x';n.setAttribute('aria-label','Разделы CRM');n.innerHTML=NAV.map(([k,t])=>`<a class="tab" href="./" data-ptab="${k}">${t}</a>`).join('')+PAGES.map(([k,t])=>`<a class="tab lnk" href="${k}.html"${k===PG?' aria-selected="true"':''}>${t}</a>`).join('');
  const r=document.createElement('div');r.className='row pole-x';r.innerHTML=PAGES.map(([k,t])=>`<a class="pl${k===PG?' on':''}" href="${k}.html">${t}</a>`).join('');
  if(!q('.top .plate')){const p=document.createElement('div');p.className='brand pole-x';p.innerHTML='<span class="plate"><img src="logo.png" alt="ФМРус"></span>';const b=top.querySelector('.brand');b.style.display='none';top.prepend(p)}
  const ctl=top.querySelector('.row');top.append(n,r);
  H.querySelector('.ttl').innerHTML=`<div><h1>${T[PG][0]}</h1><p>${T[PG][1]}</p></div>`;ctl.classList.add('side');move(ctl,H.querySelector('.ttl'));const back=ctl.querySelector('a[href="./"]');if(back){back.dataset.pb='1';back.hidden=true}
  art(SKY[PG],false,Array(8).fill(1))}
}
function unbuild(){if(!H)return;for(const [n,m] of home0.reverse()){m.replaceWith(n);n.classList.remove('side')}home0=[];last='';lastA='';
 ['planLink','wbLink','stockLink','agBtn'].forEach(i=>{const a=q('#'+i);if(a){a.classList.remove('pl');a.classList.add('btn')}});document.querySelectorAll('.pole-x').forEach(n=>n.remove());const b=q('.top .brand');if(b)b.style.display='';const k=q('[data-pb]');if(k)k.hidden=false;H.remove();H=null}
let lastA='';
function art(c,home,R){const h=scene(c,home)+field(R);if(h===lastA)return;lastA=h;H.querySelectorAll(':scope>svg').forEach(n=>n.remove());H.insertAdjacentHTML('afterbegin',h);H.classList.toggle('home',home)}
function sw(show){let b=q('.poleSw');if(!show){if(b)b.remove();return}if(!b){b=document.createElement('button');b.type='button';b.className='poleSw';b.addEventListener('click',()=>{set('crm_pole_off',on()?'1':null);apply(!get('crm_pole_off'));scrollTo(0,0);if(PG==='index'&&typeof render==='function')render()});(q('.wrap')||document.body).appendChild(b)}b.textContent=on()?'Прежний вид':'Новый вид'}
function apply(v){v=!!v;if(v){css();root.dataset.pg=PG;root.classList.add('pole');build()}else if(on()){root.classList.remove('pole');unbuild()}}
const dom=f=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',f):f();
window.poleOn=on;
/* клавиатура и программы чтения с экрана: строки и карточки, которые открываются кликом, доступны с Tab и Enter */
const KB='.rec[data-act],.card[data-act],tr[data-act],.kpi[data-act],.cell[data-act]';
function a11y(){if(!on())return;document.querySelectorAll(KB).forEach(n=>{if(!n.hasAttribute('tabindex'))n.tabIndex=0});
 document.querySelectorAll('input[placeholder]:not([aria-label]),select:not([aria-label]),input.q:not([aria-label])').forEach(n=>{if(n.labels&&n.labels.length||n.title)return;
  const t=n.matches('.q')?[(n.closest('tr')||n).querySelector('.pn,b')?.textContent,n.dataset.m].filter(Boolean).join(', '):n.placeholder||(n.options&&n.options[0]||{}).text;if(t)n.setAttribute('aria-label',t.trim())})}
let a11yT=0;const watch=()=>new MutationObserver(()=>{if(!a11yT&&on())a11yT=setTimeout(()=>{a11yT=0;a11y()},120)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(on()&&(e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches(KB)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
/* вход: вызывается, когда известен сотрудник; на главной ещё и при «Как: менеджер» — тогда показывается вид менеджера */
window.poleFor=(uid,as)=>{const me=POLE.includes(uid);if(!as)set('crm_pole',me?'1':null);dom(()=>{apply(me&&!as&&!get('crm_pole_off'));sw(me&&!as)})};
dom(watch);
dom(()=>{if(get('crm_pole')&&!get('crm_pole_off')&&get('crm_sb_session')){apply(true);if(PG==='index')hero()}});

/* ---------- index.html ---------- */
const SHORT=m=>{const a=String(m).split(' ');return a[0]+(managers().some(x=>x!==m&&x.split(' ')[0]===a[0])?' '+(a[1]||'')[0]+'.':'')};
const NB='\u00a0',sh=n=>short(n).replace('.',',').replace(/ /g,NB),money1=n=>sh(n)+NB+'₸';
const act=()=>{const st=quarterStats(qsel),rows=st.rows.filter(r=>r.v+r.o>0||DEFAULT_MGRS.some(d=>d.n===r.m)),G=PGOAL[dseason]||{},Fc=salesFact(dseason);return {N:st.N,rows:rows.map(r=>({...r,f:Fc[r.m]||0,g:+G[r.m]||0})),G:PGOAL[dseason]}};
const stages=()=>STAGES.map((s,i)=>{const seen=S.deals.filter(d=>(d.stage===s.id||(s.id==='talks'&&(d.stage==='lead'||!d.stage)))&&!(d.quoteId&&byId(S.quotes,d.quoteId))),qs=S.quotes.filter(x=>qBoardStage(x)===s.id);return {...s,n:seen.length+qs.length,sum:seen.reduce((a,d)=>a+(+d.amount||0),0)+qs.reduce((a,x)=>a+(+x.total||0),0),c:['#f3d3a0','#f0ab54','#d96a45','#a83246','#5e1222'][i]}});
const cov=()=>{const D=S.districts;return [D.reduce((s,d)=>s+(d.contacted||0),0),D.reduce((s,d)=>s+(d.farmCount||0),0)]};
function heroText(){
 const n=S.activities;
 if(tab==='journal'){const [a,b]=qRange(qsel),t=todayStr(),k=n.filter(x=>x.date>=a&&x.date<=b&&x.date<=t&&!isPlanned(x)).length,od=n.filter(isOverdue).length;return ['Журнал',`За ${qLabel(qsel)} сделано ${ru(k)} ${word(k,'запись','записи','записей')}. ${od?ru(od)+' '+word(od,'дело ждёт','дела ждут','дел ждут')+' итога.':'Незакрытых дел нет.'}`]}
 if(tab==='reach'){const d=dist&&byId(S.districts,dist);if(d)return [d.name+(/район|Бурабай/i.test(d.name)?'':' район'),`${d.region}. Нас знают ${ru(d.contacted||0)} из ${ru(d.farmCount||0)} хозяйств.`];const [c,f]=cov();return [`Нас знают в ${ru(c)} из ${ru(f)} хозяйств`,'Чем зеленее поле, тем больше хозяйств района с нами уже говорили.']}
 if(tab==='deals'){const s=stages(),w=s.filter(x=>x.id!=='paid').reduce((a,x)=>a+x.sum,0),p=s.find(x=>x.id==='paid');return [`В работе ${money1(w)}`,p.sum?`Оплачено ещё ${money1(p.sum)}.`:'Сделка начинается с заявки на КП и идёт до оплаты.']}
 if(tab==='agro'){const a=S.agro.length,l=S.agro.map(x=>x.date||'').sort().pop();return ['Агроном в поле',a?`${ru(a)} ${word(a,'выезд','выезда','выездов')}, последний ${fdate(l)}.`:'Выездов пока нет.']}
 if(tab==='products'){const c=CATALOG.length;return cf.sub==='price'?['Прайс 2027','Цены дилера, стоп-цены и условия предоплаты.']:cf.sub==='own'?['Цены и сезон','Позиции и цены, заведённые вручную.']:[`${ru(c)} ${word(c,'препарат','препарата','препаратов')} в каталоге`,'Нажмите на препарат, чтобы открыть нормы расхода и регистрацию.']}
 if(tab==='data')return ['Данные и доступы',dSub==='svc'?'Нормы, резервные копии и порядок в базе.':'Кто работает в CRM и что ему видно.'];
 if(tab==='kpi')return ['KPI по менеджерам',qLabel(qsel)+': норма, неделя и записи, которые не засчитаны.'];
 return ['CRM ФМРус','']}
/* один менеджер: три участка поля — выезды, прочие контакты, продажи сезона */
function heroOne(A){
 const m=A.rows[0].m,Y=Math.max(2027,+qRange(qsel)[0].slice(0,4));pgLoad(Y);
 const r={...A.rows[0],g:+(PGOAL[Y]||{})[m]||0,f:salesFact(Y)[m]||0},N=A.N,p=pace(qsel),cur=qsel===qOf(todayStr()),lv=N.visit-r.v,lo=N.other-r.o,ml=x=>(x/1e6).toLocaleString('ru-RU',{maximumFractionDigits:1});
 const left=[lv>0?`${ru(lv)} ${word(lv,'выезд','выезда','выездов')}`:'',lo>0?`${ru(lo)} ${word(lo,'контакт','контакта','контактов')}`:''].filter(Boolean);
 const t=left.length?`До нормы осталось ${left.join(' и ')}`:'Норма квартала выполнена';
 const sale=!PGOAL[Y]?'Загружаю цель продаж.':r.g?`Продажи ${Y}: ${money1(r.f)} из ${money1(r.g)}, это ${pct(r.f,r.g)}%.`:`Продажи ${Y}: ${money1(r.f)}, цель не задана.`;
 const P=[['Выезды',r.v/N.visit,r.v,' / '+N.visit],['Контакты',r.o/N.other,r.o,' / '+N.other],[r.g?'Продажи '+Y+', млн ₸':'Продажи '+Y+', цели нет',r.g?r.f/r.g:0,ml(r.f),r.g?' / '+ml(r.g):'']],R=P.map(x=>x[1]),f=F(3);
 const ang=i=>(Math.atan((330+(i+.5)*448/3-((i+.5)*1120/3-60))*1.25/272*.39)*57.3).toFixed(0);
 return {R,sel:-1,h:`<div class="ttl"><div><h1>${t}</h1><p>За ${qLabel(qsel)}${cur?`, прошло ${p}% квартала`:''}. ${sale}</p><div class="ctl">${quarterSel()}<button class="pl" data-tab="kpi">Подробно</button></div></div></div>
 <div class="names">${P.map(([n,x,v,of],i)=>{const dx=((f.X(i+.5,222)/1000*3-(i+.5))*100).toFixed(0),gy=272*(1-Math.pow(Math.min(1,x),.9));return `<button class="strip" data-tab="${i===2?'deals':'kpi'}" aria-label="${E(n+': '+v+of)}"><span class="${gy>212?'z1 ':''}${!x||gy>250?'z2':''}" style="left:${dx}%;--a:${ang(i)}deg"><b>${v}<span class="of">${of}</span></b><span class="lean"><span class="nm">${n}</span></span></span></button>`}).join('')}</div>`}}
function heroHome(){
 const A=act();if(A.rows.length===1)return heroOne(A);const k=V.mode,N=A.rows.length,nr=k?A.N.other:A.N.visit,val=r=>k===2?r.f:k?r.o:r.v,goal=k===2?A.rows.reduce((s,r)=>s+r.g,0):nr*N,sum=A.rows.reduce((s,r)=>s+val(r),0),left=goal-sum,p=pace(qsel),cur=qsel===qOf(todayStr());
 const R=A.rows.map(r=>k===2?(r.g?r.f/r.g:0):val(r)/nr),low=A.rows.filter(r=>val(r)<nr).length;let t,s;
 if(k===2){t=goal?`Продано ${money1(sum)} из ${money1(goal)}`:sum?`Продано ${money1(sum)}`:`Продаж сезона ${dseason} пока нет`;s=!A.G?'Загружаю цели из плана.':goal?`${pct(sum,goal)}% цели сезона ${dseason}. Считаются отгрузки и оплаты, на поле миллионы тенге.`:`Цели на ${dseason} год не заданы, их ставят в «Плане продаж».`}
 else{const w=k?['контакт','контакта','контактов']:['выезд','выезда','выездов'];t=left>0?`До нормы ${word(left,'остался','осталось','осталось')} ${ru(left)} ${word(left,...w)}`:k?'Норма контактов выполнена':'Норма выездов выполнена';
  s=`${ru(sum)} из ${ru(goal)} за ${qLabel(qsel)}${cur?`, прошло ${p}% квартала`:''}. ${low?`Ниже нормы ${ru(low)} ${word(low,'менеджер','менеджера','менеджеров')}.`:'Норму выполнили все.'} ${left>0?'Когда колосья дойдут до горизонта, норма закрыта.':'Колосья дошли до горизонта.'}`}
 const sel=A.rows.findIndex(r=>r.m===V.man),r=A.rows[sel],f=F(N);
 const bar=(n,v,g,m)=>`<div class="mb"><div><span>${n}</span><b>${m?sh(v):v}${g?' из '+(m?money1(g):g):m?' ₸, цели нет':''}</b></div><div class="meter${g&&v>=g?' ok':''}"><i style="width:${g?Math.min(100,v/g*100):0}%"></i></div></div>`;
 let man='';if(r){const w=weekStats(wk).find(x=>x.m===r.m)||{fv:0,fo:0,pv:0,po:0},ds=S.districts.filter(d=>distEditors(d).includes(r.m)),reg=[...new Set(ds.map(d=>d.region))];
  man=`<section class="man" aria-label="${E(r.m)}"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><h2>${E(r.m)}</h2><button class="x" data-pole="man" data-v="" aria-label="Закрыть карточку">×</button></div><p>${ds.length?`${ds.length} ${word(ds.length,'район','района','районов')}: ${E(reg.join(', '))}`:'Районы не закреплены'}</p>${bar('Выезды',r.v,A.N.visit)}${bar('Прочие контакты',r.o,A.N.other)}${bar('Продажи '+dseason,r.f,r.g,1)}<p style="margin-top:12px">На этой неделе: сделано ${w.fv+w.fo}, в плане ${w.pv+w.po}.${r.bad?` <button class="pbad" data-act="kpi-bad" data-arg="${E(r.m)}" style="border:0;background:none;padding:0;color:#a3202f;font-weight:600;text-decoration:underline;cursor:pointer">Не засчитано: ${r.bad}</button>`:''}</p><button class="btn pri" style="width:100%;margin-top:14px" data-pole="recs" data-v="${E(r.m)}">Открыть записи</button></section>`}
 const ang=i=>(Math.atan((330+(i+.5)*448/N-((i+.5)*1120/N-60))*1.25/272*.39)*57.3).toFixed(0);
 return {R,sel,h:`<div class="ttl"><div><h1>${t}</h1><p>${s}</p><div class="ctl"><div class="mode" role="group" aria-label="Что показывает поле">${['Выезды','Контакты','Продажи'].map((n,i)=>`<button class="tab" aria-selected="${k===i}" data-pole="mode" data-v="${i}">${n}</button>`).join('')}</div>${k===2?`<select id="sel-s" aria-label="Сезон продаж">${[2026,2027,2028].map(y=>`<option value="${y}"${y===dseason?' selected':''}>Сезон ${y}</option>`).join('')}</select>`:quarterSel()}${k===2?'<a class="pl" href="plan.html">По препаратам</a>':'<button class="pl" data-tab="kpi">Подробно</button>'}</div></div>${man}</div>
 <div class="names">${A.rows.map((r,i)=>{const v=val(r),dx=((f.X(i+.5,222)/1000*N-(i+.5))*100).toFixed(0),ml=x=>(x/1e6).toLocaleString('ru-RU',{maximumFractionDigits:1}),of=k===2?(r.g?' / '+ml(r.g):''):' / '+nr,txt=k===2?ml(v):v,gy=272*(1-Math.pow(Math.min(1,R[i]),.9));return `<button class="strip${sel===i?' on':''}" data-pole="man" data-v="${E(r.m)}" aria-label="${E(r.m)}: ${E(txt+of)}"><span class="${gy>212?'z1 ':''}${!R[i]||gy>250?'z2':''}" style="left:${dx}%;--a:${ang(i)}deg"><b>${txt}<span class="of">${of}</span></b><span class="lean"><span class="nm">${E(SHORT(r.m))}</span></span></span></button>`}).join('')}</div>`}}
function hero(){
 if(!H||PG!=='index')return;let h,home=false,R=Array(8).fill(1),sel=-1,c=SKY.dash;
 let rd=false;try{rd=ready&&tab}catch(e){}
 if(!rd)h='<div class="ttl"><div><h1>CRM ФМРус</h1><p>Загружаю данные.</p></div></div>';
 else{c=SKY[tab]||SKY.dash;home=tab==='dash';if(home){const o=heroHome();h=o.h;R=o.R;sel=o.sel}else{const [t,s]=heroText();h=`<div class="ttl"><div><h1>${E(t)}</h1><p>${E(s)}</p></div></div>`}}
 H.classList.toggle('grow',home&&V.grow);art(c,home,R);if(home)V.grow=false;
 {const nv=q('#pole nav'),t=nv&&nv.querySelector('[aria-selected=true]');if(t&&nv.scrollWidth>nv.clientWidth+4)nv.scrollLeft=t.offsetLeft-nv.clientWidth/2+t.offsetWidth/2}
 if(h===last)return;last=h;H.querySelectorAll('.ttl,.names').forEach(n=>n.remove());H.insertAdjacentHTML('beforeend',h)}
window.poleHero=hero;

const IC={'Звонок':['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2','#fbe3dc','#8a1f33'],'Выезд':['M3 16v-5l3-5h9l4 5h2v5h-2M9 16h6M7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4','#ffe7b3','#6b4300'],'WhatsApp':['M4 20l1.4-4A8 8 0 1 1 8.500 19ZM9 11h6M9 14h4','#d9eedd','#1f5f3a'],'Встреча в офисе':['M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.800M17 14c3 0 5 2 5 6','#e6dcf0','#4b2a6b'],'':['M5 5h14v14H5ZM9 10h6M9 14h4','#f1e4df','#5a353c']};
const icon=t=>{const i=IC[t]||(/Звонок/.test(t||'')?IC['Звонок']:IC['']);return `<span class="ic" style="background:${i[1]};color:${i[2]}" title="${E(t||'')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${i[0]}"/></svg></span>`};
const dayName=d=>{const t=todayStr(),m=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],w=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];if(d===t)return 'Сегодня';if(d===addDays(t,-1))return 'Вчера';if(d===addDays(t,1))return 'Завтра';if(!/^\d{4}-\d\d-\d\d/.test(d||''))return 'Без даты';const x=new Date(d+'T12:00');return +d.slice(8,10)+' '+m[+d.slice(5,7)-1]+(d.slice(0,4)!==t.slice(0,4)?' '+d.slice(0,4):'')+', '+w[x.getDay()]};
/* записи журнала по дням вместо таблицы */
window.poleRecs=(rows,plan)=>{const t=todayStr();let o='',day=null;
 for(const x of rows){if(x.date!==day){day=x.date;o+=`<h2 class="day"${plan&&day<t?' style="color:var(--bad)"':''}>${E(dayName(day))}</h2>`}
  const r=qOf(x.date)<LEGACY_Q?null:kpiReason(x),st=x.status==='done'?'':x.status==='failed'?'<span class="chip bad">Не выполнено</span>':plan?'':'<span class="chip">Запланировано</span>';
  o+=`<article class="rec" data-act="edit-act" data-id="${E(x.id)}">${icon(x.type)}<div class="bd"><h3>${E(x.client||'Без клиента')}${farmMark(x)}${newMark(x)}</h3>${x.plan?`<p${plan?'':' class="pl0"'}>${plan?'':'План: '}${E(x.plan)}</p>`:''}${!plan&&x.result?`<p>${E(x.result)}</p>`:''}<div class="mt">${[x.type,x.manager,x.contact].filter(Boolean).map(E).join(' · ')}</div>${newLine(x)}</div><div class="st">${plan?`<button class="btn sm" data-act="done-act" data-id="${E(x.id)}">Готово</button>`:st+(r===null?'':r?(x.status==='failed'?'':`<span class="chip warn">${E(r)}</span>`):'<span class="chip good">засчитано</span>')}</div></article>`}
 return o};
window.poleMgrs=()=>{const m=managers();return !on()||m.length<2?'':`<div class="pills" role="group" aria-label="Менеджер">${[''].concat(m).map(n=>`<button class="soft${jf.mgr===n?' on':''}" data-pole="jm" data-v="${E(n)}">${n?E(SHORT(n)):'Все'}</button>`).join('')}</div>`};
window.poleReach=list=>{if(!on()||!list.length)return '';const n=list.length,c=Math.max(3,Math.min(10,Math.round(Math.sqrt(n*1.5))));return `<div class="aer">${patch(list,{w:1200,cols:c,rh:n>30?84:110,lab:1})}</div><div class="leg"><span>0%</span><i></i><span>50% хозяйств и больше</span></div>`};
window.poleDash=()=>{
 pgLoad(dseason);const t=todayStr(),P=S.activities.filter(isPlanned),od=P.filter(x=>x.date<t).sort((a,b)=>a.date<b.date?-1:1),td=P.filter(x=>x.date===t),nx=P.filter(x=>x.date>t).sort((a,b)=>a.date<b.date?-1:1),L=[...od,...td,...nx].slice(0,6);
 const st=stages(),mx=Math.max(1,...st.map(s=>s.sum)),tot=st.filter(s=>s.id!=='paid').reduce((a,s)=>a+s.sum,0),[c,f]=cov(),D=S.districts.slice().sort((x,y)=>(x.region||'').localeCompare(y.region||'','ru')||x.name.localeCompare(y.name,'ru')),regs=regRows(),la=lastActs();
 const days=d=>Math.round((new Date(t)-new Date(d))/864e5);
 const line=x=>{const n=days(x.date);return `<div class="pline"><button class="tick" data-act="done-act" data-id="${E(x.id)}" aria-label="Записать итог: ${E(x.client||'')}"><i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5"/></svg></i></button><button class="go" data-act="edit-act" data-id="${E(x.id)}"><span><b>${E(x.client||'Без клиента')}</b><small>${[x.type,SHORT(x.manager||''),x.plan].filter(Boolean).map(E).join(' · ')}</small></span><em class="${n>0?'late':''}">${n>0?n+' '+word(n,'день','дня','дней')+' назад':n?fdate(x.date).slice(0,5):'сегодня'}</em></button></div>`};
 const big=S.quotes.filter(x=>{const s=qBoardStage(x);return s&&s!=='paid'}).sort((a,b)=>(+b.total||0)-(+a.total||0)).slice(0,3);
 return `<div class="pcols">
 <section><h2>Сегодня</h2><p>${od.length?`${ru(od.length)} ${word(od.length,'дело просрочено','дела просрочены','дел просрочено')}. `:'Просроченных дел нет. '}${td.length?`На сегодня ${ru(td.length)} ${word(td.length,'дело','дела','дел')}.`:'На сегодня ничего не запланировано.'}</p>${L.map(line).join('')}${P.length?`<button class="btn" style="margin-top:18px" data-pole="plans">Все дела: ${P.length}</button>`:''}</section>
 <section><h2>Сделки на ${money1(tot)}</h2><p>От переговоров до оплаты.</p>${st.map(s=>`<button class="pst" data-tab="deals"><span>${s.name}</span><span><i style="width:${s.sum/mx*100}%;background:${s.c}"></i></span><b>${s.sum?sh(s.sum):'—'}</b></button>`).join('')}${big.length?`<h3 style="margin:26px 0 2px">Самые крупные</h3>${big.map(x=>`<div class="pline"><button class="go" data-act="q-edit" data-id="${E(x.id)}"><span><b>${E(x.client||'Без клиента')}</b><small>${E(x.manager||'')}</small></span><em>${sh(+x.total||0)}</em></button></div>`).join('')}`:''}</section>
 <section class="cv"><h2>Нас знают в ${ru(c)} ${word(c,'хозяйстве','хозяйствах','хозяйствах')}</h2><p>${pct(c,f)}% из ${ru(f)}. Чем зеленее поле, тем выше охват района.</p>${D.length?`<button class="patch" data-tab="reach" aria-label="Открыть охват">${patch(D,{w:640,h:520,cols:7,sty:'style="height:450px"'})}</button>`:''}</section></div>
 <section class="psec"><h2>Охват по областям</h2><p>Продажи и контракты за сезон ${dseason}.</p><div class="tbl"><table style="min-width:760px"><thead><tr><th>Область</th><th class="r">Хозяйств</th><th style="min-width:170px">Охвачено</th><th class="r">Контрактов</th><th class="r">Сумма контрактов</th><th class="r">Предоплаты</th><th class="r">Реализация</th></tr></thead><tbody>${regs.map(r=>`<tr class="click" data-act="open-region" data-arg="${E(r.r)}"><td><b>${E(r.r)}</b></td><td class="r num">${fmt(r.farms)}</td><td><div style="display:flex;gap:10px;align-items:center"><span class="num" style="width:40px">${pct(r.cont,r.farms)}%</span><div class="meter" style="flex:1"><i style="width:${pct(r.cont,r.farms)}%;background:#2f7d4f"></i></div></div></td><td class="r num">${fmt(r.c)}</td><td class="r num">${r.csum==null?'—':short(r.csum)+' ₸'}</td><td class="r num">${r.pre==null?'—':short(r.pre)+' ₸'}</td><td class="r num">${short(r.sales)} ₸</td></tr>`).join('')||'<tr><td colspan="7" class="muted">Данных об охвате пока нет</td></tr>'}</tbody></table></div></section>
 ${gpsPanel()}
 <section class="psec" style="margin-top:44px"><h2>Последние записи</h2>${window.poleRecs(la)||'<p>Пока нет записей.</p>'}</section>`};

document.addEventListener('click',e=>{
 const n=e.target.closest&&e.target.closest('[data-ptab]');if(n){set('crm_tab',n.dataset.ptab);return}
 const b=e.target.closest&&e.target.closest('[data-pole]');if(!b||!on())return;const k=b.dataset.pole,v=b.dataset.v;
 if(k==='mode'){V.mode=+v;V.grow=true;set('crm_pole_mode',v);hero()}
 else if(k==='man'){V.man=V.man===v?'':v;hero()}
 else if(k==='jm'){jf.mgr=v;jf.lim=200;render()}
 else if(k==='recs'||k==='plans'){Object.assign(jf,{mgr:k==='recs'?v:'',type:'',st:k==='recs'?'':'planned',q:'',lim:200});setTab('journal');scrollTo(0,0)}
});
})();
