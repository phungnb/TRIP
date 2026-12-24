/* Kiểm mô hình ý định chạy thật trong Chromium. Từ gốc repo: (cd app && python3 -m http.server 8765 &); node tools/y-dinh-ml/thu-trinh-duyet.cjs
   Đạt khi in ra 2 dòng có "y" và không có dòng pageerror. Dòng 404 của tệp khác là bình thường. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const logs = []; p.on('console', m => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.BTAI && BTAI.yDinhML, null, { timeout: 30000 });
  await p.evaluate(() => BTAI.yDinhML.nap());
  const t0 = Date.now();
  await p.waitForFunction(() => { try { return BTAI.yDinhML && (BTAI.yDinhML.st ? true : true); } catch (e) { return false; } });
  let r = null;
  for (let i = 0; i < 120 && !r; i++) { r = await p.evaluate(() => BTAI.yDinhML.doan("ở quy nhơn đi kỳ co bằng cano hay đường bộ")); if (!r) await p.waitForTimeout(1000); }
  console.log('load+doan ms', Date.now() - t0, JSON.stringify(r));
  console.log(JSON.stringify(await p.evaluate(() => BTAI.yDinhML.doan("bị sứa đốt ở phú quốc phải làm sao"))));
  console.log(logs.filter(l => /error|y-dinh/i.test(l)).slice(0, 5).join('\n'));
  await b.close();
})();
