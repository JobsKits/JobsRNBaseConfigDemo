import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// 只在独立测试入口绑定真实的按钮回调与已挂载原生视图。产品入口和包代码不含巡检开关。
const root = resolve(import.meta.dirname, '../../..');
const output = join(root, 'build/native-audit');
const destination = join(output, 'App');
mkdirSync(destination, { recursive: true });
const original = file => readFileSync(join(root, file), 'utf8');
function replace(source, from, to) {
  if (!source.includes(from)) throw Error('巡检入口需要同步更新 ' + from);
  return source.replace(from, to);
}
for (const file of readdirSync(join(root, 'App')).filter(name => /\.tsx?$/.test(name))) {
  let source = original('App/' + file).replaceAll('../Assets/', '../../../Assets/');
  if (file === 'App.tsx') {
    source = "import { ShellPage } from '../drive';\n" + source;
    source = replace(source, 'useState(prefs.showSplash)', 'useState(false)');
    source = replace(source, '<Stack.Navigator screenOptions={{', "<Stack.Navigator screenLayout={({ route, navigation, children }) => route.name === 'Home' || route.name === 'Demo' ? children : <ShellPage id={route.name} navigation={navigation}>{children}</ShellPage>} screenOptions={{ animation: 'none',");
  }
  if (file === 'Demo.tsx' || file === 'Home.tsx') {
    source = "import { useInspection, bind } from '../drive';\n" + source;
    if (file === 'Home.tsx') {
      source = replace(source, 'onPress={() => { setMenu(false); setDrawer(true); }}', "onPress={bind('drawer', () => { setMenu(false); setDrawer(true); })}");
      source = replace(source, 'onPress={() => setDrawer(false)}', "onPress={bind('dismiss-drawer', () => setDrawer(false))}");
      source = replace(source, "const [expanded,", "const inspection = useInspection('Home', navigation);\n  const [expanded,");
      source = replace(source, '<View style={[styles.page, {\n      backgroundColor:', '<View ref={inspection} collapsable={false} style={[styles.page, {\n      backgroundColor:');
      source = replace(source, 'onPress={() => openDemo(item)}', "onPress={bind('demo-' + item.id, () => openDemo(item))}");
      source = replace(source, 'onPress={() => reorder ? undefined : toggleGroup(group.id)}', "onPress={bind('group-' + group.id, () => reorder ? undefined : toggleGroup(group.id))}");
    } else {
      source = replace(source, 'const item = entries.get', 'const inspection = useInspection(route.params.id, navigation);\n  const item = entries.get');
      source = replace(source, '<View style={[styles.page, { backgroundColor:', '<View ref={inspection} collapsable={false} style={[styles.page, { backgroundColor:');
      source = replace(source, 'onPress={() => setMenu(open => !open)}', "onPress={bind('menu', () => setMenu(open => !open))}");
      source = replace(source, "onPress={() => navigation.push('Demo', { id: child.id })}", "onPress={bind('demo-' + child.id, () => navigation.push('Demo', { id: child.id }))}");
      source = replace(source, 'onBack={() => navigation.goBack()}', "onBack={bind('back', () => navigation.goBack())}");
    }
  }
  if (file === 'Settings.tsx' || file === 'Device.tsx') {
    source = "import { bind } from '../drive';\n" + source;
    if (file === 'Settings.tsx') {
      source = replace(source, 'testID="jobs-rn-theme-cycle" onPress={() => {', "testID='jobs-rn-theme-cycle' onPress={bind('cycle', () => {");
      source = replace(source, 'if (next) update({ theme: next[0] });\n          }} separate', 'if (next) update({ theme: next[0] });\n          })} separate');
    } else {
      source = replace(source, 'onPress={() => setMenu(!menu)}', "onPress={bind('menu', () => setMenu(!menu))}");
    }
  }
  if (file === 'QuickPreferences.tsx') {
    source = "import { bind } from '../drive';\n" + source;
    source = replace(source, 'onPress={() => { update({ theme: id }); onSelect(); }}', "onPress={bind('mode-' + id, () => { update({ theme: id }); onSelect(); })}");
  }
  writeFileSync(join(destination, file), source);
}
copyFileSync(join(root, 'index.ts'), join(output, 'index.ts'));
copyFileSync(join(import.meta.dirname, 'drive.js'), join(output, 'drive.js'));
