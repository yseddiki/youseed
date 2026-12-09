// usage: node frame_bg.js out.png W H screenX screenY screenW screenH dark "kicker" "title" "foot"
const { chromium } = require('playwright'); const fs=require('fs');
const [,,out,W,H,sx,sy,sw,sh,dark,kicker,title,foot]=process.argv;
const logo=fs.readFileSync('logo-mark.svg','utf8');
const d=dark==='1';
const bg=d?'#172A8C':'#F4F6F9', ink=d?'#fff':'#0F1B2D', soft=d?'rgba(255,255,255,.8)':'#3B4A5F', grid=d?'rgba(255,255,255,.07)':'rgba(35,64,200,.08)';
const L=d?logo.replace('#4B2EE3','#fff').replace('#170F3B','#fff'):logo;
const html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:A;font-weight:100 900;font-stretch:62% 125%;src:url(archivo-latin.woff2)}
@font-face{font-family:A;font-weight:100 900;font-stretch:62% 125%;src:url(archivo-latin-ext.woff2);unicode-range:U+0100-02AF}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;background:${bg};color:${ink};font-family:A;position:relative;overflow:hidden;
background-image:linear-gradient(${grid} 1px,transparent 1px),linear-gradient(90deg,${grid} 1px,transparent 1px);background-size:36px 36px}
.top{position:absolute;left:80px;right:80px;top:${+H>1500?110:70}px}
.k{display:inline-block;background:#FFD23F;color:#0F1B2D;font-weight:800;font-size:28px;padding:10px 18px;border-radius:8px}
h1{margin-top:22px;font-weight:800;font-stretch:118%;font-size:${title.length>40?64:76}px;line-height:1.02;letter-spacing:-.025em;text-wrap:balance}
.ph{position:absolute;left:${sx-16}px;top:${sy-16}px;width:${+sw+32}px;height:${+sh+32}px;border-radius:56px;background:#0F1B2D;box-shadow:0 30px 80px rgba(15,27,45,.35)}
.hole{position:absolute;left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px;border-radius:42px;background:#fff}
.foot{position:absolute;right:80px;top:${+H>1500?110:70}px;display:flex;align-items:center;gap:10px;font-weight:800;font-stretch:118%;font-size:32px}
.foot svg{width:44px;height:44px}
.f2{position:absolute;left:80px;bottom:40px;font-size:28px;color:${soft};font-weight:600}
</style><div class=ph></div><div class=hole></div>
<div class=top><span class=k>${kicker}</span><h1>${title.replace(/ ([?:!;])/g,'\u00a0$1').replace(/(\S+-\S+)/g,'<span style="white-space:nowrap">$1</span>')}</h1></div><div class=foot>${L}<span>youseed</span></div>${foot?`<div class=f2>${foot}</div>`:''}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+W,height:+H}});
fs.writeFileSync('/tmp/bg.html',html.replace(/url\(archivo/g,'url(file:///home/claude/qa/archivo'));
await p.goto('file:///tmp/bg.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out});await b.close();})();
