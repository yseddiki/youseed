const { chromium } = require('playwright');
const fs=require('fs');
const [,, url, dir, depth, clickText] = process.argv;
(async()=>{
 fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'fr-BE'});
 const p=await ctx.newPage();
 await p.goto('http://localhost:4173'+url,{waitUntil:'networkidle'}); await p.waitForTimeout(2000);
 let n=0; const shot=async(rep=1)=>{ const f=`${dir}/${String(n).padStart(4,'0')}.jpg`; await p.screenshot({path:f,type:'jpeg',quality:88}); n++; for(let i=1;i<rep;i++){fs.copyFileSync(f,`${dir}/${String(n).padStart(4,'0')}.jpg`);n++;} };
 await shot(40);
 if (clickText){ await p.locator('label').filter({hasText: clickText}).first().click(); await p.waitForTimeout(1200); await shot(45); }
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);
 const target=Math.min(H-844, +depth||2400);
 const steps=Math.round(target/12);
 for(let i=1;i<=steps;i++){ const t=i/steps; const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2; await p.evaluate(v=>window.scrollTo(0,v),Math.round(e*target)); await shot(1); }
 await shot(45);
 await b.close(); console.log(dir,n,'frames');
})();
