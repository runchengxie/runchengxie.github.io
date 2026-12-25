import { chromium } from '@playwright/test';
import { startPreview } from './preview.mjs';
import { sample } from './sample.js';

// Chromium lab profile: 390px, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down, cold cache.
const runs = 5;
const { origin, close } = await startPreview();
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

async function measure(url, selector, fixture) {
  const results = [];
  for (let run = 0; run < runs; run += 1) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await context.route((target) => target.origin !== new URL(url).origin, (route) => route.abort());
    if (fixture) await page.route('**/sample.js', (route) => route.fulfill({ contentType: 'text/javascript', body: `export const sample=${JSON.stringify(fixture)}` }));
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0;
    session.on('Network.loadingFinished', ({ encodedDataLength }) => { bytes += encodedDataLength; });
    await page.goto(url);
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
    results.push(await page.evaluate(async ({ selector, bytes }) => {
      const result = {
        bytes,
        fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
        load: performance.getEntriesByType('navigation')[0].loadEventEnd,
        nodes: document.querySelectorAll('*').length,
      };
      const inputs = selector ? [...document.querySelectorAll(selector)] : [];
      if (inputs.length) {
        const times = [];
        for (let step = 1; step <= 10; step += 1) {
          await new Promise(requestAnimationFrame);
          const start = performance.now();
          inputs[step % inputs.length].click();
          document.body.getBoundingClientRect();
          times.push(performance.now() - start);
        }
        result.select = times.sort((a, b) => a - b)[5];
      }
      return result;
    }, { selector, bytes }));
    await context.close();
  }
  return Object.fromEntries(Object.keys(results[0]).map((key) => [key, Math.round(median(results.map((result) => result[key])) * 10) / 10]));
}

try {
  console.log(`Chromium ${browser.version()}, median of ${runs}; bytes on wire, times in ms`);
  const report = { 'synthetic sample (6)': await measure(`${origin}/`, 'input') };
  for (const count of [100, 500, 1000]) {
    const relations = Array.from({ length: count }, (_, index) => ({ ...sample.relations[index % sample.relations.length], id: `r${index + 1}` }));
    report[`synthetic load (${count})`] = await measure(`${origin}/`, 'input', { ...sample, relations });
  }
  if (process.env.SITE_ORIGIN) {
    for (const route of ['/en/', '/en/projects/']) report[`site ${route}`] = await measure(process.env.SITE_ORIGIN + route);
  }
  console.table(report);
} finally {
  await browser.close();
  await close();
}
