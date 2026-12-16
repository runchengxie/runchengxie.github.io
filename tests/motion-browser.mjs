import assert from 'node:assert/strict';
import {withFallbackDiagnostics} from './fallback-diagnostics.mjs';
export async function verifyMotion({browser,origin}) {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.addInitScript(()=>{
  window.motionEvents=[];
  document.addEventListener('animationstart',event=>{
   const effect=event.target.getAnimations().find(animation=>animation.animationName===event.animationName)?.effect;
   window.motionEvents.push({name:event.animationName,latest:event.target.classList.contains('home-latest'),timing:effect?.getTiming()});
  });
 });
 const page=await context.newPage();
 await page.goto(`${origin}/en/`);
 assert.equal(await page.locator('[data-home-cover]').count(),0);
 assert.equal(await page.locator('.intro-title-line').count(),2);
 assert.equal(await page.locator('.intro-frame[aria-hidden="true"]').count(),1);
 assert.equal(await page.locator('audio,video').count(),0);
 assert.equal(await page.locator('canvas').count(),1);
 assert.equal(await page.locator('.work-note svg,.focus-map,.cover-mark').count(),0,'focus note keeps a simple text heading');
 const market=page.locator('[data-home-wave]');
 assert.equal(await market.getAttribute('aria-hidden'),'true');
 assert.equal(await market.evaluate(node=>getComputedStyle(node).pointerEvents),'none');
 await page.waitForFunction(()=>!document.querySelector('[data-wave-toggle]').hidden);
 await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-home-motion'));
 const events=await page.evaluate(()=>window.motionEvents);
 const titles=events.filter(event=>event.name==='home-heading-in');assert.equal(titles.length,2);
 assert(titles.every(event=>Number(event.timing.duration)+Number(event.timing.delay)<=200));
 const frame=events.find(event=>event.name==='intro-frame-in');assert(frame && Number(frame.timing.duration)<=360);
 assert.equal(events.filter(event=>event.name==='cover-tile-out').length,0,'focus-card decoration is retired');
 for(const event of events.filter(event=>event.name==='cover-tile-out'))assert(Number(event.timing.duration)+Number(event.timing.delay)<=180);
 await page.goto(`${origin}/zh/`);
 await page.waitForTimeout(400);
 const seen=await page.evaluate(()=>window.motionEvents.filter(event=>event.name==='home-heading-in').length);
 assert.equal(seen,0,'language switch skips the homepage intro');
 const last=page.locator('#latest-heading').locator('..').locator('..');
 await last.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>document.querySelector('.home-latest')?.getAttribute('data-revealed')==='true');
 await page.waitForTimeout(200);
 assert.equal(await last.evaluate(node=>node.getAnimations().length),0,'reveal must settle');
 const count=await page.evaluate(()=>window.motionEvents.filter(event=>event.name==='section-reveal' && event.latest).length);
 await page.evaluate(()=>scrollTo(0,0));await last.scrollIntoViewIfNeeded();await page.waitForTimeout(150);
 assert.equal(await page.evaluate(()=>window.motionEvents.filter(event=>event.name==='section-reveal' && event.latest).length),count,'scroll reveal plays once');
 // Delay entry animations to exercise reloads whose first rendered frames arrive late.
 await page.route('**/*.css',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:`${await response.text()}\nhtml[data-home-motion="play"] .intro-title-line,html[data-home-motion="play"] .intro-frame path{animation-delay:500ms !important}`});
 });
 await page.evaluate(()=>{scrollTo({top:0,behavior:'instant'});sessionStorage.removeItem('home-intro-seen');});
 await page.reload();
 await page.waitForFunction(()=>window.motionEvents.filter(event=>event.name==='home-heading-in').length>=2,undefined,{timeout:3000});
 assert.equal(await page.evaluate(()=>window.motionEvents.filter(event=>event.name==='home-heading-in').length),2,'reload plays the homepage intro');
 await page.goto(`${origin}/zh/about/`);await page.goBack();await page.waitForTimeout(450);
 assert.equal(await page.locator('[data-home-cover]').isVisible(),false);
 await context.close();
 for(const options of [
  {reducedMotion:'reduce',javaScriptEnabled:true},
  {reducedMotion:'reduce',javaScriptEnabled:false},
  {reducedMotion:'no-preference',javaScriptEnabled:false},
 ]){
  const fallback=await browser.newContext(options);
  const plain=await fallback.newPage();
  await withFallbackDiagnostics(fallback,plain,options,async()=>{
  await plain.goto(`${origin}/en/`);
  assert.equal(await plain.locator('[data-home-cover]').isVisible(),false);
  assert.equal(await plain.locator('h1').isVisible(),true);
  const motion=await plain.locator('h1').evaluate(heading=>({
   reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
   homeMotion:document.documentElement.getAttribute('data-home-motion'),
   readyState:document.readyState,
   visibility:document.visibilityState,
   headingAnimation:getComputedStyle(heading).animation,
   animations:heading.getAnimations().map(animation=>({
    type:animation.constructor.name,
    name:animation.animationName,
    property:animation.transitionProperty,
    state:animation.playState,
    currentTime:animation.currentTime,
    target:animation.effect?.target?.outerHTML?.slice(0,500),
    pseudoElement:animation.effect?.pseudoElement,
    timing:animation.effect?.getComputedTiming(),
   })),
  }));
  assert.equal(motion.animations.length,0,`fallback heading must have no animations: ${JSON.stringify({options,browser:browser.version(),...motion})}`);
  });
  await fallback.close();
 }
 const blocked=await browser.newContext();
 await blocked.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('blocked');}}));
 const restricted=await blocked.newPage();await restricted.goto(`${origin}/zh/`);
 await restricted.waitForFunction(()=>!document.documentElement.hasAttribute('data-home-motion'));
 await blocked.close();
 const focusContext=await browser.newContext({viewport:{width:1440,height:900}});
 const focused=await focusContext.newPage();await focused.goto(`${origin}/en/`);
 await focused.locator('.home-latest a').first().focus();await focused.waitForTimeout(180);
 assert.equal(await focused.locator('.home-latest').evaluate(node=>node.getAnimations().length),0,'keyboard focus settles a reveal immediately');
 await focusContext.close();
 const unsupported=await browser.newContext();
 await unsupported.addInitScript(()=>{delete window.IntersectionObserver;});
 const fallbackPage=await unsupported.newPage();await fallbackPage.goto(`${origin}/en/`);
 assert.equal(await fallbackPage.locator('h1').isVisible(),true);await unsupported.close();
 const hash=await browser.newContext();const linked=await hash.newPage();await linked.goto(`${origin}/en/#latest-heading`);await linked.waitForTimeout(450);
 assert.equal(await linked.locator('[data-home-cover]').isVisible(),false);await hash.close();
}
