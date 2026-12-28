/* 선수카드 캐릭터 6종. 그림은 모두 이 파일에서 직접 그립니다. */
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
    { name: '번개', kind: '여우', fur: '#ff8f3f', deep: '#e86a1e', cap: '#2b50e0', cap2: '#1a34a8',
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
      face: both(p('M120 116Q102 98 78 106Q54 118 60 148Q70 178 120 181z', '#fff')) + p('M103 148Q120 138 137 148Q132 164 120 166Q108 164 103 148z', '#ffab2e') + l('M106 150Q120 156 134 150', 3, '#d97b00'), eyes: eye(88, 134) + eye(152, 134) }
  ];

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
      p('M120 62C170 62 200 94 200 132C200 170 166 188 120 188C74 188 40 170 40 132C40 94 70 62 120 62z', h.fur) + p('M196 112Q208 180 134 188Q188 172 184 108z', h.deep, 'opacity=".55"') +
      h.face + e(62, 154, 11, 7, '#ff7f8f', 'opacity=".5"') + e(178, 154, 11, 7, '#ff7f8f', 'opacity=".5"') + h.eyes +
      // 모자
      p('M46 110Q46 44 120 42Q194 44 194 110Q120 78 46 110z', h.cap) + p('M150 46Q194 58 194 110Q180 103 166 99Q170 66 150 46z', h.cap2, 'opacity=".55"') + l('M120 44V88', 2.5, h.cap2) + e(120, 42, 8, 5, h.cap2) +
      p('M50 108Q120 74 190 108Q186 124 168 118Q120 102 72 118Q54 124 50 108z', h.cap2) + l('M62 108Q120 82 178 108', 3, 'rgba(255,255,255,.35)') +
      p('M120 53l5 10 11 1.500-8 7.500 2 11-10-5-10 5 2-11-8-7.500 11-1.500z', '#fff') +
      // 앞발
      e(74, 226, 17, 15, h.kind === '판다' ? '#2a2f57' : h.fur) + e(70, 221, 5, 4, '#fff', 'opacity=".25"') + '</svg>';
  }
  window.HEROES = { LIST: LIST, svg: svg };
})();
