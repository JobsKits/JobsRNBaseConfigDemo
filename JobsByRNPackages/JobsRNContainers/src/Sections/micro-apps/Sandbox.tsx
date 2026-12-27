import { useEffect, useRef, useState } from 'react';
import { formatLocale, useEnvironment } from '@jobs-rn/shell';
import { type LabMessage, Lab, LabAction, LabStageText, useLabLog, useLabText } from '../../lab';
import { DraftStore } from '../../storage';

type Module = 'module-a' | 'module-b';

export function Sandbox() {
  const [active, setActive] = useState<Module>('module-a');
  const [draft, setDraft] = useState<string>();
  const [directory, setDirectory] = useState('');
  const sequence = useRef(0);
  const { locale } = useEnvironment();
  const t = useLabText();
  const { entries, record } = useLabLog(t => t('当前目录'));
  const next = active === 'module-a' ? 'module-b' : 'module-a';

  useEffect(() => {
    try {
      const store = new DraftStore('module-a');
      setDirectory(store.uri);
      setDraft(store.read());
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  }, [record]);

  const perform = (namespace: Module, action: (store: DraftStore) => LabMessage) => {
    try {
      const store = new DraftStore(namespace);
      const message = action(store);
      const current = store.read();
      setDirectory(store.uri);
      setDraft(current);
      record(t => `${message(t)}\n${namespace}：${current ?? t('暂无草稿，点击写入后重新读取。')}`);
      return true;
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
      return false;
    }
  };

  return (
    <Lab
      summary={t('同一 App 容器中的 module-a / module-b 各有一份草稿。写入后切换读取，测试 ../ 越界与清空当前模块。')}
      entries={entries}
      stage={<LabStageText>{active}{'\n'}{directory}{'\n\n'}{draft ?? t('暂无草稿，点击写入后重新读取。')}</LabStageText>}
      actions={
        <>
          <LabAction title={t('切换到 %@', next)} testID="lab.sandboxSwitch" onPress={() => {
            if (perform(next, () => t => t('当前目录'))) setActive(next);
          }} />
          <LabAction title={t('写入当前模块草稿')} testID="lab.sandboxWrite" onPress={() => {
            perform(active, store => {
              sequence.current += 1;
              const date = new Date().toLocaleString(formatLocale(locale));
              store.write(t('%@ 的草稿 #%d，保存于 %@', active, sequence.current, date));
              return t => t('写入成功：%@ / draft.txt', active);
            });
          }} />
          <LabAction title={t('重新读取当前模块')} testID="lab.sandboxRead" onPress={() => perform(active, () => t => t('当前目录'))} />
          <LabAction title={t('测试拒绝：../module-b/draft.txt')} testID="lab.sandboxEscape" onPress={() => {
            perform(active, store => {
              const value = store.read('../module-b/draft.txt');
              return () => value ?? '';
            });
          }} />
          <LabAction title={t('清空当前模块草稿')} testID="lab.sandboxReset" onPress={() => {
            perform(active, store => {
              store.reset();
              return t => t('已清空 %@，其它模块不受影响。', active);
            });
          }} />
        </>
      }
    />
  );
}
