import { useState } from 'react';
import { type LabMessage, Lab, LabAction, LabStageText, useLabLog, useLabText } from '../../lab';
import { MicroApp, microAppID, microAppPackage } from './MicroApp';

interface MiniPlatformAdapter {
  readonly currentUser: string | undefined;
  toggleLogin(): void;
  packageInfo(): typeof microAppPackage;
  validateOpen(appId: string): void;
}

class LocalMiniPlatformAdapter implements MiniPlatformAdapter {
  currentUser: string | undefined;

  toggleLogin() {
    this.currentUser = this.currentUser === undefined ? 'learning-user' : undefined;
  }

  packageInfo() {
    if (!microAppPackage.html) throw new Error('离线包缺失，请重新构建主 App。');
    return microAppPackage;
  }

  validateOpen(appID: string) {
    if (!this.currentUser) throw new Error('已拒绝打开：请先登录教学账号。');
    if (appID !== microAppID) throw new Error('已拒绝打开：appId 未注册。');
    this.packageInfo();
  }
}

export function PlatformLab({ onOpenDemo }: { onOpenDemo?: (id: string) => void }) {
  const t = useLabText();
  const [adapter] = useState<MiniPlatformAdapter>(() => new LocalMiniPlatformAdapter());
  const [loggedIn, setLoggedIn] = useState(false);
  const [packageDetails, setPackageDetails] = useState<LabMessage>();
  const [inlineContainer, setInlineContainer] = useState(false);
  const { entries, record } = useLabLog(t => t('教学平台已就绪'));

  const describe = () => {
    try {
      const info = adapter.packageInfo();
      const bytes = encodeURI(info.html).replace(/%[0-9a-f]{2}/gi, 'x').length;
      const details: LabMessage = t => `appId: ${microAppID}\n${t('版本')} ${info.version}\n${t('入口')} ${info.entry}\n${t('包大小')} ${bytes} B\n${t('App 内置资源（未接云端发布）')}`;
      setPackageDetails(() => details);
      record(details);
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  };

  const open = (id: string) => {
    try {
      adapter.validateOpen(id);
      record(t => t('校验通过，进入已注册微应用。'));
      if (onOpenDemo) onOpenDemo('JobsMicroApplicationDemoVC');
      else setInlineContainer(true);
    } catch (error) {
      record(t => t(error instanceof Error ? error.message : String(error)));
    }
  };

  if (inlineContainer) {
    return (
      <>
        <LabAction title={t('返回')} testID="lab.mpaasBack" onPress={() => setInlineContainer(false)} />
        <MicroApp />
      </>
    );
  }

  return (
    <Lab
      summary={t('本地教学适配器，未接商用 mPaaS SDK。先尝试打开未登录的应用，再登录、查询目录并进入同一个微应用容器。')}
      entries={entries}
      actions={
        <>
          <LabAction title={t(loggedIn ? '退出教学账号' : '登录教学账号')} testID="lab.mpaasLogin" onPress={() => {
            adapter.toggleLogin();
            const hasUser = adapter.currentUser !== undefined;
            setLoggedIn(hasUser);
            record(t => t(hasUser ? '教学账号登录成功；仅创建本地演示身份。' : '已退出教学账号。'));
          }} />
          <LabAction title={t('读取注册目录与本地包')} testID="lab.mpaasCatalog" onPress={describe} />
          <LabAction title={t('打开已注册微应用')} testID="lab.mpaasOpen" onPress={() => open(microAppID)} />
          <LabAction title={t('测试拒绝：未注册 appId')} testID="lab.mpaasInvalid" onPress={() => open('unregistered.app')} />
        </>
      }
      stage={
        <LabStageText>
          {t('宿主 App')}{'\n↓ JobsMiniPlatformAdapter\n'}
          {t('鉴权 / 注册目录 / 离线包 / 路由')}{'\n↓\n'}
          {t('WebView + 白名单 Bridge')}
          {packageDetails ? `\n\n${packageDetails(t)}` : ''}
        </LabStageText>
      }
    />
  );
}
