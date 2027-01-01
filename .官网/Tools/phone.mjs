import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { splitTitle } from '../../App/catalogFilter.ts'
import { catalog } from '../../JobsByRNPackages/JobsRNCatalog/src/catalog.ts'
import {readdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'

const check = process.argv[2] === '--check'
assert.ok(process.argv.length === 2 || (check && process.argv.length === 3), 'node .官网/Tools/phone.mjs [--check]')
const root = resolve(import.meta.dirname, '../..')
mkdirSync(join(root, 'build'), {recursive:true})
const stage = mkdtempSync(join(root, 'build/phone-'))
const output = join(stage, 'export')
process.on('exit', () => rmSync(stage,{recursive:true,force:true}))

// 只在临时 Web 宿主注入 NavigationContainer 桥。真实入口、目录、Demo 与原生工程保持原样。
const app = readFileSync(join(root,'App/App.tsx'),'utf8')
const navigation = `
  const navigation = useNavigationContainerRef()
  const { update, locale } = useEnvironment()
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    window.phoneAppearance?.(colors.background, dark)
  }, [locale, dark, colors.background])
  const report = () => {
    const route = navigation.getCurrentRoute()
    window.phoneRoute(route?.name === 'Demo' ? route.params.id : '')
  }
  function ready() {
    window.connectPhone({
      update: change => update(change),
      open(id) {
        setShowSplash(false)
        if (id) navigation.navigate('Demo', {id})
        else navigation.resetRoot({index:0, routes:[{name:'Home'}]})
      },
      back() {
        setShowSplash(false)
        if (navigation.canGoBack()) navigation.goBack()
      }
    })
  }
`
const hook = "const theme = dark ? DarkTheme : DefaultTheme;"
if (!app.includes(hook) || !app.includes('<NavigationContainer theme=')) throw Error('请核对 App 导航入口')
const web = "import {useNavigationContainerRef} from '@react-navigation/native'\n" + app
  .replace('useState(prefs.showSplash)', 'useState(false)')
  .replace(hook, hook + navigation)
  .replace('<NavigationContainer theme=', '<NavigationContainer ref={navigation} onReady={ready} onStateChange={report} theme=')
cpSync(join(root,'App'),join(stage,'App'),{recursive:true,filter:path=>!/\.(md|DS_Store)$/.test(path)})
cpSync(join(root,'Assets'),join(stage,'Assets'),{recursive:true,filter:path=>!/\.(md|DS_Store)$/.test(path)})
cpSync(join(root,'index.ts'),join(stage,'index.ts'))
writeFileSync(join(stage,'App/App.tsx'),web)
// Expo Web 不提供原生的 withExclusiveTransactionAsync。仅对官网临时副本中的两项
// 首次建表迁移使用 SQLite 原生事务，仍然先完成迁移，再把连接提供给页面。
const database = readFileSync(join(root,'JobsByRNPackages/JobsRNServices/src/database.tsx'),'utf8')
const exclusive = 'await database.withExclusiveTransactionAsync('
assert.equal(database.split(exclusive).length,3,'核对 ObjectBox、WCDB 建表逻辑')
writeFileSync(join(stage,'database.tsx'),database.replaceAll(exclusive,'await migrate(database, ') + `
async function migrate(db: SQLiteDatabase, action: (connection: SQLiteDatabase) => Promise<void>) {
  await db.execAsync('BEGIN EXCLUSIVE')
  try {
    await action(db)
    await db.execAsync('COMMIT')
  } catch (error) {
    await db.execAsync('ROLLBACK')
    throw error
  }
}
`)
// 官网只演练本地回执，不向外站加载引擎。实际应用仍使用原始页面。
const bridge = readFileSync(join(root,'JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/bridgeHtml.ts'),'utf8')
const guard = `<meta http-equiv="Content-Security-Policy" content="frame-src 'none'"><style>#connect,#hint{display:none!important}</style>`
writeFileSync(join(stage,'bridgeHtml.ts'), bridge.replace('<head>', '<head>' + JSON.stringify(guard).slice(1,-1)))
const pkg = JSON.parse(readFileSync(join(root,'package.json')))
writeFileSync(join(stage,'package.json'),JSON.stringify({name:'phone-preview', version:pkg.version, private:true, main:pkg.main, dependencies:pkg.dependencies}))
writeFileSync(join(stage,'app.json'),JSON.stringify({expo:{name:'Jobs RN Demo',slug:'phone-preview',platforms:['web']}}))
writeFileSync(join(stage,'metro.config.js'),`
const config = require('../../metro.config.js')
config.watchFolders = [...new Set([...config.watchFolders,config.projectRoot])]
config.projectRoot = __dirname
config.server.unstable_serverRoot = __dirname
const resolve = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, name, platform) => {
  if (name === './bridgeHtml' && context.originModulePath.includes('/JobsRNContainers/src/Sections/micro-apps/')) {
    return {type:'sourceFile', filePath:require('path').join(__dirname,'bridgeHtml.ts')}
  }
  if (name === '../../database' && context.originModulePath.includes('/JobsRNServices/src/Sections/database/')) {
    return {type:'sourceFile', filePath:require('path').join(__dirname,'database.tsx')}
  }
  return (resolve || context.resolveRequest)(context, name, platform)
}
module.exports = config
`)
execFileSync(process.execPath, [join(root,'node_modules/expo/bin/cli'),'export','--platform','web','--max-workers','3','--output-dir',output], {
  cwd:stage, stdio:'inherit', env:{...process.env, EXPO_NO_TELEMETRY:'1', EXPO_NO_METRO_WORKSPACE_ROOT:'1',EXPO_OFFLINE:'1',EXPO_NO_DOTENV:'1', CI:'1'}
})

const labels = JSON.parse(readFileSync(join(root,'JobsByRNPackages/JobsRNCatalog/src/catalog-localizations.json')))
const localized = (title,lang)=>labels[lang]?.[title]
const source = 'App/Demo.tsx'

// 目录决定入口。路由对照表只用于查找仓内实现路径，报告正文不随站发布。
const references = new Map()
const table = readFileSync(join(root,'.项目相关报告/RN 路由对照表.md'),'utf8')
for (const line of table.split('\n')) {
  const id = line.split('|')[2]?.trim().match(/^\x60([A-Za-z0-9._-]+)\x60$/)?.[1]
  const file = line.match(/\]\(<?\.\.\/((?:src|App|JobsBy\w+Packages)\/[\w./-]+\.(?:vue|js|tsx?))>?\)/)?.[1]
  if (id && file && !file.includes('..') && !references.has(id) && existsSync(join(root,file))) references.set(id,file)
}

const languages = ['zh-TW','bo','en','ja','fr','es','de','ru','ko']
const translations = (text,format = value=>value) => Object.fromEntries(languages.map(lang => {
  const value = localized(text,lang === 'zh-TW' ? 'zh-Hant' : lang)
  return [lang,value && format(value)]
}).filter(([,value]) => value && value !== text))

const rows = []
function visit(entry,group,nested = false) {
  const {id,title,swiftType,keywords} = entry
  const subtitle = nested && entry.subtitle !== swiftType ? entry.subtitle : undefined
  const section = nested ? undefined : entry.section
  rows.push({
    id,title:splitTitle(title),group,titles:translations(title,splitTitle),source:references.get(id) || source,
    nested:nested || undefined,swiftType:swiftType !== id ? swiftType : undefined,keywords,
    subtitle,subtitles:subtitle && translations(subtitle),section,sections:section && translations(section)
  })
  entry.children?.forEach(item=>visit(item,group,true))
}
for (const group of catalog) for (const entry of group.children) visit(entry,group.title)
assert.equal(rows.length,new Set(rows.map(row=>row.id)).size,'目录 ID 必须唯一')
const groups = Object.fromEntries(catalog.map(({title})=>[title,translations(title)]))
const payload = new Map()
// 编译与 App 同源的筛选函数，静态目录无需运行 RN 或连接开发服务器。
const filter = ts.transpileModule(readFileSync(join(root,'App/catalogFilter.ts'),'utf8'), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText
payload.set('routes.js','// 由 Tools/phone.mjs 从工程目录生成。\n' +
  'window.jobsFilterCatalog = (() => {\nconst exports = {};\n' + filter + '\nreturn exports.filterCatalog;\n})();\n' +
  'window.jobsDemoRoutes = (() => {\n  const groups = ' +
  JSON.stringify(groups) + '\n  const routes = ' + JSON.stringify(rows) + '\n  return routes.map(route => ({...route,groups:groups[route.group]}))\n})()\n')

// 子文档只向本地取资源。不向外站提交表单，不请求真实设备权限。
const policy = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; worker-src 'self' data: blob:; form-action 'none'; base-uri 'none'"
const head = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">\n  <script src="../phone.js" data-phone></script>'
const files = readdirSync(output,{recursive:true,withFileTypes:true}).filter(item=>item.isFile()).map(item=>
  join(item.parentPath,item.name).slice(output.length+1).replaceAll('\\','/')
).filter(file=>!file.startsWith('.') && !file.includes('/.') && file !== 'metadata.json')

// Expo 输出以站点根为基址。用应用内相对链接分发，字体内联以支持 file://。
const links = new Map()
for (const file of files.filter(name=>name.startsWith('assets/'))) {
  const bytes = readFileSync(join(output,file))
  const name = 'assets/' + file.split('/').pop().replace(/\.[\da-f]{32}/,'')
  if (file.endsWith('.wasm')) {
    links.set('/'+file, 'data:application/wasm;base64,' + bytes.toString('base64'))
  } else if (file.endsWith('.ttf')) {
    links.set('/'+file, 'data:font/ttf;base64,' + bytes.toString('base64'))
  } else {
    assert.ok(!payload.has(name), '资源重名 '+name)
    links.set('/'+file,'./'+name)
    payload.set(name,bytes)
  }
}
for (const file of files.filter(name=>name.startsWith('_expo/'))) {
  const name = file.split('/').pop().split('-')[0]
  assert.ok(['index','worker'].includes(name), file)
  links.set('/'+file, name === 'index' ? './runtime.js' : './worker.js')
}
// 路径型 Worker 在 file:// 会跨源，data: Worker 又缺少 OPFS 所需的站点来源。
// 在页面内为原始 Expo Worker 创建同源 Blob URL，随对应的 iframe 一同释放。
const worker = [...links].find(([,value])=>value === './worker.js')[0]
let sourceCode = readFileSync(join(output,worker),'utf8')
for (const [path,alias] of links) sourceCode = sourceCode.replaceAll(path,alias)
// Expo SQLite 持有独占文件句柄。每个实例的 Worker 使用自己的演示目录。
function workerURL(source) {
  const slot = new URL(location.href).searchParams.get('slot') === 'hero' ? 'hero' : 'lab'
  const prefix = `if (navigator.storage?.getDirectory) {
    const directory = navigator.storage.getDirectory.bind(navigator.storage)
    navigator.storage.getDirectory = async () => (await directory()).getDirectoryHandle("jobs-rn-${slot}", {create:true})
  }\n`
  return URL.createObjectURL(new Blob([prefix,source],{type:'text/javascript'}))
}
// 离线预览也使用原生图片加载示例的固定样图，无需开放第三方网络。
const photoURL = 'https://picsum.photos/id/1039/800/540'
const photoPath = 'assets/picsum-1039.jpg'
payload.set(photoPath,readFileSync(join(import.meta.dirname,'Resources/picsum-1039.jpg')))
const embeddedWorker = '(' + workerURL + ')(' + JSON.stringify(sourceCode) + ')'
for (const [url,relative] of links) {
  if (relative !== './runtime.js') continue
  let script = readFileSync(join(output,url),'utf8')
  assert.ok(script.includes(photoURL), '核对图片加载示例的样图和离线镜像')
  script = script.replaceAll(photoURL,'./'+photoPath)
  assert.ok(script.includes(JSON.stringify(worker)), '核对 Expo Web Worker 入口')
  for (const [path,alias] of links) {
    if (path !== worker) script = script.replaceAll(path,alias)
  }
  script = script.replaceAll(JSON.stringify(worker), () => embeddedWorker)
  payload.set(relative.slice(2),script)
}
const html = readFileSync(join(output,'index.html'),'utf8').replace('<head>','<head>\n    '+head)
payload.set('app.html',html.replace(/\/_expo\/static\/js\/web\/index-[\da-f]+\.js/,'./runtime.js'))
const notices = ['@expo-google-fonts/material-symbols/LICENSE_FONT','@expo/vector-icons/LICENSE','@expo/vector-icons/build/vendor/react-native-vector-icons/LICENSE','react/LICENSE','react-native-web/LICENSE']
const photoCredit = 'PicLoadDemoVC · Andrew Coelho · https://unsplash.com/photos/VB-w_3dnyvI · https://unsplash.com/license · ' + photoURL
payload.set('licenses.txt',photoCredit+'\n\n'+notices.map(file=>file+'\n\n'+readFileSync(join(root,'node_modules',file),'utf8')).join('\n\n'))

assert.ok(payload.has('app.html') && payload.get('runtime.js').includes('connectPhone'), '检查官网嵌入入口')
const target = join(root,'.官网/Phone')
const paths = [...payload.keys()].sort()
payload.set('assets.json',JSON.stringify(paths,null,2)+'\n')
for (const [name,data] of payload) {
  assert.ok(!name.includes('..') && !name.includes('\\') && !name.startsWith('/'), name)
  if (typeof data === 'string') assert.ok(!data.includes(root) && !data.includes('sourceMappingURL=file:'))
  const file = join(target,name)
  if (existsSync(file) && readFileSync(file).equals(Buffer.from(data))) continue
  assert.ok(!check,'官网应用需要刷新：' + name)
  mkdirSync(resolve(file,'..'),{recursive:true})
  writeFileSync(file,data)
}
console.log(catalog.length+' 组，'+rows.length+' 条路由，'+paths.length+' 个文件')
