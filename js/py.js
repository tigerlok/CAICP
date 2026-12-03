/* Python 模块。第 1 课：变量与命名（知识图谱 P0、P6）。
 * 第一轮只考读代码，所以练习全是"读一段代码，说出结果"和"判断名字能不能用、合不合约定"。题目全部原创。 */
(function (g) {
  'use strict';
  var C = g.CAICP, ri = C.ri, pick = C.pick, O = C.opt, OK = C.okOpt;

  function two(lo, hi) { var v = C.distinct(2, lo, hi); return v; }

  /* 说法：对或错 */
  var CLAIMS = [
    { ok: true, t: '用小写字母 l（L 的小写）做变量名，程序能运行，但不推荐，因为它容易和数字 1 看混。', mis: 'name-look', why: 'l、O、I 这三个字母在很多字体里和数字 1、0 分不清，所以约定不单独拿它们做名字。程序本身能运行。' },
    { ok: false, t: '用大写字母 O 做变量名，Python 运行时会报错。', mis: 'name-legal-vs-style', why: 'O 是合法的名字，不会报错。不推荐用它，是因为它容易和数字 0 看混。' },
    { ok: false, t: '只有一个字母的变量名 Python 不接受，一运行就报错。', mis: 'name-legal-vs-style', why: '一个字母的名字是合法的，比如循环里常用 i。只是 l、O、I 这三个容易看混，不推荐单独使用。' },
    { ok: true, t: 'age 和 Age 是两个不同的变量。', mis: 'name-case', why: 'Python 区分大小写，大小写不同就是不同的名字。' },
    { ok: false, t: '先写 count = 1，再写 Count = 5，这时 count 的值变成了 5。', mis: 'name-case', why: 'count 和 Count 是两个变量。Count = 5 新建了另一个变量，count 仍然是 1。' },
    { ok: false, t: '变量名 my_score 也可以写成 my-score，Python 会把减号当成下划线。', mis: 'name-hyphen', why: '减号在 Python 里是减法。my-score 会被读成"my 减 score"，不是一个名字。' },
    { ok: true, t: '把变量名写成 TotalScore 而不是 total_score，程序照样能运行，只是不符合 Python 对变量名的约定。', mis: 'name-legal-vs-style', why: '"变量名用小写加下划线"是约定，不是硬规定。不照做程序也能运行，但别人读起来费劲。' },
    { ok: false, t: 'a = 5 的意思是"a 和 5 相等"，所以写成 5 = a 也可以。', mis: 'assign-eq', why: '= 是赋值：把右边的值交给左边的名字。左边必须是名字，5 = a 会报错。' },
    { ok: true, t: 'x = x + 1 在 Python 里是合法的：先算出右边的值，再把结果交给 x。', mis: 'assign-eq', why: '= 是赋值，不是"相等"。先算右边 x + 1，再把结果交给左边的 x，x 就比原来大 1。' },
    { ok: false, t: '变量名可以用数字开头，比如 3d_model。', mis: 'name-digit', why: '变量名不能用数字开头。数字可以放在中间或末尾，比如 model_3d。' },
    { ok: false, t: 'for 可以拿来做变量名。', mis: 'name-keyword', why: 'for 是关键字（Python 自己要用的词），不能做变量名。' },
    { ok: true, t: '变量名里可以有数字，只要不放在开头，比如 score2。', mis: 'name-digit-any', why: '名字由字母、数字、下划线组成，数字不能放在开头，放在别的位置可以。' },
    { ok: false, t: '写了 b = a 之后，以后每次给 a 赋新的值，b 都会跟着变。', mis: 'assign-link', why: 'b = a 只是把 a 此刻的值交给 b。之后再给 a 赋新值，b 不变。' },
    { ok: true, t: '保存"最高分"的变量，起名 max_score 比起名 m 更好。', mis: 'name-meaning', why: '名字要能看出它存的是什么。max_score 一看就懂，m 看不出用途。' }
  ];

  var WORDS = [
    ['学生的总分', 'total', 'score'], ['一天里的最高气温', 'max', 'temp'], ['用户的名字', 'user', 'name'],
    ['图片的数量', 'image', 'count'], ['书的价格', 'book', 'price'], ['小组的人数', 'team', 'size'],
    ['第一次测验的成绩', 'first', 'score'], ['文件的大小', 'file', 'size']
  ];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var LEGAL = [
    ['_count', 'name-underscore'], ['total3', 'name-digit-any'], ['x1', 'name-digit-any'], ['my_name', 'name-rule'],
    ['Score', 'name-upper'], ['MAX', 'name-upper'], ['user_age2', 'name-digit-any'], ['For', 'name-case'], ['forty', 'name-keyword-part'], ['a_b_c', 'name-rule']
  ];
  var ILLEGAL = [
    ['2nd_try', 'name-digit'], ['3d', 'name-digit'], ['my-name', 'name-hyphen'], ['total-3', 'name-hyphen'],
    ['for', 'name-keyword'], ['while', 'name-keyword'], ['if', 'name-keyword'], ['my name', 'name-space'], ['user age', 'name-space']
  ];
  var TYPOS = [['total', 'totel'], ['count', 'Count'], ['score', 'scroe'], ['price', 'prise'], ['number', 'numder'], ['size', 'Size']];

  C.lessons.push({
    id: 'py-1', kind: 'lesson', mod: 'py', tag: 'Python',
    title: '变量与命名：名字怎么起，赋值怎么读',
    kp: ['赋值', '命名'], ref: '学习指南 2.1',
    hook: '<code>score</code> 和 <code>Score</code> 只差一个大写字母。在 Python 眼里，它们是同一个变量吗？',
    define: [
      '<b>变量</b>是给一个值起的名字。<code>age = 11</code> 读作"把 11 交给名字 age"。这里的 <code>=</code> 叫<b>赋值</b>：先算出右边的值，再交给左边的名字。它不是数学里的"相等"，左边必须是一个名字。',
      '同一个名字再赋一次值，旧值就被换掉。<code>b = a</code> 是把 a <b>此刻</b>的值交给 b；之后再给 a 赋新值，b 不变。',
      '<b>硬规定</b>（违反了程序就运行不了）：名字由字母、数字、下划线组成；不能用数字开头；中间不能有空格和减号；不能和<b>关键字</b>重名。关键字是 Python 自己要用的词，如 <code>if</code>、<code>for</code>、<code>while</code>。（Python 也允许用汉字起名，考试和本课程都不用。）',
      '<b>大小写不同，就是不同的名字</b>：<code>score</code>、<code>Score</code>、<code>SCORE</code> 是三个变量。名字拼错一个字母也成了另一个名字；用一个没赋过值的名字，程序报 <code>NameError</code>。',
      '<b>约定</b>（不照做也能运行，但别人难读）：变量名用<b>小写字母，词和词之间加下划线</b>，如 <code>total_score</code>；固定不变的量用全大写，如 <code>MAX_SCORE</code>；以后要学的"类"才用每个词首字母大写的写法，如 <code>StudentCard</code>。名字要能看出它存的是什么。',
      '不要单独用 <code>l</code>（小写 L）、<code>O</code>（大写 o）、<code>I</code>（大写 i）做名字：它们在很多字体里和数字 1、0 分不清。它们能运行，问题在容易看错。'
    ],
    examples: [
      { q: '这段代码运行后，屏幕上显示什么？', code: 'a = 5\nb = a\na = 8\nprint(b)',
        steps: ['第 1 行：a 是 5。', '第 2 行：把 a 此刻的值 5 交给 b，b 是 5。', '第 3 行：a 换成 8。b 没有被重新赋值，还是 5。'], ans: '5' },
      { q: '这段代码运行后，屏幕上显示什么？', code: 'price = 10\nPrice = 20\nprint(price)',
        steps: ['price 和 Price 大小写不同，是两个变量。', 'price 是 10，Price 是 20。', '最后一行要的是小写的 price。'], ans: '10' },
      { q: '下面五个名字里，哪些不能做变量名？　2nd_try　my-name　for　_count　total3',
        steps: ['2nd_try：数字开头，不行。', 'my-name：有减号，会被读成减法，不行。', 'for：是关键字，不行。', '_count：下划线开头可以。total3：数字不在开头，可以。'], ans: '2nd_try、my-name、for 不能用。' }
    ],
    pitfall: {
      wrong: '先写了 speed = 3，后来又写 Speed = 9，所以 speed 现在是 9。',
      why: 'Python 区分大小写。Speed = 9 没有改动 speed，而是新建了一个叫 Speed 的变量。speed 仍然是 3。',
      right: '读代码时，把每个名字一个字母一个字母地对照，大小写不同就当成两个变量。'
    },
    exam: {
      paras: [
        '三份 J 级第一轮真题里，有两份（2025 春夏、2026 春夏）考了命名，单选题和判断题都出现过。',
        '出现过的问法：给一段讲命名约定的文字，让你从几个名字里挑出符合约定的变量名；问为什么不该用 l、O、I 做名字；讲一个小故事，故事里有人认为"大小写不同的名字是同一个变量"，让你判断他说得对不对。',
        '做这类题要分清两件事："会报错"（违反硬规定）和"能运行但不推荐"（不合约定）。'
      ]
    },
    lab: [
      { title: '先赋值，再改', code: 'x = 3\ny = x\nx = 10\nprint(x)\nprint(y)', ask: '先说出两行各显示什么，再运行。', out: '10\n3', why: 'y = x 时 x 是 3，所以 y 是 3。后来 x 换成 10，y 不跟着变。' },
      { title: '大小写', code: 'score = 60\nScore = 95\nprint(score)\nprint(Score)', ask: '先说出两行各显示什么，再运行。', out: '60\n95', why: 'score 和 Score 是两个变量，各存各的值。' },
      { title: '拼错一个字母', code: 'total = 5\nprint(totel)', ask: '注意第 2 行的拼写。先猜会发生什么，再运行。', out: 'NameError: name \'totel\' is not defined', why: 'totel 是另一个名字，没有赋过值。报错信息的最后一行说的就是：名字 totel 没有定义。看报错先看最后一行。' },
      { title: '名字用数字开头', code: '2nd = 1\nprint(2nd)', ask: '先猜能不能运行，再试。', out: '运行不了。Python 提示语法错误（SyntaxError）。', why: '变量名不能用数字开头。把 2nd 改成 second 或 try_2 再运行一次。' }
    ],
    outline: [
      ['0–1 分', '先问上面的问题。不急着给答案，留到上机时让电脑回答。'],
      ['1–4 分', '讲赋值怎么读（右边先算，交给左边），做例 1。再讲大小写，做例 2。'],
      ['4–6 分', '讲硬规定和约定的区别，做例 3；讲为什么不用 l、O、I。'],
      ['之后 7 分', '上机：四段小程序，每段都先猜、再运行、再对照。'],
      ['最后 7 分', '回到这里做练习。']
    ],
    templates: [
      { id: 'py1-trace', kp: '赋值', type: 'number', gen: function () {
        var v = two(2, 30), x = v[0], y = v[1], k = ri(2, 9), kind = ri(1, 4);
        while (k === x) k = ri(2, 9);
        if (kind === 1) return { code: 'a = ' + x + '\nb = a\na = ' + y + '\nprint(b)', stem: '这段代码运行后，屏幕上显示的数是多少？', answer: x,
          diag: function (n) { return n === y ? 'assign-link' : null; },
          explain: '第 2 行把 a 此刻的值 ' + x + ' 交给 b。第 3 行给 a 换了新值，b 没有被重新赋值，所以显示 ' + x + '。' };
        if (kind === 2) return { code: 'n = ' + x + '\nn = ' + y + '\nprint(n)', stem: '这段代码运行后，屏幕上显示的数是多少？', answer: y,
          diag: function (n) { return n === x ? 'assign-old' : null; },
          explain: '同一个名字再赋一次值，旧值 ' + x + ' 被换掉，n 现在是 ' + y + '，所以显示 ' + y + '。' };
        if (kind === 3) return { code: 'a = ' + x + '\nb = ' + y + '\na = b\nprint(a)', stem: '这段代码运行后，屏幕上显示的数是多少？', answer: y,
          diag: function (n) { return n === x ? 'assign-dir' : null; },
          explain: 'a = b 是把右边 b 的值 ' + y + ' 交给左边的 a，所以 a 变成 ' + y + '，显示 ' + y + '。' };
        return { code: 'n = ' + x + '\nn = n + ' + k + '\nprint(n)', stem: '这段代码运行后，屏幕上显示的数是多少？', answer: x + k,
          diag: function (n) { return n === x ? 'assign-eq' : (n === k ? 'assign-noadd' : null); },
          explain: '第 2 行先算右边：n 现在是 ' + x + '，' + x + ' + ' + k + ' = ' + (x + k) + '；再把结果交给 n。所以显示 ' + (x + k) + '。' };
      } },
      { id: 'py1-case', kp: '命名', type: 'choice', gen: function () {
        var w = pick(['score', 'price', 'count', 'level', 'speed']), W = cap(w), v = C.distinct(2, 2, 60), ask = pick([0, 1]);
        var names = [w, W];
        return { code: w + ' = ' + v[0] + '\n' + W + ' = ' + v[1] + '\nprint(' + names[ask] + ')', mono: true,
          stem: '这段代码运行后，屏幕上显示什么？',
          opts: [OK(String(v[ask])), O(String(v[1 - ask]), 'name-case'), O(names[ask], 'print-name'), O('程序报错', 'name-case-err')],
          explain: w + ' 和 ' + W + ' 大小写不同，是两个变量：' + w + ' 是 ' + v[0] + '，' + W + ' 是 ' + v[1] + '。print 要的是 ' + names[ask] + '，所以显示 ' + v[ask] + '。' };
      } },
      { id: 'py1-legal', kp: '命名', type: 'multi', gen: function () {
        var nOk = pick([2, 3, 3, 4]);
        var yes = C.sample(LEGAL, nOk), no = C.sample(ILLEGAL, 5 - nOk);
        return { mono: true, stem: '下面哪些可以做 Python 的变量名（运行时不会因为名字报错）？（多选，全部选对才得分）',
          opts: yes.map(function (p) { return OK(p[0], p[1]); }).concat(no.map(function (p) { return O(p[0], p[1]); })),
          explain: '硬规定：名字由字母、数字、下划线组成，不以数字开头，中间没有空格和减号，不和关键字重名。可以用的是：' + yes.map(function (p) { return p[0]; }).join('、') + '。不能用的：' + no.map(function (p) { return p[0] + '（' + ({ 'name-digit': '数字开头', 'name-hyphen': '有减号', 'name-keyword': '是关键字', 'name-space': '中间有空格' })[p[1]] + '）'; }).join('、') + '。关键字要整个词一模一样才算重名：For（大写开头）、forty 都不是关键字。' };
      } },
      { id: 'py1-style', kp: '命名', type: 'choice', gen: function () {
        var w = pick(WORDS), a = w[1], b = w[2];
        var bad = C.sample([
          O(cap(a) + cap(b), 'name-style-class'), O((a + '_' + b).toUpperCase(), 'name-style-const'),
          O(a + cap(b), 'name-style-camel'), O(a.charAt(0) + b.charAt(0), 'name-meaning'), O(a + '-' + b, 'name-hyphen')
        ], 3);
        return { mono: true, stem: '要用一个变量保存"' + w[0] + '"。按 Python 对变量名的约定，下面哪个名字最合适？',
          opts: [OK(a + '_' + b)].concat(bad),
          explain: 'Python 对变量名的约定是：小写字母，词和词之间加下划线，名字要能看出用途。所以选 ' + a + '_' + b + '。每个词首字母大写是类名的写法，全大写是常量的写法，带减号的根本不是一个名字。' };
      } },
      { id: 'py1-claim', kp: '命名', type: 'judge', gen: function () {
        var c = pick(CLAIMS);
        return { stem: c.t, answer: c.ok, mis: c.mis, explain: c.why };
      } },
      { id: 'py1-undef', kp: '命名', type: 'choice', gen: function () {
        var p = pick(TYPOS), x = ri(3, 40), k = ri(1, 9);
        while (k === x) k = ri(1, 9);
        return { code: p[0] + ' = ' + x + '\nprint(' + p[1] + ' + ' + k + ')', mono: true,
          stem: '这段代码运行后，会发生什么？',
          opts: [OK('报错：' + p[1] + ' 这个名字没有赋过值'), O('显示 ' + (x + k), 'name-typo'), O('显示 ' + k, 'name-undef-zero'), O('显示 ' + x, 'name-typo')],
          explain: '第 1 行的名字是 ' + p[0] + '，第 2 行用的是 ' + p[1] + '，两个名字不一样。' + p[1] + ' 没有赋过值，Python 报 NameError。' };
      } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
