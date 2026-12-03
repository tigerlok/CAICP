/* 图片版讲义：每天 6 张，内容与网页同源（weekN.js） */
(function () {
  'use strict';
  var C = window.CAICP;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function weekOf(day) { for (var i = 0; i < C.weeks.length; i++) if (C.weeks[i].days.indexOf(day) >= 0) return C.weeks[i].n; return 1; }

  function card(L, k, kind, title, body) {
    return '<article class="card c-' + kind + '" id="d' + L.day + '-' + k + '" data-name="day' + L.day + '-' + k + '">' +
      '<header><span>CAICP 数学备考</span><span>第 ' + weekOf(L.day) + ' 周 · 第 ' + L.day + ' 天　' + k + ' / 6</span></header>' +
      (title ? '<h2>' + title + '</h2>' : '') + '<div class="body">' + body + '</div>' +
      '<footer><div>' + esc(C.SIGN.line1) + '</div><div>' + esc(C.SIGN.line2) + '</div></footer></article>';
  }

  function build(L) {
    var parts = L.title.split('：'), out = '';
    /* 1 封面 */
    out += card(L, 1, 'cover', '', '<div class="dayno">第 ' + L.day + ' 天' + (L.pre ? '<i>预备课</i>' : '') + '</div>' +
      '<h1' + (parts[0].length > 8 ? ' class="long"' : '') + '>' + esc(parts[0]) + (parts[1] ? '<br><em>' + esc(parts[1]) + '</em>' : '') + '</h1>' +
      '<div class="fig">' + L.fig() + '</div>' +
      '<p class="hook">' + L.hook + '</p>' +
      '<p class="plan">每天 40 分钟：回放 8 · 新知 10 · 练习 15 · 错题 5</p>');
    /* 2 定义 */
    out += card(L, 2, 'def', '要讲清的几句话', '<ol class="def">' + L.define.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ol><div class="fig">' + L.fig() + '</div>');
    /* 3 例题 */
    out += card(L, 3, 'ex', '例题', L.examples.map(function (ex, i) {
      return '<section><p class="q"><b>例 ' + (i + 1) + '</b>' + esc(ex.q) + '</p><ol>' + ex.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="ans">答：' + esc(ex.ans) + '</p></section>';
    }).join(''));
    /* 4 典型错误 */
    out += card(L, 4, 'pit', '典型错误', '<div class="bad"><span>错误说法</span><p>' + esc(L.pitfall.wrong) + '</p></div>' +
      '<div class="why"><span>错在哪里</span><p>' + esc(L.pitfall.why) + '</p></div>' +
      '<div class="good"><span>正确说法</span><p>' + esc(L.pitfall.right) + '</p></div>');
    /* 5 与 AI 的联系 */
    out += card(L, 5, 'ai', '与 AI 的联系', '<h3>' + esc(L.ai.title) + '</h3>' + L.ai.paras.map(function (p) { return '<p>' + p + '</p>'; }).join('') + (L.ai.fig ? '<div class="fig">' + L.ai.fig() + '</div>' : ''));
    /* 6 练一练 */
    out += card(L, 6, 'quiz', '练一练', '<ol class="qs">' + L.cardQuiz.map(function (q) { return '<li>' + esc(q.q) + '</li>'; }).join('') + '</ol>' +
      '<div class="answers"><span>答案</span>' + L.cardQuiz.map(function (q, i) { return '<p>' + (i + 1) + '. ' + esc(q.a) + '</p>'; }).join('') + '</div>');
    return out;
  }

  var m = /[?&]day=(\d+)/.exec(location.search), only = m ? +m[1] : null, html = '';
  C.lessons.forEach(function (L) { if (L.kind === 'lesson' && L.cardQuiz && (!only || only === L.day)) html += build(L); });
  document.getElementById('cards').innerHTML = html;
})();
