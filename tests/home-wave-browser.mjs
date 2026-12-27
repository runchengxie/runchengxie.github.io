import assert from 'node:assert/strict';
export async function verifyHomeWave({browser,origin}) {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${origin}/en/`);
 const heading=page.locator('#intro-heading');
 assert.match(await heading.evaluate(el=>getComputedStyle(el).fontFamily), /Noto Serif CJK SC/);
 assert.equal(await heading.locator('.ef-pwave__t2').evaluate(el=>getComputedStyle(el).fontStyle),'italic');
 const cover=await page.locator('#home-intro').boundingBox();
 assert(Math.abs(cover.x)<1&&Math.abs(cover.width-1440)<1);
 assert(Math.abs(cover.y+cover.height-900)<2);
 const canvas=page.locator('[data-home-wave]');
 const state=()=>canvas.evaluate(c=>{const gl=c.getContext('webgl'),p=gl.getParameter(gl.CURRENT_PROGRAM);return {time:gl.getUniform(p,gl.getUniformLocation(p,'uTime')),view:Array.from(gl.getUniform(p,gl.getUniformLocation(p,'uView'))),colour:Array.from(gl.getParameter(gl.COLOR_CLEAR_VALUE))};});
 await page.waitForFunction(()=>!document.querySelector('[data-wave-toggle]').hidden);
 // Inspect the actual terrain uniforms so CSS-only motion cannot satisfy this test.
 const pulse=target=>target.evaluate(c=>{
  const gl=c.getContext('webgl'),program=gl.getParameter(gl.CURRENT_PROGRAM);
  return Array.from(gl.getUniform(program,gl.getUniformLocation(program,'uPulse')));
 });
 const first=await state();await page.waitForTimeout(150);assert.notEqual((await state()).time,first.time);
 assert(await page.locator('.ef-pwave__hint').isVisible());
 await page.mouse.move(1100,600);await page.waitForTimeout(120);assert.notDeepEqual((await state()).view,first.view);
 await page.waitForFunction(()=>{
  const gl=document.querySelector('[data-home-wave]').getContext('webgl');
  const program=gl.getParameter(gl.CURRENT_PROGRAM);
  return gl.getUniform(program,gl.getUniformLocation(program,'uPulse'))[1] < 0;
 });
 const wave=await pulse(canvas);
 assert(wave[0]>0 && wave[1]<0,'pointer hit on the right-hand slope');
 await page.waitForFunction(age=>{
  const gl=document.querySelector('[data-home-wave]').getContext('webgl');
  const program=gl.getParameter(gl.CURRENT_PROGRAM);
  return gl.getUniform(program,gl.getUniformLocation(program,'uPulse'))[2]>age;
 },wave[2]);
 assert.deepEqual((await pulse(canvas)).slice(0,2),wave.slice(0,2),'the wave expands from a fixed impact');
 await page.evaluate(()=>scrollTo(0,200));await page.waitForTimeout(200);
 assert.notEqual(await page.locator('.ef-pwave__fill').evaluate(e=>e.style.width),'0.00%');
 await page.evaluate(()=>scrollTo(0,0));await page.locator('[data-wave-toggle]').click();
 const frozen=await pulse(canvas);await page.mouse.move(310,630);
 const paused=await state();await page.waitForTimeout(150);assert.equal((await state()).time,paused.time);
 assert.deepEqual(await pulse(canvas),frozen);
 await page.locator('#theme-toggle').click();assert.notDeepEqual((await state()).colour,paused.colour);
 await page.reload();assert.equal(await page.locator('[data-wave-toggle]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-wave-toggle]').click();
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-wave-toggle]').waitFor({state:'hidden'});
 const reduced=await state();await page.waitForTimeout(150);assert.equal((await state()).time,reduced.time);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(`${origin}/zh/`);assert.equal(await page.locator('.cover-enter').innerText(),'开始阅读 ↓');
 assert.equal(await heading.locator('.ef-pwave__t2').evaluate(el=>getComputedStyle(el).fontStyle),'normal');
 for(const width of [320,375,1440]){await page.setViewportSize({width,height:900});assert(await page.locator('.cover-enter').isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 assert.deepEqual(errors,[]);await context.close();
 const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const touch=await phone.newPage();
 await touch.goto(origin+'/zh/');
 await touch.locator('[data-wave-toggle]').waitFor({state:'visible'});
 await touch.touchscreen.tap(125,595);
 await touch.waitForFunction(()=>{
  const gl=document.querySelector('[data-home-wave]').getContext('webgl');
  const program=gl.getParameter(gl.CURRENT_PROGRAM);
  const [x,z]=gl.getUniform(program,gl.getUniformLocation(program,'uPulse'));
  return x<0 && z<0;
 });
 assert(await touch.locator('[data-home-wave]').evaluate(c=>c.width<=Math.ceil(c.clientWidth*1.25)));
 await phone.close();
 for(const noJS of [false,true]){
  const fallback=await browser.newContext({javaScriptEnabled:!noJS});
  if(!noJS)await fallback.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  const p=await fallback.newPage();await p.goto(`${origin}/en/`);assert(await p.locator('h1').isVisible());assert(await p.locator('.cover-enter').isVisible());await fallback.close();
 }
}
