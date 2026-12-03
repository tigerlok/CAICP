/* CAICP 备考 · 公共部分：署名、小工具、误解代码表、画图
 * 普通脚本，不用构建；浏览器和 node 都能加载。 */
(function (g) {
  'use strict';
  var C = g.CAICP = g.CAICP || {};
  C.lessons = C.lessons || [];

  /* 四个模块里要学新课的三个（第四个"回放与错题"不分课）。steps：每课的步骤 [代号, 名称, 分钟] */
  C.modules = [
    { id: 'ai', name: 'AI 知识', minutes: 15, steps: [['teach', '新知', 7], ['practice', '练习', 8]], n: 8 },
    { id: 'py', name: 'Python', minutes: 20, steps: [['teach', '新知', 6], ['lab', '上机', 7], ['practice', '练习', 7]], n: 8 },
    { id: 'ct', name: '计算思维与数学', minutes: 15, steps: [['teach', '新知', 7], ['practice', '练习', 8]], n: 8 }
  ];
  C.moduleOf = function (id) { for (var i = 0; i < C.modules.length; i++) if (C.modules[i].id === id) return C.modules[i]; return null; };

  /* 署名集中在这里，改一处，网页和图片版讲义同时变 */
  C.SIGN = {
    line1: '讲义设计：Claude（Anthropic）　讲授：Lok',
    line2: '本资料为备考自编材料，非 CAICP 官方出品'
  };

  /* ---------- 小工具 ---------- */
  C.ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  C.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  C.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  C.sample = function (arr, n) { return C.shuffle(arr).slice(0, n); };
  C.sum = function (arr) { return arr.reduce(function (s, x) { return s + x; }, 0); };
  C.max = function (arr) { return Math.max.apply(null, arr); };
  C.min = function (arr) { return Math.min.apply(null, arr); };
  /* 不重复的整数 n 个 */
  C.distinct = function (n, a, b, ok) {
    var out = [], guard = 0;
    while (out.length < n && guard++ < 2000) {
      var v = C.ri(a, b);
      if (out.indexOf(v) < 0 && (!ok || ok(v, out))) out.push(v);
    }
    return out;
  };
  /* 数字显示：负号用真正的减号"−"，小数最多两位 */
  C.fmt = function (n) {
    var r = Math.round(n * 100) / 100;
    var s = String(Math.abs(r));
    return (r < 0 ? '−' : '') + s;
  };
  C.fmtPlus = function (n) { return (n > 0 ? '+' : '') + C.fmt(n); };
  C.list = function (arr) { return arr.map(C.fmt).join('，'); };
  /* 把孩子输入的文字变成数 */
  C.parseNum = function (s) {
    if (s == null) return NaN;
    s = String(s).replace(/−/g, '-').replace(/\s/g, '').replace(/^\+/, '');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
  };
  C.near = function (a, b) { return Math.abs(a - b) < 1e-9; };

  /* ---------- 误解代码表（错因归类用） ---------- */
  C.MIS = {
    'calc': '计算或看题时的粗心',
    'multi-miss': '多选题少选了（少选不得分）',
    'multi-extra': '多选题多选了不该选的',
    'neg-ignore': '把负号丢了，当成了正数',
    'neg-dir': '正负方向弄反了',
    'neg-wrongnum': '方向对了，但用错了数',
    'neg-state': '把"变化了多少"和"现在是多少"弄混了',
    'neg-none': '以为 0 是最小的数',
    'zero-sign': '把 0 当成了正数或负数',
    'neg-abs': '比较负数时只看数字大小（以为 −8 比 −3 大）',
    'order-dir': '从小到大和从大到小弄反了',
    'nl-count': '在数轴上数格子时差了一格',
    'dist-add': '同一侧的两点，求距离时用了加法',
    'dist-cross': '两点在 0 的两侧，求距离时没有把两段加起来',
    'dist-neg': '把距离写成了负数（距离不会是负数）',
    'dist-near': '没有逐个算距离就判断远近',
    'dist-oneside': '只找了一侧，漏了另一侧同样远的点',
    'dist-from0': '把"到某点的距离"当成了"到 0 的距离"',
    'sum-miss': '求总数时漏加了一个',
    'sum-vs-max': '把"总数"和"最大值"弄混了',
    'sum-wrongset': '加的不是题目问的那组数',
    'sum-grow': '以为加入一个数总数一定变大（忘了 0 和负数）',
    'maxmin-swap': '把最大值和最小值弄反了',
    'max-pos': '把"第几个"当成了最大值（或最小值）本身',
    'max-last': '没有逐个比较，直接取了某一个',
    'max-once': '以为最大值只能出现一次',
    'py-func': '把 sum、max、min 的意思弄混了',
    'mean-nodiv': '求平均数时只加了，没有除以个数',
    'mean-count': '求平均数时个数数错了',
    'mean-mid': '把排在中间的那个数当成了平均数',
    'mean-maxmin': '只用最大值和最小值求平均数，没用全部数据',
    'mean-inv': '由平均数求总数时，该乘的地方用了别的算法',
    'mean-asvalue': '把平均数当成了其中某一个数',
    'mean-member': '以为平均数一定是数据里出现过的数',
    'mean-outlier': '没看新加入的数比平均数大还是小',
    'mean-zero': '以为加入 0 不影响平均数（个数变多了）',
    'mean-single': '只比了某一次，没有比平均',

    /* AI 知识：三大学派 */
    'sch-sym-conn': '把"人写规则、机器推理"（符号主义）和"用数据训练神经网络"（联结主义）弄混了',
    'sch-beh-conn': '把"在环境里行动、靠反馈调整"（行为主义）和"用现成的数据训练"（联结主义）弄混了',
    'sch-beh-sym': '把"按写好的规则推理"（符号主义）和"在环境里行动、靠反馈调整"（行为主义）弄混了',
    'sch-fake': '选了一个并不存在的学派名字',
    'sch-surface': '只看了表面的字眼（"机器人""规则"），没看本领是从哪里来的',
    'sch-mix': '以为一个系统只能属于一个学派（很多系统是几种思路合用）',
    'sch-sym-trait': '没记住符号主义的特点：规则由人写，能说清推理过程，规则没写到的情况处理不了',
    'sch-con-trait': '没记住联结主义的特点：搭神经网络，用大量数据训练',
    'sch-beh-trait': '没记住行为主义的特点：感知环境、行动、根据反馈调整',
    'sch-other': '把"本领的来源"答成了别的东西（三大学派分的是：规则、数据、与环境互动）',

    /* Python：变量与命名 */
    'assign-dir': '把赋值看反了（= 是把右边的值交给左边的名字）',
    'assign-old': '没看到后面又赋了一次值，还在用旧值',
    'assign-link': '以为 b = a 之后，再给 a 赋新值，b 也会跟着变',
    'assign-eq': '把 = 当成了数学里的"相等"（它是赋值：先算右边，再交给左边）',
    'assign-noadd': '只看了加上去的数，没有加上变量原来的值',
    'name-case': '以为大小写不同的名字是同一个变量',
    'name-case-err': '以为大小写不同的名字不能同时存在',
    'name-digit': '以为变量名可以用数字开头',
    'name-digit-any': '以为变量名里不能有数字（只是不能放在开头）',
    'name-hyphen': '把减号当成了下划线（变量名里不能有减号）',
    'name-space': '以为变量名中间可以有空格',
    'name-keyword': '拿 Python 自己要用的词（关键字，如 for、if）做了变量名',
    'name-keyword-part': '以为名字里含有关键字的字母就不能用（整个词一模一样才算重名）',
    'name-underscore': '以为变量名不能用下划线开头',
    'name-upper': '以为变量名里不能有大写字母（能用，只是约定变量名用小写）',
    'name-rule': '没记住命名的硬规定：字母、数字、下划线组成，不以数字开头，不和关键字重名',
    'name-legal-vs-style': '把"会报错"和"能运行但不推荐"弄混了',
    'name-style-class': '把类名的写法（每个词首字母大写）用到了变量上',
    'name-style-const': '把常量的写法（全大写）用到了变量上',
    'name-style-camel': '用了中间夹大写字母的写法，不是 Python 对变量名的约定',
    'name-meaning': '名字太短，看不出它存的是什么',
    'name-look': '没想到 l、O、I 容易和数字 1、0 看混',
    'print-name': '以为 print(名字) 显示的是名字本身（显示的是它存的值）',
    'name-typo': '没发现两个名字拼得不一样（差一个字母就是另一个名字）',
    'name-undef-zero': '以为没赋过值的名字会被当成 0',

    /* 计算思维：编码与解码 */
    'code-order': '编码或解码时把先后顺序弄乱了',
    'code-table': '查对照表时看错了行',
    'code-group': '没有按规定的位数一组一组地切，或把一组里的先后看反了',
    'code-pad': '忘了位数不够要在前面补 0',
    'code-count': '数连续的个数时数错了',
    'code-overflow': '没注意个数超过了规定位数能写下的最大值',
    'code-ownrule': '没有按题目给的规则，套了自己熟悉的写法',
    'code-unique': '没有检查"不同的原文会不会变成同一个编码"',
    'code-enum': '数可能的读法时有遗漏或重复（要按顺序一种一种列出来）',
    'code-capacity': '没算清 n 位编码最多能区分多少种（每多一位，种数翻一倍）'
  };
  C.misLabel = function (code) { return C.MIS[code] || C.MIS.calc; };

  /* ---------- 生成一道合格的题 ----------
   * 模板的 gen() 返回：
   *  choice / multi : {stem, opts:[{t, ok, mis}], explain, fixed?}
   *  每种题都可以带 material（一段材料，\n 分段）、code（一段代码）、mono（选项用等宽字体）
   *  judge          : {stem, answer:true|false, mis, explain}
   *  number         : {stem, answer, diag(v)->代码|null, explain, unit?}
   *  numberline     : {stem, answer, min, max, diag(v), explain}
   */
  C.make = function (tpl) {
    for (var k = 0; k < 200; k++) {
      var q = tpl.gen();
      if (!q) continue;
      if (tpl.type === 'choice' || tpl.type === 'multi') {
        var seen = {}, opts = [];
        q.opts.forEach(function (o) {
          if (o == null) return;
          var key = String(o.t);
          if (seen[key]) return;
          seen[key] = 1; opts.push(o);
        });
        var nOk = opts.filter(function (o) { return o.ok; }).length;
        if (tpl.type === 'choice' && (nOk !== 1 || opts.length < 3)) continue;
        if (tpl.type === 'multi' && (nOk < 2 || nOk === opts.length || opts.length < 4)) continue;
        /* 正确项被去重挤掉的情况：正确项必须排在生成结果里 */
        q.opts = q.fixed ? opts : C.shuffle(opts);
      }
      q.tpl = tpl.id; q.kp = tpl.kp; q.type = tpl.type; q.ai = !!tpl.ai; q.tag = tpl.tag || '';
      return q;
    }
    throw new Error('模板生成失败：' + tpl.id);
  };
  C.opt = function (t, mis) { return { t: t, ok: false, mis: mis || 'calc' }; };
  /* 正确选项。miss：多选题里漏选这一项时记的错因（漏选要归到具体的误解） */
  C.okOpt = function (t, miss) { var o = { t: t, ok: true }; if (miss) o.miss = miss; return o; };

  /* 每一课的编号：数学旧课用 day（数字，和已有记录一致），新课用 id（如 'ai-1'） */
  C.keyOf = function (L) { return L.id != null ? L.id : L.day; };
  C.tplIndex = function () {
    var idx = {};
    C.lessons.forEach(function (L) {
      (L.templates || []).forEach(function (t) { t.day = L.day; t.key = C.keyOf(L); t.mod = L.mod; t.tag = L.tag; idx[t.id] = t; });
    });
    return idx;
  };
  C.lessonOf = function (key) {
    for (var i = 0; i < C.lessons.length; i++) if (String(C.keyOf(C.lessons[i])) === String(key)) return C.lessons[i];
    return null;
  };
  C.lessonsOf = function (mod) { return C.lessons.filter(function (L) { return L.mod === mod && L.kind === 'lesson'; }); };

  /* ---------- 画图（返回 SVG 字符串） ---------- */
  var INK = '#1f2a44', RED = '#d9482b', TEAL = '#1e7f78', GOLD = '#c98a12', MUTE = '#8a8f9c';
  C.COLORS = { ink: INK, red: RED, teal: TEAL, gold: GOLD, mute: MUTE };

  /* 数轴。o: {min,max,pts:[{v,label,color}], spans:[{a,b,label,color}], w,h,hit,scale} */
  C.numberLine = function (o) {
    var w = o.w || 760, h = o.h || 150, pad = 46;
    var min = o.min, max = o.max, n = max - min;
    var hasSpan = !!(o.spans && o.spans.length), step = (w - pad * 2) / n, y = hasSpan ? h - 84 : h / 2 + 6;
    var fs = o.fs || 20;
    function X(v) { return pad + (v - min) * step; }
    var s = '<svg class="nl" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<line x1="' + (pad - 26) + '" y1="' + y + '" x2="' + (w - pad + 26) + '" y2="' + y + '" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M' + (w - pad + 26) + ' ' + y + ' l-12 -7 v14 z" fill="' + INK + '"/>';
    for (var v = min; v <= max; v++) {
      var x = X(v), zero = v === 0;
      s += '<line x1="' + x + '" y1="' + (y - (zero ? 13 : 9)) + '" x2="' + x + '" y2="' + (y + (zero ? 13 : 9)) + '" stroke="' + INK + '" stroke-width="' + (zero ? 4 : 2) + '"/>';
      var every = o.labelEvery || 1;
      if (v % every === 0)
        s += '<text x="' + x + '" y="' + (y + 38) + '" text-anchor="middle" font-size="' + fs + '" fill="' + (zero ? RED : INK) + '" font-weight="' + (zero ? 700 : 500) + '">' + C.fmt(v) + '</text>';
    }
    (o.spans || []).forEach(function (sp) {
      var x1 = X(Math.min(sp.a, sp.b)), x2 = X(Math.max(sp.a, sp.b)), yy = y - 34, col = sp.color || GOLD;
      s += '<path d="M' + x1 + ' ' + (y - 14) + ' V' + yy + ' H' + x2 + ' V' + (y - 14) + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
      if (sp.label) s += '<text x="' + (x1 + x2) / 2 + '" y="' + (yy - 10) + '" text-anchor="middle" font-size="' + (fs + 2) + '" font-weight="700" fill="' + col + '">' + sp.label + '</text>';
    });
    (o.pts || []).forEach(function (p) {
      var x = X(p.v), col = p.color || RED;
      s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + col + '" stroke="#fff" stroke-width="3"/>';
      if (p.label) s += '<text x="' + x + '" y="' + (hasSpan ? y + 70 : y - 22) + '" text-anchor="middle" font-size="' + (fs + 2) + '" font-weight="700" fill="' + col + '">' + p.label + '</text>';
    });
    if (o.hit) {
      for (var u = min; u <= max; u++)
        s += '<rect class="nl-hit" data-v="' + u + '" x="' + (X(u) - step / 2) + '" y="0" width="' + step + '" height="' + h + '" fill="transparent"/>';
    }
    return s + '</svg>';
  };

  C.BARS_RM = 160;   /* 画平均数线时，右边留给文字的宽度 */
  /* 条形图。o: {vals, labels, mean, w, h, hi(下标), unit} */
  C.bars = function (o) {
    var w = o.w || 760, h = o.h || 300, pad = 40, base = h - (o.labels ? 46 : 14);
    var vals = o.vals, top = Math.max(C.max(vals), o.mean || 0, 1) * 1.18;
    var fs = o.fs || 22, rm = o.mean != null ? C.BARS_RM * fs / 22 : 0, halo = o.bg || '#fff';
    var bw = (w - pad * 2 - rm) / vals.length;
    function Y(v) { return base - (v / top) * (base - 30); }
    var s = '<svg class="bars" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<line x1="' + pad + '" y1="' + base + '" x2="' + (w - pad) + '" y2="' + base + '" stroke="' + INK + '" stroke-width="3"/>';
    vals.forEach(function (v, i) {
      var x = pad + i * bw + bw * 0.18, ww = bw * 0.64, yy = Y(v);
      var col = (o.hi != null && o.hi === i) ? RED : (o.color || '#3d5a80');
      s += '<rect x="' + x + '" y="' + yy + '" width="' + ww + '" height="' + (base - yy) + '" rx="6" fill="' + col + '"/>';
      s += '<text x="' + (x + ww / 2) + '" y="' + (yy - 9) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + INK + '" stroke="' + halo + '" stroke-width="6" paint-order="stroke" stroke-linejoin="round">' + C.fmt(v) + '</text>';
      if (o.labels) s += '<text x="' + (x + ww / 2) + '" y="' + (base + 30) + '" text-anchor="middle" font-size="' + (fs - 3) + '" fill="' + INK + '">' + o.labels[i] + '</text>';
    });
    if (o.mean != null) {
      var my = Y(o.mean);
      s += '<line x1="' + pad + '" y1="' + my + '" x2="' + (w - pad) + '" y2="' + my + '" stroke="' + RED + '" stroke-width="3" stroke-dasharray="10 7"/>';
      s += '<text x="' + (w - pad) + '" y="' + (my - 9) + '" text-anchor="end" font-size="' + (fs - 1) + '" font-weight="700" fill="' + RED + '">平均数 ' + C.fmt(o.mean) + '</text>';
    }
    return s + '</svg>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
