/* 界面：首页、每日四步、答题、错题本、周汇总、备份 */
(function () {
  'use strict';
  var C = window.CAICP, S = C.Store, f = C.fmt, root, TPL;
  var view = { name: 'home' };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function $(sel, el) { return (el || root).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); }
  function go(v) { view = v; render(); window.scrollTo(0, 0); }
  function sign() { return '<footer class="sign"><div>' + esc(C.SIGN.line1) + '</div><div>' + esc(C.SIGN.line2) + '</div></footer>'; }
  function shortDate(s) { var p = s.split('-'); return (+p[1]) + ' 月 ' + (+p[2]) + ' 日'; }

  /* ---------------- 出题 ---------------- */
  function tplsOf(day) { var L = C.lessonOf(day); return L && L.templates ? L.templates : []; }
  function makeMany(tpls) { return tpls.map(function (t) { return C.make(t); }); }

  function reviewSet(day) {
    var out = [], used = {};
    [[day - 1, 2], [day - 3, 1], [day - 7, 1]].forEach(function (p) {
      var ts = C.shuffle(tplsOf(p[0])).slice(0, p[1]);
      ts.forEach(function (t) { used[t.id] = 1; out.push(t); });
    });
    /* 不够 4 题时，从更早的课里补 */
    for (var d = day - 1; d >= 1 && out.length < 4; d--) {
      C.shuffle(tplsOf(d)).forEach(function (t) { if (out.length < 4 && !used[t.id]) { used[t.id] = 1; out.push(t); } });
    }
    return makeMany(out);
  }
  function practiceSet(day, n) {
    var ts = C.shuffle(tplsOf(day)), out = ts.slice();
    while (out.length < n) out.push(C.pick(ts));
    return makeMany(out.slice(0, Math.max(n, ts.length)));
  }
  function redoSet(max) {
    return makeMany(C.shuffle(S.due()).slice(0, max).map(function (id) { return TPL[id]; }).filter(Boolean));
  }
  function testSet(L) {
    var all = []; L.from.forEach(function (d) { all = all.concat(tplsOf(d)); });
    var judge = C.shuffle(all.filter(function (t) { return t.type === 'judge'; })).slice(0, 4);
    var rest = all.filter(function (t) { return t.type !== 'judge'; }), picked = [];
    /* 每一课至少一题，其余随机补足，再加 4 道判断题 */
    L.from.forEach(function (d) {
      picked = picked.concat(C.shuffle(rest.filter(function (t) { return t.day === d; })).slice(0, 1));
    });
    C.shuffle(rest.filter(function (t) { return picked.indexOf(t) < 0; })).forEach(function (t) {
      if (picked.length + judge.length < L.count) picked.push(t);
    });
    return makeMany(C.shuffle(picked).concat(judge));
  }
  function flexSet(L) {
    var kp = S.weakest(), pool = [];
    Object.keys(TPL).forEach(function (id) { if (!kp || TPL[id].kp === kp) pool.push(TPL[id]); });
    var out = []; while (out.length < L.count) out.push(C.pick(pool));
    return { kp: kp, qs: makeMany(out) };
  }

  /* ---------------- 答题器 ---------------- */
  function Quiz(host, qs, src, onDone, opt) {
    opt = opt || {};
    var i = 0, results = [], sel = null, input = '', answered = false, t0 = Date.now(), timer = null;

    function correctText(q) {
      if (q.type === 'choice' || q.type === 'multi') return q.opts.filter(function (o) { return o.ok; }).map(function (o) { return o.t; }).join('、');
      if (q.type === 'judge') return q.answer ? '对' : '错';
      return f(q.answer) + (q.unit ? ' ' + q.unit : '');
    }
    function mineText(q) {
      if (q.type === 'choice') return q.opts[sel].t;
      if (q.type === 'multi') return q.opts.filter(function (o, k) { return sel.indexOf(k) >= 0; }).map(function (o) { return o.t; }).join('、');
      if (q.type === 'judge') return sel ? '对' : '错';
      if (q.type === 'numberline') return f(sel);
      return input.replace(/-/g, '−') + (q.unit ? ' ' + q.unit : '');
    }
    function judge(q) {
      if (q.type === 'choice') { var o = q.opts[sel]; return { ok: !!o.ok, mis: o.mis }; }
      if (q.type === 'multi') {
        var extra = null, miss = false;
        q.opts.forEach(function (o, k) {
          var on = sel.indexOf(k) >= 0;
          if (on && !o.ok && !extra) extra = o.mis || 'multi-extra';
          if (!on && o.ok) miss = true;
        });
        return { ok: !extra && !miss, mis: extra || 'multi-miss' };
      }
      if (q.type === 'judge') return { ok: sel === q.answer, mis: q.mis };
      var v = q.type === 'numberline' ? sel : C.parseNum(input);
      return { ok: C.near(v, q.answer), mis: (q.diag && q.diag(v)) || 'calc' };
    }
    function ready(q) {
      if (q.type === 'multi') return sel && sel.length > 0;
      if (q.type === 'number') return !isNaN(C.parseNum(input));
      return sel !== null;
    }

    function body(q) {
      var h = '';
      if (q.type === 'choice' || q.type === 'multi') {
        h += '<div class="opts' + (q.opts.every(function (o) { return o.t.length <= 6; }) ? ' short' : '') + '">';
        q.opts.forEach(function (o, k) {
          var on = q.type === 'multi' ? (sel && sel.indexOf(k) >= 0) : sel === k, cls = 'opt' + (on ? ' on' : '');
          if (answered) cls += o.ok ? ' right' : (on ? ' wrong' : '');
          h += '<button class="' + cls + '" data-opt="' + k + '"' + (answered ? ' disabled' : '') + '><span class="mark">' + (q.type === 'multi' ? (on ? '☑' : '☐') : String.fromCharCode(65 + k)) + '</span><span>' + esc(o.t) + '</span></button>';
        });
        h += '</div>';
      } else if (q.type === 'judge') {
        h += '<div class="opts short">';
        [[true, '对'], [false, '错']].forEach(function (p) {
          var cls = 'opt big' + (sel === p[0] ? ' on' : '');
          if (answered) cls += q.answer === p[0] ? ' right' : (sel === p[0] ? ' wrong' : '');
          h += '<button class="' + cls + '" data-judge="' + (p[0] ? 1 : 0) + '"' + (answered ? ' disabled' : '') + '>' + p[1] + '</button>';
        });
        h += '</div>';
      } else if (q.type === 'number') {
        h += '<div class="numrow"><div class="numbox' + (answered ? ' locked' : '') + '">' + (input ? esc(input.replace(/-/g, '−')) : '<i>用右边的键盘输入</i>') + (q.unit ? '<em>' + esc(q.unit) + '</em>' : '') + '</div>';
        if (!answered) {
          h += '<div class="keypad">';
          ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '.'].forEach(function (k) { h += '<button data-key="' + k + '">' + k + '</button>'; });
          h += '<button class="wide" data-key="del">删除</button></div>';
        }
        h += '</div>';
      } else if (q.type === 'numberline') {
        var pts = [];
        if (sel !== null) pts.push({ v: sel, label: f(sel), color: answered ? (sel === q.answer ? C.COLORS.teal : C.COLORS.red) : C.COLORS.gold });
        if (answered && sel !== q.answer) pts.push({ v: q.answer, label: f(q.answer), color: C.COLORS.teal });
        h += '<div class="nlq">' + C.numberLine({ min: q.min, max: q.max, w: 1000, h: 150, pts: pts, hit: !answered, labelEvery: 1, fs: 19 }) + '<p class="tip">' + (answered ? '' : '在数轴上点一下选位置') + '</p></div>';
      }
      return h;
    }

    function draw() {
      var q = qs[i], r = answered ? results[results.length - 1] : null, h = '';
      h += '<div class="qhead"><span class="qno">第 ' + (i + 1) + ' / ' + qs.length + ' 题</span><span class="qkp">' + esc(q.kp) + '</span>' + (q.ai ? '<span class="qai">与 AI 的联系</span>' : '') + (opt.minutes ? '<span class="clock" id="clock"></span>' : '') + '</div>';
      h += '<div class="stem">' + esc(q.stem) + '</div>' + body(q);
      if (!answered) h += '<div class="qfoot"><button class="btn primary" id="submit"' + (ready(q) ? '' : ' disabled') + '>确定</button></div>';
      else {
        h += '<div class="fb ' + (r.ok ? 'ok' : 'no') + '"><div class="fbt">' + (r.ok ? '做对了' : '这题错了') + '</div>';
        if (!r.ok) h += '<p><b>正确答案：</b>' + esc(correctText(q)) + '</p><p><b>可能的原因：</b>' + esc(C.misLabel(r.mis)) + '</p>';
        h += '<p>' + esc(q.explain) + '</p>';
        if (r.out && r.out.graduated) h += '<p class="grad">这道错题已经连续做对三次，从错题本移出。</p>';
        else if (r.out && r.out.next && !r.ok) h += '<p class="note">已记入错题本，' + shortDate(r.out.next) + ' 换一组数再做。</p>';
        else if (r.out && r.out.early) h += '<p class="note">提前练习做对了。这类题要到 ' + shortDate(r.out.next) + ' 再做对，才计入"连对三次"。</p>';
        else if (r.out && r.out.next) h += '<p class="note">做对了，下一次在 ' + shortDate(r.out.next) + '。</p>';
        h += '</div><div class="qfoot"><button class="btn primary" id="next">' + (i + 1 < qs.length ? '下一题' : '看结果') + '</button></div>';
      }
      host.innerHTML = '<div class="quiz">' + h + '</div>';
      tick();
    }
    function tick() {
      var el = host.querySelector('#clock'); if (!el) return;
      var left = Math.max(0, opt.minutes * 60 - Math.floor((Date.now() - t0) / 1000));
      el.textContent = '剩余 ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
      el.className = 'clock' + (left === 0 ? ' over' : '');
    }
    function finish() {
      if (timer) clearInterval(timer);
      host.onclick = null;
      var right = results.filter(function (r) { return r.ok; }).length, h = '';
      h += '<div class="result"><div class="score"><b>' + right + '</b> / ' + qs.length + '</div>';
      var wrong = results.filter(function (r) { return !r.ok; });
      if (!wrong.length) h += '<p>全部做对。</p>';
      else {
        h += '<p>做错的 ' + wrong.length + ' 题已经记入错题本，明天换一组数再做：</p><ul class="wlist">';
        wrong.forEach(function (r) { h += '<li><span>' + esc(r.q.kp) + '</span>' + esc(C.misLabel(r.mis)) + '</li>'; });
        h += '</ul>';
      }
      h += '<div class="qfoot"><button class="btn primary" id="done">' + esc(opt.doneLabel || '继续') + '</button></div></div>';
      host.innerHTML = h;
      host.querySelector('#done').onclick = function () { onDone(results); };
    }

    host.onclick = function (e) {
      var q = qs[i], t = e.target.closest('button, .nl-hit'); if (!t) return;
      if (t.id === 'next') { i++; sel = null; input = ''; answered = false; if (i >= qs.length) finish(); else draw(); return; }
      if (answered) return;
      if (t.id === 'submit') {
        if (!ready(q)) return;
        var r = judge(q); r.q = q;
        var snap = r.ok ? null : { stem: q.stem, opts: q.opts ? q.opts.map(function (o) { return o.t; }) : null, mine: mineText(q), right: correctText(q), explain: q.explain };
        r.out = S.record(q, r.ok, r.mis, typeof src === 'function' ? src(q) : src, snap);
        results.push(r); answered = true; draw(); return;
      }
      if (t.dataset.opt != null) {
        var k = +t.dataset.opt;
        if (q.type === 'multi') { sel = sel || []; var at = sel.indexOf(k); if (at >= 0) sel.splice(at, 1); else sel.push(k); }
        else sel = k;
      } else if (t.dataset.judge != null) sel = t.dataset.judge === '1';
      else if (t.dataset.key != null) {
        var key = t.dataset.key;
        if (key === 'del') input = input.slice(0, -1);
        else if (key === '−') input = input.charAt(0) === '-' ? input.slice(1) : '-' + input;
        else if (key === '.') { if (input.indexOf('.') < 0 && input.replace('-', '').length) input += '.'; }
        else if (input.replace(/[-.]/g, '').length < 6) input += key;
      } else if (t.dataset.v != null) sel = +t.dataset.v;
      draw();
    };
    if (!qs.length) { onDone([]); return; }
    if (opt.minutes) timer = setInterval(tick, 1000);
    draw();
  }

  /* ---------------- 演示：数轴 ---------------- */
  function LineDemo(host, o) {
    var A = -4, B = 3, active = 'A', MIN = -8, MAX = 8, W = 760, PAD = 46;
    function draw() {
      var pts = [{ v: A, label: 'A', color: C.COLORS.red }], spans = [], txt = '';
      if (o.two) pts.push({ v: B, label: 'B', color: C.COLORS.teal });
      if (o.dist && A !== B) {
        if ((A < 0 && B > 0) || (A > 0 && B < 0)) spans = [{ a: A, b: 0, label: Math.abs(A) + ' 格', color: C.COLORS.red }, { a: 0, b: B, label: Math.abs(B) + ' 格', color: C.COLORS.teal }];
        else spans = [{ a: A, b: B, label: Math.abs(A - B) + ' 格', color: C.COLORS.gold }];
      }
      function kind(v) { return v === 0 ? '既不是正数也不是负数' : (v > 0 ? '正数，在 0 的右边 ' + v + ' 格' : '负数，在 0 的左边 ' + (-v) + ' 格'); }
      if (!o.two) txt = '<p class="big">A 表示 <b>' + f(A) + '</b></p><p>' + kind(A) + '</p>';
      else if (o.compare) {
        txt = '<p class="big"><b>' + f(A) + '</b> ' + (A < B ? '&lt;' : (A > B ? '&gt;' : '=')) + ' <b>' + f(B) + '</b></p><p>' + (A === B ? '两个点重合，两个数相等。' : 'A 在 B 的' + (A < B ? '左' : '右') + '边，' + (A < B ? '左' : '右') + '边的数' + (A < B ? '小' : '大') + '。') + '</p>';
      } else {
        var d = Math.abs(A - B), how;
        if (A === B) how = '两个点重合，距离是 0。';
        else if ((A < 0 && B > 0) || (A > 0 && B < 0)) how = '两个点在 0 的两侧：' + Math.abs(A) + ' + ' + Math.abs(B) + ' = ' + d;
        else if (A === 0 || B === 0) how = '有一个点就在 0：距离是 ' + d;
        else how = '两个点在 0 的同一侧：' + Math.max(Math.abs(A), Math.abs(B)) + ' − ' + Math.min(Math.abs(A), Math.abs(B)) + ' = ' + d;
        txt = '<p class="big">' + f(A) + ' 和 ' + f(B) + ' 的距离是 <b>' + d + '</b></p><p>' + how + '</p>';
      }
      host.innerHTML = '<div class="demo"><div class="demot">动手试一试</div>' +
        (o.two ? '<div class="chips"><button class="chip a' + (active === 'A' ? ' on' : '') + '" data-pt="A">移动 A</button><button class="chip b' + (active === 'B' ? ' on' : '') + '" data-pt="B">移动 B</button></div>' : '') +
        '<div class="demosvg" id="dsvg">' + C.numberLine({ min: MIN, max: MAX, w: W, h: o.dist ? 215 : 150, pts: pts, spans: spans, fs: 23 }) + '</div>' +
        '<div class="readout">' + txt + '</div><p class="tip">在数轴上点一下或按住拖动，移动' + (o.two ? '选中的点' : ' A') + '。</p></div>';
    }
    function setFrom(e) {
      var svg = host.querySelector('#dsvg svg'); if (!svg) return;
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
      var v = Math.max(MIN, Math.min(MAX, Math.round((x - PAD) / ((W - PAD * 2) / (MAX - MIN))) + MIN));
      if (active === 'A') { if (v === A) return; A = v; } else { if (v === B) return; B = v; }
      draw();
    }
    var down = false;
    host.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('[data-pt]');
      if (c) { active = c.dataset.pt; draw(); return; }
      if (e.target.closest('#dsvg')) { down = true; setFrom(e); }
    });
    host.addEventListener('pointermove', function (e) { if (down) setFrom(e); });
    window.addEventListener('pointerup', function () { down = false; });
    draw();
  }

  /* ---------------- 演示：条形图 ---------------- */
  function BarsDemo(host, o) {
    var vals = o.mean ? [6, 9, 5, 8] : [12, 7, 15, 9, 12], extra = false;
    function draw() {
      var v = extra ? vals.concat([40]) : vals, s = C.sum(v), m = s / v.length;
      var labels = v.map(function (_, i) { return extra && i === v.length - 1 ? '新加入' : '第 ' + (i + 1) + ' 个'; });
      var h = '<div class="demo"><div class="demot">动手试一试</div><div class="demosvg">' + C.bars({ vals: v, labels: labels, mean: o.mean ? m : null, hi: extra ? v.length - 1 : null, w: 760, h: 300 }) + '</div>';
      h += '<div class="pm' + (o.mean ? ' tight' : '') + '" style="padding:0 ' + ((40 + (o.mean ? C.BARS_RM : 0)) / 760 * 100) + '% 0 ' + (40 / 760 * 100) + '%">';
      v.forEach(function (_, i) {
        h += '<div class="pmc">' + (extra && i === v.length - 1 ? '' : '<button data-pm="' + i + ',-1">−</button><button data-pm="' + i + ',1">+</button>') + '</div>';
      });
      h += '</div><div class="stats"><span>总数 <b>' + s + '</b></span><span>最大值 <b>' + C.max(v) + '</b></span><span>最小值 <b>' + C.min(v) + '</b></span>' + (o.mean ? '<span class="hot">平均数 <b>' + s + ' ÷ ' + v.length + ' = ' + f(m) + '</b></span>' : '') + '</div>';
      if (o.mean) h += '<button class="btn" data-extra="1">' + (extra ? '把 40 拿掉' : '加入一个特别大的数：40') + '</button>';
      h += '<p class="tip">按 + 和 − 改动每个数据，看下面的数怎么跟着变。</p></div>';
      host.innerHTML = h;
    }
    host.onclick = function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.pm) { var p = t.dataset.pm.split(','), i = +p[0]; vals[i] = Math.max(0, Math.min(30, vals[i] + (+p[1]))); draw(); }
      else if (t.dataset.extra) { extra = !extra; draw(); }
    };
    draw();
  }

  /* ---------------- 页面 ---------------- */
  function homeView() {
    var due = S.due().length, wl = S.wrongList().length, h = '';
    h += '<header class="top"><div><div class="eyebrow">CAICP 备考 · 数学 · E 级与 J 级第一轮</div><h1>每天 40 分钟，把数学讲清楚</h1></div></header>';
    C.weeks.forEach(function (w) {
      h += '<section class="week"><div class="weekh"><h2>' + esc(w.title) + '</h2><span>' + esc(w.sub) + '</span></div><div class="days">';
      w.days.forEach(function (d) {
        var L = C.lessonOf(d), done = S.isDone(d);
        h += '<button class="day' + (done ? ' done' : '') + ' ' + L.kind + '" data-day="' + d + '"><span class="dn">第 ' + d + ' 天' + (L.pre ? '<i>预备课</i>' : '') + '</span><span class="dt">' + esc(L.title) + '</span><span class="ds">' + (done ? '已完成 · ' + shortDate(S.data().done[d]) : (L.kind === 'test' ? L.count + ' 题 · ' + L.minutes + ' 分钟' : (L.kind === 'flex' ? '到期错题 + 薄弱点' : '回放 · 新知 · 练习 · 错题'))) + '</span></button>';
      });
      h += '</div></section>';
    });
    h += '<section class="tools"><button class="tool' + (due ? ' alert' : '') + '" data-go="wrong"><b>错题本</b><span>' + (wl ? '共 ' + wl + ' 道，今天到期 ' + due + ' 道' : '现在是空的') + '</span></button>';
    h += '<button class="tool" data-go="summary"><b>周汇总</b><span>最近 7 天，按知识点看</span></button>';
    h += '<button class="tool" data-go="backup"><b>备份与说明</b><span>导出、导入记录；考试范围说明</span></button></section>';
    h += sign();
    root.innerHTML = h;
  }

  var STEPS = [['review', '回放', 8], ['teach', '新知', 10], ['practice', '练习', 15], ['redo', '错题', 5]];
  function lessonView() {
    var L = C.lessonOf(view.day), step = view.step || 'review', h = '';
    h += '<header class="bar"><button class="back" data-go="home">返回</button><div class="bt"><span>第 ' + L.day + ' 天</span>' + esc(L.title) + '</div>';
    if (L.kind === 'lesson') {
      h += '<nav class="steps">';
      STEPS.forEach(function (s, k) { h += '<button class="' + (s[0] === step ? 'on' : '') + '" data-step="' + s[0] + '"><i>' + (k + 1) + '</i>' + s[1] + '<em>' + s[2] + ' 分钟</em></button>'; });
      h += '</nav>';
    }
    h += '</header><main id="stage"></main>';
    root.innerHTML = h;
    var stage = $('#stage');

    function nextStep() {
      var k = STEPS.map(function (s) { return s[0]; }).indexOf(step);
      if (k < STEPS.length - 1) go({ name: 'lesson', day: L.day, step: STEPS[k + 1][0] });
      else finishDay();
    }
    function finishDay() {
      S.markDone(L.day);
      stage.innerHTML = '<div class="result"><div class="score small">第 ' + L.day + ' 天完成</div><p>今天的记录已经保存在这台设备上。</p><div class="qfoot"><button class="btn primary" data-go="home">回到首页</button></div></div>';
    }
    function empty(msg, label) {
      stage.innerHTML = '<div class="result"><p class="lead">' + msg + '</p><div class="qfoot"><button class="btn primary" id="skip">' + label + '</button></div></div>';
      $('#skip', stage).onclick = nextStep;
    }

    if (L.kind === 'test') {
      if (!view.started) {
        stage.innerHTML = '<div class="result"><p class="lead">本周五课混合出题，共 ' + L.count + ' 题：选择题和判断题都有，多选题少选不得分。建议用时 ' + L.minutes + ' 分钟，不看讲义，独立完成。</p><div class="qfoot"><button class="btn primary" id="start">开始周测</button></div></div>';
        $('#start', stage).onclick = function () { view.started = true; lessonView(); };
      } else Quiz(stage, testSet(L), 'test', function () { finishDay(); }, { minutes: L.minutes, doneLabel: '完成周测' });
      return;
    }
    if (L.kind === 'flex') {
      if (!view.part) {
        var rs = redoSet(12);
        if (rs.length) Quiz(stage, rs, 'redo', function () { view.part = 2; lessonView(); }, { doneLabel: '接着练薄弱点' });
        else { view.part = 2; lessonView(); }
      } else {
        var fx = flexSet(L);
        stage.innerHTML = '<div class="lead pad">' + (fx.kp ? '最近正确率最低的知识点是「' + esc(fx.kp) + '」，下面 ' + L.count + ' 题都练它。' : '还没有足够的记录来判断薄弱点，下面随机练 ' + L.count + ' 题。') + '</div><div id="fq"></div>';
        Quiz($('#fq', stage), fx.qs, 'extra', function () { finishDay(); }, { doneLabel: '完成' });
      }
      return;
    }
    if (step === 'review') {
      var rv = reviewSet(L.day);
      if (!rv.length) empty('第 1 天没有旧内容可以回放，直接进入新知。', '进入新知');
      else Quiz(stage, rv, 'review', nextStep, { doneLabel: '进入新知' });
    } else if (step === 'teach') teachView(stage, L, nextStep);
    else if (step === 'practice') Quiz(stage, practiceSet(L.day, 10), 'practice', nextStep, { doneLabel: '去做错题' });
    else if (step === 'redo') {
      var rd = redoSet(6);
      if (!rd.length) {
        var nw = S.wrongList().length;
        stage.innerHTML = '<div class="result"><p class="lead">今天没有到期的错题。' + (nw ? '错题本里现有 ' + nw + ' 类题，最早的明天到期。想现在看原题或提前练，可以去错题本。' : '') + '</p><div class="qfoot">' + (nw ? '<button class="btn" id="toWrong">去错题本</button>　' : '') + '<button class="btn primary" id="fin">完成今天</button></div></div>';
        $('#fin', stage).onclick = finishDay;
        if (nw) $('#toWrong', stage).onclick = function () { S.markDone(L.day); go({ name: 'wrong' }); };
      }
      else Quiz(stage, rd, 'redo', finishDay, { doneLabel: '完成今天' });
    }
  }

  function teachView(stage, L, next) {
    var h = '<div class="teach"><div class="notes">';
    h += '<section><h3>先问一个问题</h3><p class="hook">' + L.hook + '</p></section>';
    h += '<section><h3>要讲清的几句话</h3><ol class="def">' + L.define.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ol></section>';
    h += '<section><h3>例题</h3>';
    L.examples.forEach(function (ex, k) {
      h += '<div class="ex"><p class="exq"><b>例 ' + (k + 1) + '</b>　' + esc(ex.q) + '</p><button class="btn ghost" data-show="' + k + '">看步骤和答案</button><div class="exs" id="exs' + k + '" hidden><ol>' + ex.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="ans">答：' + esc(ex.ans) + '</p></div></div>';
    });
    h += '</section><section><h3>典型错误</h3><div class="pit"><p class="bad"><b>错误说法</b>　' + esc(L.pitfall.wrong) + '</p><p><b>错在哪里</b>　' + esc(L.pitfall.why) + '</p><p class="good"><b>正确说法</b>　' + esc(L.pitfall.right) + '</p></div></section>';
    h += '<section><h3>与 AI 的联系：' + esc(L.ai.title) + '</h3>' + L.ai.paras.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</section>';
    h += '</div><aside><div id="demo"></div><div class="outline"><h3>讲授提纲（10 分钟）</h3><ol>' + L.outline.map(function (o) { return '<li><span>' + o[0] + '</span>' + esc(o[1]) + '</li>'; }).join('') + '</ol></div><button class="btn primary block" id="toPractice">讲完了，开始练习</button></aside></div>' + sign();
    stage.innerHTML = h;
    if (L.demo.type === 'line') LineDemo($('#demo', stage), L.demo); else BarsDemo($('#demo', stage), L.demo);
    $('#toPractice', stage).onclick = next;
    $all('[data-show]', stage).forEach(function (b) {
      b.onclick = function () { $('#exs' + b.dataset.show, stage).hidden = false; b.remove(); };
    });
  }

  function wrongView() {
    var list = S.wrongList(), t = S.today(), due = list.filter(function (w) { return w.due <= t; }), h = '';
    h += '<header class="bar"><button class="back" data-go="' + (view.run ? 'wrong' : 'home') + '">返回</button><div class="bt"><span>错题本</span>看原题，换一组数重做</div></header><main id="stage">';
    if (view.run) {
      var ids = view.run === 'due' ? due.map(function (w) { return w.id; }) : (view.run === 'all' ? list.map(function (w) { return w.id; }) : [view.run]);
      var qs = makeMany(C.shuffle(ids).slice(0, 20).map(function (id) { return TPL[id]; }).filter(Boolean));
      h += '</main>'; root.innerHTML = h;
      /* 到期的算"重做"（计入连对），没到期的算"提前练"（不计入） */
      Quiz($('#stage'), qs, function (q) { var w = S.data().wrong[q.tpl]; return w && w.due <= S.today() ? 'redo' : 'extra'; }, function () { go({ name: 'wrong' }); }, { doneLabel: '回到错题本' });
      return;
    }
    if (!list.length) h += '<div class="result"><p class="lead">错题本现在是空的。做错的题会连同原题自动记到这里。</p></div>';
    else {
      h += '<div class="pad"><p class="lead">共 ' + list.length + ' 类题，今天到期 ' + due.length + ' 类。</p>';
      h += '<p class="rule">每一类都可以点开看当时做错的原题，也可以随时换一组数重做。<b>计入"连对三次"的只有到期那天的重做</b>：做错后 1 天到期，做对一次隔 3 天，再做对隔 7 天，第三次做对移出；中途再错，从头来。没到期时提前练，做对不计数，做错会重新计时。</p><p class="wbtns">';
      if (due.length) h += '<button class="btn primary" data-run="due">做今天到期的 ' + due.length + ' 类</button>';
      h += '<button class="btn' + (due.length ? '' : ' primary') + '" data-run="all">全部练一遍（' + Math.min(list.length, 20) + ' 题）</button></p>';
      list.forEach(function (w, k) {
        var isDue = w.due <= t;
        h += '<section class="wcard' + (isDue ? ' due' : '') + '"><div class="wtop"><div><div class="wkp">' + esc(w.kp) + '</div><div class="wmis">错因：' + esc(C.misLabel(w.last)) + '</div></div>';
        h += '<div class="wmeta"><span>已连对 <b>' + w.streak + ' / 3</b></span><span>' + (isDue ? '<b class="hotc">今天到期</b>' : shortDate(w.due) + ' 到期') + '</span></div>';
        h += '<div class="wact"><button class="btn ghost" data-open="' + k + '">看原题</button><button class="btn ghost strong" data-run="' + esc(w.id) + '">换一组数重做</button></div></div>';
        h += '<div class="worig" id="worig' + k + '" hidden>';
        if (!w.items.length) h += '<p class="tip">这一类是在更新之前记下的，当时没有保存原题。点"换一组数重做"可以练同一类题；以后做错的题都会保存原题。</p>';
        w.items.slice().reverse().forEach(function (it) {
          h += '<div class="oq"><div class="odate">' + shortDate(it.d) + ' 做错</div><p class="ostem">' + esc(it.stem) + '</p>';
          if (it.opts) h += '<ul class="oopts">' + it.opts.map(function (o, n) { return '<li>' + String.fromCharCode(65 + n) + '. ' + esc(o) + '</li>'; }).join('') + '</ul>';
          h += '<p><b class="lab">当时的答案</b><span class="bad">' + esc(it.mine) + '</span></p><p><b class="lab">正确答案</b><span class="good">' + esc(it.right) + '</span></p><p><b class="lab">错因</b>' + esc(C.misLabel(it.mis)) + '</p><p><b class="lab">解析</b>' + esc(it.explain) + '</p></div>';
        });
        h += '</div></section>';
      });
      h += '</div>';
    }
    h += '</main>';
    root.innerHTML = h;
    $all('[data-run]').forEach(function (b) { b.onclick = function () { go({ name: 'wrong', run: b.dataset.run }); }; });
    $all('[data-open]').forEach(function (b) {
      b.onclick = function () { var el = $('#worig' + b.dataset.open); el.hidden = !el.hidden; b.textContent = el.hidden ? '看原题' : '收起原题'; };
    });
  }

  function summaryView() {
    var s = S.summary(7), h = '';
    h += '<header class="bar"><button class="back" data-go="home">返回</button><div class="bt"><span>周汇总</span>' + shortDate(s.from) + ' 至今</div></header><main id="stage"><div class="pad">';
    if (!s.total) h += '<p class="lead">最近 7 天还没有做题记录。</p>';
    else {
      h += '<div class="stats wide"><span>做题 <b>' + s.total + '</b></span><span>做对 <b>' + s.right + '</b></span><span>正确率 <b>' + Math.round(s.right * 100 / s.total) + '%</b></span><span>错题本现有 <b>' + s.wrongNow + '</b></span><span>已移出 <b>' + s.graduated + '</b></span></div>';
      h += '<table class="tb"><thead><tr><th>知识点（正确率从低到高）</th><th>题数</th><th>正确率</th><th>反复出现的错因</th></tr></thead><tbody>';
      s.rows.forEach(function (r) {
        h += '<tr><td>' + esc(r.kp) + '</td><td>' + r.n + '</td><td><div class="meter"><i style="width:' + r.rate + '%"></i></div>' + r.rate + '%</td><td>' + (r.top.length ? r.top.map(function (m) { return esc(C.misLabel(m.code)) + '（' + m.n + ' 次）'; }).join('<br>') : '没有错') + '</td></tr>';
      });
      h += '</tbody></table>';
    }
    h += '</div></main>';
    root.innerHTML = h;
  }

  function backupView() {
    var h = '<header class="bar"><button class="back" data-go="home">返回</button><div class="bt"><span>备份与说明</span></div></header><main id="stage"><div class="pad cols">';
    h += '<section><h3>记录存在哪里</h3><p>做题记录和错题本只保存在这台设备的这个浏览器里，不会上传到任何地方。清除浏览器数据会把它们一起清掉，所以建议每周导出一次备份。</p>';
    h += '<p><button class="btn primary" id="exp">导出备份</button></p><p class="tip" id="expmsg"></p>';
    h += '<h3>恢复记录</h3><p>把导出的备份内容粘贴到下面，再点"导入"。导入会覆盖现在的记录。</p><textarea id="imp" rows="5" placeholder="把备份内容粘贴在这里"></textarea><p><button class="btn" id="impb">导入</button></p><p class="tip" id="impmsg"></p></section>';
    h += '<section><h3>关于考试范围</h3><p>本工具覆盖的数学范围是：总数、平均数、最大值、最小值、占比；二维笛卡尔坐标系、向量的意义与距离计算、众数与中位数。负数、百分数、勾股关系是为此准备的预备课。</p><p>这份范围来自公开的课程介绍，<b>还没有和官方大纲原文逐字核对</b>，请以主办方发布的大纲为准。</p><h3>关于这份材料</h3><p>' + esc(C.SIGN.line1) + '</p><p>' + esc(C.SIGN.line2) + '</p><p>题目全部原创，免费使用。</p></section>';
    h += '</div></main>';
    root.innerHTML = h;
    $('#exp').onclick = function () {
      var txt = S.exportText(), msg = $('#expmsg');
      try {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
        a.download = 'CAICP数学记录-' + S.today() + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        msg.textContent = '已生成备份文件。如果没有看到下载，可以直接复制下面这段文字保存。';
      } catch (e) { msg.textContent = '这个浏览器不能直接下载，请复制下面这段文字保存。'; }
      $('#imp').value = txt;
    };
    $('#impb').onclick = function () {
      try { S.importText($('#imp').value.trim()); $('#impmsg').textContent = '导入成功。'; }
      catch (e) { $('#impmsg').textContent = '导入失败：内容不是本工具的备份。'; }
    };
  }

  function render() {
    if (view.name === 'home') homeView();
    else if (view.name === 'lesson') lessonView();
    else if (view.name === 'wrong') wrongView();
    else if (view.name === 'summary') summaryView();
    else if (view.name === 'backup') backupView();
  }

  document.addEventListener('DOMContentLoaded', function () {
    root = document.getElementById('app');
    TPL = C.tplIndex();
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-go], [data-day], [data-step]'); if (!t) return;
      if (t.dataset.go) go({ name: t.dataset.go });
      else if (t.dataset.day) go({ name: 'lesson', day: +t.dataset.day, step: 'review' });
      else if (t.dataset.step) go({ name: 'lesson', day: view.day, step: t.dataset.step });
    });
    render();
  });
})();
