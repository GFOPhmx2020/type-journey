// Dependency-free browser checks through Chrome's DevTools protocol.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const out = path.join(root, '.qa');
fs.mkdirSync(out, {recursive:true});
const delay = ms => new Promise(r=>setTimeout(r,ms));
let browser,server,ws;
(async()=>{
 server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const name=url.pathname.replace(/^\/preview\//,'') || 'index.html';
  if(!['index.html','style.css','app.js','core.js','favicon.svg','assets/prototype-1981.jpg','assets/glyph-manuscript.jpg','assets/team-1987.jpg'].includes(name)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','svg':'image/svg+xml','jpg':'image/jpeg'})[name.split('.').pop()]);
  res.end(fs.readFileSync(path.join(root,'docs',name)));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const profile=path.join(out,'chrome-'+Date.now());fs.mkdirSync(profile);
 browser=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 browser.on('error',e=>console.error(e.message));
 const portFile=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await delay(100);
 assert.ok(fs.existsSync(portFile),'Chrome debugging endpoint available');
 const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
 const targets=await (await fetch(`http://127.0.0.1:${port}/json`,{signal:AbortSignal.timeout(10000)})).json();
 ws=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 let id=0;const pending=new Map(),errors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);});
 function cdp(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
 async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
 const click=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
 const input=(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 async function screenshot(name){await evaluate('Promise.all(document.getAnimations().map(a=>a.finished))');const r=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
 await cdp('Page.enable');await cdp('Runtime.enable');
 await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:out});
 await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 const url=`http://127.0.0.1:${server.address().port}/preview/index.html`;
 await cdp('Page.navigate',{url});
 for(let i=0;i<50;i++){if(await evaluate('!!document.querySelector("#start")'))break;await delay(100);}
 assert.ok(await evaluate('!!document.querySelector("#start")'));
 assert.ok(await evaluate('!document.body.innerText.includes("数字互动作品") && !document.body.innerText.includes("科技史上的北京大学")'));
 await evaluate('Promise.all([...document.images].map(img=>img.decode()))');
 await screenshot('desktop-home');
 await evaluate('document.querySelector(".history-feature").scrollIntoView({behavior:"instant"})');await screenshot('desktop-history');
 await click('#archive-button');assert.equal(await evaluate('document.querySelectorAll("#dialog-body .archive-card").length'),5);
 assert.ok(!await evaluate('document.querySelector("#dialog-body").innerText.includes("通关后收集档案")'));
 await evaluate('Promise.all([...document.querySelectorAll("#dialog-body img")].map(img=>img.decode()))');
 await click('#dialog-body [data-photo="1"]');assert.ok(await evaluate('!!document.querySelector(".photo-large")'));await click('#close-dialog');
 await click('#start');assert.equal(await evaluate('document.querySelectorAll("[data-stage]:disabled").length'),4);
 await click('#print-type');assert.match(await evaluate('document.querySelector("#feedback").textContent'),/还差/);
 await evaluate('document.querySelector(\'[data-char="汉"]\').focus()');
 assert.equal(await evaluate('document.activeElement.dataset.char'),'汉');
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13});
 await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 assert.match(await evaluate('document.querySelector("#slots").textContent'),/汉/);
 for(const ch of '字之光')await click(`[data-char="${ch}"]`);
 await click('#print-type');assert.ok(await evaluate('!!document.querySelector("#next-stage")'));
 await screenshot('desktop-stage1');
 await click('#read-record');assert.equal(await evaluate('document.querySelector("#info-dialog").open'),true);await click('#close-dialog');
 await click('#next-stage');await click('[data-answer="1"]');assert.match(await evaluate('document.querySelector("#feedback").textContent'),/先把/);
 await input('#size-range','220');await click('[data-answer="0"]');assert.ok(!await evaluate('!!document.querySelector("#next-stage")'));
 await click('[data-answer="1"]');await click('#next-stage');
 await click('#check-lab');assert.match(await evaluate('document.querySelector("#feedback").textContent'),/参考带/);
 await input('#width-range','11');await click('#parameters');await click('#rasterize');await click('#check-lab');
 await evaluate('document.querySelector(".reconstruction").open=true');await evaluate('Promise.all([...document.images].map(img=>img.decode()))');
 assert.match(await evaluate('document.querySelector(".reconstruction").innerText'),/史实依据[\s\S]*互动简化/);
 await screenshot('desktop-stage3');await click('#next-stage');
 for(const i of [0,1,2,4,3])await click(`[data-flow="${i}"]`);
 await click('#check-flow');assert.match(await evaluate('document.querySelector("#feedback").textContent'),/不正确/);
 await click('#clear-flow');for(const i of [0,1,2,3,4])await click(`[data-flow="${i}"]`);
 await click('#check-flow');await click('#next-stage');
 await input('#paper-title','汉字走向光明');await click('#layout-modern');await click('#publish-paper');assert.equal(await evaluate('document.querySelector("#download-paper").disabled'),true);
 await click('[data-finale="1"]');await click('#publish-paper');assert.equal(await evaluate('document.querySelector("#download-paper").disabled'),false);
 const downloadDir=path.join(out,'download-'+Date.now());fs.mkdirSync(downloadDir);await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloadDir});
 await screenshot('desktop-finale');await click('#download-paper');
 const download=path.join(downloadDir,'字的旅程-互动纪念报纸.png');for(let i=0;i<50&&!fs.existsSync(download);i++)await delay(100);
 assert.ok(fs.existsSync(download));const png=fs.readFileSync(download);assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),1560);
 fs.copyFileSync(download,path.join(out,'字的旅程-互动纪念报纸.png'));
 await cdp('Page.reload');await delay(400);assert.equal(await evaluate('document.querySelector("#archive-count").textContent'),'5/5');
 await click('#start');assert.equal(await evaluate('document.querySelector("#paper-title").value'),'汉字走向光明');
 await click('#reset-button');await click('#cancel-reset');assert.equal(await evaluate('document.querySelector("#archive-count").textContent'),'5/5');
 await click('#sources-button');assert.equal(await evaluate('document.querySelectorAll("#dialog-body .source-list a").length'),4);await click('#close-dialog');
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 for(let i=0;i<5;i++){
  await click(`[data-stage="${i}"]`);await evaluate('document.querySelector(".reconstruction").open=true');
  await evaluate('Promise.all([...document.images].map(img=>img.decode()))');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'),`mobile overflow stage ${i}`);
  if(i===2){await evaluate('document.querySelector(".history-photo").scrollIntoView({behavior:"instant"})');await screenshot('mobile-history');}
 }
 await screenshot('mobile-finale');await click('#home');await screenshot('mobile-home');
 assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".reveal")).animationName'),'none');
 await click('#reset-button');await click('#confirm-reset');assert.equal(await evaluate('document.querySelector("#archive-count").textContent'),'0/5');
 await evaluate(`localStorage.setItem('type-journey-v1','broken-json')`);await cdp('Page.reload');await delay(300);assert.ok(await evaluate('!!document.querySelector("#start")'));
 await cdp('Page.navigate',{url:require('node:url').pathToFileURL(path.join(root,'docs/index.html')).href});await delay(400);
 assert.ok(await evaluate('!!document.querySelector("#start")'),'direct local HTML opens');await click('#start');assert.ok(await evaluate('!!document.querySelector("#print-type")'));
 assert.deepEqual(errors,[]);
 const report={passed:true,checked:['public-facing labels','three historical images load','photo enlargement from archive','all archives readable before play','per-stage history versus simplification','five-stage completion','keyboard Enter selection','wrong-answer feedback and locking','history dialog','PNG 1200x1560 export','reload persistence','reset confirmation','malformed save recovery','390px mobile all stages','reduced motion','subpath deployment assets','direct local HTML entry','no runtime exceptions'],screenshots:fs.readdirSync(out).filter(x=>x.endsWith('.png'))};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 await cdp('Browser.close');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{if(ws)ws.close();if(browser)browser.kill();if(server)server.close();});
