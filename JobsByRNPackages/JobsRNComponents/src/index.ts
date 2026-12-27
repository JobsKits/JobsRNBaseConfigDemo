import { createElement, type ComponentType } from 'react';
import type { ComponentDemoProps, ComponentRoute, ColorsProps } from '@jobs-rn/controls';
import { portableScreens } from './portableScreens';
import { BrowserDemo, CoreTextDemo, LiveCommentDemo, PromiseDemo, RichTextDemo, TextRepresentationDemo, TraitsDemo } from './Sections/shared/ContentLabs';
import { extraUIKitRoutes } from './Sections/shared/ExtraUIKit';
import { ExcelDemo, WorkbookDemo } from './Sections/utilities/Excel';
import { DashboardDemo, GestureUnlockDemo, SlideUnlockDemo } from './Sections/system-ui/Gestures';
import { NumberStepperDemo, PickerDemo, SearcherDemo, TextFieldDemo, TextViewDemo } from './Sections/system-ui/Inputs';
import { CalendarDemo, ContextMenuDemo, DouyinDemo, FoldTableDemo, MarqueeDemo, RefreshDemo } from './Sections/system-ui/Lists';
import { AlertsDemo, DropdownDemo, EntryKitDemo, PresentationDemo } from './Sections/navigation/Overlays';

export type { ComponentDemoProps, ComponentRoute, DemoColors } from '@jobs-rn/controls';
export { Action, Card, DemoPage, Field, Label, Segmented, Step } from '@jobs-rn/controls';

const screens: Readonly<Record<string, ComponentType<ColorsProps>>> = {
  ...extraUIKitRoutes,
  ...portableScreens,
  BaseWebViewDemoVC: BrowserDemo,
  CoreTextLearningDemoVC: CoreTextDemo,
  JobsTextDemoVC: TextRepresentationDemo,
  LiveCommentDemoVC: LiveCommentDemo,
  PromiseKitDemoVC: PromiseDemo,
  RichTextDemoVC: RichTextDemo,
  TraitChangeDemoVC: TraitsDemo,
  BRPickerDemoVC: PickerDemo,
  FSPopoverDemoVC: DropdownDemo,
  FTDashboadDemoVC: DashboardDemo,
  FoldTableDemoVC: FoldTableDemo,
  GestureUnlockDemoVC: GestureUnlockDemo,
  JobsContextMenuDemoVC: ContextMenuDemo,
  JobsDouyinRefreshDemoVC: DouyinDemo,
  JobsMarqueeDemoVC: MarqueeDemo,
  JobsSideDrawerDemoVC: props => createElement(PresentationDemo, { ...props, variant: 'drawer' }),
  JobsSwiftExcelDemoVC: ExcelDemo,
  JobsSwiftCalendarDemoVC: CalendarDemo,
  JobsSwiftNumberStepperDemoVC: NumberStepperDemo,
  JobsSwiftSearcherDemoVC: SearcherDemo,
  JobsSwiftRefresherDemoVC: RefreshDemo,
  JobsViewPushDemoVC: props => createElement(PresentationDemo, { ...props, variant: 'viewPush' }),
  LunarDemoVC: props => createElement(CalendarDemo, { ...props, lunar: true }),
  SafetyPresentDemoVC: props => createElement(PresentationDemo, { ...props, variant: 'present' }),
  SafetyPushDemoVC: props => createElement(PresentationDemo, { ...props, variant: 'push' }),
  SlideToUnlockDemoVC: SlideUnlockDemo,
  SwiftEntryKitDemoVC: EntryKitDemo,
  UIAlertDemoVC: AlertsDemo,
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
  return Screen ? createElement(Screen, { colors: props.colors, locale: props.locale, t: props.t }) : null;
}

export { JobsAuthDoor, type JobsAuthError, type JobsAuthMode, type JobsAuthSubmit, type JobsAuthSuggestion } from '@jobs-rn/auth-door';
