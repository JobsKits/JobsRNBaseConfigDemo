import { createElement, type ComponentType } from 'react';
import { AudioDemo } from './Sections/system-hardware/audio';
import { DatabaseUsersDemo } from './Sections/database/DatabaseUsersDemo';
import { HTTPDemo, WebSocketDemo } from './Sections/networking/network';
import { JobsMobileDBDemo } from './Sections/database/JobsMobileDBDemo';
import { ObjectBoxDemo } from './Sections/database/ObjectBoxDemo';
import { PhotoAlbumDemo, SaltedImageDemo } from './Sections/shared/photos';
import { AppJumpDemo, MotionDemo, OpenURLDemo } from './Sections/system-hardware/system';
import { ClipboardDemo, CompressionDemo } from './Sections/utilities/stringTools';
import { DecodeDemo, IdentityDemo, RandomDemo, SnowflakeDemo } from './Sections/utilities/utilities';
import { WCDBDemo } from './Sections/database/WCDBDemo';
import type { ServiceProps, ServiceRoute } from './ui';

export type { DemoColors, ServiceProps, ServiceRoute } from './ui';
export { compressString, decompressString, decodeImage, encodeImage, imageCodecs } from '@jobs-rn/codecs';

const screens: Record<string, ComponentType<ServiceProps>> = {
  JobsCoreDataDemoVC: DatabaseUsersDemo,
  FMDBDemoVC: DatabaseUsersDemo,
  JobsRealmDemoVC: DatabaseUsersDemo,
  WCDBDemoVC: WCDBDemo,
  ObjectBoxDemoVC: ObjectBoxDemo,
  JobsMobileDBDemo,
  JobsAppJumpDemoVC: AppJumpDemo,
  JobsAudioRecorderDemoVC: AudioDemo,
  JobsVoicePlaybackDemoVC: AudioDemo,
  JobsCoreMotionDemoVC: MotionDemo,
  JobsClipboardCueDemoVC: ClipboardDemo,
  JobsOpenDemoVC: OpenURLDemo,
  JobsStringCompressionDemoVC: CompressionDemo,
  JobsRandomNumberDemoVC: RandomDemo,
  CNIDDemoVC: IdentityDemo,
  SafeCodableDemoVC: DecodeDemo,
  SnowflakeDemoVC: SnowflakeDemo,
  JobsNetworkingListDemoVC: HTTPDemo,
  JobsNetworkingDemoVC: HTTPDemo,
  YTKNetworkDemoVC: HTTPDemo,
  MoyaDemoVC: HTTPDemo,
  AFDemoVC: HTTPDemo,
  JobsWebSocketDemoVC: WebSocketDemo,
  PhotoAlbumDemoVC: PhotoAlbumDemo,
  JobsSaltedImageStoreDemoVC: SaltedImageDemo,
};

function screenFor({ id }: ServiceRoute): ComponentType<ServiceProps> | undefined {
  const key = id.split('.', 1)[0] ?? '';
  return Object.prototype.hasOwnProperty.call(screens, key) ? screens[key] : undefined;
}

export function supportsServiceDemo(route: ServiceRoute): boolean {
  return Boolean(screenFor(route));
}

export function ServiceDemo(props: ServiceProps) {
  const Screen = screenFor(props);
  return Screen ? createElement(Screen, { ...props, key: props.id }) : null;
}
