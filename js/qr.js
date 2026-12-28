/* QR 만들기 (바이트 방식, 오류 복원 M, 버전 1~15). 외부 파일을 쓰지 않습니다. */
window.QR = (function () {
  var ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], BLK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];
  function mul(a, b) { var z = 0; for (var i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (b >>> i & 1) * a; } return z; }
  function gen(n) { var r = Array(n).fill(0), root = 1; r[n - 1] = 1; for (var i = 0; i < n; i++) { for (var j = 0; j < n; j++) { r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function rem(data, g) { var r = Array(g.length).fill(0); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); g.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
  function raw(v) { var n = (16 * v + 128) * v + 64; if (v >= 2) { var a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; } return n; }
  function dataLen(v) { return (raw(v) >> 3) - ECC[v] * BLK[v]; }
  function align(v) { if (v === 1) return []; var n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (var p = v * 4 + 10; r.length < n; p -= step) r.splice(1, 0, p); return r; }

  function make(text) {
    var bytes = Array.from(new TextEncoder().encode(text)), v = 1;
    while (v <= 15 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataLen(v) * 8) v++;
    if (v > 15) throw new Error('주소가 너무 깁니다.');
    var bits = [], cap = dataLen(v) * 8;
    function put(x, n) { for (var i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
    var data = []; for (var i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    // 블록 나누기와 섞기
    var nb = BLK[v], el = ECC[v], total = raw(v) >> 3, shortN = nb - total % nb, sl = Math.floor(total / nb), g = gen(el), blocks = [], k = 0;
    for (i = 0; i < nb; i++) { var d = data.slice(k, k + sl - el + (i < shortN ? 0 : 1)); k += d.length; var e = rem(d, g); if (i < shortN) d.push(null); blocks.push(d.concat(e)); }
    var out = []; for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (b) { if (b[i] !== null) out.push(b[i]); });
    // 모양 그리기
    var N = v * 4 + 17, m = [], fn = [];
    for (i = 0; i < N; i++) { m.push(Array(N).fill(false)); fn.push(Array(N).fill(false)); }
    function set(x, y, on) { m[y][x] = !!on; fn[y][x] = true; }
    for (i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [N - 4, 3], [3, N - 4]].forEach(function (c) { for (var y = -4; y <= 4; y++) for (var x = -4; x <= 4; x++) { var q = Math.max(Math.abs(x), Math.abs(y)), X = c[0] + x, Y = c[1] + y; if (X >= 0 && X < N && Y >= 0 && Y < N) set(X, Y, q !== 2 && q !== 4); } });
    var al = align(v), L = al.length - 1;
    al.forEach(function (cx, a) { al.forEach(function (cy, b) { if (a === 0 && b === 0 || a === 0 && b === L || a === L && b === 0) return; for (var y = -2; y <= 2; y++) for (var x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }); });
    function format(mask) {
      var d = mask, r = d; for (var i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537;   // 복원 수준 M = 00
      var f = (d << 10 | r) ^ 0x5412, bit = function (i) { return f >>> i & 1; };
      for (i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i));
      for (i = 8; i < 15; i++) set(8, N - 15 + i, bit(i));
      set(8, N - 8, 1);
    }
    format(0);
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; var vb = v << 12 | r; for (i = 0; i < 18; i++) { var a = N - 11 + i % 3, b = Math.floor(i / 3); set(a, b, vb >>> i & 1); set(b, a, vb >>> i & 1); } }
    var n = 0;
    for (var right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (var vert = 0; vert < N; vert++) for (var j = 0; j < 2; j++) { var x = right - j, up = (right + 1 & 2) === 0, y = up ? N - 1 - vert : vert; if (!fn[y][x] && n < out.length * 8) { m[y][x] = !!(out[n >>> 3] >>> (7 - (n & 7)) & 1); n++; } } }
    var MASK = [function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (x, y) { return x * y % 2 + x * y % 3; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }];
    function flip(k) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!fn[y][x] && MASK[k](x, y) === 0) m[y][x] = !m[y][x]; }
    function penalty() {
      var p = 0, dark = 0, x, y;
      function line(get) { var s = ''; for (var i = 0; i < N; i++) s += get(i) ? 1 : 0; (s.match(/1{5,}|0{5,}/g) || []).forEach(function (r) { p += r.length - 2; }); for (i = 0; i + 11 <= N; i++) { var t = s.substr(i, 11); if (t === '10111010000' || t === '00001011101') p += 40; } }
      for (y = 0; y < N; y++) line(function (i) { return m[y][i]; });
      for (x = 0; x < N; x++) line(function (i) { return m[i][x]; });
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { if (m[y][x]) dark++; if (x < N - 1 && y < N - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3; }
      return p + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
    }
    var best = 0, low = Infinity;
    for (k = 0; k < 8; k++) { flip(k); format(k); var s = penalty(); if (s < low) { low = s; best = k; } flip(k); }
    flip(best); format(best);
    return m;
  }
  function svg(text) {
    var m = make(text), N = m.length, d = '';
    m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; }); });
    return '<svg class="qr" viewBox="0 0 ' + (N + 8) + ' ' + (N + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR 코드"><path fill="#fff" d="M0 0h' + (N + 8) + 'v' + (N + 8) + 'H0z"/><path fill="#000" d="' + d + '"/></svg>';
  }
  return { make: make, svg: svg };
})();
