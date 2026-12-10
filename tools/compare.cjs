// 旧版（legacy/index.html）と新版（dist/セキスペ過去問.html）の中身と動きを比べる
// 使い方: NODE_PATH=$(npm root -g) node tools/compare.cjs
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OLD = 'file://' + ROOT + '/legacy/index.html';
const NEW = 'file://' + ROOT + '/dist/セキスペ過去問.html';
const T = (s) => String(s || '').replace(/\s+/g, ' ').trim();

async function a2(p, url, ids) {
  const out = {};
  await p.goto(url + '#notes');
  await p.waitForTimeout(200);
  out.toc = T(await p.evaluate(() => [...document.querySelectorAll('#toc summary')].map((x) => x.textContent).join('|')));
  out.score0 = T(await p.locator('#ascoreT').textContent());
  for (const id of ids) {
    await p.evaluate((i) => (location.hash = i), id);
    await p.waitForTimeout(30);
    const r = await p.evaluate((i) => {
      const s = document.getElementById(i);
      const h = s.querySelector('details.hint');
      h.open = true;
      const t = (e) => (e ? e.innerText : '');
      return {
        src: t(s.querySelector('.src')),
        q: t(s.querySelector('.q')),
        hint: t(h),
        ch: [...s.querySelectorAll('.pq [data-c]')].map((e) => e.dataset.c + ':' + e.innerText).join('|'),
        a: s.querySelector('.expanel').dataset.a,
        prev: [...document.querySelectorAll('#exView>.exbar .prevQ')].map((b) => b.disabled + ':' + b.hidden).join(),
        next: [...document.querySelectorAll('#exView>.exbar .nextQ')].map((b) => b.disabled + ':' + b.hidden).join(),
      };
    }, id);
    // 不正解を選ぶ → 正解を選び直す
    const wrong = await p.evaluate((i) => {
      const s = document.getElementById(i);
      const a = s.querySelector('.expanel').dataset.a;
      return [...s.querySelectorAll('.pq [data-c]')].map((e) => e.dataset.c).find((c) => c !== a);
    }, id);
    await p.locator(`#${id} .pq [data-c="${wrong}"]`).first().click();
    r.resNg = T(await p.locator(`#${id} .res`).innerText());
    r.marksNg = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .pq [data-c]')].map((e) => e.className.replace(/\s+/g, '')).join(','), id);
    await p.locator(`#${id} .pq [data-c="${r.a}"]`).first().click();
    r.resOk = T(await p.locator(`#${id} .res`).innerText());
    r.body = T(await p.evaluate((i) => {
      const b = document.querySelector('#' + i + ' .pbody').cloneNode(true);
      b.querySelectorAll('.res,.retry,.exnavb,.pclose').forEach((e) => e.remove());
      return b.textContent;
    }, id));
    r.botNav = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .exnavb button')].map((b) => b.disabled).join(), id);
    // 同じ選択肢をもう一度押すと解答前に戻る
    await p.locator(`#${id} .pq [data-c="${r.a}"]`).first().click();
    r.reset = await p.evaluate((i) => document.querySelector('#' + i + ' .pbody').hidden, id);
    out[id] = r;
  }
  out.score1 = T(await p.locator('#ascoreT').textContent());
  return out;
}

async function bb(p, url, ids) {
  const out = {};
  await p.goto(url + '#b');
  await p.waitForTimeout(200);
  out.toc = T(await p.evaluate(() => document.querySelector('#btoc').innerText));
  for (const id of ids) {
    await p.evaluate((i) => (location.hash = i), id);
    await p.waitForTimeout(60);
    const r = {};
    r.head = T(await p.locator(`#${id} .bhd`).innerText());
    r.nav = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .bnav button')].map((b) => b.disabled).join(), id);
    r.txt = T(await p.evaluate((i) => document.querySelector('#' + i + ' .btxt').textContent, id));
    r.panel = T(await p.evaluate((i) => document.querySelector('#' + i + ' .bcont').textContent, id));
    // 選択式は正解を、記述は空のまま入れて採点
    const items = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .bi')].map((e) => ({ k: e.dataset.k, tag: e.querySelector('.bin').tagName })), id);
    for (const [n, it] of items.entries()) {
      const loc = p.locator(`#${id} .bi`).nth(n).locator('.bin');
      if (it.tag === 'SELECT') {
        const opts = await loc.locator('option').allTextContents();
        await loc.selectOption({ label: opts[Math.min(1, opts.length - 1)] });
      } else if (n % 3 === 0) await loc.fill('テスト' + n);
    }
    r.prog = T(await p.locator(`#${id} .bprog`).innerText());
    await p.locator(`#${id} .bgrade`).click();
    await p.waitForTimeout(30);
    r.score = T(await p.locator(`#${id} .bscore`).innerText());
    r.got = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .bi')].map((e) => (e.classList.contains('got') ? 1 : 0)).join(''), id);
    r.you = T(await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .byou')].map((e) => e.textContent).join('|'), id));
    r.exp = T(await p.evaluate((i) => document.querySelector('#' + i + ' .bexp').textContent, id));
    r.tabs = await p.evaluate((i) => !document.querySelector('#' + i + ' .btabs').hidden && !document.querySelector('#' + i + ' .bexp').hidden, id);
    r.sum = T(await p.evaluate((i) => document.querySelector('#' + i + ' .bsum').textContent, id));
    r.xids = await p.evaluate((i) => [...document.querySelectorAll('#' + i + ' .xi')].map((e) => e.id).join(), id);
    await p.locator(`#${id} .bretry`).click();
    r.afterRetry = T(await p.locator(`#${id} .bprog`).innerText());
    out[id] = r;
  }
  return out;
}

async function cards(p, url, n) {
  await p.goto(url + '#cards');
  await p.waitForTimeout(200);
  const out = { cats: await p.locator('#cat option').allTextContents(), list: [] };
  for (let k = 0; k < n; k++) {
    const front = T(await p.locator('#card').innerText());
    await p.locator('#card').click();
    const back = T(await p.locator('#card').innerText());
    const link = await p.evaluate(() => (document.querySelector('#card a') || {}).getAttribute?.('href') || '');
    await p.locator('#card').click();
    out.list.push([T(await p.locator('#cnt').innerText()), front, back, link]);
    await p.locator('#next').click();
  }
  await p.locator('#ok').click();
  await p.selectOption('#mode', 'done');
  out.done = T(await p.locator('#cnt').innerText());
  await p.locator('#idx').click();
  out.ix = T(await p.evaluate(() => document.querySelector('#index').innerText));
  return out;
}

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const run = async (url) => {
    const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
    p.on('pageerror', (e) => errs.push(url.slice(-20) + ' ' + e));
    await p.goto(url);
    const ids = await p.evaluate(() => (window.__A2IDS = null));
    const r = {};
    r.a2 = await a2(p, url, A2IDS);
    r.b = await bb(p, url, BIDS);
    r.cards = await cards(p, url, 590);
    await p.close();
    return r;
  };
  // 比べる問題の一覧は旧版から取る
  const p0 = await b.newPage();
  await p0.goto(OLD);
  global.A2IDS = await p0.evaluate(() => [...document.querySelectorAll('section.ex')].map((s) => s.id));
  global.BIDS = await p0.evaluate(() => [...document.querySelectorAll('section.bq')].map((s) => s.id));
  await p0.close();
  const o = await run(OLD);
  const nn = await run(NEW);
  const diffs = [];
  const cmp = (a, c, pathName) => {
    if (typeof a === 'object' && a && typeof c === 'object' && c) {
      for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) cmp(a[k], c[k], pathName + '.' + k);
    } else if (JSON.stringify(a) !== JSON.stringify(c)) diffs.push([pathName, String(a).slice(0, 160), String(c).slice(0, 160)]);
  };
  cmp(o, nn, '');
  console.log('A-Ⅱ', A2IDS.length, '問 / B', BIDS.length, '問 / カード', o.cards.list.length, '枚');
  console.log('差分', diffs.length, '件');
  const kinds = {};
  for (const d of diffs) { const k = d[0].replace(/\.(ex|b)-[^.]+/, '.*'); (kinds[k] = kinds[k] || []).push(d); }
  for (const [k, v] of Object.entries(kinds)) { console.log(k, v.length + '件'); console.log('   旧:', v[0][1]); console.log('   新:', v[0][2]); }
  console.log('errors', errs);
  await b.close();
})();
