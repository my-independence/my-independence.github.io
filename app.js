/* 내 안의 독립운동가 — 앱 로직 */
(function () {
  'use strict';

  var state = {
    answers: [],
    step: 0,
    resultId: null,
    filter: 'all',
    query: ''
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var byId = function (id) { return FIGURES.filter(function (f) { return f.id === id; })[0]; };
  var fieldOf = function (key) { return FIELDS.filter(function (f) { return f.key === key; })[0]; };

  /* ---------- 공통 마크업 ---------- */
  function emblem(size, opacity) {
    var o = opacity === undefined ? 1 : opacity;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" fill="none" stroke="#c9a978" stroke-width="1.15" style="opacity:' + o + '" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="30" opacity=".38"/>' +
      '<circle cx="32" cy="32" r="26" opacity=".16"/>' +
      '<path d="M32 16v26M23 24h18M21 32h22M25 40h14"/>' +
      '<path d="M22 48h20M27 51.5h10" opacity=".8"/>' +
      '</svg>';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function honorText(f) { return f.honor + ' · ' + f.honorYear; }

  /* 국가보훈부 공훈전자사료관 검색 (사이트 자체 검색 폼과 동일한 POST 방식) */
  function mpvaForm(f, label, cls) {
    var nm = f.ghName || f.name;
    return '<form class="gh-form" method="post" target="_blank" rel="noopener" ' +
      'action="https://e-gonghun.mpva.go.kr/user/ContribuMeritList.do?goTocode=20001" data-ghname="' + esc(nm) + '">' +
      '<input type="hidden" name="nameKd" value="NAME_KOR">' +
      '<input type="hidden" name="nameKo" value="' + esc(nm) + '">' +
      '<input type="hidden" name="pageIndex" value="1">' +
      '<input type="hidden" name="pageUnit" value="20">' +
      '<button type="submit" class="' + (cls || 'btn-mpva') + '">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>' +
      (label || '국가보훈부에서 찾아보기') + '</button></form>';
  }

  /* ---------- 라우팅 ---------- */
  function route() {
    var raw = location.hash.replace(/^#\/?/, '');
    var qIdx = raw.indexOf('?');
    var query = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
    var hash = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    var parts = hash.split('/');
    var view = parts[0] || 'landing';

    if (view === 'result' && parts[1]) {
      var a = '';
      query.split('&').forEach(function (kv) { if (kv.indexOf('a=') === 0) a = kv.slice(2); });
      if (/^[0-3]+$/.test(a) && a.length === QUESTIONS.length) {
        state.answers = a.split('').map(Number);
      }
      showResult(parts[1]);
      return;
    }
    if (view === 'figure' && parts[1]) {
      showView('archive');
      openFigure(parts[1]);
      return;
    }
    if (view === 'archive') { showView('archive'); return; }
    if (view === 'quiz') { startQuiz(); return; }
    showView('landing');
  }

  function showView(name) {
    ['landing', 'quiz', 'result', 'archive'].forEach(function (v) {
      var el = $('#view-' + v);
      if (el) el.classList.toggle('active', v === name);
    });
    $$('.nav button').forEach(function (b) {
      var target = b.getAttribute('data-nav');
      var current = (name === 'landing') ? '' : name;
      if (target === current) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-nav]') : null;
    if (!el) return;
    var target = el.getAttribute('data-nav');
    if (target === 'quiz') { state.answers = []; state.step = 0; }
    if (location.hash === '#/' + target && target === 'quiz') {
      startQuiz();
      return;
    }
    location.hash = '#/' + target;
  });

  /* ---------- 테스트 ---------- */
  function startQuiz() {
    state.step = 0;
    state.answers = [];
    showView('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    var i = state.step;
    var q = QUESTIONS[i];
    $('#quiz-count').textContent = String(i + 1).padStart(2, '0') + ' / ' + QUESTIONS.length;
    $('#quiz-bar').style.width = ((i) / QUESTIONS.length * 100) + '%';
    $('#quiz-scene').textContent = q.scene;
    $('#quiz-title').textContent = q.title;

    var box = $('#quiz-opts');
    box.innerHTML = '';
    q.options.forEach(function (opt, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.innerHTML = '<span class="mark">' + 'ABCD'[k] + '</span><span>' + esc(opt.text) + '</span>';
      b.addEventListener('click', function () { answer(k); });
      box.appendChild(b);
    });
    var hint = document.getElementById('quiz-hint');
    if (!hint) {
      hint = document.createElement('p');
      hint.id = 'quiz-hint';
      hint.className = 'quiz-hint';
      hint.textContent = '정답은 없습니다 · 지금 끌리는 쪽을 고르세요';
      box.parentNode.appendChild(hint);
    }
    var bar = $('.bar');
    bar.setAttribute('aria-valuenow', String(i));

    /* 키보드 사용자를 위해 첫 선택지로 초점 이동 */
    var first = box.querySelector('.opt');
    if (first) first.focus({ preventScroll: true });
  }

  function answer(k) {
    state.answers[state.step] = k;
    if (state.step < QUESTIONS.length - 1) {
      state.step += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      $('#quiz-bar').style.width = '100%';
      var vec = emptyVector();
      state.answers.forEach(function (sel, i) { addWeights(vec, QUESTIONS[i].options[sel].w, 1); });
      var id = pickFigure(vec, FIGURES, PROFILES, MATCH_BIAS);
      location.hash = '#/result/' + id + '?a=' + state.answers.join('');
    }
  }

  /* ---------- 결과 ---------- */
  function showResult(id) {
    var f = byId(id) || FIGURES[0];
    state.resultId = f.id;
    var field = fieldOf(f.field);
    var grid = $('#result-grid');

    var card =
      '<div class="result-card">' +
        '<p class="kicker">당신과 닮은 독립운동가</p>' +
        '<div class="emblem">' + emblem(72) + '</div>' +
        '<h2 id="result-name">' + esc(f.name) + '</h2>' +
        '<p class="hanja">' + esc(f.hanja) + '</p>' +
        '<p class="years">' + esc(f.years) + '</p>' +
        '<span class="honor">' + esc(honorText(f)) + '</span>' +
        '<span class="field-tag">' + esc(field.label) + '</span>' +
        '<p class="card-credit">Made by <a href="https://www.instagram.com/eroun_office/" target="_blank" rel="noopener">EROUN · @eroun_office</a>' +
        '<br><a href="mailto:eroun.office.official@gmail.com">eroun.office.official@gmail.com</a></p>' +
      '</div>';

    var body =
      '<div class="result-body">' +
        '<p class="tagline">' + esc(f.tagline) + '</p>' +

        '<div class="block">' +
          '<h3>당신과 닮은 점</h3>' +
          '<ul class="sim-list">' + f.sim.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '</div>' +

        '<div class="block">' +
          '<h3>실제 공훈 이야기</h3>' +
          '<p class="story">' + esc(f.story) + '</p>' +
        '</div>' +

        (f.quote ? '<div class="block"><h3>남긴 말</h3>' +
          '<blockquote class="quote">“' + esc(f.quote.text) + '”<cite>' + esc(f.quote.note) + '</cite></blockquote></div>' : '') +

        '<div class="block">' +
          '<h3>사료 출처</h3>' +
          '<div class="src-box">' +
            '<span class="org">' + esc(f.source.org) + '</span>' +
            '<a href="' + esc(f.source.url) + '" target="_blank" rel="noopener">' + esc(f.source.title) + ' 항목 보기 →</a>' +
          '</div>' +
        '</div>' +

        '<div class="block">' + mpvaForm(f) + '</div>' +

        '<div class="actions">' +
          '<button type="button" class="btn primary" id="btn-save">공유 카드 PNG 저장</button>' +
          '<button type="button" class="btn" id="btn-copy">링크 복사</button>' +
          '<button type="button" class="btn" data-nav="quiz" id="btn-retry">다시 테스트하기</button>' +
          '<button type="button" class="btn" data-nav="archive" id="btn-archive">다른 인물 아카이브 보기</button>' +
        '</div>' +
      '</div>';

    grid.innerHTML = card + body;
    showView('result');

    $('#btn-retry').addEventListener('click', function () { state.answers = []; state.step = 0; });
    $('#btn-save').addEventListener('click', function () { downloadCard(f); });
    $('#btn-copy').addEventListener('click', function () { copyLink(f); });
  }

  /* ---------- 공유 카드 (Canvas 1080×1920) ---------- */
  var CARD_W = 1080, CARD_H = 1920;

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text).split(' ');
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(f) {
    var field = fieldOf(f.field);
    var canvas = document.createElement('canvas');
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    var ctx = canvas.getContext('2d');

    var serif = '"Noto Serif CJK KR", "Noto Serif KR", "Nanum Myeongjo", serif';
    var sans = '"Noto Sans CJK KR", "Pretendard", "Apple SD Gothic Neo", sans-serif';

    /* 배경 */
    ctx.fillStyle = '#0a0a0b';
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    var g = ctx.createRadialGradient(CARD_W * 0.75, 120, 60, CARD_W * 0.75, 120, 1100);
    g.addColorStop(0, 'rgba(201,169,120,0.18)');
    g.addColorStop(1, 'rgba(201,169,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    var g2 = ctx.createRadialGradient(120, CARD_H - 80, 40, 120, CARD_H - 80, 900);
    g2.addColorStop(0, 'rgba(201,169,120,0.10)');
    g2.addColorStop(1, 'rgba(201,169,120,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    /* 이중 프레임 */
    ctx.strokeStyle = 'rgba(201,169,120,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, CARD_W - 104, CARD_H - 104);
    ctx.strokeStyle = 'rgba(201,169,120,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(78, 78, CARD_W - 156, CARD_H - 156);
    /* 모서리 표식 */
    ctx.strokeStyle = 'rgba(201,169,120,0.85)';
    ctx.lineWidth = 3;
    [[52, 52, 1, 1], [CARD_W - 52, 52, -1, 1], [52, CARD_H - 52, 1, -1], [CARD_W - 52, CARD_H - 52, -1, -1]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0] + 26 * c[2], c[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0], c[1] + 26 * c[3]);
      ctx.stroke();
    });

    /* 상단 브랜드 */
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9a978';
    ctx.font = '500 26px ' + sans;
    ctx.fillText('E R O U N   A R C H I V E', CARD_W / 2, 168);
    ctx.fillStyle = 'rgba(239,232,217,0.85)';
    ctx.font = '600 40px ' + serif;
    ctx.fillText('내 안의 독립운동가', CARD_W / 2, 226);

    /* 엠블럼 */
    drawEmblem(ctx, CARD_W / 2, 356, 86);

    /* 라벨 */
    ctx.fillStyle = 'rgba(201,169,120,0.95)';
    ctx.font = '500 26px ' + sans;
    ctx.fillText('당신과 닮은 독립운동가', CARD_W / 2, 520);

    /* 이름 */
    ctx.fillStyle = '#f3ecdd';
    var nameSize = f.name.length >= 5 ? 128 : 148;
    ctx.font = '500 ' + nameSize + 'px ' + serif;
    ctx.fillText(f.name, CARD_W / 2, 690);

    /* 한자 */
    ctx.fillStyle = 'rgba(201,169,120,0.8)';
    ctx.font = '400 34px ' + serif;
    ctx.fillText(f.hanja, CARD_W / 2, 748);

    /* 생몰 */
    ctx.fillStyle = 'rgba(239,232,217,0.72)';
    ctx.font = '400 36px ' + sans;
    ctx.fillText(f.years, CARD_W / 2, 812);

    /* 훈격 pill */
    var honor = honorText(f);
    ctx.font = '500 32px ' + sans;
    var pw = ctx.measureText(honor).width + 68;
    var px = (CARD_W - pw) / 2, py = 856;
    ctx.strokeStyle = 'rgba(201,169,120,0.65)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, px, py, pw, 62, 31);
    ctx.stroke();
    ctx.fillStyle = '#dcc49a';
    ctx.textAlign = 'center';
    ctx.fillText(honor, CARD_W / 2, py + 42);

    /* 분야 */
    ctx.fillStyle = 'rgba(146,139,124,1)';
    ctx.font = '400 28px ' + sans;
    ctx.fillText(field.label, CARD_W / 2, py + 118);

    /* 구분선 */
    ctx.strokeStyle = 'rgba(201,169,120,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(200, 1052);
    ctx.lineTo(CARD_W - 200, 1052);
    ctx.stroke();

    /* 태그라인 */
    ctx.fillStyle = '#efe8d9';
    ctx.font = '500 46px ' + serif;
    var tl = wrapLines(ctx, f.tagline, CARD_W - 300);
    var startY = 1136;
    tl.forEach(function (line, i) {
      ctx.fillText(line, CARD_W / 2, startY + i * 66);
    });

    /* 닮은 점 1개 */
    var simY = startY + tl.length * 66 + 54;
    ctx.fillStyle = 'rgba(201,169,120,0.9)';
    ctx.font = '600 24px ' + sans;
    ctx.fillText('당신과 닮은 점', CARD_W / 2, simY);
    ctx.fillStyle = 'rgba(207,198,180,0.95)';
    ctx.font = '400 34px ' + sans;
    var simLines = wrapLines(ctx, f.sim[0], CARD_W - 300).slice(0, 3);
    simLines.forEach(function (line, i) {
      ctx.fillText(line, CARD_W / 2, simY + 62 + i * 50);
    });

    /* 장식 + 출처 표기 */
    var afterSim = simY + 62 + simLines.length * 50;
    var ornY = Math.min(afterSim + 96, CARD_H - 360);
    ctx.strokeStyle = 'rgba(201,169,120,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CARD_W / 2 - 190, ornY); ctx.lineTo(CARD_W / 2 - 46, ornY);
    ctx.moveTo(CARD_W / 2 + 46, ornY); ctx.lineTo(CARD_W / 2 + 190, ornY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CARD_W / 2, ornY - 9); ctx.lineTo(CARD_W / 2 + 9, ornY);
    ctx.lineTo(CARD_W / 2, ornY + 9); ctx.lineTo(CARD_W / 2 - 9, ornY);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(146,139,124,0.92)';
    ctx.font = '400 22px ' + sans;
    ctx.fillText('사료 · 한국민족문화대백과사전 / 국가보훈부 공훈전자사료관', CARD_W / 2, ornY + 76);
    ctx.fillStyle = 'rgba(201,169,120,0.75)';
    ctx.font = '400 22px ' + sans;
    ctx.fillText('건국훈장 서훈 기록 확인 · e-gonghun.mpva.go.kr', CARD_W / 2, ornY + 118);

    /* 푸터 */
    ctx.strokeStyle = 'rgba(201,169,120,0.22)';
    ctx.beginPath();
    ctx.moveTo(200, CARD_H - 212);
    ctx.lineTo(CARD_W - 200, CARD_H - 212);
    ctx.stroke();
    ctx.fillStyle = '#c9a978';
    ctx.font = '600 32px ' + sans;
    ctx.fillText('Made by EROUN · @eroun_office', CARD_W / 2, CARD_H - 148);
    ctx.fillStyle = 'rgba(239,232,217,0.55)';
    ctx.font = '400 24px ' + sans;
    ctx.fillText('알려지지 않은 영웅들을 기억하는 시간', CARD_W / 2, CARD_H - 110);

    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawEmblem(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(r / 32, r / 32);
    ctx.strokeStyle = '#c9a978';
    ctx.lineWidth = 1.15;
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.globalAlpha = 0.38; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.globalAlpha = 0.16; ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(0, 10);
    ctx.moveTo(-9, -8); ctx.lineTo(9, -8);
    ctx.moveTo(-11, 0); ctx.lineTo(11, 0);
    ctx.moveTo(-7, 8); ctx.lineTo(7, 8);
    ctx.moveTo(-10, 16); ctx.lineTo(10, 16);
    ctx.moveTo(-5, 19.5); ctx.lineTo(5, 19.5);
    ctx.stroke();
    ctx.restore();
  }

  function downloadCard(f) {
    try {
      var canvas = drawCard(f);
      canvas.toBlob(function (blob) {
        if (!blob) { toast('카드 생성에 실패했습니다.'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = '내안의독립운동가_' + f.name + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('공유 카드를 저장했습니다.');
      }, 'image/png');
    } catch (err) {
      toast('카드 생성에 실패했습니다.');
    }
  }

  function shareUrl(f) {
    var base = location.href.split('#')[0];
    return base + '#/result/' + f.id + (state.answers.length === QUESTIONS.length ? '?a=' + state.answers.join('') : '');
  }

  function copyLink(f) {
    var url = shareUrl(f);
    var text = '내 안의 독립운동가 — 나와 닮은 사람은 ' + f.name + ' (' + f.years + ', ' + f.honor + ')\n' + url;
    var done = function () { toast('링크를 복사했습니다.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { toast('복사가 차단되었습니다. 주소를 직접 복사해 주세요.'); }
    document.body.removeChild(ta);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- 아카이브 ---------- */
  function buildChips() {
    var box = $('#archive-chips');
    var items = [{ key: 'all', label: '전체' }].concat(FIELDS.map(function (f) { return { key: f.key, label: f.label }; }));
    items.push({ key: 'women-tag', label: '여성 독립운동가' });
    box.innerHTML = items.map(function (it) {
      var n = it.key === 'all' ? FIGURES.length :
        (it.key === 'women-tag' ? FIGURES.filter(function (f) { return f.tags.indexOf('여성') >= 0; }).length :
          FIGURES.filter(function (f) { return f.field === it.key; }).length);
      return '<button type="button" class="chip" data-filter="' + it.key + '" aria-pressed="' + (it.key === 'all') + '">' +
        esc(it.label) + '<span class="n">' + n + '</span></button>';
    }).join('');
    $$('.chip', box).forEach(function (b) {
      b.addEventListener('click', function () {
        state.filter = b.getAttribute('data-filter');
        $$('.chip', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        renderGrid();
      });
    });
  }

  function matches(f) {
    if (state.filter === 'women-tag' && f.tags.indexOf('여성') < 0) return false;
    if (state.filter !== 'all' && state.filter !== 'women-tag' && f.field !== state.filter) return false;
    if (!state.query) return true;
    var q = state.query.toLowerCase();
    var hay = [f.name, f.hanja, f.years, f.tagline, f.summary, fieldOf(f.field).label]
      .concat(f.tags).join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }

  function renderGrid() {
    var list = FIGURES.filter(matches);
    var grid = $('#archive-grid');
    grid.innerHTML = list.map(function (f) {
      return '<button type="button" class="fcard" data-id="' + f.id + '">' +
        '<div class="mini-emb">' + emblem(34, 0.85) + '</div>' +
        '<h4>' + esc(f.name) + '</h4>' +
        '<p class="yr">' + esc(f.years) + ' · ' + esc(fieldOf(f.field).short) + '</p>' +
        '<p class="tag">' + esc(f.tagline) + '</p>' +
        '<p class="hon">' + esc(honorText(f)) + '</p>' +
      '</button>';
    }).join('');
    $('#archive-empty').hidden = list.length > 0;
    $('#archive-count').textContent = list.length + '명 표시 중 · 전체 ' + FIGURES.length + '명';
    $$('.fcard', grid).forEach(function (b) {
      b.addEventListener('click', function () { openFigure(b.getAttribute('data-id')); });
    });
  }

  $('#archive-search').addEventListener('input', function (e) {
    state.query = e.target.value.trim();
    renderGrid();
  });

  /* ---------- 인물 상세 ---------- */
  var lastFocus = null;

  function openFigure(id) {
    var f = byId(id);
    if (!f) return;
    lastFocus = document.activeElement;
    var field = fieldOf(f.field);
    var html =
      '<button type="button" class="close" aria-label="닫기">✕</button>' +
      '<div style="display:flex;gap:16px;align-items:center">' +
        '<div>' + emblem(48, 0.95) + '</div>' +
        '<div><p style="margin:0;font-size:11px;letter-spacing:.28em;color:var(--brass)">' + esc(field.label) + '</p>' +
        '<h2 id="modal-title">' + esc(f.name) + '</h2></div>' +
      '</div>' +
      '<p style="margin:0 0 6px;font-family:var(--serif);font-size:14px;color:var(--muted);letter-spacing:.1em">' + esc(f.hanja) + '</p>' +
      '<div class="meta">' +
        '<span class="pill">' + esc(f.years) + '</span>' +
        '<span class="pill brass">' + esc(honorText(f)) + '</span>' +
        f.tags.slice(0, 3).map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join('') +
      '</div>' +
      '<p class="tagline" style="font-family:var(--serif);font-size:21px;line-height:1.55;margin:0 0 24px">' + esc(f.tagline) + '</p>' +
      '<p class="story" style="font-size:14.8px">' + esc(f.story) + '</p>' +
      (f.quote ? '<blockquote class="quote" style="margin-top:24px">“' + esc(f.quote.text) + '”<cite>' + esc(f.quote.note) + '</cite></blockquote>' : '') +
      '<div class="block" style="margin-top:26px">' +
        '<h3>사료 출처</h3>' +
        '<div class="src-box"><span class="org">' + esc(f.source.org) + '</span>' +
        '<a href="' + esc(f.source.url) + '" target="_blank" rel="noopener">' + esc(f.source.title) + ' 항목 보기 →</a></div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px">' +
        mpvaForm(f) +
        '<button type="button" class="btn small" id="sheet-test">나도 테스트하기</button>' +
      '</div>';

    var sheet = $('#sheet');
    sheet.innerHTML = html;
    var modal = $('#modal');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    $('.close', sheet).addEventListener('click', closeFigure);
    $('#sheet-test', sheet).addEventListener('click', function () {
      closeFigure();
      state.answers = [];
      state.step = 0;
      location.hash = '#/quiz';
    });
    $('#modal').addEventListener('click', function (e) {
      if (e.target === modal) closeFigure();
    }, { once: true });
    $('.close', sheet).focus();
  }

  function closeFigure() {
    $('#modal').classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    history.replaceState(null, '', location.hash.indexOf('#/figure/') === 0 ? '#/archive' : location.hash);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('#modal').classList.contains('open')) closeFigure();
  });

  /* 보훈부 폼 제출 안내 */
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form && form.classList && form.classList.contains('gh-form')) {
      toast('국가보훈부 공훈전자사료관에서 ‘' + form.getAttribute('data-ghname') + '’을(를) 검색합니다.');
    }
  }, true);

  /* ---------- 시작 ---------- */
  buildChips();
  renderGrid();
  route();
  window.addEventListener('hashchange', route);

  /* 테스트용 훅 (검증 스크립트가 사용) */
  window.__APP = {
    state: state,
    drawCard: drawCard,
    figures: FIGURES,
    questions: QUESTIONS,
    match: function (answers) {
      var vec = emptyVector();
      answers.forEach(function (sel, i) { addWeights(vec, QUESTIONS[i].options[sel].w, 1); });
      return pickFigure(vec, FIGURES, PROFILES, MATCH_BIAS);
    }
  };
})();
