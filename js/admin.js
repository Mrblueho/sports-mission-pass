(function () {
  var app = $('#adm'), token = sessionStorage.getItem('smp_admin'), st = null, tab = 'now', qs = null, qcat = 0, only = false, rolling = false, timer, prize = '', shown = null;
  var TABS = { now: '참가 현황', draw: '경품 추첨', quiz: '퀴즈 문항', set: '설정' };
  function call(a, d) { return api(a, Object.assign({ token: token }, d)); }
  window.onApiError = function (e) { if (e.code === 'login') { token = null; sessionStorage.removeItem('smp_admin'); login(); } };

  function login() {
    clearInterval(timer);
    app.innerHTML = '<form class="paper stack" style="max-width:420px;margin:14vh auto 0"><h2>교사 대시보드</h2><label>비밀번호<input name="pw" type="password" inputmode="numeric" autocomplete="off" required></label><button class="btn go">들어가기</button></form>';
    $('form').onsubmit = function (e) { e.preventDefault(); busy($('.btn'), async function () { token = (await api('adminLogin', { pw: e.target.pw.value })).token; sessionStorage.setItem('smp_admin', token); await begin(); }); };
  }
  async function begin() { await refresh(); clearInterval(timer); timer = setInterval(function () { if (!document.hidden && !rolling) refresh(true).catch(function (e) { onApiError(e); }); }, 20000); }
  async function refresh(quiet) { st = await call('adminState'); if (!quiet || tab === 'now') draw(); }
  function draw() {
    app.innerHTML = '<nav class="tabs nav">' + Object.keys(TABS).map(function (k) { return '<button data-tab="' + k + '" class="' + (k === tab ? 'on' : '') + '">' + TABS[k] + '</button>'; }).join('') + '</nav><div id="body" class="stack"></div>';
    $$('[data-tab]').forEach(function (b) { b.onclick = function () { if (rolling) return; tab = b.dataset.tab; draw(); if (tab === 'draw') busy(null, function () { return refresh(); }); }; });
    ({ now: now, draw: lottery, quiz: quizzes, set: settings })[tab]($('#body'));
  }

  /* ---------- 참가 현황 ---------- */
  function boards() {   // [이름, 점수 꺼내기, 단위]. 학년별 체육은 문제가 달라 학년끼리 순위를 냅니다
    return [['스포츠 상식', function (x) { return x.best[0]; }, '점'], ['건강 상식', function (x) { return x.best[1]; }, '점']]
      .concat(['1', '2', '3'].map(function (g) { return [g + '학년 체육', function (x) { return x.no.charAt(0) === g ? x.best[2] : null; }, '점']; }))
      .concat([['순발력 종합', function (x) { return x.total; }, '점']]);
  }
  function refs(p) {   // 추천받은 인원이 많은 부원부터. 같은 인원은 공동 순위
    var n = {}; p.forEach(function (x) { if (x.ref) n['_' + x.ref] = (n['_' + x.ref] || 0) + 1; });
    var l = Object.keys(n).sort(function (a, b) { return n[b] - n[a] || (a < b ? -1 : 1); });
    return l.map(function (k) { return '<li><span>' + (l.filter(function (y) { return n[y] > n[k]; }).length + 1) + '</span><span>' + esc(k.slice(1)) + '</span><span>' + n[k] + '명</span></li>'; }).join('') || '<li>아직 추천이 없습니다.</li>';
  }
  function now(el) {
    var p = st.people, done = p.filter(function (x) { return x.stamps.every(Boolean); }), f = [['참가 학생', p.length]].concat(st.booths.map(function (b, i) { return [b, p.filter(function (x) { return x.stamps[i]; }).length]; })), sum = p.reduce(function (a, x) { return a + x.tickets; }, 0);
    f.push(['도장 완성', done.length], ['추첨권', sum]);
    el.innerHTML = '<div class="board sum scroll"><table style="min-width:640px"><thead><tr>' + f.map(function (x) { return '<th>' + esc(x[0]) + '</th>'; }).join('') + '</tr></thead><tbody><tr>' + f.map(function (x) { return '<td><span class="flap on">' + x[1] + '</span></td>'; }).join('') + '</tr></tbody></table></div>' +
      '<div class="cols"><section class="paper"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3>' + (only ? '도장 완성자 명단' : '참가 학생 명단') + '</h3><span class="row"><button class="btn small" id="only">' + (only ? '모두 보기' : '도장 완성자만 보기') + '</button><button class="btn small go" id="re">새로 고침</button></span></div><div class="scroll"><table class="list"><thead><tr><th>학번</th><th>이름</th><th>병뚜껑</th><th>순발력</th><th>퀴즈</th><th>최고 점수</th><th>추첨권</th><th>추천인</th><th>최근 활동</th></tr></thead><tbody>' +
      ((only ? done : p).slice().sort(function (a, b) { return a.no < b.no ? -1 : 1; }).map(function (x) { var best = Math.max.apply(null, x.best.map(function (v) { return v === null ? -1 : v; })); return '<tr><td>' + esc(x.no) + '</td><td><b>' + esc(x.name) + '</b></td>' + x.stamps.map(function (s) { return '<td>' + (s ? '<span class="y">받음</span>' : '-') + '</td>'; }).join('') + '<td>' + (best < 0 ? '-' : best) + '</td><td>' + x.tickets + '</td><td>' + esc(x.ref || '-') + '</td><td>' + esc(x.last) + '</td></tr>'; }).join('') || '<tr><td colspan="9">' + (only ? '아직 도장 3개를 모은 학생이 없습니다.' : '아직 참가한 학생이 없습니다.') + '</td></tr>') + '</tbody></table></div></section>' +
      '<section class="paper stack"><div><h3>부원 추천 순위</h3><ol class="ranks" id="refs">' + refs(p) + '</ol></div><h3>순위</h3>' + boards().map(function (b) { var c = b[0], s = b[1]; var l = p.filter(function (x) { return s(x) !== null; }).sort(function (a, b) { return s(b) - s(a); }).slice(0, 5); return '<div><b>' + esc(c) + '</b><ol class="ranks">' + (l.map(function (x) { return '<li><span>' + (p.filter(function (y) { return s(y) !== null && s(y) > s(x); }).length + 1) + '</span><span>' + esc(x.name) + ' <small>' + esc(x.no) + '</small></span><span>' + s(x) + b[2] + '</span></li>'; }).join('') || '<li>아직 기록이 없습니다.</li>') + '</ol></div>'; }).join('') + '</section></div>';
    $('#only').onclick = function () { only = !only; draw(); };
    $('#re').onclick = function () { busy($('#re'), function () { return refresh(); }); };
  }

  /* ---------- 추첨 ---------- */
  function pool() { var out = {}; st.draws.forEach(function (d) { out[d.no] = 1; }); return st.people.filter(function (p) { return p.tickets && !out[p.no]; }); }
  function lottery(el) {
    var left = st.prizes.filter(function (p) { return p.left > 0; }), cand = pool(), last = shown;
    if (!left.some(function (p) { return p.name === prize; })) prize = left.length ? left[0].name : '';
    el.innerHTML = '<section class="board stage' + (last ? ' win' : '') + '" id="stage" aria-live="polite">' + (last ? '<p class="no">' + esc(last.prize) + ' 당첨</p><p class="who">' + esc(last.name) + '</p><p class="no">' + esc(last.no) + '</p>' : '<p class="who">추첨 준비</p><p class="no">추첨 대상 ' + cand.length + '명, 추첨권 ' + cand.reduce(function (a, p) { return a + p.tickets; }, 0) + '장</p>') + '</section>' +
      '<section class="paper stack"><h3>경품을 고르고 추첨하세요</h3><div class="tabs">' + st.prizes.map(function (p) { return '<button data-p="' + esc(p.name) + '" class="' + (p.name === prize ? 'on' : '') + '"' + (p.left > 0 ? '' : ' disabled') + '>' + esc(p.name) + ' (남은 수 ' + p.left + ' / ' + p.qty + ')</button>'; }).join('') + '</div><button class="btn red" id="go"' + (prize && cand.length ? '' : ' disabled') + '>' + (!prize ? '모든 경품을 추첨했습니다' : cand.length ? esc(prize) + ' 한 명 추첨하기' : '추첨할 학생이 없습니다') + '</button><p class="note">도장 3개는 추첨권 1장, 퀴즈 ' + st.pass + '점 이상이면 1장이 더해져 당첨 확률이 두 배가 됩니다. 한 번 뽑힌 학생은 다시 뽑히지 않습니다. 경품을 줄 때 학생증 등으로 본인을 확인해 주세요.</p></section>' +
      '<section class="paper"><h3>당첨자</h3><div class="scroll"><table class="list"><thead><tr><th>경품</th><th>학번</th><th>이름</th><th>시각</th><th>상태</th><th></th></tr></thead><tbody>' + (st.draws.slice().reverse().map(function (d) { return '<tr><td>' + esc(d.prize) + '</td><td>' + esc(d.no) + '</td><td><b>' + esc(d.name) + '</b></td><td>' + esc(d.at) + '</td><td>' + esc(d.status) + '</td><td>' + (d.status === '당첨' ? '<button class="btn small" data-x="' + esc(d.id) + '" data-n="' + esc(d.name) + '">없어서 취소</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="6">아직 추첨하지 않았습니다.</td></tr>') + '</tbody></table></div></section>';
    $$('[data-p]').forEach(function (b) { b.onclick = function () { if (!rolling) { prize = b.dataset.p; draw(); } }; });
    $('#go').onclick = roll;
    $$('[data-x]').forEach(function (b) { b.onclick = function () { if (rolling || !confirm(b.dataset.n + ' 학생의 당첨을 취소할까요? 취소한 학생은 다시 뽑히지 않고, 경품은 다시 추첨할 수 있습니다.')) return; busy(b, async function () { await call('drawCancel', { id: b.dataset.x }); shown = null; await refresh(); }); }; });
  }
  async function roll() {
    if (rolling) return; rolling = true;
    var btn = $('#go'), id = newId(), names = pool().map(function (p) { return p.name; }), stage = $('#stage'), stop = false;
    btn.disabled = true; btn.textContent = '추첨하고 있습니다';
    stage.className = 'board stage'; stage.innerHTML = '<p class="no">' + esc(prize) + '</p><p class="who"></p><p class="no">두근두근</p>'; stage.scrollIntoView({ block: 'center' });
    var who = $('.who', stage), n = 0;
    (function spin() { if (stop) return; who.textContent = names[n++ % names.length]; beep(300 + n % 5 * 60, .05); setTimeout(spin, 75); })();
    try {
      var got = await Promise.all([call('draw', { prize: prize, reqId: id }), wait(2600)]).then(function (r) { return r[0]; });
      stop = true;
      for (var k = 0; k < 7; k++) { who.textContent = names[n++ % names.length]; beep(260, .08); await wait(140 + k * 75); }
      shown = got; who.textContent = got.name; stage.classList.add('win'); fanfare();
      await refresh();
    } catch (e) { stop = true; shown = null; toast(e.message, true); onApiError(e); if (token) await refresh().catch(function () {}); }
    finally { rolling = false; }
  }

  /* ---------- 퀴즈 문항 ---------- */
  function quizzes(el) {
    if (!qs) { el.innerHTML = '<p class="paper">문항을 불러오고 있습니다.</p>'; busy(null, async function () { qs = await call('quizList'); if (tab === 'quiz') draw(); }); return; }
    var bad = qs.filter(function (q) { return q.error; }), c = st.qcats[qcat], list = qs.filter(function (q) { return q.cat === c; }), on = list.filter(function (q) { return q.on && !q.error; }).length;
    el.innerHTML = (bad.length ? '<section class="paper"><h3 class="warn">고쳐야 하는 문항 ' + bad.length + '개</h3><p>고칠 때까지 학생에게 나오지 않습니다.</p>' + bad.map(item).join('') + '</section>' : '') +
      '<section class="paper"><div class="tabs">' + st.qcats.map(function (x, i) { return '<button data-c="' + i + '" class="' + (i === qcat ? 'on' : '') + '">' + esc(x) + '</button>'; }).join('') + '</div><div class="row" style="justify-content:space-between;margin:14px 0"><p><b>출제되는 문항 ' + on + '개</b>' + (on < 10 ? ' <span class="warn">10개보다 적으면 있는 문항만 나옵니다.</span>' : '') + '</p><span class="row"><button class="btn small" id="re">새로 고침</button><button class="btn small go" id="add">문항 추가</button></span></div>' +
      '<p class="note">구글 시트의 퀴즈문항 탭에서 직접 고쳐도 똑같이 반영됩니다. 이미 퀴즈를 시작한 학생은 바꾸기 전 문항이 보일 수 있습니다.</p>' + (list.map(item).join('') || '<p>아직 문항이 없습니다.</p>') + '</section>';
    $$('[data-c]').forEach(function (b) { b.onclick = function () { qcat = +b.dataset.c; draw(); }; });
    $$('[data-q]').forEach(function (b) { b.onclick = function () { edit(qs.filter(function (q) { return q.id === b.dataset.q; })[0]); }; });
    $('#add').onclick = function () { edit(null); };
    $('#re').onclick = function () { busy($('#re'), async function () { qs = await call('quizList'); draw(); }); };
  }
  function item(q) { return '<div class="qi' + (q.on ? '' : ' off') + '"><div><b>' + esc(q.q || '(문제 없음)') + '</b><p>정답: ' + esc(q.opts[q.ans - 1] || '없음') + (q.on ? '' : ', 숨김') + '</p>' + (q.error ? '<p class="warn">' + esc(q.error) + '</p>' : '') + '<p class="note">' + esc(q.exp) + (q.src ? ' (출처: ' + esc(q.src) + ')' : '') + '</p></div><button class="btn small" data-q="' + esc(q.id) + '">고치기</button></div>'; }
  function edit(q) {
    var n = !q; q = q || { id: '', cat: st.qcats[qcat], q: '', opts: ['', '', '', ''], ans: 1, exp: '', src: '', on: true };
    var d = document.createElement('dialog'); d.className = 'paper';
    d.innerHTML = '<form class="stack"><h2>' + (n ? '문항 추가' : '문항 고치기') + '</h2><label>분야<select name="cat">' + st.qcats.map(function (c) { return '<option' + (c === q.cat ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label><label>문제<textarea name="q" rows="2" maxlength="300" required>' + esc(q.q) + '</textarea></label><fieldset style="border:0;padding:0"><legend style="font-weight:700">보기 4개 (정답 앞의 동그라미를 누르세요)</legend>' + q.opts.map(function (o, i) { return '<div class="optrow"><input type="radio" name="ans" value="' + (i + 1) + '" aria-label="보기 ' + (i + 1) + '이 정답"' + (q.ans === i + 1 ? ' checked' : '') + '><input type="text" name="o' + i + '" aria-label="보기 ' + (i + 1) + '" maxlength="100" value="' + esc(o) + '" required></div>'; }).join('') + '</fieldset><label>한 줄 해설<textarea name="exp" rows="2" maxlength="300" required>' + esc(q.exp) + '</textarea></label><label>출처 (선택)<input name="src" maxlength="200" value="' + esc(q.src) + '"></label><label class="row" style="flex-wrap:nowrap"><input type="checkbox" name="on"' + (q.on ? ' checked' : '') + '>학생에게 출제하기</label><button class="btn go">저장하기</button><button type="button" class="btn" id="cl">닫기</button></form>';
    document.body.appendChild(d); d.showModal(); d.onclose = function () { d.remove(); }; $('#cl', d).onclick = function () { d.close(); };
    $('form', d).onsubmit = function (e) {
      e.preventDefault(); var f = e.target.elements;
      busy($('.go', d), async function () {
        var it = { id: q.id, cat: f.cat.value, q: f.q.value, opts: [0, 1, 2, 3].map(function (i) { return f['o' + i].value; }), ans: +f.ans.value, exp: f.exp.value, src: f.src.value, on: f.on.checked };
        try { qs = await call('quizSave', { item: it }); } catch (x) { if (x.code !== 'login') { alert(x.message); return; } d.close(); throw x; }   // 알림이 창 뒤에 가려지지 않게
        qcat = Math.max(0, st.qcats.indexOf(it.cat)); d.close(); draw(); toast('문항을 저장했습니다.');
      });
    };
  }

  /* ---------- 설정 ---------- */
  function settings(el) {
    el.innerHTML = '<section class="paper stack"><h3>병뚜껑 QR 카드</h3><p>부원이 들고 있다가 성공한 학생에게만 보여 줍니다. 학생이 찍으면 바로 도장이 찍힙니다. 순발력 테스트와 퀴즈 도장은 앱이 자동으로 찍습니다.</p><div class="row"><a class="btn small go" target="_blank" href="qr.html#c=' + esc(st.cap) + '">QR 카드 인쇄하기</a><button class="btn small" id="cn">새 카드로 바꾸기</button></div><p class="note">카드 사진이 퍼졌다면 [새 카드로 바꾸기]를 누르고 다시 인쇄하세요. 전에 인쇄한 카드는 바로 못 쓰게 됩니다.</p></section>' +
      '<section class="paper stack"><h3>리허설 기록 비우기</h3><p>참가자, 퀴즈 기록, 추첨 결과를 비웁니다. 퀴즈 문항과 QR 카드는 남습니다. 비우기 전 기록은 시트에 백업 탭으로 복사해 둡니다.</p><label>비우려면 초기화 라고 적으세요<input id="rc" autocomplete="off" style="max-width:260px"></label><button class="btn small red" id="rs">기록 비우기</button></section>' +
      '<button class="btn small" id="lo">로그아웃</button>';
    $('#cn').onclick = function () { if (confirm('새 카드로 바꿀까요? 이미 인쇄한 병뚜껑 QR 카드는 못 쓰게 됩니다.')) busy($('#cn'), async function () { st.cap = await call('capNew'); draw(); toast('새 카드로 바꿨습니다. 다시 인쇄해 주세요.'); }); };
    $('#rs').onclick = function () { busy($('#rs'), async function () { await call('resetAll', { confirm: $('#rc').value.trim() }); shown = null; await refresh(); toast('기록을 비웠습니다.'); }); };
    $('#lo').onclick = function () { token = null; sessionStorage.removeItem('smp_admin'); login(); };
  }

  if (token) begin().catch(function (e) { toast(e.message, true); login(); }); else login();
})();
