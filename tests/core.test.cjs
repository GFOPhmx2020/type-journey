const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '../docs/core.js');
test('游戏核心已提供', () => assert.ok(fs.existsSync(file), '尚未实现游戏核心'));
if (fs.existsSync(file)) {
 const G = require(file);
 test('坏存档及非对象存档恢复初始进度', () => {
  for (const s of ['bad', 'null', '[]', '{"done":99}', '{"version":1,"done":-1}']) assert.equal(G.restore(s).done, 0);
 });
 test('关卡只能按顺序完成；重玩不增加进度', () => {
  const s = G.restore(null);
  assert.equal(G.complete(s, 3).done, 0);
  const next = G.complete(s, 0);
  assert.equal(next.done, 1);
  assert.equal(s.done, 0);
  assert.equal(G.complete(next, 0).done, 1);
  let end=s; for(let i=0;i<5;i++) end=G.complete(end,i);
  assert.equal(end.done,5); assert.equal(G.restore(JSON.stringify(end)).done,5);
 });
 test('底片与印刷环节不可颠倒或省略', () => {
  assert.equal(G.validOrder([0,1,2,3,4]),true);
  for(const x of [[0,1,2,4,3],[0,1,2,3],[0,1,1,3,4],[]]) assert.equal(G.validOrder(x),false);
 });
 test('标题按Unicode字符限长，去除控制字符并保留中文', () => {
  assert.equal(G.cleanTitle('  光\n与电  '),'光与电');
  assert.equal(Array.from(G.cleanTitle('汉'.repeat(30))).length,16);
  assert.equal(G.cleanTitle(''),'字的旅程');
 });
}
