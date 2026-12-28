import {chart, code, esc, external, versionRange} from './layout.mjs';

// 只处理约定的文档块。标题序号、自动目录及行数提示均不进入页面。
function sections(markdown) {
  const block = markdown.replaceAll('\r\n', '\n').split(/<!-- jobs-rn:(?:start|end) -->/);
  if (block.length !== 3 || !markdown.includes('<!-- jobs-rn:start -->') || !markdown.includes('<!-- jobs-rn:end -->')) throw Error('README 缺少唯一 jobs-rn 块');
  const parts = block[1].split(/^## [^\n]*?<span id="([a-z]+)">[^\n]*$/gm);
  const result = Object.create(null);
  for (let i = 1; i < parts.length; i += 2) {
    if (result[parts[i]]) throw Error('重复的 README 分组 ' + parts[i]);
    result[parts[i]] = parts[i + 1].trim();
  }
  for (const key of ['scope','usage','environment','api','dependencies','architecture','flow','score','validation']) {
    if (!result[key]) throw Error('README 缺少分组 ' + key);
  }
  return result;
}

// 原文仅识别行内代码、强调和普通链接，禁用 HTML 注入和浏览器协议动作。
function inline(text, plain = false) {
  const syntax = /`([^`]+)`|\[([^\]]+)\]\(<?([^<>)]+)>?\)|\*\*([^*]+)\*\*/g;
  const input = text.replace(/<\/?u>/g, '');
  let out = '', offset = 0;
  const literal = plain ? String : esc;
  for (const match of input.matchAll(syntax)) {
    const [raw, source, label, target, emphasis] = match;
    out += literal(input.slice(offset, match.index));
    if (source) out += plain ? source : '<code>' + esc(source) + '</code>';
    else if (emphasis) out += plain ? emphasis : '<strong>' + esc(emphasis) + '</strong>';
    else if (plain) out += inline(label, true);
    else {
      if (!/^(https:\/\/|\.{1,2}\/)/.test(target)) throw Error('不支持的链接 ' + target);
      const href = target.startsWith('https:') ? target : '../' + target;
      out += '<a href="' + esc(href) + '" ' + external + '>' + inline(label) + '</a>';
    }
    offset = match.index + raw.length;
  }
  return out + literal(input.slice(offset));
}

function article(markdown) {
  const blocks = markdown.split(/^```([\w-]+)\n([\s\S]*?)\n```$/gm);
  return blocks.map((body, i) => {
    if (i % 3 === 1) return code(body, blocks[i + 1]);
    if (i % 3 === 2 || !body.trim()) return '';
    if (body.includes('```')) throw Error('围栏必须独占一行并注明语言');
    return body.trim().split(/\n\n+/).map(p => {
      if (p.startsWith('- ')) return '<ul>' + p.slice(2).split(/\n- /).map(li => '<li>' + inline(li) + '</li>').join('') + '</ul>';
      return '<p>' + inline(p) + '</p>';
    }).join('\n');
  }).join('\n');
}

// 仅支持 README 中的线性 Mermaid 图。按边检查拓扑，遇到分支明确失败，避免静默画错。
function diagram(title, markdown) {
  const source = markdown.match(/^```mermaid\n([\s\S]+)\n```$/)?.[1];
  if (!source) throw Error('缺少 Mermaid 代码 ' + title);
  const [type, ...edges] = source.split('\n').map(line => line.trim());
  const first = edges.shift()?.match(/^(\w+)\["([^"]+)"\] --> (\w+)\["([^"]+)"\]$/);
  if (!first || !/^flowchart (LR|TD)$/.test(type)) throw Error('无法识别图 ' + source);
  const nodes = new Map([[first[1], first[2]], [first[3], first[4]]]);
  let last = first[3];
  for (const edge of edges) {
    const step = edge.match(/^(\w+) --> (\w+)\["([^"]+)"\]$/);
    if (!step || step[1] !== last || nodes.has(step[2])) throw Error('请扩展图形布局 ' + edge);
    nodes.set(step[2], step[3]);
    last = step[2];
  }
  const names = [...nodes.values()];
  const width = Math.max(224, ...names.map(s => [...s].reduce((n,c) => n + (c.charCodeAt(0)<128 ? 10 : 17), 36)));
  const svg = '<svg role="img" aria-label="' + esc(names.join(' → ')) + '" viewBox="0 0 ' + width + ' ' + (nodes.size * 72 - 22) + '">' +
    names.map((name, index) => `<g transform="translate(${width / 2},${index * 72 + 25})">
${index ? '<path d="M0 -48V-28m-5-6 5 6 5-6" stroke="currentColor" stroke-width="2" fill="none"/>' : ''}
      <rect x="${2 - width/2}" y="-23" width="${width-4}" height="46" rx="8" fill="var(--panel)" stroke="var(--accent)" stroke-width="1.5"/>
      <text fill="currentColor" text-anchor="middle" y="5" font-size="16">${esc(name)}</text></g>`).join('') + '</svg>';
  return chart(title, svg, source);
}

// 仅处理环境与存储说明中的行内版本，安装代码、调用示例和测试记录均保留原文。
function displayRanges(markdown) {
  return markdown.replace(/`([\w@./-]+ )?([~^<>][^`]+)`/g,
    (_, name = '', range) => '`' + name + versionRange(range) + '`');
}

export function readme(markdown, manifest) {
  const doc = sections(markdown);
  const [environment, storage] = doc.environment.split(/\n\n\*\*存储\*\*\s+/);
  if (!storage || !environment.includes(manifest.version) || !environment.includes(manifest.name)) throw Error('存储、包名或版本说明不完整');
  if (!doc.usage.includes(manifest.name)) throw Error('接入示例没有引用当前包');
  const system = inline(environment,true).match(/iOS ([0-9.]+) 和 Android API (\d+)/);
  if (!system) throw Error('缺少宿主最低平台说明');
  const ios = `[${system[1]}, +∞)`;
  const android = `[${system[2]}, +∞)`;
  const requirements = inline(displayRanges(environment))
    .replace(` ${system[1]} 和`, ` ${ios} 和`)
    .replace(`API ${system[2]}`, `API ${android}`);
  const database = displayRanges(storage);
  const scores = Array.from(doc.score.matchAll(/^\| ([^|]+) \| (\d+) \/ (\d+) \| (.+) \|$/gm),
    ([,name,points,max,why]) => [inline(name), Number(points), Number(max), inline(why)]);
  const score = Number(doc.score.match(/^> \*\*(\d+) \/ 100 分\*\*/)?.[1]);
  if (scores.some(([,n,m]) => n > m) || scores.reduce((s,v) => s + v[1], 0) !== score ||
      scores.reduce((s,v) => s + v[2], 0) !== 100) throw Error('工程评分分项合计不符');
  const summary = inline(doc.scope, true).replace(manifest.name, '').replace(/^\s*(是应用内私有工作区包。)?/, '').split('。')[0] + '。';
  return {
    score, scores, summary, ios, android,
    scope: article(doc.scope.replace(/^`@jobs-rn\/[a-z-]+`\s*/, '').replace(/^是应用内私有工作区包。/, '')),
    usage: article(doc.usage), api: article(doc.api), validation: article(doc.validation),
    environment: requirements, storage: inline(database), storageText: inline(database,true),
    dependencies: article(doc.dependencies.split('\n\n').filter(p => !p.startsWith('[清单]')).join('\n\n')),
    rubric: inline(doc.score.split('\n')[0].replace(/^> \*\*\d+ \/ 100 分\*\*。/, '')),
    graphs: [diagram('架构图', doc.architecture), diagram('调用流程', doc.flow)],
  };
}
