import { createElement, type ComponentType } from 'react';
import type { ColorsProps } from './Controls';
import { AnimatedNumbersDemo, MultiTimerDemo, TimerManagerDemo, WorkerDemo } from './Sections/timers/AdvancedTimers';
import { CardStackDemo, DockingDemo, LikeDemo, WalletDemo } from './Sections/visual-effects/Effects';
import { ImageLoadingDemo, ImageRotationDemo } from './Sections/shared/MediaEffects';
import { ButtonLayoutDemo, ButtonStatesDemo, ControlEventsDemo, LabelBehaviorDemo, LabelScrollingDemo, LayoutDemo, ToastExamples } from './Sections/shared/Previews';
import { SkeletonDemo, TaskCenterDemo } from './Sections/timers/Tasks';
import { BulletTextDemo, GraphicCaptchaDemo, InteractiveLabelDemo, LabelRotationDemo, SystemButtonDemo } from './Sections/labels/TextLabs';
import { ClockDemo, CountdownDemo, FuseDemo, ProgressDemo, TimerDemo } from './Sections/timers/Timers';

// 保持此入口只依赖 React 和 RN 核心组件，桌面与鸿蒙不加载手机端的原生插件。
export const portableScreens: Readonly<Record<string, ComponentType<ColorsProps>>> = {
  JobsImageRotationDemoVC: ImageRotationDemo,
  PicLoadDemoVC: ImageLoadingDemo,
  AnimatedButtonNumberDemoVC: ({ colors }) => createElement(AnimatedNumbersDemo, { colors, button: true }),
  AnimationEffectLabelDemoVC: AnimatedNumbersDemo,
  ClockDemoVC: ClockDemo,
  JobsButtonDemoVC: ButtonLayoutDemo,
  JobsBulletTextDemoVC: BulletTextDemo,
  JobsCardStackDemoVC: CardStackDemo,
  JobsControlEventsDemoVC: ControlEventsDemo,
  JobsCountdownDemoVC: CountdownDemo,
  JobsCountdownLayerDemoVC: FuseDemo,
  JobsDockingScrollDemoVC: DockingDemo,
  JobsInteractiveLabelDemoVC: InteractiveLabelDemo,
  JobsLabelBehaviorDemoVC: LabelBehaviorDemo,
  JobsLabelRotationDemoVC: LabelRotationDemo,
  JobsLongPressLikeDemoVC: LikeDemo,
  JobsMultiTimerTableDemoVC: MultiTimerDemo,
  JobsProgressDemoVC: ({ colors }) => createElement(ProgressDemo, { colors, custom: true }),
  JobsSwiftGraphicCaptchaDemoVC: GraphicCaptchaDemo,
  JobsSysProgressDemoVC: ProgressDemo,
  JobsTimerMgrDemoVC: TimerManagerDemo,
  JobsWalletDemoVC: WalletDemo,
  JobsWorkerDemoVC: WorkerDemo,
  SkeletonViewDemoVC: SkeletonDemo,
  SnapKitAnimationDemoVC: LayoutDemo,
  TaskCenterComponentDemoVC: TaskCenterDemo,
  TimerDemoVC: TimerDemo,
  ToastDemoVC: ToastExamples,
  UIButtonBackgroundColorDemoVC: ButtonStatesDemo,
  UIButtonDemoVC: SystemButtonDemo,
  UILabelScrollingDemoVC: LabelScrollingDemo,
};
