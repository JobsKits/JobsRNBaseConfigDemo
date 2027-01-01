import { EngineBridge } from './Sections/micro-apps/EngineBridge';
import { JobsRemoteKitsDemo } from './Sections/micro-apps/JobsRemoteKits';
import { MicroApp } from './Sections/micro-apps/MicroApp';
import { OfflinePWA } from './Sections/micro-apps/OfflinePWA';
import { PlatformLab } from './Sections/micro-apps/PlatformLab';
import { Sandbox } from './Sections/micro-apps/Sandbox';
import { Sessions } from './Sections/micro-apps/Sessions';

const containerTitles = {
  UnityDemoVC: 'Unity WebGL',
  FlutterDemoVC: 'Flutter Web',
  JobsMicroApplicationDemoVC: '微应用 / Native-JS Bridge',
  JobsMultiSessionDemoVC: '多账户 / 会话隔离',
  JobsMPaaSDemoVC: 'mPaaS / 平台适配教学',
  JobsSandboxDemoVC: '沙箱 / 逻辑目录隔离',
  JobsRemoteKitsDemo: 'JobsRemoteKits',
  JobsPWADemoVC: 'PWA / 离线资源',
} as const;

export function supportsContainerDemo({ id }: { id: string }) {
  return Object.prototype.hasOwnProperty.call(containerTitles, id);
}

export function ContainerDemo({ id, onOpenDemo }: { id: string; onOpenDemo?: (id: string) => void }) {
  switch (id) {
    case 'UnityDemoVC':
      return <EngineBridge key={id} engine="unity" />;
    case 'FlutterDemoVC':
      return <EngineBridge key={id} engine="flutter" />;
    case 'JobsMicroApplicationDemoVC':
      return <MicroApp />;
    case 'JobsMultiSessionDemoVC':
      return <Sessions />;
    case 'JobsMPaaSDemoVC':
      return <PlatformLab onOpenDemo={onOpenDemo} />;
    case 'JobsSandboxDemoVC':
      return <Sandbox />;
    case 'JobsRemoteKitsDemo':
      return <JobsRemoteKitsDemo />;
    case 'JobsPWADemoVC':
      return <OfflinePWA />;
    default:
      return null;
  }
}
