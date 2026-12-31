import assert from 'node:assert/strict';

const hash='#featured-research';
const inView=page=>page.waitForFunction(id=>{
  const top=document.querySelector(id).getBoundingClientRect().top;
  return top>=0 && top<innerHeight/2;
},hash);

export async function verifyFeaturedResearch({browser,origin}) {
  for(const width of [390,1440]) for(const colorScheme of ['light','dark']) for(const reducedMotion of ['reduce','no-preference']) {
    const context=await browser.newContext({viewport:{width,height:900},colorScheme,reducedMotion});
    await context.route(url=>url.origin!==origin,route=>route.abort());
    const page=await context.newPage();
    for(const [from,to] of [['en','zh'],['zh','en']]) {
      await page.goto('about:blank');
      await page.goto(`${origin}/${from}/projects/?from=pdf${hash}`);
      await inView(page);
      const atlas = page.locator('[aria-labelledby="rd-study"]');
      const drawing=atlas.locator('img.actuator');
      await drawing.evaluate(img=>img.decode());
      assert.ok(await drawing.evaluate(img=>img.naturalWidth>0 && img.width<=img.parentElement.clientWidth));
      assert.equal(await atlas.locator('a').first().getAttribute('href'),
        'https://runchengxie.com/quant-fundamental-research/projects.html?project=actuator' + (from === 'zh' ? '#zh' : ''));
      assert.equal(await page.locator('html').getAttribute('data-theme'),colorScheme);
      const section=page.locator('.featured-research');
      assert.equal(await section.locator('article').count(),5);
      const lead=await section.evaluate(node=>{
        const top=node.querySelector('h2').getBoundingClientRect().top;
        return [...node.querySelectorAll('.filing-study :is(h3, figure, .research-links)')].map(part=>part.getBoundingClientRect().bottom-top);
      });
      assert.equal(lead.length,3);
      assert(Math.max(...lead)<=800,`${from} ${width} lead case does not fit one screen: ${lead}`);
      assert.equal(await section.evaluate(node=>getComputedStyle(node).opacity),'1');
      const active=await section.evaluate(node=>node.getAnimations({subtree:true}).map(a=>({
        name:a.animationName ?? a.transitionProperty, target:a.effect?.target?.tagName,
        className:a.effect?.target?.className
      })));
      assert.deepEqual(active,[],`${from} ${width} ${colorScheme} ${reducedMotion}: ${JSON.stringify(active)}`);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${from} ${width} overflows`);
      await page.keyboard.press('Tab');
      assert(await atlas.locator('a').first().evaluate(a=>a===document.activeElement));
      const language=page.locator(`[data-locale="${to}"]`);
      await language.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(`${origin}/${to}/projects/?from=pdf${hash}`);
      await inView(page);
      assert.equal(await page.locator('html').getAttribute('lang'),to==='zh'?'zh-CN':'en');
    }
    await page.goto(`${origin}/en/projects/`);
    await page.locator(`.project-navigation a[href="${hash}"]`).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(`${origin}/en/projects/${hash}`);
    await inView(page);
    await page.locator('[data-locale="zh"]').click();
    await page.waitForURL(`${origin}/zh/projects/${hash}`);
    await inView(page);
    await context.close();
  }
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  for(const locale of ['en','zh']) {
    await page.goto(`${origin}/${locale}/projects/${hash}`);
    assert(await page.locator(hash).isVisible());
    assert.equal(await page.locator('.featured-finding:visible').count(),4);
    assert.equal(await page.locator('.filing-study a:visible').count(),4);
  }
  await context.close();
}
