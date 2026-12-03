/* 计算思维。第 1 课：编码与解码（知识图谱 C1）。
 * 规则都由题目现给，不需要背任何编码。题目全部原创，对照表、数字都是随机生成的。 */
(function (g) {
  'use strict';
  var C = g.CAICP, ri = C.ri, pick = C.pick, O = C.opt, OK = C.okOpt;

  var THEMES = [['晴', '阴', '雨', '雪'], ['上', '下', '左', '右'], ['春', '夏', '秋', '冬'], ['红', '黄', '蓝', '绿']];
  /* 随机造一张 2 位定长对照表 */
  function table() {
    var names = pick(THEMES), codes = C.shuffle(['00', '01', '10', '11']), map = {}, back = {};
    names.forEach(function (n, i) { map[n] = codes[i]; back[codes[i]] = n; });
    return { names: names, map: map, back: back,
      text: '对照表：' + names.map(function (n) { return n + ' = ' + map[n]; }).join('，') + '。\n每个字固定用 2 位；编码时逐个查表，按原来的顺序连在一起，中间不加分隔。' };
  }
  function seq(T, n) {
    for (;;) {
      var s = []; for (var i = 0; i < n; i++) s.push(pick(T.names));
      if (s.join('') !== s.slice().reverse().join('') && s.some(function (x) { return x !== s[0]; })) return s;
    }
  }
  function enc(T, s) { return s.map(function (x) { return T.map[x]; }).join(''); }
  function flip(c) { return c.charAt(1) + c.charAt(0); }
  function other(T, x) { return pick(T.names.filter(function (n) { return n !== x; })); }

  /* 码长不一样的表：X = 1，Y = 11，Z = 0。列出一个编码的全部读法 */
  var VNAMES = [['点', '线', '空'], ['短', '长', '停'], ['甲', '乙', '丙']];
  function readings(str, n) {
    if (!str.length) return [''];
    var out = [];
    if (str.charAt(0) === '0') readings(str.slice(1), n).forEach(function (r) { out.push(n[2] + r); });
    else {
      readings(str.slice(1), n).forEach(function (r) { out.push(n[0] + r); });
      if (str.charAt(1) === '1') readings(str.slice(2), n).forEach(function (r) { out.push(n[1] + r); });
    }
    return out;
  }

  var RLE_RULE = '一行格子只有白（W）和黑（B）两种颜色。\n行程编码的规则：从左到右，把每一段连续同色的格子写成"颜色字母 + 这一段的格数"；格数固定写 2 位，不够 2 位的在前面补 0。\n例如：白白白黑黑 → W03B02。';
  function runs() {
    var n = pick([2, 3, 3]), col = pick(['W', 'B']), out = [];
    for (var i = 0; i < n; i++) { out.push([col, i === 0 ? ri(2, 9) : ri(1, 15)]); col = col === 'W' ? 'B' : 'W'; }
    return out;
  }
  function p2(k) { return (k < 10 ? '0' : '') + k; }
  function cn(c) { return c === 'W' ? '白' : '黑'; }
  function describe(rs) { return rs.map(function (r) { return r[1] + ' 个' + cn(r[0]); }).join('、'); }

  C.lessons.push({
    id: 'ct-1', kind: 'lesson', mod: 'ct', tag: '计算思维',
    title: '编码与解码：照规则翻译，再原样翻回来',
    kp: ['编码与解码'], ref: '学习指南 4.1',
    hook: '要把"白白白白白白白白黑黑"告诉朋友，照着念要说 10 个字。有没有办法只写几个字符，朋友还能一字不差地还原出来？',
    define: [
      '<b>编码</b>：按约定好的规则，把信息换成另一种写法。<b>解码</b>：按同一套规则换回来。规则由题目给出，<b>只能用题目给的规则</b>，不能套自己熟悉的。',
      '<b>对照表编码</b>：每个符号对应一个码。编码时逐个查表，按原来的顺序写下来。',
      '<b>定长编码</b>：每个码一样长。解码时从左到右按规定的位数切开，一组一组查表。',
      '码有 n 位、每一位有 k 种写法时，一共有 k × k × … × k（n 个 k 相乘）个不同的码。每位只能写 0 或 1 时：1 位 2 个，2 位 4 个，3 位 8 个，每多一位翻一倍。',
      '<b>能不能唯一还原</b>，只看一条：不同的原文，编码结果必须不同。只要能找到两个不同的原文编出同一个码，就不能唯一还原。常见的两种情况：对照表里两个符号用了同一个码；码长不一样，又没有分隔。',
      '<b>行程编码</b>：把"连续相同的一串"写成"是什么 + 有几个"。如果规则规定个数固定写几位，位数不够就在前面补 0；一段的个数超过这几位能写下的最大值时，要按规则拆成几段。'
    ],
    examples: [
      { q: '对照表：晴 = 00，阴 = 01，雨 = 10，雪 = 11，每个字固定 2 位。（1）"雨晴雪"的编码是什么？（2）编码 011100 是哪三个字？',
        steps: ['（1）逐个查表：雨 10，晴 00，雪 11，按顺序连起来。', '（2）每 2 位切一组：01｜11｜00，再查表：阴、雪、晴。'], ans: '（1）100011　（2）阴雪晴' },
      { q: '对照表：点 = 1，线 = 11，各个码直接连在一起。编码 111 有几种读法？',
        steps: ['从左边开始，第一个码可以是 1（点），也可以是 11（线）。', '按顺序列出来：点点点、点线、线点。', '有 3 种读法，所以这套编码不能唯一还原。'], ans: '3 种' },
      { q: '行程编码的规则是"颜色字母 + 两位格数"，白是 W，黑是 B。（1）5 个白、12 个黑怎么写？（2）B02W10 是什么？',
        steps: ['（1）5 不够两位，前面补 0：W05；12 正好两位：B12。', '（2）字母后面每 2 位是格数：B02 是 2 个黑，W10 是 10 个白。'], ans: '（1）W05B12　（2）2 个黑、10 个白' }
    ],
    pitfall: {
      wrong: '看到编码 W5B12，觉得"意思差不多"，也算对。',
      why: '解码的人是严格按规则切的。规则说格数固定 2 位，他会把 W 后面的两位"5B"当成格数，读不下去。少补一个 0，整串编码就坏了。',
      right: '动手之前先把规则读清楚：每个码几位、先写什么后写什么、位数不够怎么办。然后严格照做。'
    },
    exam: {
      paras: [
        '三份 J 级第一轮真题每份都有一道编码题，单选、判断、多选各出现过一次。',
        '出现过的考法：给一套"每个符号固定对应一个字母"的规则，把编码后的几个词和原来的词配对；给一种行程编码的规则和一个编码结果，判断这个结果对不对；给一个用算式定义的字母替换规则，问它能不能唯一还原、某个密文可能对应哪些明文。',
        '共同点：规则都是题目现给的，不用背。丢分的地方通常是没有严格照规则做，或者没有检查"会不会有两个原文编成同一个码"。'
      ]
    },
    demo: { type: 'rle' },
    outline: [
      ['0–2 分', '先问上面的问题。让孩子自己想一个缩短的写法，再引出"是什么 + 有几个"。'],
      ['2–4 分', '用右边的演示：点格子改颜色，看编码怎么变；让孩子先说编码再点。'],
      ['4–6 分', '例 1：对照表的编码和解码。讲"每多一位翻一倍"。'],
      ['6–7 分', '例 2：码长不一样时的几种读法，引出"能不能唯一还原"。'],
      ['之后 8 分', '做练习。']
    ],
    templates: [
      { id: 'ct1-encode', kp: '编码与解码', type: 'choice', gen: function () {
        var T = table(), s = seq(T, 3), right = enc(T, s);
        var wrongItem = s.slice(); wrongItem[0] = other(T, s[0]);
        return { material: T.text, mono: true, stem: '按这张对照表，"' + s.join('') + '"的编码是什么？',
          opts: [OK(right), O(enc(T, s.slice().reverse()), 'code-order'), O(enc(T, wrongItem), 'code-table'), O(s.map(function (x) { return flip(T.map[x]); }).join(''), 'code-group')],
          explain: '逐个查表：' + s.map(function (x) { return x + ' ' + T.map[x]; }).join('，') + '。按原来的顺序连起来是 ' + right + '。' };
      } },
      { id: 'ct1-decode', kp: '编码与解码', type: 'choice', gen: function () {
        var T = table(), s = seq(T, pick([3, 4])), code = enc(T, s), right = s.join('');
        var groups = s.map(function (x) { return T.map[x]; });
        var wrongItem = s.slice(); var k = ri(0, s.length - 1); wrongItem[k] = other(T, s[k]);
        return { material: T.text, stem: '按这张对照表，编码 ' + code + ' 表示的是什么？',
          opts: [OK(right), O(s.slice().reverse().join(''), 'code-order'), O(groups.map(function (c) { return T.back[flip(c)]; }).join(''), 'code-group'), O(wrongItem.join(''), 'code-table')],
          explain: '每 2 位切一组：' + groups.join('｜') + '。再逐组查表：' + groups.map(function (c) { return c + ' 是' + T.back[c]; }).join('，') + '。所以是"' + right + '"。' };
      } },
      { id: 'ct1-capacity', kp: '编码与解码', type: 'number', gen: function () {
        if (pick([0, 1])) {
          var n = ri(2, 6), a = Math.pow(2, n);
          return { stem: '一种定长编码，每个码有 ' + n + ' 位，每一位只能写 0 或 1。这样的码一共有多少个不同的？', answer: a, unit: '个',
            diag: function (v) { return v === a ? null : ((v === 2 * n || v === n * n || v === a / 2 || v === a * 2) ? 'code-capacity' : null); },
            explain: '1 位有 2 个不同的码，每多一位翻一倍。' + n + ' 位就是 ' + n + ' 个 2 相乘，一共 ' + a + ' 个。' };
        }
        var kk = pick([3, 5, 6, 7, 9, 10, 12, 15, 17, 20, 30]), bits = 1;
        while (Math.pow(2, bits) < kk) bits++;
        return { stem: '要给 ' + kk + ' 种不同的东西各配一个码。每个码一样长，每一位只能写 0 或 1。每个码最少要几位？', answer: bits, unit: '位',
          diag: function (v) { return v === bits - 1 || v === bits + 1 ? 'code-capacity' : null; },
          explain: (bits - 1) + ' 位只有 ' + Math.pow(2, bits - 1) + ' 个不同的码，不够 ' + kk + ' 种用；' + bits + ' 位有 ' + Math.pow(2, bits) + ' 个，够了。所以最少要 ' + bits + ' 位。' };
      } },
      { id: 'ct1-ambig', kp: '编码与解码', type: 'choice', gen: function () {
        var n = pick(VNAMES), big = pick([1, 1, 2, 2, 3, 3, 4]), parts = ['1'.repeat(big)];
        var extra = ri(1, 2);
        for (var i = 0; i < extra; i++) { var seg = pick(['0', '1', '0']); if (pick([0, 1])) parts.push(seg); else parts.unshift(seg); }
        var str = parts.join('0'), rs = readings(str, n), cnt = rs.length;
        if ([1, 2, 3, 5].indexOf(cnt) < 0 || str.length > 8) return null;
        return { material: '对照表：' + n[0] + ' = 1，' + n[1] + ' = 11，' + n[2] + ' = 0。\n编码时把各个码直接连在一起，中间不加分隔。', fixed: true,
          stem: '按这张对照表，编码 ' + str + ' 一共有几种不同的读法？',
          opts: [1, 2, 3, 5].map(function (v) { return v === cnt ? OK(v + ' 种') : O(v + ' 种', v === 1 ? 'code-unique' : 'code-enum'); }),
          explain: (cnt === 1 ? '只有 1 种读法：' + rs[0] + '。这一串里没有连在一起的两个 1，所以没有别的切法。' : '遇到连着的 1，既可以切成 1（' + n[0] + '），也可以切成 11（' + n[1] + '）。按顺序列出来：' + rs.join('、') + '，共 ' + cnt + ' 种。读法不止一种，说明这套编码不能唯一还原。') };
      } },
      { id: 'ct1-rle', kp: '编码与解码', type: 'choice', gen: function () {
        var rs = runs(), right = rs.map(function (r) { return r[0] + p2(r[1]); }).join('');
        var k = ri(0, rs.length - 1), off = rs.map(function (r, i) { return r[0] + p2(r[1] + (i === k ? 1 : 0)); }).join('');
        var bad = C.sample([
          O(rs.map(function (r) { return r[0] + r[1]; }).join(''), 'code-pad'),
          O(rs.map(function (r) { return p2(r[1]) + r[0]; }).join(''), 'code-ownrule'),
          O(off, 'code-count'),
          O(rs.map(function (r) { return (r[0] === 'W' ? 'B' : 'W') + p2(r[1]); }).join(''), 'code-table')
        ], 3);
        return { material: RLE_RULE, mono: true, stem: '一行格子从左到右是：' + describe(rs) + '。它的编码是什么？',
          opts: [OK(right)].concat(bad),
          explain: '一段一段写：' + rs.map(function (r) { return r[1] + ' 个' + cn(r[0]) + '写成 ' + r[0] + p2(r[1]); }).join('，') + '。连起来是 ' + right + '。格数不够 2 位的要在前面补 0，字母在前、格数在后。' };
      } },
      { id: 'ct1-rle-len', kp: '编码与解码', type: 'number', gen: function () {
        var rs = runs(), code = rs.map(function (r) { return r[0] + p2(r[1]); }).join(''), total = C.sum(rs.map(function (r) { return r[1]; }));
        var digits = C.sum(code.replace(/[WB]/g, '').split('').map(Number));
        return { material: RLE_RULE, stem: '编码 ' + code + ' 表示的这一行，一共有多少个格子？', answer: total, unit: '个',
          diag: function (v) { return v === total ? null : (v === digits ? 'code-group' : (v === code.length || v === rs.length ? 'code-ownrule' : null)); },
          explain: '字母后面每 2 位是这一段的格数：' + rs.map(function (r) { return r[0] + p2(r[1]) + ' 是 ' + r[1] + ' 个' + cn(r[0]); }).join('，') + '。加起来一共 ' + total + ' 个。' };
      } },
      { id: 'ct1-overflow', kp: '编码与解码', type: 'judge', gen: function () {
        var rule = '一串灯只有亮（Y）和灭（N）两种状态。\n编码规则：把每一段连续相同的灯写成"字母 + 盏数"，盏数固定只写 1 位（1 到 9）。一段超过 9 盏时，拆成几段来写。\n例如：亮亮亮灭灭 → Y3N2。';
        var kind = ri(1, 4), c = pick(['Y', 'N']), w = c === 'Y' ? '亮着' : '灭着', n, claim, ok, mis, why;
        if (kind === 1) { n = ri(2, 9); claim = c + n; ok = true; mis = 'code-ownrule'; why = n + ' 不超过 9，直接写成"字母 + 1 位盏数"：' + claim + '。'; }
        else if (kind === 2) { n = ri(2, 9); claim = c + '0' + n; ok = false; mis = 'code-ownrule'; why = '这条规则的盏数只写 1 位，应该写成 ' + c + n + '。写成 ' + claim + ' 是套了"两位"的写法，解码的人会把 ' + c + '0 读成一段，读不通。'; }
        else if (kind === 3) { n = ri(10, 18); claim = c + n; ok = false; mis = 'code-overflow'; why = '盏数只能写 1 位，最大是 9。' + n + ' 超过了 9，要拆成两段：' + c + '9' + c + (n - 9) + '。写成 ' + claim + ' 的话，解码的人会把 ' + c + '1 读成一段，后面的数字没有字母，读不通。'; }
        else { n = ri(10, 18); claim = c + '9' + c + (n - 9); ok = true; mis = 'code-overflow'; why = n + ' 超过了 1 位能写下的最大值 9，按规则拆成两段：9 盏加 ' + (n - 9) + ' 盏，正好 ' + n + ' 盏。'; }
        return { material: rule, stem: '按这条规则，连续 ' + n + ' 盏' + w + '的灯可以写成 ' + claim + '。这个说法对吗？', answer: ok, mis: mis, explain: why };
      } },
      { id: 'ct1-unique', kp: '编码与解码', type: 'multi', gen: function () {
        var L = C.shuffle(['A', 'B', 'C', 'D', 'E']), d = C.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), map = {};
        var p = L[0], q = L[1], u = [L[2], L[3], L[4]];
        map[p] = d[0]; map[q] = d[0]; map[u[0]] = d[1]; map[u[1]] = d[2]; map[u[2]] = d[3];
        var letters = ['A', 'B', 'C', 'D', 'E'];
        var text = '一种编码把五个字母各换成一个数字：' + letters.map(function (x) { return x + ' → ' + map[x]; }).join('，') + '。\n编码时逐个替换，顺序不变。';
        var w = [pick([p, q]), u[0]]; if (pick([0, 1])) w.reverse();
        var wcode = '' + map[w[0]] + map[w[1]];
        var g3 = pick([
          OK('"' + w.join('') + '"的编码是 ' + wcode + '。', 'code-table'),
          O('"' + w.join('') + '"的编码是 ' + map[w[1]] + map[w[0]] + '。', 'code-order'),
          O('"' + w.join('') + '"的编码是 ' + map[w[0]] + map[u[1]] + '。', 'code-table')
        ]);
        var opts = [
          OK('' + p + ' 和 ' + q + ' 的编码相同。', 'code-table'),
          pick([OK('只看编码，不能保证每次都还原出唯一的原文。', 'code-unique'), O('只要手里有这张对照表，任何一个编码都能还原出唯一的原文。', 'code-unique')]),
          g3,
          pick([OK('编码 ' + map[u[2]] + ' 只可能是 ' + u[2] + '。', 'code-table'), O('编码 ' + d[0] + ' 只可能是 ' + p + '。', 'code-unique')]),
          pick([OK('编码 ' + d[0] + map[u[1]] + ' 可能的原文有 2 种。', 'code-unique'), O('编码 ' + d[0] + d[0] + ' 可能的原文有 2 种。', 'code-enum')])
        ];
        return { material: text, stem: '关于这种编码，下面的说法正确的有哪些？（多选，全部选对才得分）', opts: opts,
          explain: p + ' 和 ' + q + ' 都换成了 ' + d[0] + '，所以看到 ' + d[0] + ' 时分不清原来是 ' + p + ' 还是 ' + q + '，这套编码不能保证唯一还原。其余三个字母各有各的数字，可以唯一还原。编码里每出现一个 ' + d[0] + '，可能的原文就多一倍：出现 1 个有 2 种，出现 2 个有 4 种。"' + w.join('') + '"的编码是 ' + wcode + '。' };
      } }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
