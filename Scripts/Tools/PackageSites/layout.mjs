import {groups} from './examples.mjs';
const brand='RN/JobsByRNPackages';
const primary='#076884', light='#75dced';
const menu=[['environment','适用环境'],['install','接入示例'],['design','架构与流程'],['score','工程评分']];
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const external='target="_blank" rel="noopener noreferrer"'
const icons={
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12',
  image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 4 4 4-5 5 5M10 8a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 1 0 2.8 0',
  database:'M4 6a8 3 0 1 0 16 0 8 3 0 0 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  external:'M6 18 18 6M6 6h12v12',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  up:'M5 11l7-7 7 7m-7-7v16',down:'M5 13l7 7 7-7m-7 7V4',
  timer:'M9 2h6M12 2v3M18 7l2-2M12 5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 1 1 0-17M12 13.5V9m0 4.5 3.5 2',
  cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  bars:'M4 20v-6h3v6zm7 0V4h3v16zm7 0V9h3v11z',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5M12 8h.01'
}
const icon=(name,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const chip=(label,n)=>`<div class="stat"><strong>${n}</strong><span>${label}</span></div>`

function header(name, detail){
  const prefix=detail?'../../.官网/':'./'
  const sections=detail?menu:[['overview','统计概览'],['directory','组件目录'],['scope','收录说明'],['storage','数据库与版本']]
  const scripts=detail?['Three','Reader',...(detail.demo.door?['AuthDoor']:[]),'Scene']:['Three','Directory']
  scripts.push('SourceLinks','LanguageData','Language')
  return `<!doctype html>
<html lang="zh-CN" data-mode="system" style="--primary:${primary};--light:${light}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}</title>
<script>try{const v=localStorage.getItem('jobs-component-theme');if(['light','dark'].includes(v))document.documentElement.dataset.mode=v}catch{}</script>
<link rel="stylesheet" href="${prefix}${detail?"Detail":"Directory"}.css">
${scripts.map(s=>`<script defer src="${prefix}${s}.js"></script>`).join("\n")}
</head>
<body id="top">
<header><div class="wrap bar">
<a class="brand" href="#top">${icon('layers',31)}<strong>${detail?esc(name):brand}</strong></a>
<nav aria-label="页内导航">${sections.map(([id,text])=>`<a href="#${id}">${text}</a>`).join('')}<div class="jump" hidden><button aria-label="回到顶部">${icon('up')}</button><button aria-label="到底部">${icon('down')}</button></div></nav>
<label class="theme" title="切换主题">
<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="system" d="M3 4h18v13H3zM8 21h8m-4-4v4"/><path class="light" d="M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/><path class="dark" d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></svg>
<span class="theme-label" aria-hidden="true"><span class="system">跟随系统</span><span class="light">白天</span><span class="dark">黑夜</span></span>
<svg class="chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
<select id="theme" aria-label="主题"><option value="system" selected>跟随系统</option><option value="light">白天</option><option value="dark">黑夜</option></select>
</label>
</div></header>
<main class="wrap">`
}
function card(m){
  const [label,color,symbol]=groups[m.group]
  return `<a class="card" data-group="${m.group}" data-score="${m.score}" data-deps="${esc(m.search)}" style="--color:${color}" href="${esc(m.href)}" ${external} aria-label="在新窗口查看 ${esc(m.name)} · ${esc(m.title)}">
<div class="card-head"><span class="glyph">${icon(symbol,21)}</span><div><h3>${esc(m.name)}</h3><div class="purpose">${esc(m.title)}</div></div>${icon('external')}</div>
<p>${esc(m.summary)}</p>
<div class="card-meta"><span>v${esc(m.version)}</span><span>${m.links.length} 项依赖</span><b title="工程评分">${m.score} 分</b></div>
<span class="category" hidden>${label}</span></a>`
}

export function directory(rows, deps, platforms){
  const names={macos:'MacOS',windows:'WindowsOS',ohos:'HarmonyOS'};
  const sections=groups.map(([label,color],i)=>({label,color,i,n:rows.filter(m=>m.group===i).length})).filter(g=>g.n);
  const stats=[['私有包',rows.length],['功能分类',sections.length],['无运行依赖',rows.filter(m=>!m.links.length).length]];
  const counts=sections.map(g=>`<button class="key" data-group="${g.i}" style="--color:${g.color}" aria-pressed="false"><i></i>${g.label}<b>${g.n}</b></button>`).join('')
  return `${header(brand+' · 组件库')}
<section class="hero" id="overview">
<div><p class="eyebrow">TypeScript　/　npm workspaces</p><h1>React Native 组件库</h1>
<p class="intro">从应用骨架到手势控件，按用途查找本地包。打开组件即可操作示例、查看调用代码和依赖关系。</p><div class="stats">${stats.map(s=>chip(...s)).join('')}</div></div>
<figure class="plot" aria-label="功能分类分布">
<div class="donut"><div class="flat" aria-hidden="true"></div><canvas aria-hidden="true"></canvas>
<div class="center"><strong>${rows.length}</strong><span>全部组件</span></div></div>
<div class="legend"><figcaption>按用途筛选</figcaption>${counts}</div>
</figure></section>
<section id="directory" class="block">
<div class="dock"><div class="title"><h2>组件目录 <span id="count" aria-live="polite">${rows.length}</span></h2>
<div class="tools"><label class="search">${icon('search')}<input id="query" aria-label="搜索组件" type="search" placeholder="搜索名称、用途或依赖" autocomplete="off"></label>
<select id="sort" aria-label="排序方式"><option value="asc">名称 A–Z</option><option value="desc">名称 Z–A</option><option value="score">评分从高到低</option></select>
<div class="modes"><button data-view="grid" aria-label="卡片视图" aria-pressed="true">${icon('grid',17)}</button><button data-view="list" aria-label="列表视图" aria-pressed="false">${icon('list',18)}</button></div></div></div>
<div class="filters"><button data-group="" aria-pressed="true">全部</button>${sections.map(g=>`<button data-group="${g.i}" aria-pressed="false">${g.label}</button>`).join('')}<button id="clear" hidden>清空筛选</button></div></div>
<div id="items" data-view="grid">${rows.map(card).join('\n')}</div>
<div class="empty" hidden><h3>没有匹配的组件</h3><p>试试其他关键词，或清除当前筛选条件。</p><button id="reset">显示全部</button></div>
</section>
<section class="block" id="scope"><h2>收录说明</h2>
<div class="notes"><div><h3>${icon('layers')} 组件来源</h3><p>目录按 JobsByRNPackages 中声明的本地私有包统计。组件共用宿主的 React 和原生运行环境。彩色环图和筛选器来自同一份清单。</p></div>
<div><h3>${icon('database')} 浏览器与版本</h3><p>静态站点只在浏览器本地保留主题和语言偏好。版本取自各包的 package.json。数据库、文件与缓存的归属见各组件的适用环境。三维演示使用浏览器示例数据。</p></div></div>
</section>
<section class="block" id="storage"><h2>数据库与版本</h2>
<div class="notes">
<div><h3>iOS 与 Android</h3><p>根工程使用 React Native ${esc(versionRange(deps['react-native']))} 与 Expo ${esc(versionRange(deps.expo))}。偏好、资料与草稿通过 AsyncStorage ${esc(versionRange(deps['@react-native-async-storage/async-storage']))} 保存。导入的媒体由应用管理，数据库演示各自使用本地文件。引擎实际版本需在对应设备查询。</p></div>
<div><h3>Web 与独立宿主</h3><p>Web 复用根工程的 React Native Web ${esc(versionRange(deps['react-native-web']))}。网站的主题和语言保存在浏览器本地，原生数据库与设备权限需另验。独立宿主的共享目录只在内存保留主题、搜索和选中项。其 React Native 版本分别为${platforms.map(([id,v])=>esc((names[id] || id)+' '+versionRange(v))).join('、')}。</p></div>
</div>
<dl class="storage-list">${rows.map(m=>`<div><dt><a href="${esc(m.href)}#storage" ${external}>${esc(m.name)} ↗</a> <small>v${esc(m.version)}</small></dt><dd>${esc(m.storageText)}</dd></div>`).join('')}</dl>
</section></main>
<footer class="wrap"><span>${brand}　/　Three.js r180</span><a href="../README.md" ${external}>目录 README ${icon('external',15)}</a></footer>
</body></html>
`
}
export function chart(title,svg,source) {
  return `<div class="chart"><div class="chartbar"><strong>${title}</strong>
<div class="tools"><output>100%</output><button aria-label="缩小">−</button><button aria-label="适应窗口">⊡</button><button aria-label="放大">+</button></div></div>
<div class="viewport" tabindex="0" aria-label="${title}，加减键缩放，方向键平移，数字零复位">${svg}</div>
${code('Mermaid 源码',source,false)}</div>`
}

export function code(lang,text,open=true) {
  const escaped=esc(text).replace(/[ \t]+(?=\n)/g,w=>w.replaceAll(' ','&#32;').replaceAll('\t','&#9;'))
  return `<div class="code"><details${open?' open':''}><summary>${esc(lang)}</summary><pre><code>${escaped}</code></pre></details><button type="button" class="copy" aria-live="polite">复制</button></div>`
}

// 仅转换清单中的正式版本范围。精确版本、路径和其他来源按原值展示。
export function versionRange(value) {
  const intervals = value.split(/\s*\|\|\s*/).map(part => {
    const bounds = part.match(/^(?:(>=?)\s*(\d+(?:\.\d+){0,2}))?\s*(?:(<=?)\s*(\d+(?:\.\d+){0,2}))?$/)
    if (bounds && (bounds[1] || bounds[3])) {
      const [, left, min, right, max] = bounds
      return `${left === '>=' ? '[' : '('}${min ?? '−∞'}, ${max ?? '+∞'}${right === '<=' ? ']' : ')'}`
    }
    const npm = part.match(/^([~^])(\d+)\.(\d+)\.(\d+)$/)
    if (!npm) return null
    const [, op, major, minor, patch] = npm
    const upper = op === '^' && major !== '0' ? `${Number(major) + 1}.0.0`
      : op === '~' || minor !== '0' ? `${major}.${Number(minor) + 1}.0`
      : `0.0.${Number(patch) + 1}`
    return `[${part.slice(1)}, ${upper})`
  })
  return intervals.includes(null) ? value : intervals.join(' ∪ ')
}

function dependencyList(links){
  if(!links.length)return ''
  const groups=[]
  for(const [kind,label] of [['owned','自建 · 官网'],['external','外援 · GitHub']]){
    const entries=links.filter(item=>item.kind===kind)
    if(!entries.length)continue
    const anchors=entries.map(({label,href})=>'<a class="dependency" href="'+esc(href)+'" '+external+'>'+esc(label)+'</a>')
    groups.push('<div class="dep-group '+kind+'"><span class="dep-label">'+label+'</span><div class="dep-links">'+anchors.join('')+'</div></div>')
  }
  return '<div class="dependencies"><b>清单依赖</b><div>'+groups.join('')+'</div></div>'
}

export function detail(m) {
  const {demo}=m
  const section=(index,body)=>{
    const [id,label]=menu[index]
    return `<section id="${id}"><h2>${label}</h2>${body}</section>`
  }
  const facts=[[m.version,'组件版本'],[m.reactNative,'宿主 React Native'],[m.ios,'宿主最低 iOS'],['API '+m.android,'宿主最低 Android'],[m.links.length,'清单依赖数']]
  return `${header(m.name,m)}
<article class="hero">
<div><div class="kicker">React Native　/　${esc(m.folder)}</div>
<h1>${esc(m.title)}</h1><div class="pkg">${esc(m.name)}</div>
<div class="intro">${m.scope}</div>
<div class="actions"><a href="#install">开始接入</a><a href="../../.官网/index.html" ${external}>查看组件目录 ↗</a></div></div>
<figure class="stage"${demo.door?' data-door="rn"':''} data-demo="${esc(JSON.stringify(demo))}" data-color="${primary}">
<figcaption class="caption">${esc(demo.topic)} <span>离线交互模拟</span></figcaption>
<div class="model"><div class="fallback">${esc(demo.states[0].display)}</div>
<canvas tabindex="0" aria-label="${esc(demo.topic)}，点按或拖动、方向键切换，Home 复位"></canvas></div>
<div class="controls"><div class="readout"><small>点按模型或拖动切换</small><output aria-live="polite">${esc(demo.states[0].result)}</output></div>
<div class="steps"><button class="prev" aria-label="上一项">‹</button><button class="next" aria-label="下一项">›</button><button class="act">${esc(demo.states[0].action)}</button></div></div>
</figure></article>
${section(0,`<div class="facts">${facts.map(([v,k])=>`<div><strong>${esc(v)}</strong>${k}</div>`).join('')}</div>
<div class="conditions"><p><b>运行条件</b><span>${m.environment}</span></p>
${dependencyList(m.links)}
<p id="storage"><b>数据库与版本</b><span>${m.storage}</span></p></div>`)}
${section(1,`<div class="columns"><div><h3>公开接口</h3>${m.api}<h3>宿主调用</h3>${m.dependencies}</div><div><h3>接入与调用</h3>${m.usage}</div></div>`)}
${section(2,`<div class="charts">${m.graphs.join('')}</div>`)}
${section(3,`<div class="marks"><div><strong>工程接入评估</strong><div class="total">${m.score}<small> / 100</small></div><div class="rubric">${m.rubric}</div></div>
<div>${m.scores.map(([title,value,max,why])=>`<div class="row"><strong>${title}</strong><span class="points">${value} / ${max}</span><div>${value<max?'<mark>'+why+'</mark>':why}</div></div>`).join('')}</div></div>
<div class="validation"><h3>验收</h3>${m.validation}</div>`)}
</main>
<footer class="wrap" id="bottom"><span>${esc(m.name)} · ${esc(m.version)}</span><span>Three.js r180 · Mermaid</span><a href="../README.md" ${external}>README.md ↗</a></footer>
</body></html>
`
}
