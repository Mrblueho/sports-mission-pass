/* 서버와 주고받기, 그리고 여러 화면이 함께 쓰는 작은 도구들 */
(function () {
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var url = (window.CONFIG && CONFIG.API_URL || '').trim();
  var practice = !url && LOCAL, frame;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function err(msg, code) { var e = new Error(msg); e.code = code || ''; return e; }

  function practiceFrame() {
    return frame = frame || new Promise(function (ok, no) {
      var f = document.createElement('iframe');
      f.hidden = true; f.src = '../practice/server.html';
      f.onload = function () { f.contentWindow.practiceCall ? ok(f.contentWindow) : no(err('연습용 서버를 열지 못했습니다. "연습용 열기.bat"으로 실행해 주세요.')); };
      document.body.appendChild(f);
    });
  }
  async function send(body) {
    if (practice) { var w = await practiceFrame(); await wait(250); return JSON.parse(w.practiceCall(body)); }
    if (!url) throw err('서버 주소가 아직 설정되지 않았습니다. 선생님께 알려 주세요.', 'setup');
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 45000);
    try {
      var r = await fetch(url, { method: 'POST', body: body, signal: ac.signal });   // 머리글을 붙이지 않아야 구글이 받아 줍니다
      return JSON.parse(await r.text());
    } finally { clearTimeout(t); }
  }
  /** 연결이 끊기거나 서버가 붐비면 조금씩 기다렸다가 네 번까지 다시 보냅니다. */
  window.api = async function (action, data) {
    var body = JSON.stringify(Object.assign({}, data, { action: action })), res;
    for (var n = 0; ; n++) {
      try { res = await send(body); } catch (e) { if (e.code === 'setup' || practice) throw e; res = null; }
      if (res && res.ok) return res.data;
      if (res && res.code !== 'busy') throw err(res.error, res.code);
      if (n >= 3) throw err(res ? res.error : '인터넷 연결이 불안정합니다. 잠시 뒤 다시 눌러 주세요.', 'net');
      await wait(700 * Math.pow(2, n) + Math.random() * 900);
    }
  };
  window.IS_PRACTICE = practice;
  window.IS_LOCAL = LOCAL;

  window.$ = function (s, r) { return (r || document).querySelector(s); };
  window.$$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  window.esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  window.newId = function () { return Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
  window.wait = wait;
  window.toast = function (msg, bad) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'on' + (bad ? ' bad' : '');
    clearTimeout(t.timer); t.timer = setTimeout(function () { t.className = ''; }, bad ? 4500 : 2600);
  };
  /** 버튼을 한 번만 눌리게 하고, 오류는 알림으로 보여 줍니다. */
  window.busy = async function (btn, fn) {
    if (btn && btn.disabled) return;
    var old = btn && btn.innerHTML;
    if (btn) { btn.disabled = true; btn.innerHTML = '잠시만요…'; }
    try { return await fn(); }
    catch (e) { console.warn(e); toast(e.message || '문제가 생겼습니다.', true); if (window.onApiError) window.onApiError(e); }
    finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
  };
  var ac;
  window.beep = function (freq, dur, type, vol) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + (dur || .12));
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + (dur || .12));
    } catch (e) { /* 소리가 안 나도 진행 */ }
  };
  window.fanfare = function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { beep(f, .22, 'triangle', .12); }, i * 130); }); };
  document.addEventListener('DOMContentLoaded', function () {
    if (practice) { var d = document.createElement('div'); d.className = 'practice-tag no-print'; d.textContent = '연습 모드'; document.body.appendChild(d); }
  });
})();
