const { chromium } = require('playwright');
const fs = require('fs');
const Q = JSON.parse(fs.readFileSync('questions.json','utf8'));
const logo = fs.readFileSync('logo-mark.svg','utf8').replace('role="img"','');
const logoLight = logo.replace('#4B2EE3','#FFFFFF').replace('#170F3B','#FFFFFF');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function html(q, W, H) {
  const dark = q.who === 'pro';
  const bg = dark ? '#172A8C' : '#F4F6F9';
  const ink = dark ? '#FFFFFF' : '#0F1B2D';
  const soft = dark ? 'rgba(255,255,255,.78)' : '#3B4A5F';
  const gridc = dark ? 'rgba(255,255,255,.07)' : 'rgba(35,64,200,.08)';
  const card = dark ? 'rgba(255,255,255,.08)' : '#FFFFFF';
  const border = dark ? 'rgba(255,255,255,.22)' : 'rgba(15,27,45,.14)';
  const tall = H > 1500;
  const qsize = (q.q.length > 42 ? 84 : 96) + (tall?12:0);
  const L = ['A','B','C','D'];
  const opts = q.opts.length ? q.opts.map((o,i)=>`<div class="opt"><span class="k">${L[i]}</span><span>${esc(o)}</span></div>`).join('')
    : `<div class="free"><span>💬</span>${esc(q.free)}</div>` + (q.hint?`<div class="chips">${q.hint.map(h=>`<span class="chip">${esc(h)}</span>`).join('')}</div>`:'');
  const ask = q.opts.length ? 'Réponds en commentaire : A, B, C ou D' : (q.who==='pro' ? 'Répondez en commentaire' : 'Réponds en commentaire');
  const ask2 = q.who==='pro' && q.opts.length ? 'Répondez en commentaire : A, B, C ou D' : ask;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:100 900;font-stretch:62% 125%;src:url(archivo-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+20AC}
@font-face{font-family:A;font-weight:100 900;font-stretch:62% 125%;src:url(archivo-latin-ext.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;background:${bg};color:${ink};font-family:A,sans-serif;position:relative;overflow:hidden;
background-image:linear-gradient(${gridc} 1px,transparent 1px),linear-gradient(90deg,${gridc} 1px,transparent 1px);background-size:36px 36px}
.wrap{position:absolute;inset:${tall?'150px 80px 150px':'80px 80px 80px'};display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:28px;letter-spacing:.01em}
.tag{border:2px solid ${ink};border-radius:8px;padding:10px 18px}
.num{color:${soft};font-variant-numeric:tabular-nums}
.kick{margin-top:${tall?90:56}px;font-weight:700;font-size:30px;color:${dark?'#FFD23F':'#2340C8'};text-transform:none}
h1{margin-top:18px;font-weight:800;font-stretch:118%;font-size:${qsize}px;line-height:1.02;letter-spacing:-.025em;text-wrap:balance}
.nl{margin-top:22px;font-size:30px;color:${soft};font-style:italic}
.opts{margin-top:${tall?70:44}px;display:grid;gap:16px}
.opt{display:flex;align-items:center;gap:22px;background:${card};border:1.5px solid ${border};border-radius:12px;padding:18px 22px;font-size:36px;font-weight:500}
.k{flex:none;width:56px;height:56px;border-radius:8px;background:#FFD23F;color:#0F1B2D;font-weight:800;font-stretch:118%;display:grid;place-items:center;font-size:32px}
.free{display:flex;align-items:center;gap:20px;background:${card};border:1.5px dashed ${border};border-radius:12px;padding:40px 28px;font-size:40px;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}.chip{border:1.5px solid ${border};border-radius:8px;padding:12px 18px;font-size:${q.n===12?44:30}px;font-weight:500;background:${card}}
.ask{margin-top:auto;display:inline-block;align-self:flex-start;background:#FFD23F;color:#0F1B2D;font-weight:800;font-size:32px;padding:16px 24px;border-radius:8px}
.foot{margin-top:34px;display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;align-items:center;gap:14px;font-weight:800;font-stretch:118%;font-size:40px;letter-spacing:-.02em}
.brand svg{width:56px;height:56px}
.url{font-size:28px;color:${soft}}
</style></head><body><div class="wrap">
<div class="top"><span class="tag">${esc(q.tag)}</span><span class="num">Q&amp;A ${q.n}/14</span></div>
<div class="kick">Question du jour</div>
<h1>${esc(q.q).replace(/ ([?:!;])/g,'\u00a0$1').replace(/(\S+-\S+)/g,'<span style="white-space:nowrap">$1</span>')}</h1>
<div class="nl">NL · ${esc(q.nl)}</div>
<div class="opts">${opts}</div>
<div class="ask">${esc(ask2)}</div>
<div class="foot"><div class="brand">${dark?logoLight:logo}<span>youseed</span></div><span class="url">youseed.eu</span></div>
</div></body></html>`;
}
(async()=>{
  const b = await chromium.launch(); const only = process.argv[2];
  for (const q of Q) {
    if (only && String(q.n)!==only) continue;
    for (const [W,H,suf] of [[1080,1350,'post'],[1080,1920,'short']]) {
      const f = `/home/claude/qa/q${q.n}_${suf}.html`; fs.writeFileSync(f, html(q,W,H));
      const p = await b.newPage({viewport:{width:W,height:H}});
      await p.goto('file://'+f); await p.evaluate(()=>document.fonts.ready);
      await p.screenshot({path:`out/qa${String(q.n).padStart(2,'0')}_${suf}.jpg`,type:'jpeg',quality:90}); await p.close();
    }
  }
  await b.close();
})();
