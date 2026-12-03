/* 记录与集错。数据只存在这台设备的浏览器里，不上传。
 * 存储的键名和格式沿用最早的数学版（caicp-math-v1，v:1），四个模块共用；只往上加字段，不改旧字段：
 *   done[课的编号]  数学旧课的编号是 1—5（数字），新课是 'ai-1' 这样的字符串
 *   daily           最近一次做完"回放与错题"的日期
 *   tests           周测成绩 [{d, n, ok}] */
(function (g) {
  'use strict';
  var C = g.CAICP, KEY = 'caicp-math-v1';
  var GAPS = [3, 7];          // 做对第 1 次后隔 3 天，第 2 次后隔 7 天，第 3 次做对移出
  var mem = null;

  function blank() { return { v: 1, attempts: [], wrong: {}, done: {}, graduated: 0 }; }
  function load() {
    if (mem) return mem;
    try {
      var raw = g.localStorage && g.localStorage.getItem(KEY);
      mem = raw ? JSON.parse(raw) : blank();
    } catch (e) { mem = blank(); }
    if (!mem || mem.v !== 1) mem = blank();
    if (!Array.isArray(mem.attempts)) mem.attempts = [];
    if (!mem.wrong || typeof mem.wrong !== 'object') mem.wrong = {};
    if (!mem.done || typeof mem.done !== 'object') mem.done = {};
    return mem;
  }
  function save() {
    try { g.localStorage && g.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 存不了就只留在内存里 */ }
  }

  /* 日期：本地日期字符串。网址里加 ?today=2026-12-05 可以模拟某一天（测试用） */
  function today() {
    try {
      var m = /[?&]today=(\d{4}-\d{2}-\d{2})/.exec(g.location ? g.location.search + g.location.hash : '');
      if (m) return m[1];
    } catch (e) {}
    return ymd(new Date());
  }
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function addDays(s, n) {
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return ymd(d);
  }

  var S = C.Store = {
    today: today, addDays: addDays,
    data: function () { return load(); },

    /* 记一次作答。src：practice 练习 / review 回放 / redo 错题重做 / test 周测 / extra 额外练习 */
    record: function (q, ok, mis, src, snap) {
      var d = load(), t = today();
      d.attempts.push({ d: t, tpl: q.tpl, kp: q.kp, ok: ok ? 1 : 0, mis: ok ? '' : (mis || 'calc'), src: src });
      if (d.attempts.length > 6000) d.attempts = d.attempts.slice(-5000);
      var w = d.wrong[q.tpl], out = { graduated: false, next: null };
      if (!ok) {
        if (!w) w = d.wrong[q.tpl] = { kp: q.kp, added: t, streak: 0, mis: {} };
        w.streak = 0; w.due = addDays(t, 1); w.last = mis || 'calc';
        w.mis[w.last] = (w.mis[w.last] || 0) + 1;
        out.next = w.due;
        if (snap) {            /* 存下原题：题干、选项、孩子的答案、正确答案、解析；每类题留最近 5 道 */
          snap.d = t; snap.mis = w.last;
          w.items = (w.items || []).concat([snap]).slice(-5);
        }
      } else if (w && src === 'redo' && w.due <= t) {
        w.streak += 1;
        if (w.streak >= 3) { delete d.wrong[q.tpl]; d.graduated = (d.graduated || 0) + 1; out.graduated = true; }
        else { w.due = addDays(t, GAPS[w.streak - 1]); out.next = w.due; }
      }
      else if (w) { out.early = true; out.next = w.due; }   /* 没到期就做对：不计入连对 */
      save();
      return out;
    },

    /* 今天到期的错题（模板编号） */
    due: function () {
      var d = load(), t = today(), out = [];
      Object.keys(d.wrong).forEach(function (id) { if (d.wrong[id].due <= t) out.push(id); });
      return out;
    },
    wrongList: function () {
      var d = load();
      return Object.keys(d.wrong).map(function (id) {
        var w = d.wrong[id];
        return { id: id, kp: w.kp, due: w.due, streak: w.streak, last: w.last, mis: w.mis, added: w.added, items: w.items || [] };
      }).sort(function (a, b) { return a.due < b.due ? -1 : (a.due > b.due ? 1 : 0); });
    },

    markDone: function (key) { var d = load(); d.done = d.done || {}; d.done[key] = today(); save(); },
    isDone: function (key) { return !!(load().done || {})[key]; },
    doneDate: function (key) { return (load().done || {})[key] || null; },
    markDaily: function () { load().daily = today(); save(); },
    dailyDone: function () { return load().daily === today(); },
    addTest: function (n, ok) { var d = load(); d.tests = (d.tests || []).concat([{ d: today(), n: n, ok: ok }]).slice(-60); save(); },
    lastTest: function () { var t = load().tests || []; return t.length ? t[t.length - 1] : null; },

    /* 最近 n 天按知识点汇总 */
    summary: function (n) {
      var d = load(), from = addDays(today(), -(n - 1)), by = {}, total = 0, right = 0;
      d.attempts.forEach(function (a) {
        if (a.d < from) return;
        var k = by[a.kp] = by[a.kp] || { kp: a.kp, n: 0, ok: 0, mis: {} };
        k.n++; total++;
        if (a.ok) { k.ok++; right++; } else k.mis[a.mis] = (k.mis[a.mis] || 0) + 1;
      });
      var rows = Object.keys(by).map(function (k) {
        var r = by[k];
        r.rate = r.n ? Math.round(r.ok * 100 / r.n) : 0;
        r.top = Object.keys(r.mis).map(function (m) { return { code: m, n: r.mis[m] }; })
          .sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
        return r;
      }).sort(function (a, b) { return a.rate - b.rate; });
      return { rows: rows, total: total, right: right, wrongNow: Object.keys(d.wrong).length, graduated: d.graduated || 0, from: from };
    },
    /* 正确率最低的知识点（至少做过 3 题），用于机动日 */
    weakest: function () {
      var s = S.summary(14).rows.filter(function (r) { return r.n >= 3; });
      return s.length ? s[0].kp : null;
    },

    exportText: function () { return JSON.stringify(load()); },
    importText: function (txt) {
      var o = JSON.parse(txt);
      if (!o || o.v !== 1 || !Array.isArray(o.attempts) || typeof o.wrong !== 'object') throw new Error('不是本工具的备份');
      if (!o.done || typeof o.done !== 'object') o.done = {};
      mem = o; save();
    },
    reset: function () { mem = blank(); save(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
