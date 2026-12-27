// 离线阅读指向工作树，组件子站单独部署时按源码仓的 main 分支查阅。
if (location.protocol === 'https:' && location.hostname === 'jobskits.github.io') {
  const root = '/JobsRNBaseConfigDemo/';
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(root) || url.pathname.endsWith('.html')) continue;
    const path = url.pathname.slice(root.length);
    if (path && !path.endsWith('/')) link.href = 'https://github.com/JobsKits/JobsRNBaseConfigDemo/blob/main/' + path + url.hash;
  }
}
