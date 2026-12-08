const { chromium } = require('playwright');
const fs = require('fs');
const logo = fs.readFileSync('public/logo-mark.svg', 'utf8');
const ads = [
  { file: 'fuite', kicker: 'Plomberie', title: 'Ça fuit&nbsp;?', body: 'Décris ta fuite en deux minutes. Jusqu’à trois plombiers de ta région te répondent sur ta page.' },
  { file: 'chauffage', kicker: 'Chauffage', title: 'Plus de chauffage&nbsp;?', body: 'Ta chaudière est en panne&nbsp;? Décris-la en deux minutes. Jusqu’à trois chauffagistes de ta région te répondent.' },
  { file: 'serrure', kicker: 'Serrurerie', title: 'Porte claquée&nbsp;?', body: 'Clés dedans, serrure bloquée&nbsp;? Décris-le en deux minutes. Jusqu’à trois serruriers de ta région te répondent.' },
];
const html = (a) => `<!doctype html><html><head><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;700&family=Unbounded:wght@700;800&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;background:#170F3B;color:#fff;font-family:'Hanken Grotesk';padding:96px 84px;display:flex;flex-direction:column}
.tag{align-self:flex-start;background:#FFCB3D;color:#170F3B;font-weight:700;font-size:34px;padding:12px 28px;border-radius:999px}
h1{font-family:Unbounded;font-weight:800;font-size:124px;line-height:1.02;margin-top:70px;letter-spacing:-2px}
p{font-size:46px;line-height:1.35;margin-top:48px;color:#E9E6FF}
.pills{display:flex;gap:16px;margin-top:44px;flex-wrap:wrap}.pill{border:3px solid #4B2EE3;background:#2A1A8F;font-weight:700;font-size:32px;padding:12px 26px;border-radius:999px}
.cta{margin-top:auto;align-self:flex-start;background:#FFCB3D;color:#170F3B;font-family:Unbounded;font-weight:700;font-size:44px;padding:30px 46px;border-radius:999px}
.foot{display:flex;justify-content:space-between;align-items:center;margin-top:56px}.brand{display:flex;align-items:center;gap:18px;font-family:Unbounded;font-weight:700;font-size:52px}.brand svg{height:64px;width:auto}.url{font-size:36px}
</style></head><body><span class="tag">${a.kicker}</span><h1>${a.title}</h1><p>${a.body}</p>
<div class="pills"><span class="pill">Gratuit pour toi</span><span class="pill">Ton numéro reste caché</span></div>
<span class="cta">Demander mes devis</span><div class="foot"><span class="brand">${logo.replace(/<\?xml[^>]*>/,'')}youseed</span><span class="url">youseed.eu</span></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const a of ads) { await p.setContent(html(a), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `docs/ads/2026-12_${a.file}.jpg`, type: 'jpeg', quality: 92 }); }
  await b.close();
})();
