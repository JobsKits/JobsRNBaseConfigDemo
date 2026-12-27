import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadModule } from '../../runtime-module.mjs';

const base = resolve(import.meta.dirname, '../../../build/native-audit');
const { catalog } = loadModule('JobsByRNPackages/JobsRNCatalog/src/catalog.ts');
const { languages } = loadModule('JobsByRNPackages/JobsRNShell/src/locale.ts');
const locales = Object.fromEntries(languages.filter(([code]) => code !== 'system').map(([code, , label]) => [code, label]));
const remote = 'JobsRemoteKitsDemo';
const screens = {
  Settings: '设置', Home: '首页', Drawer: '侧滑菜单', Device: '用户与设备', WorldClock: '世界时钟',
  Recent: '最近使用', CrashLogs: '崩溃日志', CrashLogDetail: '崩溃日志详情', Search: '搜索',
};
const modes = ['light', 'dark', 'system'];
const routes = catalog.flatMap(group => group.children.flatMap(row =>
  [row, ...row.children ?? []].map(({ id, title }) => ({
    id, title, group: group.id, section: group.title, parent: id === row.id ? null : row.id,
  }))));
if (new Set(routes.map(route => route.id)).size !== routes.length) throw Error('巡检目录有重复的路由 ID');

// Mirror run.mjs including the last return to English. Only the first English pair is photographed.
function expectedSteps(system) {
  const other = system === 'light' ? 'dark' : 'light';
  const more = system === 'light' ? Object.keys(locales).filter(code => !['en', 'zh-Hans'].includes(code)) : [];
  return [['en', 'system'], ['en', other], ...more.map(code => [code, 'dark']), ['zh-Hans', system], ['en', 'system']];
}

function readPage(route, platform, system, steps) {
  const folder = platform + '/' + system + '/';
  const json = folder + route.id + '.json';
  const path = join(base, json);
  if (!existsSync(path)) return { pending: '缺少本页 JSON，待验' };
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return { pending: 'JSON 暂时无法读取，待验' };
  }
  if (report?.id !== route.id || report.platform !== platform || report.system !== system ||
      report.group !== route.group || report.parent !== route.parent) {
    return { json, pending: 'JSON 与当前目录或巡检批次不符，待验' };
  }
  const problems = [];
  if (!Array.isArray(report.issues)) problems.push('缺检查结论');
  const issues = (Array.isArray(report.issues) ? report.issues : []).map(issue =>
    [issue?.locale, issue?.mode, issue?.reason || '未记录原因'].filter(Boolean).join(' · '));
  const results = Array.isArray(report.results) ? report.results : [];
  const firstIssue = report.issues?.[0];
  const focus = results.findIndex(view => view?.locale === firstIssue?.locale && view?.mode === firstIssue?.mode);
  if (results.length !== steps.length) problems.push('应有 ' + steps.length + ' 步，实录 ' + results.length + ' 步');
  const shots = [];
  const views = results.map((view, index) => {
    const [locale, mode] = steps[index] ?? [];
    if (view?.id !== route.id || view.locale !== locale || view.mode !== mode ||
        typeof view.text !== 'string' || !view.text || typeof view.dark !== 'boolean' ||
        !view.native || !view.background || !Number.isFinite(view.height)) {
      problems.push('第 ' + (index + 1) + ' 步内容不完整或顺序不符');
    }
    const item = { ...view };
    delete item.image;
    if (view?.image) {
      const expected = route.id + '-' + mode + '-' + locale + (platform === 'ios' ? '.jpg' : '.png');
      const file = join(base, folder, expected);
      const stat = statSync(file, { throwIfNoEntry: false });
      if (view.image === expected && view.id === route.id && view.locale === locale && view.mode === mode &&
          stat?.isFile() && stat.size > 0) {
        item.image = folder + expected;
        shots.push(index);
      } else {
        problems.push('第 ' + (index + 1) + ' 步所列图片缺失或名称不符');
      }
    }
    return item;
  });
  if (!report.home?.id || !report.home.text || !report.home.native) problems.push('缺返回首页记录');
  const count = route.id === remote ? steps.length - 1 : 2;
  return {
    json, views, home: report.home, issues, focus, pending: problems.join('。'),
    pair: shots.includes(0) && shots.includes(1),
    pictures: shots.length, expected: count,
  };
}

function readShell(platform, system) {
  const folder = platform + '/' + system + '/shell/';
  const json = folder + 'screens.json';
  const path = join(base, json);
  if (!existsSync(path)) return { pending: '未采集宿主记录，缺少 shell/screens.json' };
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return { pending: '宿主记录暂时无法读取，待验' };
  }
  if (report?.platform !== platform || report.system !== system || !Array.isArray(report.results)) {
    return { pending: '宿主记录与所选批次不符或缺少步骤，待验' };
  }
  const views = {};
  let complete = 0;
  for (const screen of Object.keys(screens)) {
    // The drawer is an overlay on Home. Only its screenshot label identifies the captured state.
    const id = screen === 'Drawer' ? 'Home' : screen;
    views[screen] = modes.map(mode => {
      const filename = screen + '-' + mode + (platform === 'ios' ? '.jpg' : '.png');
      const matches = report.results.filter(v => v?.id === id && v.mode === mode && v.image === filename);
      if (matches.length !== 1) return { pending: matches.length ? '重复记录，待验' : '缺少对应记录，待验' };
      const { text, locale, native, dark, background, height } = matches[0];
      const stat = statSync(join(base, folder, filename), { throwIfNoEntry: false });
      const image = stat?.isFile() && stat.size > 0 ? folder + filename : undefined;
      const expected = mode === 'system' ? system : mode;
      const reasons = [];
      if (native !== expected || dark !== (expected === 'dark')) reasons.push('外观不符');
      if (!image) reasons.push('缺图');
      if (!locale || typeof text !== 'string' || !text || !(height > 100)) reasons.push('文字或布局记录不完整');
      if (!reasons.length) complete++;
      return { image, text, locale, native, dark, background, height, pending: reasons.join('、') };
    });
  }
  return { json, views, complete };
}

const batches = [];
for (const [platform, name] of [['ios', 'iOS'], ['android', 'Android']]) {
  for (const system of ['light', 'dark']) {
    const label = name + ' · 系统' + (system === 'light' ? '白天' : '黑夜');
    const steps = expectedSteps(system);
    const pages = routes.map(route => readPage(route, platform, system, steps));
    const counts = {
      complete: pages.filter(page => !page.pending).length,
      issues: pages.filter(page => page.issues?.length).length,
      pairs: pages.filter(page => page.pair).length,
    };
    console.log(label, '共', routes.length, '页，记录完整', counts.complete, '页，有问题', counts.issues, '页，英文双图', counts.pairs, '页');
    const shell = readShell(platform, system);
    console.log(label, '宿主图文', shell.complete ?? 0, '/', Object.keys(screens).length * modes.length, shell.pending ?? '');
    // 可选的真实点按记录独立于逐路由回调巡检，仅展示本机已存在的原图。
    const files = platform === 'ios'
      ? ['04-light', '06-dark', '08-blocked', '09-stopped']
      : ['05-input', '07-dark', '08b-blocked', '09-stopped'];
    const taps = files.map(file => platform + '-remote-taps/' + file + '.png');
    const interaction = taps.every(file => existsSync(join(base, file))) ? taps : [];
    batches.push({ platform, name, system, label, steps, pages, counts, shell, interaction });
  }
}

// Inlining the records keeps file:// usable without a server. Screenshots remain relative sibling files.
function browse({ routes, batches, locales, remote, screens, modes }) {
  const byId = id => document.getElementById(id);
  const theme = { system: '跟随系统', light: '白天', dark: '黑夜' };
  const kinds = {
    all: ['全部路由', () => true],
    issues: ['有问题', page => page.issues?.length],
    pending: ['记录待验', page => page.pending],
    missing: ['缺少 JSON', page => !page.json],
    shots: ['截图待验', page => !page.pair || page.pictures < page.expected],
    pairs: ['英文双图', page => page.pair],
  };
  const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  function link(path, text) {
    const a = node('a', text);
    a.href = path;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  function shot(view, caption) {
    const figure = node('figure');
    figure.append(node('figcaption', caption));
    if (!view?.image) {
      figure.append(node('p', '截图待验', 'placeholder'));
    } else {
      const a = link(view.image);
      const img = node('img');
      img.alt = caption + '，打开原图';
      img.loading = 'lazy';
      img.src = view.image;
      img.onerror = () => a.replaceWith(node('p', '原图不可用，待验', 'placeholder'));
      a.append(img);
      figure.append(a);
    }
    return figure;
  }

  const remoteIndex = routes.findIndex(route => route.id === remote);
  const query = byId('search');
  const kind = byId('kind');
  const routeList = byId('route');
  const detail = byId('detail');
  const initial = batches.find(batch => batch.pages[remoteIndex]?.pair) ||
    batches.find(batch => batch.counts.complete) || batches[0];
  let batch = initial;
  let index = remoteIndex;
  let host = false;
  const screenList = byId('screen');
  for (const [id, name] of Object.entries(screens)) screenList.add(new Option(name + ' · ' + id, id));
  for (const entry of batches) {
    const button = node('button');
    button.onclick = () => { batch = entry; update(); };
    byId('batches').append(button);
  }

  function showShell() {
    const { shell } = batch;
    const screen = screenList.value;
    const heading = node('div', null, 'line');
    heading.append(node('h2', screens[screen] + ' · ' + screen));
    if (shell.json) heading.append(link(shell.json, '查看宿主 JSON ↗'));
    detail.replaceChildren(heading, node('p', batch.label + '批次 · 三种应用外观', 'muted'));
    if (shell.pending) detail.append(node('p', shell.pending, 'notice'));
    if (screen === 'Search' && batch.platform === 'android') {
      detail.append(node('p', '输入法有自己的外观设置。系统与应用明暗相反时，键盘可能跟随系统。', 'notice'));
    }
    if (screen === 'Drawer') {
      detail.append(node('p', '侧滑菜单叠在首页上。独立截图使用 Drawer 文件，文字采自 Home 视图，可能与首页相同。', 'muted'));
    }
    const grid = node('div', null, 'modes');
    for (const [i, mode] of modes.entries()) {
      const view = shell.views?.[screen][i];
      const caption = theme[mode] + (view?.native ? ' · 原生' + (theme[view.native] ?? '未知') : '');
      const figure = shot(view, caption);
      if (view?.pending) figure.append(node('p', view.pending, 'notice'));
      if (view?.text) {
        const raw = node('pre', view.text);
        raw.lang = view.locale || '';
        figure.append(node('p', [locales[view.locale] ?? view.locale, view.background, '高度 ' + view.height].join(' · '), 'muted'), raw);
        if (/^[\p{Private_Use}\s]+$/u.test(view.text)) {
          figure.append(node('p', '只采到图标字符，页面文案请核对原图。', 'muted'));
        }
      }
      grid.append(figure);
    }
    detail.append(grid);
  }

  function showRecords(page) {
    const section = node('section');
    const head = node('div', null, 'line');
    head.append(node('h3', '语言与外观实录'));
    const select = node('select');
    select.setAttribute('aria-label', '选择采集步骤和语言');
    for (const [i, view] of page.views.entries()) {
      const label = (i + 1) + ' · ' + (locales[view.locale] ?? view.locale ?? '未记录') +
        ' · ' + (theme[view.mode] ?? '未知') + (i === batch.steps.length - 1 ? ' · 恢复' : '');
      select.add(new Option(label, i));
    }
    if (page.focus >= 0) select.selectedIndex = page.focus;
    head.append(select);
    const metadata = node('p', null, 'muted');
    const text = node('pre');
    function change() {
      const view = page.views[select.selectedIndex];
      metadata.textContent = [
        '原生外观 ' + (theme[view.native] || '未知'), 'RN ' + (typeof view.dark === 'boolean' ? theme[view.dark ? 'dark' : 'light'] : '未知'),
        '背景 ' + (view.background ?? '未知'), '高度 ' + (view.height ?? '未知'), '返回文案 ' + (view.back ?? '未知'),
      ].join('　');
      if (view.image) metadata.append('　', link(view.image, '查看对应截图'));
      else metadata.append('　此步无图，视觉待验');
      text.textContent = view.text || '未采集到文字，待验';
      text.lang = view.locale || '';
    }
    select.onchange = change;
    change();
    section.append(head, metadata, text);
    if (page.home) {
      const home = node('details');
      home.append(node('summary', '返回首页 · ' + page.home.id + ' · ' + page.home.locale + ' · ' +
        (theme[page.home.native] || '未知') + '（仅保留文字开头）'), node('pre', page.home.text));
      section.append(home);
    }
    detail.append(section);
  }

  function remoteShots() {
    const light = batches.find(b => b.platform === batch.platform && b.system === 'light');
    const views = light.pages[remoteIndex].views ?? [];
    const gallery = node('section');
    gallery.id = 'remote-gallery';
    if (batch.interaction.length) {
      const actions = node('div', null, 'languages');
      const captions = ['授权后点按画布', '原生菜单切换深色', '收回后再次点按', '停止共享'];
      batch.interaction.forEach((image, i) => actions.append(shot({ image }, captions[i])));
      gallery.append(node('h3', 'JobsRemoteKits · ' + batch.name + ' 模拟器点按'),
        node('p', '独立的本地练习。对照切换前后的指针、坐标、倒计时与授权状态。', 'muted'), actions);
    }
    const grid = node('div', null, 'languages');
    let count = 0;
    for (const [code, label] of Object.entries(locales)) {
      const view = views.find(v => v.locale === code && v.image);
      if (view) count++;
      grid.append(shot(view, label + (view ? ' · ' + theme[view.native] : '')));
    }
    gallery.append(node('h3', 'JobsRemoteKits · 语言截图 ' + count + ' / ' + Object.keys(locales).length),
      node('p', light.label + '批次。语言名后标明原生外观。请打开原图核对 WebView 内的按钮和正文。', 'muted'), grid);
    detail.append(gallery);
  }

  function show() {
    const position = routeList.selectedIndex;
    byId('prev').disabled = position <= 0;
    byId('next').disabled = position < 0 || position === routeList.options.length - 1;
    detail.replaceChildren();
    if (position < 0) {
      detail.append(node('p', '当前筛选没有匹配的路由。请调整条件或重置筛选。', 'notice'));
      return;
    }
    index = Number(routeList.value);
    const route = routes[index];
    const page = batch.pages[index];
    const heading = node('div', null, 'line');
    heading.append(node('h2', route.title));
    if (page.json) heading.append(link(page.json, '查看原始 JSON ↗'));
    const path = [batch.label, route.section, route.parent, route.id].filter(Boolean);
    detail.append(heading, node('p', path.join(' / '), 'muted'));
    if (route.id === 'BaseWebViewDemoVC') {
      detail.append(node('p', '导航栏与地址工具栏由 App 绘制。外部网站自行决定正文语言和配色。', 'notice'));
    }
    if (page.pending) detail.append(node('p', '记录待验 · ' + page.pending, 'notice'));
    if (page.issues?.length) {
      const list = node('ul', null, 'issues');
      for (const issue of page.issues) list.append(node('li', issue));
      detail.append(node('h3', '巡检问题 ' + page.issues.length + ' 条'), list);
    } else if (!page.pending) {
      detail.append(node('p', '自动检查未报问题。' + (page.pair ? '截图可供复核。' : '英文双图不全，视觉待验。'), 'status'));
    }
    // Switch the entire record, so the selected batch, raw text and screenshots always agree.
    const other = batches.find(b => b.platform === batch.platform && b.system !== batch.system);
    const alternate = other.pages[index];
    if (alternate.views?.length) {
      const button = node('button', '切换至 ' + other.label + '批次 · 同页' + (alternate.pair ? '明暗双图' : '文字记录'));
      button.id = 'other-record';
      button.onclick = () => { batch = other; reset(); };
      detail.append(button);
    }
    const pair = node('div', null, 'pair');
    for (const mode of ['light', 'dark']) {
      const order = mode === batch.system ? 0 : 1;
      const view = page.views?.[order];
      const title = '英文 · ' + theme[mode] + (order === 0 ? '（跟随系统）' : '（手动切换）');
      const caption = view?.native && view.native !== mode ? title + ' · 实录 ' + view.native : title;
      pair.append(shot(view, caption));
    }
    detail.append(pair);
    if (page.views?.length) showRecords(page);
    if (route.id === remote) remoteShots();
  }

  function update() {
    byId('demos').setAttribute('aria-pressed', !host);
    byId('host').setAttribute('aria-pressed', host);
    byId('demo-tools').hidden = host;
    byId('host-tools').hidden = !host;
    for (const [i, button] of [...byId('batches').children].entries()) {
      const entry = batches[i];
      const { complete, issues, pairs } = entry.counts;
      const total = screenList.length * modes.length;
      button.setAttribute('aria-pressed', entry === batch);
      button.replaceChildren(node('strong', entry.label),
        node('span', host ? '宿主图文 ' + (entry.shell.complete ?? 0) + ' / ' + total : '记录完整 ' + complete + ' / ' + routes.length),
        node('small', host ? (entry.shell.pending ? '待验' : '视图 ' + screenList.length + ' 个 · 外观 ' + modes.length + ' 种') :
          '有问题 ' + issues + ' 页 · 双图 ' + pairs + ' 页'));
    }
    if (host) return showShell();
    const filter = kind.value || 'all';
    kind.replaceChildren();
    for (const [key, [label, test]] of Object.entries(kinds)) {
      kind.add(new Option(label + ' · ' + batch.pages.filter(test).length, key));
    }
    kind.value = filter;
    const search = query.value.trim().toLowerCase();
    routeList.replaceChildren();
    for (const [i, route] of routes.entries()) {
      const page = batch.pages[i];
      const terms = [route.title, route.section, route.id, route.parent, ...(page.issues ?? [])].join(' ').toLowerCase();
      if (!terms.includes(search) || !kinds[filter][1](page)) continue;
      const flag = page.issues?.length ? '有问题' : page.pending ? '待验' : page.pair ? '双图' : '缺图';
      routeList.add(new Option((i + 1) + ' · ' + flag + ' · ' + route.title + ' / ' + route.id, i));
    }
    if ([...routeList.options].some(option => Number(option.value) === index)) routeList.value = index;
    routeList.disabled = !routeList.options.length;
    byId('count').textContent = '路由 · ' + routeList.options.length + ' 页';
    show();
  }

  function reset() {
    query.value = '';
    kind.value = 'all';
    update();
  }
  byId('reset').onclick = reset;
  byId('demos').onclick = () => { host = false; update(); };
  byId('host').onclick = () => { host = true; update(); };
  screenList.onchange = showShell;
  byId('remote').onclick = () => {
    host = false;
    index = remoteIndex;
    reset();
    byId('remote-gallery')?.scrollIntoView();
  };
  byId('remote').disabled = remoteIndex < 0;
  query.oninput = update;
  kind.onchange = update;
  routeList.onchange = show;
  byId('prev').onclick = () => { routeList.selectedIndex--; show(); };
  byId('next').onclick = () => { routeList.selectedIndex++; show(); };
  update();
}

const payload = JSON.stringify({ routes, batches, locales, remote, screens, modes }).replaceAll('<', '\\u003c');
const html = `<!doctype html>
<html lang="zh-Hans"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' file:">
<title>React Native 原生巡检记录</title>
<style>
:root{color-scheme:light dark;--bg:#f4f6f9;--paper:#fff;--fg:#172334;--muted:#506379;--line:#cdd7e2;
  --accent:#065ec8;--tint:#eaf3ff;--issue:#aa3036;--notice:#89580c}
@media(prefers-color-scheme:dark){:root{--bg:#101419;--paper:#1b2129;--fg:#f3f6fa;--muted:#b2c2d3;--line:#3d4c60;
  --accent:#93c7ff;--tint:#203247;--issue:#ff9d9d;--notice:#ffcb79}}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:1110px;margin:auto;padding:24px}
h1,h2,h3,p,figure{margin:0}
h1{font-size:clamp(22px,3vw,30px);letter-spacing:-.025em}
h2{font-size:21px}
h3{font-size:17px}
p{margin-top:6px}
.line{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
.muted,small,footer{color:var(--muted);font-size:14px}
a,summary{color:var(--accent);text-underline-offset:3px}
button,select,input{max-width:100%;min-height:42px;padding:7px 12px;color:var(--fg);background:var(--paper);border:1px solid var(--line);border-radius:8px;font:inherit}
button,summary,select{cursor:pointer}
button:not(:disabled):hover,select:hover{border-color:var(--accent)}
button:disabled{opacity:.55;cursor:default}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
[hidden]{display:none!important}
#batches,.pair,.languages,.tools,.modes{display:grid;gap:12px}
#scope{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
#batches{grid-template-columns:repeat(4,1fr);margin:10px 0 14px}
#batches button{display:grid;text-align:left;padding:12px 14px;gap:2px}
button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--tint);box-shadow:inset 0 0 0 1px var(--accent)}
#other-record{margin-top:12px;color:var(--accent)}
#host-tools select{margin-left:10px}
.modes{grid-template-columns:repeat(3,1fr);margin-top:16px}
.modes pre{padding:8px;background:var(--paper);text-align:left;max-height:14rem}
.tools{grid-template-columns:1fr auto auto;align-items:end}
.tools label{display:grid;gap:5px}
.tools label b,.tools label span{font-size:13px;color:var(--muted)}
#detail{margin:18px 0;padding:20px 22px;background:var(--paper);border:1px solid var(--line);border-radius:14px}
#detail section{border-top:1px solid var(--line);padding-top:18px;margin-top:18px}
.notice,.issues,.status{margin-top:10px;padding:7px 12px;background:var(--bg);border-left:3px solid currentColor}
.notice{color:var(--notice)}
.issues{color:var(--issue);padding-left:28px}
.status{color:var(--muted)}
.pair{grid-template-columns:repeat(2,1fr);margin-top:14px}
.languages{grid-template-columns:repeat(auto-fit,minmax(146px,1fr));margin-top:14px}
figure{background:var(--bg);text-align:center;border-radius:9px;padding:10px}
figcaption{font-size:14px;font-weight:600;margin-bottom:8px}
img{display:block;width:100%;max-height:425px;object-fit:contain;margin:auto;cursor:zoom-in}
.languages img{max-height:290px}
.placeholder{padding:24px 4px;color:var(--notice)}
pre{font:14px/1.65 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:24rem;overflow:auto;background:var(--bg);padding:12px;border-radius:8px}
footer{padding-bottom:20px}
@media(max-width:740px){
  main{padding:14px}
  #batches{grid-template-columns:1fr 1fr;gap:8px}
  #batches button{padding:9px;font-size:14px}
  small{font-size:12px}
  .tools{gap:8px;grid-template-columns:1fr 1fr}
  .tools label:first-child,.tools label:last-of-type{grid-column:1/-1}
  .modes{grid-template-columns:1fr}
  #host-tools select{display:block;margin:4px 0 0;width:100%}
  #detail{padding:13px}
  .pair,.languages{grid-template-columns:1fr 1fr;gap:6px}
  figure{padding:6px}
  figcaption{font-size:13px}
}
</style></head>
<body><main>
<header class="line"><h1>React Native 原生巡检记录</h1><button id="remote">JobsRemoteKits · ${Object.keys(locales).length} 语截图</button></header>
<p>目录共 ${catalog.length} 组、${routes.length} 条路由。另列 ${Object.keys(screens).length} 个宿主视图。点击截图可打开原图。</p>
<p class="muted">RN textContent 只记录原生视图树中的文字，不含 WebView 内部内容。文字检查无法判断遮挡、截断或翻译质量。</p>
<nav aria-label="选择巡检范围" id="scope">
  <button id="demos">Demo 路由 · ${routes.length}</button>
  <button id="host">宿主视图 · ${Object.keys(screens).length}</button>
</nav>
<nav aria-label="选择平台和系统外观" id="batches"></nav>
<div id="host-tools" hidden>
  <label>宿主视图<select id="screen"></select></label>
</div>
<div class="tools" id="demo-tools">
  <label><b>搜索</b><input id="search" type="search" placeholder="标题、分组、路由 ID 或问题描述"></label>
  <label><b>巡检状态</b><select id="kind"></select></label>
  <button id="reset">重置筛选</button>
  <label><span id="count">路由</span><select id="route"></select></label>
  <button id="prev">上一页</button><button id="next">下一页</button>
</div>
<article id="detail" aria-live="polite"></article>
<footer>
<strong>本次范围</strong>
<p>Demo 按目录打开一级和二级页面，切换语言与外观，再返回首页。系统白天采集 ${Object.keys(locales).length} 种语言，系统黑夜采集英文与简体中文。英文双图对照跟随系统和手动切换的外观。最后一步恢复英文并跟随系统。</p>
<p>宿主单独采集白天、黑夜、跟随系统三种应用外观，每批最多 ${Object.keys(screens).length * modes.length} 份图文。只计入当前批次的宿主统计。</p>
<p>“记录完整”只统计步骤和返回记录齐全的页面，可能仍有巡检问题。抽样时普通页面可能只记录文字。无 JSON 或缺截图均标为待验。截图和文字仅对应采样时刻，未覆盖全部交互、授权、联网及 WebView 内部行为。</p>
<p>此页为本地快照，生成于 ${new Date().toLocaleString('zh-CN', { hour12: false })}。请与 ios、android 目录一同保留。更新记录后重新运行 node Tests/Inspection/native/gallery.mjs。</p>
</footer>
</main><script type="application/json" id="records">${payload}</script>
<script>(${browse.toString()})(JSON.parse(document.getElementById('records').textContent));</script></body></html>`;
mkdirSync(base, { recursive: true });
writeFileSync(join(base, 'index.html'), html);
console.log('已生成 build/native-audit/index.html');
