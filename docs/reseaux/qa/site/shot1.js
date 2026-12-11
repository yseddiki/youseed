const { chromium } = require('playwright');
const fs=require('fs'); const lines=fs.readFileSync('statics.txt','utf8').trim().split('\n');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'fr-BE'});const p=await ctx.newPage();
for(const l of lines){const [id,url]=l.split('|');await p.goto('http://localhost:4173'+url,{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:`st/${id}.png`});}
await b.close();})();
