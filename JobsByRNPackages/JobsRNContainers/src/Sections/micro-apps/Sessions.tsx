import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useEnvironment } from '@jobs-rn/shell';
import { LabFrame, useLabFrame } from '../../LabFrame';
import { Lab, LabAction, LabStageText, useLabLog, useLabText } from '../../lab';
import { labPalette, labSource, sessionHTML, sessionOrigin } from '../../pages';
import { DraftStore } from '../../storage';

type Account = 'A' | 'B';

const origins = {
  A: sessionOrigin.replace('session.', 'session-a.'),
  B: sessionOrigin.replace('session.', 'session-b.'),
};

function SessionWeb({ account, draft }: { account: Account; draft?: number }) {
  const t = useLabText();
  const { colors, dark, locale } = useEnvironment();
  const web = useLabFrame();
  const [ready, setReady] = useState(false);
  const origin = origins[account];
  const [source] = useState(() => labSource(sessionHTML, origin, dark, colors));

  useEffect(() => {
    if (!ready) return;
    const text = {
      heading: t('独立账号容器'),
      help: t('当前 Web 会话只显示所选账号的草稿。请通过原生按钮写入或读取。'),
    };
    const summary = draft === undefined
      ? t('当前 Web Store 暂无草稿')
      : t('账号 %@ 的 Web 草稿计数：%@', account, draft);
    web.send('applyLabAppearance', dark, locale, text, labPalette(colors));
    web.send('showSession', summary, draft ?? null);
  }, [account, draft, colors, dark, locale, ready, t]);

  return (
    <LabFrame
      frame={web}
      source={source}
      title={t('当前账号 %@', account)}
      height={165}
      onLoad={() => setReady(true)}
      testID={`lab.sessionWeb.${account}`}
    />
  );
}

function accountStore(account: Account) {
  return new DraftStore(`account-${account.toLowerCase()}`);
}

function loadCount(store: DraftStore) {
  const last = Number(store.read() ?? '0');
  return Number.isSafeInteger(last) ? last : 0;
}

export function Sessions() {
  const t = useLabText();
  const [active, setActive] = useState<Account>('A');
  const [snapshot, setSnapshot] = useState(0);
  const [browserDrafts, setBrowserDrafts] = useState<Partial<Record<Account, number>>>({});
  const { entries, record } = useLabLog(t => t('当前账户数据'));

  useEffect(() => {
    try {
      setSnapshot(loadCount(accountStore('A')));
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  }, [record]);

  const report = (account: Account, action: string, nativeCount: number, browserCount: number | undefined) => {
    setSnapshot(nativeCount);
    record(t => `${t(action)}\n${t('当前账号 %@', account)}  ·  ${t('原生计数')} ${nativeCount}  ·  ${t('Web 草稿')} ${browserCount ?? t('暂无 Web 草稿')}`);
  };

  const select = (account: Account, action: string) => {
    try {
      const count = loadCount(accountStore(account));
      setActive(account);
      report(account, action, count, browserDrafts[account]);
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  };

  const change = (delta: number) => {
    try {
      const store = accountStore(active);
      const next = loadCount(store) + delta;
      if (!Number.isSafeInteger(next)) {
        record(t => t('计数已到达边界。'));
        return;
      }
      store.write(String(next));
      setBrowserDrafts(previous => ({ ...previous, [active]: next }));
      report(active, delta > 0 ? '已写入 +1' : '已写入 −1', next, next);
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  };

  const reset = () => {
    try {
      accountStore(active).reset();
      setBrowserDrafts(previous => ({ ...previous, [active]: undefined }));
      report(active, '已清空当前账户数据。', 0, undefined);
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  };

  return (
    <Lab
      summary={t('在 A 点 +1，再切 B 点「读取」并试 −1。切回 A 比较各自的计数和 Web 草稿。原生计数会保留，重新进入页面时 Web 会话重新创建。')}
      feedback={<LabStageText compact>{t('当前账号 %@', active)} · {t('原生计数')} {snapshot}</LabStageText>}
      entries={entries}
      actions={
        <>
          <LabAction title={t('切换到账户 A')} testID="lab.sessionA" selected={active === 'A'} onPress={() => select('A', '已切换账户')} />
          <LabAction title={t('切换到账户 B')} testID="lab.sessionB" selected={active === 'B'} onPress={() => select('B', '已切换账户')} />
          <LabAction title={t('写入当前账户 +1')} testID="lab.sessionWrite" onPress={() => change(1)} />
          <LabAction title={t('写入当前账户 −1')} testID="lab.sessionSubtract" onPress={() => change(-1)} />
          <LabAction title={t('读取当前账户（验证隔离）')} testID="lab.sessionRead" onPress={() => select(active, '当前账户数据')} />
          <LabAction title={t('退出当前账号并清空其数据')} testID="lab.sessionReset" onPress={reset} />
        </>
      }
      stage={
        <>
          {(['A', 'B'] as const).map(account => (
            <View key={account} style={{ display: active === account ? 'flex' : 'none' }}>
              <SessionWeb account={account} draft={browserDrafts[account]} />
            </View>
          ))}
        </>
      }
    />
  );
}
