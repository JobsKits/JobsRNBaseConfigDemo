import { MicroApp } from './MicroApp';
import { OfflinePWA } from './OfflinePWA';
import { PlatformLab } from './PlatformLab';
import { Sandbox } from './Sandbox';
import { Sessions } from './Sessions';

const containerTitles = {
  JobsMicroApplicationDemoVC: '微应用 / Native-JS Bridge',
  JobsMultiSessionDemoVC: '多账户 / 会话隔离',
  JobsMPaaSDemoVC: 'mPaaS / 平台适配教学',
  JobsSandboxDemoVC: '沙箱 / 逻辑目录隔离',
  JobsPWADemoVC: 'PWA / 离线资源',
} as const;

export function supportsContainerDemo({ id }: { id: string }) {
  return Object.prototype.hasOwnProperty.call(containerTitles, id);
}

export function ContainerDemo({ id, onOpenDemo }: { id: string; onOpenDemo?: (id: string) => void }) {
  switch (id) {
    case 'JobsMicroApplicationDemoVC':
      return <MicroApp />;
    case 'JobsMultiSessionDemoVC':
      return <Sessions />;
    case 'JobsMPaaSDemoVC':
      return <PlatformLab onOpenDemo={onOpenDemo} />;
    case 'JobsSandboxDemoVC':
      return <Sandbox />;
    case 'JobsPWADemoVC':
      return <OfflinePWA />;
    default:
      return null;
  }
}
