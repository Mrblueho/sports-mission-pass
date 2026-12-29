/* 네컷 프레임 그리기와 보정. 결과 크기 1200 x 1500, 사진 칸 560 x 420 네 개 */
window.FRAMES = (function () {
  var W = 1200, H = 1500, CW = 560, CH = 420, INK = '#16213a';
  var SLOT = [[30, 270], [610, 270], [30, 710], [610, 710]];
  var LIST = [{ id: 'base', name: '야구 전광판' }, { id: 'card', name: '선수카드' }, { id: 'comic', name: '스포츠 만화' }, { id: 'winter', name: '겨울 시즌' }, { id: 'gold', name: '골드' }];
  var FONT = '"Black Han Sans","Malgun Gothic",sans-serif';
  function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function text(c, s, x, y, size, fill, line, align) { c.font = size + 'px ' + FONT; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (line) { c.strokeStyle = line; c.lineWidth = size * .2; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
  function rays(c, x, y, n, col) { c.fillStyle = col; for (var i = 0; i < n; i++) { var a = i / n * 6.2832, d = 3.1416 / n * .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - d) * 2000, y + Math.sin(a - d) * 2000); c.lineTo(x + Math.cos(a + d) * 2000, y + Math.sin(a + d) * 2000); c.fill(); } }
  function star(c, x, y, r, n, k, fill, line) { c.beginPath(); for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n - 1.57, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); } }
  function ball(c, x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.clip(); c.strokeStyle = '#dc2f28'; c.lineWidth = r * .1; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(x + s * r * 1.25, y, r * .85, 0, 7); c.stroke(); }); c.restore(); }
  function flake(c, x, y, r) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, r * .13); c.lineCap = 'round'; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, X = Math.cos(a), Y = Math.sin(a); c.beginPath(); c.moveTo(x, y); c.lineTo(x + X * r, y + Y * r); [-.6, .6].forEach(function (d) { c.moveTo(x + X * r * .6, y + Y * r * .6); c.lineTo(x + X * r * .6 + Math.cos(a + d) * r * .35, y + Y * r * .6 + Math.sin(a + d) * r * .35); }); c.stroke(); } }
  var DAY = '2026.12.31';

  var DRAW = {
    base: function (c) {
      c.fillStyle = '#15432f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#0c2c1f'; c.lineWidth = 26; c.strokeRect(13, 13, W - 26, H - 26);
      text(c, '스포츠 네컷', 50, 95, 92, '#fffdf2', null, 'left');
      text(c, '스포츠 건강탐구 미션 패스', 54, 190, 42, '#a9cdb8', null, 'left');
      ['볼', '스트라이크', '아웃'].forEach(function (t, i) { text(c, t, 930, 72 + i * 62, 34, '#fffdf2', null, 'right'); for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(975 + k * 62, 72 + i * 62, 21, 0, 7); c.fillStyle = k < 3 - (i > 0 ? 1 : 0) ? ['#5bd46b', '#ffd23f', '#ff5a4f'][i] : '#0c2c1f'; c.fill(); } });
      var cell = 118; ['1', '2', '3', '4', '합계'].forEach(function (t, i) { var x = 526 + i * (cell + 8); text(c, t, x + 55, 1196, 34, '#a9cdb8'); c.fillStyle = '#081c13'; box(c, x, 1225, 112, 140, 8); c.fill(); text(c, i < 4 ? '1' : '4', x + 56, 1298, 100, '#ffd23f'); c.fillStyle = '#15432f'; c.fillRect(x, 1293, 112, 4); });
      text(c, '우리 팀', 54, 1262, 76, '#fffdf2', null, 'left'); text(c, DAY, 54, 1352, 50, '#ffd23f', null, 'left');
    },
    card: function (c) {
      c.fillStyle = '#2b78f5'; c.fillRect(0, 0, W, H); rays(c, 600, 700, 26, '#5b9bff'); c.strokeStyle = '#fffdf2'; c.lineWidth = 22; c.strokeRect(11, 11, W - 22, H - 22);
      c.fillStyle = '#dc2f28'; c.beginPath(); c.moveTo(0, 40); c.lineTo(860, 40); c.lineTo(790, 225); c.lineTo(0, 225); c.fill();
      text(c, '오늘의 선수', 60, 135, 112, '#fff', null, 'left'); star(c, 1040, 130, 92, 5, .5, '#ffd23f', INK); text(c, '31', 1040, 138, 58, INK);
      c.fillStyle = '#fffdf2'; c.beginPath(); c.moveTo(60, 1175); c.lineTo(1170, 1175); c.lineTo(1140, 1430); c.lineTo(30, 1430); c.fill();
      text(c, '스포츠 건강 탐구', 90, 1255, 78, INK, null, 'left'); text(c, DAY, 86, 1360, 56, '#dc2f28', null, 'left');
      [['팀워크', 99], ['표정', 100], ['포즈', 98]].forEach(function (s, i) { text(c, s[0], 900, 1225 + i * 76, 40, INK, null, 'right'); text(c, String(s[1]), 1090, 1225 + i * 76, 58, '#2b78f5', null, 'right'); });
    },
    comic: function (c) {
      c.fillStyle = '#ffd23f'; c.fillRect(0, 0, W, H); rays(c, 600, 700, 40, '#fff3bd');
      c.fillStyle = 'rgba(220,47,40,.8)'; for (var y = 0; y < 14; y++) for (var x = 0; x < 50 - y * 2; x++) { c.beginPath(); c.arc(x * 25 + (y % 2) * 12, H - y * 22, Math.max(1, 11 - y * .8), 0, 7); c.fill(); }
      c.save(); c.translate(70, 130); c.rotate(-.04); text(c, '네 컷 안에 역전!', 0, 0, 122, '#fff', INK, 'left'); c.restore();
      star(c, 1050, 130, 118, 13, .72, '#dc2f28', INK); text(c, '쾅!', 1048, 134, 84, '#fff');
      c.save(); c.translate(600, 1300); c.rotate(-.03); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 9; box(c, -500, -95, 1000, 190, 70); c.fill(); c.stroke(); text(c, '승부는 이제부터다', 0, -22, 80, INK); text(c, DAY + '  스포츠 건강탐구 미션 패스', 0, 55, 40, '#dc2f28'); c.restore();
    },
    winter: function (c) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#27418f'); g.addColorStop(1, '#8cc7f3'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      [[70, 90, 44], [1130, 70, 58], [980, 190, 30], [40, 235, 24], [590, 695, 20], [1140, 1190, 34], [70, 1210, 40], [860, 1230, 22]].forEach(function (f) { flake(c, f[0], f[1], f[2]); });
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 1370); c.quadraticCurveTo(300, 1270, 640, 1375); c.quadraticCurveTo(930, 1450, 1200, 1320); c.lineTo(1200, 1500); c.lineTo(0, 1500); c.fill();
      text(c, '윈터 시즌 네컷', 600, 135, 118, '#fff', '#1c2f6b'); text(c, '2026년의 마지막 경기', 600, 1235, 74, '#fff', '#1c2f6b'); text(c, DAY, 600, 1435, 54, '#27418f');
    },
    gold: function (c) {
      var g = c.createLinearGradient(0, 0, W, H); ['#f7c52d', '#fff3b8', '#e2a100', '#fff0a8', '#d89400'].forEach(function (k, i) { g.addColorStop(i / 4, k); }); c.fillStyle = g; c.fillRect(0, 0, W, H); rays(c, 600, 700, 30, 'rgba(255,255,255,.3)');
      c.strokeStyle = '#7a4b00'; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, H - 28);
      text(c, '올스타 네컷', 600, 140, 140, '#fff', '#7a4b00'); star(c, 130, 135, 78, 5, .5, '#fff', '#7a4b00'); star(c, 1070, 135, 78, 5, .5, '#fff', '#7a4b00');
      c.fillStyle = '#7a4b00'; box(c, 130, 1185, 940, 230, 24); c.fill(); text(c, '우리가 올스타', 600, 1262, 88, '#ffe88b'); text(c, DAY + '  스포츠 건강탐구 미션 패스', 600, 1355, 42, '#fff');
    }
  };
  function top(c, id) {   // 사진 위에 얹는 장식
    if (id === 'base') { ball(c, 600, 700, 58); }
    if (id === 'card') { star(c, 600, 700, 62, 5, .5, '#ffd23f', INK); }
    if (id === 'comic') { star(c, 600, 700, 80, 11, .68, '#fff', INK); text(c, '슛!', 600, 704, 52, '#dc2f28'); }
    if (id === 'winter') { c.fillStyle = '#fff'; SLOT.forEach(function (s) { c.beginPath(); c.moveTo(s[0], s[1] - 6); for (var i = 0; i <= 8; i++) c.lineTo(s[0] + i * 70, s[1] + (i % 2 ? 22 : 8)); c.lineTo(s[0] + 560, s[1] - 6); c.fill(); }); }
    if (id === 'gold') { star(c, 600, 700, 70, 5, .5, '#fff3b8', '#7a4b00'); }
  }
  function draw(canvas, id, shots) {
    canvas.width = W; canvas.height = H; var c = canvas.getContext('2d');
    DRAW[id](c);
    var edge = { base: '#fffdf2', card: '#fffdf2', comic: INK, winter: '#fff', gold: '#7a4b00' }[id];
    SLOT.forEach(function (s, i) {
      c.fillStyle = edge; c.fillRect(s[0] - 9, s[1] - 9, CW + 18, CH + 18);
      if (shots && shots[i]) c.drawImage(shots[i], s[0], s[1], CW, CH); else { c.fillStyle = '#c7d3e2'; c.fillRect(s[0], s[1], CW, CH); text(c, String(i + 1), s[0] + CW / 2, s[1] + CH / 2, 150, '#fff'); }
    });
    top(c, id);
  }
  function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
  function filter(src, kind) {
    var o = document.createElement('canvas'); o.width = CW; o.height = CH; var c = o.getContext('2d'); c.drawImage(src, 0, 0, CW, CH);
    if (kind === 'none') return o;
    var im = c.getImageData(0, 0, CW, CH), d = im.data, i, n = CW * CH, g;
    if (kind === 'bright') for (i = 0; i < d.length; i += 4) for (var k = 0; k < 3; k++) d[i + k] = clamp(255 * Math.pow(d[i + k] / 255, .78) + (k === 0 ? 6 : k === 2 ? 3 : 0));
    if (kind === 'mono') for (i = 0; i < d.length; i += 4) { g = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = d[i + 1] = d[i + 2] = clamp((g - 128) * 1.18 + 136); }
    if (kind === 'toon') {
      c.globalAlpha = .5; c.drawImage(o, -1, 0); c.drawImage(o, 1, 1); c.globalAlpha = 1; im = c.getImageData(0, 0, CW, CH); d = im.data;   // 살짝 부드럽게
      var L = new Float32Array(n); for (i = 0; i < n; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
      for (i = 0; i < n; i++) {
        var x = i % CW, y = i / CW | 0, e = 0, p = i * 4;
        if (x && y && x < CW - 1 && y < CH - 1) e = Math.abs(L[i - 1] - L[i + 1]) + Math.abs(L[i - CW] - L[i + CW]);
        g = L[i]; var lit = (Math.round((g * 1.08 + 8) / 36) * 36) / Math.max(g, 12);   // 색은 두고 밝기만 단계로 나눔
        for (k = 0; k < 3; k++) { var v = g + (d[p + k] - g) * 1.45; v *= lit; d[p + k] = e > 42 ? 28 : clamp(v); }
      }
    }
    c.putImageData(im, 0, 0); return o;
  }
  // 글꼴 조각은 글자별로 받아지므로, 프레임에 쓰는 글자를 모두 먼저 받아 둡니다(최대 5초만 기다림)
  var CHARS = '!.0123456789강가개건겨경계골공광구기네년는늘다두드라리마막만모미볼부선성션수슛스승시아안야에역오올우울웃워윈의이장전정제즈즌지츠카컷쾅크타탐터트팀판패포표합화';
  var ready = Promise.race([document.fonts ? document.fonts.load('40px "Black Han Sans"', CHARS).catch(function () {}) : Promise.resolve(), new Promise(function (r) { setTimeout(r, 5000); })]);
  return { ready: ready, LIST: LIST, draw: draw, filter: filter, CW: CW, CH: CH };
})();
