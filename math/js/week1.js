/* 第 1 周内容：负数与数轴（预备课）；总数、最大值、最小值、平均数
 * 网页、讲授提纲、图片版讲义都读这一份数据。题目全部原创。 */
(function (g) {
  'use strict';
  var C = g.CAICP, ri = C.ri, pick = C.pick, f = C.fmt, O = C.opt, OK = C.okOpt;
  var DAYS5 = ['周一', '周二', '周三', '周四', '周五'];
  var PAPER = '#faf6ec';

  /* 判断题：从一组说法里随机取一句 */
  function judgeFrom(pool) {
    return function () {
      var it = pick(pool);
      return typeof it === 'function' ? it() : it;
    };
  }
  function J(stem, answer, mis, explain) { return { stem: stem, answer: answer, mis: mis, explain: explain }; }

  /* 整数平均数的一组数据 */
  function meanData(n, lo, hi, distinct) {
    for (var k = 0; k < 500; k++) {
      var v = distinct ? C.distinct(n - 1, lo, hi) : [];
      if (!distinct) for (var i = 0; i < n - 1; i++) v.push(ri(lo, hi));
      var s = C.sum(v), need = (n - (s % n)) % n, cands = [];
      for (var x = lo; x <= hi; x++) if (x % n === need && (!distinct || v.indexOf(x) < 0)) cands.push(x);
      if (!cands.length) continue;
      v.push(pick(cands));
      return C.shuffle(v);
    }
    return null;
  }

  var CTX = [
    { who: '观鸟小组五天看到的鸟的只数', unit: ' 只', lo: 6, hi: 25 },
    { who: '图书角五天借出的书的本数', unit: ' 本', lo: 6, hi: 30 },
    { who: '五个小组收集的废电池的节数', unit: ' 节', lo: 8, hi: 40 },
    { who: '小卖部五天卖出的酸奶的瓶数', unit: ' 瓶', lo: 10, hi: 45 }
  ];

  /* ================= 第 1 天 ================= */
  var SCN = [
    { pos: '零上', neg: '零下', u: '℃', lo: 1, hi: 25 },
    { pos: '收入', neg: '支出', u: ' 元', lo: 10, hi: 90, state: function (b) { return '现在一共有 ' + b + ' 元'; } },
    { pos: '向东走', neg: '向西走', u: ' 米', lo: 5, hi: 60, state: function (b) { return '一共走了 ' + b + ' 米，方向不知道'; } },
    { pos: '水位上升', neg: '水位下降', u: ' 厘米', lo: 2, hi: 30, state: function (b) { return '现在的水位是 ' + b + ' 厘米'; } },
    { pos: '存入', neg: '取出', u: ' 元', lo: 20, hi: 500, state: function (b) { return '存折上还有 ' + b + ' 元'; } }
  ];

  C.lessons.push({
    day: 1, kind: 'lesson', pre: true,
    title: '负数：比 0 还小的数',
    kp: ['负数的意义'],
    hook: '上海冬天的早晨是 3℃，哈尔滨是零下 15℃。"零下 15"怎么用一个数写出来？',
    define: [
      '比 0 大的数叫<b>正数</b>，如 3、+3、0.5。正号"+"可以省略不写。',
      '比 0 小的数叫<b>负数</b>，在数的前面写"−"，如 −15，读作"负十五"。',
      '<b>0 既不是正数，也不是负数</b>，它是正数和负数的分界。',
      '正数和负数用来表示<b>意义相反</b>的两种量：零上和零下，收入和支出，上升和下降。'
    ],
    examples: [
      { q: '如果收入 50 元记作 +50 元，那么支出 20 元记作什么？',
        steps: ['收入和支出意义相反。', '收入用正数表示，支出就用负数表示。'], ans: '−20 元' },
      { q: '水位上升 8 厘米记作 +8 厘米。−5 厘米表示什么？',
        steps: ['正数表示上升，负数就表示下降。', '−5 厘米里的 5，是下降了多少。'], ans: '水位下降 5 厘米' }
    ],
    pitfall: {
      wrong: '0 是最小的数。',
      why: '学了负数以后，比 0 小的数有无数个：−1、−2、−100……',
      right: '0 是正数和负数的分界，不是最小的数。'
    },
    ai: {
      title: '预测猜高了，还是猜低了？',
      fig: function () { return C.numberLine({ min: 17, max: 26, w: 900, h: 215, fs: 28, pts: [{ v: 20, label: '预测', color: C.COLORS.red }, { v: 23, label: '实际', color: C.COLORS.teal }], spans: [{ a: 20, b: 23, label: '猜低了 3℃，记作 −3℃', color: C.COLORS.red }] }); },
      paras: [
        'AI 做预测时，总会和真实结果有差距，这个差距叫<b>误差</b>。',
        '我们规定：猜高了记作正，猜低了记作负。预测 20℃，实际 23℃，猜低了 3℃，误差就记作 −3℃。',
        '有了正负号，计算机就知道下一次该把预测往高调，还是往低调。'
      ]
    },
    outline: [
      ['2 分钟', '问：零下 15℃ 怎么写成一个数？让孩子先自己想办法，再给出写法。'],
      ['3 分钟', '讲正数、负数的写法和读法。单独强调：0 两边都不属于。'],
      ['3 分钟', '用右边的数轴，把点拖到 0 的左边，看数怎么变。今天只认位置，不比大小。'],
      ['2 分钟', '说三组意义相反的量，再让孩子自己举一组。']
    ],
    demo: { type: 'line', two: false },
    fig: function () {
      return C.numberLine({ min: -6, max: 6, w: 900, h: 160, fs: 28,
        pts: [{ v: -4, label: '−4', color: C.COLORS.red }, { v: 3, label: '+3', color: C.COLORS.teal }] });
    },
    cardQuiz: [
      { q: '零上 6℃ 记作 +6℃，零下 9℃ 记作（　　）。', a: '−9℃' },
      { q: '向东走 30 米记作 +30 米，−12 米表示（　　）。', a: '向西走 12 米' },
      { q: '判断：0 是正数。', a: '错，0 既不是正数也不是负数' },
      { q: '下面哪些是负数？　7，−2，0，−0.5，+4', a: '−2 和 −0.5' }
    ],
    templates: [
      { id: 'd1-express', kp: '负数的意义', type: 'choice', gen: function () {
        var S = pick(SCN), ab = C.distinct(2, S.lo, S.hi), a = ab[0], b = ab[1];
        return {
          stem: '如果' + S.pos + ' ' + a + S.u + '记作 +' + a + S.u + '，那么' + S.neg + ' ' + b + S.u + '记作什么？',
          opts: [OK('−' + b + S.u), O('+' + b + S.u, 'neg-ignore'), O('−' + a + S.u, 'neg-wrongnum'), O('+' + a + S.u, 'neg-wrongnum')],
          explain: S.pos + '和' + S.neg + '意义相反。' + S.pos + '用正数表示，' + S.neg + '就用负数表示，所以' + S.neg + ' ' + b + S.u + '记作 −' + b + S.u + '。'
        };
      } },
      { id: 'd1-meaning', kp: '负数的意义', type: 'choice', gen: function () {
        var S = pick(SCN.slice(1)), ab = C.distinct(2, S.lo, S.hi), a = ab[0], b = ab[1];
        return {
          stem: '把' + S.pos + ' ' + a + S.u + '记作 +' + a + S.u + '。那么 −' + b + S.u + '表示什么？',
          opts: [OK(S.neg + ' ' + b + S.u), O(S.pos + ' ' + b + S.u, 'neg-dir'), O(S.neg + ' ' + a + S.u, 'neg-wrongnum'), O(S.state(b), 'neg-state')],
          explain: '正数表示' + S.pos + '，负数就表示相反的' + S.neg + '。−' + b + S.u + '表示' + S.neg + ' ' + b + S.u + '。'
        };
      } },
      { id: 'd1-classify', kp: '负数的意义', type: 'multi', gen: function () {
        var target = pick(['负数', '负数', '正数']);
        var negs = C.distinct(2, 1, 20), pos = C.distinct(2, 1, 20), dec = pick([0.5, 1.5, 2.5, 0.8, 3.2]);
        var items = [
          { t: '0', sign: 0 },
          { t: '−' + negs[0], sign: -1 }, { t: '−' + negs[1], sign: -1 }, { t: '−' + dec, sign: -1 },
          { t: String(pos[0]), sign: 1 }, { t: '+' + pos[1], sign: 1 }
        ];
        var want = target === '负数' ? -1 : 1;
        var right = items.filter(function (i) { return i.sign === want; }).map(function (i) { return i.t; });
        return {
          stem: '下面哪些是' + target + '？（多选，少选不得分）',
          opts: items.map(function (i) {
            if (i.sign === want) return OK(i.t);
            return O(i.t, i.sign === 0 ? 'zero-sign' : (want === -1 ? 'neg-ignore' : 'neg-dir'));
          }),
          explain: target + '是 ' + right.join('、') + '。0 既不是正数也不是负数；前面带"+"或什么都不带的是正数，带"−"的是负数。'
        };
      } },
      { id: 'd1-judge', kp: '负数的意义', type: 'judge', gen: judgeFrom([
        J('0 是正数。', false, 'zero-sign', '0 既不是正数，也不是负数。'),
        J('0 既不是正数，也不是负数。', true, 'zero-sign', '0 是正数和负数的分界。'),
        J('负数都比 0 小。', true, 'neg-none', '比 0 小的数才叫负数。'),
        J('没有比 0 更小的数。', false, 'neg-none', '负数都比 0 小，如 −1、−20。'),
        J('一个数不是正数，就一定是负数。', false, 'zero-sign', '还有 0。0 既不是正数，也不是负数。'),
        function () { var a = ri(2, 30); return J('+' + a + ' 和 ' + a + ' 是同一个数。', true, 'neg-ignore', '正号可以省略不写，+' + a + ' 就是 ' + a + '。'); },
        function () { var a = ri(2, 30); return J('−' + a + ' 和 ' + a + ' 是同一个数。', false, 'neg-ignore', '−' + a + ' 是负数，比 0 小；' + a + ' 是正数，比 0 大。'); },
        function () { var a = ri(2, 20); return J('气温 −' + a + '℃ 比 0℃ 更冷。', true, 'neg-none', '−' + a + '℃ 是零下 ' + a + '℃，比 0℃ 冷。'); }
      ]) },
      { id: 'd1-ai-error', kp: '负数的意义', type: 'choice', ai: true, gen: function () {
        var pq = C.distinct(2, 10, 35), p = pq[0], q = pq[1], d = p - q;
        return {
          stem: '一个 AI 模型预测明天的气温。规定：预测得比实际高，误差记作正；预测得比实际低，误差记作负。它预测 ' + p + '℃，实际是 ' + q + '℃。这次的误差记作多少？',
          opts: [OK(C.fmtPlus(d) + '℃'), O(C.fmtPlus(-d) + '℃', 'neg-dir'), O(C.fmtPlus(d > 0 ? p : -p) + '℃', 'neg-wrongnum'), O('0℃', 'calc')],
          explain: '预测 ' + p + '℃，实际 ' + q + '℃，预测比实际' + (d > 0 ? '高' : '低') + ' ' + Math.abs(d) + '℃，所以误差记作 ' + C.fmtPlus(d) + '℃。'
        };
      } },
      { id: 'd1-write', kp: '负数的意义', type: 'number', gen: function () {
        var k = ri(0, 2), b, stem, unit, ex;
        if (k === 0) { b = ri(1, 4); unit = '层'; stem = '一栋大楼把地面以上第 3 层记作 +3 层。地面以下第 ' + b + ' 层是停车场，应记作多少层？'; ex = '地面以上用正数，地面以下就用负数。'; }
        else if (k === 1) { b = ri(2, 20) * 10; unit = '米'; stem = '把高出海平面 100 米记作 +100 米。一处海沟低于海平面 ' + b + ' 米，应记作多少米？'; ex = '高出海平面用正数，低于海平面就用负数。'; }
        else { b = ri(2, 25); unit = '℃'; stem = '零上 5℃ 记作 +5℃。零下 ' + b + '℃ 应记作多少℃？'; ex = '零上用正数，零下就用负数。'; }
        return { stem: stem, unit: unit, answer: -b,
          diag: function (v) { return v === b ? 'neg-ignore' : null; },
          explain: ex + '答案是 −' + b + '。' };
      } }
    ]
  });

  /* ================= 第 2 天 ================= */
  C.lessons.push({
    day: 2, kind: 'lesson', pre: true,
    title: '数轴：给每个数一个位置',
    kp: ['数轴与比大小'],
    hook: '−8 和 −3，哪个大？只看数字，8 比 3 大。可是零下 8℃ 和零下 3℃，哪个更冷？',
    define: [
      '画一条直线，定好三样东西：<b>原点</b>（表示 0）、<b>正方向</b>（通常向右）、<b>单位长度</b>（一格多长）。这就是<b>数轴</b>。',
      '每个数在数轴上都有自己的位置：正数在 0 的右边，负数在 0 的左边。',
      '<b>数轴上，右边的数总比左边的数大。</b>',
      '所以负数离 0 越远就越小：−8 在 −3 的左边，−8 &lt; −3。'
    ],
    examples: [
      { q: '比较 −8 和 −3 的大小。',
        steps: ['在数轴上找到这两个数的位置。', '−8 在 −3 的左边，左边的数小。'], ans: '−8 < −3' },
      { q: '把 2，−5，0，−1 从小到大排列。',
        steps: ['想象它们在数轴上的位置，从左往右读。', '最左边是 −5，然后是 −1，再是 0，最右边是 2。'], ans: '−5 < −1 < 0 < 2' }
    ],
    pitfall: {
      wrong: '8 比 3 大，所以 −8 比 −3 大。',
      why: '负数在 0 的左边。数字越大，离 0 越远，位置越靠左，这个数反而越小。',
      right: '−8 < −3。零下 8℃ 比零下 3℃ 更冷。'
    },
    ai: {
      title: '让计算机比大小、排顺序',
      fig: function () { return C.numberLine({ min: -7, max: 5, w: 900, h: 160, fs: 28, pts: [{ v: -6, label: '最冷', color: C.COLORS.red }, { v: 2, color: C.COLORS.mute }, { v: -1, color: C.COLORS.mute }, { v: 0, color: C.COLORS.mute }, { v: 4, color: C.COLORS.mute }] }); },
      paras: [
        '计算机处理数据时，常常要先比大小、排顺序：找出最冷的一天，找出得分最低的一次。',
        '数据里只要有负数，比大小就要按数轴上的位置来，不能只看数字。',
        '气温记录 −6，2，−1，0，4 当中，最冷的是 −6，不是 −1，也不是 0。'
      ]
    },
    outline: [
      ['2 分钟', '抛出"−8 和 −3 哪个大"，让孩子说理由，再用气温检验。'],
      ['3 分钟', '画数轴，讲清原点、正方向、单位长度。在右边点出 3、−3、−8。'],
      ['3 分钟', '打开两个点，拖动它们，看大于号、小于号什么时候翻转。总结：右边的大。'],
      ['2 分钟', '口头给 4 个数，让孩子从小到大排。']
    ],
    demo: { type: 'line', two: true, compare: true },
    fig: function () {
      return C.numberLine({ min: -9, max: 5, w: 900, h: 160, fs: 28,
        pts: [{ v: -8, label: '−8', color: C.COLORS.red }, { v: -3, label: '−3', color: C.COLORS.teal }] });
    },
    cardQuiz: [
      { q: '在 ○ 里填 >、< 或 =：　−7 ○ −4', a: '<' },
      { q: '把 3，−6，0，−2 从小到大排列。', a: '−6 < −2 < 0 < 3' },
      { q: '数轴上一个点在 2，向左移动 5 格，到达（　　）。', a: '−3' },
      { q: '判断：所有负数都比 0 小。', a: '对' }
    ],
    templates: [
      { id: 'd2-plot', kp: '数轴与比大小', type: 'numberline', gen: function () {
        var n = ri(1, 9) * (Math.random() < 0.7 ? -1 : 1);
        return { stem: '在数轴上点出 ' + f(n) + ' 的位置。', answer: n, min: -10, max: 10,
          diag: function (v) { return v === -n ? 'neg-dir' : (Math.abs(v - n) === 1 ? 'nl-count' : null); },
          explain: f(n) + ' 在 0 的' + (n < 0 ? '左' : '右') + '边，离 0 有 ' + Math.abs(n) + ' 格。' };
      } },
      { id: 'd2-compare', kp: '数轴与比大小', type: 'choice', gen: function () {
        var t = ri(0, 2), x, y, ab;
        if (t === 0) { ab = C.distinct(2, 1, 20); x = -ab[0]; y = -ab[1]; }
        else if (t === 1) { x = -ri(5, 20); y = ri(1, 4); }
        else { x = -ri(1, 20); y = 0; }
        if (t > 0 && Math.random() < 0.5) { var tmp = x; x = y; y = tmp; }
        var sign = x > y ? '>' : '<', lo = Math.min(x, y), hi = Math.max(x, y);
        return {
          stem: f(x) + ' ○ ' + f(y) + '，○ 里应该填什么？', fixed: true,
          opts: ['>', '<', '='].map(function (s) { return s === sign ? OK(s) : O(s, s === '=' ? 'calc' : 'neg-abs'); }),
          explain: '在数轴上，' + f(lo) + ' 在 ' + f(hi) + ' 的左边，左边的数小，所以 ' + f(x) + ' ' + sign + ' ' + f(y) + '。'
        };
      } },
      { id: 'd2-order', kp: '数轴与比大小', type: 'choice', gen: function () {
        var neg = C.distinct(2, 1, 9).map(function (v) { return -v; }), pos = C.distinct(2, 0, 9);
        var all = neg.concat(pos), asc = all.slice().sort(function (a, b) { return a - b; });
        var shown = C.shuffle(all);
        if (shown.join() === asc.join()) shown.reverse();
        var j = function (arr) { return arr.map(f).join(' < '); };
        var byAbs = all.slice().sort(function (a, b) { return Math.abs(a) - Math.abs(b) || a - b; });
        var negRev = neg.slice().sort(function (a, b) { return b - a; }).concat(pos.slice().sort(function (a, b) { return a - b; }));
        return {
          stem: '把 ' + C.list(shown) + ' 从小到大排列，哪一个是对的？',
          opts: [OK(j(asc)), O(j(negRev), 'neg-abs'), O(j(byAbs), 'neg-abs'), O(j(asc.slice().reverse()), 'order-dir')],
          explain: '想象它们在数轴上的位置，从左往右读：' + j(asc) + '。'
        };
      } },
      { id: 'd2-judge', kp: '数轴与比大小', type: 'judge', gen: judgeFrom([
        function () { var ab = C.distinct(2, 1, 15), a = ab[0], b = ab[1];
          return J('−' + a + ' 比 −' + b + ' 大。', a < b, 'neg-abs', '−' + Math.max(a, b) + ' 在 −' + Math.min(a, b) + ' 的左边，所以 −' + Math.max(a, b) + ' 更小。'); },
        J('数轴上，右边的点表示的数总比左边的大。', true, 'order-dir', '这是数轴上比大小的规则。'),
        J('所有负数都比 0 小。', true, 'neg-none', '负数都在 0 的左边。'),
        J('0 比所有的负数都大。', true, 'neg-none', '0 在所有负数的右边。'),
        J('负数离 0 越远，这个负数就越小。', true, 'neg-abs', '离 0 越远，位置越靠左，数越小。'),
        function () { var a = ri(2, 12); return J('在数轴上，−' + a + ' 在 0 的右边。', false, 'neg-dir', '负数都在 0 的左边。'); },
        function () { var a = ri(6, 15), b = ri(1, 4), big = Math.random() < 0.5;
          return J('−' + a + ' 比 ' + b + (big ? ' 大。' : ' 小。'), !big, 'neg-abs', '负数都比正数小，−' + a + ' < ' + b + '。'); }
      ]) },
      { id: 'd2-move', kp: '数轴与比大小', type: 'choice', gen: function () {
        var s = ri(-6, 6), k = ri(2, 8), left = Math.random() < 0.6, r = left ? s - k : s + k, opp = left ? s + k : s - k;
        return {
          stem: '数轴上一个点在 ' + f(s) + '，向' + (left ? '左' : '右') + '移动 ' + k + ' 格，到达哪个数？',
          opts: [OK(f(r)), O(f(opp), 'neg-dir'), O(f(-r), 'neg-ignore'), O(f(r + pick([1, -1])), 'nl-count')],
          explain: '向' + (left ? '左移动，数变小' : '右移动，数变大') + '。从 ' + f(s) + ' 往' + (left ? '左' : '右') + '数 ' + k + ' 格，到达 ' + f(r) + '。'
        };
      } },
      { id: 'd2-ai-min', kp: '数轴与比大小', type: 'choice', ai: true, gen: function () {
        var nn = ri(2, 3), neg = C.distinct(nn, 1, 12).map(function (v) { return -v; }), pos = C.distinct(5 - nn, 0, 9);
        var all = C.shuffle(neg.concat(pos)), mn = C.min(all);
        return {
          stem: '气象站的 AI 要从五天的最低气温记录里找出最冷的一天。记录（℃）：' + C.list(all) + '。最冷那天的气温是多少？',
          opts: [OK(f(mn) + '℃'), O(f(C.max(neg)) + '℃', 'neg-abs'), O(f(C.max(all)) + '℃', 'order-dir'), O(f(C.min(pos)) + '℃', 'neg-ignore')],
          explain: '最冷就是气温最低。在数轴上最靠左的是 ' + f(mn) + '，所以最冷那天是 ' + f(mn) + '℃。'
        };
      } }
    ]
  });

  /* ================= 第 3 天 ================= */
  C.lessons.push({
    day: 3, kind: 'lesson', pre: true,
    title: '数轴上的距离：隔了几格',
    kp: ['数轴上的距离'],
    hook: '−3 和 4 之间隔了几格？直接算 4 − 3 行不行？',
    define: [
      '数轴上两个点之间隔了几格，就是这两个点的<b>距离</b>。',
      '两个点在 0 的<b>同一侧</b>：用离 0 远的格数，减去离 0 近的格数。',
      '两个点在 0 的<b>两侧</b>：分成两段，先到 0，再从 0 出发，<b>两段相加</b>。',
      '距离只回答"隔多远"，不管方向，所以<b>距离不会是负数</b>。'
    ],
    examples: [
      { q: '−3 和 4 之间的距离是多少？',
        steps: ['−3 在 0 的左边，4 在 0 的右边，两个点在 0 的两侧。', '从 −3 到 0 是 3 格，从 0 到 4 是 4 格。', '3 + 4 = 7'], ans: '7' },
      { q: '−9 和 −2 之间的距离是多少？',
        steps: ['两个点都在 0 的左边，在同一侧。', '−9 离 0 有 9 格，−2 离 0 有 2 格。', '9 − 2 = 7'], ans: '7' }
    ],
    pitfall: {
      wrong: '−3 和 4 的距离是 4 − 3 = 1。',
      why: '这两个点在 0 的两侧，中间要跨过 0，两段应该相加，不是相减。',
      right: '3 + 4 = 7。拿不准时，在数轴上数一数格子。'
    },
    ai: {
      title: '离谁近，就像谁',
      fig: function () { return C.numberLine({ min: -4, max: 8, w: 900, h: 215, fs: 28, pts: [{ v: -2, label: 'A 类', color: C.COLORS.red }, { v: 6, label: 'B 类', color: C.COLORS.teal }, { v: 1, label: '新样本', color: C.COLORS.gold }], spans: [{ a: -2, b: 1, label: '3 格', color: C.COLORS.red }, { a: 1, b: 6, label: '5 格', color: C.COLORS.teal }] }); },
      paras: [
        'AI 判断两样东西像不像，常用的办法是算<b>距离</b>：距离越小，越相像。',
        '数轴上，A 类的代表点在 −2，B 类的代表点在 6，新来的样本在 1。它到 A 是 3 格，到 B 是 5 格，离 A 更近，就归为 A 类。',
        '这是按距离分类最简单的样子。以后学了坐标和向量，同样的想法可以搬到平面上。'
      ]
    },
    outline: [
      ['2 分钟', '问 −3 和 4 隔几格，让孩子在数轴上一格一格数。'],
      ['3 分钟', '同一侧：远的减近的。用两个正数、两个负数各做一例。'],
      ['3 分钟', '两侧：分两段相加。右边拖动两个点，看距离怎么变。'],
      ['2 分钟', '强调距离不会是负数，再引出"离谁近就像谁"。']
    ],
    demo: { type: 'line', two: true, dist: true },
    fig: function () {
      return C.numberLine({ min: -5, max: 6, w: 900, h: 215, fs: 28,
        pts: [{ v: -3, color: C.COLORS.red }, { v: 4, color: C.COLORS.teal }],
        spans: [{ a: -3, b: 0, label: '3 格', color: C.COLORS.red }, { a: 0, b: 4, label: '4 格', color: C.COLORS.teal }] });
    },
    cardQuiz: [
      { q: '数轴上 2 和 9 之间的距离是（　　）。', a: '7' },
      { q: '数轴上 −4 和 5 之间的距离是（　　）。', a: '9' },
      { q: '数轴上 −8 和 −1 之间的距离是（　　）。', a: '7' },
      { q: '−3，2，6 三个数中，离 0 最近的是（　　）。', a: '2' }
    ],
    templates: [
      { id: 'd3-dist-pos', kp: '数轴上的距离', type: 'number', gen: function () {
        var ab = C.distinct(2, 1, 20), lo = Math.min(ab[0], ab[1]), hi = Math.max(ab[0], ab[1]);
        return { stem: '数轴上 ' + ab[0] + ' 和 ' + ab[1] + ' 之间的距离是多少？', answer: hi - lo,
          diag: function (v) { return v === lo + hi ? 'dist-add' : (v === lo - hi ? 'dist-neg' : null); },
          explain: '两个点都在 0 的右边，在同一侧。' + hi + ' − ' + lo + ' = ' + (hi - lo) + '。' };
      } },
      { id: 'd3-dist-cross', kp: '数轴上的距离', type: 'number', gen: function () {
        var a = ri(1, 12), b = ri(1, 12), first = Math.random() < 0.5;
        return { stem: '数轴上 ' + (first ? '−' + a + ' 和 ' + b : b + ' 和 −' + a) + ' 之间的距离是多少？', answer: a + b,
          diag: function (v) { return (v === Math.abs(b - a)) ? 'dist-cross' : (v === -(a + b) ? 'dist-neg' : null); },
          explain: '两个点在 0 的两侧。−' + a + ' 到 0 是 ' + a + ' 格，0 到 ' + b + ' 是 ' + b + ' 格，' + a + ' + ' + b + ' = ' + (a + b) + '。' };
      } },
      { id: 'd3-dist-neg', kp: '数轴上的距离', type: 'number', gen: function () {
        var ab = C.distinct(2, 1, 15), lo = Math.min(ab[0], ab[1]), hi = Math.max(ab[0], ab[1]);
        return { stem: '数轴上 −' + ab[0] + ' 和 −' + ab[1] + ' 之间的距离是多少？', answer: hi - lo,
          diag: function (v) { return v === lo + hi ? 'dist-add' : (v === lo - hi ? 'dist-neg' : null); },
          explain: '两个点都在 0 的左边，在同一侧。−' + hi + ' 离 0 有 ' + hi + ' 格，−' + lo + ' 离 0 有 ' + lo + ' 格，' + hi + ' − ' + lo + ' = ' + (hi - lo) + '。' };
      } },
      { id: 'd3-nearest', kp: '数轴上的距离', type: 'choice', gen: function () {
        var c = ri(-5, 5), s = pick([1, -1]), d1 = ri(1, 3);
        var near = c + s * d1, far = c - s * (d1 + ri(1, 4));
        var trap = c !== 0 ? -c : s * (d1 + ri(2, 5));
        var cands = [near, trap, far];
        var ds = cands.map(function (v) { return Math.abs(v - c); });
        if (cands[0] === cands[1] || cands[1] === cands[2] || cands[0] === cands[2]) return null;
        if (cands.indexOf(c) >= 0) return null;
        if (ds[1] <= ds[0] || ds[2] <= ds[0]) return null;
        var shown = C.shuffle(cands);
        return {
          stem: '数轴上有三个数：' + C.list(shown) + '。哪一个离 ' + f(c) + ' 最近？',
          opts: [OK(f(near)), O(f(trap), c !== 0 ? 'neg-ignore' : 'dist-near'), O(f(far), 'dist-near')],
          explain: '逐个算到 ' + f(c) + ' 的距离：' + cands.map(function (v, i) { return f(v) + ' 是 ' + ds[i] + ' 格'; }).join('，') + '。最近的是 ' + f(near) + '。'
        };
      } },
      { id: 'd3-judge', kp: '数轴上的距离', type: 'judge', gen: judgeFrom([
        J('数轴上两点之间的距离可以是负数。', false, 'dist-neg', '距离只回答隔多远，不管方向，不会是负数。'),
        J('一个数离 0 越远，这个数就越大。', false, 'neg-abs', '往左离 0 越远，数越小，如 −9 比 −1 小。'),
        function () { var a = ri(2, 20); return J('−' + a + ' 到 0 的距离是 ' + a + '。', true, 'dist-neg', '−' + a + ' 在 0 的左边 ' + a + ' 格处。'); },
        function () { var a = ri(2, 20); return J('−' + a + ' 和 ' + a + ' 到 0 的距离相等。', true, 'dist-near', '它们一左一右，离 0 都是 ' + a + ' 格。'); },
        function () { var ab = C.distinct(2, 1, 12), a = ab[0], b = ab[1], t = Math.random() < 0.5;
          return J('数轴上 −' + a + ' 和 ' + b + ' 之间的距离是 ' + (t ? a + b : Math.abs(b - a)) + '。', t, 'dist-cross', '两个点在 0 的两侧，' + a + ' + ' + b + ' = ' + (a + b) + '。'); },
        function () { var ab = C.distinct(2, 1, 12), a = ab[0], b = ab[1], t = Math.random() < 0.5;
          return J('数轴上 −' + a + ' 和 −' + b + ' 之间的距离是 ' + (t ? Math.abs(a - b) : a + b) + '。', t, 'dist-add', '两个点在 0 的同一侧，' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + '。'); }
      ]) },
      { id: 'd3-find', kp: '数轴上的距离', type: 'choice', gen: function () {
        var c = ri(1, 6) * pick([1, -1]), k = ri(2, 7);
        return {
          stem: '数轴上，到 ' + f(c) + ' 的距离是 ' + k + ' 的数有哪些？',
          opts: [OK(f(c - k) + ' 和 ' + f(c + k)), O('只有 ' + f(c + k), 'dist-oneside'), O('只有 ' + f(c - k), 'dist-oneside'), O(f(-k) + ' 和 ' + f(k), 'dist-from0')],
          explain: '从 ' + f(c) + ' 出发，往左 ' + k + ' 格是 ' + f(c - k) + '，往右 ' + k + ' 格是 ' + f(c + k) + '，两边各有一个。'
        };
      } },
      { id: 'd3-ai-nn', kp: '数轴上的距离', type: 'choice', ai: true, gen: function () {
        var a = ri(-8, 2), b = a + ri(4, 12), x = ri(a - 3, b + 3);
        if (x === a || x === b) return null;
        var dA = Math.abs(x - a), dB = Math.abs(x - b);
        var ans = dA < dB ? 'A 类' : (dB < dA ? 'B 类' : '一样近，分不出来');
        return {
          stem: '一个最简单的分类 AI 这样工作：新样本离哪一类的代表点更近，就归为哪一类。数轴上，A 类的代表点在 ' + f(a) + '，B 类的代表点在 ' + f(b) + '，新样本在 ' + f(x) + '。新样本应归为哪一类？',
          fixed: true,
          opts: ['A 类', 'B 类', '一样近，分不出来'].map(function (t) { return t === ans ? OK(t) : O(t, 'dist-near'); }),
          explain: '新样本到 A 的距离是 ' + dA + '，到 B 的距离是 ' + dB + '。' + (dA === dB ? '两边一样近，分不出来。' : '离 ' + ans + '的代表点更近，归为 ' + ans + '。')
        };
      } }
    ]
  });

  /* ================= 第 4 天 ================= */
  C.lessons.push({
    day: 4, kind: 'lesson',
    title: '总数、最大值、最小值',
    kp: ['总数、最大值、最小值'],
    hook: '观鸟小组五天看到的鸟的只数是 12、7、15、9、12。怎样用几个数，把这五天的情况说清楚？',
    define: [
      '把一组数据全部加起来，得到<b>总数</b>，也叫总和。',
      '一组数据里最大的那个数叫<b>最大值</b>，最小的那个数叫<b>最小值</b>。',
      '最大值、最小值说的是<b>数据本身</b>，不是它排在第几个。',
      '把数据的顺序打乱，总数、最大值、最小值都不变。'
    ],
    examples: [
      { q: '数据 12，7，15，9，12 的总数、最大值、最小值各是多少？',
        steps: ['总数：12 + 7 + 15 + 9 + 12 = 55', '逐个比较，最大的是 15，最小的是 7。'], ans: '总数 55，最大值 15，最小值 7' },
      { q: '五天的最低气温（℃）：−2，3，−6，0，1。最小值是多少？',
        steps: ['数据里有负数，按数轴上的位置比。', '最靠左的是 −6。'], ans: '−6' }
    ],
    pitfall: {
      wrong: '第 3 天看到的鸟最多，所以最大值是 3。',
      why: '3 是"第几天"，说的是位置。最大值要回答的是"最多有多少"。',
      right: '最大值是第 3 天的数据：15。'
    },
    ai: {
      title: '认识数据的三个基本动作',
      fig: function () { return C.bars({ vals: [12, 7, 15, 9, 12], labels: ['', 'min', 'max', '', ''], hi: 2, w: 900, h: 340, fs: 30, bg: PAPER }); },
      paras: [
        'AI 开始学习之前，先要了解手里的数据：一共多少，最多多少，最少多少。',
        '在 Python 语言里，这三件事各有一个现成的工具：<b>sum</b> 求总数，<b>max</b> 求最大值，<b>min</b> 求最小值。',
        '对数据 [12, 7, 15, 9, 12]：sum 得到 55，max 得到 15，min 得到 7。'
      ]
    },
    outline: [
      ['2 分钟', '读出五天的数据，问：怎么向别人汇报这五天的情况？'],
      ['3 分钟', '给出总数、最大值、最小值。在右边改动条形的高低，看三个数怎么跟着变。'],
      ['3 分钟', '分清"第几个"和"是多少"。再做一组含负数的数据，复习数轴。'],
      ['2 分钟', '提一句 Python 里的 sum、max、min，只认名字，不写程序。']
    ],
    demo: { type: 'bars', mean: false },
    fig: function () {
      return C.bars({ vals: [12, 7, 15, 9, 12], labels: DAYS5, hi: 2, w: 900, h: 320, fs: 30, bg: PAPER });
    },
    cardQuiz: [
      { q: '数据 8，14，6，11 的总数是（　　）。', a: '39' },
      { q: '数据 8，14，6，11 的最大值比最小值大（　　）。', a: '8' },
      { q: '数据 −3，−7，−1 的最大值是（　　）。', a: '−1' },
      { q: '判断：往一组数据里加入一个数，总数一定变大。', a: '错，加入 0 不变，加入负数变小' }
    ],
    templates: [
      { id: 'd4-sum', kp: '总数、最大值、最小值', type: 'number', gen: function () {
        var X = pick(CTX), v = []; for (var i = 0; i < 5; i++) v.push(ri(X.lo, X.hi));
        var s = C.sum(v);
        return { stem: X.who + '：' + C.list(v) + '。总数是多少？', unit: X.unit.trim(), answer: s,
          diag: function (x) {
            if (x === C.max(v)) return 'sum-vs-max';
            for (var i = 0; i < v.length; i++) if (x === s - v[i]) return 'sum-miss';
            return null;
          },
          explain: v.join(' + ') + ' = ' + s + '。' };
      } },
      { id: 'd4-maxmin', kp: '总数、最大值、最小值', type: 'choice', gen: function () {
        var X = pick(CTX), v = C.distinct(5, X.lo, X.hi), askMax = Math.random() < 0.5;
        var mx = C.max(v), mn = C.min(v), tgt = askMax ? mx : mn, oth = askMax ? mn : mx;
        var sorted = v.slice().sort(function (a, b) { return a - b; });
        var nb = askMax ? sorted[3] : sorted[1], pos = v.indexOf(tgt) + 1;
        return {
          stem: X.who + '，周一到周五依次是：' + C.list(v) + '。这组数据的' + (askMax ? '最大值' : '最小值') + '是多少？',
          opts: [OK(String(tgt)), O(String(oth), 'maxmin-swap'), O(String(pos), 'max-pos'), O(String(nb), 'max-last')],
          explain: '逐个比较，' + (askMax ? '最大' : '最小') + '的是' + DAYS5[pos - 1] + '的 ' + tgt + '。' + (askMax ? '最大值' : '最小值') + '是数据本身，不是它排第几。'
        };
      } },
      { id: 'd4-allneg', kp: '总数、最大值、最小值', type: 'choice', gen: function () {
        var v = C.distinct(4, 1, 15).map(function (x) { return -x; }), askMax = Math.random() < 0.6;
        var mx = C.max(v), mn = C.min(v), tgt = askMax ? mx : mn, oth = askMax ? mn : mx;
        var mid = v.filter(function (x) { return x !== mx && x !== mn; })[0];
        return {
          stem: '一组数据：' + C.list(v) + '。它的' + (askMax ? '最大值' : '最小值') + '是多少？',
          opts: [OK(f(tgt)), O(f(oth), 'neg-abs'), O(f(mid), 'max-last'), O(f(-tgt), 'neg-ignore')],
          explain: '这些数都是负数，按数轴上的位置比。最靠' + (askMax ? '右' : '左') + '的是 ' + f(tgt) + '，所以' + (askMax ? '最大值' : '最小值') + '是 ' + f(tgt) + '。'
        };
      } },
      { id: 'd4-range', kp: '总数、最大值、最小值', type: 'number', gen: function () {
        var cold = Math.random() < 0.35, v = C.distinct(5, cold ? 1 : 3, cold ? 12 : 30), head;
        if (cold) { var i = v.indexOf(C.min(v)); v[i] = -ri(1, 8); head = '五天的最低气温（℃）'; }
        else head = pick(CTX).who;
        var mx = C.max(v), mn = C.min(v);
        return { stem: head + '：' + C.list(v) + '。最大值比最小值大多少？', answer: mx - mn,
          diag: function (x) {
            if (mn > 0 && x === mx + mn) return 'dist-add';
            if (mn < 0 && x === mx + mn) return 'dist-cross';
            return null;
          },
          explain: '最大值是 ' + f(mx) + '，最小值是 ' + f(mn) + '。' + (mn < 0 ? '它们在 0 的两侧，' + mx + ' + ' + (-mn) : mx + ' − ' + mn) + ' = ' + (mx - mn) + '。' };
      } },
      { id: 'd4-missing', kp: '总数、最大值、最小值', type: 'number', gen: function () {
        var X = pick(CTX), v = []; for (var i = 0; i < 5; i++) v.push(ri(X.lo, X.hi));
        var s = C.sum(v), known = v.slice(0, 4), hid = v[4], ks = C.sum(known);
        return { stem: X.who + '，五天一共 ' + s + X.unit + '。其中四天分别是 ' + C.list(known) + '，剩下的一天是多少？', unit: X.unit.trim(), answer: hid,
          diag: function (x) { for (var i = 0; i < 4; i++) if (x === hid + known[i]) return 'sum-miss'; return null; },
          explain: '四天合计 ' + known.join(' + ') + ' = ' + ks + '。' + s + ' − ' + ks + ' = ' + hid + '。' };
      } },
      { id: 'd4-judge', kp: '总数、最大值、最小值', type: 'judge', gen: judgeFrom([
        J('一组数据的最大值和最小值可以相等。', true, 'max-once', '所有数据都相同时就相等，如 5，5，5。'),
        J('往一组数据里再加入一个数，总数一定变大。', false, 'sum-grow', '加入 0，总数不变；加入负数，总数变小。'),
        J('把一组数据的顺序打乱，总数、最大值、最小值都不变。', true, 'max-pos', '这三个数只和数据本身有关，和顺序无关。'),
        J('一组数据里，最大值只能出现一次。', false, 'max-once', '可以出现多次，如 3，9，9 里最大值 9 出现了两次。'),
        J('一组数据的最大值一定是正数。', false, 'neg-ignore', '数据全是负数时，最大值也是负数，如 −3，−8 的最大值是 −3。'),
        function () { var v = C.distinct(4, 2, 30), t = Math.random() < 0.5;
          return J('数据 ' + C.list(v) + ' 的最小值是 ' + (t ? C.min(v) : C.max(v)) + '。', t, 'maxmin-swap', '逐个比较，最小的是 ' + C.min(v) + '，最大的是 ' + C.max(v) + '。'); }
      ]) },
      { id: 'd4-ai-batch', kp: '总数、最大值、最小值', type: 'choice', ai: true, gen: function () {
        var v = []; for (var i = 0; i < 5; i++) v.push(ri(11, 20));
        var s = C.sum(v); if (s === 100) return null;
        return {
          stem: '一个识鸟 AI 分 5 批识别照片，每批 20 张。每批认对的张数：' + C.list(v) + '。它一共认对了多少张？',
          opts: [OK(s + ' 张'), O(C.max(v) + ' 张', 'sum-vs-max'), O((s - pick(v)) + ' 张', 'sum-miss'), O('100 张', 'sum-wrongset')],
          explain: '问的是认对的总数：' + v.join(' + ') + ' = ' + s + '。100 张是照片的总数，不是认对的张数。'
        };
      } },
      { id: 'd4-python', kp: '总数、最大值、最小值', type: 'choice', ai: true, gen: function () {
        var v = C.distinct(ri(4, 5), 2, 30), S = C.sum(v), M = C.max(v), m = C.min(v), k = ri(0, 2), expr, opts, ex;
        if (k === 0) { expr = 'max(数据) - min(数据)'; opts = [OK(String(M - m)), O(String(S), 'py-func'), O(String(M), 'py-func'), O(String(M + m), 'calc')]; ex = 'max 得 ' + M + '，min 得 ' + m + '，' + M + ' − ' + m + ' = ' + (M - m) + '。'; }
        else if (k === 1) { expr = 'sum(数据)'; opts = [OK(String(S)), O(String(M), 'sum-vs-max'), O(String(S - pick(v)), 'sum-miss'), O(String(v.length), 'py-func')]; ex = 'sum 求总数：' + v.join(' + ') + ' = ' + S + '。'; }
        else { expr = 'max(数据) + min(数据)'; opts = [OK(String(M + m)), O(String(S), 'py-func'), O(String(M - m), 'calc'), O(String(M), 'py-func')]; ex = 'max 得 ' + M + '，min 得 ' + m + '，' + M + ' + ' + m + ' = ' + (M + m) + '。'; }
        return {
          stem: '在 Python 里，sum 求总数，max 求最大值，min 求最小值。已知 数据 = [' + v.join(', ') + ']，那么 ' + expr + ' 的结果是多少？',
          opts: opts, explain: ex
        };
      } }
    ]
  });

  /* ================= 第 5 天 ================= */
  C.lessons.push({
    day: 5, kind: 'lesson',
    title: '平均数：移多补少',
    kp: ['平均数'],
    hook: '甲组 4 个人一共认出 36 种鸟，乙组 5 个人一共认出 40 种。哪一组平均每人认出得多？只比总数公平吗？',
    define: [
      '<b>平均数 = 总数 ÷ 个数。</b>',
      '它的意思是：把多的匀给少的，让每一份变得一样多，这时每一份是多少。',
      '平均数一定在最小值和最大值之间，但<b>不一定是数据里出现过的数</b>，也可以是小数。',
      '一个特别大或特别小的数，会把平均数往它那边拉。'
    ],
    examples: [
      { q: '数据 6，9，5，8 的平均数是多少？',
        steps: ['总数：6 + 9 + 5 + 8 = 28', '个数：4', '28 ÷ 4 = 7'], ans: '7' },
      { q: '5 次测验的平均分是 90 分，其中 4 次是 88，92，85，95。剩下的一次是多少分？',
        steps: ['总分：90 × 5 = 450', '已知的 4 次合计：88 + 92 + 85 + 95 = 360', '450 − 360 = 90'], ans: '90 分' }
    ],
    pitfall: {
      wrong: '6，9，5，8 的平均数是 6 + 9 + 5 + 8 = 28。',
      why: '只求了总数，没有除以个数。28 比最大值 9 还大，一看就不对。',
      right: '28 ÷ 4 = 7。平均数一定在最小值和最大值之间，可以用这一点检查。'
    },
    ai: {
      title: '用一个数说清模型准不准',
      fig: function () { return C.bars({ vals: [2, 0, 3, 1], labels: ['第 1 次', '第 2 次', '第 3 次', '第 4 次'], mean: 1.5, w: 900, h: 340, fs: 30, bg: PAPER }); },
      paras: [
        '一个 AI 模型预测了很多次，有的差得多，有的差得少。怎么用一个数说它准不准？',
        '常用的办法：把每一次"差了多少"加起来，再除以次数，得到<b>平均误差</b>。平均误差越小，模型越准。',
        '4 次预测分别差了 2、0、3、1，平均误差是 (2 + 0 + 3 + 1) ÷ 4 = 1.5。'
      ]
    },
    outline: [
      ['2 分钟', '甲组 36 种、乙组 40 种，但人数不同。问：怎么比才公平？引出"平均每人"。'],
      ['3 分钟', '给出公式。在右边调条形的高低，看红色虚线（平均数）怎么动，体会移多补少。'],
      ['3 分钟', '点"加入一个特别大的数"，看平均数被拉高。讨论：平均数是不是一定出现在数据里？'],
      ['2 分钟', '教一个检查办法：平均数必须在最小值和最大值之间。最后讲平均误差。']
    ],
    demo: { type: 'bars', mean: true },
    fig: function () {
      return C.bars({ vals: [6, 9, 5, 8], mean: 7, w: 900, h: 330, fs: 30, bg: PAPER });
    },
    cardQuiz: [
      { q: '数据 4，7，10，3 的平均数是（　　）。', a: '6' },
      { q: '6 个数的平均数是 8，它们的总数是（　　）。', a: '48' },
      { q: '4 个数的平均数是 10，其中 3 个是 7，12，9，第 4 个是（　　）。', a: '12' },
      { q: '判断：平均数一定是这组数据中的某一个数。', a: '错，如 2 和 3 的平均数是 2.5' }
    ],
    templates: [
      { id: 'd5-mean', kp: '平均数', type: 'number', gen: function () {
        var n = pick([4, 5]), v = meanData(n, 2, 20, false); if (!v) return null;
        var s = C.sum(v), m = s / n;
        return { stem: '数据 ' + C.list(v) + ' 的平均数是多少？', answer: m,
          diag: function (x) {
            if (x === s) return 'mean-nodiv';
            if (C.near(x, s / (n - 1)) || C.near(x, s / (n + 1))) return 'mean-count';
            return null;
          },
          explain: '总数 ' + v.join(' + ') + ' = ' + s + '，一共 ' + n + ' 个数，' + s + ' ÷ ' + n + ' = ' + f(m) + '。' };
      } },
      { id: 'd5-mean-choice', kp: '平均数', type: 'choice', gen: function () {
        var X = pick(CTX), v = meanData(5, X.lo, X.hi, true); if (!v) return null;
        var s = C.sum(v), m = s / 5, mm = (C.max(v) + C.min(v)) / 2;
        return {
          stem: X.who + '：' + C.list(v) + '。平均每天是多少？',
          opts: [OK(f(m) + X.unit), O(f(s) + X.unit, 'mean-nodiv'), O(f(v[2]) + X.unit, 'mean-mid'), O(f(mm) + X.unit, 'mean-maxmin')],
          explain: '总数 ' + v.join(' + ') + ' = ' + s + '，一共 5 天，' + s + ' ÷ 5 = ' + f(m) + '。'
        };
      } },
      { id: 'd5-total', kp: '平均数', type: 'number', gen: function () {
        var n = ri(3, 9), m = ri(4, 30);
        return { stem: n + ' 个数的平均数是 ' + m + '，这 ' + n + ' 个数的总数是多少？', answer: n * m,
          diag: function (x) { return x === n + m ? 'mean-inv' : (x === m ? 'mean-asvalue' : null); },
          explain: '平均数 = 总数 ÷ 个数，所以总数 = 平均数 × 个数：' + m + ' × ' + n + ' = ' + (n * m) + '。' };
      } },
      { id: 'd5-missing', kp: '平均数', type: 'number', gen: function () {
        var m = ri(80, 94), known = [];
        for (var i = 0; i < 4; i++) known.push(m + ri(-8, 6));
        var ks = C.sum(known), hid = 5 * m - ks;
        if (hid < 60 || hid > 100 || hid === m) return null;
        return { stem: '5 次测验的平均分是 ' + m + ' 分，其中 4 次是 ' + C.list(known) + '。剩下的一次是多少分？', unit: '分', answer: hid,
          diag: function (x) { return x === m ? 'mean-asvalue' : null; },
          explain: '总分 ' + m + ' × 5 = ' + (5 * m) + '，已知的 4 次合计 ' + ks + '，' + (5 * m) + ' − ' + ks + ' = ' + hid + '。' };
      } },
      { id: 'd5-outlier', kp: '平均数', type: 'choice', gen: function () {
        var v = meanData(4, 3, 20, false); if (!v) return null;
        var m = C.sum(v) / 4, r = Math.random(), x;
        if (r < 0.15) x = m; else if (r < 0.6) x = m + ri(5, 40); else x = Math.max(0, m - ri(2, m));
        var ans = x > m ? '变大' : (x < m ? '变小' : '不变');
        return {
          stem: '数据 ' + C.list(v) + ' 的平均数是 ' + m + '。再加入一个数 ' + x + ' 后，新的平均数会怎样？', fixed: true,
          opts: ['变大', '变小', '不变', '无法判断'].map(function (t) { return t === ans ? OK(t) : O(t, 'mean-outlier'); }),
          explain: '新加入的 ' + x + (x > m ? ' 比原来的平均数 ' + m + ' 大，会把平均数拉高。' : (x < m ? ' 比原来的平均数 ' + m + ' 小，会把平均数拉低。' : ' 正好等于原来的平均数，平均数不变。'))
        };
      } },
      { id: 'd5-judge', kp: '平均数', type: 'judge', gen: judgeFrom([
        J('平均数一定是这组数据中的某一个数。', false, 'mean-member', '不一定，如 2 和 3 的平均数是 2.5。'),
        J('平均数不会比最大值大，也不会比最小值小。', true, 'mean-nodiv', '移多补少之后，每一份一定在最少和最多之间。'),
        J('一组数据中有一个数比平均数大，那么一定还有一个数比平均数小。', true, 'mean-member', '多出来的部分要匀给别的数，所以一定有比平均数小的。'),
        function () { var k = ri(2, 9); return J('把一组数据中的每个数都加上 ' + k + '，平均数也加上 ' + k + '。', true, 'mean-nodiv', '每一份都多了 ' + k + '，匀下来每一份还是多 ' + k + '。'); },
        function () { var n = ri(3, 8), m = ri(4, 20), t = Math.random() < 0.5;
          return J(n + ' 个数的平均数是 ' + m + '，它们的总数是 ' + (t ? n * m : n + m) + '。', t, 'mean-inv', '总数 = 平均数 × 个数：' + m + ' × ' + n + ' = ' + (n * m) + '。'); },
        function () { var m = ri(1, 4) * 5;
          return J('4 个数的平均数是 ' + m + '，再加入一个 0，平均数还是 ' + m + '。', false, 'mean-zero', '总数还是 ' + (4 * m) + '，个数变成 5，平均数变成 ' + (4 * m) + ' ÷ 5 = ' + f(4 * m / 5) + '。'); }
      ]) },
      { id: 'd5-ai-mae', kp: '平均数', type: 'choice', ai: true, gen: function () {
        var A = [ri(0, 2), ri(0, 2), ri(0, 2), ri(5, 9)], B = [ri(2, 4), ri(2, 4), ri(2, 4), ri(2, 4)];
        A = C.shuffle(A);
        if (Math.random() < 0.5) { var t = A; A = B; B = t; }
        var sa = C.sum(A), sb = C.sum(B), ans = sa < sb ? '甲' : (sb < sa ? '乙' : '一样准');
        return {
          stem: '甲、乙两个 AI 模型各预测了 4 次气温，每次差了几度（不管猜高还是猜低）如下。甲：' + C.list(A) + '；乙：' + C.list(B) + '。平均每次差得少的更准。哪个模型更准？', fixed: true,
          opts: ['甲', '乙', '一样准'].map(function (t) { return t === ans ? OK(t) : O(t, 'mean-single'); }),
          explain: '甲的平均误差是 ' + sa + ' ÷ 4 = ' + f(sa / 4) + '，乙的平均误差是 ' + sb + ' ÷ 4 = ' + f(sb / 4) + '。' + (sa === sb ? '两个一样准。' : ans + '的平均误差更小，' + ans + '更准。')
        };
      } },
      { id: 'd5-ai-bright', kp: '平均数', type: 'number', ai: true, gen: function () {
        var v = []; for (var i = 0; i < 4; i++) v.push(20 * ri(0, 12));
        var s = C.sum(v);
        return { stem: '一张很小的黑白图片只有 4 个小格子，每个格子的亮度用 0 到 255 的数表示（0 最暗，255 最亮）。4 个格子的亮度是 ' + C.list(v) + '。这张图片的平均亮度是多少？', answer: s / 4,
          diag: function (x) { return x === s ? 'mean-nodiv' : null; },
          explain: '总数 ' + v.join(' + ') + ' = ' + s + '，' + s + ' ÷ 4 = ' + f(s / 4) + '。' };
      } }
    ]
  });

  /* ================= 第 6、7 天 ================= */
  C.lessons.push({
    day: 6, kind: 'test', title: '周测：本周五课混合',
    kp: ['负数的意义', '数轴与比大小', '数轴上的距离', '总数、最大值、最小值', '平均数'],
    from: [1, 2, 3, 4, 5], count: 12, minutes: 20, templates: []
  });
  C.lessons.push({
    day: 7, kind: 'flex', title: '机动日：错题清零',
    kp: ['到期错题', '最薄弱的知识点'], count: 8, templates: []
  });

  C.weeks = C.weeks || [];
  C.weeks.push({ n: 1, title: '第 1 周', sub: '负数与数轴 · 总数、最大值、最小值、平均数', days: [1, 2, 3, 4, 5, 6, 7] });
})(typeof window !== 'undefined' ? window : globalThis);
