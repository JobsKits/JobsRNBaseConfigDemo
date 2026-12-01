import { createElement, type ComponentType } from 'react';
import { AudioDemo } from './audio';
import { DatabaseUsersDemo } from './DatabaseUsersDemo';
import { HTTPDemo, WebSocketDemo } from './network';
import { ObjectBoxDemo } from './ObjectBoxDemo';
import { PhotoAlbumDemo, SaltedImageDemo } from './photos';
import { AppJumpDemo, MotionDemo, OpenURLDemo } from './system';
import { ClipboardDemo, CompressionDemo } from './stringTools';
import { DecodeDemo, IdentityDemo, RandomDemo, SnowflakeDemo } from './utilities';
import { WCDBDemo } from './WCDBDemo';
import type { ServiceProps, ServiceRoute } from './ui';

export type { DemoColors, ServiceProps, ServiceRoute } from './ui';
export { compressString, decompressString, decodeImage, encodeImage, imageCodecs } from './codecs';

const screens: Record<string, ComponentType<ServiceProps>> = {
  JobsCoreDataDemoVC: DatabaseUsersDemo,
  FMDBDemoVC: DatabaseUsersDemo,
  JobsRealmDemoVC: DatabaseUsersDemo,
  WCDBDemoVC: WCDBDemo,
  ObjectBoxDemoVC: ObjectBoxDemo,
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
  return screens[id.split('.', 1)[0] ?? ''];
}

export function supportsServiceDemo(route: ServiceRoute): boolean {
  return Boolean(screenFor(route));
}

export function ServiceDemo(props: ServiceProps) {
  const Screen = screenFor(props);
  return Screen ? createElement(Screen, { ...props, key: props.id }) : null;
}
