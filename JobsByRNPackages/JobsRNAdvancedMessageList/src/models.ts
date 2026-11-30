import type { ReactNode } from 'react';

export type JobsAdvancedMessageAction = {
  id: string;
  title: string;
  destructive?: boolean;
  onPress: (item: JobsAdvancedMessageItem) => void;
};

export type JobsAdvancedMessageLayout = { kind: 'table' } | { kind: 'grid'; columns: number };

export type JobsAdvancedMessageStrings = {
  edit: string;
  done: string;
  delete: string;
  cancel: string;
  close: string;
  pin: string;
  unpin: string;
  selectAll: string;
  deselectAll: string;
  list: string;
  grid: string;
  empty: string;
  deletePrompt: (count: number) => string;
};

export class JobsAdvancedMessageItem {
  title = '';
  subtitle?: string;
  time?: string;
  isPinned = false;
  onTap?: (item: JobsAdvancedMessageItem) => void;
  renderContent?: (item: JobsAdvancedMessageItem) => ReactNode;
  renderSelection?: (selected: boolean, item: JobsAdvancedMessageItem) => ReactNode;
  swipeActions?: (item: JobsAdvancedMessageItem) => readonly JobsAdvancedMessageAction[];

  constructor(readonly id: string) {}

  byTitle(value: string): this {
    this.title = value;
    return this;
  }

  bySubtitle(value?: string): this {
    this.subtitle = value;
    return this;
  }

  byTime(value?: string): this {
    this.time = value;
    return this;
  }

  byPinned(value = true): this {
    this.isPinned = value;
    return this;
  }

  byTap(action: NonNullable<JobsAdvancedMessageItem['onTap']>): this {
    this.onTap = action;
    return this;
  }

  byContent(builder: NonNullable<JobsAdvancedMessageItem['renderContent']>): this {
    this.renderContent = builder;
    return this;
  }

  bySelectionView(builder: NonNullable<JobsAdvancedMessageItem['renderSelection']>): this {
    this.renderSelection = builder;
    return this;
  }

  bySwipeActions(builder: NonNullable<JobsAdvancedMessageItem['swipeActions']>): this {
    this.swipeActions = builder;
    return this;
  }
}

export class JobsAdvancedMessageListConfig {
  title?: string;
  items: readonly JobsAdvancedMessageItem[] = [];
  layout: JobsAdvancedMessageLayout = { kind: 'table' };
  allowsContextMenu = true;
  showsLayoutSwitcher = false;
  strings?: Partial<JobsAdvancedMessageStrings>;
  renderListCell?: (item: JobsAdvancedMessageItem, content: ReactNode) => ReactNode;
  renderGridCell?: (item: JobsAdvancedMessageItem, content: ReactNode) => ReactNode;
  onDelete?: (items: readonly JobsAdvancedMessageItem[]) => readonly string[] | void;
  onPinChange?: (item: JobsAdvancedMessageItem, pinned: boolean) => void;

  byItems(items: readonly JobsAdvancedMessageItem[]): this {
    this.items = items;
    return this;
  }

  byListTitle(value?: string): this {
    this.title = value;
    return this;
  }

  byLayout(value: JobsAdvancedMessageLayout): this {
    this.layout = value;
    return this;
  }

  byAllowsContextMenu(value: boolean): this {
    this.allowsContextMenu = value;
    return this;
  }

  byShowsLayoutSwitcher(value = true): this {
    this.showsLayoutSwitcher = value;
    return this;
  }

  byStrings(value: Partial<JobsAdvancedMessageStrings>): this {
    this.strings = value;
    return this;
  }

  byListCell(builder: NonNullable<JobsAdvancedMessageListConfig['renderListCell']>): this {
    this.renderListCell = builder;
    return this;
  }

  byGridCell(builder: NonNullable<JobsAdvancedMessageListConfig['renderGridCell']>): this {
    this.renderGridCell = builder;
    return this;
  }

  byOnDelete(action: NonNullable<JobsAdvancedMessageListConfig['onDelete']>): this {
    this.onDelete = action;
    return this;
  }

  byOnPinChange(action: NonNullable<JobsAdvancedMessageListConfig['onPinChange']>): this {
    this.onPinChange = action;
    return this;
  }
}
