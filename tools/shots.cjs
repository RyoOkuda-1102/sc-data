// 旧版と新版の見た目を同じ操作で撮って比べる（画面ごとに、違う画素の割合を出す）
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || '/tmp/shots';
require('fs').mkdirSync(OUT, { recursive: true });
const RAW = process.argv[3] || 'ex-r5s-8';
const openPanel = async (p) => { if ((p.viewportSize().width) < 1100) { await p.locator('#b-r7a-1 .bhead').click(); await p.waitForTimeout(200); } };
const steps = [
  ['toc', '#notes', async (p) => { await p.locator('#toc summary').first().click(); }],
  ['q', '#ex-r6a-1', null],
  ['qans', '#ex-r6a-1', async (p) => { await p.locator('#ex-r6a-1 .pq [data-c="イ"]').click(); }],
  ['qtab', '#ex-r6a-7', async (p) => { await p.locator('#ex-r6a-7 .pq [data-c="ア"]').click(); }],
  ['qraw', '#' + RAW, async (p) => { await p.locator('#' + RAW + ' .pq [data-c]').first().click(); }],
  ['qhint', '#ex-r6a-1', async (p) => { await p.locator('#ex-r6a-1 details.hint summary').click(); }],
  ['btoc', '#b', null],
  ['bq', '#b-r7a-1', null],
  ['bgr', '#b-r7a-1', async (p) => { await openPanel(p); await p.locator('#b-r7a-1 .bgrade').click(); }],
  ['bgo', '#b-r7a-1', async (p) => { await openPanel(p); await p.locator('#b-r7a-1 .bgrade').click(); await p.locator('#b-r7a-1 .bgo').nth(2).click(); await p.waitForTimeout(1400); }],
  ['cards', '#cards', null],
  ['cback', '#cards', async (p) => { await p.locator('#card').click(); }],
  ['cix', '#cards', async (p) => { await p.locator('#idx').click(); await p.locator('.ix summary').first().click(); }],
];
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1400]) {
    for (const ver of ['legacy', 'dist']) {
      const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
      const p = await ctx.newPage();
      for (const [name, h, act] of steps) {
        await p.goto('file://' + ROOT + '/' + (ver === 'dist' ? 'dist/セキスペ過去問.html' : 'legacy/index.html') + h);
        await p.evaluate(() => localStorage.clear());
        await p.reload();
        await p.waitForTimeout(250);
        if (act) await act(p);
        await p.waitForTimeout(250);
        await p.screenshot({ path: `${OUT}/${name}_${w}_${ver}.png` });
      }
      await ctx.close();
    }
  }
  await b.close();
})();
