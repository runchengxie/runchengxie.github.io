import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { startPreview } from './preview.mjs';
import { sample } from './sample.js';

const { origin, close } = await startPreview();
const screenshots = process.env.SCREENSHOT_DIR;
let browser;

async function open(options, query = '', prepare) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('request', (request) => { if (new URL(request.url()).origin !== origin && !request.url().startsWith('data:')) problems.push(request.url()); });
  if (prepare) await page.addInitScript(prepare);
  await page.goto(`${origin}/${query}`);
  return { context, page, problems };
}

const selectedEdge = (page) => page.locator('.edge.selected').getAttribute('data-relation');
const background = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const capture = (page, name) => screenshots && page.screenshot({ path: path.join(screenshots, `${name}.png`), fullPage: true });

try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  console.log(`Chromium ${browser.version()}`);

  assert.equal(sample.synthetic, true);
  assert(sample.relations.every(({ source }) => source.startsWith('SYN-')));

  for (const width of [320, 390, 768, 1440]) for (const colorScheme of ['light', 'dark']) for (const lang of ['en', 'zh']) {
    const name = `${lang}-${width}-${colorScheme}`;
    const { context, page, problems } = await open({ viewport: { width, height: 900 }, colorScheme }, `?lang=${lang}`);
    assert.equal(await page.locator('html').getAttribute('lang'), lang === 'zh' ? 'zh-CN' : 'en');
    const label = lang === 'zh' ? '合成样例' : 'Synthetic sample';
    assert((await page.title()).startsWith(label));
    assert((await page.locator('.notice').innerText()).startsWith(label));
    assert((await page.locator('figcaption').innerText()).startsWith(label));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} overflows`);
    assert.equal(await background(page), colorScheme === 'dark' ? 'rgb(33, 27, 24)' : 'rgb(245, 242, 234)');
    assert(await page.locator('label').evaluateAll((nodes) => nodes.every((node) => node.getBoundingClientRect().height >= 44)), `${name} small targets`);
    assert.equal(await page.locator('.edge').count(), sample.relations.length);
    await capture(page, name);
    assert.deepEqual(problems, []);
    await context.close();
  }
  console.log('PASS languages, themes, widths, synthetic labels');

  {
    const { context, page, problems } = await open({ viewport: { width: 1440, height: 900 } }, '?lang=en');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-language')), true);
    await page.keyboard.press('Tab');
    for (const [index, relation] of sample.relations.entries()) {
      if (index) await page.keyboard.press('ArrowDown');
      assert.equal(await page.evaluate(() => document.activeElement.value), relation.id);
      assert.equal(await selectedEdge(page), relation.id);
      assert.deepEqual(await page.locator('.company.selected').evaluateAll((nodes) => nodes.map((node) => node.dataset.company).sort()), [relation.supplier, relation.buyer].sort());
      const evidence = page.locator('dl:visible');
      assert.equal(await evidence.count(), 1);
      const value = await evidence.innerText();
      const mark = (point) => point === null ? 'not stated' : `T${point}`;
      assert(value.includes(relation.source));
      assert(value.includes(`${mark(relation.from)} to ${mark(relation.to)}`));
      assert.equal(await evidence.getAttribute('id'), await page.locator('input:checked').getAttribute('aria-describedby'));
      assert.notEqual(await page.locator('li:has(:focus-visible)').evaluate((node) => getComputedStyle(node).outlineStyle), 'none');
    }
    await page.keyboard.press('ArrowDown');
    assert.equal(await selectedEdge(page), 'r1');
    await page.keyboard.press('ArrowUp');
    assert.equal(await selectedEdge(page), 'r6');
    assert.deepEqual(await page.locator('label small').allInnerTexts(), ['In range', 'Validity incomplete', 'Ended', 'In range', 'Validity incomplete', 'In range']);
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await page.waitForURL(/lang=zh/);
    assert.equal(await selectedEdge(page), 'r6');
    await page.goto(`${origin}/?lang=xx&relation=missing`);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.equal(await selectedEdge(page), 'r1');
    assert.deepEqual(problems, []);
    await context.close();
    console.log('PASS keyboard selection, evidence, language switch, invalid query');
  }

  {
    const { context, page, problems } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, '?lang=zh');
    for (const { id } of sample.relations) {
      await page.locator(`[data-relation="${id}"] circle`).tap();
      assert.equal(await selectedEdge(page), id);
      const row = await page.locator('li:has(:checked)').boundingBox();
      assert(row.y >= -1 && row.y + row.height <= 845, `${id} evidence is offscreen`);
    }
    assert.deepEqual(problems, []);
    await context.close();
    console.log('PASS touch selection');
  }

  for (const reducedMotion of ['reduce', 'no-preference']) {
    const { context, page } = await open({ reducedMotion });
    const duration = await page.locator('.edge .line').first().evaluate((node) => getComputedStyle(node).transitionDuration);
    assert.equal(duration, reducedMotion === 'reduce' ? '0s' : '0.16s');
    await page.locator('input').nth(3).check();
    if (reducedMotion === 'reduce') assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    await context.close();
  }
  console.log('PASS reduced motion');

  {
    const { context, page, problems } = await open({ colorScheme: 'dark' }, '?lang=zh&relation=r3');
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    assert.equal(await background(page), 'rgb(255, 255, 255)');
    assert.equal(await page.locator('dl:visible').count(), sample.relations.length);
    assert(await page.locator('.notice').isVisible());
    assert.equal(await page.locator('input:visible, nav:visible').count(), 0);
    const pdf = await page.pdf({ format: 'A4', path: screenshots && path.join(screenshots, 'print-zh.pdf') });
    assert(pdf.length > 0);
    await capture(page, 'print-zh');
    assert.deepEqual(problems, []);
    await context.close();
    console.log('PASS print');
  }

  {
    const { context, page, problems } = await open({}, '?lang=en', () => {
      window.webglRequests = 0;
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/webgl/.test(type)) { window.webglRequests += 1; return null; }
        return original.call(this, type, ...rest);
      };
    });
    await page.locator('input').nth(1).check();
    assert.equal(await selectedEdge(page), 'r2');
    assert.equal(await page.locator('canvas').count(), 0);
    assert.equal(await page.evaluate(() => window.webglRequests), 0);
    assert.deepEqual(problems, []);
    await context.close();
    console.log('PASS WebGL unavailable');
  }

  {
    const { context, page } = await open({ javaScriptEnabled: false });
    assert.equal(await page.locator('noscript p:visible').count(), 2);
    assert.equal(await page.locator('main').isVisible(), false);
    await context.close();
    console.log('PASS no-JavaScript notice (the map itself is unavailable)');
  }
} finally {
  await browser?.close();
  await close();
}
