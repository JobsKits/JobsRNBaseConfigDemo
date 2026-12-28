// 可选实屏验收。依赖独立安装，不影响宿主锁文件。
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
import {resolve, join} from 'node:path';
import {existsSync} from 'node:fs';

const require = createRequire(join(resolve(process.argv[2] || import.meta.dirname), 'package.json'));
const {chromium} = require('playwright-core');
const launch = process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'};
const browser = await chromium.launch({headless:true, ...launch, args:['--enable-unsafe-swiftshader']});
const home = new URL('../../../JobsByRNPackages/.官网/index.html', import.meta.url).href;
const errors = [];
const shots = process.env.RN_SITE_SCREENSHOTS;

async function inspect(page, name) {
  const issues = await page.evaluate(() => {
    const issues = [];
    if (document.documentElement.scrollWidth > innerWidth) issues.push('横向溢出');
    for (const a of document.querySelectorAll('a[href]')) {
      if (a.getAttribute('href').startsWith('#')) {
        if (!document.getElementById(a.hash.slice(1))) issues.push(a.href);
      } else if (a.target !== '_blank' || !a.relList.contains('noopener')) issues.push(a.href);
    }
    if (Array.from(document.querySelectorAll('#theme option'), o=>o.value).join() !== 'system,light,dark') issues.push('主题选择');
    if (document.querySelectorAll('#language-choice option').length !== 11) issues.push('语言选择');
    if (getComputedStyle(document.querySelector('header')).position !== 'sticky') issues.push('导航');
    return issues;
  });
  assert.deepEqual(issues, [], name);
  if (shots) await page.screenshot({path:join(shots, name + '.png')});
}

async function visit(page, url, mobile=false) {
  await page.goto(url);
  const name = decodeURI(url).split('/').at(-3);
  assert.equal(await page.title(), await page.locator('.brand').innerText());
  await inspect(page, name + (mobile ? '-mobile':''));
  assert.equal(await page.locator('.viewport svg').count(), 2);
  assert.equal(await page.locator('mark').count() > 0, true);
  const stage = page.locator('.stage');
  assert.equal(await stage.getAttribute('data-state'), '0', name);
  if (mobile) await page.locator('.next').tap();
  else await page.locator('.next').click();
  assert.equal(await stage.getAttribute('data-state'), '1', name);
  await page.locator('.prev').click();
  assert.equal(await stage.getAttribute('data-state'), '0', name);
  if (mobile) {
    assert.equal(await page.locator('.stage.active').count(),0);
    return;
  }
  assert.ok(await page.locator('.stage.active').count(), name + ' 没有 WebGL');
  const model = page.locator('.model > canvas');
  const total = await stage.evaluate(el=>JSON.parse(el.dataset.demo).states.length);
  for (let i=1;i<=total;i++) {
    await model.press('ArrowRight');
    assert.equal(await stage.getAttribute('data-state'), String(i%total), name + ' 方向键');
  }
  await model.press('Home');
  const frame=await model.boundingBox();
  const cy=frame.y+frame.height*.5;
  await page.mouse.move(frame.x+frame.width*.66,cy);
  await page.mouse.down();
  await page.mouse.move(frame.x+frame.width*.32,cy,{steps:4});
  await page.mouse.up();
  assert.equal(await stage.getAttribute('data-state'),'1',name+' 拖动');
  await page.locator('nav a[href="#install"]').click();
  const copy=page.locator('.code button').first();
  await copy.click();
  await page.waitForFunction(()=>['已复制','已选中'].includes(document.querySelector('.copy').textContent));
  await page.locator('nav a[href="#design"]').click();
  const plot = page.locator('.viewport').first();
  await plot.press('+');
  assert.equal(await page.locator('.chart output').first().innerText(),'125%');
  await plot.press('0');
  await plot.hover();
  await page.mouse.wheel(0,-100);
  await page.waitForFunction(()=>document.querySelector('.chart output').textContent!=='100%');
  await page.locator('nav a[href="#score"]').click();
  await page.selectOption('#theme','dark');
  if(shots && name==='JobsRNAuthDoor')await page.screenshot({path:join(shots,'score.png')});
  await page.selectOption('#theme','system');
  const broken = (await page.locator('a[href]').evaluateAll(links=>links.map(a=>a.href).filter(h=>h.startsWith('file:'))))
    .filter(href=>!existsSync(new URL(href)));
  assert.deepEqual(broken, [], name + ' 站内链接');
}

try {
  for (const mobile of [false,true]) {
    const context = await browser.newContext({
      offline:true, locale:'zh-CN', hasTouch:mobile, viewport:{width:mobile?320:1440,height:mobile?780:900},
      colorScheme:mobile?'dark':'light', reducedMotion:'reduce',
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {value:{writeText:async text => {window.copiedText = text;}}});
    });
    page.on('pageerror', e=>errors.push(String(e)));
    page.on('request', r=>{if(!r.url().startsWith('file:')) errors.push(r.url());});
    if (mobile) await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(kind,...args) {
        return kind==='webgl2' ? null : get.call(this,kind,...args);
      };
    });
    page.setDefaultTimeout(6500);
    await page.goto(home);
    await inspect(page, mobile?'mobile':'desktop');
    if (!mobile) assert.equal(await page.locator('.donut.ready').count(),1);
    const cards = page.locator('a.card');
    const urls = await cards.evaluateAll(links=>links.map(a=>a.href));
    assert.ok(urls.length);
    const values = page.locator('.donut .sector-value');
    const groups = await cards.evaluateAll(nodes=>nodes.map(node=>node.dataset.group));
    const keys = await page.locator('.key').evaluateAll(nodes=>nodes.map(node=>node.dataset.group));
    const format = new Intl.NumberFormat('zh-CN',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
    assert.equal(await values.count(),keys.length);
    for (const [i,group] of keys.entries()) {
      const count = groups.filter(name=>name===group).length;
      const value = values.nth(i);
      assert.ok(await value.isVisible());
      assert.equal(await value.locator('b').textContent(),String(count));
      assert.equal(await value.locator('span').textContent(),format.format(count / urls.length));
    }
    await page.locator('nav a[href="#storage"]').click();
    assert.equal(await page.locator('.storage-list a').count(),urls.length);
    await inspect(page,mobile?'storage-mobile':'storage');
    await page.locator('.jump button').first().click();
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.locator('.key').first().click();
    assert.ok(await page.locator('.card:visible').count() < urls.length);
    await page.locator('button[data-group=""]').click();
    await page.fill('#query','no matching item');
    await page.click('#reset');
    await page.selectOption('#sort','score');
    assert.equal(await page.locator('.card:visible').count(),urls.length);
    await page.selectOption('#language-choice','en');
    await inspect(page,'English');
    assert.doesNotMatch(await page.locator('nav').textContent(), /\p{Script=Han}/u);
    await page.selectOption('#theme','dark');
    await page.reload();
    assert.equal(await page.inputValue('#language-choice'),'en');
    await page.selectOption('#language-choice','system');
    assert.equal(await page.locator('html').getAttribute('lang'),'zh-CN');
    assert.equal(await page.inputValue('#theme'),'dark');
    await page.selectOption('#theme','system');
    const popup = page.waitForEvent('popup');
    await cards.first().press('Enter');
    const site = await popup;
    await site.waitForURL(url=>urls.includes(url.href));
    assert.equal(await site.evaluate(()=>window.opener),null);
    assert.ok(urls.includes(site.url()));
    await site.close();
    for (const url of urls) await visit(page,url,mobile);
    await context.close();
    console.log(`${mobile?'触控模拟 / 降级':'桌面 / WebGL'} 通过 ${urls.length} 个子站及目录。`);
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
