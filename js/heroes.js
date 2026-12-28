/* 선수카드 캐릭터 10종. 그림은 모두 이 파일에서 직접 그립니다. */
(function () {
  var INK = '#1b2150';
  function e(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + (x || '') + '/>'; }
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '" ' + (x || '') + '/>'; }
  function l(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function both(s) { return s + '<g transform="translate(240 0) scale(-1 1)">' + s + '</g>'; }
  function eye(x, y) { return e(x, y, 10, 12.5, INK) + e(x + 3.5, y - 5, 4, 4.6, '#fff') + e(x - 3.5, y + 5, 2, 2.3, '#fff', 'opacity=".85"'); }
  var wink = function (x, y) { return l('M' + (x - 11) + ' ' + (y + 2) + 'Q' + x + ' ' + (y - 10) + ' ' + (x + 11) + ' ' + (y + 2), 5); };
  function nose(y, c) { return p('M111 ' + y + 'Q120 ' + (y - 4) + ' 129 ' + y + 'Q127 ' + (y + 9) + ' 120 ' + (y + 10) + 'Q113 ' + (y + 9) + ' 111 ' + y + 'z', c || INK); }
  function grin(y) { return p('M104 ' + y + 'Q120 ' + (y + 5) + ' 136 ' + y + 'Q134 ' + (y + 19) + ' 120 ' + (y + 19) + 'Q106 ' + (y + 19) + ' 104 ' + y + 'z', '#8f1f3a') + p('M111 ' + (y + 14) + 'Q120 ' + (y + 7) + ' 129 ' + (y + 14) + 'Q126 ' + (y + 19) + ' 120 ' + (y + 19) + 'Q114 ' + (y + 19) + ' 111 ' + (y + 14) + 'z', '#ff8a94'); }
  function smile(y) { return l('M108 ' + y + 'Q114 ' + (y + 8) + ' 120 ' + y + 'Q126 ' + (y + 8) + ' 132 ' + y, 4); }

  var LIST = [
    { name: '명문', kind: '여우', fur: '#ff8f3f', deep: '#e86a1e', cap: '#2b50e0', cap2: '#1a34a8',
      ears: both(p('M58 100Q38 40 56 22Q84 32 106 66z', '#ff8f3f') + p('M62 82Q52 50 60 38Q76 46 90 66z', '#5b2a33')),
      face: both(p('M46 128Q74 126 98 146Q112 158 120 178Q76 188 54 158Q46 144 46 128z', '#fff6ea')) + nose(146) + grin(161), eyes: eye(86, 132) + eye(154, 132) },
    { name: '치즈', kind: '고양이', fur: '#ffd37a', deep: '#f0a93c', cap: '#f0453a', cap2: '#b82424',
      ears: both(p('M54 104Q44 50 56 34Q82 42 104 66z', '#ffd37a') + p('M62 80Q58 56 63 48Q78 54 90 68z', '#ff9d9d')),
      face: both(l('M46 136l16 3M47 151l15-1', 5, '#f0a93c')) + e(120, 158, 27, 17, '#fff8e8') + nose(147, '#f0697a') + smile(160), eyes: eye(86, 133) + wink(154, 134) },
    { name: '모찌', kind: '토끼', fur: '#ffffff', deep: '#dfe5fb', cap: '#ff7fa8', cap2: '#d94f80',
      ears: both('<g transform="rotate(-9 82 60)">' + e(82, 38, 18, 44, '#fff') + e(82, 40, 9, 32, '#ffb9cb') + '</g>'),
      face: nose(147, '#ff7f9c') + smile(160) + p('M114 166h12v8q0 3-3 3h-6q-3 0-3-3z', '#fff', 'stroke="#c4cdf0" stroke-width="2"'), eyes: eye(86, 134) + eye(154, 134) },
    { name: '두리', kind: '곰', fur: '#b0744a', deep: '#8d5633', cap: '#ffc42e', cap2: '#dd9500',
      ears: both(e(58, 76, 23, 23, '#b0744a') + e(58, 77, 12, 12, '#f0bd8c')),
      face: e(120, 157, 32, 22, '#f3cfa5') + nose(144) + grin(159), eyes: eye(84, 133) + eye(156, 133) },
    { name: '만두', kind: '판다', fur: '#ffffff', deep: '#dfe5fb', cap: '#1fae72', cap2: '#0f7d4e',
      ears: both(e(58, 74, 23, 23, '#2a2f57')),
      face: '<g>' + e(84, 135, 20, 23, '#2a2f57', 'transform="rotate(24 84 135)"') + e(156, 135, 20, 23, '#2a2f57', 'transform="rotate(-24 156 135)"') + '</g>' + nose(150) + smile(163),
      eyes: e(87, 133, 9, 11, '#fff') + e(88, 134, 6.5, 8.5, INK) + e(91, 130, 3, 3.3, '#fff') + e(153, 133, 9, 11, '#fff') + e(152, 134, 6.5, 8.5, INK) + e(155, 130, 3, 3.3, '#fff') },
    { name: '빙수', kind: '펭귄', fur: '#34509c', deep: '#243a7c', cap: '#24c3e6', cap2: '#0d8fb4',
      ears: '',
      face: both(p('M120 116Q102 98 78 106Q54 118 60 148Q70 178 120 181z', '#fff')) + p('M103 148Q120 138 137 148Q132 164 120 166Q108 164 103 148z', '#ffab2e') + l('M106 150Q120 156 134 150', 3, '#d97b00'), eyes: eye(88, 134) + eye(152, 134) },
    { name: '레오', kind: '사자', fur: '#ffc65c', deep: '#ef9f2e', cap: '#7b4ce2', cap2: '#5630b3',
      ears: Array.from({ length: 16 }, function (_, i) { var a = i * Math.PI / 8; return e((120 + Math.cos(a) * 80).toFixed(1), (128 + Math.sin(a) * 60).toFixed(1), 25, 25, i % 2 ? '#b9551c' : '#d06a26'); }).join('') + both(e(54, 72, 19, 19, '#ffc65c') + e(54, 73, 10, 10, '#e8873c')),
      face: e(120, 159, 32, 20, '#fff3da') + nose(146, '#7a3517') + grin(161), eyes: eye(86, 133) + eye(154, 133) },
    { name: '태호', kind: '호랑이', fur: '#ffa23a', deep: '#ea7d17', cap: '#303a72', cap2: '#1b2150',
      ears: both(e(58, 74, 22, 22, '#ffa23a') + e(58, 75, 12, 12, '#fff3e2')),
      face: both(p('M46 146Q74 140 96 150Q112 156 120 178Q74 188 54 160Q47 150 46 146z', '#fff6ea') + p('M41 122Q56 122 66 129Q54 131 40 130zM41 139Q55 138 64 143Q54 147 43 147zM49 157Q60 153 69 156Q62 163 54 165z', INK)) + nose(147, '#f0697a') + grin(162), eyes: eye(88, 133) + eye(152, 133) },
    { name: '라쿤', kind: '너구리', fur: '#a9afc4', deep: '#858ca6', cap: '#ff7434', cap2: '#d34c10',
      ears: both(p('M50 100Q38 54 54 40Q82 48 100 70z', '#6d7492') + p('M58 80Q52 60 60 52Q74 58 86 72z', '#eef0f8')),
      face: both(p('M48 118Q78 106 114 124L112 134Q100 156 66 156Q48 150 44 138z', '#fff') + p('M50 128Q76 112 108 130Q104 150 72 153Q50 152 46 142z', '#3a4064')) + e(120, 161, 27, 18, '#fff') + nose(149) + smile(162),
      eyes: e(87, 134, 10, 12, '#fff') + e(88, 135, 7, 9, INK) + e(91, 131, 3.2, 3.6, '#fff') + e(153, 134, 10, 12, '#fff') + e(152, 135, 7, 9, INK) + e(155, 131, 3.2, 3.6, '#fff') },
    { name: '포포', kind: '백곰', fur: '#eef5ff', deep: '#c6d8f3', cap: '#93d43a', cap2: '#5a9a12',
      ears: both(e(58, 75, 22, 22, '#eef5ff') + e(58, 76, 12, 12, '#b9cff0')),
      face: e(120, 157, 31, 21, '#fff') + nose(144) + smile(158), eyes: wink(86, 135) + wink(154, 135) }
  ];

  function head(h) {
    return p('M120 62C170 62 200 94 200 132C200 170 166 188 120 188C74 188 40 170 40 132C40 94 70 62 120 62z', h.fur) + p('M196 112Q208 180 134 188Q188 172 184 108z', h.deep, 'opacity=".55"') +
      h.face + e(62, 154, 11, 7, '#ff7f8f', 'opacity=".5"') + e(178, 154, 11, 7, '#ff7f8f', 'opacity=".5"') + h.eyes +
      // 모자
      p('M46 110Q46 44 120 42Q194 44 194 110Q120 78 46 110z', h.cap) + p('M150 46Q194 58 194 110Q180 103 166 99Q170 66 150 46z', h.cap2, 'opacity=".55"') + l('M120 44V88', 2.5, h.cap2) + e(120, 42, 8, 5, h.cap2) +
      p('M50 108Q120 74 190 108Q186 124 168 118Q120 102 72 118Q54 124 50 108z', h.cap2) + l('M62 108Q120 82 178 108', 3, 'rgba(255,255,255,.35)') +
      p('M120 53l5 10 11 1.500-8 7.500 2 11-10-5-10 5 2-11-8-7.500 11-1.500z', '#fff');
  }
  /** n: 등번호 글자 (없으면 별) */
  function svg(i, n) {
    var h = LIST[i] || LIST[0];
    return '<svg class="hero-pic" viewBox="0 0 240 240" role="img" aria-label="' + h.kind + ' 캐릭터 ' + h.name + '">' +
      // 방망이
      '<g transform="rotate(13 196 232)">' + p('M187 232L183 92Q184 70 196 70Q208 70 209 92L205 232z', '#e9b36c') + p('M196 70Q208 70 209 92L205 232H197z', '#cf8f45') + p('M187 214h18v16h-18z', INK) + '</g>' +
      h.ears +
      // 몸
      p('M50 244Q50 190 96 180H144Q190 190 190 244z', '#fff') + p('M144 180Q190 190 190 244H166Q170 204 138 184z', '#dfe6fb') + p('M50 244Q50 206 72 191L82 244z', h.cap) + p('M190 244Q190 206 168 191L158 244z', h.cap2) + l('M99 182Q120 204 141 182', 6, h.cap) +
      '<text x="120" y="234" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="40" fill="' + h.cap2 + '">' + (n || '★') + '</text>' +
      // 머리
      head(h) +
      // 앞발
      e(74, 226, 17, 15, h.kind === '판다' ? '#2a2f57' : h.fur) + e(70, 221, 5, 4, '#fff', 'opacity=".25"') + '</svg>';
  }
  /** 마운드의 투수. 팔, 다리를 따로 움직일 수 있게 묶음으로 나눕니다. */
  function pitcher(i) {
    var h = LIST[i], paw = h.kind === '판다' ? '#2a2f57' : h.fur;
    function leg(c, x) { return '<g class="' + c + '">' + l('M' + x + ' 116V148', 14, '#fff') + l('M' + x + ' 138V148', 14, h.cap2) + e(x, 155, 11, 6, INK) + '</g>'; }
    return '<svg class="pitcher" viewBox="0 0 120 170" aria-hidden="true">' + e(60, 160, 46, 8, 'rgba(8,20,50,.28)') + '<g class="p-all">' + leg('p-back', 51) + leg('p-front', 69) +
      p('M43 78H77L81 122H39z', '#fff') + p('M43 78H52L49 122H39zM77 78H68L71 122H81z', h.cap) + p('M39 117H81V123H39z', INK) +
      '<g class="p-glove">' + l('M75 86L90 108', 11, h.cap) + e(93, 113, 11, 11, '#9a5a2c') + e(91, 111, 5, 5, '#6f3d1a') + '</g>' +
      '<g transform="translate(14.4 8) scale(.38)">' + h.ears + head(h) + '</g>' +
      '<g class="p-arm">' + l('M45 86L34 104', 11, h.cap) + l('M35 102L30 114', 10, paw) + '<g class="p-ball">' + e(28, 118, 6, 6, '#fff') + l('M25 115Q28 118 25 121', 1.2, '#e8402f') + '</g></g></g></svg>';
  }
  window.HEROES = { LIST: LIST, svg: svg, pitcher: pitcher };
})();
