import {makeRunner,makeFighters,SKINS} from './mini.js';
import {makeBlocks} from './blocks.js';
import {ARCADE} from './arcade.js';
import {makeMoruAdv} from './moru.js';
import {parseIdea,isCalc,calcExpr,calcFmt,calcPrep} from './maker.js';
import {slangPT,isGau,gauchify} from './girias.js';
// Rota Neon - celular do modo livre (tecla G). Tudo original: nomes e icones feitos aqui, sem marcas reais.
// Tela de 360x720 (o celular inteiro em 720p); as fotos dos posts sao capturas internas do jogo em 680 px.
export function makePhone(api){
const PT=()=>api.pt();const T=(pt,en)=>PT()?pt:en;
const css=`
#phone{position:fixed;right:26px;bottom:14px;width:360px;height:720px;transform-origin:100% 100%;z-index:8;transition:transform .28s cubic-bezier(.2,.9,.3,1.2),opacity .2s;font-family:system-ui,"Segoe UI",Roboto,sans-serif;user-select:none;-webkit-user-select:none}
#phone.hidden{opacity:0;pointer-events:none}
#phone .bez{position:absolute;inset:0;border-radius:46px;background:linear-gradient(145deg,#2b2236,#0b0710);box-shadow:0 0 0 2px #4a3a5c,0 18px 50px rgba(0,0,0,.7),0 0 30px rgba(255,62,200,.25);padding:12px}
#phone .scr{position:relative;width:100%;height:100%;border-radius:36px;overflow:hidden;background:#000;color:#fff}
#phone .notch{pointer-events:none;position:absolute;left:50%;top:8px;width:96px;height:22px;margin-left:-48px;border-radius:12px;background:#000;z-index:30}
#phone .sb{position:absolute;left:0;right:0;top:0;height:38px;display:flex;justify-content:space-between;align-items:center;padding:6px 26px 0;font:700 13px system-ui,sans-serif;z-index:20;pointer-events:none;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#phone .view{position:absolute;inset:0;padding-top:38px;display:none;flex-direction:column}
#phone .view.on{display:flex}
#phone .hb{position:absolute;left:50%;bottom:7px;width:120px;height:5px;margin-left:-60px;border-radius:3px;background:rgba(255,255,255,.75);z-index:25;cursor:pointer}
#phone .hbz{position:absolute;left:0;right:0;bottom:0;height:22px;z-index:24;cursor:pointer}
#phone .home{background:radial-gradient(ellipse at 50% 120%,#ff3ec8 0,#7a1660 30%,transparent 62%),linear-gradient(#0b0221,#28083f 55%,#5a1250)}
#phone .home:before{content:"";position:absolute;left:-20%;right:-20%;bottom:0;height:42%;background:repeating-linear-gradient(90deg,rgba(60,240,255,.35) 0 2px,transparent 2px 44px),repeating-linear-gradient(0deg,rgba(60,240,255,.35) 0 2px,transparent 2px 30px);transform:perspective(260px) rotateX(58deg);transform-origin:50% 100%;opacity:.55}
#phone .clock{position:relative;text-align:center;margin-top:34px;font:200 64px system-ui,sans-serif;letter-spacing:2px;text-shadow:0 0 18px rgba(255,62,200,.7)}
#phone .date{position:relative;text-align:center;font:600 14px system-ui,sans-serif;opacity:.85;margin-bottom:26px}
#phone .grid{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:18px 6px;padding:0 16px}
#phone .app{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font:600 11px system-ui,sans-serif;text-shadow:0 1px 3px #000}
#phone .app svg{width:58px;height:58px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45));transition:transform .1s}
#phone .app:active svg{transform:scale(.9)}
#phone .dock{position:absolute;left:12px;right:12px;bottom:22px;height:84px;border-radius:28px;background:rgba(255,255,255,.14);backdrop-filter:blur(8px);display:flex;justify-content:space-around;align-items:center}
#phone .dock .app span{display:none}
#phone .bar{display:flex;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.1);font:800 20px system-ui,sans-serif;flex:none}
#phone .bk{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font:900 18px sans-serif;cursor:pointer}
#phone .scroll{flex:1;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}#phone .scroll::-webkit-scrollbar{display:none}
#phone .ig{background:#0d0a12}
#phone .bank .bcard{margin:12px 14px;padding:18px;border-radius:20px;background:linear-gradient(135deg,#1f6a3a,#0d2f22 60%,#1a1030);color:#eafff0;position:relative;display:flex;flex-direction:column;gap:4px;box-shadow:0 8px 24px rgba(0,0,0,.35)}#phone .bank .bcard b{font:900 30px system-ui}#phone .bank .bcard small{opacity:.8;font:600 12px system-ui}#phone .bank .bcard .dv{color:#ffd27a;opacity:1}#phone .bank .eye{position:absolute;right:16px;top:14px;font-style:normal;cursor:pointer;font-size:20px}#phone .bank .bgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:4px 14px 10px}#phone .bank .bgrid div{display:flex;flex-direction:column;align-items:center;gap:6px;font:700 11px system-ui;cursor:pointer;padding:10px 2px;border-radius:14px;background:rgba(128,128,128,.13)}#phone .bank .bgrid span{font-size:24px}#phone .bank .brow{display:flex;justify-content:space-between;align-items:center;padding:11px 16px;border-bottom:1px solid rgba(128,128,128,.15);font:600 13px system-ui}#phone .bank .brow div{display:flex;flex-direction:column;gap:2px}#phone .bank .brow small{opacity:.6;font-size:11px}#phone .bank .neg{color:#ff6a7a}#phone .bank .pos{color:#5cff8a}#phone .bank .bnone{opacity:.6;text-align:center;font:13px system-ui;padding:10px 20px}#phone .bank .bfield{display:flex;gap:8px;padding:12px 14px}#phone .bank .bfield input{flex:1;min-width:0;border-radius:12px;border:1px solid rgba(128,128,128,.3);background:rgba(128,128,128,.12);color:inherit;padding:10px;font:14px system-ui}#phone .bank .bfield .pbtn{margin:0;padding:10px 14px}#phone .bank .bval{font:900 30px system-ui;display:flex;align-items:center;gap:6px}#phone .bank .bval input{width:150px;font:900 30px system-ui;background:none;border:0;border-bottom:2px solid #5cff8a;color:inherit;text-align:center}#phone .bank .bq{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#phone .bank .bq span{padding:8px 12px;border-radius:20px;background:rgba(92,255,138,.15);color:#5cff8a;font:800 13px system-ui;cursor:pointer}#phone .bank .bq span.off{opacity:.35}#phone .bank .bok{width:74px;height:74px;border-radius:50%;background:#2ad46a;color:#fff;font:900 44px/74px system-ui}
#phone .notes .nrow{padding:12px 16px;border-bottom:1px solid rgba(128,128,128,.15);display:flex;flex-direction:column;gap:3px;cursor:pointer;font:600 14px system-ui}#phone .notes .nrow small{opacity:.6;font-size:11px;font-weight:500}#phone .bar .nadd,#phone .bar .ndel{background:none;border:0;color:#ffd23f;font-size:20px;cursor:pointer}#phone .ned{position:absolute;left:0;right:0;bottom:0;top:110px;display:flex}#phone textarea,#phone input{user-select:text;-webkit-user-select:text}#phone .ned textarea{flex:1;margin:8px 12px 20px;border:0;border-radius:14px;padding:14px;background:#fff8d6;color:#2a2410;font:15px/1.5 system-ui;resize:none;outline:none}#phone .agenda .agf{display:flex;flex-direction:column;gap:8px;padding:12px 14px}#phone .agenda input#agT,#phone .agenda .agr input{border-radius:12px;border:1px solid rgba(128,128,128,.3);background:rgba(128,128,128,.12);color:inherit;padding:10px;font:14px system-ui;min-width:0}#phone .agenda .agr{display:flex;gap:8px}#phone .agenda .agr input{flex:1;color-scheme:dark}#phone.light .agenda .agr input{color-scheme:light}#phone .agenda .agal{font:600 13px system-ui;display:flex;align-items:center;gap:8px}#phone .agenda .pbtn{margin:0}#phone .agenda .brow.past{opacity:.45}#phone .agenda .agx{cursor:pointer;opacity:.6;padding:4px 8px}#phone .agenda .bq{display:flex;flex-wrap:wrap;gap:8px}#phone .agenda .bq span{padding:8px 12px;border-radius:20px;cursor:pointer;font:800 13px system-ui;background:rgba(255,59,78,.15);color:#ff6a7a}#phone .agenda .brow{display:flex;justify-content:space-between;align-items:center;padding:11px 16px;border-bottom:1px solid rgba(128,128,128,.15);font:600 14px system-ui}#phone .agenda .brow div{display:flex;flex-direction:column;gap:2px}#phone .agenda .brow small{opacity:.6;font-size:11px}#phone .agenda .bnone{opacity:.6;text-align:center;font:13px system-ui;padding:10px 20px}#phone .ring{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle at 50% 35%,#5a1a7a,#120818 70%);color:#fff;font:15px system-ui;text-align:center;padding:20px}#phone .ring.hide{display:none}#phone .ring .rt{font:200 54px system-ui}#phone .ring .rb{font-size:70px;animation:rshake .25s infinite alternate}#phone .ring b{font:800 22px system-ui}#phone .ring p{opacity:.7;margin:0}#phone .ring .rr{display:flex;gap:12px;margin-top:24px}#phone .ring button{border:0;border-radius:30px;padding:14px 20px;font:800 15px system-ui;cursor:pointer;background:rgba(255,255,255,.15);color:#fff}#phone .ring button[data-r=stop]{background:#ff3b4e}@keyframes rshake{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}#phone.buzz{transform:translateX(2px)}
#phone .sheet.cps .cpb{display:flex;flex-direction:column;gap:10px;padding:12px 14px 16px}#phone .cps .cpu{display:flex;align-items:center;gap:8px;font:700 14px system-ui}#phone .cps .cpu .av{width:30px;height:30px;border-radius:50%}#phone .cps textarea{min-height:90px;border-radius:14px;border:1px solid rgba(128,128,128,.3);background:rgba(128,128,128,.1);color:inherit;padding:12px;font:15px/1.4 system-ui;resize:none;outline:none}#phone .cps .cnt{align-self:flex-end;opacity:.5;font-size:11px}#phone .cps .cpp{display:flex;align-items:center;gap:8px;font:600 13px system-ui;cursor:pointer}#phone .cps .cpp img{width:64px;height:40px;object-fit:cover;border-radius:8px;margin-left:auto}#phone .cps .cph{opacity:.6;font-size:12px}#phone .cps .cgo{margin:4px 0 0}#phone .cps .kd span.on{background:#ff3ec8;color:#fff}#phone .tfab{position:absolute;right:16px;bottom:24px;width:54px;height:54px;border-radius:50%;border:0;background:#1d9bf0;color:#fff;font-size:24px;box-shadow:0 6px 18px rgba(0,0,0,.4);cursor:pointer;z-index:4}#phone .twimg{width:100%;border-radius:14px;margin-top:8px;display:block}#phone .chan .chb{display:flex;gap:8px;width:100%}#phone .chan .chb .pbtn{flex:1;margin:0;padding:10px 6px;font-size:13px}
#phone .igload{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0d0a12;z-index:5}
#phone .igload svg{width:110px;height:110px}#phone .igload b{font:900 26px system-ui,sans-serif;background:linear-gradient(90deg,#3cf0ff,#b56cff,#ff3ec8);-webkit-background-clip:text;background-clip:text;color:transparent}
#phone .spin{width:26px;height:26px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#ff3ec8;animation:pspin .8s linear infinite}@keyframes pspin{to{transform:rotate(360deg)}}
#phone .stories{display:flex;gap:10px;padding:10px 12px;overflow:hidden;flex:none}#phone .st{width:54px;height:54px;border-radius:50%;padding:3px;background:linear-gradient(45deg,#3cf0ff,#ff3ec8);flex:none}#phone .st i{display:block;width:100%;height:100%;border-radius:50%;border:2px solid #0d0a12}
#phone .post{border-top:1px solid rgba(255,255,255,.08);padding-bottom:10px}
#phone .ph{display:flex;align-items:center;gap:8px;padding:8px 12px;font:700 13px system-ui,sans-serif}#phone .av{width:30px;height:30px;border-radius:50%;flex:none}
#phone .ph small{opacity:.55;font-weight:500;margin-left:auto}
#phone .post img,#phone .post canvas{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:#222}
#phone .act{display:flex;gap:16px;padding:8px 12px 2px;font-size:20px}#phone .act span{cursor:pointer}#phone .act .liked{color:#ff3e6c}
#phone .cap{padding:2px 12px;font:13px/1.4 system-ui,sans-serif}#phone .cap b{margin-right:5px}#phone .likes{padding:0 12px;font:700 13px system-ui,sans-serif}
#phone .mo{background:#100c16}
#phone .vid{padding:0 0 14px;cursor:pointer}#phone canvas{position:static;inset:auto;display:block;width:100%;height:auto}
#phone .vt{display:flex;gap:10px;padding:8px 12px 0}#phone .vt .av{width:34px;height:34px}#phone .vt b{display:block;font:700 14px/1.3 system-ui,sans-serif}#phone .vt small{opacity:.6;font-size:12px}
#phone .player{position:relative;background:#000;flex:none}#phone .player canvas{display:block;width:100%;height:auto}
#phone .pbar{flex:none;height:4px;background:rgba(255,255,255,.2)}#phone .pbar i{display:block;height:100%;width:0;background:#b56cff}
#phone .play{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(0,0,0,.6);border:2px solid #fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:26px}
#phone .sub{position:absolute;left:8px;right:8px;bottom:10px;text-align:center;font:700 13px/1.35 system-ui,sans-serif;text-shadow:0 0 4px #000,0 1px 2px #000;background:rgba(0,0,0,.45);border-radius:6px;padding:4px 6px}#phone .sub:empty{display:none}
#phone .cm{display:flex;gap:8px;padding:8px 12px;font:13px/1.35 system-ui,sans-serif}#phone .cm .av{width:28px;height:28px}
#phone .calls{background:#0b0b10}
#phone .disp{height:70px;display:flex;align-items:center;justify-content:center;font:300 38px system-ui,sans-serif;letter-spacing:3px;flex:none}
#phone .keys{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 0;justify-items:center;padding:0 30px}
#phone .key{width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 30px system-ui,sans-serif;cursor:pointer}
#phone .key:active{background:rgba(255,255,255,.3)}#phone .key small{font:700 9px system-ui,sans-serif;opacity:.6;letter-spacing:2px}
#phone .crow{display:flex;justify-content:center;align-items:center;gap:40px;margin-top:16px}
#phone .callb{width:70px;height:70px;border-radius:50%;border:0;background:#2ad46a;color:#fff;font-size:30px;cursor:pointer}#phone .callb.red{background:#ff3b4a}
#phone .del{width:50px;height:50px;border:0;background:none;color:#fff;font-size:24px;cursor:pointer}
#phone .tabs{display:flex;flex:none;border-top:1px solid rgba(255,255,255,.1);margin-bottom:24px}#phone .tabs div{flex:1;text-align:center;padding:10px;font:700 13px system-ui,sans-serif;opacity:.55;cursor:pointer}#phone .tabs .on{opacity:1;color:#2ad46a}
#phone .ct{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer}#phone .ct .av{width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:20px}#phone .ct b{display:block;font:700 15px system-ui,sans-serif}#phone .ct small{opacity:.6}
#phone .incall{background:linear-gradient(#1b1030,#05030a);align-items:center}
#phone .incall .big{width:110px;height:110px;border-radius:50%;margin:60px 0 14px;display:flex;align-items:center;justify-content:center;font-size:52px;background:linear-gradient(135deg,#3cf0ff,#b56cff)}
#phone .incall h3{margin:0;font:700 24px system-ui,sans-serif}#phone .incall p{margin:6px 0 0;opacity:.7;font:500 15px system-ui,sans-serif}
#phone .lines{width:84%;min-height:150px;margin-top:26px;font:600 15px/1.45 system-ui,sans-serif;text-align:center;color:#e6dcff}
#phone .lines div{margin-bottom:8px;animation:pfade .35s}@keyframes pfade{from{opacity:0;transform:translateY(6px)}}
#phone .incall .callb{position:absolute;bottom:70px}
#phone .bootv{background:#000;align-items:center;justify-content:center}
#phone .boot{font:italic 900 46px/0.95 "Arial Black",sans-serif;text-align:center;color:#fff;text-shadow:0 0 10px #ff3ec8,0 0 30px #ff3ec8;animation:pglow 1.4s ease-out}#phone .boot span{display:block;color:#8ff9ff;text-shadow:0 0 10px #22e5ff,0 0 30px #22e5ff}
#phone .boot small{display:block;margin-top:14px;font:700 12px system-ui,sans-serif;letter-spacing:6px;color:#e6dcff;text-shadow:none;opacity:.7}
@keyframes pglow{from{opacity:0;filter:blur(8px);transform:scale(.9)}60%{opacity:1;filter:none}}
#phone .offv{background:#000;align-items:center;justify-content:flex-end;padding-bottom:60px;color:rgba(255,255,255,.28);font:600 12px system-ui,sans-serif}
#phone .glitch{animation:pgl .55s steps(6) both}@keyframes pgl{0%{filter:none}20%{filter:hue-rotate(90deg) saturate(4);transform:translate(4px,-2px)}40%{filter:invert(1);transform:translate(-6px,3px) skewX(8deg)}60%{filter:hue-rotate(200deg) contrast(3);transform:translate(3px,0)}80%{filter:brightness(3) saturate(0)}100%{filter:brightness(0)}}
#phone .bars{position:absolute;inset:0;z-index:40;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,0,120,.5) 0 6px,rgba(0,255,240,.45) 6px 12px,transparent 12px 40px);mix-blend-mode:screen;display:none}
#phone .bars.on{display:block;animation:pbar .5s steps(5) both}@keyframes pbar{from{background-position:0 0}to{background-position:0 160px}}
#phone .maps{background:#0d0618}#phone .mapw{position:relative;flex:1;overflow:hidden;touch-action:none;cursor:crosshair}
#phone .mapw canvas{position:absolute;inset:0;width:100%;height:100%}
#phone .mbtn{position:absolute;right:10px;width:42px;height:42px;border-radius:50%;border:2px solid #b56cff;background:rgba(20,6,40,.85);color:#fff;font:900 20px system-ui;cursor:pointer;z-index:2}
#phone .minfo{flex:none;padding:8px 12px 30px;font:600 13px/1.35 system-ui,sans-serif;color:#e6dcff;display:flex;align-items:center;gap:8px}
#phone .minfo button{margin-left:auto;border:0;border-radius:999px;padding:7px 12px;font:800 12px system-ui;background:#ff3ec8;color:#fff;cursor:pointer}
#phone .sett{background:#0b0b10}#phone .srow{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(128,128,128,.18);font:600 15px system-ui,sans-serif;cursor:pointer}
#phone .srow small{display:block;font:500 12px system-ui;opacity:.6;margin-top:2px}#phone .srow .ico{width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}
#phone .sw{margin-left:auto;width:50px;height:30px;border-radius:15px;background:#555;position:relative;flex:none;transition:background .2s}#phone .sw:after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}#phone .sw.on{background:#2ad46a}#phone .sw.on:after{left:23px}
#phone .shd{padding:18px 16px 6px;font:800 12px system-ui;letter-spacing:.08em;opacity:.55;text-transform:uppercase}
#phone .csec{padding:10px 16px 4px;font:800 12px system-ui;letter-spacing:.06em;opacity:.55;text-transform:uppercase}
#phone.light .scr{color:#14101c}#phone.light .ig,#phone.light .mo,#phone.light .calls,#phone.light .sett,#phone.light .igload{background:#f4f2f8}#phone.light .maps{background:#e8e6f0}
#phone.light .bar,#phone.light .tabs,#phone.light .ct,#phone.light .post{border-color:rgba(0,0,0,.1)}#phone.light .bk,#phone.light .key{background:rgba(0,0,0,.08)}#phone.light .key:active{background:rgba(0,0,0,.2)}
#phone.light .del{color:#14101c}#phone.light .ct .av{background:#ddd8ea!important}#phone.light .sb{color:#14101c;text-shadow:none}#phone.light .home .sb{color:#fff}#phone.light .incall{background:linear-gradient(#efe9ff,#d8d0f0)}#phone.light .lines{color:#2a1840}
#phone.light .home{background:radial-gradient(ellipse at 50% 120%,#ffd0ef 0,#ff8ad8 30%,transparent 62%),linear-gradient(#8fd8ff,#c9a8ff 55%,#ffb8e0)}#phone.light .stories .st i{border-color:#f4f2f8}#phone.light .minfo{color:#2a1840}
#phone.light .vt small,#phone.light .ph small{opacity:.6}#phone.light .hb{background:rgba(0,0,0,.55)}
#pToast{position:fixed;right:24px;top:110px;z-index:7;max-width:300px;background:rgba(20,10,30,.88);border:1px solid #b56cff;border-radius:14px;padding:8px 12px;color:#fff;font:600 13px system-ui,sans-serif;display:flex;gap:8px;align-items:center;transition:opacity .4s,transform .4s;pointer-events:none}
#phone .post img.av,#phone img.av{width:30px;height:30px;aspect-ratio:auto;object-fit:cover;background:#333;display:block}#phone .un{cursor:pointer}#phone .st img{display:block;width:100%;height:100%;border-radius:50%;border:2px solid #0d0a12;object-fit:cover;cursor:pointer}
#phone .prof{background:#0d0a12}#phone .ph2{display:flex;align-items:center;gap:14px;padding:14px 16px 6px}#phone .bigav{width:86px;height:86px;border-radius:50%;padding:3px;background:linear-gradient(45deg,#3cf0ff,#ff3ec8);flex:none}#phone .bigav img{width:100%;height:100%;border-radius:50%;border:3px solid #0d0a12;display:block}
#phone .stt{display:flex;flex:1;justify-content:space-around;text-align:center;font:800 16px system-ui,sans-serif}#phone .stt small{display:block;font:500 11px system-ui,sans-serif;opacity:.7}
#phone .bio{padding:4px 16px 10px;font:13px/1.45 system-ui,sans-serif;white-space:pre-line}#phone .bio b{display:block;font-size:15px}
#phone .pbtn{margin:0 16px 12px;padding:8px;border-radius:9px;background:#ff3ec8;color:#fff;text-align:center;font:800 13px system-ui,sans-serif;cursor:pointer}#phone .pbtn.f{background:rgba(255,255,255,.14)}
#phone .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}#phone .pgrid img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;cursor:pointer}
#phone .vcm{padding:2px 12px;font:13px system-ui,sans-serif;opacity:.6;cursor:pointer}
#phone .sheet{position:absolute;left:0;right:0;bottom:0;height:74%;background:#17121f;border-radius:18px 18px 0 0;z-index:9;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.6);color:#fff}
#phone .sheet .sh{padding:12px;text-align:center;font:800 14px system-ui,sans-serif;border-bottom:1px solid rgba(255,255,255,.1);position:relative;flex:none}#phone .sheet .x{position:absolute;right:14px;top:8px;cursor:pointer;font-size:20px}
#phone .chips{display:flex;gap:6px;padding:6px 10px;flex-wrap:wrap;flex:none}#phone .chips span{padding:6px 11px;border-radius:14px;background:rgba(255,255,255,.12);font:700 12px system-ui,sans-serif;cursor:pointer}
#phone .cin{display:flex;gap:6px;padding:6px 10px 28px;flex:none}#phone .cin input{flex:1;min-width:0;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#fff;border-radius:18px;padding:9px 12px;font:14px system-ui,sans-serif;outline:none;user-select:text;-webkit-user-select:text}#phone .cin button{border:0;border-radius:18px;background:#ff3ec8;color:#fff;font:800 13px system-ui,sans-serif;padding:0 14px;cursor:pointer}
#phone .scr.camon{background:transparent}#phone.camon .bez{background:transparent;box-shadow:0 0 0 2px #4a3a5c,0 18px 50px rgba(0,0,0,.7),0 0 30px rgba(255,62,200,.25),inset 0 0 0 13px #1d1527}#phone .camv{background:transparent;padding-top:0}#phone .camv .ctop{flex:none;height:70px;padding-top:38px;background:#000;display:flex;align-items:center;justify-content:center;font:800 12px system-ui,sans-serif;letter-spacing:.18em;color:#ffd23f}
#phone .camv .vf{flex:1;position:relative;cursor:grab;touch-action:none}#phone .camv .vf:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.18),rgba(255,255,255,.18)) 33.3% 0/1px 100% no-repeat,linear-gradient(rgba(255,255,255,.18),rgba(255,255,255,.18)) 66.6% 0/1px 100% no-repeat,linear-gradient(rgba(255,255,255,.18),rgba(255,255,255,.18)) 0 33.3%/100% 1px no-repeat,linear-gradient(rgba(255,255,255,.18),rgba(255,255,255,.18)) 0 66.6%/100% 1px no-repeat;pointer-events:none}
#phone .camv .ctl{flex:none;height:126px;background:#000;display:flex;align-items:center;justify-content:space-around;padding-bottom:18px}
#phone .shut{width:68px;height:68px;border-radius:50%;background:#fff;box-shadow:0 0 0 5px #000,0 0 0 8px #ddd;cursor:pointer}#phone .shut:active{transform:scale(.92)}
#phone .cbtn{width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:21px;cursor:pointer;overflow:hidden}#phone .cbtn img{width:100%;height:100%;object-fit:cover}
#phone .camv .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .3s;z-index:2}
#phone .camv .cpost{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);padding:9px 16px;border-radius:18px;background:#ff3ec8;color:#fff;font:800 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap;display:none;z-index:3;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#phone .camv .chint{position:absolute;left:0;right:0;top:8px;text-align:center;font:700 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;opacity:.8;pointer-events:none}
#phone .app{position:relative}#phone .app .bdg{position:absolute;right:2px;top:-4px;min-width:20px;height:20px;border-radius:10px;background:#ff2b4a;color:#fff;font:800 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px rgba(0,0,0,.3)}
#phone .osv{display:flex;flex-direction:column;align-items:center;padding:26px 18px;gap:12px;text-align:center}#phone .osv .boot{position:static;font-size:40px}#phone .osv p{margin:0;font:13px/1.45 system-ui,sans-serif;opacity:.8}
#phone .osv .pbtn{margin:6px 0 0;padding:11px 20px;align-self:stretch}#phone .upbar{align-self:stretch;height:10px;border-radius:5px;background:rgba(128,128,128,.3);overflow:hidden}#phone .upbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3cf0ff,#ff3ec8)}
#phone .upct{font:900 30px system-ui,sans-serif}#phone .new{align-self:stretch;text-align:left;font:13px/1.6 system-ui,sans-serif;background:rgba(128,128,128,.12);border-radius:12px;padding:10px 14px}
#phone.light .prof{background:#f4f2f8}#phone.light .bigav img{border-color:#f4f2f8}
/* ---- Rota Neon OS 2.0: interface nova ---- */
#phone.os2 .home{background:radial-gradient(circle at 18% 18%,rgba(60,240,255,.55),transparent 42%),radial-gradient(circle at 85% 30%,rgba(255,62,200,.6),transparent 46%),radial-gradient(circle at 50% 95%,rgba(181,108,255,.8),transparent 55%),linear-gradient(160deg,#06020f,#140628 60%,#06020f)}
#phone.os2 .home:before{display:none}
#phone.os2 .clock{font:800 76px/1 system-ui,sans-serif;letter-spacing:-2px;margin-top:40px;background:linear-gradient(180deg,#fff,#ffd0f0);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 14px rgba(255,62,200,.6))}
#phone.os2 .date{text-transform:uppercase;letter-spacing:.2em;font-size:11px}
#phone.os2 .app svg{border-radius:17px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5)) saturate(1.15)}
#phone.os2 .dock{background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.06));backdrop-filter:blur(18px) saturate(1.8);border:1px solid rgba(255,255,255,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 30px rgba(0,0,0,.35);border-radius:32px}
#phone.os2 .bar{font:800 22px system-ui,sans-serif;letter-spacing:-.3px;border-bottom:0}
#phone.os2 .bk{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
#phone.os2 .srow{border-bottom:0;margin:4px 10px;border-radius:14px;background:rgba(128,128,128,.12)}
#phone.os2 .shd{padding-left:22px}
#phone.os2 .tabs{border-top:0;margin:0 12px 26px;border-radius:18px;background:rgba(128,128,128,.16)}
/* ---- modo Blend (vidro liquido): barras, botoes e abas de vidro mostrando o app por tras (menos o Mapas) ---- */
#phone.blend .view:not(.maps):not(.camv):not(.home):not(.incall):not(.bootv):not(.offv){padding-top:0}
#phone.blend .view:not(.maps):not(.camv)>.bar{position:relative;z-index:6;height:96px;padding-top:44px;margin-bottom:-96px;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.04));backdrop-filter:blur(16px) saturate(1.9) brightness(1.08);-webkit-backdrop-filter:blur(16px) saturate(1.9);border-bottom:1px solid rgba(255,255,255,.3);box-shadow:inset 0 -1px 0 rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.25)}
#phone.blend .view:not(.maps):not(.camv)>.bar+.scroll,#phone.blend .ig .feed{padding-top:96px}
#phone.blend .view:not(.maps):not(.camv)>.bar+:not(.scroll):not(.tabs):not(.stories):not(.ned){margin-top:96px}
#phone .feed .stories{display:none}#phone.blend .ig>.stories{display:none}#phone.blend .feed .stories{display:flex}
#phone.blend .bk{background:rgba(255,255,255,.08);backdrop-filter:blur(10px) saturate(2) brightness(1.15);-webkit-backdrop-filter:blur(10px) saturate(2);border:1px solid rgba(255,255,255,.4);box-shadow:inset 0 1px 1px rgba(255,255,255,.6),inset 0 -2px 4px rgba(0,0,0,.15),0 4px 12px rgba(0,0,0,.3)}
#phone.blend .tabs{position:relative;z-index:6;margin:-72px 14px 26px;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05));backdrop-filter:blur(16px) saturate(1.9);-webkit-backdrop-filter:blur(16px) saturate(1.9);border:1px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 8px 22px rgba(0,0,0,.3)}
#phone.blend .calls .scroll{padding-bottom:80px}
#phone.blend .sheet{background:linear-gradient(180deg,rgba(40,30,55,.35),rgba(20,14,30,.55));backdrop-filter:blur(22px) saturate(1.8);-webkit-backdrop-filter:blur(22px) saturate(1.8);border-top:1px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 -10px 30px rgba(0,0,0,.4)}
#phone.blend .chips span,#phone.blend .cin input,#phone.blend .pbtn.f{background:rgba(255,255,255,.1);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.28)}
#phone.blend .dock{background:rgba(255,255,255,.08);backdrop-filter:blur(22px) saturate(2.2) brightness(1.1)}
#phone.blend .srow{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
#phone.light.blend .view:not(.maps):not(.camv)>.bar{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.25))}
#phone .sb.qa{pointer-events:auto;cursor:pointer}#phone .sb.qa:after{content:"";position:absolute;left:50%;top:2px;width:34px;height:4px;margin-left:-17px;border-radius:2px;background:rgba(255,255,255,.35)}
#phone .dim{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:40;border-radius:36px}
#phone .qm{position:absolute;left:8px;right:8px;top:8px;z-index:35;border-radius:26px;padding:44px 16px 16px;background:rgba(18,12,28,.86);backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.6);transform:translateY(-110%);transition:transform .28s cubic-bezier(.2,.9,.3,1.1);color:#fff}
#phone .qm.on{transform:none}#phone .qm .qr{display:flex;align-items:center;gap:12px;margin:10px 0;font:700 13px system-ui,sans-serif}#phone .qm .qr span{width:26px;text-align:center;font-size:20px}
#phone .qm input[type=range]{flex:1;height:34px;-webkit-appearance:none;appearance:none;background:rgba(255,255,255,.15);border-radius:17px;outline:none;overflow:hidden;cursor:pointer}
#phone .qm input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:34px;border-radius:50%;background:#fff;box-shadow:-400px 0 0 383px rgba(255,255,255,.85)}
#phone .qm b{display:block;text-align:center;font:800 12px system-ui,sans-serif;opacity:.7;letter-spacing:.12em}
#phone .tvbr{display:flex;align-items:center;gap:10px;align-self:stretch;font:700 13px system-ui,sans-serif}#phone .tvbr input{flex:1;accent-color:#ff3ec8}
#pToast.hide{opacity:0;transform:translateX(30px)}#pToast svg{width:28px;height:28px;flex:none}

#phone .qt{display:flex;gap:10px;margin-top:12px}
#phone .qt>div{flex:1;border-radius:18px;padding:10px 12px;background:rgba(255,255,255,.12);cursor:pointer;display:flex;flex-direction:column;gap:2px;min-width:0}
#phone .qt>div.on{background:#3c8cff}
#phone .qt span{font-size:18px}#phone .qt b{font:800 13px system-ui,sans-serif;text-align:left;opacity:1;letter-spacing:0}#phone .qt small{font:600 10px system-ui,sans-serif;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#phone .dbar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}#phone .dbar i{display:block;height:100%}
#phone .nsl{font:600 12px system-ui,sans-serif;opacity:.75;min-height:15px}
#phone .chan>div:nth-child(2){flex:1;min-width:0}#phone .chan .mon{display:block;color:#ffd23f;font:700 11px/1.3 system-ui,sans-serif;margin-top:3px}
#phone .camv .ctop span{margin:0 8px;opacity:.55;cursor:pointer;padding:4px 8px;border-radius:12px}#phone .camv .ctop span.on{opacity:1;color:#ffd23f}
#phone .shut.vid{background:radial-gradient(circle,#ff2b4a 0 55%,#fff 57%)}#phone .shut.vid.on{background:radial-gradient(circle,#ff2b4a 0 28%,#fff 30%);animation:recp 1s infinite}@keyframes recp{50%{box-shadow:0 0 0 5px #000,0 0 0 8px #ff2b4a}}
#phone .camv .crec{position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.55);color:#ff4a5a;font:800 14px system-ui,sans-serif;padding:4px 12px;border-radius:12px;display:none;z-index:3;pointer-events:none}
#phone .gal{background:#0d0a12}#phone .ggrid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:3px}#phone .gi{position:relative;aspect-ratio:1;background:#221a2e;overflow:hidden;cursor:pointer;display:flex;align-items:center;justify-content:center}#phone .gi img{width:100%;height:100%;object-fit:cover}#phone .gi i{font-size:30px;font-style:normal}#phone .gi span{position:absolute;right:4px;bottom:4px;background:rgba(0,0,0,.6);color:#fff;font:700 11px system-ui,sans-serif;padding:2px 6px;border-radius:8px}
#phone .gnote{font:12px/1.4 system-ui,sans-serif;opacity:.65;padding:10px 14px;text-align:center}#phone .glo{padding:40px;text-align:center;opacity:.5}
#phone .gview{position:relative;background:#000;display:flex;align-items:center;justify-content:center;height:380px;flex:none;overflow:hidden}#phone .gview video,#phone .gview img{width:100%;height:100%;object-fit:contain;display:block}
#phone .gact{display:flex;gap:8px;padding:12px;flex-wrap:wrap;justify-content:center}#phone .gact .pbtn{padding:9px 14px;font-size:14px;margin:0}
#phone .fsb{position:absolute;right:8px;bottom:8px;z-index:8;width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);color:#fff;font:900 18px system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
#phone.fs .notch,#phone.fs .sb{opacity:0!important;pointer-events:none!important}
#phone .fsx{position:absolute!important;inset:0;z-index:45;background:#000;margin:0!important;border-radius:0;display:flex;align-items:center;justify-content:center}
#phone .fsx.fsl{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg)}
#phone .fsx>canvas,#phone .fsx>video,#phone .fsx>img{width:100%!important;height:100%!important;object-fit:contain}
#phone .neon{padding-top:0;background:#000}#phone .nv{position:absolute;inset:0;overflow:hidden;background:#000}#phone .nvid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;touch-action:none}
#phone .nvid canvas,#phone .nvid video{width:100%!important;height:100%!important;object-fit:cover;display:block}
#phone .ntop{position:absolute;left:0;right:0;top:38px;display:flex;align-items:center;gap:10px;padding:6px 12px;z-index:5;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.7)}#phone .ntop b{font:900 20px system-ui,sans-serif}#phone .ntop small{opacity:.75;font:700 12px system-ui,sans-serif}
#phone .nv.fsx .ntop{top:10px}
#phone .nside{position:absolute;right:8px;bottom:110px;display:flex;flex-direction:column;gap:14px;z-index:5;align-items:center}#phone .nside span{display:flex;flex-direction:column;align-items:center;color:#fff;font-size:28px;cursor:pointer;text-shadow:0 2px 8px rgba(0,0,0,.8)}#phone .nside span.liked{color:#ff3e6a}#phone .nside small{font:800 12px system-ui,sans-serif}#phone .nside .nup,#phone .nside .ndn{font-size:18px;opacity:.8;background:rgba(0,0,0,.35);border-radius:50%;width:34px;height:34px;justify-content:center}
#phone .ncap{position:absolute;left:12px;right:64px;bottom:58px;display:flex;gap:9px;align-items:flex-start;color:#fff;font:600 14px/1.35 system-ui,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.9);z-index:5}#phone .ncap .av{width:34px;height:34px;border-radius:50%;flex:none}
#phone .nv .fsb{bottom:16px;right:12px}#phone .nmiss{color:#fff;opacity:.7;text-align:center;font:700 16px system-ui,sans-serif}
#phone .igb{margin-left:auto;font-size:20px;cursor:pointer;padding:0 6px}#phone .igb+.igb{margin-left:0}
#phone .tpost{min-height:200px;display:flex;align-items:center;justify-content:center;text-align:center;padding:28px 22px;color:#fff;font:900 22px/1.3 system-ui,sans-serif;text-shadow:0 2px 10px rgba(0,0,0,.35);word-break:break-word}
#phone .mtabs{display:flex;gap:8px;padding:8px 12px;flex:none}#phone .mtabs span{padding:6px 14px;border-radius:16px;background:rgba(255,255,255,.1);font:700 13px system-ui,sans-serif;cursor:pointer}#phone .mtabs span.on{background:#fff;color:#111}
#phone .chan{display:flex;align-items:center;gap:12px;padding:12px;flex-wrap:wrap}#phone .chan img{width:58px;height:58px;border-radius:50%}#phone .chan b{display:block;font:800 17px system-ui,sans-serif}#phone .chan small{opacity:.65;font:12px system-ui,sans-serif}#phone .chan .pbtn{width:100%;margin:6px 0 0;background:#ff2b4a;color:#fff}
#phone .vt img.av{width:30px;height:30px;border-radius:50%;flex:none}
#phone .hot{font-style:normal;background:#ff2b4a;color:#fff;border-radius:6px;padding:1px 6px;font-size:11px}
#phone .cmh{flex:none;padding:8px 12px;margin:0 10px;border-radius:12px;background:rgba(255,255,255,.08);font:700 13px system-ui,sans-serif;cursor:pointer;display:flex;gap:6px;align-items:center}#phone .cmh small{margin-left:auto;opacity:.6;font-weight:500}
#phone .cms{cursor:pointer}
#phone .player canvas{display:block;width:100%;height:auto}
#phone .tl{background:#000;color:#e7e9ea}#phone .mu{background:linear-gradient(#2a0a3a,#0d0a12 60%);color:#fff}
#phone .tlogo{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;background:#1d9bf0;color:#fff;font:900 24px/1 system-ui,sans-serif;font-style:italic}
#phone .tcmp{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.12);flex:none}#phone .tcmp .av{width:32px;height:32px;border-radius:50%}
#phone .tcmp input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:inherit;font:15px system-ui,sans-serif}#phone .tcmp button{border:0;border-radius:16px;padding:7px 12px;background:#1d9bf0;color:#fff;font:800 13px system-ui,sans-serif;cursor:pointer}
#phone .tw{display:flex;gap:10px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.1)}#phone .tw .av{width:38px;height:38px;border-radius:50%;flex:none;cursor:pointer}#phone .twb{flex:1;min-width:0;font:14px/1.35 system-ui,sans-serif}#phone .twb small{opacity:.55}#phone .twt{margin:2px 0 6px;word-wrap:break-word}
#phone .twa{display:flex;justify-content:space-between;max-width:220px;opacity:.75;font-size:13px}#phone .twa span{cursor:pointer}#phone .twa .liked{color:#f91880;opacity:1}
#phone .mnow{flex:none;display:flex;flex-direction:column;align-items:center;padding:14px 22px 6px;text-align:center}#phone .mart{width:150px;height:150px;border-radius:22px;background:linear-gradient(135deg,#ff3ec8,#3cf0ff);display:flex;align-items:center;justify-content:center;font-size:72px;box-shadow:0 12px 40px rgba(255,62,200,.35);margin-bottom:12px}
#phone .mnow b{font:800 18px system-ui,sans-serif}#phone .mnow small{opacity:.6;font:12px system-ui,sans-serif;margin-top:2px}
#phone .mpb{width:100%;height:5px;border-radius:3px;background:rgba(255,255,255,.18);margin-top:12px;overflow:hidden}#phone .mpb i{display:block;height:100%;width:0;background:#fff}
#phone .mtm{width:100%;display:flex;justify-content:space-between;font:600 11px system-ui,sans-serif;opacity:.6;margin-top:4px}
#phone .mctl{display:flex;gap:34px;font-size:30px;margin-top:6px}#phone .mctl span{cursor:pointer}#phone .mctl .pp{font-size:40px}
#phone .mrow{display:flex;gap:12px;align-items:center;padding:10px 16px;font:600 13px system-ui,sans-serif;cursor:pointer;border-radius:12px;margin:0 8px}#phone .mrow.on{background:rgba(255,255,255,.1);color:#ff8ad8}#phone .mrow span{width:20px;text-align:center}
#phone .mcred{padding:12px 18px 20px;font:11px/1.4 system-ui,sans-serif;opacity:.5}
#phone.light .tl{background:#fff;color:#0f1419}#phone.light .tw,#phone.light .tcmp{border-color:rgba(0,0,0,.1)}

#phone .gm{background:#05010f;padding-top:0}
#phone .gsurf{position:absolute;inset:0;overflow:hidden;touch-action:none}#phone .gsurf.g3d{background:transparent}
#phone .gcv{position:absolute;inset:0;width:100%;height:100%;display:block}
#phone .ghud{position:absolute;left:0;right:0;top:40px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;pointer-events:none;font:800 14px system-ui,sans-serif;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.8);z-index:3}
#phone .ghud b{font:900 28px system-ui,sans-serif;width:100%;text-align:center}#phone .ghud span{background:rgba(10,4,24,.55);border-radius:12px;padding:3px 10px}#phone .ghud .gd{background:linear-gradient(90deg,#ff3ec8,#7a4dff)}
#phone .gmsg{width:100%;text-align:center;font:900 20px system-ui,sans-serif;color:#ffd23f;margin-top:30px}
#phone .rnbar{background:linear-gradient(90deg,#1a0630,#3a0a5a)}#phone .rnlogo{flex:1;font:italic 900 20px 'Arial Black',system-ui;color:#ff3ec8}#phone .rnlogo b{color:#3cf0ff}
#phone .rnw{padding:12px}#phone .rnhero{background:linear-gradient(135deg,#ff3ec8,#7a4dff 60%,#3cf0ff);border-radius:18px;padding:16px;color:#fff;display:flex;flex-direction:column;gap:4px;margin-bottom:12px}#phone .rnhero b{font:900 18px system-ui}#phone .rnhero small{opacity:.85}
#phone .rnsec{font:900 15px system-ui;color:#fff;margin:4px 2px 8px;letter-spacing:.5px}#phone .rnarc{margin-bottom:8px}#phone .rnarc .rnblk{margin-bottom:8px;padding:8px 10px}#phone .rnblk{display:flex;align-items:center;gap:10px;background:#0a1a4a;border:2px solid #3cf0ff;border-radius:16px;padding:10px 12px;margin-bottom:14px;color:#fff;cursor:pointer;box-shadow:0 0 14px rgba(60,240,255,.35)}#phone .rnblk i{font-style:normal;font-size:30px}#phone .rnblk div{flex:1;display:flex;flex-direction:column}#phone .rnblk small{opacity:.7}#phone .rnblk .pbtn{margin:0;padding:8px 16px}
#phone .rngrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 6px}#phone .rnt{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;font:600 11px system-ui;text-align:center}#phone .rnt i{width:50px;height:50px;display:block}#phone .rnt svg{width:100%;height:100%}
#phone .rnrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 4px;border-bottom:1px solid rgba(128,128,128,.25);font:600 14px system-ui}#phone .rnsw{width:46px;height:26px;border-radius:13px;background:rgba(128,128,128,.4);position:relative;cursor:pointer;flex:none}#phone .rnsw::after{content:'';position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}#phone .rnsw.on{background:#2ad46a}#phone .rnsw.on::after{left:23px}
#phone .rnout{margin-top:22px;background:#ff3b4e!important;color:#fff;text-align:center}
#phone .bpad span{font-size:18px}
#phone .brbar{gap:6px}#phone .burl{flex:1;min-width:0;font:600 13px system-ui;padding:7px 12px;border-radius:16px;border:0;background:rgba(128,128,128,.22);color:inherit}
#phone .brw{padding:14px}#phone .brh{display:flex;flex-direction:column;align-items:center;gap:16px;padding-top:30px}#phone .brlogo{font:italic 900 26px 'Arial Black',system-ui;background:linear-gradient(90deg,#ff3ec8,#3cf0ff);-webkit-background-clip:text;background-clip:text;color:transparent}#phone .brlogo b{font-style:normal}
#phone .bq{width:100%;font:600 15px system-ui;padding:12px 16px;border-radius:24px;border:2px solid #3cf0ff;background:rgba(128,128,128,.12);color:inherit}
#phone .brq{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;width:100%}#phone .brc{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:14px;background:rgba(128,128,128,.14);cursor:pointer;font:700 12px system-ui}#phone .brc i{width:44px;height:44px;font-style:normal;font-size:36px;line-height:44px;text-align:center}#phone .brc svg{width:100%;height:100%}
#phone .brr{padding:12px;border-radius:12px;background:rgba(128,128,128,.12);margin:10px 0;cursor:pointer}#phone .brr b{color:#3cf0ff}#phone .brr p,#phone .brn{margin:4px 0 0;font:13px/1.4 system-ui;opacity:.8}
#phone .brx{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:40px 10px}#phone .brx i{font-style:normal;font-size:54px}#phone .brx b{font:800 17px system-ui}#phone .brx p{opacity:.75;margin:0}
#phone .gov{display:flex;flex-direction:column;gap:10px}#phone .govh{background:#0b3d2a;color:#fff;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:2px;border-bottom:4px solid #ffd23f}#phone .govh b{font:900 16px system-ui}#phone .govh small{opacity:.8}
#phone .gn{display:flex;gap:10px;padding:10px;border-radius:12px;background:rgba(128,128,128,.12)}#phone .gn i{font-style:normal;font-size:26px}#phone .gn b{font:800 14px system-ui}#phone .gn p{margin:3px 0 0;font:12.5px/1.4 system-ui;opacity:.8}
#phone .gmenu{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:30px;background:linear-gradient(180deg,rgba(10,2,26,.1),rgba(10,2,26,.75) 60%);color:#fff}
#phone .gt{font:italic 900 30px/1 system-ui,sans-serif;letter-spacing:.04em;color:#fff;text-shadow:0 0 18px #ff3ec8,0 4px 0 #6a1aa8}#phone .gt b{font-size:52px;background:linear-gradient(90deg,#ffd23f,#ff3ec8,#7af6ff);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 4px 0 #3a0a6a)}
#phone .gt.f{text-shadow:0 0 18px #ff8a2a,0 4px 0 #8a1a0a}#phone .gt.f b{background:linear-gradient(90deg,#fff3b0,#ff8a2a,#ff2b4a);-webkit-background-clip:text;background-clip:text}
#phone .gmenu p{font:700 15px system-ui,sans-serif;margin:4px 0}#phone .gmenu small{font:12px/1.4 system-ui,sans-serif;opacity:.75}#phone .gbest{font:800 14px system-ui,sans-serif;color:#ffd23f}
#phone .gcoin{font:900 16px system-ui,sans-serif;color:#ffd23f;text-shadow:0 2px 6px #000}#phone .gshopb{font:800 14px system-ui,sans-serif;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:20px;padding:8px 18px;cursor:pointer}
#phone .mmy{display:flex;align-items:center;justify-content:space-between;margin:12px 4px 4px;font-size:14px}#phone .mmy button,#phone .mdel{background:rgba(255,255,255,.14);border:0;color:inherit;border-radius:10px;padding:5px 10px;font:inherit;font-weight:700;cursor:pointer}#phone .mdel{margin-left:auto;padding:3px 7px}
#phone .wcl .wcr{display:flex;align-items:center;gap:11px;padding:10px 14px;border-bottom:1px solid rgba(128,128,128,.13);cursor:pointer}#phone .wcl .wcr i{width:42px;height:42px;border-radius:50%;background:rgba(128,128,128,.18);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:22px;flex-shrink:0}#phone .wcl .wcr div{flex:1;min-width:0}#phone .wcl .wcr b{display:block;font:700 14px system-ui}#phone .wcl .wcr small{display:block;opacity:.6;font:500 12px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#phone .wcl .wcr em{background:#ff3ec8;color:#fff;font:800 11px system-ui;border-radius:10px;padding:2px 7px;font-style:normal}#phone .wcsec{padding:10px 14px 4px;font:800 11px system-ui;opacity:.55;text-transform:uppercase}#phone .crm.wcme{align-self:flex-end;background:linear-gradient(135deg,#ff3ec8,#7a4dff);color:#fff;border-bottom-right-radius:5px}#phone .crm small{display:block;opacity:.55;font-size:10px;text-align:right;margin-top:2px}
#phone .clc{display:flex;flex-direction:column;height:100%;background:#0c0c12;color:#fff}#phone .clh{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:8px 18px;gap:4px;overflow:hidden}#phone .clh small{opacity:.45;font:500 13px system-ui;text-align:right;word-break:break-all}#phone .clx{font:500 22px system-ui;opacity:.75;word-break:break-all;text-align:right}#phone .clr{font:300 48px system-ui;word-break:break-all;text-align:right;line-height:1.05}#phone .clk{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;padding:10px 14px 18px}#phone .clk b{height:54px;border-radius:27px;background:#2a2a34;display:flex;align-items:center;justify-content:center;font:600 22px system-ui;cursor:pointer;user-select:none}#phone .clk b.o{background:#ff3ec8}#phone .clk b.f{background:#4a4a5a}#phone .clk b.e{background:#3cf0ff;color:#111}#phone .clk b:active{filter:brightness(1.4)}
#phone .crw{flex:1;overflow-y:auto;padding:10px 10px 4px;display:flex;flex-direction:column;gap:8px}#phone .crm{max-width:84%;padding:9px 12px;border-radius:16px;font:500 14px/1.35 system-ui;white-space:pre-wrap;word-wrap:break-word}#phone .crm.me{align-self:flex-end;background:#7a4dff;color:#fff;border-bottom-right-radius:5px}#phone .crm.ai{align-self:flex-start;background:rgba(128,128,128,.16);border-bottom-left-radius:5px}#phone .crm.ai b{color:#ff3ec8}#phone .cri{display:flex;gap:6px;padding:8px}#phone .cri input{flex:1;min-width:0;border-radius:18px;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.1);color:inherit;padding:9px 13px;font:500 14px system-ui;outline:none}#phone .cri button{border:0;border-radius:18px;background:#ff3ec8;color:#fff;font:800 14px system-ui;padding:0 14px;cursor:pointer}#phone .crc{display:flex;gap:6px;overflow-x:auto;padding:0 8px 4px;flex-shrink:0}#phone .crc span{flex-shrink:0;font:600 12px system-ui;padding:6px 10px;border-radius:14px;background:rgba(60,240,255,.15);cursor:pointer}#phone .crbox{display:flex;flex-direction:column;height:100%}
#phone .gshop{width:100%;max-height:34%;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding:2px}#phone .gsk{display:flex;align-items:center;gap:10px;background:rgba(10,4,24,.72);border:2px solid rgba(255,255,255,.12);border-radius:14px;padding:8px 10px;cursor:pointer;text-align:left}#phone .gsk.sel{border-color:#3cf0ff;box-shadow:0 0 12px rgba(60,240,255,.5)}#phone .gsk i{width:30px;height:30px;border-radius:50%;flex:none;border:3px solid}#phone .gsk b{flex:1;font:800 14px system-ui,sans-serif}#phone .gsk span{font:800 13px system-ui,sans-serif;color:#ffd23f}#phone .gsk span.own{color:#7dff5c}
#phone .gmenu .pbtn{background:linear-gradient(90deg,#ff3ec8,#7a4dff);color:#fff;font-size:20px;padding:12px 40px;border-radius:30px;box-shadow:0 6px 20px rgba(255,62,200,.5)}
#phone .gx{position:absolute;right:12px;top:42px;z-index:6;border:0;border-radius:50%;width:34px;height:34px;background:rgba(0,0,0,.45);color:#fff;font:700 16px system-ui;cursor:pointer}
#phone .gpad{position:absolute;left:10px;right:10px;bottom:26px;display:flex;gap:10px;z-index:4}#phone .gpad i{flex:1}
#phone .gpad span{width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;font-size:24px;color:#fff;cursor:pointer;backdrop-filter:blur(4px)}
#phone .gsurf.g3d .gmenu{justify-content:flex-end;padding-bottom:50px;background:linear-gradient(180deg,transparent 45%,rgba(10,2,26,.85))}#phone .gsurf.g3d .gt{font-size:22px}#phone .gsurf.g3d .gt b{font-size:40px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

// ---------- icones (SVG feitos aqui) ----------
const ic={
 smd:`<svg viewBox="0 0 64 64"><defs><linearGradient id="smdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b56cff"/><stop offset="1" stop-color="#ff3ec8"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#smdg)"/><ellipse cx="24" cy="16" rx="5" ry="12" fill="#7d45e8" transform="rotate(-12 24 16)"/><path d="M38 10q6 2 3 12" stroke="#7d45e8" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="32" cy="36" r="15" fill="#7d45e8"/><circle cx="26" cy="33" r="5" fill="#fff"/><circle cx="38" cy="34" r="3.5" fill="#fff"/><circle cx="27" cy="34" r="2.5" fill="#111"/><circle cx="38" cy="35" r="1.8" fill="#111"/><rect x="29" y="43" width="6" height="5" rx="1" fill="#fff"/><circle cx="32" cy="40" r="2" fill="#ff8ac8"/></svg>`,
 sfg:`<svg viewBox="0 0 64 64"><defs><linearGradient id="sfgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0a5a"/><stop offset="1" stop-color="#ff8a5a"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#sfgg)"/><path d="M20 20l-3-12 10 9zM36 16l6-12 3 13z" fill="#ff8a2a"/><ellipse cx="32" cy="32" rx="16" ry="17" fill="#ff8a2a"/><rect x="15" y="22" width="34" height="6" rx="3" fill="#ff2b4a"/><ellipse cx="38" cy="32" rx="5" ry="6" fill="#fff"/><ellipse cx="40" cy="33" rx="2.5" ry="4" fill="#111"/><ellipse cx="33" cy="40" rx="9" ry="7" fill="#fff3e0"/><path d="M10 54h44" stroke="#7dff9a" stroke-width="6" stroke-linecap="round"/></svg>`,
 insta:`<svg viewBox="0 0 64 64"><defs><linearGradient id="giC" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#22c6d8"/><stop offset=".55" stop-color="#8a5cff"/><stop offset="1" stop-color="#ff5fb0"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#giC)"/><g transform="rotate(-10 32 32)"><rect x="18" y="15" width="28" height="33" rx="3" fill="#fff"/><rect x="21.5" y="18.5" width="21" height="19" rx="1.5" fill="#2a1840"/><circle cx="36" cy="24" r="3" fill="#ffd23f"/><path d="M22 37 L29 28 L34 33 L37 30 L42.5 37Z" fill="#3cf0ff"/></g><path d="M50 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff"/></svg>`,
 morube:`<svg viewBox="0 0 64 64"><defs><linearGradient id="gmo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a3c"/><stop offset="1" stop-color="#b03cff"/></linearGradient></defs><path d="M32 3 L57 17.5 V46.5 L32 61 L7 46.5 V17.5Z" fill="url(#gmo)"/><path d="M17 42 V22 L25 33 L32 22 L39 33 L47 22 V42" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
 calls:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#2ad46a"/><path d="M22 15c2-1 4 0 5 2l3 7c1 2 0 3-1 4l-3 2c2 5 6 9 11 11l2-3c1-1 2-2 4-1l7 3c2 1 3 3 2 5l-2 4c-1 2-3 3-5 3C29 51 13 35 14 19c0-2 1-3 3-4z" fill="#fff"/></svg>`,
 tlitter:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#ffd23f"/><circle cx="30" cy="36" r="16" fill="#ff8a3c"/><circle cx="36" cy="24" r="10" fill="#ff8a3c"/><path d="M45 22 L55 26 L45 29Z" fill="#c0392b"/><circle cx="38" cy="22" r="2.6" fill="#1a1020"/><path d="M14 36 C10 30 14 26 20 30Z" fill="#e0662a"/><path d="M24 52 L22 58 M32 52 L33 58" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></svg>`,
 gal:`<svg viewBox="0 0 64 64"><defs><linearGradient id="galg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff3ec8"/><stop offset="1" stop-color="#3cf0ff"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="#fff"/><g transform="translate(32 32)">${[0,1,2,3,4,5,6,7].map(i=>`<ellipse rx="6" ry="14" cy="-10" fill="url(#galg)" opacity=".85" transform="rotate(${i*45})"/>`).join('')}</g></svg>`,
 cam:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#3a3a44"/><rect x="12" y="20" width="40" height="28" rx="6" fill="#d8d8e0"/><rect x="24" y="15" width="16" height="8" rx="2" fill="#d8d8e0"/><circle cx="32" cy="34" r="10" fill="#22222a"/><circle cx="32" cy="34" r="6" fill="#5a7cff"/></svg>`,
 maps:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#7dff5c"/><path d="M2 40 L62 22 V34 L2 52Z" fill="#3cf0ff"/><path d="M32 12c7 0 12 5 12 12 0 9-12 22-12 22S20 33 20 24c0-7 5-12 12-12z" fill="#ff3b4a"/><circle cx="32" cy="24" r="4.5" fill="#fff"/></svg>`,
 bank:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#1d3a2a"/><text x="32" y="45" font-size="36" font-weight="900" text-anchor="middle" fill="#7dff5c" font-family="Arial Black,sans-serif">R$</text></svg>`,
 weather:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#3d7bff"/><circle cx="26" cy="26" r="10" fill="#ffd23f"/><path d="M20 46h24a8 8 0 0 0 0-16 11 11 0 0 0-21 3 7 7 0 0 0-3 13z" fill="#fff"/></svg>`,
 music:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#ff3ec8"/><path d="M26 44V18l20-5v26" fill="none" stroke="#fff" stroke-width="4"/><circle cx="21" cy="44" r="6" fill="#fff"/><circle cx="41" cy="39" r="6" fill="#fff"/></svg>`,
 settings:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#6b6b78"/><circle cx="32" cy="32" r="14" fill="none" stroke="#e8e8f0" stroke-width="7" stroke-dasharray="6 5"/><circle cx="32" cy="32" r="9" fill="#e8e8f0"/><circle cx="32" cy="32" r="4" fill="#6b6b78"/></svg>`,
 game:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#1a0630"/><text x="32" y="30" font-size="15" font-weight="900" text-anchor="middle" fill="#ff3ec8" font-family="Arial Black,sans-serif" font-style="italic">ROTA</text><text x="32" y="47" font-size="15" font-weight="900" text-anchor="middle" fill="#3cf0ff" font-family="Arial Black,sans-serif" font-style="italic">NEON</text></svg>`,
 cast:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#1b2a6b"/><rect x="13" y="16" width="38" height="26" rx="4" fill="none" stroke="#8ff9ff" stroke-width="4"/><path d="M24 50h16M32 42v8" stroke="#8ff9ff" stroke-width="4"/><path d="M19 37a6 6 0 0 1 6 6M19 31a12 12 0 0 1 12 12" fill="none" stroke="#ff3ec8" stroke-width="3" transform="translate(0,-8)"/></svg>`,
 agenda:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#fff"/><path d="M2 17a15 15 0 0 1 15-15h30a15 15 0 0 1 15 15v5H2z" fill="#ff3b4e"/><text x="32" y="17" font-size="10" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">AGENDA</text><text x="32" y="52" font-size="27" font-weight="800" text-anchor="middle" fill="#1a1a22" font-family="Arial,sans-serif">⏰</text></svg>`,
 browser:`<svg viewBox="0 0 64 64"><defs><linearGradient id="brg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3cf0ff"/><stop offset="1" stop-color="#7a4dff"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#brg)"/><circle cx="32" cy="32" r="17" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="32" cy="32" rx="7" ry="17" fill="none" stroke="#fff" stroke-width="3"/><path d="M15 32h34M18 23h28M18 41h28" stroke="#fff" stroke-width="3"/></svg>`,
 wc:`<svg viewBox="0 0 64 64"><defs><linearGradient id="wcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3ec8"/><stop offset="1" stop-color="#3cf0ff"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#wcg)"/><path d="M12 16h26a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H24l-8 6v-6h-4a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5z" fill="#fff"/><path d="M47 25h5a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5h-2v6l-8-6H33a5 5 0 0 1-4-2" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="28" r="2.6" fill="#7a4dff"/><circle cx="25" cy="28" r="2.6" fill="#7a4dff"/><circle cx="32" cy="28" r="2.6" fill="#7a4dff"/></svg>`,
 calc:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#1c1c24"/><rect x="12" y="10" width="40" height="13" rx="4" fill="#3cf0ff"/><g fill="#4a4a58"><rect x="12" y="28" width="11" height="10" rx="3"/><rect x="26.5" y="28" width="11" height="10" rx="3"/><rect x="12" y="41" width="11" height="10" rx="3"/><rect x="26.5" y="41" width="11" height="10" rx="3"/></g><rect x="41" y="28" width="11" height="23" rx="3" fill="#ff3ec8"/><text x="46.5" y="44" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">=</text></svg>`,
 craude:`<svg viewBox="0 0 64 64"><defs><linearGradient id="crg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0a4a"/><stop offset="1" stop-color="#0a0626"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#crg)"/><path d="M14 18h36a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H30l-10 8v-8h-6a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" fill="none" stroke="#3cf0ff" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 22l2.6 7.4L42 32l-7.4 2.6L32 42l-2.6-7.4L22 32l7.4-2.6z" fill="#ff3ec8"/></svg>`,
 notes:`<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="#fff6c8"/><rect x="2" y="2" width="60" height="14" rx="8" fill="#ffd23f"/><path d="M14 28h36M14 37h36M14 46h24" stroke="#c9b26a" stroke-width="3"/></svg>`
};
const FULLP=!!api.full;const OS2=()=>FULLP&&PS.os>=2;
const APPS=[['insta','InstaCraude',1],['morube','Morube',1],['calls',()=>T('Ligações','Phone'),1],['tlitter','Tlitter',0],['cam',()=>T('Câmera','Camera'),0],['gal',()=>T('Galeria','Gallery'),0],['maps',()=>T('Mapas','Maps'),1],['bank',()=>T('Banco','Bank'),0],['weather',()=>T('Clima','Weather'),0],['music',()=>T('Música','Music'),0],['notes',()=>T('Notas','Notes'),0],['agenda',()=>T('Agenda','Calendar'),0],['game','Rota Neon',0],['browser','Browser',0],['wc','WhatCraude',0],['craude','Craude',0],['calc',()=>T('Calculadora','Calculator'),0],['settings',()=>T('Ajustes','Settings'),1],['cast',()=>T('Espelhar','Mirror'),1],['smd','Morube Dance',1],['sfg','Super Fighters',1]];
const works=a=>a[0]==='cam'?OS2():a[0]==='weather'||a[0]==='tlitter'||a[0]==='music'||a[0]==='smd'||a[0]==='sfg'||a[0]==='bank'||a[0]==='notes'||a[0]==='agenda'||a[0]==='gal'||a[0]==='game'||a[0]==='browser'||a[0]==='craude'||a[0]==='calc'||a[0]==='wc'?FULLP:a[2];
const nm=a=>typeof a[1]==='function'?a[1]():a[1];

// ---------- DOM ----------
const root=document.createElement('div');root.id='phone';root.className='hidden';
root.innerHTML=`<div class="bez"><div class="scr"><div class="notch"></div><div class="sb"><span class="tm">22:00</span><span class="sn">5G ▮▮▮ 🔋</span></div>
<div class="view home"></div><div class="view ig"></div><div class="view mo"></div><div class="view calls"></div><div class="view maps"></div><div class="view sett"></div><div class="view prof"></div><div class="view camv"></div><div class="view incall"></div><div class="view bootv"></div><div class="view offv"></div><div class="view tl"></div><div class="view mu"></div><div class="view gm"></div><div class="view gal"></div><div class="view neon"></div>
<div class="qm"><div class="qmh">${''}</div></div><div class="dim"></div><div class="bars"></div><div class="hbz"></div><div class="hb"></div></div></div>`;
api.root.appendChild(root);
const toast=document.createElement('div');toast.id='pToast';toast.className='hide';api.root.appendChild(toast);
const q=s=>root.querySelector(s),scr=q('.scr');
const V={home:q('.home'),ig:q('.ig'),mo:q('.mo'),calls:q('.calls'),maps:q('.maps'),sett:q('.sett'),prof:q('.prof'),cam:q('.camv'),incall:q('.incall'),boot:q('.bootv'),off:q('.offv'),tl:q('.tl'),mu:q('.mu'),gm:q('.gm'),gal:q('.gal'),neon:q('.neon')};
let sheet=null,open=false,state='off',cur='off',timers=[],call=null,igLoaded=false;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
function clearT(){timers.forEach(clearTimeout);timers=[]}
function show(v){if(fsEl&&v!==cur)fsSet(null);if(REC&&v!=='cam')recStop(it=>{if(it)toastMsg('🎬',T('Vídeo salvo na Galeria','Video saved to Gallery'))});if(sheet&&v!==cur){sheet.remove();sheet=null}if(v!=='mo')bgm(null);cur=v;scr.classList.toggle('camon',v==='cam');root.classList.toggle('camon',v==='cam');{const t=q('.tm');if(t)t.textContent=clock()}for(const k in V)V[k].classList.toggle('on',k===v);q('.sb').style.display=(v==='boot'||v==='off')?'none':'flex';q('.sb').classList.toggle('qa',FULLP);if(v==='boot'||v==='off')qOpen(false)}
// resolucao do celular (360p a 1440p, padrao 600p): altura do celular em pixels reais da tela, sem passar do tamanho da janela
function fit(){const dpr=devicePixelRatio||1,lim=Math.min((innerHeight-28)/720,(innerWidth*.6)/360);
 if(!FULLP){const want=(api.res?api.res():600)/dpr/720;root.style.transform=`scale(${Math.min(want,lim)})`;return}
 // Full: o celular fica sempre do tamanho que o 720p tinha; 360p-1440p vira resolucao interna:
 // abaixo do tamanho da tela a imagem fica mais suave (como esticar uma imagem menor) e a camera renderiza em menos pixels
 const k=Math.min(1/dpr,lim),res=api.res?api.res():600,f=k*720*dpr/res;fit.k=k;fit.rk=Math.min(1,res/(k*720*dpr));root.style.transform=`scale(${k})`;
 scr.style.filter=f>1.05?`blur(${((f-1)*.9/(k*dpr)).toFixed(2)}px)`:''}
addEventListener('resize',fit);fit();
function clock(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
q('.sb').onclick=()=>{if(state==='on'&&FULLP){api.sfx('tap');qOpen(!qOn())}};scr.addEventListener('pointerdown',e=>{if(qOn()&&!qm.contains(e.target)&&!e.target.closest('.sb'))qOpen(false)});
{let sw=null;scr.addEventListener('pointerdown',e=>{if(!FULLP||state!=='on')return;const r=scr.getBoundingClientRect(),k=r.height/720;if(e.clientY-r.top<60*k)sw={y:e.clientY,k,op:qOn()};else if(qOn()&&qm.contains(e.target)&&e.target.tagName!=='INPUT')sw={y:e.clientY,k,op:true}});
 addEventListener('pointermove',e=>{if(!sw)return;const dy=(e.clientY-sw.y)/sw.k;if(!sw.op&&dy>36){sw=null;api.sfx('tap');qOpen(true)}else if(sw.op&&dy<-36){sw=null;qOpen(false)}});addEventListener('pointerup',()=>{sw=null})}
q('.hbz').onclick=q('.hb').onclick=()=>{if(state==='on'&&cur!=='incall'){api.sfx('tap');home()}};
root.addEventListener('pointerdown',e=>e.stopPropagation());root.addEventListener('contextmenu',e=>e.preventDefault());

// ---------- home ----------
function home(){
 const d=new Date(),days=PT()?['domingo','segunda','terça','quarta','quinta','sexta','sábado']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 V.home.innerHTML=`<div class="clock">${clock()}</div><div class="date">${days[d.getDay()]}, ${d.getDate()}/${d.getMonth()+1}</div><div class="grid">${APPS.slice(3).filter(a=>(a[0]!=='cast'||OS2())&&(FULLP||(a[0]!=='smd'&&a[0]!=='sfg'))).map(a=>`<div class="app" data-a="${a[0]}">${ic[a[0]]}<span>${nm(a)}</span></div>`).join('')}</div>
 <div class="dock">${APPS.slice(0,3).map(a=>`<div class="app" data-a="${a[0]}">${ic[a[0]]}<span>${nm(a)}</span></div>`).join('')}</div>`;
 V.home.querySelectorAll('.app').forEach(el=>el.onclick=()=>{api.sfx('tap');const a=APPS.find(x=>x[0]===el.dataset.a);if(!works(a)){crash();return}openApp(a[0])});
 const sa=V.home.querySelector('[data-a="settings"]');if(sa&&FULLP&&!(PS.os>=2)){const b=document.createElement('i');b.className='bdg';b.textContent='1';sa.appendChild(b)}
 show('home');
}
function openApp(id){if(id==='insta')insta();else if(id==='morube')morube();else if(id==='calls')calls();else if(id==='maps')maps();else if(id==='settings')settings();else if(id==='cam')camApp();else if(id==='cast')castApp();else if(id==='tlitter')titter();else if(id==='music')musicApp();else if(id==='smd'||id==='sfg')gameApp(id);else if(id==='weather')weatherApp();else if(id==='bank')bankApp();else if(id==='notes')notesApp();else if(id==='agenda')agendaApp();else if(id==='gal')galApp();else if(id==='game')rnApp();else if(id==='browser')browserApp();else if(id==='craude')craudeApp();else if(id==='calc')calcApp();else if(id==='wc')wcApp()}

// ---------- travou: apps de enfeite reiniciam o celular ----------
function crash(){
 clearT();state='crash';scr.classList.add('glitch');q('.bars').classList.add('on');api.sfx('glitch');
 later(()=>{scr.classList.remove('glitch');q('.bars').classList.remove('on');show('off');V.off.innerHTML=''},560);
 later(()=>{bootScreen();},900);
 later(()=>{state='off';show('off');V.off.innerHTML=T('desligado · aperte G duas vezes','off · press G twice')},2700);
}
function bootScreen(){V.boot.innerHTML=`<div class="boot">ROTA<span>NEON</span><small>${T('CELULAR','PHONE')}${FULLP?' · OS '+(PS.os>=2?OS2V:'1.0'):''}</small></div>`;show('boot')}
function boot(){clearT();state='booting';bootScreen();api.sfx('boot');later(()=>{state='on';home();if(PS.fresh){PS.fresh=0;saveP();later(()=>toastMsg('✅',T('Rota Neon OS 2.0 instalado! Câmera, perfis e comentários liberados.','Rota Neon OS 2.0 installed! Camera, profiles and comments unlocked.')),400)}
  else if(FULLP&&!(PS.os>=2)&&!updToast){updToast=1;later(()=>toastMsg('📲',T('Atualização disponível: Rota Neon OS 2.0. Abra Ajustes.','Update available: Rota Neon OS 2.0. Open Settings.')),700)}},1500)}
let updToast=0;
function toastMsg(icon,t){toast.innerHTML=`<span style="font-size:22px">${icon}</span><div>${t}</div>`;toast.classList.remove('hide');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.add('hide'),4500)}

// ---------- InstaCraude ----------
const posts=[];let likeSet=new Set();
const USERS=['maré.mansa','ju.neon','rafa_da_orla','tiãozinho22','lulu.palms','bruno.drift','dona.cida','gabi.surf','kaique_motos','pri.night'];
const AVC=['#ff3ec8','#3cf0ff','#ffd23f','#7dff5c','#ff8a3c','#b56cff','#ff5f6d','#5ff3ff'];
const pick=a=>a[Math.random()*a.length|0];
function paintScene(seed){// foto de enfeite (posts iniciais): por do sol neon desenhado na hora
 const c=document.createElement('canvas');c.width=c.height=680;const g=c.getContext('2d');let s=seed*9301+49297;const r=()=>((s=(s*9301+49297)%233280)/233280);
 const gr=g.createLinearGradient(0,0,0,680);gr.addColorStop(0,'#0b0221');gr.addColorStop(.5,'#5a1250');gr.addColorStop(.72,'#ff5a7a');gr.addColorStop(.73,'#1a0a2a');gr.addColorStop(1,'#0b0618');g.fillStyle=gr;g.fillRect(0,0,680,680);
 const sx=200+r()*280;const sg=g.createLinearGradient(0,300,0,500);sg.addColorStop(0,'#fff35c');sg.addColorStop(1,'#ff2e88');g.fillStyle=sg;g.beginPath();g.arc(sx,470,120,PI,0);g.fill();g.fillStyle='#1a0a2a';for(let i=0;i<6;i++)g.fillRect(0,400+i*13,680,2+i*1.4);
 for(let i=0;i<14;i++){const w=30+r()*60,h=60+r()*200,x=r()*680;g.fillStyle='#120622';g.fillRect(x,496-h,w,h);g.fillStyle=pick(['#ffcf7a','#ff5fd2','#5ff3ff']);for(let k=0;k<12;k++)if(r()<.4)g.fillRect(x+4+r()*(w-10),496-h+6+r()*(h-12),4,5)}
 g.strokeStyle='#0a0414';g.fillStyle='#0a0414';for(let p=0;p<2;p++){const px=p?60+r()*80:520+r()*100;g.lineWidth=12;g.beginPath();g.moveTo(px,680);g.quadraticCurveTo(px+30,520,px+10,360);g.stroke();for(let k=0;k<7;k++){const a=-PI/2+(k-3)*.5;g.beginPath();g.moveTo(px+10,360);g.quadraticCurveTo(px+10+Math.cos(a)*60,350+Math.sin(a)*40,px+10+Math.cos(a)*120,380+Math.sin(a)*30+40);g.lineWidth=9;g.stroke()}}
 g.strokeStyle='rgba(60,240,255,.6)';g.lineWidth=2;for(let i=0;i<10;i++){g.beginPath();g.moveTo(340,500);g.lineTo(-400+i*150,680);g.stroke()}
 return c.toDataURL('image/jpeg',.8)}
const PI=Math.PI;
// ---------- avatares desenhados (OS 2.0): rostinhos em vez de bolinha colorida ----------
const AVK=new Map();
function hsh(u){let h=7;for(const ch of u)h=(h*31+ch.charCodeAt(0))>>>0;return h}
function avatar(u){{const f=fotoDe(u);if(f){const kk='\u0001'+f;if(AVK.has(kk))return AVK.get(kk);const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.fillStyle='#1b1030';g.fillRect(0,0,96,96);g.font='64px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f,48,54);const d=c.toDataURL('image/png');AVK.set(kk,d);return d}}const md=window.__rnMods&&window.__rnMods.av&&window.__rnMods.av(u);if(md)return md;if(AVK.has(u))return AVK.get(u);const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');let s=hsh(u)%233280;const r=()=>((s=(s*9301+49297)%233280)/233280);
 const bc=AVC[hsh(u)%AVC.length],gr=g.createLinearGradient(0,0,96,96);gr.addColorStop(0,bc);gr.addColorStop(1,'#1a0a2a');g.fillStyle=gr;g.fillRect(0,0,96,96);
 const sk=['#f1c8a5','#d9a27a','#b57a52','#8a5636','#5e3a22'][r()*5|0],hr=['#120a06','#3a2214','#7a4a1c','#d8b25a','#c0392b','#2a2a2a'][r()*6|0],sh=['#2a3a6a','#ff3ec8','#3cf0ff','#ffd23f','#7dff5c','#222','#fff'][r()*7|0];
 if(u==='você'){g.fillStyle='#2a1a40';g.beginPath();g.ellipse(48,106,38,28,0,0,7);g.fill();g.fillStyle='#ff3ec8';g.fillRect(30,82,36,24)}
 else{g.fillStyle=sh;g.beginPath();g.ellipse(48,106,38,28,0,0,7);g.fill()}
 g.fillStyle=u==='você'?'#c58c6a':sk;g.fillRect(41,60,14,18);g.beginPath();g.ellipse(48,45,19,22,0,0,7);g.fill();
 if(u==='kaique_motos'){// capacete com viseira neon
  g.fillStyle='#101018';g.beginPath();g.arc(48,44,27,PI*.92,PI*2.08);g.lineTo(74,64);g.lineTo(22,64);g.closePath();g.fill();
  const vg=g.createLinearGradient(0,36,0,56);vg.addColorStop(0,'#8ff9ff');vg.addColorStop(1,'#1a5a9a');g.fillStyle=vg;g.beginPath();g.moveTo(25,38);g.lineTo(71,38);g.lineTo(68,56);g.lineTo(28,56);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.7)';g.fillRect(32,41,14,3);g.fillStyle='#ff3ec8';g.fillRect(44,17,8,21);g.font='900 14px sans-serif';g.textAlign='center';g.fillStyle='#ff3ec8';g.fillText('K',30,32)}
 else{const lng=r()<.4,cap=r()<.2;g.fillStyle=u==='você'?'#120a06':hr;g.beginPath();g.ellipse(48,32,21,13,0,PI,2*PI);g.fill();if(lng){g.fillRect(27,30,7,32);g.fillRect(62,30,7,32)}
  if(cap){g.fillStyle=pick(['#ff3ec8','#3cf0ff','#ffd23f','#111']);g.beginPath();g.ellipse(48,30,22,11,0,PI,2*PI);g.fill();g.fillRect(48,27,30,5)}
  g.fillStyle='#1a0a12';g.fillRect(39,44,4,5);g.fillRect(53,44,4,5);g.strokeStyle='#5a1a2a';g.lineWidth=2;g.beginPath();g.arc(48,52,6,.2,PI-.2);g.stroke()}
 const d=c.toDataURL('image/png');AVK.set(u,d);return d}
const avH=(u,col)=>OS2()?`<img class="av un" data-u="${u}" src="${avatar(u)}" alt="">`:`<i class="av" style="background:${col}"></i>`;

// ---------- fotos desenhadas: moto do Kaique, crimes de outros ladroes, reviews ----------
function paintBike(seed){const c=document.createElement('canvas');c.width=c.height=680;const g=c.getContext('2d');let s=seed*7919+13;const r=()=>((s=(s*9301+49297)%233280)/233280);
 const gr=g.createLinearGradient(0,0,0,680);gr.addColorStop(0,'#05010f');gr.addColorStop(.55,'#2a0838');gr.addColorStop(1,'#08030f');g.fillStyle=gr;g.fillRect(0,0,680,680);
 for(let i=0;i<12;i++){const w=30+r()*70,h=80+r()*220,x=r()*680;g.fillStyle='#10051c';g.fillRect(x,380-h,w,h);g.fillStyle=pick(['#ff5fd2','#5ff3ff','#ffcf7a']);for(let k=0;k<10;k++)if(r()<.4)g.fillRect(x+4+r()*(w-10),380-h+6+r()*(h-12),4,5)}
 g.fillStyle='#120a1c';g.beginPath();g.moveTo(0,680);g.lineTo(250,380);g.lineTo(430,380);g.lineTo(680,680);g.fill();
 g.strokeStyle='#ffd23f';g.lineWidth=5;for(let i=0;i<6;i++){const t=i/6,y=390+t*t*300,w=4+t*16;g.beginPath();g.moveTo(340,y);g.lineTo(340,y+w*2);g.stroke()}
 g.strokeStyle='rgba(60,240,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(250,380);g.lineTo(0,680);g.moveTo(430,380);g.lineTo(680,680);g.stroke();
 for(let i=0;i<26;i++){g.strokeStyle=`rgba(${r()<.5?'255,62,200':'60,240,255'},${.25+r()*.5})`;g.lineWidth=1+r()*3;const y=300+r()*300;g.beginPath();g.moveTo(r()*200,y);g.lineTo(200+r()*260,y);g.stroke()}
 const bx=330+r()*60,by=520,col=pick(['#3cf0ff','#ff3ec8','#ffd23f']);g.save();g.translate(bx,by);g.rotate(-(.05+r()*.25));
 g.fillStyle='#000';g.shadowColor=col;g.shadowBlur=24;g.lineWidth=12;g.strokeStyle='#0a0a12';for(const wx of[-95,95]){g.beginPath();g.arc(wx,0,44,0,7);g.stroke();g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.arc(wx,0,30,0,7);g.stroke();g.strokeStyle='#0a0a12';g.lineWidth=12}
 g.fillStyle=col;g.beginPath();g.moveTo(-100,-20);g.lineTo(-30,-62);g.lineTo(60,-66);g.lineTo(110,-30);g.lineTo(90,-8);g.lineTo(-60,-8);g.closePath();g.fill();
 g.fillStyle='#14101c';g.beginPath();g.ellipse(-10,-100,26,44,-.5,0,7);g.fill();g.beginPath();g.arc(22,-148,22,0,7);g.fill();g.fillStyle=col;g.fillRect(26,-156,18,8);g.restore();g.shadowBlur=0;
 g.font='italic 900 64px "Arial Black",sans-serif';g.textAlign='left';g.fillStyle='#fff';g.shadowColor='#ff3ec8';g.shadowBlur=22;g.fillText(pick(['200 KM/H','RACHA','JARDINS → ILHA','SEM FREIO']),30,90);g.shadowBlur=0;
 return c.toDataURL('image/jpeg',.8)}
function paintCrime(seed){const c=document.createElement('canvas');c.width=c.height=680;const g=c.getContext('2d');let s=seed*331+7;const r=()=>((s=(s*9301+49297)%233280)/233280);
 g.fillStyle='#07040e';g.fillRect(0,0,680,680);for(let i=0;i<9;i++){const w=60+r()*90,h=160+r()*260,x=i*80-20;g.fillStyle='#120a1e';g.fillRect(x,440-h,w,h);g.fillStyle='#ffcf7a';for(let k=0;k<8;k++)if(r()<.35)g.fillRect(x+6+r()*(w-14),440-h+8+r()*(h-16),5,7)}
 g.fillStyle='#1a1424';g.fillRect(0,440,680,240);g.fillStyle='#ffd23f';for(let x=20;x<680;x+=90)g.fillRect(x,560,46,6);
 const blink=(x,y,c2)=>{const rg=g.createRadialGradient(x,y,0,x,y,190);rg.addColorStop(0,c2);rg.addColorStop(1,'transparent');g.fillStyle=rg;g.fillRect(x-200,y-200,400,400)};blink(120+r()*80,420,'rgba(255,32,64,.55)');blink(480+r()*80,420,'rgba(48,96,255,.55)');
 g.fillStyle='#05030a';const cx=200+r()*200;g.fillRect(cx,470,190,60);g.fillRect(cx+40,430,110,45);g.beginPath();g.arc(cx+40,532,22,0,7);g.arc(cx+150,532,22,0,7);g.fill();
 const hx=cx+240+r()*60;g.beginPath();g.arc(hx,420,20,0,7);g.fill();g.beginPath();g.moveTo(hx-22,438);g.lineTo(hx+24,438);g.lineTo(hx+34,520);g.lineTo(hx-30,520);g.fill();g.lineWidth=12;g.strokeStyle='#05030a';g.beginPath();g.moveTo(hx-10,518);g.lineTo(hx-40,580);g.moveTo(hx+12,518);g.lineTo(hx+44,572);g.stroke();
 g.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<3000;i++)g.fillRect(r()*680,r()*680,1,1);
 return c.toDataURL('image/jpeg',.75)}
function sqThumb(cv){const c=document.createElement('canvas');c.width=c.height=680;const g=c.getContext('2d');g.fillStyle='#0d0a12';g.fillRect(0,0,680,680);g.drawImage(cv,0,150,680,382);g.font='900 40px system-ui';g.fillStyle='#ffd23f';g.textAlign='center';g.fillText('⭐'.repeat(3+(Math.random()*3|0)),340,620);g.font='800 30px system-ui';g.fillStyle='#fff';g.fillText(T('REVIEW SINCERA','HONEST REVIEW'),340,100);return c.toDataURL('image/jpeg',.8)}

// textos de posts de outras pessoas (o feed nao fala so de voce)
const TXT={
 thief:()=>T(pick(['roubaram minha moto na frente da padaria 😡 placa final 7','dois caras de capuz levaram o carro do meu vizinho agora','a polícia pegou um ladrão de bicicleta na praia kkkk','CUIDADO: tem gente roubando retrovisor no Centro Velho','tentaram me assaltar no ponto de ônibus, saí correndo 😰','alguém levou as rodas do carro da minha tia 💀']),pick(['someone stole my bike in front of the bakery 😡','two hooded guys took my neighbor\'s car just now','cops caught a bicycle thief at the beach lol','HEADS UP: people stealing mirrors downtown','someone tried to rob me at the bus stop, I ran 😰','someone took the wheels off my aunt\'s car 💀'])),
 life:()=>T(pick(['pôr do sol na orla hoje 🌴🌅 #RotaNeon','noite perfeita pra dar um rolê','alguém sabe se a ponte da ilha tá liberada?','o trânsito no Centro hoje tá impossível 😩','fui na praia de madrugada, que paz','academia às 2 da manhã é outro nível 💪']),pick(['sunset at the beach today 🌴🌅 #RotaNeon','perfect night for a ride','anyone know if the island bridge is open?','downtown traffic is impossible today 😩','went to the beach at 3 AM, so peaceful','gym at 2 AM hits different 💪'])),
 review:n=>T(pick([`review honesta da ${n}: o atendente não piscou nenhuma vez. 4/5 ⭐`,`${n} de madrugada é outra vibe, as luzes parecem balada`,`comprei um salgado na ${n} e tava ótimo. recomendo!`,`${n}: preço bom, mas o cliente lá dentro come há 3 horas 😂`]),pick([`honest review of ${n}: the clerk never blinked. 4/5 ⭐`,`${n} at 3 AM is a vibe, the lights look like a club`,`got a snack at ${n} and it was great. recommend!`,`${n}: good prices, but the guy inside has been eating for 3 hours 😂`])),
 kaique:()=>T(pick(['quem encara? casa → ilha, quem perder fica a pé 🏍️💨 comenta BORA','mais uma moto pra coleção 😎','200 por hora na ponte da ilha, alguém?','tô sem adversário hoje… comenta BORA se tiver coragem 😏','racha valendo moto. sem choro depois 🏁']),pick(['who\'s up? house → island, loser walks home 🏍️💨 comment BORA','another bike for the collection 😎','200 km/h on the island bridge, anyone?','no rivals tonight… comment BORA if you dare 😏','race for pink slips. no crying after 🏁']))};
const others=()=>pick(USERS.filter(u=>u!=='kaique_motos'));
function genCm(p){if(p.gen)return p.gen();const r=genCm0(p);if(FULLP&&r.length&&/onde|where/.test(r[r.length-1].t))p.ask={k:'where',u:r[r.length-1].u};return r}
function genCm0(p){const n=p.u==='kaique_motos'?3:1+(Math.random()*3|0),L=p.u==='kaique_motos'?T(['ninguém ganha de você mano 😳','eu que não corro contigo kkkk','perdi minha moto pra esse cara ontem 😭','revanche amanhã @kaique_motos'],['nobody beats you bro 😳','I\'m not racing you lol','lost my bike to this guy yesterday 😭','rematch tomorrow @kaique_motos']):T(['kkkkkk','sério isso? 😱','cuidado galera','🔥🔥🔥','onde foi isso?','a cidade tá louca'],['lmaooo','for real? 😱','careful people','🔥🔥🔥','where was this?','this city is wild']);const o=[];for(let i=0;i<n;i++)o.push({u:others(),t:L[(i+(Math.random()*L.length|0))%L.length]});return o}
function mk(u,t,img,ago){return{u,t,img,likes:40+(Math.random()*900|0),ago,av:AVC[hsh(u)%AVC.length],race:u==='kaique_motos'?1:0}}
function ambientPost(){const r=Math.random(),S=api.stores();let p;
 if(r<.32&&S.length){const i=Math.random()*S.length|0;p=mk(others(),TXT.review(S[i].name),sqThumb(thumb(S[i],i)),0)}
 else if(r<.6)p=mk(others(),TXT.thief(),paintCrime(Math.random()*999|0),0);
 else if(r<.75)p=mk('kaique_motos',TXT.kaique(),paintBike(Math.random()*999|0),0);
 else p=mk(others(),TXT.life(),paintScene(Math.random()*999|0),0);
 p.likes=2+(Math.random()*80|0);return p}
function seed(){if(posts.length)return;const seeds=[
 ['lulu.palms',T('pôr do sol na orla hoje 🌴🌅 #RotaNeon','sunset at the beach today 🌴🌅 #RotaNeon')],
 ['bruno.drift',T('alguém viu um carro rosa voando na avenida? 😳','anyone see a pink car flying down the avenue? 😳')],
 ['dona.cida',T('a conveniência da esquina tá com umas luzes que parecem balada kkkk','the corner store lights look like a nightclub lol')],
 ['gabi.surf',T('noite perfeita pra dar um rolê','perfect night for a ride')]];
 seeds.forEach(([u,t],i)=>posts.push({u,t,img:paintScene(i+3),likes:40+(Math.random()*900|0),ago:(i+1)*17,av:AVC[i%AVC.length]}));
 if(FULLP){// feed com mais gente: reviews, outros ladroes e os rachas do Kaique
  const S=api.stores(),x=[mk('kaique_motos',T('quem encara? casa → ilha, quem perder fica a pé 🏍️💨 comenta BORA','who\'s up? house → island, loser walks home 🏍️💨 comment BORA'),paintBike(1),9),mk(others(),TXT.thief(),paintCrime(2),26),
   S.length?mk(others(),TXT.review(S[0].name),sqThumb(thumb(S[0],0)),41):null,mk('kaique_motos',T('mais uma moto pra coleção 😎','another bike for the collection 😎'),paintBike(4),95),mk(others(),TXT.thief(),paintCrime(5),120),
   S.length>1?mk(others(),TXT.review(S[1].name),sqThumb(thumb(S[1],1)),150):null,mk('kaique_motos',T('200 por hora na ponte da ilha, alguém?','200 km/h on the island bridge, anyone?'),paintBike(7),200)].filter(Boolean);
  x.forEach((p,i)=>posts.splice(Math.min(posts.length,i*2),0,p));posts.sort((a,b)=>a.ago-b.ago)}}
function addPost(p){// {kind,img,u?,t?}
 const TX={
  theft:[T('ESSE CARA ROUBOU MEU CARRO!!! 😡😡 alguém viu ele?','THIS GUY STOLE MY CAR!!! 😡😡 anyone seen him?'),T('acabaram de levar meu carro na minha frente 😭','they just took my car right in front of me 😭')],
  rob:[T('fui assaltado agora na calçada, cuidado galera 😰','just got robbed on the sidewalk, careful everyone 😰')],
  store:[T('ASSALTARAM A CONVENIÊNCIA AGORA 😱 o atendente nem se mexeu','THE CONVENIENCE STORE JUST GOT ROBBED 😱 the clerk didn\'t even move')],
  runover:[T('gente o cara saiu atropelando todo mundo 😨','people, this guy is running everyone over 😨')],
  wheelie:[T('olha a empinada desse doido 🏍️🔥','look at this maniac\'s wheelie 🏍️🔥')],
  wasted:[T('kkkkk prenderam o cara 🚓','lmaooo they caught him 🚓')],
  pizza:[T('o entregador da Pizzaria Neon chegou voando 🍕','the Pizzaria Neon delivery guy arrived flying 🍕')]};
 const u=p.u||(p.kind==='photo'?'você':pick(USERS.filter(x=>x!=='kaique_motos'))),t=p.t||pick(TX[p.kind]||TX.theft),img=p.img||(u==='kaique_motos'?paintBike(Math.random()*999|0):null);
 const np={u,t,img,kind:p.kind,likes:3+(Math.random()*60|0),ago:0,av:pick(AVC),me:1,race:u==='kaique_motos'?1:0};posts.unshift(np);if(FULLP&&u==='você'){np.cm=[];if(p.kind==='text'){const R=brain(np,t);if(R&&R.length)deliver(np,R,5000);else followUps(np,['none'])}else followUps(np)}
 if(FULLP&&p.kind&&p.kind!=='photo'&&p.kind!=='pizza'&&Math.random()<.5)tlNews(pick(T(['URGENTE: ','AGORA: '],['BREAKING: ','NOW: ']))+t);if(posts.length>(FULLP?28:16))posts.pop();
 if(open&&cur==='ig'&&!sheet)renderFeed();
 if(p.quiet)return;
 if(!open||cur!=='ig'){toast.innerHTML=ic.insta+`<div><b>InstaCraude</b><br>@${u}: ${t.slice(0,46)}${t.length>46?'…':''}</div>`;toast.classList.remove('hide');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.add('hide'),3800)}
}
// posts novos de outras pessoas vao chegando com o tempo (so no Full)
if(FULLP)setInterval(()=>{if(document.hidden||!api.active||!api.active())return;posts.unshift(ambientPost());if(posts.length>28)posts.pop()},42000);
function insta(){
 const stU=OS2()?['kaique_motos',...USERS.filter(u=>u!=='kaique_motos')].slice(0,8):null;
 show('ig');V.ig.innerHTML=`<div class="bar">InstaCraude${FULLP?`<span class="igb ign" title="Neons">✨</span><span class="igb igp" title="${T('Novo post','New post')}">✚</span>`:''}<span style="margin-left:${FULLP?'6px':'auto'};font-size:18px">♡ ✉</span></div><div class="stories">${stU?stU.map(u=>`<div class="st"><img data-u="${u}" src="${avatar(u)}" alt=""></div>`).join(''):AVC.map(c=>`<div class="st"><i style="background:${c}"></i></div>`).join('')}</div><div class="scroll feed"></div>`+
  `<div class="igload">${ic.insta}<b>InstaCraude</b><div class="spin"></div></div>`;
 V.ig.querySelectorAll('.stories [data-u]').forEach(el=>el.onclick=()=>{api.sfx('tap');prof(el.dataset.u)});
 {const n=V.ig.querySelector('.ign'),pp=V.ig.querySelector('.igp');if(n)n.onclick=()=>{api.sfx('tap');neonApp('ig')};if(pp)pp.onclick=()=>{api.sfx('tap');igCompose()}}
 renderFeed();const ld=V.ig.querySelector('.igload');if(FULLP){ld.remove();loadScr(V.ig,30,igLoaded?450:1300,null,`${ic.insta}<b>InstaCraude</b>`)}else later(()=>{ld.remove()},igLoaded?450:1300);igLoaded=true}
function ago(m){return m<1?T('agora','now'):m<60?m+' min':Math.floor(m/60)+' h'}
function postHTML(p,i){const c=OS2()?(p.cm||(p.cm=genCm(p))).length:0;
 return`<div class="post"><div class="ph">${avH(p.u,p.av)}<span class="${OS2()?'un':''}" data-u="${p.u}">@${p.u}</span><small>${ago(p.ago)}</small></div>${p.img?`<img src="${p.img}" alt="">`:p.kind==='text'?`<div class="tpost" style="background:linear-gradient(135deg,${['#ff3ec8,#7a4dff','#3cf0ff,#1a4aff','#ffd23f,#ff6a3c','#7dff5c,#0aa38a'][hsh(p.t)%4]})">${esc(p.t)}</div>`:''}
 <div class="act"><span data-l="${i}" class="${likeSet.has(p)?'liked':''}">${likeSet.has(p)?'♥':'♡'}</span><span data-c="${i}">💬</span><span>↗</span></div><div class="likes">${p.likes+(likeSet.has(p)?1:0)} ${T('curtidas','likes')}</div>${p.kind==='text'?'':`<div class="cap"><b>@${p.u}</b>${p.t}</div>`}${c?`<div class="vcm" data-c="${i}">${T('Ver os '+c+' comentários','View all '+c+' comments')}</div>`:''}</div>`}
function bindPosts(el,list,re){el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const p=list[+b.dataset.l];if(likeSet.has(p))likeSet.delete(p);else likeSet.add(p);api.sfx('tap');re()});
 if(!OS2())return;el.querySelectorAll('.un[data-u]').forEach(b=>b.onclick=()=>{api.sfx('tap');prof(b.dataset.u)});
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{api.sfx('tap');openCm(list[+b.dataset.c])})}
function renderFeed(){const f=V.ig.querySelector('.feed');if(!f)return;const st=f.scrollTop;
 f.innerHTML=(OS2()?`<div class="stories">${['kaique_motos',...USERS.filter(u=>u!=='kaique_motos')].slice(0,8).map(u=>`<div class="st"><img data-u="${u}" src="${avatar(u)}" alt=""></div>`).join('')}</div>`:'')+posts.map(postHTML).join('');f.scrollTop=st;bindPosts(f,posts,renderFeed);f.querySelectorAll('.stories [data-u]').forEach(el=>el.onclick=()=>{api.sfx('tap');prof(el.dataset.u)})}

// ---------- perfis (OS 2.0) ----------
const BIO={kaique_motos:{n:'Kaique 🏍️',b:()=>T('Racha toda noite · Jardins → Ilha 🏁\nQuem perde fica a pé.\nComenta BORA num post meu se tiver coragem 😏','Street races every night · Jardins → Island 🏁\nLoser walks home.\nComment BORA on a post if you dare 😏'),f:'12,4 mil',g:'318'},
 'você':{n:T('Você','You'),b:()=>T('📍 Rota Neon','📍 Rota Neon'),f:'27',g:'41'}};
let profU=null,profP=null;
function prof(u,detail){profU=u;profP=detail||null;show('prof');const B=BIO[u]||{n:u,b:()=>T('📍 Rota Neon · 🌴','📍 Rota Neon · 🌴'),f:String(200+hsh(u)%3000),g:String(100+hsh(u)%600)};const mine=posts.filter(p=>p.u===u);
 if(detail){V.prof.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Publicação','Post')}</div><div class="scroll pd">${postHTML(detail,0)}</div>`;V.prof.querySelector('.bk').onclick=()=>{api.sfx('tap');prof(u)};bindPosts(V.prof.querySelector('.pd'),[detail],()=>prof(u,detail));return}
 V.prof.innerHTML=`<div class="bar"><button class="bk">‹</button>@${u}</div><div class="scroll"><div class="ph2"><div class="bigav"><img src="${avatar(u)}" alt=""></div><div class="stt"><div>${mine.length}<small>${T('posts','posts')}</small></div><div>${B.f}<small>${T('seguidores','followers')}</small></div><div>${B.g}<small>${T('seguindo','following')}</small></div></div></div>
 <div class="bio"><b>${B.n}</b>${B.b()}</div>${u!=='você'?`<div class="pbtn ${PS.fol&&PS.fol.includes(u)?'f':''}">${PS.fol&&PS.fol.includes(u)?T('Seguindo ✓','Following ✓'):T('Seguir','Follow')}</div>`:''}<div class="pgrid">${mine.map((p,i)=>p.img?`<img data-i="${i}" src="${p.img}" alt="">`:'').join('')}</div></div>`;
 V.prof.querySelector('.bk').onclick=()=>{api.sfx('tap');insta()};
 const fb=V.prof.querySelector('.pbtn');if(fb)fb.onclick=()=>{PS.fol=PS.fol||[];const k=PS.fol.indexOf(u);if(k>=0)PS.fol.splice(k,1);else PS.fol.push(u);saveP();api.sfx('tap');prof(u)};
 V.prof.querySelectorAll('.pgrid img').forEach(el=>el.onclick=()=>{api.sfx('tap');prof(u,mine[+el.dataset.i])})}

// ---------- comentarios (OS 2.0): "bora" num post do Kaique comeca o racha ----------
const nrm=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const EVR=/(electric|eletric|el[eé]trico|eletrico|carro el|tesla|\bev\b)/;
const YES=/\b(b+o+r+a+|partiu|vamo+s?|vambora|fechou|fechado|aceito|topo|demorou|to dentro|tamo junto|pode pa|go+|let'?s go)\b/;
function openCm(p){if(sheet)sheet.remove();p.cm=p.cm||genCm(p);const host=V[cur];sheet=document.createElement('div');sheet.className='sheet';
 const chips=p.race?['RACHA!','BORA?','bora 🏍️','electric car ⚡','🔥🔥🔥',T('medo kkkk','scared lol')]:['kkkkk','🔥',T('top demais','so good'),'😱'];
 sheet.innerHTML=`<div class="sh">${T('Comentários','Comments')}<span class="x">✕</span></div><div class="scroll cl"></div><div class="chips">${chips.map(c=>`<span>${c}</span>`).join('')}</div><div class="cin"><input maxlength="80" placeholder="${T('Adicione um comentário…','Add a comment…')}"><button>${T('Enviar','Send')}</button></div>`;
 host.appendChild(sheet);const cl=sheet.querySelector('.cl'),inp=sheet.querySelector('input');
 const draw=()=>{cl.innerHTML=p.cm.map(c=>`<div class="cm">${avH(c.u,AVC[hsh(c.u)%AVC.length])}<div><b>@${c.u}</b><br>${c.t.replace(/</g,'&lt;')}${c.fail?' <span style="color:#ff5f6d">⚠️ '+T('não enviado','not sent')+'</span>':''}</div></div>`).join('');cl.scrollTop=1e6};draw();sheetP=p;redraw=draw;
 const send=t=>{t=(t||'').trim();if(!t)return;inp.value='';if(FULLP&&spd()<=0){p.cm.push({u:'você',t,fail:1});draw();toastMsg('📵',(whyOff()||T('Sem internet','No internet'))+T(' — comentário não enviado',' — comment not sent'));return}useMB(1);p.cm.push({u:'você',t});api.sfx('tap');draw();
  if(FULLP&&p.u==='kaique_motos'&&(RACHA.test(nrm(t))||(p.kqAsk&&parseStake(nrm(t))))){const n0=nrm(t),stk=parseStake(n0);
   if(stk&&stk.t!=='ask'){p.kqAsk=0;later(()=>{const r=kqGo(stk,n0);p.cm.push({u:'kaique_motos',t:r});api.sfx(/FECHOU|bora!/.test(r)?'coin':'beep');if(sheet&&sheet.isConnected)draw()},1300)}
   else{p.kqAsk=1;later(()=>{p.cm.push({u:'kaique_motos',t:stk&&stk.t==='ask'?'quanto? fala o valor, de 1 a 5000 pila 💸':KQASK});if(sheet&&sheet.isConnected)draw()},1100)}}
  else if(p.u==='kaique_motos'&&p.race&&(EVR.test(nrm(t))||YES.test(nrm(t))||YES.test(fixPT(nrm(t))))){const EV=EVR.test(nrm(t));later(()=>{const r=api.race?api.race(EV?'car':'bike'):'no';
    const R={ok:EV?T('FECHOU ⚡ racha de CARRO: vem na minha casa nos Jardins, já tá no teu GPS. Te empresto um carro rosa. Se tu ganhar, meu carro elétrico é teu. Se perder, me paga R$ 500 😈','DEAL ⚡ CAR race: come to my place in Jardins. If you win, my electric car is yours. Lose and you pay me $500 😈'):T('FECHOU 😈 vem na minha casa nos Jardins, já tá no teu GPS. Te dou uma moto de 200 por hora. Quem chegar primeiro na ilha fica com a moto do outro 🏁','DEAL 😈 come to my place in Jardins, it\'s on your GPS. I\'ll give you a 200 km/h bike. First to the island keeps the other\'s bike 🏁'),busy:T('calma, a gente já tá no racha! 😤','chill, we\'re already racing! 😤'),job:T('termina tuas entregas de pizza primeiro kkkk 🍕','finish your pizza deliveries first lol 🍕'),wanted:T('com a polícia atrás de ti? despista eles primeiro 🚓','with cops on you? lose them first 🚓')}[r]||T('hoje não dá, mano','not today, bro');
    p.cm.push({u:'kaique_motos',t:R});api.sfx(r==='ok'?'coin':'beep');if(sheet&&sheet.isConnected)draw()},1300)}
  else if(FULLP&&(()=>{const R=brain(p,t);if(R&&R.length){deliver(p,R);return true}return false})()){}
  else if(p.u==='kaique_motos'&&Math.random()<.8)later(()=>{p.cm.push({u:'kaique_motos',t:T(pick(['kkkk comenta BORA se tiver coragem 😏 (ou ELECTRIC CAR pra racha de carro ⚡)','fala menos e corre mais 🏍️','valeu mano 🤙']),pick(['lol comment BORA if you dare 😏','talk less, ride more 🏍️','thanks bro 🤙']))});if(sheet&&sheet.isConnected)draw()},1300);
  else if(p.u!=='você'&&Math.random()<.4)later(()=>{p.cm.push({u:p.u,t:T(pick(['kkkk valeu','😅','né?? 😂','obrigada 🙏']),pick(['lol thanks','😅','right?? 😂','thank you 🙏']))});if(sheet&&sheet.isConnected)draw()},1600)};
 sheet.querySelector('.x').onclick=()=>{api.sfx('tap');closeCm()};sheet.querySelector('.cin button').onclick=()=>send(inp.value);
 inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){send(inp.value);inp.blur()}if(e.key==='Escape'){inp.blur()}};inp.onkeyup=e=>e.stopPropagation();
 sheet.querySelectorAll('.chips span').forEach(c=>c.onclick=()=>send(c.textContent))}
function closeCm(){const p=sheetP;if(sheet){sheet.remove();sheet=null}sheetP=null;redraw=null;if(cur==='ig')renderFeed();else if(cur==='tl')renderTl();if(p&&p.onClose)p.onClose()}

// ---------- Camera (OS 2.0): visao em primeira pessoa desenhada direto na tela do celular ----------
let camSel=0,camLk=[0,0],shotCb=null,lastShot=null,camMode='photo',lastVid=null;
function camApp(){show('cam');camLk=[0,0];
 V.cam.innerHTML=`<div class="ctop">${FULLP?`<span data-m="photo" class="${camMode==='photo'?'on':''}">${T('FOTO','PHOTO')}</span><span data-m="video" class="${camMode==='video'?'on':''}">${T('VÍDEO','VIDEO')}</span>${camMode==='video'?(()=>{const Q=vqCur();return`<span class="vqk" style="margin-left:10px;border:1px solid #fff8;border-radius:8px;padding:1px 6px">${Q.k}</span><span class="vqf" style="border:1px solid #fff8;border-radius:8px;padding:1px 6px">${Q.f}</span>`})():''}`:T('FOTO','PHOTO')}</div><div class="vf"><div class="chint">${T('arraste pra olhar em volta','drag to look around')}</div><div class="flash"></div><div class="crec"></div><div class="cpost">${T('Postar no InstaCraude','Post to InstaCraude')}</div></div><div class="ctl"><div class="cbtn gal">${lastShot?`<img src="${lastShot}" alt="">`:'🖼️'}</div><div class="shut"></div><div class="cbtn flip">🔄</div></div>`;
 const vf=V.cam.querySelector('.vf'),fl=V.cam.querySelector('.flash'),cp=V.cam.querySelector('.cpost');let d=null;
 vf.onpointerdown=e=>{if(e.target===cp)return;d={x:e.clientX,y:e.clientY,a:camLk[0],b:camLk[1]};vf.setPointerCapture(e.pointerId)};
 vf.onpointermove=e=>{if(!d)return;camLk[0]=d.a-(e.clientX-d.x)*.006;camLk[1]=Math.max(-1.1,Math.min(1.1,d.b-(e.clientY-d.y)*.006))};vf.onpointerup=()=>{d=null};
 vf.ondblclick=()=>{camLk=[0,0]};
 V.cam.querySelector('.flip').onclick=()=>{camSel=camSel?0:1;camLk=[0,0];api.sfx('tap')};
 V.cam.querySelectorAll('.ctop [data-m]').forEach(el=>el.onclick=()=>{if(REC)return;api.sfx('tap');camMode=el.dataset.m;camApp()});
 {const qk=V.cam.querySelector('.vqk'),qf=V.cam.querySelector('.vqf');if(qk)qk.onclick=()=>{if(REC)return;api.sfx('tap');const i=VQ.findIndex(x=>x[0]===vqCur().k);PS.vq=VQ[(i+1)%VQ.length][0];saveP();camApp();toastMsg('🎬',(()=>{const Q=vqCur();return Q.k+' · '+Q.w+'x'+Q.h+' · '+T('até ','max ')+fmtD(Q.max/1000)})())};
  if(qf)qf.onclick=()=>{if(REC)return;api.sfx('tap');const Q=vqCur(),fs=vqFps(Q.k);PS.vf=fs[(fs.indexOf(Q.f)+1)%fs.length];saveP();camApp()}}
 const shut=V.cam.querySelector('.shut'),crec=V.cam.querySelector('.crec');shut.classList.toggle('vid',camMode==='video');
 const recEnd=()=>{shut.classList.remove('on');crec.style.display='none';clearInterval(crec._i);recStop(it=>{if(!it){toastMsg('⚠️',T('Não deu pra gravar o vídeo','Could not record'));return}lastVid=it;api.sfx('coin');toastMsg('🎬',T('Vídeo salvo na Galeria ('+fmtD(it.dur)+')','Video saved to Gallery'));const g=V.cam.querySelector('.gal');if(g&&it.th)g.innerHTML=`<img src="${it.th}" alt="">`;if(cp.isConnected){cp.style.display='block';cp.textContent=T('✨ Postar como Neon','✨ Post as Neon');cp._v=it}})};
 if(camMode==='video'){shut.onclick=()=>{if(REC){api.sfx('tap');recEnd();return}if(!recStart()){toastMsg('⚠️',T('Esse navegador não grava vídeo','This browser cannot record video'));return}api.sfx('beep');cp.style.display='none';shut.classList.add('on');crec.style.display='block';const t0=performance.now();const tk=()=>{crec.textContent='● '+fmtD((performance.now()-t0)/1000)+' / '+fmtD(REC?REC.max/1000:180)};tk();crec._i=setInterval(tk,250);REC.onMax=()=>{if(shut.isConnected)recEnd()}};}
 else shut.onclick=()=>{api.sfx('snap');shotCb=img=>{lastShot=img;if(FULLP&&img)galAdd({k:'photo',src:img,th:img});fl.style.transition='none';fl.style.opacity=.9;requestAnimationFrame(()=>{fl.style.transition='';fl.style.opacity=0});const g=V.cam.querySelector('.gal');if(g)g.innerHTML=`<img src="${img}" alt="">`;cp.style.display='block';cp.textContent=T('Postar no InstaCraude','Post to InstaCraude');cp._v=null}};
 cp.onclick=e=>{e.stopPropagation();if(cp._v){api.sfx('tap');neonCompose(cp._v);return}if(!lastShot||cp._up)return;if(FULLP){const img=lastShot,sel=camSel;cp._up=1;netOp(500,1500,(p,sp)=>{if(cp.isConnected)cp.textContent=sp===0?'📵 '+whyOff():T('Enviando… ','Uploading… ')+Math.floor(p*100)+'%'+(sp<.1?' (2G)':'')},ok=>{cp._up=0;if(!ok){if(cp.isConnected)cp.textContent=T('Falhou: sem internet · tentar de novo','Failed: no internet · try again');api.sfx('beep');return}addPost({kind:'photo',u:'você',img,t:pick(sel?T(['selfie da madrugada 😎','eu e a cidade 🌴','sem filtro 🤳'],['late night selfie 😎','me and the city 🌴','no filter 🤳']):T(['rolê de hoje 📸','#RotaNeon 🌴','olha essa vista 🌃'],['tonight\'s ride 📸','#RotaNeon 🌴','check this view 🌃'])),quiet:1});api.sfx('coin');if(cp.isConnected){cp.textContent=T('Postado ✓','Posted ✓');setTimeout(()=>{if(cp.isConnected)cp.style.display='none'},1200)}});return}addPost({kind:'photo',u:'você',img:lastShot,t:pick(camSel?T(['selfie da madrugada 😎','eu e a cidade 🌴','sem filtro 🤳'],['late night selfie 😎','me and the city 🌴','no filter 🤳']):T(['rolê de hoje 📸','#RotaNeon 🌴','olha essa vista 🌃'],['tonight\'s ride 📸','#RotaNeon 🌴','check this view 🌃'])),quiet:1});api.sfx('coin');cp.textContent=T('Postado ✓','Posted ✓');setTimeout(()=>{if(cp.isConnected)cp.style.display='none'},1200)};
 V.cam.querySelector('.gal').onclick=()=>{if(REC)return;api.sfx('tap');if(FULLP)galApp();else prof('você')};{const g=V.cam.querySelector('.gal');if(FULLP&&camMode==='video'&&lastVid&&lastVid.th&&g)g.innerHTML=`<img src="${lastVid.th}" alt="">`}}

// ---------- Morube (videos de review das lojas) ----------
const REV=PT=>PT?[
 ['O atendente ficou parado igual estátua o vídeo inteiro. Nota 10 pela calma.','As luzes lá dentro são tão neon que meu salgado ficou roxo.','Tinha um cliente comendo há umas 3 horas no mesmo lugar. Respeito.','Preço justo. Voltaria. ⭐⭐⭐⭐'],
 ['Entrei só pra comprar água e saí com 4 energéticos. Culpa da iluminação.','O moço do caixa não piscou. Eu contei.','Corredor de salgadinho organizado por cor, achei lindo.','Nota 8, falta ar-condicionado.'],
 ['Review sincera: a geladeira de bebidas brilha mais que o meu futuro.','Fui assaltado do lado de fora mas a loja em si é ótima.','O cliente que come lá parece que mora ali.','⭐⭐⭐ e meio.'],
 ['Melhor cachorro-quente 24h da orla, sem discussão.','O atendente responde tudo com o mesmo sorriso parado.','Música ambiente: o barulho da geladeira.','Recomendo de madrugada. ⭐⭐⭐⭐⭐']]:[
 ['The clerk stood still like a statue the whole video. 10/10 for calm.','The lights inside are so neon my snack turned purple.','A customer has been eating in the same spot for 3 hours. Respect.','Fair prices. Would return. ⭐⭐⭐⭐'],
 ['Went in for water, left with 4 energy drinks. Blame the lighting.','The cashier never blinked. I counted.','Chip aisle sorted by color, beautiful.','8/10, needs AC.'],
 ['Honest review: the drinks fridge glows brighter than my future.','Got robbed outside but the store itself is great.','The guy eating there seems to live there.','3 and a half stars.'],
 ['Best 24h hot dog on the beach, no debate.','The clerk answers everything with the same frozen smile.','Background music: the fridge hum.','Recommended late at night. ⭐⭐⭐⭐⭐']];
const CH=['Comilão da Orla','Reviews da Madrugada','Tio Review','NeonFoodie','Rolê Barato'];
function thumb(s,i){const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,360);bg.addColorStop(0,'#14062a');bg.addColorStop(1,'#2a0a3a');g.fillStyle=bg;g.fillRect(0,0,640,360);
 g.fillStyle='#2c2238';g.fillRect(60,70,520,270);const cols=['#ff3ec8','#3cf0ff','#ffd23f','#7dff5c','#b56cff'];
 g.fillStyle='rgba(60,240,255,.25)';g.fillRect(80,140,480,190);for(let k=0;k<3;k++){g.fillStyle=cols[(i+k)%5];g.shadowColor=g.fillStyle;g.shadowBlur=18;g.fillRect(100,150+k*12,440,4)}g.shadowBlur=0;
 for(let r=0;r<2;r++)for(let k=0;k<20;k++){g.fillStyle=cols[(k*7+r*3+i)%5];g.fillRect(110+k*21,250+r*34,16,22)}
 g.fillStyle='#1fa3a0';g.fillRect(150,200,34,60);g.fillStyle='#e0b090';g.beginPath();g.arc(167,188,15,0,7);g.fill();
 g.font='italic 900 34px "Arial Black",sans-serif';g.textAlign='center';g.fillStyle='#fff';g.shadowColor=s.pz?'#ff8a3c':'#ff3ec8';g.shadowBlur=20;g.fillText(s.name.toUpperCase(),320,110);g.shadowBlur=0;
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(470,300,150,44);g.font='900 26px system-ui';g.fillStyle='#ffd23f';g.fillText('REVIEW',545,331);
 g.fillStyle='#ffd23f';g.font='900 30px system-ui';g.textAlign='left';g.fillText('★'.repeat(3+(i%3)),20,340);return c}
function morubeOld(S){
 V.mo.innerHTML=`<div class="bar">${ic.morube.replace('<svg','<svg style="width:30px;height:30px"')}Morube</div><div class="scroll vl"></div>`;
 const vl=V.mo.querySelector('.vl');
 S.forEach((s,i)=>{const d=document.createElement('div');d.className='vid';const views=(i*37%90+4)+'k';
  d.innerHTML=`<div class="vt"><i class="av" style="background:${AVC[i%AVC.length]}"></i><div><b>${T('REVIEW','REVIEW')}: ${s.name} — ${T(['vale a pena?','o atendente não pisca','comi tudo','fui de madrugada'][i%4],['worth it?','the clerk never blinks','I ate everything','went at 3 AM'][i%4])}</b><small>${CH[i%CH.length]} · ${views} ${T('visualizações','views')}</small></div></div>`;
  d.prepend(thumb(s,i));d.onclick=()=>{api.sfx('tap');video(s,i)};vl.appendChild(d)})}
function video(s,i){
 show('mo');inVideo=1;const lines=REV(PT())[i%4];
 V.mo.innerHTML=`<div class="bar"><button class="bk">‹</button>Morube</div><div class="player"></div><div class="pbar"><i></i></div>
 <div style="flex:none;padding:10px 12px;font:700 15px/1.35 system-ui"><div>${T('REVIEW','REVIEW')}: ${s.name}</div><small style="opacity:.6;font-weight:500">${CH[i%CH.length]}</small></div><div class="scroll cms"></div>`;
 V.mo.querySelector('.bk').onclick=()=>{api.sfx('tap');clearT();morube()};
 const pl=V.mo.querySelector('.player');pl.appendChild(thumb(s,i));const sub=document.createElement('div');sub.className='sub';pl.appendChild(sub);const pb=document.createElement('div');pb.className='play';pb.textContent='▶';pl.appendChild(pb);
 const cms=[[T('kkkkk o atendente estático é real','lmao the frozen clerk is real')],[T('fui lá ontem, as luzes são isso mesmo','went there yesterday, the lights are exactly like that')],[T('alguém sabe se aceita pix?','do they take card?')],[T('o cara comendo é meu tio','the guy eating is my uncle')]];
 V.mo.querySelector('.cms').innerHTML=cms.map((c,k)=>`<div class="cm"><i class="av" style="background:${AVC[(k+i)%AVC.length]}"></i><div><b>@${USERS[(k*3+i)%USERS.length]}</b><br>${c[0]}</div></div>`).join('');
 pb.onclick=()=>{pb.remove();api.sfx('tap');const bar=V.mo.querySelector('.pbar i'),D=lines.length*3200,t0=performance.now();
  const step=()=>{if(cur!=='mo'||!bar.isConnected)return;const k=(performance.now()-t0)/D;bar.style.width=Math.min(100,k*100)+'%';sub.textContent=k<1?lines[Math.min(lines.length-1,Math.floor(k*lines.length))]:'';if(k<1)requestAnimationFrame(step);else{const r=document.createElement('div');r.className='play';r.textContent='↻';r.onclick=()=>video(s,i);pl.appendChild(r)}};step()}}


// ---------- Mapas: mapa da cidade, GPS com rota pelas ruas; toque pra marcar o destino ----------
let inVideo=0;let mv={mpp:2.2,cx:0,cz:0,follow:true};
function maps(){const M=api.map();if(!M)return;show('maps');
 V.maps.innerHTML=`<div class="bar">${ic.maps.replace('<svg','<svg style="width:30px;height:30px"')}${T('Mapas','Maps')}</div><div class="mapw"><canvas></canvas><button class="mbtn" style="top:10px">+</button><button class="mbtn" style="top:58px">−</button><button class="mbtn" style="top:106px;font-size:17px">◎</button></div><div class="minfo"><span class="mt">${T('Toque no mapa pra marcar o destino.','Tap the map to set a destination.')}</span><button style="display:none">${T('Limpar rota','Clear route')}</button></div>`;
 const w=V.maps.querySelector('.mapw'),cv=w.querySelector('canvas'),g=cv.getContext('2d'),[bp,bm,bc]=w.querySelectorAll('.mbtn'),clr=V.maps.querySelector('.minfo button'),mt=V.maps.querySelector('.mt');
 const zoom=k=>{mv.mpp=Math.min(9,Math.max(.6,mv.mpp*k));api.sfx('tap')};bp.onclick=e=>{e.stopPropagation();zoom(1/1.5)};bm.onclick=e=>{e.stopPropagation();zoom(1.5)};bc.onclick=e=>{e.stopPropagation();mv.follow=true;api.sfx('tap')};
 clr.onclick=()=>{M.setWp(null);api.sfx('tap')};
 let down=null;
 cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,cx:mv.cx,cz:mv.cz,moved:false};cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!down)return;const k=cv.clientWidth/cv.getBoundingClientRect().width,dx=(e.clientX-down.x)*k,dy=(e.clientY-down.y)*k;if(Math.abs(dx)+Math.abs(dy)>6)down.moved=true;if(down.moved){mv.follow=false;mv.cx=down.cx-dx*mv.mpp;mv.cz=down.cz-dy*mv.mpp}};
 cv.onpointerup=e=>{if(down&&!down.moved){const r=cv.getBoundingClientRect(),k=cv.clientWidth/r.width,px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k;const x=mv.cx+(px-cv.clientWidth/2)*mv.mpp,z=mv.cz+(py-cv.clientHeight/2)*mv.mpp;M.setWp(x,z);api.sfx('beep')}down=null};
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.25:.8)};
 let lastD=0;const draw=()=>{if(cur!=='maps'||!cv.isConnected)return;requestAnimationFrame(draw);{const n=performance.now();if(n-lastD<1000/phz()-2)return;lastD=n}
  const W=cv.clientWidth,H=cv.clientHeight,dpr=2;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr}g.setTransform(dpr,0,0,dpr,0,0);
  const P=M.player();if(mv.follow){mv.cx=P.x;mv.cz=P.z}
  const toS=(x,z)=>[W/2+(x-mv.cx)/mv.mpp,H/2+(z-mv.cz)/mv.mpp];
  g.fillStyle='#0b1a4a';g.fillRect(0,0,W,H);
  const [ox,oz]=M.toMap(mv.cx-W/2*mv.mpp,mv.cz-H/2*mv.mpp),[ex,ez]=M.toMap(mv.cx+W/2*mv.mpp,mv.cz+H/2*mv.mpp);
  g.imageSmoothingEnabled=true;g.drawImage(M.canvas,ox,oz,ex-ox,ez-oz,0,0,W,H);
  const R=M.route();if(R&&R.length>1){g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=8;g.beginPath();R.forEach(([x,z],i)=>{const[a,b]=toS(x,z);i?g.lineTo(a,b):g.moveTo(a,b)});g.stroke();g.strokeStyle='#ff3ec8';g.lineWidth=5;g.stroke()}
  const wp=M.wp();if(wp){const[a,b]=toS(wp.x,wp.z);g.fillStyle='#ff3ec8';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(a,b);g.arc(a,b-16,9,PI*.8,PI*.2);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(a,b-16,3.5,0,7);g.fill()}
  {const v=api.kqInv&&api.kqInv();if(v){const[a,b]=toS(v.x,v.z),r=11+3*Math.sin(Date.now()/160);g.fillStyle='#3cf0ff';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(a,b,r,0,7);g.fill();g.stroke();g.font='14px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🏁',a,b+1)}}
  for(const c of M.police()){const[a,b]=toS(c.x,c.z);g.fillStyle=(Date.now()/160|0)%2?'#ff2040':'#3060ff';g.fillRect(a-4,b-4,8,8)}
  const[a,b]=toS(P.x,P.z);g.save();g.translate(a,b);g.rotate(-P.yaw+PI);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.stroke();g.fill();g.restore();
  if(wp){const d=M.dist();mt.textContent=(T('Destino: ','Destination: '))+(d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m');clr.style.display=''}else{mt.textContent=T('Toque no mapa pra marcar o destino.','Tap the map to set a destination.');clr.style.display='none'}};
 draw()}

// ---------- Espelhar tela (2.0, precisa da Depuracao USB no Dev Tools): mostra o celular na TV de casa ----------
let tvOn=false;
function castApp(){show('sett');const ts=api.tvState?api.tvState():{on:tvOn};tvOn=!!ts.on;
 const st=!PS.usb&&!PS.wifi?'need':tvOn?'on':'idle';
 V.sett.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Espelhar tela','Screen mirror')}</div><div class="scroll"><div class="osv"><div style="font-size:64px">📺</div>
 ${st==='need'?`<p>${T('Pra espelhar, ative a <b>Depuração USB</b> ou a <b>Depuração Wi‑Fi</b> no Dev Tools (Ajustes).','To mirror, turn on <b>USB debugging</b> or <b>Wi‑Fi debugging</b> in Dev Tools (Settings).')}</p>`
 :st==='on'?`<p><b>${T('Conectado: TV da Sala','Connected: Living room TV')}</b><br>${ts.mode==='wifi'?T('Via Wi‑Fi · atraso agora: ','Via Wi‑Fi · delay now: ')+'<span class="tvd">'+ts.delay+'</span> ms<br>'+T('Funciona até 100 m da TV.','Works up to 100 m from the TV.'):T('Via USB · sem atraso','Via USB · no delay')}</p><div class="tvbr">💡 ${T('Brilho da TV','TV brightness')}<input type="range" min="10" max="100" value="${Math.round((PS.tvb??.7)*100)}" class="tvb"></div><div class="pbtn f" data-tv="0">${T('Desconectar','Disconnect')}</div>`
 :`<p>${T('Conecte na TV da sala.','Connect to the living room TV.')}</p>${PS.usb?`<div class="pbtn" data-tv="usb">🔌 ${T('Conectar por USB (dentro de casa)','Connect via USB (inside the house)')}</div>`:''}${PS.wifi?`<div class="pbtn" data-tv="wifi">📶 ${T('Conectar por Wi‑Fi (até 100 m)','Connect via Wi‑Fi (up to 100 m)')}</div>`:''}<p class="tvm"></p>`}</div></div>`;
 V.sett.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};
 {const tb=V.sett.querySelector('.tvb');if(tb){tb.oninput=()=>{PS.tvb=tb.value/100;applyQ()};tb.onchange=()=>{saveP();tb.blur()};tb.onpointerup=()=>setTimeout(()=>tb.blur(),0);tb.onkeydown=e=>e.stopPropagation()}}
 const d=V.sett.querySelector('.tvd');if(d){const up=()=>{if(!d.isConnected)return;const s2=api.tvState();if(!s2.on){castApp();return}d.textContent=s2.delay;later(up,400)};later(up,400)}
 V.sett.querySelectorAll('[data-tv]').forEach(b=>b.onclick=()=>{api.sfx('tap');if(b.dataset.tv==='0'){api.tv&&api.tv(false);tvOn=false;castApp();return}
  const m=V.sett.querySelector('.tvm');m.innerHTML=`<span class="spin" style="display:inline-block;vertical-align:middle"></span> ${T('Procurando TVs…','Looking for TVs…')}`;
  later(()=>{const r=api.tv?api.tv(true,b.dataset.tv):'no';if(r==='ok'){tvOn=true;api.sfx('coin');castApp()}else{api.sfx('beep');m.textContent=r==='far'?T('Nenhuma TV encontrada. Entre em casa (a pé) e tente de novo.','No TV found. Go inside your house (on foot) and try again.'):r==='far100'?T('Nenhuma TV no Wi‑Fi. Chegue a menos de 100 m de casa.','No TV on Wi‑Fi. Get within 100 m of your house.'):T('Não deu pra conectar.','Could not connect.')}},1400)})}
function tvLost(w){tvOn=false;if(w==='usb')toastMsg('🔌',T('Cabo USB desconectado: você saiu de casa.','USB cable unplugged: you left the house.'));else toastMsg('📶',T('Sinal perdido: a TV ficou a mais de 100 m.','Signal lost: the TV is more than 100 m away.'));if(open&&cur==='sett'&&V.sett.querySelector('.tvd'))castApp()}
// desenha a tela atual do celular num canvas (pra TV): fundo, imagens, icones e textos nas posicoes reais
const svgImg=new Map();
// TV 16:9: a tela do celular aparece inteira e sem esticar no meio, e o resto da TV e preenchido com a mesma imagem ampliada e desfocada
// espelho: a lista de desenho (DOM -> canvas) so e refeita quando a tela muda; o quadro em si e redesenhado todo frame (60 fps)
function rrF(g,x,y,w,h,r){r=Math.min(r||0,w/2,h/2);if(r<1){g.fillRect(x,y,w,h);return}g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const MIR={ops:null,dirty:1,t:0,key:'',mo:null,mc:null,bl:null,ctx:null};
function mirDirty(){MIR.dirty=1}
function mirWatch(){if(MIR.mo)return;MIR.mo=new MutationObserver(mirDirty);MIR.mo.observe(scr,{subtree:true,childList:true,characterData:true,attributes:true});scr.addEventListener('scroll',mirDirty,true);scr.addEventListener('input',mirDirty,true)}
function mirCollect(sr){const O=[],v=V[cur];MIR.ctx=MIR.ctx||document.createElement('canvas').getContext('2d');const m=MIR.ctx;
 if(cur==='home')O.push({t:'hg'});else{const bc=v?getComputedStyle(v).backgroundColor:'';O.push({t:'r',x:0,y:0,w:sr.width,h:sr.height,r:0,f:bc&&bc!=='rgba(0, 0, 0, 0)'?bc:'#0d0a12'})}
 if(v&&state==='on'){for(const el of v.querySelectorAll('*')){const r=el.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<sr.top||r.top>sr.bottom||r.right<sr.left||r.left>sr.right)continue;
  const x=r.left-sr.left,y=r.top-sr.top,w=r.width,h=r.height,tn=el.tagName;
  if(tn==='svg'||el.closest('svg')!==null&&tn!=='svg'){if(tn!=='svg')continue;const key=el.outerHTML;let im=svgImg.get(key);if(!im){im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(key.includes('xmlns')?key:key.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));svgImg.set(key,im)}O.push({t:'i',el:im,x,y,w,h});continue}
  if(el.classList.contains('vf')||el.classList.contains('g3d'))O.push({t:'cam',x,y,w,h});
  const cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)continue;const rad=parseFloat(cs.borderTopLeftRadius)||0;
  const bg=cs.backgroundColor;if(bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')O.push({t:'r',x,y,w,h,r:rad,f:bg});
  const bi=cs.backgroundImage;if(bi&&bi.includes('linear-gradient')){const cl=bi.match(/rgba?\([^)]+\)/g);if(cl&&cl.length>1)O.push({t:'g',x,y,w,h,r:rad,cl,hz:/90deg|to right|135deg/.test(bi),dg:bi.includes('135deg')})}
  if(tn==='IMG'){O.push({t:'i',el,x,y,w,h});continue}
  if(tn==='CANVAS'||tn==='VIDEO'){O.push({t:'i',el,x,y,w,h});continue}
  if(tn==='INPUT'){O.push({t:'x',f:'13px sans-serif',c:'rgba(255,255,255,.4)',al:'left',L:[[el.value||el.placeholder,x+8,y+h*.65]],mw:w,bl:'alphabetic'});continue}
  let txt='';for(const n of el.childNodes)if(n.nodeType===3)txt+=n.textContent;txt=txt.replace(/\s+/g,' ').trim();if(!txt)continue;
  const fs=parseFloat(cs.fontSize),font=`${cs.fontStyle==='italic'?'italic ':''}${cs.fontWeight} ${fs}px system-ui,sans-serif`;m.font=font;
  const al=cs.textAlign==='center'?'center':'left',tx=al==='center'?x+w/2:x+parseFloat(cs.paddingLeft);
  const L=[];let line='',ly=y+parseFloat(cs.paddingTop);const lh=fs*1.3,mw=Math.max(8,w-(parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)));
  for(const wd of txt.split(' ')){const t2=line?line+' '+wd:wd;if(m.measureText(t2).width>mw&&line){L.push([line,tx,ly]);line=wd;ly+=lh;if(ly>y+h)break}else line=t2}if(ly<=y+h)L.push([line,tx,ly]);
  O.push({t:'x',f:font,c:cs.color.startsWith('rgba(0, 0, 0, 0')?'#fff':cs.color,al,L,bl:'top'})}}
 else if(state==='booting'||cur==='boot')O.push({t:'boot'});
 return O}
function mirrorRaw(g,W,H,camCv,sr){const now=performance.now(),key=cur+'|'+state+'|'+sr.width+'x'+sr.height;
 if(!MIR.ops||MIR.dirty||key!==MIR.key||now-MIR.t>250){mirWatch();MIR.ops=mirCollect(sr);MIR.dirty=0;MIR.t=now;MIR.key=key}
 const k=H/sr.height;g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);g.setTransform(k,0,0,k,0,0);const SW=W/k,SH=sr.height;
 for(const o of MIR.ops){switch(o.t){
  case'hg':{const gr=g.createLinearGradient(0,0,0,SH);gr.addColorStop(0,'#0b0221');gr.addColorStop(.55,'#28083f');gr.addColorStop(1,'#7a1660');g.fillStyle=gr;g.fillRect(0,0,SW,SH);break}
  case'r':g.fillStyle=o.f;rrF(g,o.x,o.y,o.w,o.h,o.r);break;
  case'g':{const gr=o.hz?g.createLinearGradient(o.x,o.y,o.x+o.w,o.y+(o.dg?o.h:0)):g.createLinearGradient(o.x,o.y,o.x,o.y+o.h);o.cl.forEach((c,i)=>gr.addColorStop(i/(o.cl.length-1),c));g.fillStyle=gr;rrF(g,o.x,o.y,o.w,o.h,o.r);break}
  case'i':if(o.el.tagName==='VIDEO'){if(o.el.readyState>=2){const vw=o.el.videoWidth,vh=o.el.videoHeight,k2=Math.min(o.w/vw,o.h/vh);try{g.drawImage(o.el,o.x+(o.w-vw*k2)/2,o.y+(o.h-vh*k2)/2,vw*k2,vh*k2)}catch(e){}}}else if(o.el.tagName==='CANVAS'?o.el.width>0:(o.el.complete&&o.el.naturalWidth)){try{g.drawImage(o.el,o.x,o.y,o.w,o.h)}catch(e){}}break;
  case'cam':if(camCv)g.drawImage(camCv,o.x,o.y,o.w,o.h);break;
  case'x':g.font=o.f;g.fillStyle=o.c;g.textAlign=o.al;g.textBaseline=o.bl;for(const l of o.L)g.fillText(l[0],l[1],l[2]);break;
  case'boot':g.font='italic 900 40px Arial Black,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('ROTA',SW/2,SH*.45);g.fillStyle='#8ff9ff';g.fillText('NEON',SW/2,SH*.45+44);break}}
 g.setTransform(1,0,0,1,0,0)}
function mirror(g,W,H,camCv){const fv=fsSrc();if(fv){drawContain(g,W,H,fv);return}const sr=scr.getBoundingClientRect();g.fillStyle='#000';g.fillRect(0,0,W,H);if(sr.width<10)return;const pw=Math.max(2,Math.round(H*sr.width/sr.height));
 const mc=MIR.mc||(MIR.mc=document.createElement('canvas'));if(mc.width!==pw||mc.height!==H){mc.width=pw;mc.height=H}mirrorRaw(mc.getContext('2d'),pw,H,camCv,sr);
 // fundo desfocado barato: reduz pra 24 px e estica de volta (sem filtro de blur, roda a 60 fps)
 const bl=MIR.bl||(MIR.bl=document.createElement('canvas'));const bw=24,bh=Math.max(2,Math.round(24*H/pw));if(bl.width!==bw||bl.height!==bh){bl.width=bw;bl.height=bh}const bg=bl.getContext('2d');bg.imageSmoothingEnabled=true;bg.drawImage(mc,0,0,bw,bh);
 const s=Math.max(W/pw,1)*1.08;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bl,(W-pw*s)/2,(H-H*s)/2,pw*s,H*s);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,H);
 const sh=Math.round(W/60);g.fillStyle='rgba(0,0,0,.35)';g.fillRect((W-pw)/2-sh,0,pw+sh*2,H);g.drawImage(mc,(W-pw)/2,0);
 g.fillStyle='rgba(255,255,255,.5)';g.font=`700 ${Math.round(H/30)}px sans-serif`;g.textAlign='right';g.textBaseline='alphabetic';g.fillText('📡 '+T('Espelhando','Mirroring'),W-12,H-12)}

// ---------- Ajustes: modo claro/escuro e "todos os contatos da cidade" ----------
let PS={light:0,city:0};try{PS={...PS,...JSON.parse(localStorage.getItem('rotaNeon.phone')||'{}')}}catch(e){}
const saveP=()=>{try{localStorage.setItem('rotaNeon.phone',JSON.stringify(PS))}catch(e){}};
function theme(){root.classList.toggle('light',!!PS.light);root.classList.toggle('os2',OS2());root.classList.toggle('blend',OS2()&&!!PS.blend)}
let devTap=0,blendTap=0,upd=null;
// quick menu: toque na barra de status (no Full)
const qm=q('.qm'),dimEl=q('.dim');
function applyQ(){dimEl.style.opacity=String(Math.max(0,(1-(PS.br??1))*.85));if(api.phoneVol)api.phoneVol(PS.vol??1);if(api.tvBright)api.tvBright(PS.tvb??.7)}
function qOpen(on){if(!FULLP)return;qm.classList.toggle('on',on);if(on){qm.innerHTML=`<b>${T('CONTROLES','CONTROLS')}</b><div class="qr"><span>☀️</span><input type="range" min="15" max="100" value="${Math.round((PS.br??1)*100)}" data-q="br"></div><div class="qr"><span>🔊</span><input type="range" min="0" max="100" value="${Math.round((PS.vol??1)*100)}" data-q="vol"></div><div class="qt"><div data-qt="wf" class="${PS.wf!==0?'on':''}"><span>📶</span><b>Wi‑Fi</b><small>${PS.wf===0?T('Desligado','Off'):net.w?net.w.n:T('Procurando…','Searching…')}</small></div><div data-qt="md" class="${PS.md!==0?'on':''}"><span>⇅</span><b>${T('Dados móveis','Mobile data')}</b><small>${PS.md===0?T('Desligado','Off'):(NETS[net.c][0]||T('Sem sinal','No signal'))+' · '+gb(dta().mb)+' GB'}</small></div></div>`;
 qm.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{const k=b.dataset.qt;PS[k]=PS[k]===0?1:0;saveP();api.sfx('tap');netTick();qOpen(true)});
 qm.querySelectorAll('input').forEach(i=>{i.oninput=()=>{PS[i.dataset.q]=i.value/100;applyQ()};i.onchange=()=>{saveP();api.sfx('tap');i.blur()};i.onpointerup=()=>setTimeout(()=>i.blur(),0);i.onkeydown=e=>e.stopPropagation()})}}
const qOn=()=>qm.classList.contains('on');
const phz=()=>60;// sem trava de fps no celular (60 Hz roda a 60)
// tela do sistema: logo, procurar atualizacoes, baixar 2.0 (20 s ate 99%, trava 3 s no 99%) e reinicia
const OS2V=(window.RN_BUILD&&window.RN_BUILD.os)||'2.1',OSV=()=>OS2()?OS2V:'1.0';
// OS 2.1: Verificar updates de verdade (jogo, celular, launcher) pelo GitHub. Abre tocando no OS com o Dev Tools ligado.
function updView(st,data){show('sett');const U=window.__rnUpd;st=st||'info';
 const head=`<div class="bar"><button class="bk">‹</button>Rota Neon OS</div><div class="scroll"><div class="osv"><div class="boot">ROTA<span>NEON</span><small>OS ${OSV()}</small></div>`;
 const B=window.RN_BUILD||{};let body='';
 if(st==='info')body=`<p>${T('Jogo','Game')} ${B.game||'?'} · OS ${OSV()} · Launcher ${(()=>{try{return sessionStorage.getItem('rotaNeon.launcher')||'—'}catch(e){return'—'}})()}</p><p style="font-size:11px;opacity:.7">${T('Update automático no boot','Auto update on boot')}: ${U&&U.auto()?T('ligado','on'):T('desligado','off')}</p><div class="pbtn" data-go="find">${T('Verificar updates','Check for updates')}</div>`;
 else if(st==='find')body=`<div class="spin"></div><p>${T('Procurando no GitHub…','Checking GitHub…')}</p>`;
 else if(st==='none')body=`<p>✅ ${T('Tudo atualizado!','All up to date!')}</p>`;
 else if(st==='err')body=`<p>📵 ${data||T('Sem internet','No internet')}</p><div class="pbtn" data-go="find">${T('Tentar de novo','Try again')}</div>`;
 else if(st==='found')body=`<p><b>${T('Update encontrado:','Update found:')}</b></p>${data.items.map(i=>`<p style="font-size:17px;margin:6px 0">${i.k==='launcher'?'🚀':i.k==='celular'?'📱':'🎮'} <b>${i.k}</b> · ${i.t}</p>`).join('')}${data.via?`<div class="pbtn" data-go="dl">${T('Atualizar agora','Update now')}</div><p style="font-size:11px;opacity:.7">${T('O jogo não fecha: tu volta exatamente onde parou','The game stays: you come back right where you were')}</p>`:`<p style="font-size:12px">${T('Abre o jogo pelo launcher pra atualizar.','Open the game through the launcher to update.')}</p>`}`;
 else if(st==='dl')body=`<p class="upst">${T('Baixando…','Downloading…')}</p><div class="upct">0%</div><div class="upbar"><i></i></div>`;
 V.sett.innerHTML=head+body+'</div></div>';
 V.sett.querySelector('.bk').onclick=()=>{if(st==='dl')return;api.sfx('tap');settings()};
 const go=V.sett.querySelector('[data-go]');if(go)go.onclick=()=>{api.sfx('tap');
  if(go.dataset.go==='find'){if(!U){updView('err','—');return}updView('find');U.check().then(r=>{if(cur!=='sett')return;r.items.length?updView('found',r):updView('none')}).catch(e=>{if(cur==='sett')updView('err')})}
  else{updView('dl');U.apply((p,t)=>{if(cur!=='sett')return;const c=V.sett.querySelector('.upct'),b=V.sett.querySelector('.upbar i'),u=V.sett.querySelector('.upst');if(c)c.textContent=Math.floor(p*100)+'%';if(b)b.style.width=(p*100).toFixed(1)+'%';if(u&&t)u.textContent=t}).catch(e=>{if(cur==='sett')updView('err',String(e&&e.message||e))})}}}
function osView(stage){show('sett');const st=stage||'info';
 const head=`<div class="bar"><button class="bk">‹</button>Rota Neon OS</div><div class="scroll"><div class="osv"><div class="boot">ROTA<span>NEON</span><small>OS ${OSV()}</small></div>`;
 const NEW=`<div class="new"><b>${T('Novidades do 2.0','What\'s new in 2.0')}</b><br>📸 ${T('Câmera em primeira pessoa (e selfie)','First-person camera (and selfie)')}<br>👤 ${T('Perfis com foto no InstaCraude','Profiles with photos on InstaCraude')}<br>💬 ${T('Comentários (o Kaique tá esperando 😏)','Comments (Kaique is waiting 😏)')}<br>✨ ${T('Interface nova','New interface')}</div>`;
 let body='';
 if(st==='info')body=`<p>${T('Versão instalada: 1.0','Installed version: 1.0')}</p><div class="pbtn" data-go="find">${T('Procurar atualizações','Check for updates')}</div>`;
 else if(st==='find')body=`<div class="spin"></div><p>${T('Procurando atualizações…','Checking for updates…')}</p>`;
 else if(st==='found')body=`<p><b>Rota Neon OS 2.0</b> · 842 MB</p>${NEW}<div class="pbtn" data-go="dl">${T('Baixar e instalar','Download and install')}</div>`;
 else if(st==='dl')body=`<p class="upst">${T('Baixando Rota Neon OS 2.0…','Downloading Rota Neon OS 2.0…')}</p><div class="upct">0%</div><div class="upbar"><i></i></div><p style="font-size:11px">${T('Não desligue o celular','Do not turn off the phone')}</p>`;
 V.sett.innerHTML=head+body+'</div></div>';
 V.sett.querySelector('.bk').onclick=()=>{if(upd)return;api.sfx('tap');settings()};
 const go=V.sett.querySelector('[data-go]');if(go)go.onclick=()=>{api.sfx('tap');if(go.dataset.go==='find'){osView('find');later(()=>{if(cur==='sett')osView('found')},2200)}else startUpd()};
 if(st==='dl')updDraw()}
function startUpd(){upd={t0:performance.now()};osView('dl');const iv=setInterval(()=>{const e=(performance.now()-upd.t0)/1000;updDraw();
  if(e>=23){clearInterval(iv);upd=null;PS.os=2;PS.fresh=1;saveP();theme();
   if(cur==='sett'){const c=V.sett.querySelector('.upct');if(c)c.textContent='100%';const b=V.sett.querySelector('.upbar i');if(b)b.style.width='100%';const u=V.sett.querySelector('.upst');if(u)u.textContent=T('Reiniciando…','Restarting…')}
   setTimeout(()=>{clearT();state='off';show('off');V.off.innerHTML=T('desligado · aperte G duas vezes','off · press G twice');api.sfx('glitch')},1500)}},100)}
function updDraw(){if(!upd||cur!=='sett')return;const e=(performance.now()-upd.t0)/1000,pc=Math.min(99,Math.floor(e/20*99));const c=V.sett.querySelector('.upct'),b=V.sett.querySelector('.upbar i'),u=V.sett.querySelector('.upst');if(!c){osView('dl');return}
 c.textContent=pc+'%';b.style.width=pc+'%';if(u)u.textContent=e<20?T('Baixando Rota Neon OS 2.0…','Downloading Rota Neon OS 2.0…'):T('Instalando…','Installing…')}
function settings(){if(upd){osView('dl');return}show('sett');
 V.sett.innerHTML=`<div class="bar">${ic.settings.replace('<svg','<svg style="width:30px;height:30px"')}${T('Ajustes','Settings')}</div><div class="scroll">
 <div class="shd">${T('Tela','Display')}</div>
 <div class="srow" data-k="light"><span class="ico" style="background:#3a3a8a">${PS.light?'☀️':'🌙'}</span><div>${T('Modo escuro','Dark mode')}<small>${PS.light?T('Desligado: modo claro','Off: light mode'):T('Ligado','On')}</small></div><i class="sw ${PS.light?'':'on'}"></i></div>
 ${OS2()?`<div class="srow" data-hz="1"><span class="ico" style="background:#c0102a">⚡</span><div>${T('Taxa de atualização','Refresh rate')}<small>${PS.hz==='60'?T('Normal · 60 Hz','Normal · 60 Hz'):T('Adaptativo · 165 Hz','Adaptive · 165 Hz')} · ${T('toque pra trocar','tap to switch')}</small></div><b style="margin-left:auto;font:900 15px system-ui;color:${PS.hz==='60'?'#aaa':'#ff2b4a'}">${PS.hz==='60'?'60':'165'}Hz</b></div>`:''}
 ${FULLP?(()=>{const d=dta(),pc=Math.min(100,d.mb/capMB()*100);return`<div class="shd">${T('Rede','Network')}</div>
 <div class="srow" data-nw="wf"><span class="ico" style="background:#1d5a9a">📶</span><div>Wi‑Fi<small>${PS.wf===0?T('Desligado','Off'):net.w?T('Conectado: ','Connected: ')+net.w.n:net.out&&net.env.home?T('Queda da operadora…','Provider outage…'):T('Fora de casa: sem Wi‑Fi','Away from home: no Wi‑Fi')}</small></div><i class="sw ${PS.wf!==0?'on':''}"></i></div>
 <div class="srow" data-nw="md"><span class="ico" style="background:#2a8a4a">⇅</span><div>${T('Dados móveis','Mobile data')}<small>${NETS[net.c][1]?T('Sinal: ','Signal: ')+NETS[net.c][0]:T('Sem sinal','No signal')}${net.storm?T(' · ⛈️ temporal, sinal instável',' · ⛈️ storm, unstable signal'):''}</small></div><i class="sw ${PS.md!==0?'on':''}"></i></div>
 <div class="srow" style="cursor:default"><span class="ico" style="background:#6b2a8a">📊</span><div style="flex:1">${T('Uso de hoje','Today\'s usage')}<small>${gb(d.mb)} ${T('de','of')} ${gb(capMB())} GB · ${T('foto = 500 MB','photo = 500 MB')}</small><div class="dbar"><i style="width:${pc}%;background:${pc>90?'#ff2b4a':'#3cf0ff'}"></i></div></div></div>
 <div class="srow" data-nw="buy"><span class="ico" style="background:#c08a10">➕</span><div>${T('Comprar +50 GB hoje','Buy +50 GB today')}<small>R$ 50 · ${T('o plano tem 5 GB por dia','the plan has 5 GB per day')}</small></div></div>`})():''}
 <div class="shd">${T('Contatos','Contacts')}</div>
 <div class="srow" data-k="city"><span class="ico" style="background:#2ad46a">📇</span><div>${T('Todos os contatos da cidade','All city contacts')}<small>${T('Vizinhos, atendentes, dentista, mecânico e mais na aba Contatos','Neighbors, clerks, dentist, mechanic and more in Contacts')}</small></div><i class="sw ${PS.city?'on':''}"></i></div>
 <div class="shd">${T('Códigos (cheats)','Cheat codes')}</div>
 <div class="srow" data-c="250"><span class="ico" style="background:#222">🕶️</span><div>${T('Ligar 250','Call 250')}<small>${T('Despista a polícia (zera as estrelas)','Lose the police (clears stars)')}</small></div></div>
 ${FULLP?`<div class="srow" data-c="##02##"><span class="ico" style="background:#6b2a8a">🏠</span><div>${T('Ligar ##02##','Call ##02##')}<small>${T('Te leva pra casa na hora','Takes you home instantly')}</small></div></div>`:''}
 ${FULLP?`<div class="srow" data-c="555"><span class="ico" style="background:#a01830">🚨</span><div>${T('Ligar 555','Call 555')}<small>${T('5 estrelas na hora','Instant 5 stars')}</small></div></div>`:''}
 <div class="srow" data-c="2500"><span class="ico" style="background:#1d6b2e">💰</span><div>${T('Ligar 2500','Call 2500')}<small>${T('Ganha R$ 1000','Get $1000')}</small></div></div>
 <div class="srow" data-c="1234567890"><span class="ico" style="background:#3a2a8a">🔓</span><div>${T('Ligar 1234567890','Call 1234567890')}<small>${T('Libera o menu completo (corridas e extras)','Unlocks the full menu (races and extras)')}</small></div></div>
 <div class="shd">${T('Sobre','About')}</div>
 <div class="srow" data-os="1" style="${FULLP?'':'cursor:default'}"><span class="ico" style="background:#1a0630;font-size:11px;font-weight:900;color:#ff3ec8">RN</span><div>Rota Neon OS ${OSV()}<small>${FULLP&&!OS2()?T('Atualização disponível · toque aqui','Update available · tap here'):T('Celular feito pra cidade de Rota Neon','Phone made for the city of Rota Neon')}</small></div>${FULLP&&!OS2()?'<i class="bdg" style="position:static;margin-left:auto;display:inline-block;min-width:20px;height:20px;border-radius:10px;background:#ff2b4a;color:#fff;font:800 12px/20px system-ui;text-align:center;font-style:normal">1</i>':''}</div>
 ${OS2()&&PS.dev?`<div class="shd">DEV TOOLS</div><div class="srow" data-dv="blend"><span class="ico" style="background:linear-gradient(135deg,#8ff9ff,#ff8ad8)">🫧</span><div>${T('Modo Blend (vidro líquido)','Blend mode (liquid glass)')}<small>${PS.blend?T('Ligado · toque 3x pra desligar','On · tap 3x to turn off'):T('Desligado · toque 3x pra ligar','Off · tap 3x to turn on')}</small></div><i class="sw ${PS.blend?'on':''}"></i></div><div class="srow" data-dv="usb"><span class="ico" style="background:#2a6b3a">🔌</span><div>${T('Depuração USB','USB debugging')}<small>${T('Libera o app Espelhar (TV de casa)','Unlocks the Mirror app (house TV)')}</small></div><i class="sw ${PS.usb?'on':''}"></i></div><div class="srow" data-dv="wifi"><span class="ico" style="background:#1d5a9a">📶</span><div>${T('Depuração Wi‑Fi','Wi‑Fi debugging')}<small>${T('Espelha na TV a até 100 m (com atraso)','Mirror to the TV up to 100 m (with delay)')}</small></div><i class="sw ${PS.wifi?'on':''}"></i></div><div class="srow" data-dv="off"><span class="ico" style="background:#444">🛠️</span><div>${T('Esconder Dev Tools','Hide Dev Tools')}</div></div>`:''}</div>`;
 {const ab=V.sett.querySelector('[data-os]');if(FULLP)ab.onclick=()=>{api.sfx('tap');if(OS2()){if(PS.dev){updView();return}devTap++;if(devTap>=7&&!PS.dev){PS.dev=1;saveP();toastMsg('🛠️',T('Dev Tools ativado!','Dev Tools enabled!'));settings()}else if(!PS.dev&&devTap>=3)toastMsg('🛠️',T('Faltam '+(7-devTap)+' toques pra ativar o Dev Tools','Tap '+(7-devTap)+' more times for Dev Tools'))}else osView()}}
 {const hzr=V.sett.querySelector('[data-hz]');if(hzr)hzr.onclick=()=>{PS.hz=PS.hz==='60'?'165':'60';saveP();api.sfx('tap');settings()}}
 V.sett.querySelectorAll('[data-dv]').forEach(el=>el.onclick=()=>{api.sfx('tap');if(el.dataset.dv==='off'){PS.dev=0;devTap=0;saveP();settings();return}if(el.dataset.dv==='wifi'){PS.wifi=PS.wifi?0:1;saveP();if(PS.wifi)toastMsg('📶',T('Depuração Wi‑Fi ativada','Wi‑Fi debugging on'));settings();return}if(el.dataset.dv==='usb'){PS.usb=PS.usb?0:1;saveP();if(PS.usb)toastMsg('🔌',T('Depuração USB ativada','USB debugging on'));settings();return}blendTap++;if(blendTap>=3){blendTap=0;PS.blend=PS.blend?0:1;saveP();theme();settings()}else{const sm=el.querySelector('small');sm.textContent=T('Toque mais '+(3-blendTap)+'x','Tap '+(3-blendTap)+' more')}});
 V.sett.querySelectorAll('[data-nw]').forEach(el=>el.onclick=()=>{api.sfx('tap');const k=el.dataset.nw;if(k==='buy'){if(api.cash&&api.cash(-50)){dta().ex+=50;saveP();toastMsg('➕',T('+50 GB liberados pra hoje!','+50 GB unlocked for today!'))}else toastMsg('💸',T('Sem dinheiro (precisa de R$ 50)','Not enough money (need $50)'));settings();return}PS[k]=PS[k]===0?1:0;saveP();netTick();settings()});
 V.sett.querySelectorAll('.srow[data-c]').forEach(el=>el.onclick=()=>{api.sfx('tap');dial(el.dataset.c)});
 V.sett.querySelectorAll('.srow[data-k]').forEach(el=>el.onclick=()=>{const k=el.dataset.k;if(k==='light')PS.light=PS.light?0:1;else PS.city=PS.city?0:1;saveP();theme();api.sfx('tap');settings()})}
// contatos da cidade (numeros fixos, cada um com o que fala quando voce liga)
try{window.__rnCity=()=>{try{return cityContacts().map(c=>c.name)}catch(e){return[]}}}catch(e){}
function cityContacts(){const st=api.stores().slice(0,8),L=[];let n=1;
 const add=(sec,icon,name,lines)=>{L.push({sec,icon,name,num:'3'+String(1000+n*137).slice(-4)+'-'+String(2000+n*271).slice(-4),lines});n++};
 add('viz','🏠',T('Seu Jorge (vizinho)','Mr. Jorge (neighbor)'),[[T('Alô! Foi você que buzinou às 3 da manhã?','Hello! Was that you honking at 3 AM?'),T('Da próxima vez eu chamo a polícia, hein.','Next time I am calling the cops.')],[T('Opa, vizinho! Tá sobrando pizza aí?','Hey neighbor! Any pizza left over there?')]]);
 add('viz','👵',T('Dona Cida (vizinha)','Mrs. Cida (neighbor)'),[[T('Meu filho, abaixa esse som do carro!','Sweetie, turn down that car stereo!'),T('Mas te amo, viu. Beijo.','But I love you. Kisses.')],[T('Fiz bolo! Passa aqui depois.','I baked a cake! Come by later.')]]);
 add('viz','🧑‍🎤',T('Kaique (vizinho de cima)','Kaique (upstairs neighbor)'),[[T('E aí! Bora dar um rolê de moto?','Hey! Wanna go for a bike ride?'),T('Eu empino mais que você, aposto.','I bet I wheelie better than you.')]]);
 st.forEach(s=>add('loja','🛒',T('Atendente — ','Clerk — ')+s.name,[[T(s.name+', boa noite.','Good evening, '+s.name+'.'),T('…','…'),T('(o atendente ficou parado em silêncio)','(the clerk just stands there in silence)')],[T('Sim, a gente tá aberto. 24 horas. Sempre.','Yes, we are open. 24 hours. Always.')]]));
 add('serv','🦷',T('Dr. Sorriso (dentista)','Dr. Smile (dentist)'),[[T('Consultório do Dr. Sorriso!','Dr. Smile\'s office!'),T('Tem horário quinta. Pode vir de moto, só não empina na porta.','Thursday is open. You can come by bike, just no wheelies at the door.')]]);
 add('serv','🔧',T('Oficina do Zé (mecânico)','Zé\'s Garage (mechanic)'),[[T('Oficina do Zé!','Zé\'s Garage!'),T('Bateu de novo? Traz que a gente desamassa.','Crashed again? Bring it in, we\'ll fix the dents.')]]);
 add('serv','🚕',T('Táxi Neon','Neon Taxi'),[[T('Táxi Neon, pra onde?','Neon Taxi, where to?'),T('Ih, todos os carros tão ocupados. Tenta roubar um… digo, pegar um ônibus.','Oh, all cars are busy. Try stealing one… I mean, taking the bus.')]]);
 add('serv','💈',T('Barbearia Navalha','Razor Barbershop'),[[T('Barbearia Navalha!','Razor Barbershop!'),T('Corte neon com degradê rosa, promoção hoje.','Neon fade with pink gradient, on sale today.')]]);
 add('serv','🛟',T('Salva-vidas da Orla','Beach Lifeguard'),[[T('Salva-vidas!','Lifeguard!'),T('Tudo tranquilo na praia. Só não entra no mar de carro.','All calm at the beach. Just don\'t drive into the sea.')]]);
 add('serv','🥐',T('Padaria Pôr do Sol','Sunset Bakery'),[[T('Padaria, bom dia… digo, boa noite!','Bakery, good morning… I mean, good night!'),T('Pão quentinho saindo às 5.','Fresh bread at 5 AM.')]]);
 add('serv','🎧',T('DJ Maré (festa)','DJ Tide (party)'),[[T('Fala! Tem festa na ilha hoje.','Yo! There is a party on the island tonight.'),T('Atravessa a ponte e segue o som.','Cross the bridge and follow the sound.')]]);
 add('serv','🏋️',T('Academia Músculo Neon','Neon Muscle Gym'),[[T('Academia!','Gym!'),T('Correr da polícia conta como cardio, sabia?','Running from the cops counts as cardio, you know?')]]);
 return L}
function cityFind(n){if(!PS.city)return null;return cityContacts().find(c=>c.num.replace(/\D/g,'')===n)||null}
// ---------- Ligacoes ----------
let num='',tab='keys';
function calls(){show('calls');
 if(tab==='keys'){
  V.calls.innerHTML=`<div class="bar">${T('Ligações','Phone')}</div><div class="disp">${num||'&nbsp;'}</div><div class="keys">${['1','2','3','4','5','6','7','8','9','*','0','#'].map((k,i)=>`<div class="key" data-k="${k}">${k}<small>${['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][i]}</small></div>`).join('')}</div>
  <div class="crow"><span style="width:50px"></span><button class="callb">✆</button><button class="del">⌫</button></div><div style="flex:1"></div>${tabs()}`;
  V.calls.querySelectorAll('.key').forEach(el=>el.onclick=()=>{press(el.dataset.k)});
  V.calls.querySelector('.callb').onclick=()=>dial(num);V.calls.querySelector('.del').onclick=()=>{num=num.slice(0,-1);api.sfx('tap');calls()};
 }else{
  const C=[['🚓',T('Polícia','Police'),'190'],['🍕',T('Pizzaria Neon (trabalho de entregador)','Pizzaria Neon (delivery job)'),'195'],['🍕',T('Disk Pizza (R$ 100, entrega na geladeira)','Pizza delivery ($100, goes to your fridge)'),'200'],['👩',T('Mãe','Mom'),'98765-4321']];if(FULLP)C.splice(3,0,['👨‍🍳',T('Pizzaria Neon — vaga de pizzaiolo','Pizzaria Neon — chef job'),'7770']);
  const row=c=>`<div class="ct" data-n="${c[2]}"><i class="av" style="background:#2a2a38;border-radius:50%">${c[0]}</i><div><b>${c[1]}</b><small>${c[2]}</small></div></div>`;
  let extra='';if(PS.city){const CC=cityContacts(),SEC={viz:T('Vizinhos','Neighbors'),loja:T('Atendentes das lojas','Store clerks'),serv:T('Serviços da cidade','City services')};for(const k of['viz','loja','serv'])extra+=`<div class="csec">${SEC[k]}</div>`+CC.filter(c=>c.sec===k).map(c=>row([c.icon,c.name,c.num])).join('')}
  else extra=`<div class="csec" style="text-transform:none;font-weight:600">${T('Ative "Todos os contatos da cidade" em Ajustes pra ver vizinhos, atendentes, dentista…','Turn on "All city contacts" in Settings to see neighbors, clerks, dentist…')}</div>`;
  V.calls.innerHTML=`<div class="bar">${T('Contatos','Contacts')}</div><div class="scroll"><div class="csec">${T('Favoritos','Favorites')}</div>${C.map(row).join('')}${extra}</div>${tabs()}`;
  V.calls.querySelectorAll('.ct').forEach(el=>el.onclick=()=>{num=el.dataset.n;dial(num)})}
 V.calls.querySelectorAll('.tabs div').forEach(el=>el.onclick=()=>{tab=el.dataset.t;api.sfx('tap');calls()})}
function tabs(){return`<div class="tabs"><div data-t="keys" class="${tab==='keys'?'on':''}">${T('Teclado','Keypad')}</div><div data-t="ct" class="${tab==='ct'?'on':''}">${T('Contatos','Contacts')}</div></div>`}
function press(k){if(num.length<14){num+=k;api.sfx('beep')}if(cur==='calls'&&tab==='keys')V.calls.querySelector('.disp').textContent=num}
function dial(n){if(!n)return;const dn=/[#*]/.test(n)?n.replace(/[^0-9#*]/g,''):n.replace(/\D/g,''),cc=cityFind(dn);if(FULLP&&!net.w&&!NETS[net.c][1]&&dn!=='190'&&dn!=='112'&&!/^#/.test(dn)){toastMsg('📵',T('Sem serviço. Só ligações de emergência (190).','No service. Emergency calls only (190).'));api.sfx('beep');return}const c=cc?{icon:cc.icon,name:cc.name,lines:pick(cc.lines)}:api.call(dn);clearT();show('incall');call=c;
 V.incall.innerHTML=`<div class="big">${c.icon||'👤'}</div><h3>${c.name||n}</h3><p class="cst">${T('chamando…','calling…')}</p><div class="lines"></div><button class="callb red">✆</button>`;
 V.incall.querySelector('.callb').onclick=()=>hang(true);api.sfx('ring');
 const L=V.incall.querySelector('.lines'),cst=V.incall.querySelector('.cst');let t0=0;
 later(()=>{cst.textContent='00:00';t0=performance.now();const tick=()=>{if(call!==c||cur!=='incall')return;const s=(performance.now()-t0)/1000|0;cst.textContent='00:'+String(s).padStart(2,'0');later(tick,500)};tick();
  c.lines.forEach((l,k)=>later(()=>{const d=document.createElement('div');d.textContent=l;L.appendChild(d)},k*1700));
  later(()=>{if(c.after)c.after();hang(false)},c.lines.length*1700+1200)},c.ringMs||1600)}
function hang(user){if(call&&user&&call.onHang)call.onHang();call=null;clearT();api.sfx('tap');if(state==='on')calls()}

// ================= Full: rede (sinal, Wi-Fi, temporal, plano de dados) =================
const NETS=[['5G',1,4],['4G',.6,3],['3G',.25,2],['2G',.05,1],['',0,0]];
const net={c:1,t:3,w:null,out:0,storm:false,env:{},lastW:null};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dta(){if(!PS.dt||PS.dt.d!==today())PS.dt={d:today(),mb:0,ex:0};return PS.dt}
const capMB=()=>(5+dta().ex)*1000;
const gb=mb=>(mb/1000).toFixed(mb<10000?1:0).replace('.',',');
function netTick(){if(!FULLP)return;const e=api.netEnv?api.netEnv():{};net.env=e;const st0=net.storm;net.storm=!!e.rain;
 if(--net.t<=0||st0!==net.storm){const W={sol:[.55,.45,0,0,0],chuva:[.2,.35,.25,.15,.05],forte:[.08,.2,.27,.3,.15],temporal:[.03,.1,.2,.32,.35]}[e.wx||'sol'];let r=Math.random(),i=0;while(i<4&&(r-=W[i])>0)i++;net.c=i;net.t=net.storm?2+(Math.random()*4|0):25+(Math.random()*20|0)}
 // Wi-Fi so existe em casa e nunca cai; quem oscila e o sinal da operadora
 let w=null;if(PS.wf!==0&&e.home)w={n:'Casa_Neon_5G',sp:.95,home:1};
 net.w=w;sbNet()}
function spd(){if(!FULLP)return 1;if(net.w)return net.w.sp;if(PS.md===0)return 0;if(dta().mb>=capMB())return 0;return NETS[net.c][1]}
function whyOff(){if(net.w)return'';if(PS.md===0)return T('Dados móveis desligados','Mobile data off');if(dta().mb>=capMB())return T('Limite de dados de hoje atingido','Daily data limit reached');if(!NETS[net.c][1])return T('Sem sinal','No signal');return''}
function batH(){const b=Math.round(PS.bat??100),ch=batCh;return`<b style="color:${b<=15&&!ch?'#ff4d6d':'inherit'};font-weight:800">${ch?'⚡':''}${b}%</b> ${b<=15?'🪫':'🔋'}`}
function sbNet(){const el=q('.sb .sn');if(!el)return;if(!FULLP)return;const bars=n=>'▮'.repeat(n)+'<i style="opacity:.3;font-style:normal">'+'▮'.repeat(4-n)+'</i>';
 el.innerHTML=net.w?`Wi‑Fi ${bars(net.w.sp>.5?4:net.w.sp>.2?3:2)} ${batH()}`:NETS[net.c][1]?`${NETS[net.c][0]} ${bars(NETS[net.c][2])} ${batH()}`:`${T('Sem sinal','No signal')} ${batH()}`}
let batCh=false,batN=0;const deadH=()=>`<div style="font-size:64px">🪫</div><div style="font:800 16px system-ui;margin-top:8px">${T('Sem bateria','Battery dead')}</div><div style="opacity:.7;margin-top:6px;font:13px/1.4 system-ui">${T('Carrega em casa ou numa lojinha (é só ficar lá dentro)','Charge it at home or inside a store')}${batCh?'<br>⚡ '+Math.round(PS.bat)+'%':''}</div>`;
function batTick(){if(!FULLP)return;if(PS.bat==null)PS.bat=100;const ch=!!(api.charging&&api.charging()),was=PS.bat;
 if(ch)PS.bat=Math.min(100,PS.bat+.9);else PS.bat=Math.max(0,PS.bat-(open&&state==='on'?(['cam','gm','neon','cast'].includes(cur)?.14:.07):.012));
 if(ch&&!batCh&&PS.bat<99)toastMsg('🔌',T('Celular carregando','Phone charging'));
 if(was>15&&PS.bat<=15&&!ch)toastMsg('🪫',T('Bateria fraca (15%). Carrega em casa ou numa lojinha','Low battery (15%). Charge at home or in a store'));
 const chg=ch!==batCh;batCh=ch;if(PS.bat<=0&&(state==='on'||state==='booting')){clearT();state='dead';show('off');V.off.innerHTML=deadH();api.sfx('glitch')}
 if(state==='dead')V.off.innerHTML=deadH();
 if(Math.round(was)!==Math.round(PS.bat)||chg)sbNet();if(++batN%10===0)saveP()}
if(FULLP)setInterval(batTick,1000);
function useMB(mb){if(!FULLP||net.w)return;const d=dta(),was=d.mb<capMB();d.mb+=mb;saveP();if(was&&d.mb>=capMB())toastMsg('📵',T('Você usou os '+gb(capMB())+' GB de hoje. Dados móveis bloqueados até amanhã (ou compre mais em Ajustes).','You used today\'s '+gb(capMB())+' GB. Mobile data blocked until tomorrow (or buy more in Settings).'))}
// operacao de rede: anda conforme a velocidade; sem sinal por 7 s = falha
function netOp(mb,base,prog,done){if(!FULLP){setTimeout(()=>done(true),base);return}let p=0,dead=0;
 const iv=setInterval(()=>{const s=spd();if(s<=0){dead+=.2;if(prog)prog(p,0);if(dead>7){clearInterval(iv);done(false)}return}dead=0;p+=200/base*s;if(prog)prog(Math.min(p,1),s);if(p>=1){clearInterval(iv);useMB(mb);done(true)}},200);return iv}
function loadScr(host,mb,base,okF,label){// tela de carregamento de app (depende do sinal)
 const ld=document.createElement('div');ld.className='igload';ld.innerHTML=(label||'')+`<div class="spin"></div><small class="nsl"></small>`;host.appendChild(ld);const v=cur;
 netOp(mb,base,(p,s)=>{const sm=ld.querySelector('.nsl');if(sm)sm.textContent=s===0?whyOff()+'…':s<.1?T('Internet lenta (2G)…','Slow internet (2G)…'):''},ok=>{if(!ld.isConnected||cur!==v)return;
  if(ok){ld.remove();if(okF)okF()}else{ld.innerHTML=`<div style="font-size:44px">📵</div><b style="font:800 17px system-ui;color:inherit;background:none">${T('Sem conexão','No connection')}</b><small style="opacity:.7;text-align:center;padding:0 30px">${whyOff()||T('A internet caiu.','The internet dropped.')}</small><div class="pbtn">${T('Tentar de novo','Try again')}</div>`;
   ld.querySelector('.pbtn').onclick=()=>{api.sfx('tap');ld.remove();loadScr(host,mb,base,okF,label)}}})}
if(FULLP)setInterval(netTick,1000);

// ================= IA dos comentarios (InstaCraude, Morube e Tlitter usam a mesma) =================
const STOPW=new Set('de da do das dos na no nas nos em eu voce vc que foi e a o as os um uma pra para com tava ta esta estava mas se isso aqui la ai meu minha tu te me ele ela eles era sou somos tem tinha vai vou fui ja nao sim muito mais quando onde como porque pq qual quem cade foi era tipo mano cara'.split(' '));
const PL=[[/ilha dos jardins/,'Ilha dos Jardins','a'],[/\bilha\b/,'ilha','a'],[/jardi(m|ns)/,'Jardins','os'],[/centro velho/,'Centro Velho','o'],[/\bcentro\b/,'Centro','o'],[/\bpraia\b/,'praia','a'],[/\borla\b/,'orla','a'],[/\bporto\b/,'porto','o'],[/suburbio/,'subúrbio','o'],[/\bponte\b/,'ponte','a'],[/conveniencia|\bloja\b|mercadinho/,'conveniência','a'],[/pizzaria/,'pizzaria','a'],[/avenida/,'avenida','a'],[/\bpraca\b/,'praça','a'],[/minha casa|\bcasa\b/,'casa',''],[/garagem/,'garagem','a'],[/rodovia|estrada/,'estrada','a']];
function placeOf(n){for(const s of api.stores())if(s.name&&n.includes(nrm(s.name)))return{l:s.name,a:'a'};for(const[r,l,a]of PL)if(r.test(n))return{l,a};return null}
const NA=p=>({a:'na',o:'no',os:'nos'}[p.a]||'em'),DA=p=>({a:'da',o:'do',os:'dos'}[p.a]||'de'),AR=p=>p.a?p.a+' ':'';
const capF=s=>s.charAt(0).toUpperCase()+s.slice(1);
const INT=[['police',/(policia|viatura|giroflex|fuga\b|fugi|fugindo|despist|perseg|estrela|procurad|camburao|sirene|190)/],['rob',/(roubei|roubar|roubo|roubad|assalt|furt|ladra)/],['run',/(atropel|bati\b(?!.*recorde)|batida|capot|acidente)/],['kq',/kaique/],['pizza',/pizza/],['money',/(dinheiro|grana|reais|r\$|\bpix\b|\brico\b|paguei)/],['car',/(carro|\bmoto\b|motoca|possante|nave\b|\bf1\b)/],['game',/\b(gra|jogo|gameplay)\b/],['comp',/(lindo|linda|\btop\b|massa|foda|incrivel|bonit|daora|da hora|brabo|braba|insano|irado|demais|perfeit)/],['ins',/(burro|idiota|otario|\blixo\b|\bfeio\b|chato|trouxa|imbecil|mentiros|\bfake\b)/],['greet',/\b(oi+|ola|eai|e ai|salve|bom dia|boa tarde|boa noite|opa)\b/],['thx',/\b(valeu|obrigad|vlw|brigad)/],['laugh',/(kkk|haha|rsrs)/],['me',/\b(eu|fui eu|euzinho|minha|meu)\b/],['yes',/\b(sim|isso|exato|claro|com certeza|pode crer|aham|uhum)\b/],['no',/\b(nao|nunca|jamais)\b/]];
function intents(n){const s=new Set();for(const[k,r]of INT)if(r.test(n))s.add(k);return s}
const TLD=['gado.da.orla','ze_teorias','tio_do_zap','xX_drift_Xx','paulo.verdades','tia_do_bolo','mestre.dos.fatos','kauan2009'],TLG=['prof.lucia','eng.renato'],TLN=['neon_noticias'];
function dumb(t){const r=Math.random();t=t.replace(/\bvocê\b/g,'vc').replace(/\bporque\b/g,'pq').replace(/\bque\b/g,'q').replace(/\bmuito\b/g,'mto');
 if(r<.25)t=t.toUpperCase();else if(r<.42)t+=' KKKKKKKKK';else if(r<.55)t+=pick([' (acorda povo 👁️)',' fonte: confia',' isso é coisa do governo',' 🤡🤡']);return t}
function whoFor(p){const st=p.style||'ig';if(st==='tl')return pick(TLD);return others()}
// devolve [[usuario,texto],...] ou null (quando nao parece portugues de verdade)
function brain(p,raw){const o=brain0(p,raw);if(o&&FULLP&&isGau(nrm(raw)))for(const x of o)if(Math.random()<.55)x[1]=gauchify(x[1]);if(o&&o.length){const M=p.mem||(p.mem={used:new Set(),f:{}});M.last=o[0]}if(o&&p.style==='tl'&&!/triste|saudade|morreu|faleceu|luto|chor/.test(nrm(raw))){for(const x of o)if(!TLG.includes(x[0])&&Math.random()<.45)x[1]=dumb(x[1]);if(Math.random()<.4)o.push([pick(TLG),pick(['Pessoal, calma. Isso tem explicação simples, e não é o governo.','Pra quem não entendeu: ele está falando sério. Leiam de novo com calma.','Fonte confiável: nenhuma. Sigam as leis de trânsito. 🙂','Correção educada: o resto dessa thread está errado.'])])}return o}
// ---------- tolerancia a erro de portugues: abreviacoes, letras repetidas e palavras parecidas ----------
const ABR={vc:'voce',vcs:'voces',voce:'voce',ce:'voce',oce:'voce',pq:'porque',pqp:'nossa',q:'que',oq:'o que',n:'nao',naum:'nao',nao:'nao',ñ:'nao',nn:'nao',s:'sim',ss:'sim',sss:'sim',hj:'hoje',tb:'tambem',tbm:'tambem',tmb:'tambem',mt:'muito',mto:'muito',mtt:'muito',muinto:'muito',dps:'depois',agr:'agora',vlw:'valeu',obg:'obrigado',brigado:'obrigado',blz:'beleza',msm:'mesmo',cmg:'comigo',ctg:'contigo',tava:'tava',to:'to',tô:'to',ta:'ta',neh:'ne',eh:'e',pra:'pra',pro:'pro',cd:'cade',kd:'cade',cade:'cade',aki:'aqui',ali:'ali',la:'la',axo:'acho',axei:'achei',xato:'chato',xata:'chata',fds:'nossa',slc:'nossa',sla:'sei la',mlk:'moleque',pdp:'pode pa',dnv:'de novo',qnd:'quando',qd:'quando',qm:'quem',ond:'onde',aond:'onde',aonde:'onde',polica:'policia',oque:'o que',ces:'voces',voceis:'voces',oces:'voces',pulicia:'policia',polissia:'policia',pulissia:'policia',puliça:'policia',jardim:'jardins',iha:'ilha',ia:'ia',ilia:'ilha'};
const VOC=[...new Set(('policia viatura giroflex fuga fugi fugindo fugiu despistei despistar perseguicao perseguindo estrela estrelas procurado camburao sirene roubei roubar roubo roubado assalto assaltei assaltar furtei furto ladrao ladra atropelei atropelado atropelou batida bati capotei capotou acidente kaique pizza pizzaria dinheiro grana reais rico paguei carro moto motoca possante jogo gameplay lindo linda massa incrivel bonito bonita daora brabo braba insano irado demais perfeito perfeita burro idiota otario lixo feio chato trouxa imbecil mentiroso mentira valeu obrigado obrigada nunca jamais claro certeza exato verdade ilha jardins centro velho praia orla porto suburbio ponte conveniencia loja mercadinho avenida praca casa garagem rodovia estrada onde quando quanto quem qual como porque cade voce muito tambem hoje agora depois mesmo beleza nossa aconteceu correndo corrida acelerei bateu policial olha olhar olhei olho olhos isso essa esse aqui fofo fofa nome anos idade fome recorde cinza branco branca preto preta azul laranja rajado gato gata cachorro saudade triste feliz chuva sono dormir musica danca dancinha neon neons moru morube tudo nada gente amigo amiga quantos quantas').split(' '))];
function osa(a,b,mx){const m=a.length,n=b.length;if(Math.abs(m-n)>mx)return mx+1;let p2=null,p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];let lo=i;for(let j=1;j<=n;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>mx)return mx+1;p2=p;p=c}return p[n]}
for(const x of 'instacraude morube tlitter whatcraude craude ligacoes camera galeria mapas banco clima musica notas agenda browser navegador calculadora ajustes espelhar station console videogame blocos pizzaiolo nino tatu turbo fighters dance criador jogos aplicativos apps amanha depois agora hoje ontem cedo tarde noite racha correr corrida aposta valendo vale moto carro eletrico ganhar ganhei perdi perder volta devolve devolver mandei enviei recebi recebeu caiu chegou dinheiro reais pila perguntei perguntou chato nossa verdade mentira serio certeza beleza tranquilo brincadeira zoeira cansado ocupado trabalho comida lanche menino menina amigo amiga casa rua sinal batida bati bateu medo feliz triste saudade obrigado valeu tchau oi ola bora vamos quero queria pode posso sabe entendi entendeu nada tudo nunca sempre talvez claro ninguem alguem onde quando quanto quem qual como'.split(' '))if(!VOC.includes(x))VOC.push(x);
const VOCS=new Set(VOC);
const KEEPW=new Set('quer quero queria querem queremos vai vou vamos foi fui ser ter tem tenho tinha dele dela deles delas falando falar falou fala gente pessoal tudo nada algo alguem ninguem sempre ainda tao bem mal melhor pior bom boa coisa coisas cara mano mana amigo amiga sabe saber sei pode posso podia faz fazer fiz feito ver viu olha olhar acho achou gosta gosto gostei manda mandei mandou paga pagar paguei recebi receber dentista consulta dente dentes hora horas dia dias noite semana ano casa rua bolo festa pix dinheiro tchau valeu verdade mentira serio certo errado bora vamo junto sozinho comigo contigo conversando falam dizendo disse falei'.split(' '));
const dice=(a,b)=>{if(a.length<2||b.length<2)return 0;const A=new Map();for(let i=0;i<a.length-1;i++){const k=a.substr(i,2);A.set(k,(A.get(k)||0)+1)}let h=0;for(let i=0;i<b.length-1;i++){const k=b.substr(i,2),c=A.get(k);if(c){h++;A.set(k,c-1)}}return 2*h/(a.length+b.length-2)};
function fixW(w,ctx){if(/^k+$|^(ha)+h?$|^(rs)+$|\d/.test(w))return w;if(ABR[w])return ABR[w];if(KEEPW.has(w))return w;if(VOCS.has(w)||STOPW.has(w))return w;
 const c1=w.replace(/(.)\1+/g,'$1'),c2=w.replace(/(.)\1{2,}/g,'$1$1');for(const c of[c2,c1]){if(ABR[c])return ABR[c];if(VOCS.has(c)||STOPW.has(c))return c}
 if(w.length<4)return w;const mx=w.length<=5?1:2;let best=null,bs=1e9,bd=mx+1;
 for(const v of VOC){if(Math.abs(v.length-c2.length)>mx)continue;const d=Math.min(osa(c2,v,mx),c1===c2?99:osa(c1,v,mx));if(d>mx)continue;
  // disputa entre as parecidas: distancia, letras em comum, mesma 1a letra, tamanho e assunto da frase
  let sc=d*10-dice(c2,v)*6-(v[0]===w[0]?2:0)-(v.length===w.length?1:0);if(ctx&&ctx.size)for(const[k,r]of INT2)if(ctx.has(k)&&r.test(v)){sc-=3;break}
  if(sc<bs){bs=sc;best=v;bd=d}}
 return best&&bd<=mx?best:w}
// CORRETOR DE FUNDO (roda antes de toda IA): tira acento, troca giria/abreviacao, corrige palavra errada
// escolhendo entre as parecidas (tamanho, letras em comum e o assunto da frase) e devolve a frase com acento.
function fixPT(n){n=n.replace(/[ç]/g,'c').replace(/(\w)\1{3,}/g,'$1$1$1');n=slangPT(n);
 const ws=n.match(/[a-zñ]+/g)||[],known=ws.filter(w=>VOCS.has(w)||STOPW.has(w)||KEEPW.has(w)||ABR[w]),ctx=new Set();for(const[k,r]of INT2)if(known.some(w=>r.test(w)))ctx.add(k);
 n=n.replace(/[a-zñ]+/g,w=>fixW(w,ctx));return slangPT(n).replace(/\s+/g,' ')}
const ACC={nao:'não',voce:'você',voces:'vocês',amanha:'amanhã',entao:'então',tambem:'também',ja:'já',ta:'tá',to:'tô',tao:'tão',sao:'são',mae:'mãe',irmao:'irmão',policia:'polícia',dinheiro:'dinheiro',eletrico:'elétrico',eletrica:'elétrica',ate:'até',ai:'aí',la:'lá',so:'só',pe:'pé',tres:'três',mes:'mês',ninguem:'ninguém',alguem:'alguém',porem:'porém',tambem2:'também',cade:'cadê',ola:'olá',agua:'água',cafe:'café',pao:'pão',chao:'chão',mao:'mão',coracao:'coração',musica:'música',onibus:'ônibus',rapido:'rápido',facil:'fácil',dificil:'difícil',ultimo:'último',proximo:'próximo',numero:'número',saude:'saúde',familia:'família',historia:'história',voo:'voo',ruim:'ruim',avo:'avó',ilha:'ilha',praca:'praça',caminhao:'caminhão',cachaca:'cachaça',almoco:'almoço',acai:'açaí',ate2:'até',esta:'está',estao:'estão',sera:'será',ve:'vê',le:'lê',da2:'dá',voo2:'vôo',memoria:'memória',sabado:'sábado',domingo:'domingo',grana:'grana',racha:'racha',moto:'moto',bebe:'bebê',tche:'tchê',parca:'parça',ce:'cê',inutil:'inútil',horrivel:'horrível',incrivel:'incrível',otimo:'ótimo',pessimo:'péssimo',serio:'sério',obvio:'óbvio',possivel:'possível',impossivel:'impossível',heroi:'herói',cha:'chá',ma:'má',pos:'pós',tem2:'têm',saudavel:'saudável',ferias:'férias',transito:'trânsito',veiculo:'veículo',garagem:'garagem',reais:'reais',pila:'pila',ladrao:'ladrão',perseguicao:'perseguição',estrela:'estrela',comecou:'começou',comeco:'começo',crianca:'criança',menina:'menina',faco:'faço',acucar:'açúcar',forca:'força',cabeca:'cabeça',voce2:'você',porque:'porque',tchau:'tchau'};
function corrige(raw){const t=fixPT(nrm(String(raw||'')));return t.replace(/[a-z]+/g,w=>ACC[w]||w)}
if(typeof window!=='undefined')window.__corrige=corrige;
// mais intencoes (sentimentos, bichos, comida, clima...) pra IA entender melhor
const INT2=[...INT,['sad',/(triste|chorei|chorando|chorar|saudade|sdds|morreu|faleceu|perdi (meu|minha|o meu|a minha)|sozinh|deprimid|to mal|tô mal|luto|falta dele|falta dela)/],['happy',/(feliz|alegre|contente|animad|consegui|realizei|bom demais|que dia bom)/],['love',/(\bamo\b|te amo|amor|paixao|namorad)/],
 ['pet',/(\bgat[oa]s?\b|gatinh|cachorr|\bdog\b|\bpet\b|bichinho|\bcao\b|filhote|petshop)/],['food',/(fome|comida|comer|lanche|hamburguer|acai|sorvete|churras|janta|almoco)/],['wx',/(chuva|chovendo|\bsol\b|calor|frio|temporal|tempestade|raio)/],['music',/(musica|\bsom\b|synthwave|batida|playlist|cantor|midnight drive)/],
 ['sleep',/(sono|dormir|cansad|insonia)/],['how',/(tudo bem|tudo bom|como (voce|vc|tu) (ta|esta|vai)|como vai|tudo certo|de boa\?)/],['bye',/\b(tchau|flw|falou|ate mais|ate amanha|fui dormir)\b/],['dance',/(morube dance|\bmoru\b|dancinha|danca|dancar)/],['neon',/\bneons?\b/]];
window.__brain=(p,t)=>brain(p,t);function intents2(n){const s=new Set();for(const[k,r]of INT2)if(r.test(n))s.add(k);return s}
const TOPICS=['sad','pet','police','rob','run','kq','race','dance','game','pizza','food','money','car','music','wx','love','happy','sleep'];
function brain0(p,raw){if(!PT())return null;const n=fixPT(nrm(raw.replace(/@[\w.\u00c0-\u017f]+/g,' '))),w=n.match(/[a-z0-9$]+/g)||[],pl=placeOf(n),I=intents2(n),sw=w.filter(x=>STOPW.has(x)).length;
 const qn=/\?/.test(raw)&&w.length>0||/^(onde|como|quando|quem|qual|quanto|por ?que|pq|cade|sera|e verdade|serio|voce|vc|tu)\b/.test(n)&&/\b(onde|como|quando|quem|qual|quanto|por ?que|pq|cade|sera|verdade|gosta|curte|ja)\b/.test(n);
 const emo=/^[\s\p{Extended_Pictographic}‍️]+$/u.test(raw.trim());
 const ok=emo||qn||pl||I.size||(w.length>=2)||(p.ask&&w.length>=1)||/\?/.test(raw);if(!ok)return null;
 const M=p.mem||(p.mem={used:new Set(),f:{}});
 const pickU=a=>{const f=a.filter(x=>!M.used.has(x));const r=pick(f.length?f:a);M.used.add(r);return r};
 const fact=(k,g)=>M.f[k]!==undefined?M.f[k]:(M.f[k]=g());
 const out=[],say=(u,t)=>out.push([u,t]),owner=p.u&&p.u!=='você'&&!p.bot?p.u:null;
 // quem responde: quem foi marcado com @, senao o dono do post (pra perguntas), senao alguem
 const at=(raw.match(/@([\w.À-ſ]+)/)||[])[1];const pool=[...USERS,...TLD,...TLG,...TLN];const tag=at&&(pool.includes(at)||at===p.u)?at:null;
 const who=()=>tag||whoFor(p),asker=()=>tag||owner||whoFor(p);
 // "que?", "como assim?": quem falou por ultimo explica de novo, de outro jeito
 if(M.last&&isWhat(raw)){say(M.last[0],sayAgain(M.last[1],'crude'));return out}
 if(/nao perguntei|ta nada|nada a ver/.test(n)){say(M.last?M.last[0]:asker(),pickU(['kkkk tá bom 😅','ok ok, parei 🤐','nossa, calma 😂','tá, não tá mais aqui quem falou 🙊']));return out}
 // o Kaique sabe o placar de verdade (rachas ganhos/perdidos)
 if(/kaique|racha|corrida/.test(n)||(p.u==='kaique_motos'&&/(ganhei|venci|perdi|perdeu|ganhou|humilhei|amassei|placar)/.test(n))){const S=kqScore(),kq=p.style==='tl'?null:'kaique_motos';
  if(/(ganhei|venci|humilhei|amassei|ganhou de (vc|voce|ti|tu))/.test(n)){say(kq||who(),S.w?pickU([`ganhou ${S.w}x, mas foi sorte 😤 revanche quando quiser`,`tá ${S.w} a ${S.l}… não acostuma não 😤🏍️`,`aproveita enquanto dá kkkk a próxima é minha`]):pickU(['ganhou de quem?? 😂 tu nunca correu comigo','kkkk só na imaginação, nunca ganhou de mim 🏍️','prova! comenta BORA que a gente vê 😏']));return out}
  if(/(perdi|perdeu pra|ele ganhou)/.test(n)){say(kq||who(),S.l?pickU([`${S.l}x pra mim já kkkk 😎`,'chora não, a moto rosa tá bem cuidada 😂','treina mais um pouco aí 🏁']):pickU(['perdeu pra quem? comigo tu nem correu ainda kkkk','pra mim não foi 👀']));return out}
  if(/placar|quantas|quantos/.test(n)){say(kq||who(),`tá ${S.w} a ${S.l}${S.w>S.l?' pra ti 😤 mas eu vou virar':S.l>S.w?' pra mim 😎':', empatado 👀'}`);return out}}
 // assunto do post (pra responder no contexto)
 const cn=nrm(p.t||''),cI=intents2(cn),cpl=placeOf(cn);let topic=TOPICS.find(k=>I.has(k))||TOPICS.find(k=>cI.has(k))||null;if(cI.has('dance')&&(topic==='pet'||topic==='police'||topic==='run'))topic='dance';if(I.has('dance'))I.delete('run');
 const petN=()=>fact('pet',()=>{const m=(p.t||'').match(/(?:gat[oa]|cachorr[oa]|pet)\s+(?:o |a )?([A-Z][a-zà-ÿ]+)/);return m?m[1]:pick(['Mingau','Pipoca','Thor','Luna','Bolinha','Nina','Fumaça'])});const petC=cI.has('pet')||I.has('pet');const PLc=pl||cpl;
 const ON=PLc?' '+NA(PLc)+' '+PLc.l:'';
 const kw=(w.filter(x=>x.length>=4&&!STOPW.has(x)&&!/^k+$|^(ha)+$|^(nada|tudo|nossa|agora|depois|isso|aqui|entao|tambem|mesmo|sempre|nunca)$/.test(x)).sort((a,b)=>b.length-a.length)[0])||null;
 // 1) resposta a uma pergunta que alguem fez antes (so se a resposta combina)
 if(p.ask){const a=p.ask;p.ask=null;let used=false;
  if(a.k==='where'){if(pl){used=true;M.f.place=pl;say(a.u,pickU([`${capF(AR(pl)+pl.l)}?? vou passar longe de lá kkkk`,`sério que foi ${NA(pl)} ${pl.l}? passo aí todo dia 😳`,`${capF(NA(pl))} ${pl.l}… sabia! lá a polícia vive rodando`,`eita, ${NA(pl)} ${pl.l} é sempre confusão kkkk`]));if(Math.random()<.5)say(whoFor(p),pickU([`eu moro perto ${DA(pl)} ${pl.l} 😨`,`confirmo, tava ${NA(pl)} ${pl.l} e ouvi as sirenes`,`${capF(AR(pl)+pl.l)} hoje tá impossível`]))}
   else if(I.has('no')||/nao sei|segredo|nao lembro|sei la/.test(n)){used=true;say(a.u,pickU(['segredo né 🤫 respeito','tá bom, não conta então kkkk']))}}
  else if(a.k==='when'){if(/hoje|agora|ontem|noite|madrugada|manha|tarde|semana|cedo/.test(n)||I.has('yes')||I.has('no')){used=true;say(a.u,I.has('no')?pickU(['ah, achei que era de hoje','entendi 👍']):pickU(['nossa, foi agora então 😳','e eu dormindo 😴','por isso ouvi sirene essa hora']))}}
  else if(a.k==='price'){const m=raw.match(/\d[\d.,]*\s*(mil|k)?/i);if(m||I.has('rob')||/gratis|de graca|nada/.test(n)){used=true;say(a.u,m?pickU([`${m[0].trim()}?? tá barato demais, é roubado né 👀`,`${m[0].trim()}… eu pagaria o dobro`]):pickU(['kkkkk entendi, foi "emprestado" 👀','de graça?? quero um também 😂']))}}
  else if(a.k==='who'){if(I.has('me')||w.length<=4){used=true;say(a.u,I.has('me')?pickU(['VOCÊ?? lenda 😂','respeito 🫡','tô seguindo agora kkkk']):pickU(['ah tá, conheço não','famoso esse aí kkkk']))}}
  else if(a.k==='game'){if(/\bgra\b/.test(n)||w.length<=4){used=true;say(a.u,/\bgra\b/.test(n)?pickU(['GRA?? vou procurar agora 🔥','GRA é muito bom, joguei na casa do meu primo','anotado: GRA 📝']):pickU(['nunca ouvi falar kkkk','vou pesquisar 👀']))}}
  else if(a.k==='petname'){const nm=(raw.match(/(?:chama(?:va)?|nome (?:é|e|era)|era o|é o|e o)\s+([A-Za-zÀ-ÿ]+)/i)||[])[1]||(w.length<=3?(raw.trim().match(/[A-Za-zÀ-ÿ]+/)||[])[0]:null);
   if(nm){used=true;const N=capF(nm.toLowerCase());M.f.pet=N;say(a.u,I.has('sad')||cI.has('sad')?pickU([`${N}… que nome lindo 💙 ele vai estar sempre contigo`,`${N} 💙 dá pra ver o quanto tu ama ele`]):pickU([`${N}!! nome perfeito 😍`,`manda beijo pro ${N} 🐾`,`${N} é a cara dele kkkk 💙`]))}}
  if(used)return out}
 {const nm=(raw.match(/(?:chama(?:va)?|nome (?:é|e|era))\s+([A-Za-zÀ-ÿ]+)/i)||[])[1];if(nm&&!qn){const N=capF(nm.toLowerCase());if(petC)M.f.pet=N;say(owner||whoFor(p),I.has('sad')||cI.has('sad')?pickU([`${N} 💙 que nome lindo`,`${N}… dá pra sentir o carinho 💙`]):pickU([`${N}!! nome perfeito 😍`,`${N}? nome massa 🔥`]));return out}
  if(petC&&!qn&&/(cinza|branc|pret|laranja|rajad|azul|olho|malhad|caramelo|siames|pelo)/.test(n)){say(owner||whoFor(p),I.has('sad')||cI.has('sad')?pickU(['devia ser lindo demais 💙','imagino ele… que lindo 💙','esses são os mais carinhosos 💙']):pickU(['combinação perfeita 😍','que lindo, manda foto!! 🐾']));return out}
  if(tag&&!qn&&!TOPICS.some(k=>I.has(k))){say(tag,pickU(['kkkkk vi agora 👀','que isso 😂','mano KKKK',topic==='pet'?'que fofooo 😍':topic==='police'?'tu é doido kkkk 🚓':'salvei aqui 🔥']));return out}}
 // 2) papo rapido
 {const T2=topic;if(/(o que|do que|sobre o que|que que) (voces|voce|vcs|vc|tu|ce) (estao|tao|ta|esta|tava|tavam|estavam)? ?(falando|conversando|dizendo|comentando)/.test(n)||/(falando|conversando) (de que|do que|sobre o que)/.test(n)){say(asker(),pickU([({police:'da tua fuga da polícia, ué 🚓💨',rob:'do carro que tu "pegou emprestado" kkkk 👀',pet:'do bichinho mais fofo da cidade 🐾',dance:'do Moru dançando 🐰',game:'do GRA, o jogo mais viciante 🏎️',pizza:'da pizza, bateu fome 🍕',car:'desse carrão aí 🔥',kq:'do racha com o Kaique 🏍️',race:'do racha 🏁',money:'do teu dinheiro kkkk 💸',sad:'tamo só mandando força 💙',music:'da música 🎧'}[T2]||'do teu post, ué kkkk'),'tava todo mundo falando '+(T2==='police'?'da polícia atrás de ti 😂':T2==='pet'?'do teu pet 😍':'disso aí que tu postou 👀')]));return out}
  const qm=n.match(/(?:(?:voce|voces|vc|tu|ce) |^(?:nao )?|\? (?:nao )?)(?:quer|querem|aceita|aceitam|gosta|gostam) (?:de |um |uma |o |a )?([a-z\u00e0-\u00ff ]{2,24})/);
  if(qm){const ob=qm[1].trim().replace(/\s+(ou|e) .*$/,'');const mo=/pix|dinheiro|grana|real|reais|money|emprestad/.test(ob);
   say(asker(),mo?pickU(['QUERO!! manda o pix 🤑','dinheiro? sempre aceito kkkk 💸','se for pix eu quero sim 👀 chave: @'+(asker()||'eu'),'quero né, quem não quer 😂']):pickU(['quero sim! '+ob+' é muito bom 😄','eu quero! bora? 🙌','quero não, valeu kkkk','depende… '+ob+' de quê? 🤔']));return out}}
 if(emo){say(owner||who(),pickU(['😂😂','❤️','🔥🔥','👀','🫶']));return out}
 if(I.has('how')){say(asker(),pickU(['tudo ótimo! e contigo? 😄','de boa, e tu? 🤙','tudo certo por aqui 🌴 e aí?']));return out}
 if(I.has('bye')){say(asker(),pickU(['falou! 👋','tchau, se cuida 🌙','até amanhã 😴']));return out}
 // 3) perguntas: responde com base no assunto do post e lembra o que ja disse
 if(qn){const k=knowAns(n,'chat');if(k){say(asker(),k);return out}}
 if(qn){const u=asker();const T2=topic;
  if(petC&&/\b(nome|chama)\b/.test(n))say(u,owner&&u===owner?pickU(['é '+petN()+' 🐾','chama '+petN()+' 💙']):'acho que é '+petN()+' 🐾');
  else if(/quantos anos|idade/.test(n))say(u,petC?fact('age',()=>pick(['2 anos','5 anos','1 aninho','8 anos']))+' 🐾':pickU(['segredo kkkk','mais velho do que parece 😅']));
  else if(/\b(onde|cade|aonde)\b/.test(n)){if(pl)say(u,pickU([`${capF(AR(pl)+pl.l)}? abre o Mapas que tem GPS 📍`,`${capF(AR(pl)+pl.l)} fica fácil, segue o GPS`]));else{const P=fact('place',()=>cpl||pick(PL.slice(1,12).map(x=>({l:x[1],a:x[2]}))));say(u,pickU([`foi ${NA(P)} ${P.l}`,`${NA(P)} ${P.l}, perto da avenida`,`${capF(NA(P))} ${P.l} 📍`]))}}
  else if(/\bquando\b/.test(n))say(u,'foi '+fact('when',()=>pick(['agora há pouco','hoje de madrugada','ontem à noite','hoje cedo']))+pick(['',' 😅',' kkkk']));
  else if(/\bquanto\b/.test(n))say(u,T2==='pizza'||T2==='food'?'uns R$ 30, a Pizzaria Neon é justa 🍕':T2==='car'||T2==='rob'?'esse aí vale uns '+fact('price',()=>pick(['R$ 40 mil','R$ 90 mil','R$ 150 mil']))+' 👀':T2==='dance'||T2==='game'?'é de graça, tá no celular 📱':pickU(['não sei o preço 😅','caro demais pra mim kkkk']));
  else if(/\bquem\b/.test(n))say(u,T2==='kq'||T2==='race'?'o Kaique, quem mais 😂':owner&&u===owner?'fui eu mesmo 😎':fact('who',()=>pick(['um doido de carro rosa','não vi o rosto, tava escuro','um cara de moto preta'])));
  else if(/\b(por ?que|pq)\b/.test(n))say(u,{police:'a polícia tava atrás de mim, fazer o quê 🚓💨',rob:'kkkk não pergunta 👀',pizza:'porque bateu fome, ué 🍕',food:'porque bateu fome, ué 😋',car:'porque é o carro dos sonhos 😍',pet:'porque ele é a coisa mais fofa do mundo 🐾',dance:'porque o Moru dança demais 🐰',music:'essa música é boa demais, só por isso 🎧',wx:'culpa do tempo dessa cidade 🌧️',sad:'às vezes bate, né… 💙',kq:'o Kaique desafiou, não dava pra fugir 😤'}[T2]||pickU(['ah, deu vontade 🤷','sei lá, essa cidade é doida kkkk']));
  else if(/\bcomo\b/.test(n))say(u,{police:'apaguei o farol e entrei num beco kkkk',dance:'pula, rola e foge do Sargento Pipoca 🐶',car:'acelerando e rezando 🙏',pizza:'massa, molho e muito queijo 🧀',pet:'com muito carinho 💙'}[T2]||pickU(['com muito talento 😎','sorte, só sorte kkkk','vou fazer um tutorial 📚']));
  else if(/\bqual\b/.test(n))say(u,T2==='game'?'GRA, o de F1 contra a polícia 🏎️':T2==='music'?'Midnight Drive, ouve no app Música 🎧':T2==='dance'?'Morube Dance, tá no celular 🐰':pickU(['o rosa, sempre o rosa 💗','o mais barato kkkk']));
  else{const yn=fact('yn'+(T2||kw||''),()=>Math.random()<.75);say(u,yn?pickU(['sim!! 😄','claro que sim','com certeza 🔥','aham kkkk']):pickU(['não kkkk','acho que não 🤔','nem a pau 😂']))}
  return out}
 // 4) afirmacoes
 if(I.has('sad')){const u=owner||who();say(u,I.has('pet')||cI.has('pet')?pickU(['que saudade boa né… ele vai estar sempre contigo 💙','bichinho assim não sai do coração nunca 💙','força aí 🫂 ele foi muito amado']):pickU(['poxa 😢 força aí, tô contigo','manda mensagem se quiser conversar 🫂','vai passar, mano 💙']));if(Math.random()<.5)say(whoFor(p),'💙🫂');return out}
 if(I.has('pet')){const u=who();say(u,pickU(['que fofura 😍 qual o nome?','aaa que coisa mais linda 🐾 como chama?','precisa de mais foto desse bichinho 😍 qual o nome dele?']));p.ask={k:'petname',u};return out}
 if(I.has('police')){say(who(),pickU([`tu fugiu da polícia${ON}?? 😱`,`a polícia tá rodando muito${ON||' hoje'}`,'despistou como?? me ensina 👀','LENDA 🚓💨']));if(!PLc&&Math.random()<.6){const u=whoFor(p);say(u,'onde foi isso??');p.ask={k:'where',u}}}
 else if(I.has('rob')){say(who(),pickU(['ladrão confesso kkkkk','vou ligar pro 190 😡','devolve o carro do moço 😤',`de novo${ON}?? 😭`]));if(I.has('car')&&Math.random()<.5){const u=whoFor(p);say(u,'quanto vale esse aí? 👀');p.ask={k:'price',u}}}
 else if(I.has('dance'))say(who(),pickU(['o Moru é muito brabo 🐰','já fugiu do Sargento Pipoca hoje? kkkk','parabéns pelo recorde!! 🏆']));
 else if(I.has('run'))say(who(),pickU(['meu deus 😨 alguém se machucou?','socorro kkkk dirige direito','foi sem querer né? NÉ?']));
 else if(I.has('kq')||I.has('race')){const S=kqScore();say(p.style==='tl'?who():'kaique_motos',pickU(S.w+S.l?[`chamou? 😏 tá ${S.w} a ${S.l}, bora mais um?`,S.w>S.l?'ainda tô engasgado com aquela derrota 😤':'o pai tá on 🏁 quer perder de novo?','comenta BORA num post meu 🏍️']:['chamou? 😏 comenta BORA num post meu','tô sabendo 🏍️','o pai tá on 🏁']))}
 else if(I.has('dance'))say(who(),pickU(['o Moru é muito brabo 🐰','já fugiu do Sargento Pipoca hoje? kkkk','meu recorde no Morube Dance é 12 mil 😎']));
 else if(I.has('game'))say(who(),pickU(['GRA é vida 🏎️','esse jogo é muito bom','quero ver gameplay nova!']));
 else if(I.has('pizza'))say(who(),pickU(['bateu fome agora 🍕','a Pizzaria Neon é a melhor','manda uma pra mim']));
 else if(I.has('food'))say(who(),pickU(['agora fiquei com fome 😩','convida da próxima kkkk','isso é muito bom 😋']));
 else if(I.has('money'))say(who(),pickU(['me empresta 50 aí 🙏','rico demais kkkk','pix pra mim? 👀']));
 else if(I.has('car')){const u=who();say(u,pickU(['que nave 🔥 quanto pagou?','quanto foi esse possante?']));p.ask={k:'price',u}}
 else if(I.has('music'))say(who(),pickU(['essa batida é boa demais 🎧','synthwave na madrugada é outra coisa 🌃','manda a playlist!']));
 else if(I.has('wx'))say(who(),pickU(['essa chuva não para 🌧️','hoje o tempo tá doido','dia bom pra ficar em casa kkkk']));
 else if(I.has('happy'))say(owner||who(),owner?pickU(['valeu!! 🥹','tô feliz mesmo 😄']):pickU(['aeee 🎉 merece!','que bom!! 😄','amo ver isso 🫶']));
 else if(I.has('love'))say(who(),pickU(['❤️❤️❤️','que lindo 🥹','casal 💞']));
 else if(I.has('sleep'))say(who(),pickU(['vai dormir, mano kkkk 😴','eu também tô morrendo de sono','boa noite 🌙']));
 else if(I.has('comp'))say(owner||who(),owner?pickU(['valeu!! 🙏','obrigadaaa 🥹','você que é 🔥']):pickU(['concordo 🔥','né?? lindo demais']));
 else if(I.has('ins'))say(owner||who(),pickU(['calma aí 😐 respira','tudo bem discordar, mas sem xingar né 🙂','nossa, que agressivo 😶']));
 else if(I.has('greet'))say(owner||who(),pickU(['oi!! 👋','salve 🤙','e aí, sumido!']));
 else if(I.has('thx'))say(owner||who(),pickU(['de nada 😄','tmj 🤝']));
 else if(pl)say(who(),pickU([`${capF(AR(pl)+pl.l)}? de novo? kkkk`,`amo ${AR(pl)}${pl.l} 🌴`,`tava ${NA(pl)} ${pl.l} ontem!`]));
 else if(I.has('laugh'))say(who(),pickU(['kkkkkkkk né','eu chorando 😂','KKKKKK']));
 else if(topic&&!I.size){// sem assunto novo: puxa o assunto do post
  say(owner||who(),{police:'mas e a polícia, te pegou no final? 👀',pet:'esse bichinho é muito fofo 🐾',pizza:'e a pizza, tava boa? 🍕',car:'esse carro é muito brabo 🔥',dance:'já bateu teu recorde? 🐰',game:'tô viciado em GRA também kkkk',sad:'💙',music:'essa música não sai da minha cabeça 🎧',wx:'esse tempo tá doido né'}[topic]||pickU(['faz sentido 👀','verdade']))}
 else if(kw)say(owner||who(),pickU([`${kw}? como assim kkkk`,`conta mais sobre isso de ${kw} 👀`,`não sabia dessa de ${kw} 😮`]));
 else say(owner||who(),pickU(['kkkk entendi','é isso aí 👍','verdade 👀']));
 if(out.length===1&&!qn&&Math.random()<.3&&!I.has('ins'))say(whoFor(p),pickU(['concordo kkkk','né??','pior que é 😂','👀']));
 return out}
// quem respondeu o que: entrega com atraso e avisa se a janela de comentarios estiver fechada
let sheetP=null,redraw=null;
function deliver(p,list,base){list.forEach(([u,t],k)=>setTimeout(()=>{p.cm=p.cm||[];p.cm.push({u,t});if(sheet&&sheet.isConnected&&sheetP===p&&redraw)redraw();else toastMsg('💬','@'+u+': '+t.slice(0,60));if(cur==='tl'&&!sheet)renderTl()},(base||1400)+k*1600+Math.random()*800))}
// posts seus recebem perguntas com o tempo ("onde foi isso?") e entendem a sua resposta
function followUps(p,kinds){if(!FULLP||!PT())return;p.cm=p.cm||[];setTimeout(()=>{const u=whoFor(p),k=pick(kinds||['where','where','when','who','none']);
 const t={where:pick(['onde foi isso?','que lugar é esse?? 😍','onde é isso mano?']),when:'foi hoje?',who:'quem tirou essa?',game:'qual o nome desse jogo??',none:pick(['🔥🔥🔥','que foto top','brabo demais'])}[k];
 p.cm.push({u,t:p.style==='tl'?dumb(t):t});if(k!=='none')p.ask={k,u};if(sheet&&sheetP===p&&redraw)redraw();else toastMsg('💬',T('@'+u+' comentou: ','@'+u+' commented: ')+t)},5000+Math.random()*6000)}

// ================= musica de fundo do celular (videos) =================
function bgm(k){if(api.bgm)api.bgm(k||null)}

// ================= Morube novo: reviews com musica calma + gameplays de GRA (seu canal bomba) =================
const MOC=T('Você Joga GRA','You Play GRA');
function moS(){PS.mo=PS.mo||{vids:[],paid:0,ms:0};if(!PS.mo.vids.length){PS.mo.vids.push({n:1,t0:Date.now()-18*60000,s:7,auto:1});saveP()}return PS.mo}
const moViews=v=>Math.floor(900*Math.pow(1+(Date.now()-v.t0)/60000,2.15)*(1+v.n*.15));
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',')+(PT()?' mi':'M'):n>=1e3?Math.floor(n/1e3)+' mil'.replace(' mil',PT()?' mil':'K'):String(n);
// monetizacao: o Morube so paga depois de 5 videos postados por voce (o GRA #1 automatico nao conta)
const moOwn=()=>{const m=moS();return m.vids.filter(v=>!(v.auto||(v.n===1&&!v.k&&!v.title&&v.s===7))).length+(PS.neons||[]).filter(n=>n.app!=='ig').length};
function moPay(){const m=moS(),tot=m.vids.reduce((a,v)=>a+moViews(v),0)+(PS.neons||[]).filter(n=>n.app!=='ig').reduce((a,n)=>a+neonViews(n),0),subs=27+Math.floor(tot/38);
 if(moOwn()<5){if(m.paid!==tot){m.paid=tot;saveP()}}
 if(api.camp&&api.camp()&&m.paid!==tot){m.paid=tot;saveP()}
 const due=Math.floor((tot-m.paid)/5000);if(due>=1&&api.cash){api.cash(due);m.paid+=due*5000;bkLog(T('▶️ Morube (monetização)','▶️ Morube (ads)'),due);saveP();toastMsg('▶️',T('<b>Morube</b> te pagou R$ '+due+' pelos teus vídeos','<b>Morube</b> paid you $'+due+' for your videos'))}
 const MS=[[1e5,T('100 mil views! 🔥','100K views! 🔥')],[1e6,T('1 MILHÃO de views! Você bombou! 🚀','1 MILLION views! You blew up! 🚀')],[1e7,T('10 milhões! Maior canal da cidade 👑','10 million! Biggest channel in town 👑')]];
 for(let i=m.ms;i<MS.length;i++)if(tot>=MS[i][0]){m.ms=i+1;saveP();setTimeout(()=>toastMsg('🏆',MS[i][1]),900)}return{tot,subs}}
// rosto do jogador (facecam) desenhado
function face(g,x,y,s,mood,t){g.save();g.translate(x,y);g.scale(s,s);
 g.fillStyle='#2a1a40';g.beginPath();g.ellipse(0,52,40,22,0,0,7);g.fill();g.fillStyle='#ff3ec8';g.fillRect(-34,40,68,30);
 g.fillStyle='#c58c6a';g.fillRect(-9,22,18,14);g.beginPath();g.ellipse(0,0,26,30,0,0,7);g.fill();
 g.fillStyle='#120a06';g.beginPath();g.ellipse(0,-16,28,17,0,PI,0);g.fill();g.fillRect(-28,-18,8,16);g.fillRect(20,-18,8,16);
 g.strokeStyle='#ff3ec8';g.lineWidth=5;g.beginPath();g.arc(0,-4,31,PI*1.05,PI*1.95);g.stroke();g.fillStyle='#ff3ec8';g.fillRect(-35,-8,9,18);g.fillRect(26,-8,9,18);
 const bl=(t*.7%4)<.08;g.fillStyle='#fff';const ey=mood==='wow'?6:4.5;g.beginPath();g.ellipse(-10,-2,6,bl?.8:ey,0,0,7);g.ellipse(10,-2,6,bl?.8:ey,0,0,7);g.fill();
 g.fillStyle='#1a1020';if(!bl){g.beginPath();g.arc(-10+Math.sin(t)*1.5,-2,2.6,0,7);g.arc(10+Math.sin(t)*1.5,-2,2.6,0,7);g.fill()}
 g.strokeStyle='#3a1a12';g.lineWidth=2.5;g.beginPath();g.moveTo(-16,-12+(mood==='wow'?-3:0));g.lineTo(-5,-11);g.moveTo(16,-12+(mood==='wow'?-3:0));g.lineTo(5,-11);g.stroke();
 g.fillStyle='#5a1020';const mo=mood==='lol'?7+Math.abs(Math.sin(t*14))*5:mood==='wow'?9:mood==='talk'?2+Math.abs(Math.sin(t*11))*5:2;g.beginPath();g.ellipse(0,15,mood==='lol'?11:7,mo/2+1,0,0,7);g.fill();
 g.fillStyle='#e8eaf0';g.fillRect(-30,30,10,20);g.restore()}
// GRA: joguinho de F1 pixelado (estilo console antigo), policia atras e gente atravessando
function graSim(seed){let s=seed*9973+1;const r=()=>((s=(s*16807)%2147483647)/2147483647);
 return{t:0,cx:80,tx:80,sc:0,peds:[],cops:[{x:70,y:92},{x:92,y:100}],spl:[],ev:null,evT:0,r,shake:0}}
function graStep(G,dt){G.t+=dt;G.evT-=dt;const r=G.r,road=[44,116];
 if(r()<dt*1.4){const L=r()<.5;G.peds.push({x:L?road[0]-6:road[1]+6,y:-4,v:(L?1:-1)*(10+r()*12),d:0})}
 for(const p of G.peds){p.y+=dt*46;if(!p.d)p.x+=p.v*dt}
 const tgt=G.peds.find(p=>!p.d&&p.y<60&&p.y>10);G.tx=tgt&&r()<.98?Math.max(road[0]+6,Math.min(road[1]-6,tgt.x)):80+Math.sin(G.t*.8)*26;G.cx+=(G.tx-G.cx)*Math.min(1,dt*2.6);
 for(const p of G.peds)if(!p.d&&Math.abs(p.y-62)<5&&Math.abs(p.x-G.cx)<6){p.d=1;G.sc+=100;G.spl.push({x:p.x,y:p.y,t:0});G.ev='lol';G.evT=1.6;G.shake=.3}
 G.peds=G.peds.filter(p=>p.y<100);for(const s of G.spl){s.y+=dt*46;s.t+=dt}G.spl=G.spl.filter(s=>s.y<100);
 G.cops.forEach((c,i)=>{c.x+=(G.cx+(i?9:-9)-c.x)*Math.min(1,dt*1.7);c.y+=((78+i*9+Math.sin(G.t*1.3+i)*6)-c.y)*dt});if(G.cops[0].y<72&&G.evT<0){G.ev='wow';G.evT=1.2;G.shake=.4}
 G.shake=Math.max(0,G.shake-dt)}
function graDraw(g,G,big,W,H,sub){const lo=graDraw.c||(graDraw.c=document.createElement('canvas'));lo.width=160;lo.height=90;const l=lo.getContext('2d');
 const t=G.t,off=(t*46)%16;l.fillStyle='#1d6b2e';l.fillRect(0,0,160,90);l.fillStyle='#2a2a34';l.fillRect(40,0,80,90);
 for(let y=-16;y<90;y+=16){l.fillStyle='#e8e8e8';l.fillRect(79,y+off,2,8);l.fillStyle=((y/16|0)%2)?'#ff2b4a':'#fff';l.fillRect(38,y+off,3,8);l.fillRect(119,y+off,3,8)}
 for(let y=-24;y<90;y+=24){l.fillStyle='#7a4a1a';l.fillRect(16,y+off*1.5%24,2,7);l.fillStyle='#2ad46a';l.fillRect(12,y+off*1.5%24-3,10,4);l.fillStyle='#b56cff';l.fillRect(132,y+((off*1.5+12)%24),20,14);l.fillStyle='#ffd23f';l.fillRect(136,y+((off*1.5+12)%24)+4,3,3);l.fillRect(144,y+((off*1.5+12)%24)+4,3,3)}
 for(const s of G.spl){l.fillStyle='#c0102a';l.fillRect(s.x-4,s.y-2,8,4);l.fillRect(s.x-2,s.y-4,4,8);if(s.t<1){l.fillStyle='#ffd23f';l.font='bold 7px monospace';l.fillText('+100',s.x-8,s.y-8-s.t*8)}}
 for(const p of G.peds)if(!p.d){const f=(t*8|0)%2;l.fillStyle='#e0b090';l.fillRect(p.x-1,p.y-4,3,3);l.fillStyle=['#3cf0ff','#ffd23f','#ff8a3c'][(p.x|0)%3];l.fillRect(p.x-2,p.y-1,5,4);l.fillStyle='#222';l.fillRect(p.x-2+f,p.y+3,2,2);l.fillRect(p.x+1-f,p.y+3,2,2)}
 const cx=G.cx|0;l.fillStyle='#111';l.fillRect(cx-6,56,3,5);l.fillRect(cx+3,56,3,5);l.fillRect(cx-6,65,3,5);l.fillRect(cx+3,65,3,5);l.fillStyle='#ff2b4a';l.fillRect(cx-2,54,4,17);l.fillRect(cx-5,54,10,2);l.fillRect(cx-5,69,10,2);l.fillStyle='#ffd23f';l.fillRect(cx-1,60,2,3);
 for(const c of G.cops){const x=c.x|0,y=c.y|0;l.fillStyle='#e8eaf0';l.fillRect(x-3,y-5,7,11);l.fillStyle='#14143a';l.fillRect(x-3,y-2,7,4);l.fillStyle=(t*6|0)%2?'#ff2b4a':'#2b6bff';l.fillRect(x-2,y-6,2,2);l.fillStyle=(t*6|0)%2?'#2b6bff':'#ff2b4a';l.fillRect(x+1,y-6,2,2)}
 l.fillStyle='#000';l.fillRect(0,0,160,10);l.font='bold 8px monospace';l.fillStyle='#ffd23f';l.fillText('GRA',3,8);l.fillStyle='#fff';l.fillText(String(G.sc).padStart(6,'0'),62,8);l.fillStyle='#ff3ec8';l.fillText('★★★',128,8);
 const sh=G.shake>0?(Math.random()-.5)*G.shake*24:0;g.imageSmoothingEnabled=false;g.drawImage(lo,sh,0,W,H);g.imageSmoothingEnabled=true;
 if(big){const fw=W*.27,fh=fw*.78,fx=W-fw-8,fy=H-fh-8;g.fillStyle='#1a0630';g.fillRect(fx,fy,fw,fh);g.fillStyle='rgba(255,62,200,.25)';g.fillRect(fx,fy,fw,fh*.18);
  face(g,fx+fw/2,fy+fh*.52,fh/150,G.evT>0?G.ev:sub?'talk':'idle',t);g.strokeStyle='#ff3ec8';g.lineWidth=3;g.strokeRect(fx,fy,fw,fh)}}
function graThumb(v){const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d'),G=graSim(v.s||v.n);for(let i=0;i<60+v.n*13;i++)graStep(G,1/15);G.ev='lol';G.evT=1;graDraw(g,G,true,640,360);
 g.font='italic 900 46px "Arial Black",sans-serif';g.textAlign='left';g.lineWidth=8;g.strokeStyle='#000';g.fillStyle='#ffd23f';g.strokeText('GRA #'+v.n,18,64);g.fillText('GRA #'+v.n,18,64);
 g.font='900 26px system-ui';g.strokeText(T(['FUGI DA POLÍCIA DE F1','ATROPELEI TODO MUNDO','POLÍCIA NÃO ME PEGA','RECORDE MUNDIAL?!'][v.n%4],['RAN FROM THE COPS IN F1','HIT EVERYONE','COPS CAN\'T CATCH ME','WORLD RECORD?!'][v.n%4]),18,100);g.fillStyle='#fff';g.fillText(T(['FUGI DA POLÍCIA DE F1','ATROPELEI TODO MUNDO','POLÍCIA NÃO ME PEGA','RECORDE MUNDIAL?!'][v.n%4],['RAN FROM THE COPS IN F1','HIT EVERYONE','COPS CAN\'T CATCH ME','WORLD RECORD?!'][v.n%4]),18,100);return c}
const moPosts=new Map();
function moPost(key,u,title,gen){if(!moPosts.has(key)){const p={u,t:title,style:'mo',bot:0,kind:'mo'};p.gen=gen;moPosts.set(key,p)}return moPosts.get(key)}
let moTab='home';
function morube(){bgm(null);const S=api.stores().slice(0,10);show('mo');inVideo=0;
 if(!FULLP){morubeOld(S);return}
 const m=moS(),st=moPay();
 V.mo.innerHTML=`<div class="bar">${ic.morube.replace('<svg','<svg style="width:30px;height:30px"')}Morube</div><div class="mtabs"><span data-t="home" class="${moTab==='home'?'on':''}">${T('Início','Home')}</span><span data-t="me" class="${moTab==='me'?'on':''}">${T('Seu canal','Your channel')}</span><span data-t="neon">✨ Neons</span></div><div class="scroll vl"></div>`;
 V.mo.querySelectorAll('.mtabs span').forEach(el=>el.onclick=()=>{api.sfx('tap');if(el.dataset.t==='neon'){neonApp('mo');return}moTab=el.dataset.t;morube()});
 const vl=V.mo.querySelector('.vl');
 const addG=(v,hot)=>{if(v.k){const D=uDef(v),d=document.createElement('div');d.className='vid';d.innerHTML=`<div class="vt"><img class="av" src="${avatar('você')}" alt=""><div><b>${hot?'<i class="hot">🔥 '+T('EM ALTA','TRENDING')+' #1</i> ':''}${esc(D[2])}</b><small>${MOC} · ${fmtN(moViews(v))} ${T('visualizações','views')}</small></div></div>`;const tc=vThumb(D,v.img);if(v.img){const im=new Image();im.onload=()=>{const g=tc.getContext('2d');vFrame(g,D,0,v.img,im)};im.src=v.img}d.prepend(tc);d.onclick=()=>{api.sfx('tap');userVideo(v)};vl.appendChild(d);return}const d=document.createElement('div');d.className='vid';d.innerHTML=`<div class="vt"><img class="av" src="${avatar('você')}" alt=""><div><b>${hot?'<i class="hot">🔥 '+T('EM ALTA','TRENDING')+' #1</i> ':''}GRA #${v.n} — ${v.title?esc(v.title):T('F1 vs POLÍCIA (atropelei geral kkkk)','F1 vs COPS (hit everyone lol)')}</b><small>${MOC} · ${fmtN(moViews(v))} ${T('visualizações','views')}</small></div></div>`;d.prepend(graThumb(v));d.onclick=()=>{api.sfx('tap');graVideo(v)};vl.appendChild(d)};
 const addR=(s,i)=>{const d=document.createElement('div');d.className='vid';const views=(i*37%90+4)+'k';
  d.innerHTML=`<div class="vt"><i class="av" style="background:${AVC[i%AVC.length]}"></i><div><b>${T('REVIEW','REVIEW')}: ${s.name} — ${T(['vale a pena?','o atendente não pisca','comi tudo','fui de madrugada'][i%4],['worth it?','the clerk never blinks','I ate everything','went at 3 AM'][i%4])}</b><small>${CH[i%CH.length]} · ${views} ${T('visualizações','views')}</small></div></div>`;
  d.prepend(thumb(s,i));d.onclick=()=>{api.sfx('tap');reviewVideo(s,i)};vl.appendChild(d)};
 const vids=m.vids.slice().reverse();
 if(moTab==='me'){const h=document.createElement('div');h.className='chan';h.innerHTML=`<img src="${avatar('você')}" alt=""><div><b>${MOC}</b><small>${fmtN(st.subs)} ${T('inscritos','subscribers')} · ${fmtN(st.tot)} views</small><small class="mon">${moOwn()>=5?T('💰 Monetizado: o Morube te paga R$ 1 a cada 5 mil views','💰 Monetized: $1 per 5K views'):T('💰 Monetização: poste 5 vídeos ('+moOwn()+'/5) pra começar a ganhar','💰 Post 5 videos ('+moOwn()+'/5) to get paid')}</small></div><div class="chb"><div class="pbtn rec">⏺ ${T('Gravar GRA','Record GRA')}</div><div class="pbtn up">⬆ ${T('Postar vídeo','Post video')}</div></div>`;vl.appendChild(h);h.querySelector('.up').onclick=()=>{api.sfx('tap');moCompose()};
  h.querySelector('.rec').onclick=()=>recGameplay(h.querySelector('.rec'));vids.forEach((v,k)=>addG(v,k===0&&moViews(v)>2e5))}
 else{loadScr(V.mo,30,700,null,`${ic.morube.replace('<svg','<svg style="width:90px;height:90px"')}`);const MV=MOV();const addV=(dv,j)=>{const d=document.createElement('div');d.className='vid';d.innerHTML=`<div class="vt"><i class="av" style="background:${dv[3]}"></i><div><b>${esc(dv[2])}</b><small>${dv[0]} · ${fmtN(5000+hsh(dv[2])%2000000)} ${T('visualizações','views')}</small></div></div>`;d.prepend(vThumb(dv));d.onclick=()=>{api.sfx('tap');genVideo(dv,'m'+j)};vl.appendChild(d)};
  const sh=MV.map((x,j)=>[x,j]).sort((a,b)=>hsh(a[0][2]+moSeed)-hsh(b[0][2]+moSeed));let k=0,j=0;S.forEach((s,i)=>{if(i%2===0&&k<vids.length){addG(vids[k],k===0);k++}addR(s,i);for(let r=0;r<2&&j<sh.length;r++,j++)addV(sh[j][0],sh[j][1])});while(j<sh.length){addV(sh[j][0],sh[j][1]);j++}while(k<vids.length)addG(vids[k++],0)}}
const moSeed=String(Date.now()/36e5|0);
function recGameplay(b){if(b._busy)return;b._busy=1;api.sfx('tap');let t=0;b.textContent=T('⏺ Gravando… ','⏺ Recording… ')+'0s';const iv=setInterval(()=>{t++;if(b.isConnected)b.textContent=T('⏺ Gravando… ','⏺ Recording… ')+t+'s';if(t>=3){clearInterval(iv);
  netOp(3000,4200,(p,s)=>{if(b.isConnected)b.textContent=s===0?'📵 '+whyOff():T('⬆ Enviando… ','⬆ Uploading… ')+Math.floor(p*100)+'%'},ok=>{b._busy=0;if(!ok){toastMsg('📵',T('Falha ao enviar o vídeo: ','Upload failed: ')+(whyOff()||T('sem internet','no internet')));if(b.isConnected)b.textContent='⏺ '+T('Gravar gameplay','Record gameplay');return}
   const m=moS();m.vids.push({n:m.vids.length+1,t0:Date.now(),s:Math.random()*999|0});saveP();api.sfx('coin');toastMsg('🎬',T('GRA #'+m.vids.length+' postado! Agora é esperar bombar 🚀','GRA #'+m.vids.length+' posted! Now watch it blow up 🚀'));if(cur==='mo'&&!inVideo)morube()})}},1000)}
function vidShell(title,chan,p){show('mo');inVideo=1;
 V.mo.innerHTML=`<div class="bar"><button class="bk">‹</button>Morube</div><div class="player"></div><div class="pbar"><i></i></div><div style="flex:none;padding:10px 12px;font:700 15px/1.35 system-ui"><div>${title}</div><small style="opacity:.6;font-weight:500">${chan}</small></div><div class="cmh">💬 ${T('Comentários','Comments')} <b>${(p.cm||[]).length}</b><small>${T('toque pra comentar','tap to comment')}</small></div><div class="scroll cms"></div>`;
 V.mo.querySelector('.bk').onclick=()=>{api.sfx('tap');clearT();morube()};
 const drawC=()=>{const c=V.mo.querySelector('.cms');if(!c)return;c.innerHTML=(p.cm||[]).slice(-4).map(c=>`<div class="cm">${avH(c.u,AVC[hsh(c.u)%AVC.length])}<div><b>@${c.u}</b><br>${c.t.replace(/</g,'&lt;')}</div></div>`).join('');const b=V.mo.querySelector('.cmh b');if(b)b.textContent=(p.cm||[]).length};
 p.cm=p.cm||(p.gen?p.gen():[]);drawC();p.onClose=drawC;V.mo.querySelector('.cmh').onclick=V.mo.querySelector('.cms').onclick=()=>{api.sfx('tap');openCm(p)};
 const pl=V.mo.querySelector('.player');fsBtn(pl,true);return pl}
function graVideo(v){const p=moPost('g'+v.n,'você',T('GRA #','GRA #')+v.n,()=>{const L=T(['primeiro!','KKKKK a polícia não larga','faz parte 2 🙏','o atropelo no 0:14 kkkkk','melhor canal do Morube','eu jogava isso no videogame do meu vô'],['first!','LOL the cops never quit','part 2 please 🙏','the hit at 0:14 lol','best channel on Morube','my grandpa had this game']);const o=[];for(let i=0;i<4;i++)o.push({u:others(),t:L[(i+v.n)%L.length]});return o});
 const pl=vidShell(`GRA #${v.n} — ${T('F1 vs POLÍCIA','F1 vs COPS')}`,`${MOC} · ${fmtN(moViews(v))} views`,p);if(!p._f){p._f=1;followUps(p,['game','game','none'])}
 const c=document.createElement('canvas');c.width=640;c.height=360;pl.appendChild(c);const sub=document.createElement('div');sub.className='sub';pl.appendChild(sub);const g=c.getContext('2d'),G=graSim(v.s||v.n);graDraw(g,G,true,640,360);
 const pb=document.createElement('div');pb.className='play';pb.textContent='▶';pl.appendChild(pb);
 const LINES=T(['bora de GRA, galera! hoje é F1 contra a polícia 🏎️','olha a viatura colando…','ATROPELEI KKKKKK','a física desse jogo é perfeita','se inscreve e ativa o sininho 🔔','fugi! fugi! … não fugi','esse joguinho é velho mas é o melhor'],['let\'s play GRA! F1 vs the cops today 🏎️','look, the cop is right behind…','HIT HIM LOL','the physics in this game are perfect','subscribe and hit the bell 🔔','escaped! escaped! … nope','this little game is old but the best']);
 pb.onclick=()=>{pb.remove();api.sfx('tap');if(FULLP)useMB(250);bgm('chip');const bar=V.mo.querySelector('.pbar i'),D=24000;let t0=performance.now(),last=t0,buf=0;
  const step=now=>{if(cur!=='mo'||!c.isConnected){bgm(null);return}const d0=now-last,dt=Math.min(.05,d0/1000);last=now;
   if(FULLP&&spd()<.04){buf=1;t0+=d0;sub.textContent='⏳ '+T('carregando…','buffering…');requestAnimationFrame(step);return}buf=0;
   const k=(now-t0)/D;graStep(G,dt);const li=Math.floor(k*LINES.length*1.4)%LINES.length,talk=(k*LINES.length*1.4%1)<.7;sub.textContent=k<1&&talk?(G.evT>0&&G.ev==='lol'?T('KKKKKKK','LOL'):LINES[li]):'';graDraw(g,G,true,640,360,talk);
   bar.style.width=Math.min(100,k*100)+'%';if(k<1)requestAnimationFrame(step);else{bgm(null);const r=document.createElement('div');r.className='play';r.textContent='↻';r.onclick=()=>graVideo(v);pl.appendChild(r)}};requestAnimationFrame(step)}}

// review com musiquinha calma de fundo e comentarios iguais aos outros apps
function reviewVideo(s,i){const lines=REV(PT())[i%4];const p=moPost('r'+i,CH[i%CH.length].toLowerCase().replace(/[^a-z]/g,'.'),T('REVIEW: ','REVIEW: ')+s.name,()=>[[T('kkkkk o atendente estático é real','lmao the frozen clerk is real')],[T('fui lá ontem, as luzes são isso mesmo','went there yesterday, the lights are exactly like that')],[T('alguém sabe se aceita pix?','do they take card?')],[T('o cara comendo é meu tio','the guy eating is my uncle')]].map((c,k)=>({u:USERS[(k*3+i)%USERS.length],t:c[0]})));p.bot=1;
 const pl=vidShell(`${T('REVIEW','REVIEW')}: ${s.name}`,CH[i%CH.length],p);pl.appendChild(thumb(s,i));const sub=document.createElement('div');sub.className='sub';pl.appendChild(sub);const pb=document.createElement('div');pb.className='play';pb.textContent='▶';pl.appendChild(pb);
 pb.onclick=()=>{pb.remove();api.sfx('tap');useMB(200);bgm('calm');const bar=V.mo.querySelector('.pbar i'),D=lines.length*3200;let t0=performance.now(),last=t0;
  const step=now=>{if(cur!=='mo'||!bar.isConnected){bgm(null);return}const d0=now-last;last=now;if(spd()<.04){t0+=d0;sub.textContent='⏳ '+T('carregando…','buffering…');requestAnimationFrame(step);return}
   const k=(now-t0)/D;bar.style.width=Math.min(100,k*100)+'%';sub.textContent=k<1?lines[Math.min(lines.length-1,Math.floor(k*lines.length))]:'';if(k<1)requestAnimationFrame(step);else{bgm(null);const r=document.createElement('div');r.className='play';r.textContent='↻';r.onclick=()=>reviewVideo(s,i);pl.appendChild(r)}};requestAnimationFrame(step)}}

// ================= Postar (UI nova, reaproveita a folha de comentarios do InstaCraude) =================
function shotURL(img){if(!img)return null;if(typeof img==='string')return img;if(img.toDataURL)return img.toDataURL('image/jpeg',.8);if(img.src)return img.src;return null}
function smallImg(url,w,h,cb){if(!url){cb(null);return}const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const k=Math.max(w/im.width,h/im.height);g.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k);cb(c.toDataURL('image/jpeg',.72))};im.onerror=()=>cb(null);im.src=url}
function composeSheet(o){if(sheet)sheet.remove();const host=V[cur];sheet=document.createElement('div');sheet.className='sheet cps';const ph=shotURL(lastShot);let useP=!!(o.photo&&ph&&o.photoOn),kind=o.kinds?o.kinds[0][0]:null;
 sheet.innerHTML=`<div class="sh">${o.title}<span class="x">✕</span></div><div class="cpb"><div class="cpu"><img class="av" src="${avatar('você')}" alt=""><b>${o.who||T('Você','You')}</b></div><textarea maxlength="${o.max||140}" placeholder="${o.ph||''}"></textarea><small class="cnt">0/${o.max||140}</small>
  ${o.kinds?`<div class="chips kd">${o.kinds.map(k=>`<span data-k="${k[0]}" class="${k[0]===kind?'on':''}">${k[1]}</span>`).join('')}</div>`:''}
  ${o.photo?(ph?`<label class="cpp"><input type="checkbox" ${useP?'checked':''}> 📷 ${T('Anexar a última foto da Câmera','Attach your last Camera photo')}<img src="${ph}" alt=""></label>`:`<small class="cph">📷 ${T('Tire uma foto no app Câmera pra anexar aqui.','Take a photo in the Camera app to attach it here.')}</small>`):''}
  <button class="pbtn cgo">${o.btn||T('Postar','Post')}</button></div>`;
 host.appendChild(sheet);const ta=sheet.querySelector('textarea'),cnt=sheet.querySelector('.cnt');
 ta.oninput=()=>{cnt.textContent=ta.value.length+'/'+(o.max||140)};ta.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();go()}if(e.key==='Escape')close()};ta.onkeyup=e=>e.stopPropagation();setTimeout(()=>ta.focus(),60);
 const cb=sheet.querySelector('.cpp input');if(cb)cb.onchange=()=>{useP=cb.checked};
 sheet.querySelectorAll('.kd span').forEach(el=>el.onclick=()=>{kind=el.dataset.k;api.sfx('tap');sheet.querySelectorAll('.kd span').forEach(x=>x.classList.toggle('on',x===el))});
 const close=()=>{if(sheet){sheet.remove();sheet=null}};sheet.querySelector('.x').onclick=()=>{api.sfx('tap');close()};
 const go=()=>{const t=ta.value.trim();if(!t&&!(useP&&ph)){toastMsg('✍️',T('Escreve alguma coisa primeiro.','Write something first.'));return}api.sfx('tap');close();o.onPost(t,useP?ph:null,kind)};sheet.querySelector('.cgo').onclick=go}
// ---------- Tlitter: postar (com ou sem foto) ----------
function postTl(t,img){netOp(img?40:1,img?900:350,null,ok=>{if(!ok){toastMsg('📵',T('Tleet não enviado: ','Tleet not sent: ')+(whyOff()||T('sem internet','no internet')));return}
 const fin=sm=>{const p=mkTl('você',t||'📷',0);p.img=sm;p.cm=[];p.lk=0;p.rt=0;tleets.unshift(p);if(cur==='tl'&&!sheet)renderTl();
  const R=t?brain(p,t):null;deliver(p,R&&R.length?R:[[pick(TLD),dumb(pick(img?T(['foto massa kkkk','isso é montagem','onde é isso??','zoom na placa'],['nice pic lol','this is photoshopped','where is this??','zoom in on the plate']):T(['???','ratio','quem perguntou kkkk','não entendi nada mas concordo'],['???','ratio','who asked lol','didn\'t get it but agree'])))]],3000);setTimeout(()=>{p.lk+=3+(Math.random()*(img?90:40)|0);p.rt+=Math.random()*9|0;if(cur==='tl'&&!sheet)renderTl()},6000)};
 if(img)smallImg(img,480,270,fin);else fin(null)})}
// ---------- Morube: mais videos de outros canais ----------
const MOV=()=>T([
 ['MotoMaluco','🏍️','TOP 10 empinadas em Rota Neon (a 7 é insana)','#ff3ec8','#2a0a4a',['bem-vindos a mais um top 10!','número 10: empinada na ponte da ilha','número 7… olha isso 😱','número 1 durou 40 segundos','comenta a tua melhor empinada!']],
 ['Chef da Madrugada','🍕','Testei TODAS as pizzas da Pizzaria Neon','#ff8a3c','#3a0f0a',['hoje eu vou provar todas','calabresa: nota 8','a de chocolate… nota 10','o entregador chegou voando de moto','se inscreve que amanhã tem parte 2']],
 ['Fuga Total','🚓','Fugi da polícia por 10 minutos (GONE WRONG)','#3cf0ff','#0a1a3a',['começou com uma batidinha…','já tô com 3 estrelas','a viatura entrou na contramão','despistei na curva do Centro Velho!','…e aí me pegaram no bloqueio kkkk']],
 ['Prof. Lúcia','📚','Por que a ilha se chama ilha? (aula de 3 min)','#7dff9a','#0a2a1a',['vamos à geografia de Rota Neon','ilha: porção de terra cercada de água','a ponte não muda isso','tarefa: atravessar a ponte a 50 km/h','até a próxima aula 🎓']],
 ['Unbox Neon','📱','Unboxing: celular com Rota Neon OS 2.0','#b98cff','#1a0a3a',['chegou o celular novo!','a câmera tira foto em primeira pessoa','tem modo blend, liquid glass','165 Hz… será que é de verdade? 👀','link na descrição (não tem link)']],
 ['Synth FM','🎵','1 HORA de synthwave pra dirigir de noite','#ff3ec8','#120526',['🎶','🎶 sobe o volume','🎶 abre a janela','🎶 orla, 2 da manhã','🎶']],
 ['Speedrun BR','⏱️','GRA speedrun ANY% — recorde mundial?','#ffd23f','#2a1a05',['timer começou!','corta pela calçada','atropelo controlado kkkk','sem bater no bloqueio…','RECORDE! 4:12!']],
 ['DJ Maré','🎧','Vlog: festa na ilha até o sol nascer','#3cf0ff','#05121f',['atravessamos a ponte','o som tá muito alto','o salva-vidas mandou abaixar kkkk','olha esse pôr do sol neon','partiu casa']],
 ['Mecânico Zé','🔧','Como desamassar o carro depois de bater 30 vezes','#ff6a3c','#1f0a05',['primeiro: para de bater','segundo: traz aqui na oficina','martelinho de ouro, olha só','ficou novo!','agora não bate mais. bate?']],
 ['React Total','😱','REAGINDO ao canal Você Joga GRA','#ff3e6a','#20051a',['gente olha esse canal','ele atropela TODO mundo','a polícia nunca larga ele','como isso tem milhões de views??','vou me inscrever kkkk']],
 ['Bolt Gamer','🦊','Super Fighters: fase 10 sem tomar dano','#ff9a3c','#1a0a2a',['vamos pro sem dano!','pulo duplo, dash…','pisa na gosma, não no espinhudo!','a bandeira tá logo ali','ZERADO! 🦊']],
 ['Moru Fã Clube','🐰','Morube Dance: recorde de 10 mil pontos','#b98cff','#1a0530',['bora dançar!','pula a barreira, abaixa na placa','troca de faixa no bondinho','bola de discoteca = modo dança 🪩','10.000!!!']],
 ['ASMR Neon','🔦','ASMR: atendente da conveniência parado por 1 hora','#8ff9ff','#0a0a14',['…','…','(ele piscou?)','…','não, não piscou']],
 ['Clima Rota','⛈️','Temporal na orla: filmei os raios','#9ab0ff','#0a0f1f',['começou a ventar forte','olha a chuva de lado','RAIO! viu?','o sinal do celular sumiu','fiquem em casa, galera']]
],[
 ['WheelieMadness','🏍️','TOP 10 wheelies in Rota Neon (#7 is insane)','#ff3ec8','#2a0a4a',['welcome to another top 10!','number 10: wheelie on the island bridge','number 7… look at this 😱','number 1 lasted 40 seconds','comment your best wheelie!']],
 ['Night Chef','🍕','I tried EVERY pizza at Pizzaria Neon','#ff8a3c','#3a0f0a',['today I try them all','pepperoni: 8/10','the chocolate one… 10/10','the delivery guy flew in on a bike','subscribe for part 2']],
 ['Full Escape','🚓','Ran from the cops for 10 minutes (GONE WRONG)','#3cf0ff','#0a1a3a',['it started with a tiny crash…','3 stars already','the cop went the wrong way','lost them downtown!','…then the roadblock got me lol']],
 ['Prof. Lucia','📚','Why is the island an island? (3 min lesson)','#7dff9a','#0a2a1a',['Rota Neon geography time','island: land surrounded by water','the bridge does not change that','homework: cross the bridge at 50 km/h','see you next class 🎓']],
 ['Unbox Neon','📱','Unboxing: phone with Rota Neon OS 2.0','#b98cff','#1a0a3a',['the new phone is here!','the camera shoots first person','blend mode, liquid glass','165 Hz… is it real? 👀','link in the description (no link)']],
 ['Synth FM','🎵','1 HOUR of synthwave for night drives','#ff3ec8','#120526',['🎶','🎶 turn it up','🎶 roll the window down','🎶 beach road, 2 AM','🎶']],
 ['Speedrun BR','⏱️','GRA speedrun ANY% — world record?','#ffd23f','#2a1a05',['timer started!','cut through the sidewalk','controlled hit lol','no roadblock please…','RECORD! 4:12!']],
 ['DJ Tide','🎧','Vlog: island party until sunrise','#3cf0ff','#05121f',['we crossed the bridge','the music is so loud','the lifeguard told us to turn it down lol','look at this neon sunset','heading home']],
 ['Zé the Mechanic','🔧','How to fix your car after 30 crashes','#ff6a3c','#1f0a05',['first: stop crashing','second: bring it to the shop','look at this dent repair','good as new!','now don\'t crash. ok?']],
 ['React Total','😱','REACTING to the You Play GRA channel','#ff3e6a','#20051a',['look at this channel','he runs EVERYONE over','the cops never quit','how does this have millions of views??','subscribing lol']],
 ['Bolt Gamer','🦊','Super Fighters: level 10 no damage','#ff9a3c','#1a0a2a',['no-damage run!','double jump, dash…','stomp the slime, not the spiky one!','flag is right there','BEATEN! 🦊']],
 ['Moru Fan Club','🐰','Morube Dance: 10k points record','#b98cff','#1a0530',['let\'s dance!','jump the barrier, duck the sign','switch lanes at the tram','disco ball = dance mode 🪩','10,000!!!']],
 ['ASMR Neon','🔦','ASMR: store clerk standing still for 1 hour','#8ff9ff','#0a0a14',['…','…','(did he blink?)','…','no, he did not']],
 ['Rota Weather','⛈️','Storm on the beach road: I filmed the lightning','#9ab0ff','#0a0f1f',['the wind is picking up','look at the sideways rain','LIGHTNING! see it?','phone signal is gone','stay home, folks']]]);
function vThumb(d,img){const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');vFrame(g,d,0,img);g.fillStyle='rgba(0,0,0,.8)';g.fillRect(560,322,68,26);g.fillStyle='#fff';g.font='700 18px system-ui';g.textAlign='center';g.fillText(['8:14','12:03','3:47','21:30','1:00:00','5:12'][hsh(d[2])%6],594,341);return c}
function vFrame(g,d,t,img,imEl){const W=640,H=360;if(imEl&&imEl.complete&&imEl.naturalWidth){const k=1.08+.06*Math.sin(t*.4),iw=imEl.naturalWidth*Math.max(W/imEl.naturalWidth,H/imEl.naturalHeight)*k,ih=imEl.naturalHeight*Math.max(W/imEl.naturalWidth,H/imEl.naturalHeight)*k;g.drawImage(imEl,(W-iw)/2+Math.sin(t*.3)*12,(H-ih)/2,iw,ih);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,H)}
 else{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,d[4]);gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.save();g.globalAlpha=.25;g.strokeStyle=d[3];g.lineWidth=3;for(let i=0;i<12;i++){const y=((i*40+t*60)%440)-40;g.beginPath();g.moveTo(0,H*.6+y*.3);g.lineTo(W,H*.6+y*.3-40);g.stroke()}g.restore();
  const sg=g.createRadialGradient(W*.72,H*.4,10,W*.72,H*.4,200);sg.addColorStop(0,d[3]+'aa');sg.addColorStop(1,d[3]+'00');g.fillStyle=sg;g.fillRect(0,0,W,H);
  g.save();g.translate(W*.72,H*.46+Math.sin(t*3)*10);g.rotate(Math.sin(t*1.7)*.15);g.font='150px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(d[1],0,0);g.restore()}
 if(!t){g.save();g.font='900 34px system-ui';g.lineWidth=7;g.strokeStyle='#000';g.fillStyle='#fff';g.textAlign='left';const words=d[2].toUpperCase().split(' ');let line='',y=70;for(const w of words){const tt=line?line+' '+w:w;if(g.measureText(tt).width>360&&line){g.strokeText(line,26,y);g.fillText(line,26,y);line=w;y+=42}else line=tt}g.strokeText(line,26,y);g.fillStyle=d[3];g.fillText(line,26,y);g.restore()}}
function vidPost(key,d){return moPost(key,d[0].toLowerCase().replace(/[^a-z]/g,'.'),d[2],()=>{const p={style:'mo',u:'x'};const R=(brain(p,d[2])||[]).map(([u,t])=>({u,t}));const F=T(['primeiro! 🥇','melhor vídeo do Morube','faz parte 2','kkkkkkkk','alguém em '+new Date().getFullYear()+'?','quem veio pelo Tlitter?'],['first! 🥇','best video on Morube','part 2 please','lmaooo','anyone in '+new Date().getFullYear()+'?','who came from Tlitter?']);while(R.length<4)R.push({u:others(),t:F[(R.length+hsh(d[2]))%F.length]});return R.slice(0,5)})}
function genVideo(d,key,img,mine){const p=mine?mine:vidPost(key,d);if(!mine)p.bot=1;const pl=vidShell(d[2],d[0]+(mine?' · '+fmtN(moViews(mine.v))+' views':''),p);
 const c=document.createElement('canvas');c.width=640;c.height=360;pl.appendChild(c);const g=c.getContext('2d');let imEl=null;if(img){imEl=new Image();imEl.src=img}vFrame(g,d,0,img,imEl);const sub=document.createElement('div');sub.className='sub';pl.appendChild(sub);const pb=document.createElement('div');pb.className='play';pb.textContent='▶';pl.appendChild(pb);
 pb.onclick=()=>{pb.remove();api.sfx('tap');useMB(200);bgm(d[1]==='🎵'||d[1]==='🎧'?'dance':'calm');const bar=V.mo.querySelector('.pbar i'),L=d[5],D=L.length*3400;let t0=performance.now(),last=t0;
  const step=now=>{if(cur!=='mo'||!c.isConnected){bgm(null);return}const d0=now-last;last=now;if(spd()<.04){t0+=d0;sub.textContent='⏳ '+T('carregando…','buffering…');requestAnimationFrame(step);return}
   const k=(now-t0)/D;vFrame(g,d,(now-t0)/1000+.01,img,imEl);bar.style.width=Math.min(100,k*100)+'%';sub.textContent=k<1?L[Math.min(L.length-1,Math.floor(k*L.length))]:'';if(k<1)requestAnimationFrame(step);else{bgm(null);const r=document.createElement('div');r.className='play';r.textContent='↻';r.onclick=()=>genVideo(d,key,img,mine);pl.appendChild(r)}};requestAnimationFrame(step)}}
// videos do jogador que nao sao GRA (vlog/react/tutorial)
const UVK={dance:['🐰','#b56cff','#1a0630'],vlog:['🎥','#3cf0ff','#05121f'],react:['😱','#ff3e6a','#20051a'],tut:['📚','#7dff9a','#0a2a1a']};
function uDef(v){const k=UVK[v.k]||UVK.vlog;const ttl=v.title||'Vlog';const L=v.title?[ttl,...T(['salve galera!','olha isso aqui','deixa o like 👍','até o próximo vídeo!'],['hey everyone!','check this out','drop a like 👍','see you next video!'])]:['…'];return[MOC,k[0],ttl,k[1],k[2],L]}
function userVideo(v){const d=uDef(v);const p=moPost('u'+v.n,'você',d[2],()=>{const R=(brain({style:'mo',u:'você'},d[2])||[]).map(([u,t])=>({u,t}));while(R.length<3)R.push({u:others(),t:pick(T(['que vídeo bom','primeiro!','faz mais desse','kkkkkk'],['great video','first!','more of this','lol']))});return R});p.v=v;genVideo(d,'u'+v.n,v.img,p)}
function moCompose(){composeSheet({title:T('Novo vídeo','New video'),ph:T('Título do vídeo (ex: fugi da polícia na ilha)','Video title (e.g. ran from cops on the island)'),max:70,photo:true,photoOn:true,btn:T('⬆ Publicar','⬆ Publish'),kinds:[['vlog',T('🎥 Vlog','🎥 Vlog')],['gra',T('🏎️ Gameplay GRA','🏎️ GRA gameplay')],['react','😱 React'],['tut',T('📚 Tutorial','📚 Tutorial')],['dance',T('🐰 Morube Dance','🐰 Morube Dance')]],
 onPost:(t,img,k)=>{const m=moS();toastMsg('⬆',T('Enviando vídeo…','Uploading video…'));netOp(3000,4200,null,ok=>{if(!ok){toastMsg('📵',T('Falha ao enviar o vídeo: ','Upload failed: ')+(whyOff()||T('sem internet','no internet')));return}
  const fin=sm=>{const v={n:m.vids.length+1,t0:Date.now(),s:Math.random()*999|0};if(k!=='gra'){v.k=k;v.title=t||T('Vlog','Vlog');v.img=sm}else if(t)v.title=t;m.vids.push(v);saveP();api.sfx('coin');
   const p=moPost(k==='gra'?'g'+v.n:'u'+v.n,'você',v.title||('GRA #'+v.n),()=>[]);p.cm=[];const R=brain(p,v.title||'gameplay gra');deliver(p,R&&R.length?R:[[others(),T('primeiro!','first!')]],4000);
   toastMsg('🎬',T('Vídeo publicado! Agora é esperar bombar 🚀','Video published! Now watch it blow up 🚀'));if(cur==='mo'&&!inVideo)morube()};
  if(img&&k!=='gra')smallImg(img,320,180,fin);else fin(null)})}})}
// ================= Tlitter: muita gente burra, alguns genios escondidos =================
const TLX={d:T(['a terra é plana pq quando eu dirijo na orla ela é reta. simples','se a polícia tá atrás de vc é só fechar o olho q ela some','comprei nitro na farmácia, ainda não fez efeito','pq a ilha chama ilha se tem ponte??? ninguém explica','o atendente da conveniência é um robô do governo, ele NUNCA pisca','carro rosa corre mais pq rosa é cor quente','fui no posto e pedi gasolina sem açúcar, me olharam estranho','alguém sabe q horas é o pôr do sol de noite?','chuva molha a rua pq a rua tá com sede','meu primo jura q a lua é um poste mais alto','dirigir de ré gasta menos gasolina pq volta o que gastou','vi um cara de moto empinando pra sempre. imortal?','se eu buzinar 3 vezes o sinal abre, testei 1 vez','geladeira fica fria pq ela tem medo','PROCURA-SE: meu carro. cor: carro. placa: não sei'],['the earth is flat bc when i drive on the beach road its straight','if the cops chase u just close ur eyes and they vanish','bought nitro at the pharmacy, not working yet','why is the island called island if it has a bridge???','the store clerk is a government robot, he NEVER blinks','pink cars are faster bc pink is a warm color','asked for sugar-free gas at the station, they looked at me weird','anyone know what time the sunset is at night?','rain makes the street wet bc the street is thirsty','my cousin swears the moon is just a taller lamp post','driving in reverse saves gas bc it gives it back','saw a guy doing a wheelie forever. immortal?','honk 3 times and the light turns green, tested once','fridges are cold bc they are scared','LOST: my car. color: car. plate: dunno']),
 g:T(['Thread: por que os semáforos da avenida fazem "onda verde" a 50 km/h, e como isso reduz batidas em 30% (1/7)','Lembrete: viatura perde você mais fácil em rua com curva. Em reta ela te alcança. (Não fujam da polícia.)','Calculei: o atendente da conveniência fica parado 99,8% do tempo. Eficiência energética impecável.','A ilha se chama ilha porque é cercada de água. A ponte não muda isso. De nada.','Chuva deixa a pista lisa: reduzam a velocidade em 30%. Física, não opinião.'],['Thread: why the avenue lights make a "green wave" at 50 km/h and how it cuts crashes by 30% (1/7)','Reminder: cops lose you easier on curvy streets. On straights they catch you. (Don\'t run from the police.)','I calculated it: the store clerk stands still 99.8% of the time. Flawless energy efficiency.','The island is called an island because it is surrounded by water. The bridge does not change that. You\'re welcome.','Rain makes the road slippery: slow down 30%. Physics, not opinion.']),
 n:T(['URGENTE: carro rosa visto em alta velocidade na avenida 🚨','Trânsito: ponte da ilha com movimento intenso agora','Conveniências da cidade seguem abertas 24h. Atendentes "seguem imóveis".','Polícia reforça rondas no Centro Velho esta noite','Temporal previsto: sinal de celular pode oscilar'],['BREAKING: pink car seen speeding down the avenue 🚨','Traffic: heavy movement on the island bridge right now','City convenience stores remain open 24h. Clerks "remain motionless".','Police step up patrols downtown tonight','Storm expected: phone signal may drop'])};
const tleets=[];
function mkTl(u,t,ago){const p={u,t,ago,lk:2+(Math.random()*400|0),rt:Math.random()*60|0,style:'tl',kind:'tl',bot:TLN.includes(u)?1:0};p.gen=()=>{const n=1+(Math.random()*3|0),o=[];for(let i=0;i<n;i++){const g=Math.random()<.3;o.push({u:g?pick(TLG):pick(TLD),t:g?pick(T(['Isso não está correto. Mas entendo a confusão.','Fonte?','Respeitosamente: não.','Interessante. Alguém tem o vídeo completo?','Faz sentido, mas faltou contexto.'],['That is not correct. But I get the confusion.','Source?','Respectfully: no.','Interesting. Anyone have the full video?','Makes sense, but missing context.'])):(Math.random()<.6?dumb:x=>x)(pick(T(['VDD','nunca pensei nisso 🤯','meu tio falou a mesma coisa','ratio','quem perguntou kkkk','isso aí é fake news da globo','concordo 100%','????'],['TRUE','never thought of that 🤯','my uncle said the same','ratio','who asked lol','fake news','100% agree','????'])))})}return o};return p}
function seedTl(){if(tleets.length)return;for(let i=0;i<14;i++){const r=Math.random(),k=i%7===3?'g':i%5===0?'n':'d';tleets.push(mkTl(k==='g'?pick(TLG):k==='n'?TLN[0]:pick(TLD),pick(TLX[k]),i*9+2))}}
if(FULLP)setInterval(()=>{if(document.hidden||!api.active||!api.active())return;const r=Math.random(),k=r<.12?'g':r<.3?'n':'d';tleets.unshift(mkTl(k==='g'?pick(TLG):k==='n'?TLN[0]:pick(TLD),pick(TLX[k]),0));if(tleets.length>40)tleets.pop();if(open&&cur==='tl'&&!sheet)renderTl()},30000);
function titter(){seedTl();show('tl');V.tl.innerHTML=`<div class="bar"><b class="tlogo">t</b>Tlitter</div><div class="tcmp"><img class="av" src="${avatar('você')}" alt=""><input maxlength="140" placeholder="${T('O que tá rolando?','What\'s happening?')}"><button>${T('Tleetar','Tleet')}</button></div><div class="scroll tfeed"></div><button class="tfab">✎</button>`;V.tl.querySelector('.tfab').onclick=()=>{api.sfx('tap');composeSheet({title:T('Novo tleet','New tleet'),ph:T('O que tá rolando?','What\'s happening?'),max:140,photo:true,btn:T('Tleetar','Tleet'),onPost:(t,img)=>postTl(t,img)})};
 const inp=V.tl.querySelector('.tcmp input'),go=()=>{const t=inp.value.trim();if(!t)return;inp.value='';inp.blur();api.sfx('tap');
  netOp(1,350,null,ok=>{if(!ok){toastMsg('📵',T('Tleet não enviado: ','Tleet not sent: ')+(whyOff()||T('sem internet','no internet')));return}const p=mkTl('você',t,0);p.cm=[];p.lk=0;p.rt=0;tleets.unshift(p);if(cur==='tl'&&!sheet)renderTl();
   const R=brain(p,t);deliver(p,R&&R.length?R:[[pick(TLD),dumb(pick(T(['???','ratio','quem perguntou kkkk','não entendi nada mas concordo'],['???','ratio','who asked lol','didn\'t get it but agree'])))]],3000);setTimeout(()=>{p.lk+=3+(Math.random()*40|0);p.rt+=Math.random()*9|0;if(cur==='tl'&&!sheet)renderTl()},6000)})};
 V.tl.querySelector('.tcmp button').onclick=go;inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go();if(e.key==='Escape')inp.blur()};inp.onkeyup=e=>e.stopPropagation();
 renderTl();loadScr(V.tl,8,600,null,'<b class="tlogo" style="width:80px;height:80px;font-size:60px">t</b>')}
function renderTl(){const f=V.tl.querySelector('.tfeed');if(!f)return;const st=f.scrollTop;
 f.innerHTML=tleets.map((p,i)=>`<div class="tw"><img class="av un" data-u="${p.u}" src="${avatar(p.u)}" alt=""><div class="twb"><div><b>${p.u==='você'?T('Você','You'):p.u}</b> <small>@${p.u} · ${ago(p.ago)}${TLG.includes(p.u)?' · 🎓':''}${TLN.includes(p.u)?' · 📰':''}</small></div><div class="twt">${p.t.replace(/</g,'&lt;')}</div>${p.img?`<img class="twimg" src="${p.img}" alt="">`:''}<div class="twa"><span data-c="${i}">💬 ${(p.cm||(p.cm=p.gen())).length}</span><span data-r="${i}">🔁 ${p.rt}</span><span data-l="${i}" class="${likeSet.has(p)?'liked':''}">${likeSet.has(p)?'♥':'♡'} ${p.lk+(likeSet.has(p)?1:0)}</span></div></div></div>`).join('');
 f.scrollTop=st;f.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const p=tleets[+b.dataset.l];if(likeSet.has(p))likeSet.delete(p);else likeSet.add(p);api.sfx('tap');renderTl()});
 f.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{tleets[+b.dataset.r].rt++;api.sfx('tap');renderTl()});
 f.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{api.sfx('tap');openCm(tleets[+b.dataset.c])})}
if(FULLP)seedTl();
function tlNews(t){if(!FULLP)return;tleets.unshift(mkTl(TLN[0],t,0));if(tleets.length>40)tleets.pop()}

// ================= Musica: player com as faixas livres do jogo =================
function musicApp(){show('mu');const M=api.music;if(!M){V.mu.innerHTML='';return}
 const draw=()=>{const L=M.list(),c=M.cur(),on=M.on();
  V.mu.innerHTML=`<div class="bar">${ic.music.replace('<svg','<svg style="width:30px;height:30px"')}${T('Música','Music')}</div><div class="mnow"><div class="mart">${['🌴','🔥','🌆','📁','🚗','🛸','🌊'][c]||'🎵'}</div><b>${L[c].split(/,| by | por /)[0]}</b><small>${L[c]}</small><div class="mpb"><i></i></div><div class="mtm"><span class="a">0:00</span><span class="b"></span></div><div class="mctl"><span data-m="-1">⏮</span><span data-m="0" class="pp">${on?'⏸':'▶'}</span><span data-m="1">⏭</span></div></div><div class="scroll mlist">${L.map((n,i)=>`<div class="mrow ${i===c?'on':''}" data-i="${i}"><span>${i===c&&on?'🔊':'♪'}</span><div>${n}</div></div>`).join('')}${M.mine?`<div class="mmy"><b>📁 ${T('Minhas músicas (do PC)','My music (from PC)')}</b><button class="madd">＋ mp3</button></div>${M.mine().map((n,i)=>`<div class="mrow ${M.myCur()===i?'on':''}" data-my="${i}"><span>${M.myCur()===i?'🔊':'🎧'}</span><div>${esc(n)}</div><button class="mdel" data-d="${i}">🗑</button></div>`).join('')||`<p class="bnone">${T('Toque em ＋ mp3 pra escolher músicas do teu PC ou celular. Elas ficam salvas só neste aparelho.','Tap ＋ mp3 to pick songs from your device. They stay only on this device.')}</p>`}`:''}<div class="mcred">${T('Faixas livres (CC0) do OpenGameArt: Synthwave Type (G_P), Midnight Drive (congusbongus), Space City (mintodog), Synth Wave (pro-sensory), Slampe (Fupi). "Rota Neon" e "Maré de Nitro" são do próprio jogo. Tocar música não gasta dados.','Free tracks (CC0) from OpenGameArt: Synthwave Type (G_P), Midnight Drive (congusbongus), Space City (mintodog), Synth Wave (pro-sensory), Slampe (Fupi). "Rota Neon" and "Nitro Tide" are made for the game. Music uses no data.')}</div></div>`;
  V.mu.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{api.sfx('tap');const d=+b.dataset.m;if(!d)M.toggle();else{const n=M.list().length;let k=M.cur();do{k=(k+d+n)%n}while(k===3&&n>4);M.play(k)}setTimeout(draw,60)});
  V.mu.querySelectorAll('.mrow[data-i]').forEach(r=>r.onclick=()=>{api.sfx('tap');M.play(+r.dataset.i);setTimeout(draw,60)});
  V.mu.querySelectorAll('.mrow[data-my]').forEach(r=>r.onclick=e=>{if(e.target.closest('.mdel'))return;api.sfx('tap');M.playMine(+r.dataset.my);setTimeout(draw,80)});
  V.mu.querySelectorAll('.mdel').forEach(b=>b.onclick=e=>{e.stopPropagation();api.sfx('tap');M.delMine(+b.dataset.d);setTimeout(draw,60)});
  const ad=V.mu.querySelector('.madd');if(ad)ad.onclick=()=>{api.sfx('tap');M.add(()=>{if(cur==='mu')draw()})}};
 if(M.onMine)M.onMine(()=>{if(cur==='mu')draw()});
 draw();const tick=()=>{if(cur!=='mu')return;const ps=M.pos(),bar=V.mu.querySelector('.mpb i');if(bar){const f=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');if(ps&&ps[1]){bar.style.width=(ps[0]/ps[1]*100)+'%';V.mu.querySelector('.a').textContent=f(ps[0]);V.mu.querySelector('.b').textContent=f(ps[1])}else{bar.style.width='100%';V.mu.querySelector('.a').textContent=M.on()?T('ao vivo ∞','live ∞'):'—';V.mu.querySelector('.b').textContent=''}}later(tick,400)};tick()}

// ================= Clima (Full): mostra o tempo de agora =================
const WXI={sol:['☀️',T('Tempo bom','Clear'),T('Sol entre as nuvens, sinal estável','Sun between clouds, stable signal')],chuva:['🌧️',T('Chuva','Rain'),T('Sinal da operadora oscilando','Carrier signal unstable')],forte:['⛈️',T('Chuva forte','Heavy rain'),T('Sinal caindo bastante','Signal dropping a lot')],temporal:['🌪️',T('TEMPORAL','STORM'),T('Vento forte e raios! Sinal quase sumindo','Strong wind and lightning! Signal almost gone')]};
// ---------- Notas (Full) ----------
let noteCur=null;
// ================= WhatCraude (Full): mensagens com os contatos, que respondem com a IA dos comentarios =================
const wcHM=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
// fotos de perfil trocadas por mod (só enquanto o mod tá ligado, não salva)
const FOTO={};function fotoDe(n){n=String(n||'').toLowerCase();for(const k in FOTO)if(n.includes(k))return FOTO[k];return null}
function wcIco(n,c){return fotoDe(n)||c.ic}
function wcC(name,ic){PS.wc=PS.wc||{};return PS.wc[name]||(PS.wc[name]={ic:ic||'🙂',m:[],un:0})}
function wcPush(name,ic,t,me){try{window.__rnLearn&&window.__rnLearn(name,'contact',me?'gets your WhatCraude messages':'replies on WhatCraude')}catch(e){}const c=wcC(name,ic);c.m.push({me:me?1:0,t,h:wcHM()});if(c.m.length>80)c.m.splice(0,c.m.length-80);c.d=Date.now();const here=open&&cur==='sett'&&wcOpen===name;if(!me&&!here){c.un=(c.un||0)+1;toastMsg('💬','<b>'+esc(name)+'</b>: '+esc(t))}saveP();if(here&&wcPaint)wcPaint()}
let wcOpen=null,wcPaint=null;
function wcPer(name){const n=nrm(name);return /\bmae\b|mom/.test(n)?'mae':/kaique/.test(n)?'kq':/pizzaria/.test(n)?'piz':/sorriso|dentist/.test(n)?'dent':/cida/.test(n)?'cida':/jorge/.test(n)?'jorge':/oficina|mecan/.test(n)?'mec':/atendente|clerk/.test(n)?'loja':/taxi/.test(n)?'taxi':/dj /.test(n)?'dj':'gen'}
const WCP={mae:{hi:['Oi meu filho ❤️ tudo bem?','Oi amor! Já comeu?'],how:['Tô bem, graças a Deus. E tu, tá se cuidando?','Tudo certo! Só com saudade de ti ❤️'],money:['Dinheiro? De novo? 😅 Tá bom, mas economiza, viu','Filho, aprende a guardar dinheiro! Mas se precisar, fala com a mãe ❤️'],thx:['De nada, meu amor ❤️','Mãe é pra isso ❤️'],bye:['Tchau, filho! Juízo, hein. Te amo ❤️','Vai com Deus! Manda mensagem quando chegar.'],doing:['Fazendo janta. Vem comer?','Vendo novela 📺'],gen:['Filho, tu tá dirigindo e mexendo no celular?? 😠','Que bom falar contigo ❤️','Hmm, entendi. Tá precisando de alguma coisa?','Volta cedo pra casa, tá?','A Dona Cida disse que te viu correndo de carro. É verdade?? 😳']},
 kq:{hi:['E aí parça 🏍️','Fala tu! 🔥'],how:['De boa, só empinando 😎','Tranquilão, e tu? Bora racha?'],money:['Pix? Manda que eu aceito kkkk 🤑','Grana? Ganha de mim no racha que tu leva 😏'],thx:['Tmj 🤝','Nada não, mano'],bye:['Falou! 🏁','Flw, se cuida na pista'],doing:['Lavando a moto 🏍️✨','Treinando wheelie na orla'],gen:['Kkkkk tu é doido','Mano, cê viu minha moto nova? 🔥','Hoje eu tô imbatível 😤','Tava lavando a moto agora 🧽','Tô de boa aqui, e tu?','Kkkk sério?','Entendi, mano 👍','Pode crer 🤙'],ad:['Se quiser racha, é só falar "racha" aqui 🏁','Bora um racha qualquer hora? Fala "racha" 😏']},
 piz:{hi:['Pizzaria Neon, boa noite! 🍕','Oi! Pizzaria Neon, qual vai ser hoje?'],how:['Aqui tá corrido, forno a mil 🔥','Tudo ótimo, cheirinho de pizza no ar 🍕'],money:['Pagamento só por Pix ou na entrega 😉','Pix recebido aqui não, viu? Kkkk'],thx:['Nós que agradecemos! 🍕','Volte sempre!'],bye:['Boa noite e bom apetite! 🍕'],doing:['Assando calabresa agora mesmo','Montando os pedidos da noite'],gen:['Pra pedir é só ligar 200 (R$ 100) 📞','Quer trabalhar de entregador? Liga 195 🛵','Sai em 30 minutos, prometo 😅','Hoje tem promoção de borda recheada 🧀']},
 dent:{hi:['Consultório do Dr. Sorriso, olá! 🦷','Oi! Aqui é o Dr. Sorriso 😁'],how:['Tudo ótimo! Escovou os dentes hoje? 🪥','Bem! Agenda cheia de cárie kkkk'],money:['Recebi o pagamento, obrigado! 🦷','Pagamento certinho por aqui ✔️'],thx:['Imagina! Lembra do fio dental 🦷','Disponha! Sorria sempre 😁'],bye:['Até a próxima consulta! 🦷','Tchau! E nada de doce antes de dormir 🍬❌'],doing:['Atendendo um paciente que comeu muito doce','Esterilizando os instrumentos'],gen:['Tem horário quinta, pode vir 🗓️','Escova 3 vezes por dia, viu? 🪥','Não empina a moto na porta do consultório, por favor 😅','Se doer, vem na hora. Combinado?']},
 cida:{hi:['Oi meu bem! 👵','Olá querido! Tudo bem com você?'],how:['Tô ótima! Fiz bolo hoje 🍰','Com dor nas costas mas feliz 😄'],money:['Dinheiro pra mim? Que isso, menino! Mas obrigada ❤️','Vou comprar farinha pro bolo com isso 😄'],thx:['Imagina, querido ❤️'],bye:['Tchau, meu bem! Passa aqui pra pegar bolo 🍰'],doing:['Fazendo bolo de fubá 🍰','Regando as plantas 🌱'],gen:['Abaixa o som do carro, viu? 😅','Passa aqui depois que tem bolo 🍰','Ontem vi um gato lindo no muro, cinza e branco 🐱','Cuidado na rua, tá cheio de doido dirigindo!']},
 jorge:{hi:['Hm. Oi.','Fala, vizinho.'],how:['Tava bem até tu buzinar ontem 😒','Indo… o barulho da rua não deixa dormir'],money:['Dinheiro? Paga minha noite de sono kkkk','Hm. Recebi. Valeu.'],thx:['Hm, de nada.'],bye:['Tchau. E sem buzina de madrugada.'],doing:['Tentando dormir.','Vendo jornal.'],gen:['Foi tu que buzinou às 3 da manhã?','Da próxima eu chamo a polícia, hein','Tá bom, tá bom.','Esses jovens de hoje…']},
 mec:{hi:['Oficina do Zé! 🔧'],how:['Cheio de carro batido aqui kkkk'],money:['Pix recebido, chefe 🔧'],thx:['Tamo aí 🔧'],bye:['Falou! Dirige direito 😅'],doing:['Desamassando um para-choque'],gen:['Bateu de novo? Traz aqui','Troca de óleo tá em dia?','Esse barulho aí é a suspensão, certeza']},
 loja:{hi:['Boa noite.','…oi.'],how:['…'],money:['Recebido.'],thx:['Disponha.'],bye:['Boa noite.'],doing:['Atendendo.'],gen:['…','A gente fecha tarde hoje.','(o atendente visualizou e não respondeu)','Sim, tem café.']},
 taxi:{hi:['Táxi Neon! 🚕'],how:['Rodando a cidade toda'],money:['Corrida paga, valeu!'],thx:['Por nada!'],bye:['Boa viagem! 🚕'],doing:['Levando um passageiro pra ilha'],gen:['Todos os carros tão ocupados, desculpa 😅','Pra onde vai?']},
 dj:{hi:['Fala! 🎧'],how:['Na vibe 🎶'],money:['Ingresso pago! Te vejo na festa 🎉'],thx:['Tmj! 🎧'],bye:['Até a festa! 🎉'],doing:['Montando o set de hoje'],gen:['Festa na ilha hoje, atravessa a ponte e segue o som 🎶','Synthwave a noite toda 🌴']},
 gen:{hi:['Oi! 😄','Opa, tudo bem?'],how:['Tudo certo! E tu?','De boa 🤙'],money:['Dinheiro? Kkkk manda que eu aceito 👀','Recebi, valeu!'],thx:['De nada!','Tmj 🤝'],bye:['Tchau! 👋','Falou!'],doing:['Nada demais, e tu?'],gen:['Kkkkk','Sério? 😳','Entendi 👍','Massa!','Hmm, conta mais']}};
function wcAns(name,raw){if(isGau(nrm(raw)))PS.gau=6;else if(PS.gau)PS.gau--;let r=wcAns0(name,raw);if(FULLP&&PS.gau>0&&Math.random()<.6&&!/^(mae|loja|dent)$/.test(wcPer(name)))r=gauchify(r);return r}
function wcAns0(name,raw){const P=WCP[wcPer(name)]||WCP.gen,n=fixPT(nrm(raw)),nr=nrm(raw),has=re=>re.test(n)||re.test(nr);
 {const c=PS.wc&&PS.wc[name],last=c&&[...c.m].reverse().find(x=>!x.me);if(last&&isWhat(raw))return wcPer(name)==='mae'?'Filho, '+sayAgain(last.t,'crude'):sayAgain(last.t,'crude')}
 if(has(/(eu )?(nao|n) (disse|falei|pedi|aceitei|quis dizer)( isso| nada disso)?|nao foi isso|entendeu errado|cancela( o racha| a corrida)?$|desisto|nao quero (mais )?(racha|correr)/)){WCK.ask=0;const c=api.raceCancel&&api.raceCancel();return wcPer(name)==='kq'?(c?pk(['ah, foi mal, entendi errado 😅 cancelei o racha','opa, viajei kkkk racha cancelado 🤙']):pk(['ah, foi mal, entendi errado 😅','kkkk viajei aqui, foi mal 🤙'])):pk(['Ah, desculpa, entendi errado 😅','Opa, foi mal! Entendi errado.'])}
 if(has(/pra quem (eu )?(mando|mandar|dou|faco|envio|passo)|quem (quer|ganha) (um )?pix|pra quem (eu )?(dou|mando) (o )?(pix|dinheiro|grana)/)){const kq=wcPer(name)==='kq',vid=has(/morube|video|vdo|aleatori/);return kq?pk([vid?'manda pra mim que eu apareço no vídeo kkkk 🤑 chave: kaique_motos':'pra mim, óbvio 😂 chave: kaique_motos','EU! 🙋‍♂️ chave kaique_motos, pode mandar']):wcPer(name)==='mae'?'Pra mãe não precisa, filho ❤️ Manda pra quem precisa mais, tipo a dona Cida 😊':pk(['Se quiser mandar pra mim, eu aceito 😄','Manda pra quem tu quiser, é só abrir o Banco 👍'])}
 if(has(/pix|dinheiro|grana|mandar|mando|dar|dou/)&&/\?|devo|sera|acha/.test(nr+raw)){const me=nrm(name),who=[...pixKeys(),['👵','Dona Cida'],['🏠','Seu Jorge']].find(c=>{const cn=nrm(c[1]).replace(/^dona |^seu /,'');return cn!==me&&cn.length>=3&&new RegExp('\\b'+cn.split(' ')[0]+'\\b').test(nr)});
  if(who){const wn=who[1].replace(/\s*\(.*\)/,''),per=wcPer(name),wp=wcPer(wn);
   if(per==='kq')return wp==='mae'?pk([`pra tua mãe? aí sim, mãe merece tudo ❤️ (mas sobra um pra mim né kkkk)`,'manda pra tua mãe, ela vai amar 🥹']):wp==='cida'?pk([`a dona Cida? ela merece, o bolo dela é brabo 🍰 manda sim! (e um pra mim depois kkkk)`,'dona Cida é gente boa demais, manda pra ela 👍']):wp==='piz'?'pra pizzaria? kkkk paga uma pizza adiantada então 🍕':pk([`${wn}? pode ser, gente boa 👍 mas eu tô aqui também hein kkkk`,`manda pro ${wn} sim, depois me conta se ele agradeceu 😂`]);
   if(per==='mae')return wp==='cida'?'A dona Cida? Que lindo, filho, ela vai ficar feliz ❤️':`Pro ${wn}? Se tu acha que precisa, manda sim, filho ❤️`;
   return pk([`${wn}? Acho uma boa! 👍`,`Manda pro ${wn} sim 😄`])}}
 {const C=PS.wcx||(PS.wcx={}),kq=wcPer(name)==='kq';
  if(has(/morube|video|vdo|gravando|canal/)&&has(/pix|dinheiro|grana|reais|pila|mandando|dando/)){C[name]='mpix';saveP();return kq?pk(['ahh, teu vídeo dando Pix pra galera no Morube! 🎥 manda um pra mim que eu apareço kkkk 🤑 chave kaique_motos','boa ideia de vídeo! 🔥 me coloca nele: manda o Pix pra kaique_motos 😂']):pk(['Que vídeo legal! 🎥 Se quiser, me manda um que eu agradeço no comentário 😄','Adorei a ideia do vídeo! 💸'])}
  if(has(/\blembra\b|eu te falei|eu falei|eu disse/)&&C[name]==='mpix')return kq?'lembro sim, o vídeo do Morube dando Pix 🎥 tô esperando o meu kkkk 🤑':'Lembro sim, do teu vídeo dando Pix no Morube 🎥'}
 if(FULLP&&wcPer(name)==='kq'){const st=parseStake(nr);
  if(has(/nao perguntei|ta nada|nada a ver|\bchato\b|para de/)){WCK.ask=0;WCK.mute=Date.now();return pk(['kkkk tá bom, tá bom, parei 😅','foi mal mano 🤐','eita, acordou bravo hoje 😂 parei','tá, tá… não tá mais aqui quem falou 🙊'])}
  if(has(/agora nao|hoje nao|nao agora|\bamanha\b|\bdepois\b|nao da|nao posso|ocupado|outro dia|deixa/)){WCK.ask=0;const am=has(/amanha/);if(api.kqLater)api.kqLater(am?600:300);return am?pk(['fechou, amanhã então 🤙 te chamo','tá marcado: amanhã tem racha 🏁']):pk(['suave, quando der tu me chama 🤙','de boa, depois eu te chamo 🏁','beleza, sem pressa 😎'])}
  if(api.kqInv&&api.kqInv()&&has(/^(bora|sim|vou|ja vou|to indo|indo|partiu|fechou|demorou|ok|blz|beleza)\b/))return pk(['vem logo! tô na largada na frente de casa, tá no teu mapa 🏁','tô te esperando 😏 é só chegar no 🏁 do mapa']);
  if(WCK.ask&&st&&((nr.match(/[a-z0-9]+/g)||[]).length<=6||has(/valendo|vale|aposta/))&&!/\?/.test(raw)){WCK.ask=st.t==='ask'?1:0;return st.t==='ask'?'quanto? fala o valor, de 1 a 5000 pila 💸':kqGo(st,nr)}
  if(has(/racha|corrida|correr|revanche|valendo|^bora\b|bora (um|outro|mais)/)){if(st&&st.t!=='ask'&&has(/valendo|vale|aposta|racha|corrida/)){WCK.ask=0;return kqGo(st,nr)}WCK.ask=1;return st&&st.t==='ask'?'fechou, valendo grana! quanto? de 1 a 5000 pila 💸':pk(['bora! '+KQASK,'demorou 😏 '+KQASK])}
  WCK.ask=0}
 if(isMath(raw))return calcFmt(calcExpr(raw))+(wcPer(name)==='mae'?' — tá estudando, filho? ❤️':' 🧮');
 if(has(/^(oi+|ola|eai|e ai|opa|salve|bom dia|boa tarde|boa noite|fala)\b( \w+)?\W*$/))return pk(P.hi);
 if(has(/tudo (bem|bom|certo)|td bem|como (vc|voce|tu) (esta|ta|vai)|como vai/))return pk(P.how);
 if(has(/obrigad|valeu|vlw|brigad/))return pk(P.thx);
 if(has(/^(tchau|falou|flw|ate mais|fui|boa noite)\b/))return pk(P.bye);
 if(has(/(o que|oq|q) (vc|voce|tu) (ta|esta) fazendo|fazendo o que/))return pk(P.doing);
 // banco ligado na IA: sabem o que tu mandou de Pix pra eles (valor e quando)
 {const per=wcPer(name),px=wcPix(name),ago=px.last?wcAgo(px.last.d):'',BR=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
  const MW='(pix|dinheiro|grana|reais|real|r\\$|pila|conto|contos|mango|mangos|din|dindin|bufunfa|\\d)';
  // quem devolve pra quem: oferta ("quer de volta?"), jogador devolvendo ("eu te devolvo"), recusa ("nao quero de volta")
  {const neg=/\b(nao|n|nem)\b[^.!?]{0,14}\b(quero|queria|precisa|precisava|pedi|preciso)\b|\bnao (me )?devolv/.test(nr),kq=per==='kq',am=(raw.match(/(\d[\d.]*)/)||[])[1];
   if(has(/de volta|devolv|reembols|estorn/)){
    if(has(/quanto[^?]*(volta|devolv)|(volta|devolv)[^?]*quanto/))return px.tot?`Tu me mandou ${BR(px.tot)} no total`+(px.back?` e eu te devolvi ${BR(px.back)}.`:' e eu não te devolvi nada ainda.'):'Tu nunca me mandou nada 😅';
    if(neg)return kq?pk(['ah, beleza, não devolvo nada então 👍'+(px.back?` (os ${BR(px.back)} que já mandei, se quiser me manda de novo kkkk)`:''),'tá bom, fica assim então 🤙']):pk(['Tá bom, fica assim então 👍','Ok, sem devolver 😊']);
    if(has(/(eu )?(te )?devolvo|(eu )?(te )?devolvi|vou te devolver|vou devolver|te devolvendo|toma de volta|te dou de volta|eu te pago|ja te devolvi/))return /devolvi|ja te/.test(nr)?(px.last?`Vi aqui, caiu ${BR(px.last.v)} ${wcAgo(px.last.d)} 👍`:'Não caiu nada aqui ainda 🤔 confere no Banco'):kq?(am?`fechou, manda os R$ ${am} que eu confiro 👀`:'fechou, manda o Pix que eu confiro 👀'):'Pode mandar, eu confiro 👍';
    if(has(/^(e )?(vc |voce |tu |ce )?(quer|queres|aceita)\b|quer (pegar|ter|receber|de volta)/)){if(has(/moto|carro|veiculo|eletric/))return kq?pk(['a moto? fica com ela, tu ganhou justo 😤 mas quero revanche!','nah, ganhou é teu. mas bora outro racha pra eu pegar de volta 😏']):'Não precisa, fica contigo 😊';return kq?pk(['quero sim 🤑 manda o Pix','se tu quer devolver, eu aceito kkkk 🤑']):'Se quiser mandar, eu aceito 😄'}}}
  if(has(/(devolve|devolva|devolver pra mim|quero (o |a )?(meu|minha|\d[\d.]*)[^?]*de volta|me (da|de|dar|manda|passa|paga|devolve)[^?]*de volta|reembols|estorn|meu dinheiro|minha grana|meu pix)/)&&!/\b(nao|n)\b[^.!?]{0,14}\b(quero|queria|precisa|pedi)\b/.test(nr)){const m=(raw.match(/(\d[\d.]*)(\s*(mil|k))?/i)||[]);let v=m[1]?Math.round(parseFloat(m[1].replace(/\./g,''))*(m[3]?1000:1)):0;
   if(!px.tot)return pk(per==='mae'?['Devolver o quê, filho? Tu nunca mandou nada pra mãe 😅']:per==='kq'?['Devolver o quê? Tu nunca me mandou nada kkkk 😂','Kkkk de volta? Nem caiu nada aqui pra eu devolver']:['Devolver o quê? 🤔 Tu não me mandou nada','Não tenho nada teu aqui 😅']);
   if(!px.av)return per==='kq'?'Já te devolvi tudo, mano 😤 tá zerado':per==='mae'?'Já devolvi tudo, filho ❤️':'Já te devolvi tudo 👍';
   if(!v)v=Math.min(px.last.v,px.av);
   if(v>px.av)return per==='kq'?(px.back?`Calma kkkk do que tu me mandou só sobrou ${BR(px.av)}, o resto já devolvi 😂`:`Calma kkkk tu só me mandou ${BR(px.av)}, não dá pra devolver ${BR(v)} 😂`):`Mas tu só me mandou ${BR(px.av)}${px.back?' (fora o que já devolvi)':''} 🤔`;
   if(per==='kq'&&px.av>=1000&&v>px.av*.8&&Math.random()<.5)return pk(['Tudo?? Já gastei metade na moto nova 😅 pede um pouco menos aí','Kkkk tudo não, mano. Metade eu devolvo, beleza?']);
   wcRefund(name,v);
   return pk(per==='mae'?[`Pronto, filho, devolvi ${BR(v)} ❤️ Cuida bem do teu dinheiro`,`Mandei ${BR(v)} de volta pra ti ❤️`]:per==='kq'?[`Tá bom, chorão kkkk mandei ${BR(v)} de volta 🙄`,`Pronto, ${BR(v)} devolvido 🤝 mas tu é chato hein kkk`,`Devolvi ${BR(v)}. Agora me deve um racha 🏁`]:per==='loja'?[`Estorno feito: ${BR(v)}.`]:per==='jorge'?[`Hm. Devolvi ${BR(v)}. Agora silêncio.`]:per==='cida'?[`Devolvi ${BR(v)}, querido. Passa aqui pra comer bolo 🍰`]:[`Pronto, devolvi ${BR(v)} 👍`,`Mandei ${BR(v)} de volta, confere aí`])}
  const sent=has(new RegExp('(\\b(eu )?(ja )?(te )?(mandei|dei|enviei|passei|transferi|paguei|depositei|fiz)\\b.*'+MW+')|(eu (ja )?(te )?(mandei|dei|enviei|paguei)\\b)|(eu que (te )?(dei|mandei|paguei))|((ja )?(mandei|dei|enviei|paguei)( ja)?( ai)?\\W*$)|(^(mandei|enviei|paguei|transferi|pronto|feito|ta feito)\\b)'));
  if(sent&&!/\?/.test(raw)||sent&&has(/receb|caiu|chegou/)){const m=(raw.match(/(\d[\d.]*)(\s*(mil|k))?/i)||[]),cl=m[1]?Math.round(parseFloat(m[1].replace(/\./g,''))*(m[3]?1000:1)):0;
   if(!px.last)return pk(per==='mae'?['Filho, aqui não chegou nada 🤔 Olha no teu Banco se foi pra "Mãe" mesmo','Não caiu nada pra mãe não… confere no app do Banco ❤️']:per==='kq'?['Mandou nada mano kkkk aqui não caiu 🤔 confere no Banco, é pro @kaique_motos','Mandou pra onde? Pra mim não caiu nada 👀 abre o Banco e faz o Pix pra kaique_motos']:['Aqui não caiu nada ainda 🤔 Confere no teu app do Banco','Hmm, não chegou nada pra mim. Tem certeza que foi pra mim?']);
   if(cl&&Math.abs(cl-px.last.v)>1&&Math.abs(cl-px.tot)>1)return per==='kq'?`Caiu ${BR(px.last.v)} aqui, não ${BR(cl)} kkkk 👀 mas valeu mano 🤝`:per==='mae'?`Filho, caiu ${BR(px.last.v)}, não ${BR(cl)} 🤔 Mas obrigada ❤️`:`Aqui caiu ${BR(px.last.v)}, não ${BR(cl)} 🤔 Mas valeu!`;
   return pk(per==='mae'?[`Recebi sim, filho! ${BR(px.last.v)} ❤️ Obrigada`,`Caiu ${BR(px.last.v)} aqui ${ago}. Obrigada, meu amor ❤️`]:per==='kq'?[`É verdade, foi tu que me mandou ${BR(px.last.v)} 🤝 valeu parça`,`Caiu sim, ${BR(px.last.v)} ${ago} 🔥 tmj`,`Recebi os ${BR(px.last.v)}! Valeu mano 🤑`+(px.tot>px.last.v?` (já são ${BR(px.tot)} no total)`:'')]:per==='loja'?[`Recebido: ${BR(px.last.v)}.`]:[`Recebi sim, ${BR(px.last.v)} 👍 valeu!`,`Caiu aqui, ${BR(px.last.v)} ${ago}. Obrigado!`])}
  if(has(/(recebe(u|ste|u ai)|caiu( ai| o pix| ai o pix)?|chegou( ai)?( o)?( pix| dinheiro| grana)?|viu o pix|confere (o )?pix|ta ai\??$|pegou( ai)?\??$|pegou (o pix|a grana|o dinheiro))/)){
   if(!px.last)return pk(per==='mae'?['Não chegou nada aqui não, filho. Tem certeza que mandou pra mãe?','Hmm, aqui não caiu nada 🤔 Olha no teu Banco']:per==='kq'?['Caiu nada aqui não, mano 🤔 tu mandou pro @kaique_motos mesmo?','Nada ainda… confere no teu Banco aí']:['Ainda não caiu nada aqui 🤔','Não chegou nada, confere no teu app do Banco']);
   const tot=px.tot>px.last.v?' (já são '+BR(px.tot)+' no total)':'';
   return pk(per==='mae'?[`Recebi sim, filho! ${BR(px.last.v)} ${ago} ❤️ Obrigada${tot}`,`Caiu aqui, ${BR(px.last.v)}. Mas guarda dinheiro, viu? ❤️`]:per==='kq'?[`Caiu sim mano! ${BR(px.last.v)} ${ago} 🔥 tmj${tot}`,`Recebi os ${BR(px.last.v)}, valeu parça 🤝 bora racha?`]:per==='loja'?[`Recebido: ${BR(px.last.v)}.`]:[`Recebi sim! ${BR(px.last.v)} ${ago} 👍${tot}`,`Caiu aqui, ${BR(px.last.v)}. Valeu!`])}
  if(has(/quanto (eu )?(te )?(mandei|enviei|paguei|transferi)|quanto (tu|vc|voce) recebeu/))return px.tot?`Tu já me mandou ${BR(px.tot)} em ${px.n} Pix. O último foi ${BR(px.last.v)} ${ago}.`:'Tu nunca me mandou Pix 😅';
  if(has(/(quer|precisa de|aceita|posso te mandar|vou te mandar|te mando|mando um|vou mandar|quer que eu mande)\b.*(pix|dinheiro|grana|reais|r\$|\d)|^(quer|aceita) (um )?(pix|grana|dinheiro)/))
   return pk(per==='mae'?['Não precisa, filho! Guarda pra ti ❤️','Se sobrar, pode mandar… mas primeiro paga tuas contas, viu? 😅']:per==='kq'?['QUERO 🤑 manda no @kaique_motos','Manda aí que eu não recuso kkkk 🔥 chave @kaique_motos']:per==='cida'?['Que isso, menino! Mas se quiser, aceito pro bolo 🍰😄']:per==='jorge'?['Hm. Se for pelo barulho, aceito.']:['Quero sim! Manda aí 👀','Opa, aceito kkkk manda no Pix 🤑']);
  if(has(/(me (manda|empresta|da|passa|envia)|manda (pra mim|pra mi)|empresta)\b.*(pix|dinheiro|grana|reais|r\$|\d)|me (empresta|ajuda com) (uma )?grana|^(manda|passa|envia) (um |uma )?(pix|grana|dinheiro|reais)/))
   return pk(per==='mae'?['Filho, tu tem o Banco no celular, pega um empréstimo lá sem juros 😅 Mas tá tudo bem?','Mãe tá sem dinheiro agora, amor. Trabalha na pizzaria que paga bem! 🍕']:per==='kq'?['Kkkk grana? Ganha de mim no racha que tu leva 😏','Tô liso mano, gastei tudo na moto 🏍️']:per==='piz'?['Quer grana? Vem trabalhar de entregador, liga 195 🛵']:['Kkkk tô sem grana também 😅','Ih, tô liso esse mês 😬']);
  if(has(/pix|dinheiro|grana|reais|r\$|paguei|pagamento|mandei/))return px.last&&Date.now()-px.last.d<36e5?pk([`Já recebi teus ${BR(px.last.v)} 👍`,'Tá tudo certo com o Pix, valeu!']):pk(P.money)}
 if(wcPer(name)==='kq'){const S=kqScore();
  if(has(/(ganhei|venci|humilhei|amassei|ganhei de (vc|voce|ti|tu))/))return S.w?pk([`Ganhou ${S.w}x, mas foi sorte 😤 revanche?`,`Tá ${S.w} a ${S.l}… aproveita enquanto dá kkkk`,S.ev?'Ganhou até meu elétrico ⚡ ainda tô bravo 😤':'Não acostuma não 😤 próxima é minha']):pk(['Ganhou de quem? 😂 Tu nunca correu comigo','Kkkkk só no sonho. Comenta BORA num post meu e prova 😏']);
  if(has(/(perdi|tu ganhou|ce ganhou|voce ganhou)/))return S.l?pk([`${S.l}x pra mim já kkkk 😎`,'Chora não kkkk a moto tá bem cuidada 🏍️']):'Perdeu? Comigo tu nem correu ainda kkkk';
  if(has(/placar|quantas|quantos|quem ta ganhando/))return `Tá ${S.w} a ${S.l}${S.w>S.l?' pra ti 😤 mas eu vou virar':S.l>S.w?' pra mim 😎':', empatado 👀'}`;
  if(has(/eletric|carro/))return S.ev?'Meu elétrico tá contigo né 😭 cuida bem dele ⚡':'Quer meu elétrico? Comenta "electric car" num post meu ⚡ se perder me paga R$ 500 😏';
  if(has(/racha|corrida|bora|revanche|correr/)){WCK.ask=1;return 'bora! '+KQASK}}
 {const k=knowAns(n,'chat')||knowAns(nr,'chat');if(k)return wcPer(name)==='mae'?'Filho, '+k.charAt(0).toLowerCase()+k.slice(1)+' ❤️':k}
 if(has(/te amo|amo (vc|voce|tu)/))return wcPer(name)==='mae'?'Também te amo, meu filho ❤️❤️':pk(['Kkkkk 😳','Ownt 🥹']);
 const o=brain0({u:name,t:'',style:'ig',mem:WCM[name]||(WCM[name]={used:new Set(),f:{}})},raw);if(o&&o.length&&Math.random()<.55)return o[0][1];
 if(P.ad&&!(WCK.mute&&Date.now()-WCK.mute<3e5)&&Date.now()-(WCK.adT||0)>18e4&&Math.random()<.3){WCK.adT=Date.now();return pk(P.ad)}
 return pk(P.gen)}
const WCM={},WCK={ask:0};
if(typeof window!=='undefined'){window.__crAns=t=>craudeAns(t);window.__wcAns=(n,t)=>wcAns(n,t);window.__bkLog=(t,v)=>bkLog(t,v)}
function wcPix(name){const b=bk(),L=(b.h||[]).filter(e=>e&&e.t==='Pix → '+name&&e.v<0);let tot=0,back=0;L.forEach(e=>tot+=-e.v);(b.h||[]).forEach(e=>{if(e&&e.t==='Pix ← '+name&&e.v>0)back+=e.v});return{n:L.length,tot,back,av:Math.max(0,tot-back),last:L.length?{v:-L[0].v,d:L[0].d}:null}}
// NPC devolve dinheiro de verdade (cai na conta e aparece no extrato)
function wcRefund(name,v){if(!api.cash||v<=0)return false;api.cash(v);bkLog('Pix ← '+name,v);toastMsg('💸','<b>'+esc(name)+'</b> te mandou '+BRx(v)+' de volta');api.sfx&&api.sfx('coin');return true}
function wcAgo(d){const s=(Date.now()-d)/1000;return s<90?'agora há pouco':s<3600?'faz '+Math.round(s/60)+' min':s<86400?'faz '+Math.round(s/3600)+' h':'faz '+Math.round(s/86400)+' dia(s)'}
function wcApp(who){show('sett');const H=V.sett;wcOpen=null;wcPaint=null;PS.wc=PS.wc||{};
 if(!who){const L=Object.entries(PS.wc).sort((a,b)=>(b[1].d||0)-(a[1].d||0));const ks=pixKeys().filter(c=>!PS.wc[c[1]]);
  H.innerHTML=`<div class="bar"><button class="bk">‹</button>${ic.wc.replace('<svg','<svg style="width:28px;height:28px"')} WhatCraude</div><div class="scroll wcl">${L.length?L.map(([n,c])=>{const l=c.m[c.m.length-1];return`<div class="wcr" data-n="${esc(n)}"><i>${wcIco(n,c)}</i><div><b>${esc(n)}</b><small>${l?(l.me?'Você: ':'')+esc(l.t):''}</small></div>${c.un?`<em>${c.un}</em>`:`<small style="opacity:.5">${l?l.h:''}</small>`}</div>`}).join(''):`<p class="bnone">${T('Nenhuma conversa ainda. Escolhe alguém aqui embaixo pra mandar mensagem!','No chats yet. Pick someone below!')}</p>`}<div class="wcsec">${T('Nova conversa','New chat')}</div>${ks.map(c=>`<div class="wcr" data-n="${esc(c[1])}" data-i="${c[0]}"><i>${c[0]}</i><div><b>${esc(c[1])}</b><small>${esc(c[2])}</small></div></div>`).join('')}</div>`;
  H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};H.querySelectorAll('.wcr').forEach(el=>el.onclick=()=>{api.sfx('tap');const n=el.dataset.n;wcC(n,el.dataset.i);wcApp(n)});return}
 const c=wcC(who);c.un=0;saveP();wcOpen=who;
 H.innerHTML=`<div class="crbox"><div class="bar"><button class="bk">‹</button><span style="font-size:22px">${wcIco(who,c)}</span> ${esc(who)}</div><div class="crw"></div><div class="cri"><input placeholder="${T('Mensagem…','Message…')}" maxlength="160"><button>➤</button></div></div>`;
 const w=H.querySelector('.crw'),inp=H.querySelector('input');let typing=false;
 wcPaint=()=>{if(!w.isConnected)return;w.innerHTML=c.m.map(m=>`<div class="crm ${m.me?'wcme':'ai'}">${esc(m.t)}<small>${m.h||''}</small></div>`).join('')+(typing?'<div class="crm ai">digitando…</div>':'');w.scrollTop=w.scrollHeight};wcPaint();
 const send=t=>{t=(t||'').trim();if(!t)return;inp.value='';api.sfx('tap');wcPush(who,c.ic,t,1);wcPaint();typing=true;setTimeout(()=>{if(wcOpen===who)wcPaint()},350);
  setTimeout(()=>{typing=false;let r;try{const last=[...c.m].reverse().find(x=>!x.me);r=wcAns(who,t)}catch(e){r='kkkk'}wcPush(who,c.ic,r,0);if(wcOpen===who){c.un=0;wcPaint()}},1100+Math.random()*1600)};
 H.querySelector('.cri button').onclick=()=>send(inp.value);
 inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')send(inp.value);if(e.key==='Escape')inp.blur()};inp.onkeyup=e=>e.stopPropagation();inp.onpointerdown=e=>{e.stopPropagation();setTimeout(()=>inp.focus(),0)};
 H.querySelector('.bk').onclick=()=>{api.sfx('tap');wcApp()}}
// ================= Calculadora (Full) =================
function calcApp(){show('sett');PS.clh=PS.clh||[];let ex='',done=false;const H=V.sett;
 const K=[['C','f'],['(','f'],[')','f'],['÷','o'],['√','f'],['^','f'],['%','f'],['×','o'],['7'],['8'],['9'],['−','o'],['4'],['5'],['6'],['+','o'],['1'],['2'],['3'],['=','e'],['0'],[','],['⌫','f'],['📋','f']];
 H.innerHTML=`<div class="clc"><div class="bar"><button class="bk">‹</button>${T('Calculadora','Calculator')}</div><div class="clh"><small></small><div class="clx"></div><div class="clr">0</div></div><div class="clk">${K.map(k=>`<b class="${k[1]||''}">${k[0]}</b>`).join('')}</div></div>`;
 const hx=H.querySelector('.clh small'),xx=H.querySelector('.clx'),rx=H.querySelector('.clr');
 const ev=t=>calcExpr(t.replace(/√/g,' raiz '));
 const live=()=>{if(!ex)return '0';const v=ev(ex);return v==null||typeof v==='string'?'':calcFmt(v)};
 const paint=()=>{hx.innerHTML=PS.clh.slice(-3).map(esc).join('<br>');xx.textContent=done?'':ex;rx.textContent=done?ex:(live()||ex||'0');rx.style.fontSize=(rx.textContent.length>11?30:48)+'px'};
 const press=k=>{api.sfx('tap');if(k==='C'){ex='';done=false}else if(k==='⌫'){if(done){ex='';done=false}else ex=ex.slice(0,-1)}
  else if(k==='='){if(!ex)return;const v=ev(ex);const r=v==null?T('Erro','Error'):calcFmt(v);PS.clh.push(ex+' = '+r);if(PS.clh.length>20)PS.clh.shift();saveP();ex=v==null?'':r;done=true}
  else if(k==='📋'){const t=done?ex:live();if(t&&navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{});toastMsg('📋',T('Copiado','Copied'))}
  else{if(done){done=false;if(!/[+−×÷^%]/.test(k)||!/^-?[\d,]+$/.test(ex))ex=''}if(ex.length<40)ex+=k}paint()};
 H.querySelectorAll('.clk b').forEach(b=>b.onclick=()=>press(b.textContent));
 H._ck=e=>{if(cur!=='sett'||!H.querySelector('.clc'))return false;const m={'*':'×','x':'×','/':'÷','-':'−','+':'+','Enter':'=','=':'=','Backspace':'⌫','Delete':'C','.':',',',':',','(':'(',')':')','^':'^','%':'%','r':'√'};const k=/^\d$/.test(e.key)?e.key:m[e.key];if(!k)return false;press(k);return true};
 H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};paint()}
// ================= Craude (Full): assistente do Rota Neon OS (mesma IA por regras dos comentarios, local) =================
const CRJ=['Por que o carro da polícia não joga esconde-esconde? Porque sempre fica com a sirene ligada 🚓','O que o pneu falou pro outro? Tô cansado de rodar por aí 🛞','Sabe por que o Moru pula tanto? Porque coelho não tem freio de mão 🐰','Qual é o peixe mais rápido? O que tem nitro: o tubarãozinho turbo 🦈','O celular foi no médico: tava com bateria fraca e sinal de 2G 📱'];
function crCalc(n){const m=n.replace(/,/g,'.').match(/(-?\d+(?:\.\d+)?)\s*(\+|-|x|\*|\/|vezes|mais|menos|dividido por)\s*(-?\d+(?:\.\d+)?)/);if(!m)return null;const a=+m[1],b=+m[3],o=m[2];const r=o==='+'||o==='mais'?a+b:o==='-'||o==='menos'?a-b:o==='x'||o==='*'||o==='vezes'?a*b:b===0?null:a/b;return r==null?'Dividir por zero não dá nem no Rota Neon 😅':`${m[1]} ${o} ${m[3]} = ${Math.round(r*1000)/1000}`}

// ===== estado do jogo pra IA (placar do Kaique, carro eletrico, grana, estrelas) =====
// so chama a calculadora quando a mensagem e uma conta de verdade (sem "me dar 100 de volta")
const MATHW=new Set('quanto quantos e eh é da dá de do calcula calcular calcule conta faz faca resolve resultado mais menos vezes x dividido divide por sobre raiz quadrada quadrado cubo elevado a ao na potencia porcento por cento igual craude me diz fala ai'.split(' '));
function isMath(raw){if(!isCalc(raw))return false;const w=nrm(raw).replace(/[0-9.,+\-*/^()%=?!x×÷√]/g,' ').split(/\s+/).filter(Boolean);return w.every(x=>MATHW.has(x))}
const gST=()=>{try{return api.stats?api.stats():{}}catch(e){return{}}};
const BRx=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
const WHATRE=/^(que+|q+|que que|ha+|han+|hein+|hum+|ue+|como assim|como|oxe|oxi|n entendi|nao entendi|nao saquei|nao compreendi|n saquei|entendi nada|explica( melhor| ai| direito| de novo)?|oq+|o que|o q|que isso|fala direito|repete|de novo|hm+)( craude| mano| ai)?$/;
const isWhat=raw=>WHATRE.test(nrm(raw).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim());
const plain=t=>String(t||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
function sayAgain(t,voice){t=plain(t);const q=/\?\s*\S*$/.test(t),lo=t.charAt(0).toLowerCase()+t.slice(1);
 if(voice==='crude')return pick(q?['tô perguntando: '+lo,'perguntei: '+lo,'tipo… '+lo]:['falei que '+lo,'tipo, '+lo,'ué, '+lo+' kkkk','é isso: '+lo]);
 return pick(q?['Eu perguntei: '+lo,'Tipo assim: '+lo]:['Eu quis dizer: '+lo,'Resumindo: '+lo,'Falei que '+lo])}
function kqScore(){const s=gST();return{w:s.kqW|0,l:s.kqL|0,ev:!!s.ev,last:s.kqLast}}

// ===== racha com aposta: "valendo 300 pila", "valendo nada", "valendo moto", "valendo carro" =====
const NUMW={um:1,uma:1,dois:2,duas:2,tres:3,cinco:5,dez:10,vinte:20,trinta:30,cinquenta:50,cem:100,duzentos:200,trezentos:300,quinhentos:500,mil:1000};
function parseStake(n){n=' '+n+' ';
 if(/\b(nada|zueira|zoeira|brincadeira|brincar|zoar|amistoso|so pela|de gra[cç]a|sem valer|sem aposta)\b/.test(n))return{t:'nada'};
 const m=n.match(/(\d[\d.,]*)\s*(mil|k)?/);let v=0;
 if(m){v=parseFloat(m[1].replace(/\.(?=\d{3}\b)/g,'').replace(',','.'))*(m[2]?1000:1)}
 else{const MO='(pila|pilas|real|reais|conto|contos|mango|mangos|pau|paus|r\\$)';const w=n.match(new RegExp('\\b(?:valendo|vale|aposto|apostar)\\s+(um|uma|dois|duas|tres|cinco|dez|vinte|trinta|cinquenta|cem|duzentos|trezentos|quinhentos|mil)\\b(\\s+mil)?|\\b(um|uma|dois|duas|tres|cinco|dez|vinte|trinta|cinquenta|cem|duzentos|trezentos|quinhentos|mil)\\b(\\s+mil)?\\s+'+MO));if(w){const k=w[1]||w[3],ml=w[2]||w[4];v=NUMW[k]*(ml&&k!=='mil'?1000:1)}}
 if(v>0)return{t:'grana',v:Math.round(v)};
 if(/\b(moto|motos|motoca|motinha)\b/.test(n))return{t:'moto'};
 if(/(carro|eletric|electric|nave|possante|\bev\b)/.test(n))return{t:'carro'};
 if(/(dinheiro|grana|pila|reais|real|pix|conto|mango|bufunfa)/.test(n))return{t:'ask'};
 return null}
const KQASK='valendo o quê? 😏 nada (só zueira), dinheiro (fala quanto, de 1 a 5000 pila), carro ou moto?';
function kqGo(stk,n){const kind=stk.t==='carro'?'car':stk.t==='moto'?'bike':/carro/.test(n||'')?'car':'bike';
 if(stk.t==='grana'&&stk.v>5000)return 'aí não kkkk no máximo 5000 pila 😅';
 const r=api.race?api.race(kind,stk):'no',S=kqScore(),PZ=r==='ok'&&api.racePrize?api.racePrize():null;
 if(PZ)return (PZ.bike?`olha minha moto nova 😏 a ${PZ.n}, ${PZ.kmh} km/h, a mais rápida que tu ainda não tem 🏍️`:`olha meu carro novo 😏 o ${PZ.n}, ${PZ.kmh} km/h, o mais rápido que tu ainda não tem 🏎️`)+(PZ.bike?' FECHOU: se tu ganhar, ela é tua. Se perder, fico com a moto do racha. Vem na minha casa, tá no GPS 🏁':' FECHOU: ganhou, leva ele. Perdeu, me paga R$ 500. Te empresto um rosa, vem na minha casa, tá no GPS 🏁');
 if(r==='ok')return stk.t==='nada'?pick(['FECHOU 😂 racha de zueira, sem valer nada. Vem na frente da minha casa, tá no teu GPS 🏁','bora! só pela zoeira 😂 largada na frente da minha casa, já marquei no GPS 🏁']):
  stk.t==='grana'?`FECHOU 😈 valendo R$ ${stk.v.toLocaleString('pt-BR')}. Quem chegar primeiro na ilha leva. Vem na minha casa, tá no teu GPS 🏁`:
  stk.t==='moto'?'olha minha moto nova 😏🏍️ FECHOU: valendo moto, quem ganhar fica com a do outro. Vem na minha casa, tá no GPS 🏁':
  (S.ev?'olha meu carro novo 😏⚡ FECHOU: valendo carro. Te empresto um rosa. Ganhou, leva o meu. Perdeu, me paga R$ 500. Tá no GPS 🏁':'FECHOU ⚡ racha de CARRO: vem na minha casa nos Jardins, já tá no teu GPS. Te empresto um carro rosa. Se tu ganhar, meu carro elétrico é teu. Se perder, me paga R$ 500 😈');
 return{busy:'calma, a gente já tá no racha! 😤',job:'termina tuas entregas de pizza primeiro kkkk 🍕',wanted:'com a polícia atrás de ti? despista eles primeiro 🚓',allwon:stk.t==='moto'?'mano, tu já ganhou TODAS as minhas motos 😭 bora valendo grana?':'tu já levou todos os meus carros 😭 bora valendo grana?',broke:`tu nem tem R$ ${(stk.v||0).toLocaleString('pt-BR')} kkkk 😂 tu tem R$ ${(api.bal?api.bal():0).toLocaleString('pt-BR')}`}[r]||'hoje não dá, mano'}
const RACHA=/^\W*r+a+c+h+a+\W*$|\b(racha|rachar|corrida)\b/;

// ===== conhecimento compartilhado: todos os apps do celular e os jogos do Neon Station (descricao leve) =====
const KAPP=[
 [/insta ?craude|\binsta\b/,'InstaCraude','📸','rede de fotos: posta foto, Neon (vídeo curto) ou texto, e a galera comenta. Comenta "racha" num post do Kaique pra apostar corrida.'],
 [/\bmorube\b(?! dance)/,'Morube','▶️','site de vídeos: grava gameplay do GRA ou Neons. Com 5 vídeos teus ele começa a pagar.'],
 [/tlitter|\btlit/,'Tlitter','🐦','rede de textão onde todo mundo opina (a maioria fala besteira kkk).'],
 [/whats ?craude|\bwhats\b|\bzap\b/,'WhatCraude','💬','chat com a Mãe, o Kaique, a pizzaria e os contatos. Pix que tu manda aparece lá.'],
 [/\bcraude\b/,'Craude','✨','assistente do celular: tira dúvida, faz conta e cria jogos pro Neon Station.'],
 [/ligac(oes|ao)|\bligar\b|discador/,'Ligações','📞','liga pros contatos e aceita códigos: 190 polícia, 195 entrega de pizza, 250 some a polícia, 2500 +R$ 1000.'],
 [/\bcamera\b/,'Câmera','📷','tira foto e grava vídeo em primeira pessoa, com selfie.'],
 [/galeria/,'Galeria','🖼️','guarda as fotos e vídeos que tu fez.'],
 [/\bmapas?\b|\bgps\b/,'Mapas','🗺️','mapa da cidade com GPS: toca pra marcar destino. A casa do Kaique tem 🏍️.'],
 [/\bbanco\b/,'Banco','🏦','saldo, Pix pros contatos, empréstimo sem juros e extrato.'],
 [/\bclima\b|previsao/,'Clima','🌦️','mostra se tá sol, chuva, chuva forte ou temporal.'],
 [/musica|\bmp3\b/,'Música','🎵','toca as músicas do jogo ou mp3 teu.'],
 [/\bnotas?\b/,'Notas','📝','bloco de anotações.'],
 [/agenda|calendario/,'Agenda','📅','marca compromissos.'],
 [/rota neon app|super ?app/,'Rota Neon','🌆','app que junta todos os apps num lugar, com Blocos Neon.'],
 [/browser|navegador|internet/,'Browser','🌐','navegador: abre instacraude.com, morube.com, rotaneon.com e notícias.'],
 [/calculadora/,'Calculadora','🧮','faz contas (até raiz e porcentagem).'],
 [/ajustes|configurac/,'Ajustes','⚙️','tema claro/escuro, resolução, rede, dados e o OS 2.0.'],
 [/espelhar|espelho/,'Espelhar','📺','mostra a tela do celular na TV de casa.'],
];try{window.__rnKAPP=KAPP.map(a=>({nome:a[1],ic:a[2],desc:a[3]}))}catch(e){}
const KGAME=[
 [/\bgra\b/,'gra'],[/super morube dance|morube dance|\bmoru\b/,'smd'],[/super fighters|fighters|\bbolt\b/,'sfg'],[/blocos?( neon)?/,'blk'],[/noite nos telhados|\bblue\b.*(jogo|telhado)|jogo do blue/,'blue'],
 [/pizzaiolo/,'piz'],[/\bnino\b|caminho de casa/,'cat'],[/\btatu\b|tatu turbo/,'dino'],[/racha do kaique|arrancada/,'rch'],[/criador( de jogos)?|jogos? (de|da) ia|game maker/,'mk']];
function stGames(){const g=api.stGames?api.stGames():[];return g&&g.length?g:[]}
const ASKK=/(o que (e|eh|faz)|oq (e|eh|faz)|que (e|eh) (o|a|esse|essa)|conhece|sabe (o que|oq)|como (funciona|usa|joga|que joga|se joga)|pra que serve|serve pra|me (explica|fala)|fala (do|da|sobre)|explica|ja jogou|ja usou|curte o|curte a)/;
// devolve {t,app?,game?} ou null; voz: 'ai' (Craude) ou 'chat' (pessoas)
function knowAns(n,voice){const chat=voice==='chat',G=stGames();
 if(/(quais|que|lista( de)?|me fala os|tem quantos) (sao os )?(jogos|games)|jogos (do|no|da) (neon station|console|videogame|tv)|neon station tem/.test(n)){if(!G.length)return null;const base=G.filter(g=>!g.ai&&g.id!=='mk'),ai=G.filter(g=>g.ai);
  const L=base.map(g=>g.em+' '+g.n).join(', ');return (chat?'No Neon Station tem ':'No Neon Station (TV da tua casa, aperta F) tem: ')+L+'. Tem também o ✨ Criador de Jogos IA'+(ai.length?' e '+ai.length+' jogo'+(ai.length>1?'s':'')+' criado'+(ai.length>1?'s':'')+' pela IA: '+ai.map(g=>g.em+' '+g.n).join(', '):'')+(chat?' 🎮':'.')}
 if(/(quais|que) (sao os )?(apps|aplicativos)|apps do celular|lista de apps/.test(n))return (chat?'Tem ':'Teu celular tem: ')+KAPP.map(a=>a[2]+' '+a[1]).join(', ')+'.';
 if(!ASKK.test(n))return null;
 // jogo criado pela IA, pelo nome
 for(const g of G)if(g.ai&&n.includes(nrm(g.n).replace(/[^a-z0-9 ]/g,'').trim()))return `${g.em} ${g.n}: jogo que a IA criou pra ti no Neon Station. ${g.sub}.`;
 for(const[r,id]of KGAME)if(r.test(n)){const g=G.find(x=>x.id===id);if(g)return `${g.em} ${g.n}${chat?' é ':' — '}${g.sub.toLowerCase()} no Neon Station. ${g.d.split('. ')[0].replace(/\.$/,'')}.`}
 if(/neon station|console|videogame/.test(n))return chat?'É o videogame da casa, embaixo da TV 🎮 Tem um monte de jogo, até jogo feito por IA':'Neon Station é o videogame embaixo da TV da tua casa 🎮 Chega perto e aperta F. Tem vários jogos e o Criador de Jogos IA.';
 for(const[r,nm,em,d]of KAPP)if(r.test(n)&&!(nm==='Craude'&&voice==='ai'))return `${em} ${nm}${chat?' é ':': '}${d}`;
 return null}
const CRU=[];function pk(a){const f=a.filter(x=>!CRU.includes(x));const r=pick(f.length?f:a);CRU.push(r);if(CRU.length>10)CRU.shift();return r}
const CRFAV={cor:'rosa neon, igual às luzes da orla 💖',comida:'pizza da Pizzaria Neon (de mentirinha, eu não como 😅)',jogo:'Blocos Neon! Mas o GRA é muito bom também 🏎️',musica:'Synthwave Type, combina com dirigir de noite 🌴',animal:'gato, claro! 🐱',filme:'qualquer um com perseguição de carro 🚗💨',lugar:'a ilha dos Jardins, ver o pôr do sol 🌅',carro:'um esportivo rosa com nitro 😎',numero:'7, porque é o número do GRA 7 😄',time:'não entendo nada de futebol 😅 E o teu?'};
const CRFACT=['Gatos dormem de 12 a 16 horas por dia 😴','O polvo tem três corações 🐙','A luz do Sol leva uns 8 minutos pra chegar na Terra ☀️','Um raio é mais quente que a superfície do Sol ⚡','As abelhas conseguem reconhecer rostos humanos 🐝','O coração de uma baleia-azul é do tamanho de um carro pequeno 🐋','Bananas são levemente radioativas (bem pouquinho, pode comer!) 🍌','O mel não estraga: acharam mel de milhares de anos ainda bom 🍯','Os flamingos são rosas por causa do que comem 🦩','Gatos não sentem gosto doce 🐱'];
const CRSTO=['Era uma vez um carro rosa que tinha medo de túnel. Um dia, com o nitro ligado, atravessou o túnel tão rápido que nem deu tempo de ter medo. Fim 🚗💨','Um coelho roxo chamado Moru dançava tanto que o Sargento Pipoca desistiu de correr atrás dele e foi dançar junto 🐰🐕','Na ilha dos Jardins, um gato achou um peixe que brilhava no escuro. Em vez de comer, levou pra casa e virou o abajur mais bonito da cidade 🐟✨'];
function craudeAns0(raw){const n0=nrm(raw).replace(/\s+/g,' ').trim();const g0=n0.match(/^(oi+e*|ola|eai|eae|e ai|iae|salve|opa|bom dia|boa tarde|boa noite|hey|hello|hi|fala( ai)?|coe)\b[\s,!.]*(craude\b)?[\s,!.?]*/);
 const rest=(g0?n0.slice(g0[0].length):n0.replace(/^craude[\s,!.?]+/,'')).trim();const nm2=PS.crName?', '+PS.crName:'';
 if(g0&&!rest){const h=/bom dia/.test(g0[0])?'Bom dia':/boa tarde/.test(g0[0])?'Boa tarde':/boa noite/.test(g0[0])?'Boa noite':null;return h?pk([h+nm2+'! ✨ Como tá o dia no Rota Neon?',h+nm2+'! Bora dar um rolê na cidade? 🌴',h+nm2+'! Quer uma dica, uma piada ou um jogo novo?']):pk(['Oi'+nm2+'! 😄 Tudo bem?','E aí'+nm2+'! Como cê tá?','Opa'+nm2+'! Bora conversar? ✨','Oiê! O que manda hoje?','Salve'+nm2+'! Tô aqui 👋','Oi oi! Quer uma dica, uma conta, uma piada ou um jogo?'])}
 const r=craudeCore(rest||n0);return g0&&!/^<|^🧮/.test(r)?pk(['Oi! ','E aí! ','Opa! ',''])+r:r}
let CRK=null;
// conversa com contexto: lembra a ultima resposta, entende "que?" e responde as perguntas que ele mesmo fez
function craudeAns(raw){const r0=craudeAns1(raw);return isGau(nrm(raw))&&Math.random()<.5&&!/^<|🧮/.test(r0)?gauchify(r0):r0}
function craudeAns1(raw){const L=PS.crL;let r=null;
 if(L&&isWhat(raw)){const re=(L.re|0)+1;r=re>2?'Foi mal, acho que me enrolei 😅 Pergunta de outro jeito, tipo "como ganho dinheiro?" ou "qual o placar contra o Kaique?"':crRe(L,re);PS.crL={t:L.t,k:L.k,re};saveP();return r}
 if(PS.crQ){const q=PS.crQ;PS.crQ=null;CRK=null;r=crFollow(q,fixPT(nrm(raw)),raw)}
 if(!r){CRK=null;r=craudeAns0(raw)}
 if(L&&plain(r)===plain(L.t)){const r2=craudeAns0(raw);if(plain(r2)!==plain(L.t))r=r2}
 PS.crL={t:r,k:CRK,re:0};saveP();return r}
const CRRE={
 kq:()=>{const S=kqScore();return (S.w+S.l?`Tu correu ${S.w+S.l}x contra o Kaique: ganhou ${S.w}, perdeu ${S.l}. `:'')+'Pra correr com ele: abre o InstaCraude, acha um post do @kaique_motos e escreve "bora" nos comentários 🏍️'},
 money:()=>`Tu tem ${BRx(gST().cash|0)}. Jeito mais fácil de ganhar: liga 195 no celular e entrega pizza 🍕`,
 police:()=>'Pra polícia parar de te seguir: foge pra bem longe, ou abre Ligações e digita 250 🤫',
 fuel:()=>'Acabou a gasolina? Vai num posto ⛽ (ícone no mapa) e aperta E dentro do carro.',
 bat:()=>'A bateria do celular acaba. Pra carregar: fica dentro de casa ou dentro de uma loja 🔋',
 st:()=>'Na tua casa tem uma TV. Chega perto dela e aperta F. Aí tu joga os jogos 🎮',
 pet:()=>'Tem uma loja de bichinhos na ilha, perto da ponte. Lá tu adota um pet 🐾',
 save:()=>'Pra salvar: vai pra casa e deita na cama 🛏️',
 cheat:()=>'Abre o app Ligações e digita: 250 (some a polícia) ou 2500 (ganha R$ 1000) 🤫',
 ev:()=>kqScore().ev?'O carro elétrico já é teu. Ele fica na tua garagem ⚡':'O carro elétrico é do Kaique. Pra ganhar: escreve "electric car" num post dele e vence a corrida ⚡',
 game:()=>'Fala "cria um jogo de" e o tema. Exemplo: "cria um jogo de nave" 🎮',
 me:()=>'Eu sou o Craude, um assistente que mora no celular do jogo. Tu pergunta, eu respondo 😄'};
function crRe(L,re){const f=L.k&&CRRE[L.k];if(f)return (re>1?'Mais simples: ':pk(['Foi mal, falei enrolado 😅 ','Explicando melhor: ','Tipo assim: ']))+f();return sayAgain(L.t)}
function crFollow(q,n,raw){const yes=/^(sim|s|ss|claro|quero|bora|pode|manda|aham|uhum|isso|ok|beleza|blz|vai)\b/.test(n),no=/^(nao|n|nem|deixa|depois|agora nao)\b/.test(n);
 if(q.k==='won'){if(/kaique|racha|corrida|moto|rach/.test(n))return CRK='kq',crKqClaim('w');if(/jogo|tatu|station|bloco|blue|pizzaiolo|nino|fighter|dance|morube|gra\b|recorde/.test(n))return pk(['Boaaa! 🎉 Mandou bem demais. Qual foi a pontuação?','Brabo! 🏆 Esse jogo é difícil, parabéns!']);if(no)return 'Ah, beleza 😄 Mas parabéns mesmo assim!';return null}
 if(q.k==='lost'){if(/kaique|racha|corrida|moto/.test(n))return CRK='kq',crKqClaim('l');if(/jogo|tatu|station|bloco|blue|pizzaiolo|nino|fighter|dance|morube|gra\b/.test(n))return 'Faz parte! 💪 Na próxima tu ganha. Quer uma dica?';return null}
 if(q.k==='tips'){if(yes)return CRK='money',pk(['Dicas de grana 💰: liga 195 e entrega pizza (R$ 100 cada) · grava 5 vídeos no Morube que ele começa a pagar · assa 10 pizzas no forno de casa e liga 7770 pro turno de pizzaiolo.','Bora 💰: entrega pizza (liga 195), vira pizzaiolo (assa 10 pizzas e liga 7770) ou ganha do Kaique no racha.']);if(no)return 'Fechou 👍 Se precisar, chama!';return null}
 if(q.k==='real'){if(/jogo|game|rota|cidade|\bgra\b|neon/.test(n))return 'Do jogo eu sei bastante 😄 Pergunta direto, tipo "como ganho dinheiro?", "qual o placar contra o Kaique?" ou "onde abasteço?"';if(/real|vida|mundo|verdade|escola|casa/.test(n))return 'Da vida real eu sei pouco, sou uma IA que roda dentro do jogo 😅 Mas me conta, eu gosto de ouvir!';return null}
 if(q.k==='menu'){if(/dica/.test(n))return CRK='money',pk(['Dica: o racha com o Kaique vale moto. Comenta "bora" num post dele 🏍️','Dica: dorme na cama pra salvar o jogo 🛏️','Dica: postos ⛽ ficam marcados no mapa.']);if(/piada|rir/.test(n))return pk(CRJ);if(/jogo/.test(n))return CRK='game','Bora! Fala "cria um jogo de" e o tema 🎮';if(/conversa|papo|falar/.test(n))return pk(['Bora! Como tá o dia no Rota Neon? 😄','Bora! Já correu com o Kaique hoje? 🏍️']);return null}
 return null}
function crKqClaim(k){const S=kqScore(),w=S.w,l=S.l;
 if(k==='w')return w?pk([`Eu vi! Já são ${w} vitória${w>1?'s':''} contra o Kaique 🏆${w>=2?' Ele deve tá bravo kkk':' Ele até postou chorando kkk'}`,`Brabo! Placar: tu ${w} × ${l} Kaique 😎 Ele vai querer revanche`,`${w} vitória${w>1?'s':''}? 😂 O Kaique deve tá treinando escondido`]):pk(['Hmm, aqui não tem nenhuma vitória tua contra o Kaique ainda 👀 Bora fazer valer? Comenta "bora" num post dele.','Contra o Kaique ainda tá zerado aqui 😄 Se foi em outra coisa, parabéns!']);
 return l?pk([`Perdeu pra ele, né… ${l} derrota${l>1?'s':''} até agora 😤 Dica: guarda o nitro pras retas!`,`Placar: tu ${w} × ${l} Kaique. Relaxa, dá pra virar 💪`]):'Perdeu? Aqui não tem derrota pro Kaique 🤔 Se foi em outro jogo, tamo junto, na próxima tu ganha 💪'}
function crKq(n){const S=kqScore(),w=S.w,l=S.l;
 if(/eletric|carro/.test(n))return S.ev?pk(['O carro elétrico do Kaique já é teu ⚡ Fica na garagem e carrega lá.','Tu já tem o elétrico dele ⚡ Ele ainda não superou kkk']):'O carro elétrico ainda é do Kaique ⚡ Comenta "electric car" num post dele pra apostar. Ganhou, é teu. Perdeu, paga R$ 500.';
 if(!w&&!l)return pk(['Tu ainda não correu contra o Kaique! Comenta "bora" num post dele no InstaCraude 🏍️ Ganhou = fica com a moto dele.','Racha com o Kaique? Comenta "bora" no post do @kaique_motos. Ele se acha imbatível, bora provar que não 😏']);
 const pl=`Placar: tu ${w} × ${l} Kaique.`;
 return w>l?pk([pl+(w>=2?` ${w} vitórias? o Kaique deve tá bravo kkk 😂`:' Ele ainda tá engolindo essa derrota 😏'),pl+' Tu tá na frente 🏆 Ele deve tá treinando escondido kkk']):w<l?pk([pl+' Ele tá na frente 😤 Bora revanche? Comenta "bora" num post dele.',pl+' Ainda dá pra virar! Usa o nitro nas retas 🔥']):pk([pl+' Empatado! O próximo racha decide 🏁',pl+' Tá parelho… ele deve tá nervoso 😬'])}
function craudeCore(raw){if(isMath(raw)){const v=calcExpr(raw);return typeof v==='string'?calcFmt(v):'🧮 '+esc(calcPrep(raw).replace(/\*/g,' × ').replace(/\//g,' ÷ ').replace(/r/g,'√').replace(/\+/g,' + ').replace(/(\d)-/g,'$1 − '))+' = <b>'+calcFmt(v)+'</b>'}
 const nr=nrm(raw),n=fixPT(nr),has=re=>re.test(n)||re.test(nr);
 if(/^(cri[ae]|faz|faca|inventa|gera|monta)\b.*\bjogo\b|\bjogo (de|com|sobre)\b/.test(n)){const cfg=parseIdea(raw);const g=api.addGame&&api.addGame(cfg);return g?`Criei o jogo <b>${esc(g.n)}</b> ${g.he}!\n${cfg.notes.join('\n')}\nJá tá na biblioteca do Neon Station (TV da tua casa, aperta F perto dela) 🎮`:'Pra criar jogo preciso do Neon Station ligado na TV da tua casa 📺'}
 const c=crCalc(n);if(c&&/\d/.test(n)&&has(/quanto|conta|calcul|\d\s*(\+|-|x|\*|\/)\s*\d|mais|menos|vezes|dividido/))return c;
 if(has(/\bclaude\b|anthropic/))return pk(['Conheço sim! O Claude é uma IA de verdade, feita pela Anthropic. Eu sou o Craude, o "primo" de mentirinha que mora no teu celular do Rota Neon 😄 Ele sabe MUITO mais coisa que eu.','O Claude? É uma IA de verdade do mundo real 🤖 Eu sou só o Craude, uma IA de regrinhas que roda offline aqui no jogo. Inspirado nele, mas bem mais simples!']);
 if(has(/chatgpt|gemini|\bgpt\b|siri|alexa|copilot/))return 'Existem várias IAs no mundo real 🌎 Eu sou uma bem simplesinha, feita de regras, que roda offline dentro do Rota Neon.';
 {const m=n.match(/(?:meu nome (?:e|eh)|me chamo|pode me chamar de)\s+([a-z\u00e0-\u00ff]{2,16})/);if(m){PS.crName=m[1][0].toUpperCase()+m[1].slice(1);saveP();return pk(['Prazer, '+PS.crName+'! 😄 Vou lembrar.','Fechou, '+PS.crName+'! Agora a gente é parça 🤝'])}}
 if(has(/perdi (o |a |meu |minha )?(blue|gat|pet|cachorr|bichinho)|(blue|gato|gata|cachorr|pet|bichinho).*(morreu|faleceu)/))return 'Poxa… sinto muito 💙 Perder um bichinho dói demais. Ele foi muito amado, e isso fica pra sempre. Se quiser falar dele, tô aqui.';
 if(has(/^(nossa|muito (legal|bom|massa|top)|massa|legal|top|show|beleza|de boa)\b[\s,!.]*(muito )?(legal|bom|massa|top)?[\s!.]*$/))return pk(['Né? 😄 E aí, quer fazer o quê agora?','Demais! ✨ Quer uma dica ou um jogo novo?','Massa! 😎 Bora pra cidade?']);
 {const k=knowAns(n,'ai')||knowAns(nr,'ai');if(k)return CRK='st',k}
 if(has(/nao perguntei|ta nada|nada a ver/))return pk(['Foi mal 😅 Parei. Se quiser algo, é só falar.','Opa, entendi, sem textão 🤐']);
 {const S=gST();
  if(has(/placar|quantas (vezes|vitorias|corridas|derrotas)|quantos rachas|quem ta ganhando/))return CRK='kq',crKq('');
  if(has(/(ganhei|venci|humilhei|amassei|ganhamos)/)){if(has(/kaique|racha|corrida|moto/)||(PS.crL&&PS.crL.k==='kq'))return CRK='kq',crKqClaim('w');PS.crQ={k:'won'};return pk(['Ganhou o quê? 😄 Racha do Kaique ou algum jogo?','Boa!! 🎉 Ganhou onde? No racha ou no Neon Station?'])}
  if(has(/\bperdi\b/)&&!has(/blue|gat[oa]|cachorr|\bpet\b|mae|pai|\bavo\b|amig|morreu|faleceu|saudade|triste|chor/)){if(has(/kaique|racha|corrida|moto/)||(PS.crL&&PS.crL.k==='kq'))return CRK='kq',crKqClaim('l');PS.crQ={k:'lost'};return 'Poxa 😕 Perdeu o quê? Racha do Kaique ou algum jogo?'}
  if(has(/(tenho|meu|ja tenho|cade|onde ta) (o )?(carro )?eletrico|carro eletrico/))return CRK='ev',CRRE.ev();
  if(has(/quantas motos|minhas motos|tenho moto/))return S.bikes?`Tu tem ${S.bikes} moto${S.bikes>1?'s':''} ganhas do Kaique 🏍️ Ficam na garagem quando tu dorme.`:'Moto tua ainda não tem 🏍️ Ganha do Kaique no racha que tu leva a dele!';
  if(has(/(to|estou|sou) (rico|milionario)/)){const c=S.cash|0;if(c>=5000)return CRK='money','Rico mesmo! '+BRx(c)+' na conta 💰😎';PS.crQ={k:'tips'};return CRK='money','Rico com '+BRx(c)+'? kkk 😅 Quer umas dicas pra ganhar mais?'}
  if(has(/(to|estou|tô) (pobre|liso|quebrado|sem grana|sem dinheiro|duro)|nao tenho (grana|dinheiro)/)){const c=S.cash|0;PS.crQ={k:'tips'};return CRK='money',(c<300?'Tá apertado mesmo: '+BRx(c)+' 😬':'Pobre? Tu tem '+BRx(c)+' 😄')+' Quer dicas pra ganhar grana?'}
  if(has(/quanto (eu )?tenho|meu saldo|quanto (de )?(dinheiro|grana)/))return CRK='money',`Tu tem ${BRx(S.cash|0)} 💰`+((bk().debt|0)?` e deve ${BRx(bk().debt)} no Banco.`:'');
  if(has(/quantas estrelas|to procurado|policia (ta )?atras|tem policia/))return CRK='police',(S.wanted?`Tu tá com ${'⭐'.repeat(Math.min(5,S.wanted))} agora! Foge pra longe ou disca 250 🚓`:'Tá limpo, nenhuma estrela agora 😇');
  if(has(/(mandei|fiz|enviei|dei) (um |o )?pix|ultimo pix|pra quem (eu )?mandei/)){const e=(bk().h||[]).find(x=>x&&/^Pix → /.test(x.t)&&x.v<0);return e?`Teu último Pix foi ${BRx(-e.v)} pra ${esc(e.t.slice(6))}, ${wcAgo(e.d)} 💸 Pergunta no WhatCraude se caiu!`:'Tu ainda não mandou nenhum Pix 🤔 Abre o app Banco pra mandar.'}}
 if(has(/de volta|devolv|reembols|estorn/))return 'Dinheiro de volta quem devolve é quem recebeu teu Pix 😄 Abre o WhatCraude e pede pra pessoa, tipo "devolve 100". Se ela tiver recebido, ela manda de volta.';
 if(has(/qual (e |eh )?(o )?meu nome|sabe meu nome|como eu me chamo/))return PS.crName?'Tu é o '+PS.crName+'! 😄':'Ainda não sei! Fala "meu nome é…" que eu guardo.';
 if(has(/tudo (bem|bom|certo|tranquilo)|td (bem|bom)|como (vc|voce|tu) (esta|ta|vai)|como vai|beleza\?|blz\?|suave\?|de boa\?/))return pk(['Tô ótimo, com 100% de bateria 🔋 E tu?','Tudo certo por aqui! Rodando liso a 165 Hz (de mentirinha) 😎 E contigo?','Tô bem! Acabei de ver um post do Kaique empinando moto 🏍️ E tu, tudo bem?','Melhor agora que tu chegou 😄 E aí, como tá?']);
 if(has(/^(to|estou|tô) (bem|otimo|feliz|de boa|suave)|^(bem|tudo bem|tudo otimo|de boa)( e (vc|voce|tu))?\b/))return pk(['Que bom! 😄 Bora fazer o quê hoje?','Massa! Se quiser, crio um jogo novo pra ti 🎮','Show! Tá precisando de alguma dica da cidade?']);
 if(has(/(o que|oq|q) (vc|voce|tu) (ta|esta|tá) fazendo|fazendo o que/))return pk(['Lendo os posts do InstaCraude e rindo dos comentários 😂','Organizando tua biblioteca do Neon Station 🎮','Contando quantos peixinhos o Blue pegou nos telhados 🐟','Esperando tu me perguntar alguma coisa 😄']);
 if(has(/quantos anos|sua idade|tua idade/))return 'Nasci junto com o Rota Neon OS 2.0, então sou bem novinho 👶';
 if(has(/onde (vc|voce|tu) mora|onde (vc|voce|tu) (fica|vive)/))return 'Moro no teu celular, entre o app Música e o Banco 🏠📱';
 if(has(/(vc|voce|tu) (e|eh) (real|de verdade|humano|uma pessoa|robo)/))return 'Sou uma IA de mentirinha feita de regras, que roda dentro do jogo 🤖 Não sou pessoa, mas gosto de conversar!';
 {const m=n.match(/(?:qual|q) (?:e |eh )?(?:o |a )?(?:seu|sua|teu|tua) (\w+) (?:favorit|preferid)/);if(m){const k=Object.keys(CRFAV).find(k=>m[1].startsWith(k.slice(0,4)));return k?'Meu(minha) '+m[1]+' favorito(a)? '+CRFAV[k]:'Hmm, '+m[1]+' favorito… difícil escolher! E o teu? 🤔'}}
 {const m=n.match(/(?:vc|voce|tu) (?:gosta|curte) de ([a-z\u00e0-\u00ff ]{2,30})/);if(m)return pk(['Curto '+m[1].trim()+' sim! 😄 E tu?','Gosto! '+m[1].trim()[0].toUpperCase()+m[1].trim().slice(1)+' é muito bom ✨','Pra ser sincero, nunca experimentei '+m[1].trim()+'… sou um app 😅 Mas parece legal!'])}
 if(has(/te amo|gosto de (vc|voce|ti)|(vc|voce|tu) (e|eh) (legal|top|incrivel|demais|o melhor|brabo|daora)|melhor ia/))return pk(['Ahh, valeu! 💜 Tu também é demais!','Para, assim eu fico vermelho 😳💖','Tamo junto sempre! 🤝✨']);
 if(has(/burro|idiota|chato|lixo|inutil|horrivel|(vc|voce) (e|eh) ruim/))return pk(['Poxa 😅 Ainda tô aprendendo. Me fala o que tu queria que eu tento de novo!','Foi mal! Às vezes eu erro 🤖 Fala de outro jeito que eu tento de novo?']);
 if(has(/tedio|entediad|sem nada pra fazer|to sem fazer nada/))return pk(['Bora! Ideias: corrida com o Kaique, fazer 10 pizzas pro turno de pizzaiolo, ou criar um jogo novo comigo 🎮','Que tal ir no Pet Neon passear com o pet? 🐾 Ou jogar Blocos Neon aqui no celular?','Grava um vídeo no Morube! Com 5 vídeos ele começa a pagar 📹']);
 if(has(/historia|conto|era uma vez/))return pk(CRSTO);
 if(has(/curiosidade|fato|sabia que|me ensina|aprender algo/))return 'Sabia que… '+pk(CRFACT);
 if(has(/^(tchau|falou|flw|ate mais|ate logo|vou nessa|fui)\b/))return pk(['Tchau'+nm2+'! Volta logo 👋','Falou! Dirige com cuidado na orla 🌴','Até mais! Tô sempre aqui no teu celular ✨']);
 if(has(/^(sim|nao|ok|blz|beleza|show|massa|top|legal|kk+|haha+|rs+)\W*$/))return pk(['😄','Hehe 😄 E aí, quer fazer o quê?','Fechou! 👍','Bora! Pergunta mais coisa ✨']);
 if(has(/quem (e|eh) voce|o que (voce|vc) (e|faz)|seu nome|vc e (uma )?ia/))return CRK='me','Sou o Craude, o assistente do Rota Neon OS ✨ Rodo aqui no celular mesmo, sem internet. Sei dar dicas da cidade, fazer contas, contar piada e criar jogos pro Neon Station.';
 if(has(/obrigad|valeu|vlw|brigad|tmj/))return pk(['De nada! 💜','Tamo junto! 🤝','Precisando, é só chamar ✨']);
 if(has(/piada|engracad|rir|kkk/))return pk(CRJ);
 if(has(/triste|saudade|chorando|morreu|sozinho|mal\b/))return 'Poxa, sinto muito 💜 Tá tudo bem ficar triste às vezes. Conversa com alguém que tu gosta, isso ajuda muito. Se quiser, fico aqui contigo também.';
 if(has(/blue|gato|pet|bicho|cachorr|petshop/))return CRK='pet','O Pet Neon fica na ilha, perto da ponte 🐾 Lá tu cria até 4 pets (tem o modelo do Blue, cinza e branco de olho azul 💙), passeia na coleira e aperta E pra fazer carinho.';
 if(has(/hora|horas|que dia|data/)){const d=new Date();return `Agora são ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} 🕒`}
 if(has(/clima|tempo|chuva|chover|sol\b|temporal/)){const k=(net.env&&net.env.wx)||'sol';return {sol:'Tá sol ☀️ Sinal estável.',chuva:'Tá chovendo 🌧️ O sinal da operadora oscila. Em casa o Wi‑Fi segura.',forte:'Chuva forte ⛈️ Sinal caindo bastante, cuidado na pista molhada.',temporal:'TEMPORAL 🌪️ Vento forte e raios! Melhor ficar em casa.'}[k]||'Abre o app Clima pra ver 🌤️'}
 if(has(/dinheiro|grana|ganhar|rico|money|saldo/))return CRK='money',`Tu tem R$ ${api.bal?api.bal():0} 💰 Dicas: trampo de pizza (liga 195), vídeos no Morube (precisa de 5 vídeos), turno de pizzaiolo (assa 10 pizzas e liga 7770) ou o Banco empresta sem juros.`;
 if(has(/policia|estrela|procurad|wanted|fugir/)){const w=gST().wanted|0;return CRK='police',(w?`Tu tá com ${'⭐'.repeat(Math.min(5,w))} agora! `:'')+'Pra despistar a polícia: foge pra longe e espera as estrelas sumirem 🚓 Ou disca 250 no celular (cheat) 🤫'}
 if(has(/gasolin|combust|tanque|posto|galao/))return CRK='fuel','Tem 7 Postos Neon ⛽ (ícone no mapa). No carro, aperta E na bomba. A pé, compra um galão de R$ 30 e ele é posto sozinho quando tu entra num carro sem gasolina.';
 if(has(/bateria|carreg/))return CRK='bat',`Tua bateria tá em ${Math.round(PS.bat??100)}% 🔋 Carrega dentro de casa ou numa loja.`;
 if(has(/kaique|racha|corrida|moto|eletric/))return CRK='kq',crKq(n);
 if(has(/neon station|console|videogame|\btv\b|jogar/))return CRK='st','O Neon Station fica embaixo da TV da tua casa 🎮 Aperta F perto dela pra jogar em tela cheia. Tem GRA, Morube Dance, Super Fighters, Blocos, Blue, Pizzaiolo, Racha e o Criador de Jogos IA. Posso criar um jogo daqui também: "cria um jogo de…"';
 if(has(/cheat|codigo|trapa/))return CRK='cheat','Disca no app Ligações: 250 = some a polícia · 2500 = +R$ 1000 · ##02## = vai pra casa · 1234567890 = libera o menu completo 🤫';
 if(has(/musica|mp3|som\b/))return 'No app Música tu toca as faixas livres do jogo ou põe mp3 do teu PC em "＋ mp3" 🎧 Ficam salvas só neste aparelho.';
 if(has(/casa|dormir|salvar|save/))return CRK='save','Pra salvar, dorme na cama da tua casa 🛏️ (##02## no celular te leva pra lá).';
 if(has(/\?$/)||has(/^(como|por que|porque|qual|quando|onde|o que|quem)\b/)){PS.crQ={k:'real'};return pk(['Boa pergunta 🤔 Essa eu não sei ainda. É sobre o jogo ou sobre a vida real?','Hmm, essa eu não sei 😅 Tu tá falando do jogo ou de outra coisa?'])}
 {const w=(n.match(/[a-zà-ÿ]{5,}/g)||[]).filter(x=>!/^(voce|craude|sobre|porque|quero|queria|tambem|entao|agora|muito|coisa|isso|aquilo|pode|podia|nossa|legal|depois|sempre|mesmo)$/.test(x)).sort((a,b)=>b.length-a.length)[0];if(w){PS.crQ={k:'real'};return pk(['"'+w+'"? Me conta mais 👀 É coisa do jogo ou da vida real?','Hmm, '+w+'… não manjo disso ainda 🤔 É do jogo? Se for, me fala o que tu quer fazer.'])}}
 PS.crQ={k:'menu'};return pk(['Não peguei 🤔 Tu quer uma dica, conversar ou criar um jogo?','Hmm, como assim? 😄 Quer dica, piada ou um jogo novo?'])}
function craudeApp(){show('sett');PS.cr=PS.cr||[{a:1,t:'Oi! Eu sou o Craude ✨ Pergunta algo ou pede "cria um jogo de…"'}];const H=V.sett;
 const chips=['cria um jogo de nave contra aliens','como ganhar dinheiro?','conta uma piada','quanto é 25 x 4','onde fica o pet shop?'];
 H.innerHTML=`<div class="crbox"><div class="bar"><button class="bk">‹</button>${ic.craude.replace('<svg','<svg style="width:28px;height:28px"')} Craude<span style="flex:1"></span><button class="nadd crclr" title="limpar">🧹</button></div><div class="crw"></div><div class="crc">${chips.map(c=>`<span>${c}</span>`).join('')}</div><div class="cri"><input placeholder="${T('Pergunta pro Craude…','Ask Craude…')}" maxlength="140"><button>➤</button></div></div>`;
 const w=H.querySelector('.crw'),inp=H.querySelector('input');
 const paint=()=>{w.innerHTML=PS.cr.map(m=>`<div class="crm ${m.a?'ai':'me'}">${m.a?m.t:esc(m.t)}</div>`).join('');w.scrollTop=w.scrollHeight};paint();
 const send=t=>{t=(t||'').trim();if(!t)return;PS.cr.push({a:0,t});const typing={a:1,t:'…'};PS.cr.push(typing);paint();inp.value='';api.sfx('tap');
  setTimeout(()=>{let r;try{r=craudeAns(t)}catch(e){r='Ops, deu um bug no meu cérebro 🤖'}typing.t=r;if(PS.cr.length>60)PS.cr.splice(0,PS.cr.length-60);saveP();if(cur==='sett'&&w.isConnected)paint()},500+Math.random()*500)};
 H.querySelector('.cri button').onclick=()=>send(inp.value);
 inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')send(inp.value);if(e.key==='Escape')inp.blur()};inp.onkeyup=e=>e.stopPropagation();inp.onpointerdown=e=>{e.stopPropagation();setTimeout(()=>inp.focus(),0)};
 H.querySelectorAll('.crc span').forEach(el=>el.onclick=()=>send(el.textContent));
 H.querySelector('.crclr').onclick=()=>{api.sfx('tap');PS.cr=[{a:1,t:'Conversa limpa ✨'}];saveP();paint()};
 H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()}}
function notesApp(id){show('sett');PS.notes=PS.notes||[];const H=V.sett;const N=PS.notes;
 if(id!==undefined)noteCur=id;
 if(noteCur===null){H.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Notas','Notes')}<span style="flex:1"></span><button class="nadd">✎</button></div><div class="scroll notes">${N.length?N.map((n,i)=>`<div class="nrow" data-i="${i}"><b>${esc((n.txt.split('\n')[0]||T('Nova nota','New note')).slice(0,40))}</b><small>${new Date(n.d).toLocaleDateString('pt-BR')} · ${esc(n.txt.split('\n').slice(1).join(' ').slice(0,50)||T('sem mais texto','no more text'))}</small></div>`).join(''):`<p class="bnone">${T('Nenhuma nota. Toque em ✎ pra escrever.','No notes. Tap ✎ to write.')}</p>`}</div>`;
  H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};
  H.querySelector('.nadd').onclick=()=>{api.sfx('tap');N.unshift({txt:'',d:Date.now()});saveP();notesApp(0)};
  H.querySelectorAll('.nrow').forEach(el=>el.onclick=()=>{api.sfx('tap');notesApp(+el.dataset.i)});return}
 const n=N[noteCur];if(!n){noteCur=null;notesApp();return}
 H.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Nota','Note')}<span style="flex:1"></span><button class="ndel">🗑</button></div><div class="notes ned"><textarea placeholder="${T('Escreva aqui…','Write here…')}">${esc(n.txt)}</textarea></div>`;
 const ta=H.querySelector('textarea');ta.oninput=()=>{n.txt=ta.value;n.d=Date.now();saveP()};ta.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')ta.blur()};ta.onkeyup=e=>e.stopPropagation();ta.onpointerdown=e=>{e.stopPropagation();setTimeout(()=>ta.focus(),0)};[30,150,400].forEach(d=>setTimeout(()=>{if(ta.isConnected&&document.activeElement!==ta)ta.focus()},d));
 H.querySelector('.bk').onclick=()=>{api.sfx('tap');if(!n.txt.trim()){N.splice(noteCur,1);saveP()}noteCur=null;notesApp()};
 H.querySelector('.ndel').onclick=()=>{api.sfx('tap');N.splice(noteCur,1);saveP();noteCur=null;notesApp()}}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// ---------- Agenda com alarme (Full) ----------
const pad2=n=>String(n).padStart(2,'0');
function agendaApp(){show('sett');PS.ag=PS.ag||[];const H=V.sett,A=PS.ag,now=Date.now();
 const d0=new Date(now+60*60000),dv=`${d0.getFullYear()}-${pad2(d0.getMonth()+1)}-${pad2(d0.getDate())}`,tv=`${pad2(d0.getHours())}:${pad2(d0.getMinutes())}`;
 const list=A.slice().sort((a,b)=>a.w-b.w);
 const fmt=w=>{const d=new Date(w),td=new Date();const same=d.toDateString()===td.toDateString(),tm=new Date(td.getTime()+864e5).toDateString()===d.toDateString();return(same?T('Hoje','Today'):tm?T('Amanhã','Tomorrow'):d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}))+' · '+pad2(d.getHours())+':'+pad2(d.getMinutes())};
 H.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Agenda','Calendar')}</div><div class="scroll agenda">
  <div class="agf"><input id="agT" placeholder="${T('O que? (ex: entregar pizza)','What? (e.g. deliver pizza)')}"><div class="agr"><input id="agD" type="date" value="${dv}"><input id="agH" type="time" value="${tv}"></div>
  <div class="bq"><span data-q="1">+1 min</span><span data-q="5">+5 min</span><span data-q="30">+30 min</span><span data-q="60">+1 h</span></div>
  <label class="agal"><input id="agA" type="checkbox" checked> ⏰ ${T('Tocar alarme','Ring alarm')}</label><button class="pbtn" id="agAdd">${T('Adicionar','Add')}</button></div>
  <div class="csec">${T('Próximos','Upcoming')}</div>${list.length?list.map(e=>`<div class="brow ${e.w<now?'past':''}" data-id="${e.id}"><div><b>${e.a?'⏰ ':''}${esc(e.t)}</b><small>${fmt(e.w)}${e.w<now?' · '+T('passou','past'):''}</small></div><span class="agx" data-x="${e.id}">✕</span></div>`).join(''):`<p class="bnone">${T('Nada marcado.','Nothing scheduled.')}</p>`}</div>`;
 const setIn=m=>{const d=new Date(Date.now()+m*60000);H.querySelector('#agD').value=`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;H.querySelector('#agH').value=`${pad2(d.getHours())}:${pad2(d.getMinutes())}`};
 H.querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{api.sfx('tap');setIn(+el.dataset.q)});
 H.querySelector('#agAdd').onclick=()=>{const t=H.querySelector('#agT').value.trim()||T('Lembrete','Reminder'),dd=H.querySelector('#agD').value,hh=H.querySelector('#agH').value;const w=new Date(dd+'T'+(hh||'00:00')).getTime();if(!w||isNaN(w)){toastMsg('⚠️',T('Data inválida.','Invalid date.'));return}
  A.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,w,a:H.querySelector('#agA').checked?1:0,f:w<=Date.now()?1:0});saveP();api.sfx('coin');toastMsg('📅',T('Marcado: ','Scheduled: ')+t+' · '+fmt(w));agendaApp()};
 H.querySelectorAll('[data-x]').forEach(el=>el.onclick=ev=>{ev.stopPropagation();api.sfx('tap');const i=A.findIndex(e=>e.id===el.dataset.x);if(i>=0)A.splice(i,1);saveP();agendaApp()});
 H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()}}
let ring=null;const ringEl=document.createElement('div');ringEl.className='ring hide';scr.appendChild(ringEl);
function ringShow(){if(!ring){ringEl.classList.add('hide');return}ringEl.classList.remove('hide');ringEl.innerHTML=`<div class="rt">${clock()}</div><div class="rb">⏰</div><b>${esc(ring.t)}</b><p>${T('Alarme da agenda','Calendar alarm')}</p><div class="rr"><button data-r="snz">${T('Soneca 5 min','Snooze 5 min')}</button><button data-r="stop">${T('Parar','Stop')}</button></div>`;
 ringEl.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(!ring)return;api.sfx('tap');const e=ring.e;if(b.dataset.r==='snz'&&e){e.w=Date.now()+5*60000;e.f=0;saveP();toastMsg('😴',T('Soneca: toca de novo em 5 min','Snooze: rings again in 5 min'))}ringStop()})}
function ringStop(){if(ring){clearInterval(ring.iv);clearTimeout(ring.to)}ring=null;ringEl.classList.add('hide');if(cur==='sett'&&V.sett.querySelector('.agenda'))agendaApp()}
function ringStart(e){if(ring)ringStop();ring={e,t:e.t,iv:setInterval(()=>{api.sfx('beep');setTimeout(()=>api.sfx('beep'),180);root.classList.toggle('buzz')},700),to:setTimeout(()=>ringStop(),120000)};ringShow();
 toastMsg('⏰',`<b>${esc(e.t)}</b><br>${open?T('Toque em Parar no celular','Tap Stop on the phone'):T('Abra o celular (G) pra parar o alarme','Open the phone (G) to stop the alarm')}`)}
if(FULLP)setInterval(()=>{if(!PS.ag)return;const now=Date.now();for(const e of PS.ag){if(!e.f&&e.w<=now){e.f=1;saveP();if(e.a)ringStart(e);else toastMsg('📅',T('Agora: ','Now: ')+esc(e.t))}}},1000);
// ---------- Banco Neon (Full): saldo, Pix, emprestimo sem juros, extrato ----------
const BRL=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
function bk(){const b=api.bank?api.bank():null;if(b){b.debt=b.debt|0;b.h=b.h||[]}return b||{debt:0,h:[]}}
function bkLog(t,v){const b=bk();b.h.unshift({t,v:Math.round(v),d:Date.now()});if(b.h.length>40)b.h.length=40}
function pixKeys(){const L=[['👩',T('Mãe','Mom'),'98765-4321'],['🧑‍🎤','Kaique','@kaique_motos'],['🍕','Pizzaria Neon','pix@pizzarianeon.com']];
 if(PS.city)for(const c of cityContacts())L.push([c.icon,c.name,c.num]);return L}
const RNDN=['Marcos V.','Juliana S.','Tiago R.','Bia M.','Carlos E.','Renata P.','Diego F.','Larissa C.','Pedro H.','Aline T.'];
let bkV='home',bkTo=null,bkHide=false;
function bankApp(v){if(v)bkV=v;show('sett');const b=bk(),bal=api.bal?api.bal():0,H=V.sett;
 const bar=t=>`<div class="bar"><button class="bk">‹</button>${t}</div>`;
 if(bkV==='home'){H.innerHTML=bar('Banco Neon')+`<div class="scroll bank"><div class="bcard"><small>${T('Saldo disponível','Available balance')}</small><b>${bkHide?'R$ ••••':BRL(bal)}</b><i class="eye">${bkHide?'🙈':'👁'}</i>${b.debt>0?`<small class="dv">${T('Empréstimo a pagar','Loan to pay')}: ${BRL(b.debt)} · ${T('sem juros','no interest')}</small>`:''}</div>
  <div class="bgrid"><div data-b="pix"><span>💠</span>Pix</div><div data-b="loan"><span>🤝</span>${T('Empréstimo','Loan')}</div><div data-b="ext"><span>🧾</span>${T('Extrato','Statement')}</div><div data-b="key"><span>🔑</span>${T('Minha chave','My key')}</div></div>
  <div class="csec">${T('Últimas','Latest')}</div>${(b.h.slice(0,4).map(bkRow).join(''))||`<p class="bnone">${T('Nenhuma movimentação ainda.','No transactions yet.')}</p>`}</div>`;
  H.querySelector('.eye').onclick=()=>{bkHide=!bkHide;api.sfx('tap');bankApp()};
  H.querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>{api.sfx('tap');const k=el.dataset.b;if(k==='key'){toastMsg('🔑',T('Sua chave Pix: seu celular. Cola com quem quiser kkk','Your Pix key: your phone number.'));return}bankApp(k)});
  H.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};return}
 const back=()=>{api.sfx('tap');bankApp('home')};
 if(bkV==='pix'){H.innerHTML=bar('Pix')+`<div class="scroll bank"><div class="bfield"><input id="bkKey" placeholder="${T('CPF, celular, e-mail ou chave aleatória','Tax ID, phone, e-mail or random key')}"><button class="pbtn" id="bkGo">${T('Continuar','Next')}</button></div><div class="csec">${T('Seus contatos','Your contacts')}</div>${pixKeys().map((c,i)=>`<div class="ct" data-i="${i}"><i class="av" style="background:#2a2a38;border-radius:50%">${c[0]}</i><div><b>${c[1]}</b><small>${T('Chave','Key')}: ${c[2]}</small></div></div>`).join('')}${PS.city?'':`<p class="bnone">${T('Ative "Todos os contatos da cidade" em Ajustes pra mandar Pix pros vizinhos e lojas.','Turn on "All city contacts" in Settings to Pix neighbors and stores.')}</p>`}</div>`;
  H.querySelectorAll('.ct').forEach(el=>el.onclick=()=>{bkTo=pixKeys()[+el.dataset.i];api.sfx('tap');bankApp('val')});
  H.querySelector('#bkGo').onclick=()=>{const k=H.querySelector('#bkKey').value.trim();if(k.length<3){toastMsg('⚠️',T('Digite uma chave Pix.','Type a Pix key.'));return}const kn=x=>nrm(String(x)).replace(/^@/,'').replace(/[^a-z0-9@.]/g,''),kk=kn(k),kd=k.replace(/\D/g,''),known=pixKeys().find(c=>kn(c[2])===kk||nrm(c[1])===nrm(k)||(kd.length>=8&&c[2].replace(/\D/g,'')===kd));if(known){bkTo=known;api.sfx('tap');bankApp('val');return}let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;bkTo=['👤',RNDN[h%RNDN.length],k];api.sfx('tap');bankApp('val')};
  H.querySelector('.bk').onclick=back;return}
 if(bkV==='val'){const c=bkTo;H.innerHTML=bar(T('Quanto?','How much?'))+`<div class="scroll bank"><div class="osv"><div style="font-size:46px">${c[0]}</div><b style="font:800 18px system-ui">${c[1]}</b><p>${T('Chave','Key')}: ${c[2]}</p><div class="bval">R$ <input id="bkV" type="number" min="1" step="1" placeholder="0"></div><p>${T('Saldo','Balance')}: ${BRL(bal)}</p><div class="bq">${[10,50,100,500].map(v=>`<span data-q="${v}">+${v}</span>`).join('')}</div><button class="pbtn" id="bkSend">${T('Enviar Pix','Send Pix')}</button></div></div>`;
  const inp=H.querySelector('#bkV');H.querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{inp.value=(+inp.value||0)+ +el.dataset.q;api.sfx('tap')});
  H.querySelector('#bkSend').onclick=()=>{const v=Math.floor(+inp.value||0);if(v<1){toastMsg('⚠️',T('Digite um valor.','Type an amount.'));return}if(v>(api.bal?api.bal():0)){toastMsg('💸',T('Saldo insuficiente.','Not enough balance.'));return}
   api.sfx('tap');const host=H.querySelector('.bank');loadScr(host,.05,900,()=>{if(!api.cash(-v)){toastMsg('💸',T('Saldo insuficiente.','Not enough balance.'));bankApp('home');return}bkLog('Pix → '+c[1],-v);bkDone(c,v)},`<b style="font:800 16px system-ui">${T('Enviando Pix…','Sending Pix…')}</b>`)};
  H.querySelector('.bk').onclick=()=>{api.sfx('tap');bankApp('pix')};return}
 if(bkV==='loan'){const lim=5000,free=Math.max(0,lim-b.debt);H.innerHTML=bar(T('Empréstimo','Loan'))+`<div class="scroll bank"><div class="osv"><div style="font-size:46px">🤝</div><b style="font:800 18px system-ui">${T('Empréstimo sem juros','Interest-free loan')}</b><p>${T('Você paga só o que pegou, quando quiser. Limite','You pay back only what you took, whenever. Limit')}: ${BRL(lim)}</p>
  <p>${T('Dívida atual','Current debt')}: <b>${BRL(b.debt)}</b> · ${T('Disponível','Available')}: <b>${BRL(free)}</b></p>
  <div class="bq">${[500,1000,2500,5000].map(v=>`<span data-l="${v}" class="${v>free?'off':''}">${BRL(v)}</span>`).join('')}</div>
  ${b.debt>0?`<div class="csec" style="align-self:stretch">${T('Pagar','Pay back')}</div><div class="bq">${[100,500,1000].filter(v=>v<b.debt).map(v=>`<span data-p="${v}">${BRL(v)}</span>`).join('')}<span data-p="${b.debt}">${T('Tudo','All')} (${BRL(b.debt)})</span></div>`:''}</div></div>`;
  H.querySelectorAll('[data-l]').forEach(el=>el.onclick=()=>{const v=+el.dataset.l;if(v>free){toastMsg('⚠️',T('Passa do seu limite de '+BRL(lim)+'.','Over your limit.'));return}api.sfx('tap');loadScr(H.querySelector('.bank'),.05,1200,()=>{api.cash(v);b.debt+=v;bkLog(T('Empréstimo recebido','Loan received'),v);toastMsg('🤝',T(BRL(v)+' na conta! Sem juros.',BRL(v)+' in your account! No interest.'));bankApp('loan')},`<b style="font:800 16px system-ui">${T('Analisando…','Checking…')}</b>`)});
  H.querySelectorAll('[data-p]').forEach(el=>el.onclick=()=>{const v=Math.min(b.debt,+el.dataset.p);if(!api.cash(-v)){toastMsg('💸',T('Saldo insuficiente.','Not enough balance.'));return}api.sfx('tap');b.debt-=v;bkLog(T('Pagamento do empréstimo','Loan payment'),-v);toastMsg('✅',b.debt?T('Pago! Falta '+BRL(b.debt)+'.','Paid! '+BRL(b.debt)+' left.'):T('Empréstimo quitado! 🎉','Loan paid off! 🎉'));bankApp('loan')});
  H.querySelector('.bk').onclick=back;return}
 if(bkV==='ext'){H.innerHTML=bar(T('Extrato','Statement'))+`<div class="scroll bank">${b.h.map(bkRow).join('')||`<p class="bnone">${T('Nenhuma movimentação ainda.','No transactions yet.')}</p>`}</div>`;H.querySelector('.bk').onclick=back;return}}
function bkRow(e){const dt=new Date(e.d);return`<div class="brow"><div><b>${e.t}</b><small>${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div><span class="${e.v<0?'neg':'pos'}">${e.v<0?'−':'+'} ${BRL(Math.abs(e.v))}</span></div>`}
function bkDone(c,v){const H=V.sett;H.innerHTML=`<div class="bar"><button class="bk">‹</button>Pix</div><div class="scroll bank"><div class="osv"><div class="bok">✓</div><b style="font:800 20px system-ui">${T('Pix enviado!','Pix sent!')}</b><p>${BRL(v)} → ${c[1]}</p><p style="opacity:.6;font-size:11px">ID E${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2,8).toUpperCase()}</p><button class="pbtn">${T('Voltar ao início','Back to home')}</button></div></div>`;
 const go=()=>{api.sfx('tap');bankApp('home')};H.querySelector('.bk').onclick=go;H.querySelector('.pbtn').onclick=go;
 const R={[T('Mãe','Mom')]:T('Mãe: Ué filho, pra que isso? Mas obrigada ❤️','Mom: Why, son? But thank you ❤️'),Kaique:T('Kaique: VALEU MANO 🔥 bora racha dps','Kaique: THANKS BRO 🔥 race later?')};
 setTimeout(()=>{const P=WCP[wcPer(c[1])],per=wcPer(c[1]),px=FULLP?wcPix(c[1]):null,vv=BRx(v),ret=px&&px.back>0;const t=FULLP&&P&&P!==WCP.gen?(per==='kq'?(ret?pk([`ué, me devolveu ${vv}? kkkk beleza, fico com eles 😎`,`caiu ${vv} aqui 🤝 tamo quites então`]):pk([`caiu ${vv} aqui 🤑 valeu parça`,`opa, ${vv}! valeu mano 🔥`])):per==='mae'?pk([`Recebi ${vv}, filho. Pra que isso? Mas obrigada ❤️`]):per==='loja'?`Pagamento de ${vv} recebido.`:pk([`Recebi ${vv}, obrigado! 🙏`,`Caiu ${vv} aqui, valeu! 😄`])):(R[c[1]]||c[1]+': '+[T('opa, valeu!!','oh, thanks!!'),T('?? quem é vc','?? who is this'),T('caiu aqui, obrigado 🙏','got it, thank you 🙏'),T('mandou errado? kkkk','wrong person? lol')][Math.random()*4|0]).replace(/^[^:]{1,40}: /,'');if(FULLP)wcPush(c[1],c[0],t,0);else toastMsg('💬',c[1]+': '+t)},2500)}
function weatherApp(){show('sett');const k=(net.env&&net.env.wx)||'sol',w=WXI[k];V.sett.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Clima','Weather')}</div><div class="scroll"><div class="osv" style="padding-top:30px"><div style="font-size:110px;line-height:1">${w[0]}</div><div style="font:900 30px system-ui;margin-top:10px">${w[1]}</div><p>Rota Neon · ${k==='sol'?'27°':k==='temporal'?'19°':'22°'}</p><p style="opacity:.7">${w[2]}</p></div></div>`;V.sett.querySelector('.bk').onclick=()=>{api.sfx('tap');home()}}
function wxChange(k){if(!FULLP)return;netTick();const w=WXI[k];if(k!=='sol'||net.lastWx&&net.lastWx!=='sol')toastMsg(w[0],w[1]+' — '+w[2]);net.lastWx=k;if(open&&cur==='sett'&&V.sett.querySelector('.osv')&&V.sett.innerText.includes(T('Clima','Weather')))weatherApp()}
// ================= mini-jogos do celular: Super Morube Dance (3D) e Super Fighters (2D) =================
let gm=null;const GSFX={jump:'lane',roll:'lane',coin:'coin',power:'nitro',smash:'smash',crash:'crash',bump:'smash'};const gsfx=n=>api.sfx(GSFX[n]||'tap');
function gBest(id,v){PS.best=PS.best||{};if(v!==undefined&&v>(PS.best[id]||0)){PS.best[id]=v;saveP()}return PS.best[id]||0}
function gameApp(id){show('gm');const D=id==='smd';
 V.gm.innerHTML=`<div class="gsurf ${D?'g3d':''}">${D?'':'<canvas class="gcv"></canvas>'}<div class="ghud"></div>${D?'':`<div class="gpad"><span data-k="L">◀</span><span data-k="R">▶</span><i></i><span data-k="X">⚡</span><span data-k="J">⤒</span></div>`}<div class="gmenu"></div><button class="gx">✕</button></div>`;
 const sf=V.gm.querySelector('.gsurf'),menu=V.gm.querySelector('.gmenu'),hud=V.gm.querySelector('.ghud');
 if(!gm||gm.id!==id){const o={best:gBest(id),sfx:gsfx,skin:PS.smdSel||'moru',over:(sc,why,cn)=>{gBest(id,sc);if(D&&cn){PS.smdC=(PS.smdC||0)+cn;saveP()}if(!D&&gm&&gm.obj.S.stage>(PS.sfMax||1)){PS.sfMax=gm.obj.S.stage;saveP()}later(()=>gOver(sc,why,cn),D?1300:500)}};gm={id,obj:D?makeRunner(o):makeFighters(o),last:performance.now(),playing:false}}window.__gm=gm;
 gm.playing=false;bgm(D?'md':'chip');scr.classList.toggle('camon',D);root.classList.toggle('camon',D);V.gm.style.background=D?'transparent':'';
 const title=D?`<div class="gt">SUPER<br><b>MORUBE</b><br>DANCE</div><p>${T('Corra, desvie e dance com o Moru!','Run, dodge and dance with Moru!')}</p><small>${T('← → trocar de faixa · ↑/Espaço pular (dá pra subir nas barreiras e nos bondinhos pelas rampas) · ↓ rolar · bateu de lado? o Sargento Pipoca vem atrás!','← → lanes · ↑/Space jump (land on barriers, ramps up to the trams) · ↓ roll · side bump = Sgt. Pipoca chases you!')}</small>`
  :`<div class="gt f">SUPER<br><b>FIGHTERS</b></div><p>${T('Bolt contra a Gosma, o Morcego Neon e o Espinhudo','Bolt vs Goo, Neon Bat and Spiky')}</p><small>${T('← → andar · ↑/Espaço pular (2x) · Shift/X dash · ↓ no ar = pisão · Z/F fogo (pegue o orbe vermelho)','← → move · ↑/Space jump (2x) · Shift/X dash · ↓ in air = stomp · Z/F fire (grab the red orb)')}</small>`;
 const showMenu=(html)=>{menu.innerHTML=html+`<div class="gbest">${T('Recorde','Best')}: ${gBest(id)}</div>${D?`<div class="gcoin">🪙 ${PS.smdC||0}</div>`:''}${!D&&(PS.sfMax||1)>1?`<div class="pbtn gcont">${T('Continuar da fase','Continue from stage')} ${PS.sfMax} · R$ 10</div>`:''}<div class="pbtn gplay">${D?T('JOGAR','PLAY'):(PS.sfMax||1)>1?T('Fase 1 (grátis)','Stage 1 (free)'):T('JOGAR','PLAY')}</div>${D?`<div class="gshopb">🐰 ${T('Personagens','Characters')}</div>`:''}`;menu.style.display='flex';menu.querySelector('.gplay').onclick=()=>gStart();const gc=menu.querySelector('.gcont');if(gc)gc.onclick=()=>{if(api.cash&&api.cash(-10)){toastMsg('💸',T('R$ 10 pagos (dinheiro do jogo). Bora da fase '+PS.sfMax+'!','$10 paid (game money). Stage '+PS.sfMax+'!'));gStart(PS.sfMax)}else{api.sfx('tap');toastMsg('😢',T('Sem R$ 10 na carteira do jogo','Not enough game money ($10)'))}};const sb=menu.querySelector('.gshopb');if(sb)sb.onclick=()=>{api.sfx('tap');shop()}};
 const shop=()=>{const own=PS.smdOwn||['moru'],sel=PS.smdSel||'moru',hex=n=>'#'+n.toString(16).padStart(6,'0');
  menu.innerHTML=`<div class="gt" style="font-size:22px">${T('PERSONAGENS','CHARACTERS')}</div><div class="gcoin">🪙 ${PS.smdC||0}</div><div class="gshop">${SKINS.map(k=>`<div class="gsk ${k.id===sel?'sel':''}" data-k="${k.id}"><i style="background:${hex(k.fur)};border-color:${hex(k.trim)}"></i><b>${k.n}${k.acc?' '+k.acc.map(a=>({crown:'👑',cape:'🦸',glasses:'🕶️',phones:'🎧',cap:'🧢'})[a]).join(''):''}</b><span class="${own.includes(k.id)?'own':''}">${k.id===sel?T('usando','using'):own.includes(k.id)?T('usar','use'):'🪙 '+k.p}</span></div>`).join('')}</div><div class="gshopb gback">‹ ${T('Voltar','Back')}</div>`;
  menu.querySelector('.gback').onclick=()=>{api.sfx('tap');gm.obj.skin(PS.smdSel||'moru');showMenu(title)};
  menu.querySelectorAll('.gsk').forEach(el=>el.onclick=()=>{const k=SKINS.find(x=>x.id===el.dataset.k);gm.obj.skin(k.id);
   if(own.includes(k.id)){PS.smdSel=k.id;saveP();api.sfx('tap');shop();return}
   if((PS.smdC||0)<k.p){api.sfx('tap');toastMsg('🪙',T('Faltam '+(k.p-(PS.smdC||0))+' moedas pro '+k.n+'. Tá vendo ele aí atrás? 👀','Need '+(k.p-(PS.smdC||0))+' more coins.'));return}
   PS.smdC-=k.p;PS.smdOwn=[...own,k.id];PS.smdSel=k.id;saveP();api.sfx('coin');toastMsg('🎉',T(k.n+' desbloqueado!',k.n+' unlocked!'));shop()})};
 const gStart=st=>{api.sfx('tap');menu.style.display='none';gm.obj.reset(D?undefined:st||1);gm.playing=true;gm.last=performance.now()};gm.start=gStart;gm.menu=showMenu;
 window.__gOver=null;function gOverF(sc,why,cn){if(cur!=='gm'||!gm)return;gm.playing=false;showMenu(`<div class="gt" style="font-size:${why==='dog'?24:34}px">${D?(why==='dog'?T('O SARGENTO PIPOCA TE PEGOU! 🐕','SGT. PIPOCA GOT YOU! 🐕'):T('BATEU!','CRASHED!')):T('FIM DE JOGO','GAME OVER')}</div><p style="font-size:22px;font-weight:900">${sc} ${T('pontos','points')}</p>${D&&cn?`<p>+${cn} 🪙</p>`:''}${!D?`<p style="color:#8ff9ff">${T('Fase mais alta salva','Highest stage saved')}: ${PS.sfMax||1}</p>`:''}`)}gm.over=gOverF;
 showMenu(title);V.gm.querySelector('.gx').onclick=()=>{api.sfx('tap');home()};
 // toque/arraste
 let sw=null;sf.onpointerdown=e=>{if(e.target.closest('.gmenu,.gpad,.gx'))return;sw={x:e.clientX,y:e.clientY}};
 sf.onpointerup=e=>{if(!sw||!gm.playing)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.max(Math.abs(dx),Math.abs(dy))<14){gm.obj.input('J');return}gm.obj.input(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'J'))};
 V.gm.querySelectorAll('.gpad span').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.stopPropagation();if(k==='L'||k==='R')gm.obj.keys.add(k);else gm.obj.input(k)};b.onpointerup=b.onpointerleave=()=>{if(k==='L'||k==='R')gm.obj.keys.delete(k)}});
 // laco do jogo 2D (o 3D e desenhado pelo renderer do jogo, via mini())
 const cv=V.gm.querySelector('.gcv');let lastH='';
 const loop=()=>{if(cur!=='gm'||!gm||gm.id!==id)return;const now=performance.now(),dt=Math.min(.05,(now-gm.last)/1000);gm.last=now;
  if(!D){const r=sf.getBoundingClientRect(),k=(devicePixelRatio||1)*(fit.rk||1)*1.0,w=Math.round(r.width*k),h=Math.round(r.height*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(gm.playing)gm.obj.update(dt);else gm.obj.update(0);gm.obj.draw(cv.getContext('2d'),w,h)}
  const S=gm.obj.S;const hh=gm.playing?(D?`<b>${S.score}</b><span>🪙 ${S.notes}</span><span>${Math.round(S.speed*.72)*5} km/h</span>${S.dance>0?`<span class="gd">🪩 ${T('MODO DANÇA','DANCE MODE')} x2</span>`:''}${S.mag>0?`<span class="gd">🧲 ${Math.ceil(S.mag)}</span>`:''}${S.chase>0&&S.alive?`<span class="gd" style="background:linear-gradient(90deg,#1d3a8a,#ff2b4a)">🐕 ${T('O Sargento Pipoca tá na tua cola!','Sgt. Pipoca is on your tail!')}</span>`:''}`:`<b>${S.score}</b><span>${'❤️'.repeat(Math.max(0,S.hp))}</span><span>💎 ${S.gems}</span><span>${T('Fase','Stage')} ${S.stage}</span>${S.combo>1?`<span class="gd">COMBO x${Math.min(8,S.combo)}</span>`:''}${S.fire>0?'<span class="gd">🔥</span>':''}${S.msgT>0?`<div class="gmsg">${S.msg}</div>`:''}`):'';
  if(hh!==lastH){hud.innerHTML=hh;lastH=hh}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function gOver(sc,why,cn){if(gm&&gm.over)gm.over(sc,why,cn)}
function miniFrame(){if(!open||state!=='on'||cur!=='gm'||!gm||(gm.id!=='smd'&&gm.id!=='mra'))return null;const now=performance.now(),dt=Math.min(.05,(now-(gm.l3||now))/1000);gm.l3=now;gm.obj.update(gm.playing?dt:dt);const el=V.gm.querySelector('.gsurf');if(!el)return null;return{rect:el.getBoundingClientRect(),scene:gm.obj.scene,cam:gm.obj.cam}}
function gKey(e,down){if(!open||cur!=='gm'||!gm)return false;if(gm.arc)return blkKey(e,down);if(gm.mra){const a={arrowleft:'L',a:'L',arrowright:'R',d:'R',arrowup:'U',w:'U',arrowdown:'D',s:'D',' ':'OK',enter:'OK'}[e.key.toLowerCase()];if(!a)return false;if(!gm.playing){if(down&&a==='OK'&&!e.repeat)gm.start();return true}gm.obj.key(a,down,e.repeat);return true}const k=e.key.toLowerCase(),M={arrowleft:'L',a:'L',arrowright:'R',d:'R',arrowup:'J',w:'J',' ':'J',arrowdown:'D',s:'D',shift:'X',x:'X',z:'F',f:'F',enter:'ENTER'},a=M[k];if(!a)return false;
 if(!down){if(a==='L'||a==='R')gm.obj.keys&&gm.obj.keys.delete(a);return true}
 if(!gm.playing){if((a==='J'||a==='ENTER')&&!e.repeat&&gm.start)gm.start();return true}
 if(e.repeat)return true;if(gm.id==='sfg'&&(a==='L'||a==='R')){gm.obj.keys.add(a);return true}if(a!=='ENTER')gm.obj.input(a);return true}

// ---------- abrir / fechar ----------
function toggle(){
 open=!open;root.classList.toggle('hidden',!open);
 if(open){fit();if(FULLP&&(PS.bat??100)<1){clearT();state='dead';show('off');V.off.innerHTML=deadH()}else if(state==='off'||state==='crash'||state==='dead'){boot()}else if(state==='on'&&cur==='off')home();else if(upd&&cur!=='sett')osView('dl');if(open)toast.classList.add('hide')}
 else{qOpen(false);if(state==='booting'){clearT();state='off';show('off')}else if(state==='on'&&cur!=='incall'&&cur!=='home'&&!upd){clearT();home()}}
 return open}
setInterval(()=>{const t=q('.tm');if(t)t.textContent=clock();if(cur==='home'){const c=V.home.querySelector('.clock');if(c)c.textContent=clock()}for(const p of posts)p.ago+=1},60000);
function igCompose(){composeSheet({title:T('Novo post','New post'),ph:T('No que você está pensando? (dá pra postar só texto)','What\'s on your mind? (text only is fine)'),max:220,photo:true,photoOn:false,btn:T('Postar','Post'),
 onPost:(t,img)=>netOp(img?40:1,img?900:350,null,ok=>{if(!ok){toastMsg('📵',T('Post não enviado: ','Post not sent: ')+(whyOff()||T('sem internet','no internet')));return}addPost({kind:img?'photo':'text',u:'você',img,t:t||'📸',quiet:1});api.sfx('coin');if(cur==='ig')renderFeed()})})}
// ================= GRA 7: Galeria (salva sozinha), video na Camera, Neons (videos curtos) e tela cheia =================
const GDB={db:null,list:[],ready:null};window.__gal=GDB;
function gdb(){if(GDB.ready)return GDB.ready;GDB.ready=new Promise(res=>{try{const r=indexedDB.open('rotaNeonGaleria',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'id'});
 r.onsuccess=()=>{GDB.db=r.result;try{const q2=GDB.db.transaction('m').objectStore('m').getAll();q2.onsuccess=()=>{const got=q2.result||[];Promise.all(got.map(x=>x.srcGz?ugzB(x.srcGz).then(b=>b.text()).then(t=>{x.src=t;delete x.srcGz}).catch(()=>{}):0)).then(()=>{GDB.list=got.concat(GDB.list.filter(x=>x._new)).sort((a,b)=>b.t-a.t);res(GDB.list);setTimeout(galMigrate,4000)})};q2.onerror=()=>res(GDB.list)}catch(e){res(GDB.list)}};r.onerror=()=>res(GDB.list)}catch(e){res(GDB.list)}});return GDB.ready}
function galAdd(it){it.id=it.id||('g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));it.t=it.t||Date.now();it._new=1;GDB.list.unshift(it);
 gdb().then(()=>galPut(it));
 // pede pro navegador nao apagar sozinho (sem janela de "salvar como")
 if(!PS.persist&&navigator.storage&&navigator.storage.persist){PS.persist=1;saveP();navigator.storage.persist().catch(()=>{})}return it}
function galDel(id){GDB.list=GDB.list.filter(x=>x.id!==id);if(galU.has(id)){URL.revokeObjectURL(galU.get(id));galU.delete(id)}gdb().then(()=>{try{GDB.db.transaction('m','readwrite').objectStore('m').delete(id)}catch(e){}})}
// guardar pequeno: foto vira AVIF (ou WebP se o navegador nao fizer AVIF) + miniatura; tudo com gzip por cima, a nao ser que o gzip aumente 1 MB ou mais
const GZMAX=1048576,gzB=b=>new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(),ugzB=(b,type)=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob().then(r=>type?new Blob([r],{type}):r);
function imgOf(u){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=u})}
async function reenc(u){const im=await imgOf(u),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);let d=c.toDataURL('image/avif',.6);if(!d.startsWith('data:image/avif'))d=c.toDataURL('image/webp',.82);if(!d.startsWith('data:image/webp')&&!d.startsWith('data:image/avif'))return null;return d.length<u.length?d:null}
async function thumbOf(u){const im=await imgOf(u),w=220,h=Math.round(220*im.height/im.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);const d=c.toDataURL('image/webp',.7);return d.startsWith('data:image/webp')?d:c.toDataURL('image/jpeg',.7)}
async function galPack(it){const o={...it};delete o._new;delete o._ub;delete o._raw;const CS=!!window.CompressionStream;
 if(o.k==='photo'&&typeof o.src==='string'){if(!o.enc){try{const nu=await reenc(o.src);if(nu){it.src=o.src=nu}it.th=o.th=await thumbOf(o.src)}catch(e){}it.enc=o.enc=1}
  if(CS){const b=new Blob([o.src]),g=await gzB(b);if(g.size<b.size+GZMAX){o.srcGz=g;delete o.src}}}
 else if(o.k==='video'&&o.blob&&!o.gz&&CS){const g=await gzB(o.blob);if(g.size<o.blob.size+GZMAX){o.type=o.blob.type;o.blob=g;o.gz=1}}
 return o}
async function galPut(it){try{const o=await galPack(it);if(!GDB.list.includes(it))return;await new Promise(ok=>{const t=GDB.db.transaction('m','readwrite');t.objectStore('m').put(o);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
// fotos e videos antigos: comprime em segundo plano, um por vez
let galMig=0;async function galMigrate(){if(galMig||!window.CompressionStream)return;galMig=1;for(const it of GDB.list.slice()){if((it.k==='photo'&&!it.enc)||(it.k==='video'&&it.blob&&!it.gz&&!it._mg)){it._mg=1;await galPut(it);await new Promise(r=>setTimeout(r,300))}}galMig=0}
const galU=new Map();function gURL(it){if(!it)return'';if(it.k==='photo')return it.src;if(!it.blob)return'';if(galU.has(it.id))return galU.get(it.id);
 if(it.gz){if(!it._ub)it._ub=ugzB(it.blob,it.type).then(b=>{const u=URL.createObjectURL(b);galU.set(it.id,u);document.querySelectorAll('[data-gu="'+it.id+'"]').forEach(e=>{e.src=u;if(e.play)e.play().catch(()=>{})});return u});return''}
 galU.set(it.id,URL.createObjectURL(it.blob));return galU.get(it.id)}
const gURLa=it=>{const u=gURL(it);return u?Promise.resolve(u):it&&it._ub?it._ub:Promise.resolve('')};
const galGet=id=>GDB.list.find(x=>x.id===id);
const fmtD=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// ---------- tela cheia: cobre a tela inteira (o notch some); na TV aparece so o video, adaptado ----------
let fsEl=null;
function fsSet(el,land){if(fsEl){fsEl.classList.remove('fsx','fsl');fsEl.style.width=fsEl.style.height=''}root.classList.toggle('fs',!!el);fsEl=el||null;
 if(el){el.classList.add('fsx');if(land){el.classList.add('fsl');el.style.width=scr.offsetHeight+'px';el.style.height=scr.offsetWidth+'px'}}mirDirty()}
function fsSrc(){if(!fsEl||!fsEl.isConnected||!open)return null;return fsEl.querySelector('video,canvas')}
function fsBtn(host,land){const b=document.createElement('button');b.className='fsb';b.textContent='⛶';b.title=T('Tela cheia','Fullscreen');b.onclick=e=>{e.stopPropagation();api.sfx('tap');fsSet(fsEl===host?null:host,land)};host.appendChild(b);return b}
function drawContain(g,W,H,el){const vw=el.videoWidth||el.width,vh=el.videoHeight||el.height;g.fillStyle='#000';g.fillRect(0,0,W,H);if(!vw||!vh||(el.tagName==='VIDEO'&&el.readyState<2))return;
 // fundo desfocado (barato) + imagem inteira no meio, sem esticar
 const bl=MIR.fsb||(MIR.fsb=document.createElement('canvas'));bl.width=24;bl.height=Math.max(2,Math.round(24*H/W));const bg=bl.getContext('2d'),kc=Math.max(bl.width/vw,bl.height/vh);try{bg.drawImage(el,(bl.width-vw*kc)/2,(bl.height-vh*kc)/2,vw*kc,vh*kc);g.globalAlpha=.55;g.imageSmoothingEnabled=true;g.drawImage(bl,0,0,W,H);g.globalAlpha=1;
 const k=Math.min(W/vw,H/vh);g.drawImage(el,(W-vw*k)/2,(H-vh*k)/2,vw*k,vh*k)}catch(e){}}
// ---------- gravacao de video da Camera (sem audio), ate 3 min, 1040p (585x1040) 60 fps ----------
let REC=null;
// qualidade estilo Android (p = altura do video em pe, 9:16). 1440p ate 2 min, 4K so 30 fps ate 1 min, FHD+ ate 120 fps
const VQ=[['SD',480],['HD',720],['FHD',1040],['FHD+',1100],['1440p',1440],['4K',2160]];
const vqMax=k=>k==='4K'?60000:k==='1440p'?120000:180000,vqFps=k=>k==='4K'?[30]:k==='FHD+'?[30,60,120]:[30,60];
function vqCur(){const q=VQ.find(x=>x[0]===PS.vq)||VQ[2],fs=vqFps(q[0]);let f=+PS.vf||60;if(!fs.includes(f))f=fs.filter(x=>x<=f).pop()||fs[0];return{k:q[0],h:q[1],w:Math.round(q[1]*9/16/2)*2,f,max:vqMax(q[0])}}
function recStart(){if(REC||!window.MediaRecorder)return false;const Q=vqCur(),c=document.createElement('canvas');c.width=Q.w;c.height=Q.h;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,Q.w,Q.h);let st;try{st=c.captureStream(Q.f)}catch(e){return false}
 const mt=['video/webm;codecs=av01','video/webm;codecs=av1','video/mp4;codecs=av01','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
 const bps=Math.round(Math.max(8e5,Math.min(4e7,Q.w*Q.h*Q.f*(/av0?1/.test(mt)?.075:.12))));let mr;try{mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:bps}:{})}catch(e){return false}
 const R={c,g,mr,ch:[],t0:performance.now(),th:null,mt:mt||'video/webm',fr:0,fps:Q.f,max:Q.max,lastD:0};mr.ondataavailable=e=>{if(e.data&&e.data.size)R.ch.push(e.data)};try{mr.start(400)}catch(e){return false}REC=R;return true}
function recStop(cb){const R=REC;if(!R)return;REC=null;if(!R.th)try{R.th=R.c.toDataURL('image/jpeg',.7)}catch(e){}const dur=(performance.now()-R.t0)/1000;R.mr.onstop=()=>{const blob=new Blob(R.ch,{type:R.mt.split(';')[0]});if(!blob.size){cb&&cb(null);return}const it=galAdd({k:'video',blob,th:R.th||'',dur});cb&&cb(it)};try{R.mr.stop()}catch(e){cb&&cb(null)}}
function recCv(){if(!REC)return null;const now=performance.now(),e=now-REC.t0;if(e>REC.max&&REC.onMax){const f=REC.onMax;REC.onMax=null;setTimeout(f,0)}if(now-REC.lastD<1000/REC.fps-1.5)return null;REC.lastD=now;if(!REC.th&&REC.fr>8)REC.th=REC.c.toDataURL('image/jpeg',.7);REC.fr++;return REC.c}
// ---------- app Galeria ----------
let galSel=null,galDelT=0;
function galApp(sel){show('gal');galSel=sel||null;V.gal.innerHTML=`<div class="bar">${sel?`<button class="bk">‹</button>`:''}${T('Galeria','Gallery')}</div><div class="scroll gsc"><div class="glo">…</div></div>`;
 const bk=V.gal.querySelector('.bk');if(bk)bk.onclick=()=>{api.sfx('tap');galApp()};
 gdb().then(()=>{if(cur!=='gal'||galSel!==(sel||null))return;const L=GDB.list,H=V.gal.querySelector('.gsc');
  if(sel){const it=galGet(sel);if(!it){galApp();return}const dt=new Date(it.t);
   H.innerHTML=`<div class="gview">${it.k==='video'?`<video data-gu="${it.id}" src="${gURL(it)}" autoplay loop playsinline muted></video>`:`<img src="${gURL(it)}" alt="">`}</div>
    <div class="gact">${it.k==='video'?`<div class="pbtn gneon">✨ ${T('Postar como Neon','Post as Neon')}</div>`:`<div class="pbtn gpost">📷 ${T('Postar no InstaCraude','Post to InstaCraude')}</div>`}<div class="pbtn f gexp">⬇ ${T('Exportar','Export')}</div><div class="pbtn f gdel">🗑 ${T('Apagar','Delete')}</div></div>
    <p class="gnote">${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}${it.k==='video'?' · '+fmtD(it.dur):''} · 💾 ${T('salvo no celular, não some quando fecha o jogo','saved on the phone, stays after closing the game')}</p>`;
   const vd=H.querySelector('.gview');if(it.k==='video'){fsBtn(vd,false);const vv=vd.querySelector('video');vv.muted=true;vv.play().catch(()=>{})}
   const gn=H.querySelector('.gneon');if(gn)gn.onclick=()=>{api.sfx('tap');neonCompose(it)};
   const gp=H.querySelector('.gpost');if(gp)gp.onclick=()=>{api.sfx('tap');composeSheet({title:T('Novo post','New post'),ph:T('Legenda (opcional)','Caption (optional)'),max:140,btn:T('Postar','Post'),onPost:t=>netOp(40,900,null,ok=>{if(!ok){toastMsg('📵',T('Não postou: ','Not posted: ')+(whyOff()||T('sem internet','no internet')));return}addPost({kind:'photo',u:'você',img:it.src,t:t||'📸',quiet:1});api.sfx('coin');toastMsg('📷',T('Postado no InstaCraude!','Posted to InstaCraude!'))})});const ta=sheet&&sheet.querySelector('textarea');if(ta)ta.value=' ';setTimeout(()=>{if(ta){ta.value=''}},0)};
   H.querySelector('.gexp').onclick=async()=>{api.sfx('tap');const a=document.createElement('a');a.href=await gURLa(it);const mt=it.k==='video'?(it.type||(it.blob&&it.blob.type)||''):String(it.src||'').slice(5,20);a.download='rota-neon-'+it.id+(it.k==='video'?(mt.includes('mp4')?'.mp4':'.webm'):mt.includes('avif')?'.avif':mt.includes('webp')?'.webp':'.jpg');document.body.appendChild(a);a.click();a.remove()};
   const del=H.querySelector('.gdel'),inN=(PS.neons||[]).some(n=>n.id===it.id);del.onclick=()=>{api.sfx('tap');if(performance.now()-galDelT>2500){galDelT=performance.now();del.textContent=inN?T('⚠️ Isso apaga dos Neons também · toca de novo','⚠️ This also deletes it from Neons · tap again'):T('Toca de novo pra apagar','Tap again to delete');return}galDelT=0;galDel(it.id);if(inN){PS.neons=PS.neons.filter(n=>n.id!==it.id);saveP();for(const a of['ig','mo'])neonPosts.delete('n'+it.id+a)}toastMsg('🗑',T('Apagado da Galeria','Deleted from Gallery'));galApp()};return}
  H.innerHTML=L.length?`<div class="ggrid">${L.map(it=>`<div class="gi" data-g="${it.id}">${it.th||it.src?`<img src="${it.th||it.src}" alt="">`:'<i>🎬</i>'}${it.k==='video'?`<span>▶ ${fmtD(it.dur)}</span>`:''}</div>`).join('')}</div><p class="gnote">💾 ${T('Tudo que tu fotografa ou grava na Câmera fica salvo aqui sozinho, sem pedir.','Everything you shoot is saved here automatically.')}</p>`
   :`<div class="osv" style="padding-top:60px"><div style="font-size:70px">🖼️</div><b style="font:800 18px system-ui">${T('Nada aqui ainda','Nothing here yet')}</b><p>${T('Tira foto ou grava vídeo na Câmera: salva aqui sozinho.','Take a photo or record a video in the Camera: it saves here automatically.')}</p></div>`;
  H.querySelectorAll('.gi').forEach(el=>el.onclick=()=>{api.sfx('tap');galApp(el.dataset.g)})})}
// ---------- Neons: videos curtos em pe (InstaCraude e Morube) ----------
// [usuario, emoji, legenda, cor1, cor2, falas, movimento]
const NEO=()=>[
 ['dona.cida','🐈','meu gato sentado na janela olhando a chuva faz 2 horas','#6a7a9a','#1a2238',['ele não pisca','2 horas assim','pensando na vida','eu também queria ser ele'],'cat'],
 ['bruno.drift','🚗','drift na orla às 3 da manhã (não tentem isso)','#ff3ec8','#1a0630',['segura…','SEGURAAA','👏👏👏','meu pneu era novo'],'drift'],
 ['ju.neon','💃','dancinha nova do Moru, quem consegue?','#b56cff','#ff3ec8',['passo 1: braço','passo 2: orelha','passo 3: gira','agora tu!'],'dance'],
 ['rafa_da_orla','🍕','pizza da Pizzaria Neon em 15 segundos','#ff8a3c','#3a0a0a',['massa','molho','queijo infinito','nota 1000'],'spin'],
 ['tiãozinho22','😱','o atendente da conveniência NÃO piscou o vídeo todo','#1fd3c8','#05121f',['olha o olho','nada','NADA','ele é humano?'],'shake'],
 ['gabi.surf','🌊','pôr do sol na Ilha dos Jardins 🌴','#ffb35a','#ff3e8a',['respira','olha essa cor','paz','volto amanhã'],'float'],
 ['pri.night','🎧','sessão de synthwave na laje','#3cf0ff','#2a0a4a',['bpm 110','baixo grave','sobe o volume','🌃'],'beat'],
 ['maré.mansa','🐶','meu cachorro tentando pegar o próprio rabo','#c8894a','#2a1a0a',['quase','QUASE','desistiu','amanhã ele consegue'],'spin'],
 ['lulu.palms','💸','como eu gasto 100 reais em 1 dia na cidade','#7dff5c','#0a2a12',['café R$12','gasolina R$50','pizza R$30','sobrou R$8 kkkk'],'bounce'],
 ['kaique_motos','🏍️','quem chegar primeiro na ilha leva a moto 🏁','#ff2b4a','#14062a',['3','2','1','VAIIII'],'drift']];
const neonPosts=new Map();
function neonPost(key,u,cap,style){if(!neonPosts.has(key)){const p={u,t:cap,style:style||'ig',kind:'neon'};p.cm=FULLP&&PT()?(brain(p,cap)||[]).map(([u2,t2])=>({u:u2,t:t2})):[];neonPosts.set(key,p)}return neonPosts.get(key)}
const neonViews=n=>Math.floor(260*Math.pow(1+(Date.now()-n.t0)/60000,1.95)*(1+(hsh(n.id)%7)*.1));
function neonFrame(g,d,t){const W=360,H=640,[u,em,cap,c1,c2,L,mv]=d;const gr=g.createLinearGradient(0,0,W*.4,H);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.globalAlpha=.18;for(let i=0;i<14;i++){const x=(hsh(u+i)%W+t*(20+i*3))%(W+40)-20,y=(hsh(cap+i)%H+Math.sin(t+i)*30);g.fillStyle=i%2?'#fff':c1;g.beginPath();g.arc(x,y,4+i%5*3,0,7);g.fill()}g.globalAlpha=1;
 const b=Math.abs(Math.sin(t*Math.PI*1.8));let x=W/2,y=H*.45,s=1,r=0;
 if(mv==='bounce'||mv==='beat'){y-=b*60;s=1+(mv==='beat'?b*.25:0)}else if(mv==='spin')r=t*2.5;else if(mv==='shake'){x+=Math.sin(t*40)*6;s=1+Math.min(.6,t*.05)}else if(mv==='float'){y+=Math.sin(t*1.2)*22}else if(mv==='drift'){x=W/2+Math.sin(t*1.6)*110;r=Math.cos(t*1.6)*.6;g.fillStyle='rgba(255,255,255,.25)';for(let i=1;i<6;i++){g.beginPath();g.arc(x-Math.sin(t*1.6-i*.15)*30*i,y+40+i*6,10+i*7,0,7);g.fill()}}else if(mv==='dance'){r=Math.sin(t*6)*.35;y-=b*30}
 else if(mv==='cat'){s=1+Math.sin(t*.8)*.03;g.fillStyle='rgba(160,200,255,.35)';for(let i=0;i<40;i++){const rx=(i*53)%W,ry=((i*97)+t*240)%H;g.fillRect(rx,ry,2,14)}}
 g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.font='150px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=24;g.fillText(em,0,0);g.restore();
 const li=L[Math.floor(t/2.2)%L.length];g.font='900 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(li,W/2,H*.73);g.fillStyle='#fff';g.fillText(li,W/2,H*.73)}
let neonApp_=null;
function neonList(app){const mine=(PS.neons||[]).filter(n=>n.app==='both'||n.app===app).slice().reverse().map(n=>({mine:n}));const npc=NEO().map((d,i)=>({d,i})).sort((a,b)=>hsh(a.d[2]+moSeed+app)-hsh(b.d[2]+moSeed+app));
 const out=[];let k=0;for(const x of npc){if(k<mine.length&&out.length%2===0)out.push(mine[k++]);out.push(x)}while(k<mine.length)out.push(mine[k++]);return out}
function neonApp(app,idx){show('neon');bgm('dance');const L=neonList(app);idx=((idx||0)%L.length+L.length)%L.length;const it=L[idx];neonApp_={app,idx};
 const nm=app==='mo'?'Morube':'InstaCraude';let key,u,cap,views,vid=null;
 if(it.mine){const n=it.mine;key='n'+n.id;u='você';cap=n.cap||'✨';views=neonViews(n)}else{key='npc'+it.i;u=it.d[0];cap=it.d[2];views=5000+hsh(cap)%900000}
 const p=neonPost(key+app,u,cap,app==='mo'?'mo':'ig');const lk=Math.floor(views*.09)+(likeSet.has(p)?1:0);
 V.neon.innerHTML=`<div class="nv"><div class="nvid"></div><div class="ntop"><button class="bk">‹</button><b>Neons</b><small>${nm}</small></div>
  <div class="nside"><span class="nl ${likeSet.has(p)?'liked':''}">${likeSet.has(p)?'♥':'♡'}<small>${fmtN(lk)}</small></span><span class="nc">💬<small>${(p.cm||[]).length}</small></span><span class="nvw">👁<small>${fmtN(views)}</small></span><span class="nup">▲</span><span class="ndn">▼</span></div>
  <div class="ncap"><img class="av" src="${avatar(u)}" alt=""><div><b>@${u}</b><br>${esc(cap)}</div></div></div>`;
 const nv=V.neon.querySelector('.nv'),box=V.neon.querySelector('.nvid');fsBtn(nv,false);if(fsEl&&fsEl!==nv&&!fsEl.isConnected){fsEl=null}if(root.classList.contains('fs'))fsSet(nv,false);
 if(it.mine){const g=galGet(it.mine.id);if(g&&g.blob){vid=document.createElement('video');vid.dataset.gu=g.id;vid.src=gURL(g);vid.autoplay=true;vid.loop=true;vid.muted=true;vid.playsInline=true;box.appendChild(vid);vid.play().catch(()=>{})}else box.innerHTML=`<div class="nmiss">🎬<br>${T('Esse vídeo foi apagado da Galeria','This video was deleted from the Gallery')}</div>`}
 else{const c=document.createElement('canvas');c.width=360;c.height=640;box.appendChild(c);const g=c.getContext('2d'),t0=performance.now();const step=()=>{if(cur!=='neon'||!c.isConnected)return;neonFrame(g,it.d,(performance.now()-t0)/1000);requestAnimationFrame(step)};step()}
 V.neon.querySelector('.bk').onclick=()=>{api.sfx('tap');neonBack()};
 V.neon.querySelector('.nl').onclick=()=>{if(likeSet.has(p))likeSet.delete(p);else likeSet.add(p);api.sfx('tap');neonApp(app,idx)};
 V.neon.querySelector('.nc').onclick=()=>{api.sfx('tap');openCm(p)};p.onClose=()=>{const s=V.neon.querySelector('.nc small');if(s)s.textContent=(p.cm||[]).length};
 V.neon.querySelector('.nup').onclick=()=>{api.sfx('tap');neonApp(app,idx-1)};V.neon.querySelector('.ndn').onclick=()=>{api.sfx('tap');neonApp(app,idx+1)};
 let sy=null;box.onpointerdown=e=>{sy=e.clientY};box.onpointerup=e=>{if(sy===null)return;const dy=e.clientY-sy;sy=null;if(Math.abs(dy)>40){api.sfx('tap');neonApp(app,idx+(dy<0?1:-1))}};
 let wt=0;nv.onwheel=e=>{const n=performance.now();if(n-wt<450||Math.abs(e.deltaY)<20)return;wt=n;neonApp(app,idx+(e.deltaY>0?1:-1))}}
function neonBack(){const a=neonApp_&&neonApp_.app;fsSet(null);if(a==='mo')morube();else insta()}
function neonCompose(it){composeSheet({title:T('Novo Neon ✨','New Neon ✨'),ph:T('Legenda do Neon (ex: fugindo da polícia kkkk)','Neon caption'),max:90,btn:T('✨ Postar Neon','✨ Post Neon'),kinds:[['both','InstaCraude + Morube'],['ig','InstaCraude'],['mo','Morube']],
 onPost:(t,_,k)=>{toastMsg('⬆',T('Enviando Neon…','Uploading Neon…'));netOp(Math.max(5,Math.round((it.blob?it.blob.size:3e6)/1e6*8)),2600,null,ok=>{if(!ok){toastMsg('📵',T('Neon não enviado: ','Neon not sent: ')+(whyOff()||T('sem internet','no internet')));return}
  PS.neons=PS.neons||[];const n={id:it.id,cap:t,app:k,t0:Date.now()};PS.neons.push(n);saveP();api.sfx('coin');
  toastMsg('✨',T('Neon postado'+(k==='both'?' no InstaCraude e no Morube':k==='mo'?' no Morube':' no InstaCraude')+'! 🚀','Neon posted! 🚀'));
  for(const a of k==='both'?['ig','mo']:[k]){const p=neonPost('n'+n.id+a,'você',t||'✨',a==='mo'?'mo':'ig');p.cm=[];const R=t?brain(p,t):null;deliver(p,R&&R.length?R:[[others(),pick(T(['que vídeo massa 🔥','faz mais!!','kkkkkk','primeiro!'],['great video 🔥','more!!','lol','first!']))]],4500)}})}})}
// ================= App Rota Neon (tudo num app so) + Blocos Neon + Rota Neon Browser =================
const uidS=(v,k)=>String(v||'').replace(/id="([^"]+)"/g,'id="$1'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1'+k+')');
function rnApp(cfg){show('sett');PS.rn=PS.rn||{nt:1,eco:0};
 if(cfg){V.sett.innerHTML=`<div class="bar"><button class="bk">‹</button>${T('Ajustes do Rota Neon','Rota Neon settings')}</div><div class="scroll rnw"><div class="rnrow"><span>🔔 ${T('Notificações','Notifications')}</span><b class="rnsw ${PS.rn.nt?'on':''}" data-k="nt"></b></div><div class="rnrow"><span>🍃 ${T('Modo econômico (gasta menos dados)','Data saver')}</span><b class="rnsw ${PS.rn.eco?'on':''}" data-k="eco"></b></div><div class="rnrow"><span>ℹ️ ${T('Versão','Version')}</span><small>GRA 7 Definitive Edition</small></div><div class="pbtn rnout">${T('Sair','Log out')}</div></div>`;
  V.sett.querySelector('.bk').onclick=()=>{api.sfx('tap');rnApp()};V.sett.querySelectorAll('.rnsw').forEach(b=>b.onclick=()=>{PS.rn[b.dataset.k]=PS.rn[b.dataset.k]?0:1;saveP();api.sfx('tap');rnApp(1)});
  V.sett.querySelector('.rnout').onclick=()=>{api.sfx('tap');home();toastMsg('👋',T('Você saiu do Rota Neon. Volta logo!','You logged out of Rota Neon.'))};return}
 const L=APPS.filter(a=>a[0]!=='game'&&a[0]!=='browser'&&works(a));
 V.sett.innerHTML=`<div class="bar rnbar"><button class="bk">‹</button><span class="rnlogo">ROTA <b>NEON</b></span><span class="igb rncfg">⚙</span></div><div class="scroll rnw"><div class="rnhero"><b>${T('A cidade inteira num app só','The whole city in one app')}</b><small>${T('Todos os apps do Rota Neon OS + Arcade Neon com o GRA pixelado','Every Rota Neon OS app + Neon Arcade with pixel GRA')}</small></div>
 <div class="rnsec">🕹️ ${T('Arcade Neon','Neon Arcade')} · ${ARCL().length} ${T('jogos','games')}</div><div class="rnarc">${ARCL().map(a=>`<div class="rnblk" data-g="${a.id}" style="border-color:${a.c1};box-shadow:0 0 12px ${a.c1}55"><i>${a.em}</i><div><b>${a.n}</b><small>${a.sub} · ${T('Recorde','Best')}: ${gBest(a.id)}</small></div><span class="pbtn">${T('Jogar','Play')}</span></div>`).join('')}</div>
 <div class="rngrid">${L.map(a=>`<div class="rnt" data-a="${a[0]}"><i>${uidS(ic[a[0]],'_rn')}</i><span>${nm(a)}</span></div>`).join('')}<div class="rnt" data-a="browser"><i>${uidS(ic.browser,'_rn')}</i><span>Browser</span></div></div></div>`;
 V.sett.querySelector('.bk').onclick=()=>{api.sfx('tap');home()};V.sett.querySelector('.rncfg').onclick=()=>{api.sfx('tap');rnApp(1)};V.sett.querySelectorAll('.rnblk').forEach(el=>el.onclick=()=>{api.sfx('tap');el.dataset.g==='mra'?mraApp():arcApp(el.dataset.g)});
 V.sett.querySelectorAll('.rnt').forEach(el=>el.onclick=()=>{api.sfx('tap');openApp(el.dataset.a)})}
const BLKA={id:'blk',n:'Blocos Neon',em:'🧱',sub:'Quebra-cabeça de blocos',c1:'#3cf0ff',c2:'#0a1a4a',mk:makeBlocks,m:'calm'};
const MRAA={id:'mra',n:'Travessia do Moru: Super Adventure',em:'🐰',sub:'3D, 2.5D, 4D ou 7D',c1:'#ffffff',c2:'#3a0a6a'};
const ARCL=()=>{const g=ARCADE.find(a=>a.id==='agra');return[g,MRAA,BLKA,...ARCADE.filter(a=>a.id!=='agra')]};
function blkApp(){arcApp('blk')}
function mraApp(){show('gm');bgm('md');scr.classList.add('camon');root.classList.add('camon');V.gm.style.background='transparent';
 V.gm.innerHTML=`<div class="gsurf g3d"><canvas class="mhud" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas><div class="gmenu"></div><button class="gx">✕</button></div>`;
 const sf=V.gm.querySelector('.gsurf'),menu=V.gm.querySelector('.gmenu'),hc=V.gm.querySelector('.mhud');PS.mra=PS.mra||{};
 const B=makeMoruAdv({mode:PS.mra.mode||'3d',best:gBest('mra'),sfx:gsfx,skin:PS.smdSel||'moru',over:sc=>{gBest('mra',sc);later(()=>{if(cur==='gm'&&gm&&gm.id==='mra'){gm.playing=false;showM(`<div class="gt" style="font-size:24px">${B.overText()}</div><p style="font-size:22px;font-weight:900">${sc} ${T('pontos','points')}</p>`)}},400)}});
 const showM=h=>{menu.innerHTML=h+`<div class="gbest">${T('Recorde','Best')}: ${gBest('mra')}</div><div class="pbtn gm3">🧊 ${T('Modo 3D','3D mode')}</div><div class="pbtn gm25">🎬 ${T('Modo 2.5D','2.5D mode')}</div><div class="pbtn gm4">🌀 ${T('Modo 4D','4D mode')}</div><div class="pbtn gm7">🚀 ${T('Modo 7D','7D mode')}</div>`;menu.style.display='flex';menu.querySelector('.gm3').onclick=()=>start('3d');menu.querySelector('.gm25').onclick=()=>start('25d');menu.querySelector('.gm4').onclick=()=>start('4d');menu.querySelector('.gm7').onclick=()=>start('7d')};
 const start=m=>{api.sfx('tap');m=m||PS.mra.mode||'3d';PS.mra.mode=m;saveP();menu.style.display='none';B.reset(m);gm.playing=true;gm.last=performance.now()};
 gm={id:'mra',mra:1,obj:B,last:performance.now(),playing:false,start};window.__gm=gm;
 showM(`<div class="gt">TRAVESSIA<br><b>DO MORU</b></div><p>SUPER ADVENTURE · ${T('escolhe o modo','pick a mode')}</p><small>${T('3D: atravessa as avenidas · 2.5D: pula carro e bondinho, agacha no carro neon · toque = pula, arrasta = direção','3D: cross the avenues · 2.5D: jump cars, duck neon cars')}</small>`);
 V.gm.querySelector('.gx').onclick=()=>{api.sfx('tap');rnApp()};
 let sw=null;sf.onpointerdown=e=>{if(e.target.closest('.gmenu,.gx'))return;sw={x:e.clientX,y:e.clientY}};
 sf.onpointerup=e=>{if(!sw||!gm.playing)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;let a='U';if(Math.max(Math.abs(dx),Math.abs(dy))>=14)a=Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U');B.key(a,true,false);if(a==='D')later(()=>B.key('D',false),550);else B.key(a,false)};
 const loop=()=>{if(cur!=='gm'||!gm||gm.id!=='mra')return;const r=sf.getBoundingClientRect(),k=(devicePixelRatio||1)*(fit.rk||1),w=Math.round(r.width*k),h=Math.round(r.height*k);if(hc.width!==w||hc.height!==h){hc.width=w;hc.height=h}
  const X=hc.getContext('2d');X.clearRect(0,0,w,h);if(gm.playing&&w&&h)B.hud(X,w,h,performance.now()/1000);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function arcApp(id){const A=ARCL().find(a=>a.id===id)||BLKA,BL=A.id==='blk';show('gm');bgm(A.m||'calm');scr.classList.remove('camon');root.classList.remove('camon');V.gm.style.background='';
 const pad=BL?'<span data-k="L">◀</span><span data-k="R">▶</span><span data-k="U">⟳</span><span data-k="D">▼</span><span data-k="OK">⤓</span><span data-k="X">⧉</span>':'<span data-k="L">◀</span><span data-k="R">▶</span><span data-k="U">▲</span><span data-k="D">▼</span><span data-k="OK">●</span><span data-k="X">✦</span>';
 V.gm.innerHTML=`<div class="gsurf"><canvas class="gcv"></canvas><div class="gpad bpad">${pad}</div><div class="gmenu"></div><button class="gx">✕</button></div>`;
 const sf=V.gm.querySelector('.gsurf'),menu=V.gm.querySelector('.gmenu'),cv=V.gm.querySelector('.gcv');
 const B=A.mk({sfx:gsfx,best:gBest(A.id),over:sc=>{gBest(A.id,sc);later(()=>{if(cur==='gm'&&gm&&gm.id===A.id){gm.playing=false;showM(`<div class="gt" style="font-size:26px">${B.overText?B.overText():T('FIM DE JOGO','GAME OVER')}</div><p style="font-size:22px;font-weight:900">${sc} ${T('pontos','points')}</p>`)}},700)}});
 const showM=h=>{menu.innerHTML=h+`<div class="gbest">${T('Recorde','Best')}: ${gBest(A.id)}</div><div class="pbtn gplay">${T('JOGAR','PLAY')}</div>`;menu.style.display='flex';menu.querySelector('.gplay').onclick=()=>start()};
 const start=()=>{api.sfx('tap');menu.style.display='none';B.reset();gm.playing=true;gm.last=performance.now()};
 gm={id:A.id,arc:1,obj:B,last:performance.now(),playing:false,start};window.__gm=gm;
 if(BL)showM(`<div class="gt" style="font-size:34px">BLOCOS<br><b>NEON</b></div><p>${T('Encaixa as peças e limpa as linhas!','Fit the pieces and clear lines!')}</p><small>${T('← → mover · ↑ girar · ↓ descer · Espaço largar · Shift guardar','← → move · ↑ rotate · ↓ soft drop · Space drop · Shift hold')}</small>`);
 else showM(`<div style="font-size:54px;line-height:1">${A.em}</div><div class="gt" style="font-size:30px;color:${A.c1}">${A.n.toUpperCase()}</div><p>${A.d}</p><small>${T('Setas/◀▶▲▼ · Espaço/● ação · Shift/✦ especial','Arrows · Space = action · Shift = special')}</small>`);
 V.gm.querySelector('.gx').onclick=()=>{api.sfx('tap');rnApp()};
 V.gm.querySelectorAll('.bpad span').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.stopPropagation();if(gm.playing)B.key(k,true,false)};b.onpointerup=b.onpointerleave=()=>{if(BL?k==='D':gm.playing)B.key(k,false)}});
 const loop=()=>{if(cur!=='gm'||!gm||gm.id!==A.id)return;const now=performance.now(),dt=Math.min(.05,(now-gm.last)/1000);gm.last=now;const r=sf.getBoundingClientRect(),k=(devicePixelRatio||1)*(fit.rk||1),w=Math.round(r.width*k),h=Math.round(r.height*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  if(gm.playing)B.update(dt);if(w&&h)B.draw(cv.getContext('2d'),w,h,now/1000);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function blkKey(e,down){const k=e.key.toLowerCase(),a={arrowleft:'L',a:'L',arrowright:'R',d:'R',arrowup:'U',w:'U',arrowdown:'D',s:'D',' ':'OK',enter:'OK',shift:'X',x:'X',z:'Z'}[k];if(!a)return false;
 if(!gm.playing){if(down&&a==='OK'&&!e.repeat)gm.start();return true}gm.obj.key(a,down,e.repeat);return true}
const SITES={'instacraude.com':()=>insta(),'morube.com':()=>morube(),'rotaneon.com':()=>rnApp(),'rotaneon.gov.br':()=>govNews()};
const GOVN=()=>T([['🐾','Prefeitura inaugura o Pet Neon na ilha','Petshop deixa montar o próprio bichinho quadradinho por quadradinho. Fila na porta desde cedo.'],['🌉','Ponte da ilha ganha iluminação nova','As faixas neon agora ficam acesas a noite toda. Motoristas aprovaram.'],['⛈️','Defesa Civil alerta para temporais','Em dia de temporal o sinal do celular cai. A dica é usar o Wi-Fi de casa.'],['🚓','Polícia reforça bloqueios nas saídas da cidade','Quem tenta fugir pelas bordas encontra barreira. Código 250 segue sendo boato, diz o delegado.'],['🍕','Pizzaria Neon contrata pizzaiolos','Quem assar 10 pizzas em casa ganha vaga. Liga 7770.'],['🎮','Neon Station esgota nas lojas','Console promete 4K, mas especialistas desconfiam. Fãs não ligam.'],['📈','Canal "Você Joga GRA" bomba no Morube','Gameplays de F1 fugindo da polícia somam milhões de views.'],['🏍️','Rachas na ilha preocupam moradores','Motoqueiro conhecido como Kaique seria o organizador, segundo vizinhos.']],[['🐾','City opens Pet Neon on the island','Build your own pet square by square.'],['🌉','Island bridge gets new lights','Neon strips now stay on all night.'],['⛈️','Storm warning','Phone signal drops in storms. Use home Wi-Fi.'],['🚓','Police reinforce city exits','Roadblocks on every edge.'],['🍕','Pizzaria Neon is hiring','Bake 10 pizzas at home and call 7770.'],['🎮','Neon Station sells out','Promises 4K. Experts doubt it.'],['📈','"Você Joga GRA" channel blows up','Millions of views.'],['🏍️','Island street races worry residents','Kaique is said to organize them.']]);
function govNews(){if(FULLP)useMB(2);const live=(typeof tleets!=='undefined'?tleets:[]).filter(p=>p.bot).slice(0,4).map(p=>['📰',T('Urgente','Breaking'),p.t]);
 brPage('rotaneon.gov.br',`<div class="gov"><div class="govh"><b>🏛️ ${T('Prefeitura de Rota Neon','Rota Neon City Hall')}</b><small>${T('Notícias oficiais','Official news')}</small></div>${live.concat(GOVN()).map(n=>`<div class="gn"><i>${n[0]}</i><div><b>${n[1]}</b><p>${n[2]}</p></div></div>`).join('')}</div>`)}
function brPage(url,html){show('sett');V.sett.innerHTML=`<div class="bar brbar"><button class="bk">‹</button><input class="burl" type="text" value="${url}" spellcheck="false"><span class="igb bgo">➜</span></div><div class="scroll brw">${html}</div>`;
 const u=V.sett.querySelector('.burl');V.sett.querySelector('.bk').onclick=()=>{api.sfx('tap');url?browserApp():home()};V.sett.querySelector('.bgo').onclick=()=>brGo(u.value);u.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')brGo(u.value)};
 V.sett.querySelectorAll('[data-u]').forEach(el=>el.onclick=()=>brGo(el.dataset.u))}
function brGo(v){api.sfx('tap');let s=String(v||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'');if(!s)return;
 if(FULLP&&spd()<.04){brPage(s,`<div class="brx"><i>📵</i><b>${T('Sem internet','No internet')}</b><p>${whyOff()||''}</p></div>`);return}
 if(SITES[s]){SITES[s]();return}
 if(/tlitter/.test(s)){brPage(s,`<div class="brx"><i>🐤</i><b>${T('Esse site não abre no navegador','This site does not open in the browser')}</b><p>${T('O Tlitter só funciona pelo app dele.','Tlitter only works in its own app.')}</p></div>`);return}
 const hits=Object.keys(SITES).filter(k=>k.includes(s.split('.')[0])||s.includes(k.split('.')[0].slice(0,4)));
 brPage(s,`<div class="brs"><small>${T('Resultados para','Results for')} "${s.replace(/[<>&"]/g,'')}"</small>${hits.length?hits.map(k=>`<div class="brr" data-u="${k}"><b>${k}</b><p>${({'instacraude.com':'InstaCraude — fotos, Neons e a galera da cidade','morube.com':'Morube — vídeos, reviews e gameplays','rotaneon.com':'Rota Neon — tudo da cidade num app só','rotaneon.gov.br':'Prefeitura — notícias oficiais'})[k]}</p></div>`).join(''):`<p class="brn">${T('Nada encontrado 🤷 Tenta instacraude.com, morube.com, rotaneon.com ou rotaneon.gov.br','Nothing found 🤷')}</p>`}</div>`)}
function browserApp(){brPage('',`<div class="brh"><div class="brlogo">Rota Neon <b>Browser</b></div><input class="bq" type="text" placeholder="${T('Pesquisar ou digitar site','Search or type a site')}" spellcheck="false"><div class="brq">${Object.keys(SITES).map(k=>`<div class="brc" data-u="${k}"><i>${uidS({'instacraude.com':ic.insta,'morube.com':ic.morube,'rotaneon.com':ic.game,'rotaneon.gov.br':'🏛️'}[k],'_br')}</i><span>${k}</span></div>`).join('')}</div></div>`);
 const q2=V.sett.querySelector('.bq');q2.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')brGo(q2.value)}}
if(FULLP)gdb();show('off');seed();theme();setTimeout(applyQ,0);
return{
 toggle,fit,get open(){return open},rk:()=>FULLP?(fit.rk||1):1,post:addPost,
 keyUp(e){gKey(e,false)},mini:miniFrame,weather:wxChange,
 key(e){if(!open)return false;if(gKey(e,true))return true;if(cur==='sett'&&V.sett._ck&&!e.repeat&&V.sett._ck(e))return true;const k=e.key;
  if(k==='Backspace'&&qOn()){qOpen(false);return true}
  if(k==='Backspace'&&fsEl&&!sheet){fsSet(null);api.sfx('tap');return true}
  if(k==='Backspace'&&cur==='neon'&&!sheet){api.sfx('tap');neonBack();return true}
  if(k==='Backspace'&&cur==='gal'&&galSel&&!sheet){api.sfx('tap');galApp();return true}
  if(cur==='neon'&&!sheet&&(k==='ArrowUp'||k==='ArrowDown')&&neonApp_){neonApp(neonApp_.app,neonApp_.idx+(k==='ArrowDown'?1:-1));return true}
  if(k==='Backspace'&&state==='on'&&!(cur==='calls'&&tab==='keys'&&num)){if(upd)return true;if(sheet){closeCm();return true}if(cur==='prof'){api.sfx('tap');if(profP)prof(profU);else insta();return true}if(cur==='incall'){hang(true);return true}if(cur==='mo'&&inVideo){clearT();morube();return true}if(cur!=='home'){clearT();api.sfx('tap');home()}return true}if(cur==='calls'&&tab==='keys'&&/^[0-9*#]$/.test(k)){press(k);return true}if(cur==='calls'&&k==='Backspace'){num=num.slice(0,-1);calls();return true}if(cur==='calls'&&k==='Enter'){dial(num);return true}return false},
 refresh(){if(open&&cur==='mo')morube()},
 hz:phz,mirror,tvLost,
 camRect(){if(!open||state!=='on'||cur!=='cam')return null;const v=V.cam.querySelector('.vf');return v?v.getBoundingClientRect():null},cam(){return{selfie:camSel,yaw:camLk[0],pitch:camLk[1]}},wantShot(){return !!shotCb},shot(img){const f=shotCb;shotCb=null;if(f)f(img)},
 kq(t){addPost({u:'kaique_motos',t,quiet:0})},kqWc(t){if(!FULLP)return;const c=wcC('Kaique','🏍️');wcPush('Kaique',c.ic,t,0)},modFoto(who,ic){who=String(who||'').toLowerCase().trim();if(!who)return;if(ic)FOTO[who]=String(ic);else delete FOTO[who];},wcMsg(n,ic,t){if(!FULLP)return;const c=wcC(n,ic);wcPush(n,c.ic,t,0)},recOn:()=>!!REC,recCv,recSize:()=>REC?[REC.c.width,REC.c.height]:null,recFps:()=>REC?REC.fps:0
};
}
