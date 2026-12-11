/* Original educational diagrams; no historic machine or algorithm is reproduced. */
(() => {
  'use strict';
  const G = window.TypeJourney;
  const KEY = 'type-journey-v1';
  const $ = (s, parent = document) => parent.querySelector(s);
  const main = $('#main');
  let state;
  try { state = G.restore(localStorage.getItem(KEY)); } catch { state = G.restore(null); }
  let stage = -1;
  let feedbackText = '';
  const titles = ['字盘寻字', '放大之后', '数字字形', '点亮照排', '我的报纸'];
  const sources = [
    { id: 'S01', title: '北京大学王选计算机研究所 · 发展历程', url: 'https://www.wict.pku.edu.cn/gywm/fzlc/index.htm', note: '工程背景、阶段性成果、华光系列及推广年表。' },
    { id: 'S02', title: '王选：“当代毕昇”与文化自信', url: 'https://www.icst.pku.edu.cn/xwgg/xwdt/2023/1201844icst1364697.htm', note: '研究所官网文章；轮廓与参数、协作科研、1987年日报输出及胶片图注。' },
    { id: 'S03', title: '北京大学档案馆 · 传承王选精神，再创时代辉煌', url: 'https://www.dag.pku.edu.cn/new_new_details/892.html', note: '科研旧址、早期研究、团队与技术路线。' },
    { id: 'S06', title: '王选院士的光辉一生', url: 'https://news.pku.edu.cn/info/7921/3164251.htm', note: '北大新闻网2006年转载科印网；辅助核对1979年底片输出，非一手技术论文。' }
  ];
  const records = [
    { date: '1974—1976', title: '一项国家工程，一条新的路线', body: '“748工程”于1974年8月立项，包含汉字情报检索、汉字精密照排、汉字通信三个子项目。1975年，王选开始相关调研与方案研究。1976年，字形压缩及快速复原试验成功，北大取得精密照排系统研制任务。', more: '当时已有其他照排路线。团队选择跨越第二代光学机械式、第三代阴极射线管式照排，直接研制第四代激光照排。陈堃銶是技术骨干和科研参与者；成果来自王选主持的团队与协作单位。', refs: [0,2] },
    { date: '技术难题', title: '不只是“能显示”，还要“印得好”', body: '大量汉字、字体、字号与高分辨率输出，带来存储和运算压力。王选团队研究字形信息的压缩与快速复原，兼顾保存、再现质量与输出速度。', more: '字的边缘越细腻，需要处理的信息通常越多。如何把有限的存储和运算能力用好，是让汉字走向高质量出版的一道门槛。', refs: [0,1] },
    { date: '研究突破', title: '轮廓之外，还有参数与复原', body: '团队用轮廓与参数描述字形，压缩信息，并通过软硬件协同实现高速复原。参数参与控制笔画特征。压缩信息仍需还原为供输出使用的点阵。', more: '从初期的折线轮廓到后来的曲线形式，字形描述不断完善。手稿上的坐标、数字与修改痕迹，让我们看见一个印刷汉字背后的细致工作。', refs: [0,1,3] },
    { date: '1979—1981', title: '从报版底片，到样书与样机', body: '1979年7月27日，系统输出报纸底片；样张名为《汉字信息处理》。1980年排出《伍豪之剑》样书，即用国产激光照排系统排出的第一本汉字图书。1981年，华光I型原理性样机通过部级鉴定。', more: '从一张底片到一本书，再到样机通过鉴定，每一步都意味着新的进展。底片还需要走过后续制版与印刷环节，文字才能抵达读者手中。', refs: [0,3] },
    { date: '1987—今天', title: '让文字更自由地流动', body: '1987年5月22日，《经济日报》用计算机屏幕组版、激光照排系统整版输出中文日报。1988年，其印刷厂卖掉铅字、废除铅排。这不是全国在同一天完成的转换。', more: '今天重新认识这项成果，是为了看见便捷出版背后的基础研究、工程协作与长期推广。保留文化的表达，也需要不断更新表达所依靠的技术。', refs: [0,1] }
  ];
  const photos = [
    { file:'prototype-1981.jpg', title:'1981 · 原理性样机', caption:'汉字激光照排系统原理性样机通过部级鉴定。', alt:'原理性样机工作场景，工作人员坐在终端前，右侧为汉字信息处理样张', date:'1981年' },
    { file:'glyph-manuscript.jpg', title:'字模背后的手稿', caption:'王选查改汉字字模信息的手稿。', alt:'字形网格坐标与密集数字记录，上面保留着手写标注和修改痕迹', date:'原图注未注明年代' },
    { file:'team-1987.jpg', title:'1987 · 机房里的合影', caption:'北大旧图书馆内计算机所机房，王选、陈堃銶与学生们在一起。', alt:'王选、陈堃銶与学生在机房合影，前景是显示终端和键盘', date:'1987年7月4日' }
  ];
  const reconstruction = [
    ['铅字的字面与纸上印迹互为镜像；寻找并组合实体字块，是手工排字的基本操作。','字盘只保留少量汉字，布局、点击操作与“汉字之光”任务为方便体验而设计。没有复原真实字架分类、字号字模、拣字工具、锁版或印刷动作。'],
    ['大量汉字、字体字号与高分辨率带来存储和输出压力。高分辨率点阵本身也能清晰印刷。','左侧把一张低分辨率字图放大，右侧使用设备自带字体按当前尺寸重绘。它们便于观察清晰度差异，并非当年字库、两代设备或原系统性能的对比。'],
    ['轮廓与参数描述、字形信息压缩、高速复原及软硬件协同，是实际研究的重要内容；字形信息仍需复原为输出点阵。','“工”字的矩形、开关与9—13参考带，只用来演示笔画控制和点阵复原。没有实现原系统的压缩编码、参数格式或专用芯片，也不测量其压缩率和速度。'],
    ['字形信息参与页面输出；照排生成报版底片，之后还有制版与印刷。1979年的底片、1980年的样书与1981年的鉴定是不同阶段。','五张卡片压缩了复杂流程，表达逻辑关系，不表示所有硬件严格串行工作。胶片处理、制版和印刷设备未展开；画面不是某一型号的控制面板或接线图。'],
    ['1987年5月22日《经济日报》实现屏幕组版、激光照排整版输出中文日报，1988年其印刷厂废除铅排。','标题编辑、两种报纸版式及PNG下载是今天的交互方式。导出的报纸是个人纪念版，不是1979年样张、1987年《经济日报》原版，也不是历史出版软件的复刻。']
  ];
  const references = ids => ids.map(i => `<a href="${sources[i].url}" target="_blank" rel="noopener noreferrer">${sources[i].id}</a>`).join(' · ');
  function photoHTML(i) {
    const p=photos[i];
    return `<figure class="history-photo"><button class="photo-open" data-photo="${i}" aria-label="放大查看：${p.title}"><img src="./assets/${p.file}" alt="${p.alt}" loading="lazy"></button><figcaption><strong>${p.date}</strong><span>${p.caption}</span><a href="${sources[1].url}" target="_blank" rel="noopener noreferrer">图源：北京大学王选计算机研究所</a></figcaption></figure>`;
  }
  function reconstructionHTML(i) {
    return `<details class="reconstruction"><summary>当年与现在</summary><dl><dt>史实依据</dt><dd>${reconstruction[i][0]}</dd><dt>互动简化</dt><dd>${reconstruction[i][1]}</dd></dl><p class="fine">历史依据：${references(records[i].refs)}</p></details>`;
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-photo]');if(!b)return;
    const p=photos[Number(b.dataset.photo)];
    openDialog(p.title,`<img class="photo-large" src="./assets/${p.file}" alt="${p.alt}"><p>${p.date}。${p.caption}</p><p class="fine">图源：<a href="${sources[1].url}" target="_blank" rel="noopener noreferrer">北京大学王选计算机研究所</a>。保留原图内容与色彩。</p>`);
  });
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); $('#save-status').textContent = '进度已保存在此浏览器'; }
    catch { $('#save-status').textContent = '浏览器未允许保存；本次体验仍可继续'; }
    $('#archive-count').textContent = `${state.done}/5`;
  }
  function openDialog(title, html) {
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = html;
    $('#info-dialog').showModal();
  }
  function recordHTML(i) {
    const r = records[i];
    return `<article class="archive-card"><div class="date">${r.date}</div><h3>${r.title}</h3><p>${r.body}</p><p>${r.more}</p>${i>=2?photoHTML([1,0,2][i-2]):''}${reconstructionHTML(i)}<p class="fine">资料：${references(r.refs)}</p></article>`;
  }
  function showArchives() {
    openDialog('历史档案', records.map((r,i)=>recordHTML(i)).join(''));
  }
  function showSources() {
    openDialog('资料与图像来源', `<ol class="source-list">${sources.map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">[${s.id}] ${s.title}</a><p class="fine">${s.note}</p></li>`).join('')}</ol><h3>历史图像</h3><p>原理性样机鉴定照片、字模手稿及机房合影均引自研究所专题文章。每张图下标注年代与出处；手稿年代未在原图注中注明。图像未上色、补画或改变内容，权利归原权利人。</p><h3 style="margin-top:20px">当年与现在</h3><p>历史事件、技术关系和人物贡献依据上述资料。操作界面、关卡数值与报纸版式经过简化；各关可展开查看具体说明。</p>${records.map((r,i)=>`<h4>${titles[i]}</h4>${reconstructionHTML(i)}`).join('')}<details class="reconstruction"><summary>关于进度与下载</summary><p>输入内容和进度只保存在当前浏览器，不上传服务器。清除浏览器数据会清除进度。纪念报纸不是历史原件。</p></details>`);
  }
  $('#home').addEventListener('click', e => { e.preventDefault(); home(); });
  $('#archive-button').addEventListener('click', showArchives);
  $('#sources-button').addEventListener('click', showSources);
  $('#close-dialog').addEventListener('click', () => $('#info-dialog').close());
  $('#reset-button').addEventListener('click', () => {
    openDialog('重新开启旅程？', '<p>将清除本浏览器内的通关记录与报纸标题。已下载的报纸不受影响。</p><div class="controls" style="margin-top:22px"><button class="primary" id="confirm-reset">确认重置</button><button class="secondary" id="cancel-reset">保留进度</button></div>');
    $('#cancel-reset').onclick = () => $('#info-dialog').close();
    $('#confirm-reset').onclick = () => { state = G.restore(null); save(); $('#info-dialog').close(); home(); };
  });
  function focusMain() { main.focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }
  function home() {
    stage = -1;
    main.innerHTML = `<section class="hero reveal"><div><div class="eyebrow">一场关于文字的技术远行</div><h1>字的旅程<br><em>从铅到光</em></h1><p class="subtitle">一个汉字如何走出铅字时代</p><p class="intro">在字盘中寻找，在屏幕上重构，再让光接过文字。走进王选团队的汉字激光照排研究，亲手完成一份属于你的纪念报纸。</p><div class="hero-actions"><button class="primary" id="start">${state.done === 5 ? '重访印刷工坊' : state.done ? '继续我的旅程' : '开启印刷工坊'}</button><span class="fine">五个关卡 · 自由探索</span></div><p class="hero-note">无需登录　／　支持手机与键盘操作　／　进度本地保存</p></div><div class="art" role="img" aria-label="原创示意：镜像汉字与数字轮廓之间，一条红色扫描线连接铅字和光"><div class="art-frame"></div><div class="hero-sheet"><div class="sheet-top"><span>从一枚字，到一个时代</span><span>TYPE / LIGHT</span></div><div class="glyph-art"><span class="solid">字</span><span class="wire">字</span><span class="scan-line"></span></div><div class="art-caption"><span>实体字面 · 镜像示意</span><span>数字轮廓 · 概念示意</span></div><div class="art-quote">让汉字，走向更远的地方。</div><div class="red-stamp">字的<br>旅程</div></div></div></section><section class="route-preview" aria-label="五关体验路线">${['从字盘中找回一句话','当一个字被不断放大','轮廓、参数与点阵','让整个系统协作起来','把旅程印在一张纸上'].map((s,i)=>`<div><small>0${i+1}</small><h3>${titles[i]}</h3><p>${s}</p></div>`).join('')}</section>`;
    main.insertAdjacentHTML('beforeend', `<section class="history-feature"><div><div class="eyebrow">在历史现场</div><h2>一项技术，<br>一群同行的人。</h2><p>1987年7月4日，王选、陈堃銶与学生们在北大旧图书馆的机房合影。终端和键盘前留下的笑容，记录着团队共同走过的研究历程。</p><button class="secondary" id="home-history">走近这段历史</button></div>${photoHTML(2)}</section>`);
    $('#home-history').onclick = showArchives;
    $('#start').onclick = () => showStage(Math.min(state.done,4));
    $('#archive-count').textContent = `${state.done}/5`;
    focusMain();
  }
  function frame(i, heading, desc, content, note) {
    const r = records[i];
    main.innerHTML = `<section class="game reveal"><nav class="progress-nav" aria-label="关卡进度">${titles.map((t,n)=>`<button data-stage="${n}" class="${n===i?'active':n<state.done?'passed':''}" ${n>state.done?'disabled':''} ${n===i?'aria-current="step"':''}><small>${n<state.done?'✓':`0${n+1}`}</small>${t}</button>`).join('')}</nav><div class="stage-heading"><div><div class="eyebrow">印刷工坊 / ${i===4?'终章':'互动关卡'}</div><h1>${heading}</h1><p>${desc}</p></div><span class="stage-number" aria-hidden="true">0${i+1}</span></div><div class="work-area"><div class="bench">${content}<div class="feedback" role="status" aria-live="polite" id="feedback"></div><div id="success-area"></div></div><aside class="aside"><div class="note-label">工坊手记 · HISTORY NOTES</div><h2>${r.title}</h2><p>${r.body}</p><p>${note || r.more}</p><div class="source-line">查阅依据 ${references(r.refs)}</div>${i>=2?photoHTML([1,0,2][i-2]):''}${reconstructionHTML(i)}</aside></div></section>`;
    document.querySelectorAll('[data-stage]').forEach(b => b.onclick=()=>showStage(Number(b.dataset.stage)));
    focusMain();
  }
  function feedback(text, good=false) { feedbackText=text; const el=$('#feedback'); el.textContent=text; el.classList.toggle('good',good); }
  function win(i) {
    state = G.complete(state, i); save();
    $('#success-area').innerHTML = `<div class="success"><h3>${i===4?'旅程完成，文字继续前行。':'这一站，完成。'}</h3><p>${records[i].title}</p><div class="controls"><button class="secondary" id="read-record">阅读相关历史</button>${i<4?'<button class="primary" id="next-stage">进入下一关</button>':'<button class="secondary" id="return-home">返回首页</button>'}</div></div>`;
    $('#read-record').onclick=()=>openDialog('历史档案',recordHTML(i));
    if(i<4) $('#next-stage').onclick=()=>showStage(i+1);
    else $('#return-home').onclick=home;
    document.querySelectorAll('[data-stage]').forEach(b=>{const n=Number(b.dataset.stage);b.disabled=n>state.done;if(n<state.done)b.classList.add('passed');});
  }
  function showStage(i) {
    if(i<0 || i>4 || i>state.done) return;
    stage=i; feedbackText='';
    [typeStage, resolutionStage, labStage, flowStage, newspaperStage][i]();
  }
  function typeStage() {
    const tray = Array.from('文字时光书印大学新知山河人间天地春秋汉墨风雨之林海日月工艺科学');
    frame(0,'先找到，那四个字。','当一个字是一块实体，排出一句话，就从寻找开始。',`<div class="bench-heading"><h2>字盘寻字</h2><span class="tag">点击选择 · 不计时</span></div><div class="task">任务：按顺序选出 <strong>「汉 字 之 光」</strong>，再检查印迹。</div><div class="type-tray">${tray.map(c=>`<button class="type" data-char="${c}" aria-label="选取${c}字"><span aria-hidden="true">${c}</span></button>`).join('')}</div><p class="tray-caption">字面是反的，印迹是正的。点击字块，在下方看它的印迹。</p><div class="compose-line" id="slots" aria-label="当前印迹，尚未选字"></div><div class="controls"><button class="primary" id="print-type">检查印迹</button><button class="secondary" id="undo-type">撤回一字</button><button class="text-button" id="hint-type">需要提示</button></div>`);
    let selected=[];
    function draw(){ $('#slots').innerHTML=Array.from({length:4},(_,i)=>`<span class="slot ${selected[i]?'filled':''}">${selected[i]||'·'}</span>`).join('');$('#slots').setAttribute('aria-label','当前印迹：'+(selected.join('')||'尚未选字')); }
    draw();
    document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{if(selected.length<4){selected.push(b.dataset.char);draw();feedback('已放入「'+b.dataset.char+'」。');}else feedback('四个位置已经排满，可以检查或撤回。');});
    $('#undo-type').onclick=()=>{selected.pop();draw();feedback('已撤回，可继续选择。');};
    $('#hint-type').onclick=()=>{feedback('要找的顺序是：汉、字、之、光。按钮可用 Tab 聚焦，读出对应正字。');};
    $('#print-type').onclick=()=>{if(selected.join('')==='汉字之光'){feedback('印迹正确。实体字面与印在纸上的文字互为镜像。',true);win(0);}else feedback(selected.length<4?'还差几个字。先填满四个位置。':'印迹还不是「汉字之光」。撤回后再试，不会扣分。');};
  }
  function glyph(canvas, size, raster=false) {
    const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle='#eee8dc';c.fillRect(0,0,canvas.width,canvas.height);
    if(raster){const off=document.createElement('canvas');off.width=off.height=20;const o=off.getContext('2d');o.fillStyle='#282b24';o.font='18px SimSun, serif';o.textAlign='center';o.textBaseline='middle';o.fillText('字',10,11);c.imageSmoothingEnabled=false;c.drawImage(off,(canvas.width-size)/2,(canvas.height-size)/2,size,size);}
    else{c.fillStyle='#282b24';c.font=`${size*.9}px SimSun, serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('字',canvas.width/2,canvas.height/2+size*.04);}
  }
  function resolutionStage() {
    frame(1,'放大一个字，看见一个难题。','拖动字号，把两份字形一起放大。观察差异，再作出判断。',`<div class="bench-heading"><h2>字形观察台</h2><span class="tag">清晰度观察</span></div><div class="compare"><div class="sample"><canvas id="low-glyph" width="260" height="260" role="img" aria-label="固定低分辨率字形放大后出现锯齿"></canvas><p>固定低分辨率图像</p></div><div class="sample"><canvas id="high-glyph" width="260" height="260" role="img" aria-label="按当前显示尺寸重新绘制的较清晰字形"></canvas><p>按显示尺寸重新绘制</p></div></div><label for="size-range" class="range-label"><span>试着放大</span><output id="size-label">小字号</output></label><input id="size-range" type="range" min="60" max="240" value="90"><p class="fine">同样一个字，放大后，边缘有什么不同？</p><p class="question">把滑块推到右侧后，判断：研究真正要解决什么？</p><div class="choices"><button class="choice" data-answer="0">只要把所有字画成更大的图片，就不再有任何成本</button><button class="choice" data-answer="1">在字形质量、存储需求和及时输出之间，找到可行的方法</button><button class="choice" data-answer="2">消灭所有点阵，让输出永远不需要像素</button></div>`);
    let explored=false;
    function draw(){const size=Number($('#size-range').value);glyph($('#low-glyph'),size,true);glyph($('#high-glyph'),size);$('#size-label').textContent=size>=180?'大字号':'小字号';if(size>=180)explored=true;}
    $('#size-range').oninput=draw;draw();
    document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(!explored){feedback('先把字号滑块推到右侧，看看放大之后发生了什么。');return;}if(b.dataset.answer==='1'){feedback('正确。关键是综合解决质量、存储和速度问题，而不是否定点阵。',true);win(1);}else feedback('再想一想：更大图片仍需要存储，轮廓描述也需要还原后才能输出。');});
  }
  function labStage() {
    frame(2,'让轮廓，变成能输出的字。','为「工」字调好笔画，接通参数控制，再还原为点阵。',`<div class="bench-heading"><h2>字形复原实验</h2><span class="tag">原理探索</span></div><div class="task">目标：将笔画宽度调至参考带，开启参数约束和点阵复原，观察整个过程。</div><div class="lab"><div><canvas id="lab-canvas" class="lab-canvas" width="320" height="320" role="img" aria-label="工字的轮廓、笔画控制和点阵复原教学图"></canvas><p class="legend">红色：几何轮廓　深色：复原点阵</p></div><div class="lab-controls"><label for="width-range">笔画宽度 <output id="width-label">5</output></label><input id="width-range" type="range" min="4" max="20" value="5"><p class="fine">练习参考带：9—13</p><label class="toggle"><input type="checkbox" id="parameters">统一笔画参数</label><label class="toggle"><input type="checkbox" id="rasterize">将描述复原为点阵</label><button class="primary" id="check-lab">检查输出条件</button></div></div><div class="task" style="margin-top:20px;margin-bottom:0">压缩描述 → 参数参与控制 → 高速复原 → 输出点阵<br><span class="fine">字形不仅要存得下，还要及时、清晰地输出。</span></div>`);
    const c=$('#lab-canvas').getContext('2d');
    function draw(){const w=Number($('#width-range').value),uniform=$('#parameters').checked,raster=$('#rasterize').checked;$('#width-label').textContent=String(w);c.fillStyle='#eae4d8';c.fillRect(0,0,320,320);c.strokeStyle='#c8c1b2';c.lineWidth=.5;for(let x=16;x<320;x+=16){c.beginPath();c.moveTo(x,0);c.lineTo(x,320);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(320,x);c.stroke();}const rects=[[64,64,192,w*2],[150,64,w*2,192],[56,240,208,uniform?w*2:w*3.2]];if(raster){c.fillStyle='#333b30';for(let y=0;y<320;y+=8)for(let x=0;x<320;x+=8)if(rects.some(r=>x+4>=r[0]&&x+4<r[0]+r[2]&&y+4>=r[1]&&y+4<r[1]+r[3]))c.fillRect(x+1,y+1,6,6);}c.strokeStyle='#a33227';c.lineWidth=1.5;rects.forEach(r=>c.strokeRect(...r));}
    ['width-range','parameters','rasterize'].forEach(id=>$('#'+id).oninput=draw);draw();
    $('#check-lab').onclick=()=>{const w=Number($('#width-range').value);if(w<9||w>13){feedback('把笔画宽度调到练习参考带 9—13，再检查。');return;}if(!$('#parameters').checked){feedback('还缺少参数控制。轮廓之外，还需要描述笔画特征的信息。');return;}if(!$('#rasterize').checked){feedback('只有描述还不能输出。请开启点阵复原。');return;}feedback('条件齐备：描述经过参数控制，还原为点阵。真实系统还要及时完成这些工作。',true);win(2);};
  }
  function flowStage() {
    const names=['保存字形的压缩描述','组织页面与字形位置','复原供输出使用的点阵','照排输出报版底片','后续制版与印刷'];
    frame(3,'一束光的背后，是整个系统。','按合理的先后顺序，点击五张流程卡。最后得到的不只是一个字，而是一页出版物的起点。',`<div class="bench-heading"><h2>照排流程连接台</h2><span class="tag">连接五个环节</span></div><div class="flow-pool">${[3,0,4,2,1].map(i=>`<button class="flow-item" data-flow="${i}">${names[i]}</button>`).join('')}</div><div class="flow-slots" id="flow-slots"></div><div class="controls" style="margin-top:20px"><button class="primary" id="check-flow">运行流程</button><button class="secondary" id="clear-flow">重新排列</button><button class="text-button" id="hint-flow">流程提示</button></div><div id="film-result"></div>`, '底片把页面信息带向印刷环节。从实验室走向实际出版，还需要可靠的设备、软件与生产配合。');
    let order=[];
    function draw(){ $('#flow-slots').innerHTML=Array.from({length:5},(_,i)=>`<div class="flow-slot ${order[i]!==undefined?'ready':''}">${order[i]!==undefined?names[order[i]]:'等待放入流程卡'}</div>`).join('');document.querySelectorAll('[data-flow]').forEach(b=>b.disabled=order.includes(Number(b.dataset.flow))); }
    draw();document.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>{order.push(Number(b.dataset.flow));draw();feedback('流程卡已放入。');});
    $('#clear-flow').onclick=()=>{order=[];draw();$('#film-result').innerHTML='';feedback('已清空，重新连接流程。');};
    $('#hint-flow').onclick=()=>feedback('先准备字形描述与页面，再复原点阵、输出底片；最后才是后续制版与印刷。');
    $('#check-flow').onclick=()=>{if(!G.validOrder(order)){feedback(order.length<5?'先放入全部五张卡。':'顺序还不正确。底片不是成品报纸，点阵复原也不能省略。');return;}$('#film-result').innerHTML='<div class="output-film"><span class="fine" style="color:#c3cbb8">报版底片 · 概念示意</span><strong>汉字之光</strong><span>之后还有制版与印刷</span></div>';feedback('流程接通。从字形信息到出版物，需要各个环节共同工作。',true);win(3);};
  }
  function newspaperStage() {
    frame(4,'这一版，留给今天的你。','为纪念报纸起一个标题，选择版式。完成最后一个判断，再把这段旅程带走。',`<div class="bench-heading"><h2>纪念报纸编辑台</h2><span class="tag">你的纪念版</span></div><label for="paper-title">你的标题（最多16个字符）</label><input type="text" id="paper-title" autocomplete="off" maxlength="32"><div class="layout-select"><button class="choice" id="layout-classic">经典双栏</button><button class="choice" id="layout-modern">留白特刊</button></div><canvas id="newspaper" class="paper-canvas" width="1200" height="1560" role="img" aria-label="互动纪念报纸，包含旅程标题、汉字激光照排的历史节点和资料来源"></canvas><p class="question">最后一问：为什么今天还值得重新认识这项成果？</p><div class="choices"><button class="choice" data-finale="0">因为它让全中国在1987年同一天结束了铅字印刷</button><button class="choice" data-finale="1">它让我们看见日常文字出版背后的研究、协作与技术转化</button></div><div class="controls" style="margin-top:20px"><button class="primary" id="publish-paper">完成纪念报纸</button><button class="secondary" id="download-paper" disabled>下载 PNG 图片</button></div><p class="download-note">保存这份1200 × 1560像素的纪念报纸。</p><div class="ending"><h3>技术改变了文字的去处。</h3><p>从实体字盘到数字页面，改变的不只是排版工具，也是知识被编辑、复制和传播的方式。这段旅程背后，是持续的研究、工程协作和生产实践。</p></div>`);
    const input=$('#paper-title');input.value=state.title;let choice=null;
    function update(){state.title=G.cleanTitle(input.value);drawPaper();save();$('#layout-classic').setAttribute('aria-pressed',String(state.layout==='classic'));$('#layout-modern').setAttribute('aria-pressed',String(state.layout==='modern'));}
    input.oninput=update;
    $('#layout-classic').onclick=()=>{state.layout='classic';update();};$('#layout-modern').onclick=()=>{state.layout='modern';update();};
    document.querySelectorAll('[data-finale]').forEach(b=>b.onclick=()=>{choice=Number(b.dataset.finale);document.querySelectorAll('[data-finale]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));feedback(choice===1?'这个判断关注了技术与人的共同努力。':'提示：1988年是《经济日报》印刷厂废除铅排，全国转变并非发生在同一天。',choice===1);});
    $('#publish-paper').onclick=()=>{if(choice!==1){feedback('先完成最后的判断，再签发你的纪念报纸。');return;}input.value=state.title;update();feedback('纪念报纸已完成。可以下载，也可以修改标题与版式后再下载。',true);$('#download-paper').disabled=false;win(4);};
    $('#download-paper').onclick=()=>{const canvas=$('#newspaper');canvas.toBlob(blob=>{if(!blob){feedback('图片生成失败，请尝试刷新后重新下载。');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='字的旅程-互动纪念报纸.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);feedback('下载已发起。如手机未保存，可长按预览图片保存。',true);},'image/png');};
    update();if(state.done===5){$('#download-paper').disabled=false;win(4);}
  }
  function drawPaper() {
    const c=$('#newspaper').getContext('2d'),modern=state.layout==='modern';
    c.fillStyle='#f5efdf';c.fillRect(0,0,1200,1560);
    c.strokeStyle='#403d32';c.lineWidth=2;c.strokeRect(40,40,1120,1480);
    const text=(s,x,y,size=24,color='#302e27',font='SimSun, serif')=>{c.fillStyle=color;c.font=`${size}px ${font}`;c.textAlign='left';c.fillText(s,x,y);};
    const line=(x,y,x2,y2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
    function wrap(s,x,y,width,size=26,leading=45){c.font=`${size}px SimSun, serif`;let row='';for(const ch of s){if(c.measureText(row+ch).width>width){text(row,x,y,size);y+=leading;row=ch;}else row+=ch;}if(row)text(row,x,y,size);return y+leading;}
    text('字 的 旅 程',80,98,23,'#a33227');text('互动纪念版 · 非历史原件',760,98,22);line(80,123,1120,123);
    let titleSize=90;c.font=`${titleSize}px SimSun, serif`;while(c.measureText(state.title).width>1030&&titleSize>28){titleSize-=2;c.font=`${titleSize}px SimSun, serif`;}
    text(state.title,80,240,titleSize);text('一个汉字如何走出铅字时代',83,300,32);line(80,335,1120,335);line(80,343,1120,343);
    text(modern?'文字的未来，始于一次次突破。':'从铅字到光，出版的一次转身。',80,412,36);
    if(modern){text('字',90,720,280,'#a33227');wrap('字形能够数字化保存，并不意味着难题已经结束。怎样压缩、怎样还原、怎样及时而清晰地输出，需要方法与工程共同作答。',430,490,640,28,52);}else{
      wrap('王选主持的团队与协作单位，围绕汉字精密照排开展研究。陈堃銶等科研参与者共同推动了这段历程。',80,490,490,28,48);
      wrap('轮廓与参数描述、信息压缩、高速复原以及软硬件协同，让字形信息走向实际出版。输出底片后，还有后续制版与印刷。',640,490,470,28,48);line(605,460,605,730);
    }
    line(80,780,1120,780);text('研究的足迹',80,838,34);
    const events=[['1976','字形压缩与快速复原试验成功，北大取得研制任务。'],['1979','系统输出《汉字信息处理》报版样张。'],['1980','排出《伍豪之剑》样书。'],['1981','华光I型原理性样机通过部级鉴定。'],['1987','《经济日报》采用屏幕组版、激光照排整版输出。'],['1988','《经济日报》印刷厂废除铅排作业。']];
    events.forEach(([year,s],i)=>{const y=903+i*65;text(year,80,y,30,'#a33227','Georgia, serif');text(s,220,y,25);});
    line(80,1300,1120,1300);wrap('今天重新认识这项成果，是为了看见便捷文字出版背后的科研协作，也理解技术如何参与文化的延续。',80,1352,1040,25,40);
    text('史料：北大王选计算机研究所《发展历程》及王选专题（S01、S02）',80,1450,20);
    text('www.wict.pku.edu.cn/gywm/fzlc/index.htm',80,1484,18,'#5c584d','Arial, sans-serif');
  }
  home();
})();
