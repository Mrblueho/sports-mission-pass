(function () {
  var BOOTHS = ['병뚜껑 던지기', '모션탭 반응속도', '스포츠 건강 퀴즈'], SHORT = ['병뚜껑', '모션탭', '퀴즈'];
  var CATS = ['스포츠 상식', '건강 상식', '야구', '부상과 응급처치'];
  var LEVEL = ['입단 준비', '루키', '주전', '올스타'];
  var app = $('#app'), me = null, quiz = null, result = null, newStamp = -1, run = 0;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function html(s) { app.innerHTML = s; window.scrollTo(0, 0); }
  function top(t, back) { return '<div class="top"><button class="back" data-go="' + (back || 'home') + '" aria-label="뒤로">←</button><h2>' + esc(t) + '</h2></div>'; }
  function count() { return me.stamps.filter(Boolean).length; }
  function keep(v) { me = v; store('smp_key', v.key); }
  app.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  window.onApiError = function (e) { if (e.code === 'login') { store('smp_key', null); me = null; render(); } };

  /* 부스 3곳이 1루, 2루, 3루입니다. 도장을 받으면 베이스에 불이 켜집니다. */
  var BASE = [[270, 166], [180, 92], [90, 166]], HOME = [180, 244];
  function field() {
    var path = [HOME].concat(BASE, [HOME]);
    function sq(p, s, cls, fill) { return '<path class="' + cls + '" fill="' + fill + '" d="M' + p[0] + ' ' + (p[1] - s * .72) + 'L' + (p[0] + s) + ' ' + p[1] + 'L' + p[0] + ' ' + (p[1] + s * .72) + 'L' + (p[0] - s) + ' ' + p[1] + 'z"/>'; }
    var lines = path.slice(1).map(function (p, i) { var on = i < 3 ? me.stamps[i] : count() === 3; return '<path stroke="' + (on ? '#ffc93c' : '#fff') + '" stroke-width="' + (on ? 7 : 3) + '" stroke-linecap="round" opacity="' + (on ? 1 : .55) + '" d="M' + path[i] + 'L' + p + '"/>'; }).join('');
    return '<div class="field"><svg viewBox="0 0 360 296" aria-hidden="true"><path fill="#17744d" d="M0 0h360v296H0z"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<path fill="#fff" opacity=".055" d="M' + (118 + i * 28) + ' 0h14L' + (110 + i * 76) + ' 296h-74z"/>'; }).join('') +
      '<path fill="#0f1c5e" d="M0 0h360v26Q180 -2 0 26z"/><path fill="none" stroke="#ffc93c" stroke-width="3" d="M0 27Q180 -1 360 27"/>' +
      '<path fill="#b9764a" d="M180 290L40 176Q70 62 180 56Q290 62 320 176z"/><path fill="#1f8a5b" d="M180 222L112 166L180 112L248 166z"/><ellipse cx="180" cy="168" rx="19" ry="11" fill="#b9764a"/><path fill="#fff" d="M171 166h18v4h-18z"/>' + lines +
      BASE.map(function (p, i) { return sq(p, 21, (me.stamps[i] ? 'lit ' : '') + (newStamp === i ? 'pop' : ''), me.stamps[i] ? '#ffc93c' : '#fff'); }).join('') +
      '<path fill="' + (count() === 3 ? '#ffc93c' : '#fff') + '" d="M162 236h36v12l-18 14l-18 -14z"/></svg>' +
      BASE.map(function (p, i) { return '<button class="base" style="left:' + p[0] / 3.6 + '%;top:' + p[1] / 2.96 + '%" data-go="stamp-' + (i + 1) + '" aria-label="' + BOOTHS[i] + (me.stamps[i] ? ' 도장 받음' : ' 도장 받기') + '">' + SHORT[i] + '</button>'; }).join('') +
      '<span class="base" style="left:50%;top:' + HOME[1] / 2.96 + '%;padding-top:50px;height:auto;cursor:default;text-align:center;margin-top:-26px">추첨권 ' + me.tickets + '장</span></div>';
  }

  /* ---------- 화면들 ---------- */
  function login() {
    html('<div class="hero"><h1 class="title"><span>스포츠</span><span>미션 패스</span></h1><div class="trail"></div><div class="ball"></div></div>' +
      '<form class="paper stack login"><h2>내 선수카드 만들기</h2>' +
      '<label>학번 5자리<input name="no" inputmode="numeric" maxlength="5" placeholder="20415" autocomplete="off" required></label>' +
      '<label>이름<input name="name" maxlength="12" placeholder="홍길동" autocomplete="off" required></label>' +
      '<button class="btn go">경기장 입장하기</button>' +
      '<p class="note">참가 기록과 점수는 동아리 발표회 운영과 경품 추첨에만 씁니다. 다시 들어올 때도 같은 학번과 이름을 적으면 이어서 할 수 있습니다.</p></form>');
    $('form').onsubmit = function (e) {
      e.preventDefault(); var f = e.target;
      busy($('button', f), async function () { keep(await api('login', { no: f.no.value, name: f.name.value })); fanfare(); render(); });
    };
  }

  function home() {
    var n = count(), msg = n < 3 ? '베이스 ' + (3 - n) + '개를 더 밟으면 추첨권이 생깁니다.' :
      me.tickets === 2 ? '추첨권 2장을 모두 받았습니다. 추첨을 기다려 주세요.' : '추첨권 1장을 받았습니다. 퀴즈 한 분야에서 70점 이상이면 1장을 더 받습니다.';
    html('<div class="stack"><section class="card s' + n + '"><span class="no" aria-hidden="true">' + esc(me.no.slice(-2)) + '</span><div class="who"><span class="rank">' + LEVEL[n] + '</span><p class="name">' + esc(me.name) + '</p><p class="id">' + esc(me.no) + '</p></div></section>' +
      '<section class="fieldbox">' + field() + '<p>' + msg + '</p></section>' +
      (n < 3 ? '<p class="info">부스에서 미션을 마친 뒤, 부스에 붙은 QR을 휴대폰 카메라로 찍으세요. QR이 안 열리면 위 야구장에서 그 부스의 베이스를 누르세요.</p>' : '') +
      '<nav class="menu"><button class="btn go wide" data-go="quiz">퀴즈 도전하기<small>4개 분야, 10문제씩</small></button><button class="btn" data-go="tests">간단 테스트</button><button class="btn" data-go="rank">순위표</button></nav>' +
      '<p class="info"><b>스포츠 네컷</b><br>포토존 태블릿에서 찍고 QR로 받아 가세요.' + (n === 3 ? ' 골드 프레임이 열렸습니다. 태블릿에서 학번과 이름을 적으면 쓸 수 있습니다.' : ' 도장 3개를 모으면 골드 프레임이 열립니다.') + '</p>' +
      '<button class="btn small" id="out">다른 학생으로 들어가기</button></div>');
    newStamp = -1;
    $('#out').onclick = function () { if (confirm('이 휴대폰에서 나갈까요? 기록은 그대로 남습니다.')) { store('smp_key', null); me = null; go('home'); } };
  }

  function stamp(b) {
    var i = b - 1;
    if (me.stamps[i]) {
      html(top(BOOTHS[i]) + '<div class="paper stack" style="text-align:center"><div class="stampmark">성공<small>' + SHORT[i] + '</small></div><h3>도장을 받았습니다</h3><p>지금까지 ' + count() + '개를 모았습니다.</p><button class="btn go" data-go="home">선수카드 보기</button></div>');
      return;
    }
    if (b === 3 && me.best.every(function (x) { return x === null; })) {
      html(top(BOOTHS[i]) + '<div class="paper stack"><h3>먼저 퀴즈를 풀어 주세요</h3><p>한 분야를 끝까지 풀면 점수와 관계없이 도장을 받을 수 있습니다.</p><button class="btn go" data-go="quiz">퀴즈 풀기</button></div>');
      return;
    }
    html(top(BOOTHS[i]) + '<form class="paper stack"><h3>부스 부원에게 휴대폰을 보여 주세요</h3><p>미션을 확인한 부원이 확인 번호 4자리를 입력합니다.</p>' +
      '<input class="code" name="code" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="확인 번호 4자리" required><button class="btn go">도장 찍기</button></form>');
    $('form').onsubmit = function (e) {
      e.preventDefault(); var f = e.target;
      busy($('button', f), async function () {
        try { keep(await api('stamp', { key: me.key, booth: b, code: f.code.value })); } catch (x) { f.code.value = ''; throw x; }
        newStamp = i; beep(120, .25, 'sawtooth', .2); if (navigator.vibrate) navigator.vibrate(120); setTimeout(fanfare, 200); render();
      });
    };
  }

  function quizPick() {
    html(top('퀴즈') + '<div class="stack"><p class="paper">10문제를 다 풀면 점수와 해설이 나옵니다. 몇 번이든 다시 풀 수 있고, 가장 높은 점수만 남습니다.</p>' +
      CATS.map(function (c, i) { return '<button class="btn" data-c="' + i + '">' + c + '<small>' + (me.best[i] === null ? '아직 안 풀었습니다' : '최고 ' + me.best[i] + '점') + '</small></button>'; }).join('') + '</div>');
    $$('[data-c]').forEach(function (b) {
      b.onclick = function () { busy(b, async function () { var q = await api('quizStart', { key: me.key, cat: +b.dataset.c }); quiz = { d: q, at: 0, ans: [] }; go('play'); }); };
    });
  }

  function play() {
    if (!quiz) return go('quiz');
    var d = quiz.d, n = quiz.at;
    if (n >= d.questions.length) return submit();
    var q = d.questions[n];
    html(top(d.cat, 'quiz') + '<div class="stack"><section class="board"><div class="lamps" aria-label="' + d.questions.length + '문제 중 ' + (n + 1) + '번째">' + d.questions.map(function (_, i) { return '<i class="' + (i < n ? 'on' : i === n ? 'cur' : '') + '"></i>'; }).join('') + '</div><p class="q">' + esc(q.q) + '</p></section>' +
      q.opts.map(function (o, i) { return '<button class="btn opt" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>');
    $$('[data-o]').forEach(function (b) { b.onclick = function () { if (quiz.at !== n) return; quiz.ans.push(+b.dataset.o); quiz.at++; beep(660, .07); play(); }; });
  }
  function submit() {
    html(top(quiz.d.cat, 'quiz') + '<div class="paper stack"><h3>모두 풀었습니다</h3><p>채점하고 있습니다. 이 화면을 그대로 두세요.</p><button class="btn go">점수 보기</button></div>');
    var b = $('.btn.go');
    b.onclick = function () { busy(b, async function () { result = await api('quizSubmit', { key: me.key, ticket: quiz.d.ticket, answers: quiz.ans }); quiz = null; keep(result.me); location.replace('#result'); }); };
    b.onclick();
  }
  function showResult() {
    if (!result) return go('quiz');
    var r = result;
    html(top(r.cat, 'home') + '<div class="stack"><section class="board"><p class="score">' + r.score + '</p><p style="text-align:center;font-weight:700">' + r.total + '문제 중 ' + r.right + '개 정답' + (r.isBest ? ', 최고 기록입니다' : '') + '</p></section>' +
      (r.score >= 70 ? '<p class="paper"><b>70점 이상입니다.</b> 도장 3개를 모으면 추첨권을 1장 더 받습니다.</p>' : '') +
      (!me.stamps[2] ? '<button class="btn go" data-go="stamp-3">퀴즈 부스 도장 받기</button>' : '') +
      '<div class="menu"><button class="btn" data-go="quiz">또 풀기</button><button class="btn" data-go="rank">순위표</button></div>' +
      '<section class="paper stack"><h3>해설</h3>' + r.review.map(function (v) {
        return '<div class="rev"><b>' + esc(v.q) + '</b>' + (v.ok ? '<span class="o">정답: ' + esc(v.answer) + '</span>' : '<span class="x">내 답: ' + esc(v.mine) + '</span><br><span class="o">정답: ' + esc(v.answer) + '</span>') + '<p class="note">' + esc(v.exp) + '</p></div>';
      }).join('') + '</section></div>');
    if (r.score >= 70 && !r.seen) { r.seen = 1; fanfare(); }
  }

  function rank() {
    html(top('순위표') + '<div class="paper">불러오고 있습니다.</div>');
    var id = ++run, cur = 0;
    api('rank', { key: me.key }).then(function (list) {
      if (id !== run) return;
      (function draw() {
        var r = list[cur];
        html(top('순위표') + '<div class="paper stack"><div class="tabs">' + list.map(function (x, i) { return '<button data-t="' + i + '" class="' + (i === cur ? 'on' : '') + '">' + esc(x.cat) + '</button>'; }).join('') + '</div>' +
          (r.me ? '<p><b>내 순위 ' + r.me.place + '위, ' + r.me.score + '점</b> (' + r.total + '명 참가)</p>' : '<p>이 분야 퀴즈를 풀면 내 순위가 나옵니다.</p>') +
          (r.top.length ? '<ol class="ranks">' + r.top.map(function (p) { return '<li class="' + (p.me ? 'me' : '') + '"><span>' + p.place + '</span><span>' + esc(p.name) + (p.me ? ' (나)' : '') + '</span><span>' + p.score + '점</span></li>'; }).join('') + '</ol>' : '<p>아직 기록이 없습니다. 첫 번째 주인공이 되어 보세요.</p>') + '</div>');
        $$('[data-t]').forEach(function (b) { b.onclick = function () { cur = +b.dataset.t; draw(); }; });
      })();
    }).catch(function (e) { toast(e.message, true); onApiError(e); });
  }

  /* ---------- 간단 테스트 ---------- */
  function tests() {
    var t = me.tests;
    html(top('간단 테스트') + '<div class="stack"><p class="paper">재미로 하는 테스트입니다. 추첨권에는 들어가지 않습니다.</p>' +
      '<button class="btn" data-go="react">반응속도<small>' + (t.react === null ? '초록색이 되면 누르기' : '최고 ' + t.react + 'ms') + '</small></button>' +
      '<button class="btn" data-go="five">5초 맞히기<small>' + (t.five === null ? '속으로 5초 세기' : '가장 가까운 기록 ' + (t.five / 1000).toFixed(2) + '초 차이') + '</small></button>' +
      '<button class="btn" data-go="mem">순간 기억력<small>' + (t.mem === null ? '켜진 칸 외우기' : '최고 ' + t.mem + '칸') + '</small></button></div>');
  }
  async function saveTest(kind, value) { try { keep(await api('testSave', { key: me.key, kind: kind, value: value })); } catch (e) { toast('기록을 저장하지 못했습니다. ' + e.message, true); onApiError(e); } }

  function react() {
    html(top('반응속도', 'tests') + '<button class="pad idle">눌러서 시작\n세 번 재서 평균을 냅니다</button>');
    var p = $('.pad'), st = 'idle', t0, timer, got = [], id = ++run;
    function set(s, txt) { st = s; p.className = 'pad ' + s; p.textContent = txt; }
    function arm() {
      set('wait', '기다리세요');
      timer = setTimeout(function () { if (id !== run) return; requestAnimationFrame(function () { set('now', '지금!'); t0 = performance.now(); }); }, 1300 + Math.random() * 2700);
    }
    p.onpointerdown = function (e) {
      e.preventDefault();
      if (id !== run) return;
      if (st === 'wait') { clearTimeout(timer); beep(140, .2); set('idle', '너무 빨랐습니다\n눌러서 다시 하기'); }
      else if (st === 'now') {
        var ms = Math.round(performance.now() - t0); got.push(ms); beep(880, .08);
        if (got.length < 3) set('idle', got.length + '번째 ' + ms + 'ms\n눌러서 계속');
        else { var a = Math.round(got.reduce(function (x, y) { return x + y; }) / 3); got = []; set('idle', '평균 ' + a + 'ms\n눌러서 다시 도전'); if (a >= 80 && a <= 3000) saveTest('react', a); }
      } else arm();
    };
  }
  function five() {
    html(top('5초 맞히기', 'tests') + '<button class="pad idle">눌러서 시작\n5초라고 생각될 때 다시 누르기</button>');
    var p = $('.pad'), t0 = 0;
    p.onpointerdown = function (e) {
      e.preventDefault();
      if (!t0) { t0 = performance.now(); p.className = 'pad wait'; p.textContent = '속으로 세는 중\n5초가 되면 누르기'; beep(660, .1); return; }
      var s = performance.now() - t0, d = Math.round(Math.abs(s - 5000)); t0 = 0;
      p.className = 'pad ' + (d <= 200 ? 'now' : 'idle'); p.textContent = (s / 1000).toFixed(2) + '초\n' + (d / 1000).toFixed(2) + '초 차이\n눌러서 다시 도전';
      if (d <= 200) fanfare(); else beep(330, .15);
      if (d <= 10000) saveTest('five', d);
    };
  }
  function mem() {
    html(top('순간 기억력', 'tests') + '<div class="paper stack"><p id="say" style="font-weight:700;min-height:3em">노란 칸이 1초 동안 켜졌다가 꺼집니다. 켜졌던 칸을 모두 누르세요.</p><div class="grid4">' + Array(16).fill('<button></button>').join('') + '</div><button class="btn go" id="s">시작</button></div>');
    var cells = $$('.grid4 button'), n = 3, want = [], hit = [], open = false, best = 0, id = ++run;
    cells.forEach(function (c, i) { c.setAttribute('aria-label', (i + 1) + '번 칸'); });
    async function round() {
      if (id !== run) return;
      $('#s').hidden = true; cells.forEach(function (c) { c.className = ''; }); hit = []; want = [];
      while (want.length < n) { var k = Math.floor(Math.random() * 16); if (want.indexOf(k) < 0) want.push(k); }
      $('#say').textContent = n + '칸을 외우세요'; await wait(600); if (id !== run) return;
      want.forEach(function (k) { cells[k].className = 'lit'; }); beep(700, .1);
      await wait(1000); if (id !== run) return;
      cells.forEach(function (c) { c.className = ''; }); $('#say').textContent = '켜졌던 ' + n + '칸을 누르세요'; open = true;
    }
    cells.forEach(function (c, i) {
      c.onclick = async function () {
        if (!open || hit.indexOf(i) >= 0) return;
        if (want.indexOf(i) < 0) {
          open = false; c.className = 'miss'; want.forEach(function (k) { cells[k].className = 'lit'; }); beep(140, .3);
          $('#say').textContent = best ? best + '칸까지 성공했습니다.' : '아쉽습니다. 다시 도전해 보세요.'; $('#s').textContent = '다시 도전'; $('#s').hidden = false;
          if (best) saveTest('mem', best); n = 3; best = 0; return;
        }
        hit.push(i); c.className = 'lit'; beep(500 + hit.length * 60, .07);
        if (hit.length === n) {
          open = false; best = n; $('#say').textContent = '성공!';
          if (n === 12) { fanfare(); $('#say').textContent = '12칸을 모두 맞혔습니다. 최고 단계입니다!'; saveTest('mem', 12); n = 3; best = 0; $('#s').textContent = '다시 도전'; $('#s').hidden = false; return; }
          n++; await wait(700); round();
        }
      };
    });
    $('#s').onclick = round;
  }

  /* ---------- 길 안내 ---------- */
  function render() {
    run++; if ($('#toast')) $('#toast').className = '';
    if (!me) return login();
    var h = location.hash.slice(1), m = h.match(/^stamp-([123])$/);
    if (m) return stamp(+m[1]);
    ({ quiz: quizPick, play: play, result: showResult, rank: rank, tests: tests, react: react, five: five, mem: mem }[h] || home)();
  }
  window.addEventListener('hashchange', render);
  document.addEventListener('visibilitychange', function () {   // 다시 돌아왔을 때 도장 상태를 새로 읽음
    if (!document.hidden && me && /^(#home|)$/.test(location.hash)) api('me', { key: me.key }).then(function (v) { keep(v); if (/^(#home|)$/.test(location.hash)) render(); }).catch(function (e) { onApiError(e); });
  });
  (async function () {
    var b = new URLSearchParams(location.search).get('b');       // 부스 QR: index.html?b=1
    if (/^[123]$/.test(b || '')) history.replaceState(null, '', location.pathname + '#stamp-' + b);
    var key = store('smp_key');
    if (key) {
      html('<div class="paper" style="margin-top:30vh;text-align:center">선수카드를 불러오고 있습니다.</div>');
      try { me = await api('me', { key: key }); }
      catch (e) {
        if (e.code === 'login') store('smp_key', null);
        else { html('<div class="paper stack" style="margin-top:25vh"><p>' + esc(e.message) + '</p><button class="btn go" onclick="location.reload()">다시 연결하기</button></div>'); return; }
      }
    }
    render();
  })();
})();
