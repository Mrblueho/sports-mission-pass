(function () {
  var BOOTHS = ['병뚜껑 던지기', '순발력 테스트', '스포츠 건강 퀴즈'], SHORT = ['병뚜껑', '순발력', '퀴즈'];
  var CATS = ['스포츠 상식', '건강 상식', '우리 학교 체육'];
  var LEVEL = ['입단 준비', '루키', '주전', '올스타'];
  var app = $('#app'), me = null, quiz = null, result = null, newStamp = -1, run = 0, TO = ['cap', 'tests', 'quiz'];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function html(s) { app.innerHTML = s; window.scrollTo(0, 0); }
  function top(t, back) { return '<div class="top"><button class="back" data-go="' + (back || 'home') + '" aria-label="뒤로">←</button><h2>' + esc(t) + '</h2></div>'; }
  function isNum(v) { return typeof v === 'number'; }
  function count() { return me.stamps.filter(Boolean).length; }
  function keep(v) { me = v; store('smp_key', v.key); }
  app.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  window.onApiError = function (e) { if (e.code === 'login') { store('smp_key', null); me = null; render(); } };

  /* 부스 3곳이 1루, 2루, 3루입니다. 회색 캐릭터에 색이 칠해지면 도장을 받은 것입니다. */
  var BASE = [[270, 166], [180, 92], [90, 166]], HOME = [180, 244];
  var SPARK = '<svg class="spark" viewBox="-60 -60 120 120" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4 + .2, x = Math.cos(a), y = Math.sin(a); return '<path stroke="' + ['#ffc93c', '#ff6a5a', '#7fb2ff', '#fff'][i % 4] + '" stroke-width="5" stroke-linecap="round" d="M' + x * 46 + ' ' + y * 46 + 'L' + x * 56 + ' ' + y * 56 + '"/>'; }).join('') + '</svg>';
  /* 베이스마다 정해진 캐릭터: 병뚜껑 여우, 순발력 고양이, 퀴즈 토끼 */
  function badge(i, fresh) {
    var on = me.stamps[i], pic = HEROES.svg(i, '');
    return '<span class="face' + (on ? ' on' : '') + (on && fresh ? ' new' : '') + '" aria-hidden="true">' + (!on || fresh ? '<i class="gray">' + pic + '</i>' : '') +
      (on ? '<i class="hue f' + i + '">' + pic + '</i><b><svg viewBox="-12 -12 24 24"><path d="M-5.500 0l4 4.500l7 -9" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg></b>' + (fresh ? SPARK : '') : '') + '</span>';
  }
  function field() {
    var path = [HOME].concat(BASE, [HOME]);
    var lines = path.slice(1).map(function (p, i) { var on = i < 3 ? me.stamps[i] : count() === 3; return '<path stroke="' + (on ? '#ffc93c' : '#fff') + '" stroke-width="' + (on ? 7 : 3) + '" stroke-linecap="round" opacity="' + (on ? 1 : .55) + '" d="M' + path[i] + 'L' + p + '"/>'; }).join('');
    return '<div class="field"><svg viewBox="0 0 360 296" aria-hidden="true"><path fill="#17744d" d="M0 0h360v296H0z"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<path fill="#fff" opacity=".055" d="M' + (118 + i * 28) + ' 0h14L' + (110 + i * 76) + ' 296h-74z"/>'; }).join('') +
      '<path fill="#0f1c5e" d="M0 0h360v26Q180 -2 0 26z"/><path fill="none" stroke="#ffc93c" stroke-width="3" d="M0 27Q180 -1 360 27"/>' +
      '<path fill="#b9764a" d="M180 290L40 176Q70 62 180 56Q290 62 320 176z"/><path fill="#1f8a5b" d="M180 222L112 166L180 112L248 166z"/><ellipse cx="180" cy="168" rx="19" ry="11" fill="#b9764a"/><path fill="#fff" d="M171 166h18v4h-18z"/>' + lines +
      '<path fill="' + (count() === 3 ? '#ffc93c' : '#fff') + '" d="M162 236h36v12l-18 14l-18 -14z"/></svg>' +
      BASE.map(function (p, i) { return '<button class="base spot" style="left:' + p[0] / 3.6 + '%;top:' + p[1] / 2.96 + '%" data-go="' + TO[i] + '" aria-label="' + BOOTHS[i] + (me.stamps[i] ? ' 도장 받음' : ' 도장 받기') + '">' + badge(i, newStamp === i) + '<span>' + SHORT[i] + '</span></button>'; }).join('') +
      '<span class="base" style="left:50%;top:' + HOME[1] / 2.96 + '%;padding-top:50px;height:auto;cursor:default;text-align:center;margin-top:-26px">추첨권 ' + me.tickets + '장</span></div>';
  }

  /* ---------- 다음 도전, 완료 표시 ---------- */
  var TESTS = [['react', '반응속도'], ['hit', '날아오는 공 치기'], ['num', '숫자 순서대로 누르기'], ['five', '5초 맞히기'], ['mem', '순간 기억력']];
  function grade() { return me.no.charAt(0) + '학년 체육'; }
  function quizName(c) { return c === 2 ? grade() : CATS[c]; }
  function quizLeft() { return [2, 0, 1].filter(function (c) { return me.best[c] === null; }); }
  function left() { return TESTS.filter(function (t) { return me.tests[t[0]] === null; }); }
  function did(on) { return '<i class="did' + (on ? ' on' : '') + '"><svg viewBox="-12 -12 24 24" aria-hidden="true">' + (on ? '<path d="M-5.500 0l4 4.500l7 -9"/>' : '') + '</svg>' + (on ? '완료' : '아직') + '</i>'; }
  /* 하던 미션이 덜 끝났으면 그 안의 다음 것, 끝났으면 아직 도장이 없는 미션. [갈 곳, 버튼 글, 작은 글, 바로 시작할 퀴즈] */
  var NEXT = '다음 단계 도전하기';
  function nextStep(from) {
    var rest = left(), n = TESTS.length - rest.length, tested = me.stamps[1] || n >= 3;
    if (from === 'tests' && !tested) return [rest[0][0], '다음 도전: ' + rest[0][1], '도장까지 ' + (3 - n) + '개 남았습니다'];
    var todo = quizLeft();
    if (from === 'quiz' && !me.stamps[2] && todo.length) return ['quiz', '다음 퀴즈: ' + quizName(todo[0]), todo.length === 1 ? '이것까지 풀면 도장을 받습니다' : '도장까지 ' + todo.length + '개 남았습니다', todo[0]];
    if (!me.stamps[2]) return ['quiz', NEXT, '퀴즈: 3개를 모두 풀면 도장'];
    if (!tested) return ['tests', NEXT, '순발력 테스트: 3개를 끝내면 도장'];
    if (!me.stamps[0]) return ['cap', NEXT, '병뚜껑: 부스에서 성공하면 도장'];
    return ['home', '모든 미션 완료!', me.ref ? '선수카드에서 추첨권 보기' : '추첨권 보고 부원 추천하기'];
  }
  function nextBtn(from) {
    var s = nextStep(from), rest = left();
    return '<button class="btn go"' + (s[3] === undefined ? ' data-go="' + s[0] + '"' : ' data-start="' + s[3] + '"') + '>' + s[1] + '<small>' + s[2] + '</small></button>' +
      (from === 'tests' && s[0] !== (rest[0] || [])[0] && rest.length ? '<button class="btn" data-go="' + rest[0][0] + '">남은 테스트: ' + rest[0][1] + '<small>종합점수를 더 올릴 수 있습니다</small></button>' : '');
  }
  function showNext(from) {      // 테스트가 끝난 화면 아래에 붙입니다
    var b = $('#next'); if (!b) { b = document.createElement('div'); b.id = 'next'; b.className = 'stack'; app.appendChild(b); }
    b.innerHTML = nextBtn(from); if ($('#s')) $('#s').classList.remove('go');   // 노란 버튼은 다음 도전 하나만
  }
  /* 풀던 퀴즈는 답을 고를 때마다 이 휴대폰에 저장해, 새로고침하거나 창이 닫혀도 이어서 풉니다.
     서버가 시작한 지 2시간까지만 채점하므로 1시간 50분이 지나면 새로 시작합니다. */
  function saved() {
    var v; try { v = JSON.parse(store('smp_quiz')); } catch (e) { v = null; }
    if (!v || v.no !== me.no || !v.list) v = { no: me.no, now: null, list: {} };
    Object.keys(v.list).forEach(function (c) { if (!(Date.now() - v.list[c].t < 110 * 60000)) delete v.list[c]; });
    return v;
  }
  function saveQuiz() { var v = saved(); v.now = quiz.c; v.list[quiz.c] = quiz; store('smp_quiz', JSON.stringify(v)); }
  function dropQuiz(c) { var v = saved(); delete v.list[c]; store('smp_quiz', JSON.stringify(v)); if (quiz && quiz.c === c) quiz = null; }
  function openQuiz(c) { var v = saved(); return v.list[c === undefined ? v.now : c] || null; }
  function startQuiz(b, c) {
    var old = openQuiz(c);
    if (old) { quiz = old; saveQuiz(); return go('play'); }
    busy(b, async function () { var q = await api('quizStart', { key: me.key, cat: c }); quiz = { c: c, no: me.no, t: Date.now(), d: q, at: 0, ans: [] }; saveQuiz(); go('play'); });
  }
  app.addEventListener('click', function (e) { var b = e.target.closest('[data-start]'); if (b) startQuiz(b, +b.dataset.start); });

  /* ---------- 화면들 ---------- */
  function login() {
    /* 손글씨는 그림입니다(글꼴 파일을 공개 폴더에 둘 수 없어서). 글을 바꾸려면 시안/글씨_그림.html에서 다시 만드세요. */
    function hand(n, t, w) { return '<img class="hand" src="css/hand-' + n + '.webp?v=30" alt="' + t + '" style="width:' + w + 'px">'; }
    var team = [[4, -42, 146], [3, 271, 146], [1, 24, 176], [2, 176, 176], [0, 80, 215]].map(function (t) { return '<i style="left:' + t[1] / 3.75 + '%;width:' + t[2] / 3.75 + '%">' + HEROES.svg(t[0], '') + '</i>'; }).join('');
    html('<div class="join"><h1><img src="css/hand-title.webp?v=30" alt="명문고 스건탐"></h1><div class="team" aria-hidden="true">' + team + '</div>' +
      '<form class="stack" id="f"><h2>' + hand('card', '내 선수카드 만들기', 201) + '</h2>' +
      '<label>' + hand('no', '학번 5자리', 83) + '<input name="no" inputmode="numeric" maxlength="5" placeholder="1학년 2반 3번이면 10203" autocomplete="off" required></label>' +
      '<label>' + hand('name', '이름', 31) + '<input name="name" maxlength="12" placeholder="권용호" autocomplete="off" required></label>' +
      '<button class="btn go">' + hand('enter', '경기장 입장하기', 157) + '</button>' +
      '<p class="note guide"><span><b>순위표에 이름과 학년이 나옵니다.</b><br>참가 기록과 점수는<br>발표회 운영과 경품 추첨에만 씁니다.</span><span>다시 들어올 때도 같은 학번과 이름을 적으면<br>이어서 할 수 있습니다.</span></p></form><form class="stack sure" id="y" hidden></form></div>');
    var f = $('#f'), y = $('#y');
    f.onsubmit = function (e) {
      e.preventDefault(); var no = f.no.value.trim(), name = f.name.value.replace(/\s/g, '');
      if (!/^[1-3]\d{4}$/.test(f.no.value.trim())) { toast('학번 5자리를 확인해 주세요.\n1학년 2반 3번이면 10203입니다.', true); f.no.focus(); return; }
      if (!/^[가-힣A-Za-z]{2,12}$/.test(name)) { toast('이름을 한글이나 영문으로 적어 주세요.', true); f.name.focus(); return; }
      /* 학번이나 이름을 잘못 적은 채 등록되지 않게 한 번 더 묻습니다 */
      y.innerHTML = '<h2>내 정보가 맞나요?</h2><p class="idline">' + no.charAt(0) + '학년 ' + +no.slice(1, 3) + '반 ' + +no.slice(3) + '번</p><p class="nameline">' + esc(name) + '</p><p class="note guide">한 번 입장하면<br>학번과 이름을 바꿀 수 없습니다.</p><button class="btn go">맞아요, 입장하기</button><button type="button" class="btn" id="fix">다시 적기</button>';
      f.hidden = true; y.hidden = false; window.scrollTo(0, 1e4);
      $('#fix').onclick = function () { y.hidden = true; f.hidden = false; f.no.focus(); };
    };
    y.onsubmit = function (e) {
      e.preventDefault();
      busy($('button', y), async function () { keep(await api('login', { no: f.no.value, name: f.name.value })); fanfare(); if (cap) await useCap(); if (me && me.hero === null) go('hero'); else render(); });
    };
  }

  function wonMsg() {
    return me.tickets === 2 ? '추첨권 2장을 모두 받았습니다.<br>추첨을 기다려 주세요.' : '추첨권 1장을 받았습니다.<br>퀴즈 한 분야에서 70점 이상이면<br>1장을 더 받습니다.';
  }
  /* 도장 3개를 모으면 자기를 데려왔거나 안내를 잘해 준 부원 이름을 한 번 적습니다 */
  function refBox() {
    if (count() < 3) return '';
    if (me.ref) return '<p class="info guide"><span>내가 추천한 부원은<br><b>' + esc(me.ref) + '</b>입니다.</span></p>';
    return '<form class="paper stack" id="ref" style="text-align:center"><h3>스건탐 부원을 추천해 주세요</h3><p>나를 데려온 부원 혹은<br>가장 안내를 잘해 준 부원의<br>이름을 적어 주세요.</p><input name="who" maxlength="12" placeholder="부원 이름" aria-label="추천할 부원 이름" autocomplete="off" required style="text-align:center"><button class="btn go">추천하기</button><p class="note">추천을 많이 받은 부원에게는<br>체육 선생님이 큰 상품을 드립니다.</p></form>';
  }
  function home() {
    var n = count(), msg = n < 3 ? '베이스 ' + (3 - n) + '개를 더 밟으면<br>추첨권이 생깁니다.' : wonMsg();
    html('<div class="stack"><section class="card s' + n + '"><span class="no" aria-hidden="true">' + esc(me.no.slice(-2)) + '</span><button class="pic" data-go="hero" aria-label="캐릭터 바꾸기">' + HEROES.svg(me.hero || 0, esc(me.no.slice(-2))) + '</button><div class="who"><span class="rank">' + LEVEL[n] + '</span><p class="name">' + esc(me.name) + '</p><p class="id">' + esc(me.no) + '</p></div></section>' + (me.ref ? '' : refBox()) +
      '<section class="fieldbox">' + field() + '<p class="guide">' + msg + '</p></section>' + (me.ref ? refBox() : '') +
      (n < 3 ? '<p class="info guide"><span>베이스를 누르면<br>도장 받는 방법이 나옵니다.</span><span>병뚜껑은 부스에서, 순발력과 퀴즈는<br>이 휴대폰에서 바로 할 수 있습니다.</span></p>' : '') +
      '<nav class="menu"><button class="btn mark wide' + (me.stamps[2] ? '' : ' go') + '" data-go="quiz">' + did(me.stamps[2]) + '퀴즈 도전하기<small>' + (Object.keys(saved().list).length ? '풀던 문제를 이어서 풀 수 있습니다' : me.stamps[2] ? '도장을 받았습니다' : quizLeft().length < 3 ? '3개 중 ' + (3 - quizLeft().length) + '개 풀었습니다' : '3개를 모두 풀면 도장') + '</small></button><button class="btn mark wide' + (me.stamps[2] && !me.stamps[1] ? ' go' : '') + '" data-go="tests">' + did(me.stamps[1]) + '순발력 테스트<small>' + (me.stamps[1] ? '종합 ' + (me.total || 0) + '점' : left().length < 5 ? '3개 중 ' + (5 - left().length) + '개 끝냈습니다' : '3개를 끝내면 도장') + '</small></button><button class="btn wide" data-go="rank">순위표<small>내 순위 보기</small></button></nav>' +
      '<button class="btn small" id="out">다른 학생으로 들어가기</button></div>');
    newStamp = -1;
    if ($('#ref')) $('#ref').onsubmit = function (e) {
      e.preventDefault(); var who = e.target.who.value.replace(/\s/g, '');
      if (!/^[가-힣A-Za-z]{2,12}$/.test(who)) { toast('부원 이름을 한글이나 영문으로 적어 주세요.', true); return; }
      if (!confirm('추천할 부원이 ' + who + ' 맞나요? 보내면 바꿀 수 없습니다.')) return;
      busy($('#ref .btn'), async function () { keep(await api('refSet', { key: me.key, name: who })); fanfare(); render(); toast('추천을 보냈습니다.'); });
    };
    $('#out').onclick = function () { if (confirm('이 휴대폰에서 나갈까요? 기록은 그대로 남습니다.')) { store('smp_key', null); me = null; go('home'); } };
  }

  /* 병뚜껑 QR 카드: index.html?c=비밀글자 */
  var cap = store('smp_cap');
  async function useCap() {
    var c = cap; cap = null; store('smp_cap', null);
    if (me.stamps[0]) { toast('병뚜껑 도장은 이미 받았습니다.'); return; }
    try { keep(await api('stamp', { key: me.key, code: c })); newStamp = 0; if (me.hero !== null) history.replaceState(null, '', location.pathname + '#cap'); beep(120, .25, 'sawtooth', .2); if (navigator.vibrate) navigator.vibrate(120); setTimeout(fanfare, 1100); }
    catch (e) { setTimeout(function () { toast(e.message, true); }, 60); onApiError(e); }
  }
  function capHelp() {
    var n = count();
    if (me.stamps[0]) {
      html(top(BOOTHS[0]) + '<div class="win' + (newStamp === 0 ? ' new' : '') + '"><img src="css/hand-win.webp?v=30" alt="성공!">' + badge(0, newStamp === 0) + '<h3>병뚜껑 도장을 받았습니다</h3><p class="guide">' +
        (n < 3 ? '도장 3개 중 ' + n + '개를 모았습니다.<br>' + (3 - n) + '개를 더 모으면 추첨권이 생깁니다.' : wonMsg()) + '</p><div class="stack">' + nextBtn('cap') + (n < 3 ? '<button class="btn" data-go="home">선수카드 보기</button>' : '') + '</div></div>');
      return;
    }
    html(top(BOOTHS[0]) + '<div class="paper stack" style="text-align:center">' + (
      '<h3>병뚜껑 부스에서 도전하세요</h3><p id="say">성공하면 부원이 QR 카드를 보여 줍니다.<br>아래 버튼을 누르고 카드를 비추면<br>도장이 찍힙니다.</p><div class="scan" hidden><video muted playsinline></video></div><button class="btn go" id="s">QR 찍기</button><p class="note">카메라를 쓸지 물으면 [허용]을 눌러 주세요.<br>카메라가 안 켜지면 휴대폰의<br>기본 카메라 앱으로 카드를 비춰도 됩니다.</p>') + '</div>');
    scanner();
  }

  /* 앱 안에서 QR 찍기. 화면은 저장하거나 보내지 않고 QR 글자만 읽습니다. */
  var reader;
  function loadReader() {
    return reader = reader || new Promise(function (ok, no) {
      var x = document.createElement('script'); x.src = 'js/jsqr.js?v=30'; x.onload = ok;
      x.onerror = function () { reader = null; x.remove(); no(new Error('reader')); };
      document.head.appendChild(x);
    });
  }
  function scanner() {
    var id = run, btn = $('#s'), say = $('#say'), box = $('.scan'), v = $('video', box), stream, timer;
    var cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); cv.width = cv.height = 480;
    loadReader().catch(function () { /* 버튼을 누를 때 다시 받습니다 */ });
    function off() { clearInterval(timer); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; v.srcObject = null; }
    function stop(msg) { off(); if (id !== run) return; box.hidden = true; btn.hidden = false; say.textContent = msg; }
    btn.onclick = async function () {
      btn.hidden = true; say.textContent = '카메라를 켜고 있습니다.';
      try {
        await loadReader();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        if (id !== run) return off();
        box.hidden = false; v.srcObject = stream; await v.play();
      } catch (e) {
        return stop(e && e.message === 'reader' ? '인터넷 연결이 불안정합니다. 다시 눌러 주세요.' : e && e.name === 'NotAllowedError' ? '카메라가 막혀 있습니다. 주소창 설정에서 허용하거나, 휴대폰의 기본 카메라 앱으로 찍어 주세요.' : '여기서는 카메라를 켤 수 없습니다. 휴대폰의 기본 카메라 앱으로 찍어 주세요.');
      }
      if (id !== run) return off();
      say.textContent = 'QR 카드를 네모 안에 맞춰 주세요.';
      timer = setInterval(function () {
        if (id !== run) return off();
        if (document.hidden) return stop('카메라를 껐습니다. 다시 눌러 주세요.');
        var w = v.videoWidth, h = v.videoHeight, m = Math.min(w, h); if (!m) return;
        g.drawImage(v, (w - m) / 2, (h - m) / 2, m, m, 0, 0, 480, 480);
        var r = jsQR(g.getImageData(0, 0, 480, 480).data, 480, 480, { inversionAttempts: 'dontInvert' });
        if (!r || !r.data) return;
        var c = (r.data.match(/[?&]c=([0-9a-f]{12})$/) || [])[1];
        if (!c) { say.textContent = '병뚜껑 QR 카드가 아닙니다. 부원이 들고 있는 카드를 비춰 주세요.'; return; }
        off(); box.hidden = true; say.textContent = '도장을 찍고 있습니다.'; cap = c;
        useCap().then(function () { if (id === run) render(); });
      }, 160);
    };
  }

  function heroPick() {
    var pick = me.hero === null ? 0 : me.hero, no = esc(me.no.slice(-2));
    html((me.hero === null ? '<div class="top"><h2>내 캐릭터를 고르세요</h2></div>' : top('캐릭터 바꾸기')) + '<div class="stack"><div class="heroes">' + HEROES.LIST.map(function (h, i) { return '<button data-h="' + i + '">' + HEROES.svg(i, no) + '<b>' + h.name + '</b></button>'; }).join('') + '</div><button class="btn go" id="ok"></button></div>');
    function mark() { $$('[data-h]').forEach(function (b, i) { b.className = i === pick ? 'on' : ''; b.setAttribute('aria-pressed', i === pick); }); $('#ok').textContent = HEROES.LIST[pick].name + ' 선택하기'; }
    mark();
    $$('[data-h]').forEach(function (b) { b.onclick = function () { pick = +b.dataset.h; mark(); beep(560 + pick * 50, .07); }; });
    $('#ok').onclick = function () { busy($('#ok'), async function () { keep(await api('heroSet', { key: me.key, hero: pick })); fanfare(); go('home'); }); };
  }

  function quizPick() {
    function item(i, need) {
      var v = me.best[i], c = quizName(i), w = openQuiz(i);
      if (w) need = w.at < w.d.questions.length ? '이어서 풀기, ' + w.at + '문제 풀었음' : '다 풀었습니다, 눌러서 채점하기';
      return '<button class="btn mark" data-start="' + i + '">' + did(v !== null) + c + '<small>' + need + '</small>' + (v === null ? '' : '<b class="pt">' + v + '점</b>') + '</button>';
    }
    html(top('퀴즈') + '<div class="stack"><p class="paper guide"><span>' + (me.stamps[2] ? '<b>퀴즈 도장을 받았습니다.</b><br>점수는 계속 올릴 수 있습니다.' : '<b>퀴즈 3개를 모두 풀면<br>도장이 찍힙니다.</b>') + '</span><span>한 번에 5문제이고,<br>가장 높은 점수만 남습니다.</span></p>' +
      item(2, '올해 우리 체육 시간') + item(0, '야구 문제도 나옵니다') + item(1, '내 몸과 생활 습관') + '</div>');
  }

  function play() {
    if (!quiz || quiz.no !== me.no) quiz = openQuiz();
    if (!quiz) return go('quiz');
    var d = quiz.d, n = quiz.at;
    if (n >= d.questions.length) return submit();
    var q = d.questions[n];
    html(top(d.cat, 'quiz') + '<div class="stack"><section class="board"><div class="lamps" aria-label="' + d.questions.length + '문제 중 ' + (n + 1) + '번째">' + d.questions.map(function (_, i) { return '<i class="' + (i < n ? 'on' : i === n ? 'cur' : '') + '"></i>'; }).join('') + '</div><p class="q">' + esc(q.q) + '</p></section>' +
      q.opts.map(function (o, i) { return '<button class="btn opt" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>');
    $$('[data-o]').forEach(function (b) { b.onclick = function () { if (quiz.at !== n) return; quiz.ans.push(+b.dataset.o); quiz.at++; saveQuiz(); beep(660, .07); play(); }; });
  }
  function submit() {
    html(top(quiz.d.cat, 'quiz') + '<div class="paper stack" style="text-align:center"><h3>모두 풀었습니다</h3><p class="guide">채점하고 있습니다.<br>이 화면을 그대로 두세요.</p><button class="btn go">점수 보기</button></div>');
    var b = $('.btn.go'), z = quiz;
    b.onclick = function () { busy(b, async function () {
      try { result = await api('quizSubmit', { key: me.key, ticket: z.d.ticket, answers: z.ans }); }
      catch (e) {
        if (e.code !== 'ticket') throw e;      // 인터넷 문제면 답을 그대로 두고 다시 누르게 합니다
        dropQuiz(z.c); html(top('퀴즈', 'quiz') + '<div class="paper stack" style="text-align:center"><p class="guide">' + esc(e.message) + '</p><button class="btn go" data-go="quiz">퀴즈 고르기</button></div>'); return;
      }
      dropQuiz(z.c); result.stamped = !me.stamps[2] && result.me.stamps[2]; if (result.stamped) newStamp = 2; keep(result.me); location.replace('#result'); }); };
    b.onclick();
  }
  function showResult() {
    if (!result) return go('quiz');
    var r = result;
    html(top(r.cat, 'home') + '<div class="stack"><section class="board"><p class="score">' + r.score + '</p><p style="text-align:center;font-weight:700">' + r.total + '문제 중 ' + r.right + '개 정답' + (r.isBest ? ', 최고 기록입니다' : '') + '</p></section>' +
      (r.stamped || r.score >= 70 ? '<p class="paper guide">' + (r.stamped ? '<span><b>퀴즈 도장을 받았습니다!</b></span>' : '') + (r.score >= 70 ? '<span><b>70점 이상입니다.</b><br>도장 3개를 모으면 추첨권을 1장 더 받습니다.</span>' : '') + '</p>' : '') +
      nextBtn('quiz') + (nextStep('quiz')[0] === 'home' ? '' : '<button class="btn" data-go="home">선수카드 보기</button>') +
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
      list = list.filter(function (x) { return x.unit !== 'm'; });   // 샤우팅 홈런은 뺐습니다
      (function draw() {
        var r = list[cur];
        html(top('순위표') + '<div class="paper stack"><div class="tabs">' + list.map(function (x, i) { return '<button data-t="' + i + '" class="' + (i === cur ? 'on' : '') + '">' + esc(x.cat) + '</button>'; }).join('') + '</div>' +
          (r.me ? '<p class="guide"><b>내 순위 ' + r.me.place + '위, ' + r.me.score + r.unit + '</b> (' + r.total + '명 참가)</p>' : '<p class="guide">' + (cur < CATS.length ? '이 분야 퀴즈를 풀면' : '순발력 테스트를 하면') + '<br>내 순위가 나옵니다.</p>') +
          (cur === 2 ? '<p class="note guide">학년마다 문제가 달라 같은 학년끼리 겨룹니다.</p>' : cur < CATS.length ? '' : '<p class="note guide">테스트 5개를 20점씩 바꿔 더한<br>100점 만점 점수입니다.<br>안 한 테스트는 0점입니다.</p>') +
          (r.top.length ? '<ol class="ranks">' + r.top.map(function (p) { return '<li class="' + (p.me ? 'me' : '') + '"><span>' + p.place + '</span><span>' + esc(p.name) + (p.grade ? ' <small>(' + esc(p.grade) + '학년)</small>' : '') + (p.me ? ' <small class="mine">나</small>' : '') + '</span><span>' + p.score + r.unit + '</span></li>'; }).join('') + '</ol>' : '<p class="guide">아직 기록이 없습니다.<br>첫 번째 주인공이 되어 보세요.</p>') + '</div>');
        $$('[data-t]').forEach(function (b) { b.onclick = function () { cur = +b.dataset.t; draw(); }; });
      })();
    }).catch(function (e) { toast(e.message, true); onApiError(e); });
  }

  /* ---------- 순발력 테스트 ---------- */
  function tests() {
    var t = me.tests, L = [
      ['react', '반응속도', '초록색이 되면 바로 누르기', function (v) { return '최고 ' + v + 'ms'; }],
      ['hit', '날아오는 공 치기', '공이 원에 꼭 맞을 때 누르기', function (v) { return '평균 오차 ' + v + 'ms' + (isNum(t.dist) ? ', 평균 비거리 ' + t.dist + 'm' : ''); }],
      ['num', '숫자 순서대로 누르기', '1부터 16까지 빨리 찾기', function (v) { return '최고 ' + (v / 1000).toFixed(1) + '초'; }],
      ['five', '5초 맞히기', '속으로 5초 세기', function (v) { return '가장 가까운 기록 ' + (v / 1000).toFixed(2) + '초 차이'; }],
      ['mem', '순간 기억력', '켜진 칸 외우기, 5칸부터', function (v) { return v ? '최고 ' + v + '칸' : '도전 완료, 아직 성공 전'; }]
    ], done = L.filter(function (x) { return t[x[0]] !== null; }).length;
    html(top('순발력 테스트') + '<div class="stack"><section class="board"><div class="lamps">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < done ? 'on' : '') + '"></i>'; }).join('') + '</div><p class="guide" style="margin-top:12px;font-weight:800">' + (me.stamps[1] ? '도장을 받았습니다.<br>기록은 계속 새로 세울 수 있습니다.' : '5개 중 3개를 끝내면<br>도장이 자동으로 찍힙니다.<br>지금 ' + done + '개 했습니다.') + '</p>' + (isNum(me.total) ? '<p class="total">종합점수 <b>' + me.total + '</b>점</p>' : '') + '</section>' +
      L.map(function (x) { return '<button class="btn mark" data-go="' + x[0] + '">' + did(t[x[0]] !== null) + x[1] + '<small>' + (t[x[0]] === null ? x[2] : x[3](t[x[0]])) + '</small>' + (me.points && isNum(me.points[x[0]]) ? '<b class="pt">' + me.points[x[0]] + '점</b>' : '') + '</button>'; }).join('') +
      (me.stamps[1] ? nextBtn('list') : '') + '</div>');
  }
  var line = Promise.resolve();
  function saveTest(kind, value, dist) {     // 다음 도전으로 빨리 넘어가도 차례대로 저장합니다
    var key = me.key, fresh = me.tests[kind] === null;
    if (fresh) me.tests[kind] = value;       // 저장이 끝나기 전에도 완료로 보이게
    if (kind !== 'shout') showNext('tests');
    return line = line.then(function () { return sendTest(key, kind, value, dist, fresh); });
  }
  async function sendTest(key, kind, value, dist, fresh) {
    if (!me || me.key !== key) return;
    try {
      var had = me.stamps[1], v = await api('testSave', { key: key, kind: kind, value: value, dist: dist });
      if (!me || me.key !== key) return;      // 저장하는 사이에 다른 학생으로 바뀜
      keep(v); var first = !had && me.stamps[1]; if (first) newStamp = 1;
      if (/^(#home|#tests|)$/.test(location.hash)) { var y = window.scrollY; render(); window.scrollTo(0, y); }   // 저장이 끝나기 전에 목록으로 돌아왔으면 새 기록을 바로 보여 줍니다
      if (first) { fanfare(); toast('순발력 테스트 도장을 받았습니다!'); }
    } catch (e) {
      if (fresh && me && me.key === key) me.tests[kind] = null;
      if (kind !== 'shout' && $('#next')) showNext('tests');
      toast('기록을 저장하지 못했습니다. 한 번 더 해 주세요. ' + e.message, true); onApiError(e);
    }
  }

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
  /* 25칸에서 서로 붙지 않게 고릅니다. 옆칸은 되도록 피하고, 대각선도 적게 */
  function scatter(n) {
    var out = [];
    function cost(k) { return out.reduce(function (s, o) { var x = Math.abs(o % 5 - k % 5), y = Math.abs((o / 5 | 0) - (k / 5 | 0)); return s + (x + y === 1 ? 5 : x === 1 && y === 1 ? 1 : 0); }, 0); }
    while (out.length < n) {
      var best = 1e9, pool = [];
      for (var k = 0; k < 25; k++) { if (out.indexOf(k) >= 0) continue; var c = cost(k); if (c < best) { best = c; pool = []; } if (c === best) pool.push(k); }
      out.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return out;
  }
  function mem() {
    html(top('순간 기억력', 'tests') + '<div class="paper stack"><p id="say" class="guide" style="font-weight:700;min-height:3.2em">노란 칸이 잠깐 켜졌다가 꺼집니다.<br>켜졌던 칸을 모두 누르세요.</p><div class="grid4 five">' + Array(25).fill('<button></button>').join('') + '</div><button class="btn go" id="s">시작</button></div>');
    var cells = $$('.grid4 button'), n = 5, want = [], hit = [], open = false, best = 0, id = ++run;
    cells.forEach(function (c, i) { c.setAttribute('aria-label', (i + 1) + '번 칸'); });
    async function round() {
      if (id !== run) return;
      $('#s').hidden = true; cells.forEach(function (c) { c.className = ''; }); hit = []; want = [];
      want = scatter(n);
      $('#say').textContent = n + '칸을 외우세요'; await wait(600); if (id !== run) return;
      want.forEach(function (k) { cells[k].className = 'lit'; }); beep(700, .1);
      await wait(800); if (id !== run) return;
      cells.forEach(function (c) { c.className = ''; }); $('#say').textContent = '켜졌던 ' + n + '칸을 누르세요'; open = true;
    }
    cells.forEach(function (c, i) {
      c.onclick = async function () {
        if (!open || hit.indexOf(i) >= 0) return;
        if (want.indexOf(i) < 0) {
          open = false; c.className = 'miss'; want.forEach(function (k) { cells[k].className = 'lit'; }); beep(140, .3);
          $('#say').innerHTML = best ? best + '칸까지 성공했습니다.' : '아쉽습니다.<br>다시 도전해 보세요.'; $('#s').textContent = '다시 도전'; $('#s').hidden = false;
          saveTest('mem', best); n = 5; best = 0; return;
        }
        hit.push(i); c.className = 'lit'; beep(500 + hit.length * 60, .07);
        if (hit.length === n) {
          open = false; best = n; $('#say').textContent = '성공!';
          if (n === 12) { fanfare(); $('#say').innerHTML = '12칸을 모두 맞혔습니다.<br>최고 단계입니다!'; saveTest('mem', 12); n = 5; best = 0; $('#s').textContent = '다시 도전'; $('#s').hidden = false; return; }
          n++; await wait(700); round();
        }
      };
    });
    $('#s').onclick = round;
  }

  /* 공이 커지면서 날아옵니다. 점선 원과 크기가 같아지는 순간이 정답입니다. */
  /* 공 치기와 샤우팅 홈런이 함께 쓰는 방망이, 날아가는 공 */
  var MEET = 120, BAT = '<svg class="bat" viewBox="0 0 40 200" aria-hidden="true"><path fill="#e9b36c" d="M15 186L7 34Q6 4 20 4Q34 4 33 34L25 186z"/><path fill="#cf8f45" d="M22 4Q34 5 33 34L25 186h-5z"/><path fill="#1b2150" d="M14.500 142h11L25 186H15z"/><rect x="11" y="184" width="18" height="10" rx="4" fill="#1b2150"/></svg>';
  function stage(p, id) {
    /* 잠깐 나타났다 사라지는 조각 하나를 움직입니다 */
    function bit(cls, frames, opt, then) { var b = document.createElement('i'); b.className = cls; p.appendChild(b); opt.fill = 'both'; b.animate(frames, opt).onfinish = function () { b.remove(); if (then && id === run) then(); }; }
    function at(x, y, s, r) { return 'translate(-50%,-50%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(3) + ') rotate(' + (r || 0) + 'deg)'; }
    /* 멀어질수록 작아지며 날아가는 길. side: 일찍 치면 왼쪽, 늦으면 오른쪽 */
    function launch(kind, side) {
      var up = p.clientHeight * .66, path = [], i, t, ms = { home: 1350, hit: 1050, foul: 700 }[kind];
      for (i = 0; i <= 16; i++) {
        t = i / 16;
        if (kind === 'home') path.push(at(side * 126 * t, -(up - 62) * (1 - Math.pow(1 - t, 2.4)) + 26 * t * t * t, 1 / (1 + 6 * t), 900 * t));
        else if (kind === 'hit') path.push(at(side * 128 * (1 - Math.pow(1 - t, 1.5)), -52 * t - 118 * Math.sin(Math.PI * Math.min(1, t / .8)) * (1 - t * .4) - (t > .8 ? 12 * Math.sin((t - .8) * 5 * Math.PI) : 0), 1 / (1 + 5.5 * t), 700 * t));
        else path.push(at(side * 330 * t, -210 * t + 60 * t * t, 1 / (1 + 1.2 * t), 1100 * t));
      }
      for (i = 7; i >= 1; i--) bit('fly ghost', path.map(function (x, k) { return { transform: x, opacity: k > 14 ? 0 : .42 - i * .05 }; }), { duration: ms, delay: i * 26 });
      bit('fly', path.map(function (x) { return { transform: x, opacity: 1 }; }), { duration: ms });
      bit('burst', [{ transform: at(0, 0, .3), opacity: 1 }, { transform: at(0, 0, 1.5, 25), opacity: 0 }], { duration: 300 });
      if (kind === 'home') for (i = 0; i < 18; i++) {
        var a = i * Math.PI / 9, far = i % 2 ? 62 : 38, ex = side * 126, ey = -(up - 62) + 26;
        bit('spark' + (i % 3), [{ transform: at(ex, ey, .4), opacity: 0 }, { transform: at(ex, ey, 1), opacity: 1, offset: .05 }, { transform: at(ex + Math.cos(a) * far, ey + Math.sin(a) * far + 14, .3), opacity: 0 }], { duration: 800, delay: ms - 60, easing: 'ease-out' });
      }
    }
    function swing() {
      // 뒤에서 아래를 돌아 올려 칩니다. MEET 밀리초 뒤 288도에서 굵은 부분이 원 한가운데에 옵니다.
      var bat = $('.bat'), all = 900, turn = [[12, 0], [120, MEET * .45], [288, MEET], [338, MEET + 90], [348, MEET + 200], [348, 640], [372, all]].map(function (x) { return { transform: 'rotate(' + x[0] + 'deg)', offset: x[1] / all }; });
      bat.animate(turn, { duration: all });
      [1, 2, 3, 4].forEach(function (i) {
        var g = bat.cloneNode(true); g.style.opacity = 0; p.insertBefore(g, bat);
        g.animate(turn.map(function (f, k) { return { transform: f.transform, offset: f.offset, opacity: k > 0 && k < 4 ? .34 - i * .07 : 0 }; }), { duration: all, delay: i * 9 }).onfinish = function () { g.remove(); };
      });
    }
    function countUp(el, m, ms) { var s = performance.now(); (function up() { if (id !== run || !el.isConnected) return; var k = Math.min(1, (performance.now() - s) / ms); el.textContent = Math.round(m * (1 - Math.pow(1 - k, 2))) + 'm'; if (k < 1) requestAnimationFrame(up); })(); }
    return { bit: bit, at: at, launch: launch, swing: swing, countUp: countUp };
  }
  function hit() {
    var foe = Math.floor(Math.random() * (HEROES.LIST.length - 1)); if (foe >= (me.hero || 0)) foe++;   // 내 캐릭터가 아닌 투수
    html(top('날아오는 공 치기', 'tests') + '<div class="pad pitch" role="button" tabindex="0">' + HEROES.pitcher(foe) + '<p id="say">눌러서 시작\n공이 점선 원에 꼭 맞을 때 누르세요</p><i class="ring"></i><i class="fly"></i>' + BAT + '</div>');
    var p = $('.pad'), fly = $('.fly'), say = $('#say'), id = ++run, st = 'idle', due = 0, dur = 0, n = 0, errs = [], best = [0, 0], WIND = 700, S = stage(p, id), bit = S.bit, at = S.at, launch = S.launch, swing = S.swing, countUp = S.countUp, curve = [], bend = 1, far = 0, sum = 0;
    /* 변화구는 좌우로 휘며 오다가 k = 1, 곧 치는 순간에 원 한가운데로 들어옵니다 */
    function sway(k) { return curve[n] && k < 1 ? bend * (28 + 62 * k) * Math.sin(3 * Math.PI * k) : 0; }
    function frame() {
      if (id !== run || st !== 'fly') return;
      var k = (performance.now() - due + dur) / dur;
      if (k > 1.45) return judge(400, 1, true);
      fly.style.transform = 'translate(-50%,-50%) translateY(' + ((1 - Math.min(k, 1)) * -89).toFixed(1) + 'px) translateX(' + ((1 - Math.min(k, 1)) * -13 + sway(k)).toFixed(1) + 'px) scale(' + (.065 + .935 * Math.pow(Math.max(k, 0), 2.2)) + ')';
      requestAnimationFrame(frame);
    }
    /* 다리를 들고 팔을 돌려 WIND 밀리초 뒤에 공을 놓습니다 */
    function windup() {
      var all = 1300, T = [0, 260, 520, WIND, 860, 1000, all];
      function move(c, list, f) { $(c).animate(list.map(function (v, i) { return { transform: f ? f(v) : 'rotate(' + v + 'deg)', offset: T[i] / all, easing: i === 2 ? 'ease-in' : 'ease-in-out' }; }), { duration: all }); }
      move('.p-arm', [0, -48, 62, 128, 262, 300, 360]);
      move('.p-glove', [0, 52, -72, 24, 40, 20, 0]);
      move('.p-front', [0, -78, -46, -14, -14, -8, 0]);
      move('.p-all', [[0, 0, 1], [-5, -4, 1], [-7, -2, 1.02], [7, 5, 1.08], [9, 7, 1.08], [4, 3, 1.03], [0, 0, 1]], function (v) { return 'translateY(' + v[1] + 'px) rotate(' + v[0] + 'deg) scale(' + v[2] + ')'; });
      $('.p-ball').animate([{ opacity: 1 }, { opacity: 1, offset: WIND / all }, { opacity: 0, offset: WIND / all + .001 }, { opacity: 0 }], { duration: all });
    }
    function next() {
      if (!n) { curve = [0, 0, 0, 0, 0]; var c1 = Math.floor(Math.random() * 5), c2 = (c1 + 1 + Math.floor(Math.random() * 4)) % 5; curve[c1] = curve[c2] = 1; }   // 5개 중 2개는 변화구
      bend = Math.random() < .5 ? -1 : 1;
      st = 'ready'; fly.style.opacity = 0; say.textContent = (n + 1) + '번째 공 (' + (curve[n] ? '변화구' : '직구') + ')'; p.className = 'pad pitch';
      setTimeout(function () { if (id !== run) return; windup(); setTimeout(function () { if (id !== run) return; st = 'fly'; dur = (curve[n] ? 1000 : 650) + Math.random() * (curve[n] ? 400 : 650); due = performance.now() + dur; fly.style.opacity = 1; beep(420, .05); frame(); }, WIND); }, 250 + Math.random() * 700);
    }
    /* 비거리는 오차만으로 정합니다. 홈런 101~135m, 안타 41~95m, 나머지 0m */
    function meters(d) { return d <= 40 ? Math.round(135 - d * .85) : d <= 90 ? Math.round(95 - (d - 41) * 1.1) : 0; }
    function judge(d, side, late) {
      var m = meters(d); far = Math.max(far, m); sum += m;
      st = 'show'; errs.push(d); n++;
      var w = d <= 40 ? '홈런!' : d <= 90 ? '안타!' : d <= 170 ? '파울!' : '스트라이크!';
      if (d <= 40) best[0]++; else if (d <= 90) best[1]++;
      say.innerHTML = '<b class="call' + (d <= 90 ? ' good' : '') + '">' + w + '</b>\n<b class="dist">0m</b>' + (d < 400 ? '\n' + (d / 1000).toFixed(2) + '초 ' + (side < 0 ? '빨랐습니다' : '늦었습니다') : '');
      if (!late) swing();
      fly.style.opacity = 0;
      if (d <= 170) bit('fly', [{ transform: fly.style.transform, opacity: 1 }, { transform: at(0, 0, 1), opacity: 1 }], { duration: MEET }, function () {   // 방망이가 닿는 순간 튀어 나갑니다
        if (m) countUp($('.dist'), m, d <= 40 ? 1250 : 850);
        launch(d <= 40 ? 'home' : d <= 90 ? 'hit' : 'foul', side); beep(d <= 90 ? 1150 : 420, .06, 'square', .2); if (navigator.vibrate) navigator.vibrate(d <= 40 ? 60 : 25);
      });
      else {   // 공이 그대로 지나갑니다
        bit('fly', [{ transform: fly.style.transform, opacity: 1 }, { transform: at(0, 0, 1.05), opacity: 1, offset: late ? .1 : .6 }, { transform: at(14, 215, 1.9), opacity: 1 }], { duration: late ? 260 : 480, easing: 'ease-in' }); beep(170, .16);
      }
      if (d <= 40) setTimeout(function () { if (id === run) fanfare(); }, 620);
      setTimeout(function () {
        if (id !== run) return;
        if (n < 5) return next();
        var a = Math.round(errs.reduce(function (x, y) { return x + y; }) / 5);
        say.innerHTML = '최고 비거리\n<b class="dist far">' + far + 'm</b>\n홈런 ' + best[0] + '개, 안타 ' + best[1] + '개\n<small>평균 비거리 ' + Math.round(sum / 5) + 'm, 평균 오차 ' + a + 'ms</small>\n<small>눌러서 다시 도전</small>'; far = 0; p.className = 'pad pitch'; fly.style.opacity = 0;
        st = 'idle'; n = 0; errs = []; best = [0, 0]; saveTest('hit', a, Math.round(sum / 5)); sum = 0;
      }, d <= 40 ? 2270 : d <= 90 ? 1570 : 1270);
    }
    function press(e) { e.preventDefault(); if (id !== run) return; if (st === 'idle') next(); else if (st === 'fly') { var gap = performance.now() - due; judge(Math.min(400, Math.round(Math.abs(gap))), gap < 0 ? -1 : 1); } }
    p.onpointerdown = press; p.onkeydown = function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); };
  }

  /* ---------- 샤우팅 홈런 (보너스) ----------
     2026-12-30 담당 교사 결정으로 뺐습니다. 여는 버튼과 길 안내가 없어 학생에게는 보이지 않습니다.
     소리는 녹음하거나 보내지 않고 크기만 잽니다. 가장 크게 지른 3초의 평균으로 비거리를 정합니다.
     최고 비거리는 순위표에 따로 나오고, 도장과 순발력 종합점수에는 넣지 않습니다. 너무 쉽거나 어려우면 LOUD를 고치세요(0에 가까울수록 어려움). */
  var QUIET = -32, LOUD = -3, FAR = 150, SHOUT_MS = 5000;     // QUIET 데시벨이면 0m, LOUD 데시벨이면 FAR 미터
  function shoutBest() { return me.tests.shout || 0; }
  function shout() {
    html(top('샤우팅 홈런') + '<div class="stack"><div class="pad pitch shout"><p id="say">크게, 오래 소리칠수록\n공이 멀리 날아갑니다</p><i class="ring"></i><i class="fly"></i>' + BAT + '<div class="power"><i></i></div></div><button class="btn go" id="s">도전하기</button><p class="info guide">마이크를 허용해 주세요.<br>소리는 녹음하지 않고 크기만 잽니다.</p></div>');
    var p = $('.pad'), fly = $('.fly'), say = $('#say'), btn = $('#s'), bar = $('.power i'), id = ++run, S = stage(p, id), stream, ac, timer;
    function ball(k) { fly.style.transform = 'translate(-50%,-50%) translate(' + (Math.random() - .5) * 14 * k + 'px,' + (Math.random() - .5) * 14 * k + 'px) scale(' + (.8 + .3 * k) + ')'; }
    function off() { clearInterval(timer); if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); if (ac) ac.close(); stream = ac = null; }
    function power(db) { return Math.pow(Math.max(0, Math.min(1, (db - QUIET) / (LOUD - QUIET))), 1.5); }
    function mean(list) { return list.length ? 10 * Math.log10(list.reduce(function (a, b) { return a + b; }, 0) / list.length + 1e-10) : -100; }
    fly.style.opacity = 1; ball(0);
    btn.onclick = async function () {
      btn.hidden = true; say.textContent = '마이크를 켜고 있습니다';
      var Ctx = window.AudioContext || window.webkitAudioContext;
      try {
        ac = new Ctx();
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (id !== run) return off();
        await ac.resume();
      } catch (e) {
        off(); if (id !== run) return;
        btn.hidden = false; say.textContent = e && e.name === 'NotAllowedError' ? '마이크가 막혀 있습니다\n주소창 설정에서 허용해 주세요' : '마이크를 켤 수 없습니다\n크롬이나 사파리로 열어 주세요';
        return;
      }
      var an = ac.createAnalyser(), buf = new Float32Array(an.fftSize = 2048), all = [], room = [], t0 = performance.now(), READY = 2400, last = 4;
      ac.createMediaStreamSource(stream).connect(an);
      fly.style.opacity = 1;
      timer = setInterval(function () {
        if (id !== run || document.hidden) { off(); if (id === run) { btn.hidden = false; bar.style.width = 0; say.textContent = '멈췄습니다\n다시 도전해 주세요'; } return; }
        an.getFloatTimeDomainData(buf);
        var e = 0, t = performance.now() - t0; for (var i = 0; i < buf.length; i++) e += buf[i] * buf[i]; e /= buf.length;
        if (t < READY) {   // 준비하는 동안 주변 소리를 잽니다
          var left = Math.ceil((READY - t) / 800); if (t > 300) room.push(e);
          if (left !== last) { last = left; say.innerHTML = '숨을 크게 들이마시세요\n<b class="dist far">' + left + '</b>'; }
          return;
        }
        t -= READY; all.push(e);
        var k = power(mean([e])); bar.style.width = k * 100 + '%'; ball(k); p.classList.toggle('loud', k > .7);
        say.innerHTML = '<b class="call good">질러!</b>\n<b class="dist">' + Math.max(0, (SHOUT_MS - t) / 1000).toFixed(1) + '초</b>';
        if (t >= SHOUT_MS) { var n = Math.max(1, Math.round(all.length * 3000 / t)); off(); finish(mean(all.sort(function (a, b) { return b - a; }).slice(0, n)), mean(room)); }
      }, 50);
    };
    function finish(db, noise) {
      var m = db < noise + 3 ? 0 : Math.round(power(db) * FAR), old = shoutBest(), side = Math.random() < .5 ? -1 : 1;
      var w = m >= 100 ? '홈런!' : m >= 80 ? '3루타!' : m >= 60 ? '2루타!' : m >= 35 ? '1루타!' : '아웃!', kind = m >= 100 ? 'home' : m >= 35 ? 'hit' : 'foul';
      if (m > old) saveTest('shout', m);
      p.classList.remove('loud'); bar.style.width = power(db) * 100 + '%';
      say.innerHTML = '<b class="call' + (m >= 35 ? ' good' : '') + '">' + w + '</b>\n<b class="dist far">0m</b>\n<small>' + (m ? m > old && old ? '최고 기록을 새로 세웠습니다!' : '내 최고 기록 ' + Math.max(m, old) + 'm' : '휴대폰 가까이에서 더 크게 해 보세요') + '</small>';
      S.swing(); fly.style.opacity = 0;
      S.bit('fly', [{ transform: S.at(0, 0, 1), opacity: 1 }, { transform: S.at(0, 0, 1), opacity: 1 }], { duration: MEET }, function () {
        S.countUp($('.dist'), m, kind === 'home' ? 1250 : 850); S.launch(kind, side); beep(1150, .06, 'square', .2); if (navigator.vibrate) navigator.vibrate(60);
      });
      if (kind === 'home') setTimeout(function () { if (id === run) fanfare(); }, 620);
      setTimeout(function () { if (id !== run) return; btn.textContent = '다시 도전'; btn.hidden = false; bar.style.width = 0; fly.style.opacity = 1; ball(0); showNext('shout'); }, 2400);
    }
  }

  function num() {
    html(top('숫자 순서대로 누르기', 'tests') + '<div class="paper stack"><div class="numtop"><p id="say">1부터 16까지 차례로 누르세요.</p><div class="watch"><svg viewBox="0 0 48 54" aria-hidden="true"><path fill="#ffc93c" d="M18 0h12v5h-3v5h-6V5h-3zM38 9l5 5-4 4-5-5z"/><circle cx="24" cy="31" r="21" fill="#ffc93c"/><circle cx="24" cy="31" r="16" fill="#fff"/><path stroke="#0e1a56" stroke-width="2" d="M24 17v3M24 42v3M10 31h3M35 31h3"/><path id="hand" stroke="#e8402f" stroke-width="3.4" stroke-linecap="round" d="M24 31V20"/><circle cx="24" cy="31" r="3" fill="#0e1a56"/></svg><b id="clock">0.0</b></div></div><div class="grid4 nums">' + Array(16).fill('<button></button>').join('') + '</div><button class="btn go" id="s">시작</button></div>');
    var cells = $$('.grid4 button'), at = 0, t0 = 0, id = ++run;
    function show(ms) { $('#clock').textContent = (ms / 1000).toFixed(1); $('#hand').setAttribute('transform', 'rotate(' + ms * .36 % 360 + ' 24 31)'); }
    function tick() { if (id !== run || !at) return; show(performance.now() - t0); requestAnimationFrame(tick); }
    $('#s').onclick = function () {
      var a = []; for (var i = 1; i <= 16; i++) a.splice(Math.floor(Math.random() * i), 0, i);
      cells.forEach(function (c, i) { c.textContent = a[i]; c.className = ''; }); at = 1; t0 = performance.now(); $('#s').hidden = true; $('#say').textContent = '1을 누르세요'; beep(660, .1); tick();
    };
    cells.forEach(function (c) {
      c.onpointerdown = function (e) {
        e.preventDefault(); if (!at || c.className === 'lit') return;
        if (+c.textContent !== at) { c.className = 'miss'; beep(160, .12); setTimeout(function () { if (c.className === 'miss') c.className = ''; }, 250); return; }
        c.className = 'lit'; beep(440 + at * 35, .05);
        if (at < 16) { at++; $('#say').textContent = at + ' 차례'; return; }
        var ms = Math.round(performance.now() - t0); at = 0; show(ms); fanfare(); $('#say').textContent = (ms / 1000).toFixed(1) + '초 걸렸습니다.'; $('#s').textContent = '다시 도전'; $('#s').hidden = false; saveTest('num', ms);
      };
    });
  }

  /* ---------- 길 안내 ---------- */
  function render() {
    run++; if ($('#toast')) $('#toast').className = '';
    if (!me) return login();
    var h = location.hash.slice(1);
    if (me.hero === null) h = 'hero';
    ({ quiz: quizPick, play: play, result: showResult, rank: rank, tests: tests, react: react, five: five, mem: mem, hit: hit, num: num, cap: capHelp, hero: heroPick }[h] || home)();
  }
  window.addEventListener('hashchange', render);
  document.addEventListener('visibilitychange', function () {   // 다시 돌아왔을 때 도장 상태를 새로 읽음
    if (!document.hidden && me && /^(#home|)$/.test(location.hash)) api('me', { key: me.key }).then(function (v) { keep(v); if (/^(#home|)$/.test(location.hash) && !($('#ref') && $('#ref').who.value)) render(); }).catch(function (e) { onApiError(e); });
  });
  (async function () {
    var c = new URLSearchParams(location.search).get('c');       // 주소에 비밀 글자가 남지 않게 바로 지웁니다
    if (/^[0-9a-f]{12}$/.test(c || '')) { cap = c; store('smp_cap', c); history.replaceState(null, '', location.pathname); }
    var key = store('smp_key');
    if (key) {
      html('<div class="paper" style="margin-top:30vh;text-align:center">선수카드를 불러오고 있습니다.</div>');
      try { me = await api('me', { key: key }); if (cap) await useCap(); }
      catch (e) {
        if (e.code === 'login') store('smp_key', null);
        else { html('<div class="paper stack" style="margin-top:25vh"><p class="guide">' + esc(e.message) + '</p><button class="btn go" onclick="location.reload()">다시 연결하기</button></div>'); return; }
      }
    }
    render();
  })();
})();
