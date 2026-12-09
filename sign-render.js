/* 전자서명 그림 만들기 — 고객 화면(s.html)과 대시보드(app.js)가 같이 씀 (2026-12-09, migration 090)
 * 서명본 = 요청 때 저장한 문서 그림(original.jpg) + 고객 서명(signature.png)을 '확인 서명' 칸에 얹고
 *          아래에 서명 정보 띠를 붙인 그림. 원본·서명은 서버에 따로 있고 지문(SHA-256)으로 대조함
 * KlpSign.compose(docImg, sigImg, box, meta) → canvas
 * KlpSign.certificate(meta, sigImg)           → canvas (A4 '전자서명 확인서')
 */
(function () {
  var FONT = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

  function loadImage(src) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () { ok(im); };
      im.onerror = function () { no(new Error('그림을 불러오지 못했습니다')); };
      im.src = src;
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function kst(iso) {
    if (!iso) return '';
    var d = new Date(new Date(iso).getTime() + 9 * 3600 * 1000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }
  function code(hash) { var h = String(hash || '').toUpperCase(); return h ? h.slice(0, 4) + '-' + h.slice(4, 8) + '-' + h.slice(8, 12) : ''; }

  function compose(docImg, sigImg, box, meta) {
    meta = meta || {};
    var W = docImg.naturalWidth || docImg.width, H = docImg.naturalHeight || docImg.height;
    var strip = Math.round(W * 0.034);
    var c = document.createElement('canvas');
    c.width = W; c.height = H + strip;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(docImg, 0, 0, W, H);

    if (sigImg && box && box.w) {
      // 서명 칸(밑줄) 가운데에, 밑줄 위로 올라오게. 칸이 작아서 조금 넉넉하게 그림
      var bx = box.x * W, by = box.y * H, bw = box.w * W, bh = box.h * H;
      // 실제 손서명처럼 밑줄에 살짝 걸치게 (밑줄 = 칸 맨 아래)
      var maxW = bw * 1.6, maxH = bh * 2.3;
      var sw = sigImg.naturalWidth || sigImg.width, sh = sigImg.naturalHeight || sigImg.height;
      var k = Math.min(maxW / sw, maxH / sh);
      var dw = sw * k, dh = sh * k;
      var cx = bx + bw / 2, bottom = by + bh + Math.min(dh * 0.18, bh * 0.45);
      var dx = Math.max(0, Math.min(W - dw, cx - dw / 2)), dy = Math.max(0, bottom - dh);
      g.drawImage(sigImg, dx, dy, dw, dh);
    }

    // 아래 서명 정보 띠
    g.fillStyle = '#F2F5F9'; g.fillRect(0, H, W, strip);
    g.fillStyle = '#1F85FF'; g.fillRect(0, H, Math.round(W * 0.006), strip);
    g.textBaseline = 'middle';
    var fs = Math.round(strip * 0.4);
    g.font = '700 ' + fs + 'px ' + FONT; g.fillStyle = '#1F2937';
    var x = Math.round(W * 0.022), y = H + strip / 2;
    var head = '✔ 전자서명 완료';
    g.fillText(head, x, y);
    x += g.measureText(head).width + fs;
    g.font = '500 ' + fs + 'px ' + FONT; g.fillStyle = '#4B5563';
    var parts = ['서명자 ' + (meta.signer || ''), kst(meta.signedAt) + ' (KST)', '문서 ' + (meta.docNumber || '')];
    if (meta.docHash) parts.push('확인코드 ' + code(meta.docHash));
    g.fillText(parts.join('  ·  '), x, y);
    return c;
  }

  // A4 세로(1240×1754) 전자서명 확인서 — PDF 2쪽째
  function certificate(meta, sigImg) {
    meta = meta || {};
    var W = 1240, H = 1754, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    var L = 110, R = W - 110, y = 150;
    g.fillStyle = '#9CA3AF'; g.font = '600 20px ' + FONT; g.textBaseline = 'alphabetic';
    g.fillText('E-SIGNATURE CERTIFICATE', L, y);
    y += 58; g.fillStyle = '#111827'; g.font = '800 46px ' + FONT; g.fillText('전자서명 확인서', L, y);
    y += 26; g.fillStyle = '#1F85FF'; g.fillRect(L, y, R - L, 4);
    y += 56;
    g.fillStyle = '#4B5563'; g.font = '400 22px ' + FONT;
    g.fillText('아래 문서는 받는 분이 링크에서 직접 확인하고 전자서명한 것입니다.', L, y);
    y += 34;
    g.fillText('문서 지문(SHA-256)이 같으면 서명한 뒤 문서가 바뀌지 않았다는 뜻입니다.', L, y);
    y += 50;

    var rows = [
      ['문서', meta.title || ''], ['문서번호', meta.docNumber || ''], ['받는 곳', meta.client || ''],
      ['보낸 사람', 'KLP KOREA ' + (meta.createdBy || '')], ['서명 요청', kst(meta.createdAt) + ' (KST)'],
      ['처음 열람', meta.viewedAt ? kst(meta.viewedAt) + ' (KST)' : '-'],
      ['서명자', meta.signer || ''], ['서명 방법', ({ draw: '직접 그림', stamp: '도장 이미지', type: '이름 입력' })[meta.method] || ''],
      ['서명 시각', kst(meta.signedAt) + ' (KST)'], ['접속 IP', meta.ip || '기록 안 됨 (서버 구성상)'], ['접속 기기', meta.ua || '-'],
      ['문서 지문', meta.docHash || ''], ['서명 지문', meta.sigHash || '']
    ];
    var rowH = 62;
    rows.forEach(function (r, i) {
      if (i % 2 === 0) { g.fillStyle = '#F7F8FA'; g.fillRect(L, y, R - L, rowH); }
      g.fillStyle = '#6B7280'; g.font = '600 21px ' + FONT; g.textBaseline = 'middle';
      g.fillText(r[0], L + 22, y + rowH / 2);
      var v = String(r[1]), fs = r[0].indexOf('지문') >= 0 || r[0] === '접속 기기' ? 17 : 22;
      g.fillStyle = '#111827'; g.font = '500 ' + fs + 'px ' + FONT;
      while (v.length > 4 && g.measureText(v).width > R - L - 240) v = v.slice(0, -2);
      if (v !== String(r[1])) v += '…';
      g.fillText(v, L + 210, y + rowH / 2);
      y += rowH;
    });
    g.strokeStyle = '#E5E7EB'; g.lineWidth = 2; g.strokeRect(L, y - rowH * rows.length, R - L, rowH * rows.length);

    y += 60;
    g.fillStyle = '#6B7280'; g.font = '600 21px ' + FONT; g.textBaseline = 'alphabetic';
    g.fillText('서명', L, y);
    y += 16;
    g.strokeStyle = '#D1D5DB'; g.strokeRect(L, y, 460, 200);
    if (sigImg) {
      var sw = sigImg.naturalWidth || sigImg.width, sh = sigImg.naturalHeight || sigImg.height;
      var k = Math.min(420 / sw, 170 / sh), dw = sw * k, dh = sh * k;
      g.drawImage(sigImg, L + (460 - dw) / 2, y + (200 - dh) / 2, dw, dh);
    }
    g.fillStyle = '#9CA3AF'; g.font = '400 18px ' + FONT;
    g.fillText('케이엘피코리아 · klpkorea.co.kr · 발급 ' + kst(new Date().toISOString()) + ' (KST)', L, H - 90);
    return c;
  }

  window.KlpSign = { loadImage: loadImage, compose: compose, certificate: certificate, kst: kst, code: code };
})();
