(function () {
  var app = $('#booth'), token = sessionStorage.getItem('smp_tablet'), stream = null, frame = 'base', gold = '', shots = [], idle, reqId;
  var POSES = [['투수가 되어 와인드업!', '홈런 친 순간의 표정!', '세리머니 준비!', '승리의 브이!'], ['근육 자랑 포즈!', '심판처럼 세이프!', '하이파이브!', '다 같이 파이팅!'], ['달리기 출발 자세!', '골 넣은 뒤 환호!', '메달을 깨무는 척!', '모두 손 하트!']];
  function html(s) { app.innerHTML = s; window.scrollTo(0, 0); }
  function clear() { shots = []; clearTimeout(idle); }
  function off() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  window.onApiError = function (e) { if (e.code === 'login') { sessionStorage.removeItem('smp_tablet'); token = null; if (!shots.length) unlock(); else askAgain(); } };
  function askAgain() { var pw = prompt('교사 비밀번호를 다시 입력해 주세요.'); if (pw) api('tabletLogin', { pw: pw }).then(function (r) { token = r.token; sessionStorage.setItem('smp_tablet', token); toast('다시 눌러 주세요.'); }).catch(function (e) { toast(e.message, true); }); }

  function unlock() {
    html('<form class="paper stack narrow"><h2>네컷 태블릿 준비</h2><p>선생님이 비밀번호를 한 번만 입력하면 14시간 동안 쓸 수 있습니다.</p><label>교사 비밀번호<input name="pw" type="password" inputmode="numeric" autocomplete="off" required></label><button class="btn go">태블릿 켜기</button></form>');
    $('form').onsubmit = function (e) { e.preventDefault(); busy($('.btn'), async function () { token = (await api('tabletLogin', { pw: e.target.pw.value })).token; sessionStorage.setItem('smp_tablet', token); start(); }); };
  }
  function start() {
    clear(); off(); gold = ''; frame = 'base'; reqId = newId();
    html('<div class="narrow kick"><div class="ball"></div><h1 class="title start"><span>스포츠</span><span>네컷</span></h1><button class="btn go" style="font-size:30px;min-height:84px">사진 찍기</button></div>');
    $('.btn').onclick = pick;
  }
  function pick() {
    html('<div class="stack"><h2 style="color:#fff">프레임을 고르세요</h2><div class="frames">' + FRAMES.LIST.map(function (f) { return '<button data-f="' + f.id + '"><canvas></canvas>' + f.name + (f.id === 'gold' && !gold ? ' (도장 3개)' : '') + '</button>'; }).join('') + '</div>' +
      '<form class="paper row" id="g" hidden><p style="flex:1 1 100%"><b>골드 프레임은 도장 3개를 모은 학생이 쓸 수 있습니다.</b></p><input name="no" inputmode="numeric" maxlength="5" placeholder="학번" aria-label="학번" style="flex:1 1 130px;width:auto" required><input name="name" maxlength="12" placeholder="이름" aria-label="이름" style="flex:1 1 130px;width:auto" required><button class="btn go small">골드 열기</button></form>' +
      '<div class="row" style="flex-wrap:nowrap"><button class="btn" id="no">처음으로</button><button class="btn go" id="ok">다음</button></div></div>');
    function mark() { $$('[data-f]').forEach(function (b) { b.classList.toggle('on', b.dataset.f === frame); b.setAttribute('aria-pressed', b.dataset.f === frame); }); }
    function paint() { $$('[data-f]').forEach(function (b) { FRAMES.draw($('canvas', b), b.dataset.f); }); }
    paint(); FRAMES.ready.then(function () { if ($('[data-f]')) paint(); });
    mark();
    $$('[data-f]').forEach(function (b) { b.onclick = function () { if (b.dataset.f === 'gold' && !gold) { $('#g').hidden = false; $('#g').no.focus(); return; } $('#g').hidden = true; frame = b.dataset.f; mark(); }; });
    $('#g').onsubmit = function (e) { e.preventDefault(); var f = e.target; busy($('button', f), async function () { gold = (await api('goldCheck', { token: token, no: f.no.value, name: f.name.value })).name; frame = 'gold'; f.hidden = true; $('[data-f=gold]').lastChild.textContent = '골드'; mark(); fanfare(); toast(gold + ' 선수, 골드 프레임이 열렸습니다.'); }); };
    $('#no').onclick = start; $('#ok').onclick = consent;
  }
  function consent() {
    html('<div class="paper stack narrow"><h2>찍기 전에 확인해 주세요</h2><p>사진은 휴대폰에 저장할 수 있도록 잠시 보관했다가 2027년 1월 1일에 삭제합니다.</p><p>마지막에 나오는 QR 주소를 아는 사람은 삭제 전까지 사진을 볼 수 있습니다. 함께 찍은 사람끼리만 나눠 주세요.</p>' +
      '<label class="agree"><input type="checkbox">함께 찍는 사람이 모두 동의했습니다.</label><button class="btn go" id="ok" disabled>촬영 시작</button><button class="btn" id="no">동의하지 않고 나가기</button></div>');
    $('input').onchange = function (e) { $('#ok').disabled = !e.target.checked; };
    $('#no').onclick = start; $('#ok').onclick = function () { busy($('#ok'), camera); };
  }
  async function camera() {
    var v;
    try {
      if (!navigator.mediaDevices) throw new Error('no camera');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream; await v.play();
    } catch (e) {
      off(); console.warn(e);
      html('<div class="paper stack narrow"><h2>카메라를 켤 수 없습니다</h2><p>주소창 옆 설정에서 카메라를 허용했는지, 다른 앱이 카메라를 쓰고 있지 않은지 확인해 주세요.</p><button class="btn go" id="r">다시 켜기</button>' + (IS_LOCAL ? '<button class="btn" id="f">연습용 그림으로 진행</button>' : '') + '<button class="btn" id="no">처음으로</button></div>');
      $('#r').onclick = function () { busy($('#r'), camera); }; $('#no').onclick = start; if ($('#f')) $('#f').onclick = function () { shoot(fake()); };
      return;
    }
    shoot(v);
  }
  function fake() {   // 카메라가 없는 컴퓨터에서 흐름을 볼 때만 쓰는 그림
    var c = document.createElement('canvas'), x = c.getContext('2d'), n = 0; c.width = 1280; c.height = 960;
    (function tick() { if (n && !c.isConnected) return; n++; x.fillStyle = '#8fd0ff'; x.fillRect(0, 0, 1280, 960); x.fillStyle = '#3c9a48'; x.fillRect(0, 700, 1280, 260);
      [[400, '#f2c7a0', '#dc2f28'], [860, '#d9a27a', '#2b78f5']].forEach(function (p, i) { var y = 430 + Math.sin(n / 14 + i * 2) * 40; x.fillStyle = p[2]; x.fillRect(p[0] - 150, y + 150, 300, 500); x.beginPath(); x.arc(p[0], y, 160, 0, 7); x.fillStyle = p[1]; x.fill(); x.fillStyle = '#222'; [-55, 55].forEach(function (d) { x.beginPath(); x.arc(p[0] + d, y - 15, 15, 0, 7); x.fill(); }); x.lineWidth = 12; x.strokeStyle = '#7a2a1c'; x.beginPath(); x.arc(p[0], y + 35, 60, .2, 2.9); x.stroke(); });
      setTimeout(tick, 50); })();
    return c;
  }
  async function shoot(src) {
    var set = POSES[Math.floor(Math.random() * POSES.length)]; shots = [];
    html('<div><div class="pose"><h2 class="paper" id="p"></h2><h2 id="n" style="color:#fff"></h2></div><div class="cam"><div class="count" id="c" aria-live="assertive"></div><div class="flash" id="fl"></div></div></div>');
    var cam = $('.cam'); cam.prepend(src); if (src.play) src.play().catch(function () {});
    for (var i = 0; i < 4; i++) {
      $('#p').textContent = set[i]; $('#n').textContent = (i + 1) + ' / 4';
      await wait(i ? 1200 : 1600);
      for (var k = 3; k > 0; k--) { if (!cam.isConnected) return; $('#c').textContent = k; beep(520, .1); await wait(900); }
      if (!cam.isConnected) return;
      $('#c').textContent = ''; shots.push(grab(src)); beep(1200, .15, 'triangle', .15); var fl = $('#fl'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
      await wait(600);
    }
    off(); await FRAMES.ready; edit();
  }
  function grab(src) {   // 화면에 보인 그대로(거울 방향) 4:3으로 자르기
    var w = src.videoWidth || src.width, h = src.videoHeight || src.height, cw = Math.min(w, h * 4 / 3), ch = cw * 3 / 4, o = document.createElement('canvas');
    o.width = 1120; o.height = 840; var c = o.getContext('2d'); c.translate(1120, 0); c.scale(-1, 1); c.drawImage(src, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, 1120, 840); return o;
  }
  function edit() {
    var kinds = [['none', '원본'], ['bright', '화사하게'], ['mono', '흑백'], ['toon', '만화 느낌']], cur = 'none';
    html('<div class="two"><canvas id="out"></canvas><div class="paper stack"><h2>느낌을 고르세요</h2>' + kinds.map(function (k) { return '<button class="btn" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '<hr><button class="btn red" id="ok">완성하고 QR 받기</button><button class="btn small" id="re">다시 찍기</button></div></div>');
    function paint() { FRAMES.draw($('#out'), frame, shots.map(function (s) { return FRAMES.filter(s, cur); })); $$('[data-k]').forEach(function (b) { b.classList.toggle('go', b.dataset.k === cur); }); }
    paint();
    $$('[data-k]').forEach(function (b) { b.onclick = function () { cur = b.dataset.k; reqId = newId(); paint(); }; });
    $('#re').onclick = function () { reqId = newId(); busy($('#re'), camera); };
    $('#ok').onclick = function () { busy($('#ok'), async function () { var data = $('#out').toDataURL('image/jpeg', .86).split(',')[1]; var r = await api('photoUpload', { token: token, img: data, reqId: reqId }); done(r.id); }); };
  }
  function done(id) {
    var url = new URL('p.html', location.href).href.split('#')[0] + '#' + id, cv = $('#out');
    html('<div class="two"><div></div><div class="paper stack" style="text-align:center"><h2>휴대폰으로 찍으세요</h2>' + QR.svg(url) + '<p>카메라로 QR을 비추면 사진이 열립니다. 함께 찍은 사람이 모두 받은 뒤 버튼을 눌러 주세요.</p>' + (IS_LOCAL ? '<p><a href="' + esc(url) + '" target="_blank" id="link">연습용: 사진 화면 열기</a></p>' : '') + '<button class="btn go">다음 팀 찍기</button><p class="note">2분 뒤 자동으로 처음 화면이 됩니다.</p></div></div>');
    $('.two > div').appendChild(cv); fanfare(); shots = [];
    $('.btn').onclick = start; idle = setTimeout(start, 120000);
  }
  if (token) start(); else unlock();
})();
