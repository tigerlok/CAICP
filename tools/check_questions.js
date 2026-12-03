/* 题目自检：每个模板随机生成 N 次，检查结构是否合格。
 * 用法：node tools/check_questions.js        （只检查）
 *       node tools/check_questions.js show   （每个模板另外打印 2 道样题，供人工读一遍）*/
const path = require('path');
const dir = path.join(__dirname, '..', 'js');
require(path.join(dir, 'core.js'));
/* 内容文件：除了公共部分、存储、界面、图片讲义之外的都是 */
require('fs').readdirSync(dir).filter(f => /\.js$/.test(f) && !['core.js', 'store.js', 'app.js', 'cards.js'].includes(f)).sort().forEach(f => require(path.join(dir, f)));
const C = globalThis.CAICP, N = 2000, show = process.argv[2] === 'show';
let bad = 0, count = 0;
const fail = (id, msg, q) => { bad++; if (bad <= 30) console.log('✗', id, msg, q ? JSON.stringify(q).slice(0, 300) : ''); };
const badText = s => typeof s !== 'string' || !s.length || /undefined|NaN|null|\[object/.test(s);

Object.values(C.tplIndex()).forEach(t => {
  count++;
  for (let i = 0; i < N; i++) {
    let q;
    try { q = C.make(t); } catch (e) { fail(t.id, e.message); break; }
    if (badText(q.stem) || badText(q.explain)) fail(t.id, '题干或解析有问题', q);
    if ((q.material != null && badText(q.material)) || (q.code != null && badText(q.code))) fail(t.id, '材料或代码有问题', q);
    if (t.type === 'choice' || t.type === 'multi') {
      const texts = q.opts.map(o => String(o.t));
      if (new Set(texts).size !== texts.length) fail(t.id, '选项重复', q);
      const ok = q.opts.filter(o => o.ok).length;
      if (t.type === 'choice' && ok !== 1) fail(t.id, '正确项不是恰好一个', q);
      if (t.type === 'multi' && (ok < 2 || ok === q.opts.length)) fail(t.id, '多选正确项数量不对', q);
      /* 新模块的多选：5 个选项，正确 2—4 个；每个正确项都要标明"漏选它算哪种误解" */
      if (t.type === 'multi' && t.tag !== '数学') {
        if (q.opts.length !== 5 || ok > 4) fail(t.id, '多选应为 5 个选项、正确 2—4 个', q);
        q.opts.forEach(o => { if (o.ok && !C.MIS[o.miss]) fail(t.id, '正确项没有标漏选的错因：' + o.t, q); });
      }
      q.opts.forEach(o => { if (badText(String(o.t))) fail(t.id, '选项文字有问题', q); if (!o.ok && !C.MIS[o.mis]) fail(t.id, '错因代码不存在：' + o.mis, q); });
    } else if (t.type === 'judge') {
      if (typeof q.answer !== 'boolean') fail(t.id, '判断题答案不是对/错', q);
      if (!C.MIS[q.mis]) fail(t.id, '错因代码不存在：' + q.mis, q);
    } else {
      if (!Number.isFinite(q.answer)) fail(t.id, '答案不是数', q);
      if (q.diag && q.diag(q.answer)) fail(t.id, '正确答案被判成了某种错因', q);
      if (q.explain.indexOf(C.fmt(q.answer)) < 0) fail(t.id, '解析里没有出现答案', q);
      if (t.type === 'numberline' && (q.answer < q.min || q.answer > q.max)) fail(t.id, '答案超出数轴', q);
      if (q.diag) for (let v = -60; v <= 400; v++) { const m = q.diag(v); if (m && !C.MIS[m]) fail(t.id, '错因代码不存在：' + m, q); }
    }
  }
  if (show) for (let i = 0; i < 2; i++) {
    const q = C.make(t);
    console.log('\n[' + t.id + '｜' + t.type + (t.ai ? '｜AI' : '') + '] ' + (q.material ? '【材料】' + q.material + '\n   ' : '') + q.stem + (q.code ? '\n' + q.code.split('\n').map(l => '   | ' + l).join('\n') : ''));
    if (q.opts) q.opts.forEach(o => console.log('   ' + (o.ok ? '✓' : ' ') + ' ' + o.t + (o.ok ? (o.miss ? '　（漏选 ← ' + C.misLabel(o.miss) + '）' : '') : '　← ' + C.misLabel(o.mis))));
    else console.log('   答案：' + (typeof q.answer === 'boolean' ? (q.answer ? '对' : '错') : C.fmt(q.answer)));
    console.log('   解析：' + q.explain);
  }
});
console.log('\n' + count + ' 个模板，各生成 ' + N + ' 次，' + (bad ? '发现 ' + bad + ' 个问题' : '全部合格'));
process.exit(bad ? 1 : 0);
