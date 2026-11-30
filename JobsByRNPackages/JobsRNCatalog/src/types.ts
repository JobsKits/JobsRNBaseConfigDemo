export interface CatalogEntry {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon?: string;
  readonly source?: string;
  readonly swiftType?: string;
  readonly swiftAvailability?: 'device' | 'debug';
  readonly section?: string;
  readonly keywords?: readonly string[];
  readonly children?: readonly CatalogEntry[];
}
