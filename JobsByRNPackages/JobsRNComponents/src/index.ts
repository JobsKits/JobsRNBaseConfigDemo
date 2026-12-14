import { createElement, type ComponentType } from 'react';
import type { ComponentDemoProps, ComponentRoute, ColorsProps } from './Controls';
import { AnimatedNumbersDemo, MultiTimerDemo, TimerManagerDemo, WorkerDemo } from './Sections/timers/AdvancedTimers';
import { BrowserDemo, CoreTextDemo, LiveCommentDemo, PromiseDemo, RichTextDemo, TextRepresentationDemo, TraitsDemo } from './Sections/shared/ContentLabs';
import { CardStackDemo, DockingDemo, LikeDemo, WalletDemo } from './Sections/visual-effects/Effects';
import { extraUIKitRoutes } from './Sections/shared/ExtraUIKit';
import { ExcelDemo, WorkbookDemo } from './Sections/utilities/Excel';
import { DashboardDemo, GestureUnlockDemo, SlideUnlockDemo } from './Sections/system-ui/Gestures';
import { NumberStepperDemo, PickerDemo, SearcherDemo, TextFieldDemo, TextViewDemo } from './Sections/system-ui/Inputs';
import { CalendarDemo, ContextMenuDemo, DouyinDemo, FoldTableDemo, MarqueeDemo, RefreshDemo } from './Sections/system-ui/Lists';
import { ImageLoadingDemo, ImageRotationDemo } from './Sections/shared/MediaEffects';
import { AlertsDemo, DropdownDemo, EntryKitDemo, PresentationDemo } from './Sections/navigation/Overlays';
import { ButtonLayoutDemo, ButtonStatesDemo, ControlEventsDemo, LabelBehaviorDemo, LabelScrollingDemo, LayoutDemo, ToastExamples } from './Sections/shared/Previews';
import { SkeletonDemo, TaskCenterDemo } from './Sections/timers/Tasks';
import { BulletTextDemo, GraphicCaptchaDemo, InteractiveLabelDemo, LabelRotationDemo, SystemButtonDemo } from './Sections/labels/TextLabs';
import { ClockDemo, CountdownDemo, FuseDemo, ProgressDemo, TimerDemo } from './Sections/timers/Timers';

export type { ComponentDemoProps, ComponentRoute, DemoColors } from './Controls';
export { Action, Card, DemoPage, Field, Label, Segmented, Step } from './Controls';

const screens: Readonly<Record<string, ComponentType<ColorsProps>>> = {
  ...extraUIKitRoutes,
  BaseWebViewDemoVC: BrowserDemo,
  JobsImageRotationDemoVC: ImageRotationDemo,
  PicLoadDemoVC: ImageLoadingDemo,
  CoreTextLearningDemoVC: CoreTextDemo,
  JobsTextDemoVC: TextRepresentationDemo,
  LiveCommentDemoVC: LiveCommentDemo,
  PromiseKitDemoVC: PromiseDemo,
  RichTextDemoVC: RichTextDemo,
  TraitChangeDemoVC: TraitsDemo,
  AnimatedButtonNumberDemoVC: ({ colors }) => createElement(AnimatedNumbersDemo, { colors, button: true }),
  AnimationEffectLabelDemoVC: AnimatedNumbersDemo,
  BRPickerDemoVC: PickerDemo,
  ClockDemoVC: ClockDemo,
  FSPopoverDemoVC: DropdownDemo,
  FTDashboadDemoVC: DashboardDemo,
  FoldTableDemoVC: FoldTableDemo,
  GestureUnlockDemoVC: GestureUnlockDemo,
  JobsButtonDemoVC: ButtonLayoutDemo,
  JobsBulletTextDemoVC: BulletTextDemo,
  JobsCardStackDemoVC: CardStackDemo,
  JobsContextMenuDemoVC: ContextMenuDemo,
  JobsControlEventsDemoVC: ControlEventsDemo,
  JobsCountdownDemoVC: CountdownDemo,
  JobsCountdownLayerDemoVC: FuseDemo,
  JobsDockingScrollDemoVC: DockingDemo,
  JobsDouyinRefreshDemoVC: DouyinDemo,
  JobsInteractiveLabelDemoVC: InteractiveLabelDemo,
  JobsLabelBehaviorDemoVC: LabelBehaviorDemo,
  JobsLabelRotationDemoVC: LabelRotationDemo,
  JobsLongPressLikeDemoVC: LikeDemo,
  JobsMarqueeDemoVC: MarqueeDemo,
  JobsMultiTimerTableDemoVC: MultiTimerDemo,
  JobsProgressDemoVC: ({ colors }) => createElement(ProgressDemo, { colors, custom: true }),
  JobsSideDrawerDemoVC: ({ colors }) => createElement(PresentationDemo, { colors, variant: 'drawer' }),
  JobsSwiftExcelDemoVC: ExcelDemo,
  JobsSwiftCalendarDemoVC: CalendarDemo,
  JobsSwiftGraphicCaptchaDemoVC: GraphicCaptchaDemo,
  JobsSwiftNumberStepperDemoVC: NumberStepperDemo,
  JobsSwiftSearcherDemoVC: SearcherDemo,
  JobsSwiftRefresherDemoVC: RefreshDemo,
  JobsSysProgressDemoVC: ProgressDemo,
  JobsTimerMgrDemoVC: TimerManagerDemo,
  JobsViewPushDemoVC: ({ colors }) => createElement(PresentationDemo, { colors, variant: 'viewPush' }),
  JobsWalletDemoVC: WalletDemo,
  JobsWorkerDemoVC: WorkerDemo,
  LunarDemoVC: ({ colors }) => createElement(CalendarDemo, { colors, lunar: true }),
  SafetyPresentDemoVC: ({ colors }) => createElement(PresentationDemo, { colors, variant: 'present' }),
  SafetyPushDemoVC: ({ colors }) => createElement(PresentationDemo, { colors, variant: 'push' }),
  SkeletonViewDemoVC: SkeletonDemo,
  SlideToUnlockDemoVC: SlideUnlockDemo,
  SnapKitAnimationDemoVC: LayoutDemo,
  SwiftEntryKitDemoVC: EntryKitDemo,
  TaskCenterComponentDemoVC: TaskCenterDemo,
  TimerDemoVC: TimerDemo,
  ToastDemoVC: ToastExamples,
  UIAlertDemoVC: AlertsDemo,
  UIButtonBackgroundColorDemoVC: ButtonStatesDemo,
  UIButtonDemoVC: SystemButtonDemo,
  UILabelScrollingDemoVC: LabelScrollingDemo,
  UITextFieldDemoVC: TextFieldDemo,
  UITextViewDemoVC: TextViewDemo,
  XLSXDemoVC: WorkbookDemo,
};

function resolve(route: ComponentRoute) {
  if (Object.prototype.hasOwnProperty.call(screens, route.id)) return screens[route.id];
  const type = route.source?.split('/').at(-1)?.replace(/\.swift$/, '');
  if (type && Object.prototype.hasOwnProperty.call(screens, type)) return screens[type];
  return undefined;
}

export function supportsComponentDemo(route: ComponentRoute) {
  return resolve(route) !== undefined;
}

export function ComponentDemo(props: ComponentDemoProps) {
  const Screen = resolve(props);
  return Screen ? createElement(Screen, { colors: props.colors }) : null;
}

export { JobsAuthDoor, type JobsAuthError, type JobsAuthMode, type JobsAuthSubmit, type JobsAuthSuggestion } from './AuthDoor';
