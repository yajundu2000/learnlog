/* ============================================
   learnlog · 交互脚本
   主题切换 / 笔记筛选 / 每日打卡 / 统计数字
   ============================================ */

(function () {
  'use strict';

  var STORE_THEME = 'learnlog.theme';
  var STORE_CHECKINS = 'learnlog.checkins';
  var STORE_COMMITS = 'learnlog.commits';

  /* ---------- 主题切换 ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORE_THEME, theme); } catch (e) { /* 隐私模式忽略 */ }
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(STORE_THEME); } catch (e) { /* noop */ }

  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light');
  }

  var toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- 笔记筛选 ---------- */
  var filterBar = document.getElementById('filterBar');
  var noteList = document.getElementById('noteList');
  var emptyState = document.getElementById('emptyState');

  if (filterBar && noteList) {
    var cards = Array.prototype.slice.call(noteList.querySelectorAll('[data-tag]'));

    filterBar.addEventListener('click', function (event) {
      var btn = event.target.closest('.chip');
      if (!btn) return;

      var filter = btn.getAttribute('data-filter');
      var visible = 0;

      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-tag') === filter;
        card.hidden = !match;
        if (match) visible++;
      });

      Array.prototype.forEach.call(filterBar.querySelectorAll('.chip'), function (chip) {
        chip.classList.toggle('is-active', chip === btn);
      });

      if (emptyState) emptyState.hidden = visible !== 0;
    });
  }

  /* ---------- 每日打卡 ---------- */
  function todayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function readCheckins() {
    try {
      var raw = localStorage.getItem(STORE_CHECKINS);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeCheckins(list) {
    try { localStorage.setItem(STORE_CHECKINS, JSON.stringify(list)); } catch (e) { /* noop */ }
  }

  function dayDiff(a, b) {
    var da = new Date(a + 'T00:00:00');
    var db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  }

  function computeStreak(list) {
    if (!list.length) return 0;
    var sorted = list.slice().sort();
    var today = todayKey();
    var last = sorted[sorted.length - 1];

    // 今天还没打卡，且昨天打过，连续天数才算在中
    var cursor = last;
    if (dayDiff(last, today) === 1) {
      cursor = last;
    } else if (dayDiff(last, today) === 0) {
      cursor = last;
    } else {
      return 0;
    }

    var streak = 1;
    for (var i = sorted.length - 1; i > 0; i--) {
      if (dayDiff(sorted[i - 1], sorted[i]) === 1) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  var streakEl = document.getElementById('streakCount');
  var totalEl = document.getElementById('totalCount');
  var checkinBtn = document.getElementById('checkinBtn');
  var today = todayKey();

  function renderCheckin() {
    var list = readCheckins();
    if (streakEl) streakEl.textContent = computeStreak(list);
    if (totalEl) totalEl.textContent = list.length;
    if (checkinBtn) {
      var done = list.indexOf(today) !== -1;
      checkinBtn.textContent = done ? '今天已打卡' : '打卡';
      checkinBtn.disabled = done;
      checkinBtn.style.opacity = done ? '0.55' : '1';
      checkinBtn.style.cursor = done ? 'default' : 'pointer';
    }
  }

  if (checkinBtn) {
    checkinBtn.addEventListener('click', function () {
      var list = readCheckins();
      if (list.indexOf(today) === -1) {
        list.push(today);
        writeCheckins(list);
      }
      renderCheckin();
    });
  }

  /* ---------- 统计数字 ---------- */
  function animateNumber(el, target) {
    if (!el) return;
    var current = 0;
    var step = Math.max(1, Math.ceil(target / 24));
    var timer = setInterval(function () {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current;
    }, 22);
  }

  var notes = document.querySelectorAll('[data-tag]').length;
  var notesEl = document.getElementById('statNotes');
  if (notesEl) animateNumber(notesEl, notes);

  var commitsEl = document.getElementById('statCommits');
  if (commitsEl) {
    var commits = 0;
    try { commits = parseInt(localStorage.getItem(STORE_COMMITS), 10) || 0; } catch (e) { /* noop */ }
    animateNumber(commitsEl, commits);
  }

  var checkinsEl = document.getElementById('statCheckins');
  if (checkinsEl) animateNumber(checkinsEl, readCheckins().length);

  /* ---------- 年份 ---------- */
  var yearEl = document.getElementById('buildYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  renderCheckin();
})();
