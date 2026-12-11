const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'docs/app.js'),'utf8');
test('公众界面不含课程标签与编辑者提示',()=>{
 assert.doesNotMatch(html,/科技史上的北京大学|数字互动作品/);
 assert.doesNotMatch(app,/本作品|通关后收集档案|本关放大的低分辨率图像|没有使用历史照片/);
});
test('逐关提供当年与现在的说明并引用本地历史图像',()=>{
 assert.match(app,/当年与现在/);assert.match(app,/史实依据/);assert.match(app,/互动简化/);
 for(const f of ['prototype-1981.jpg','glyph-manuscript.jpg','team-1987.jpg']){
  assert.match(app,new RegExp(f.replace('.','\\.')));
  const data=fs.readFileSync(path.join(root,'docs/assets',f));
  assert.equal(data.readUInt16BE(0),0xffd8);
 }
});
