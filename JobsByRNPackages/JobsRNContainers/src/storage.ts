import { Directory, File, Paths } from 'expo-file-system';

const namespaceRoot = new Directory(Paths.document, 'JobsMicroAppLab');
const validFilename = /^[a-zA-Z0-9_-]{1,60}\.[a-zA-Z0-9]{1,8}$/;

export class DraftStore {
  private readonly directory: Directory;

  constructor(namespace: string) {
    if (!/^[a-z0-9-]{1,40}$/.test(namespace)) {
      throw new Error('已拒绝越界路径：仅允许当前命名空间内的普通文件名。');
    }
    this.directory = new Directory(namespaceRoot, namespace);
  }

  get uri() {
    return this.directory.uri;
  }

  read(filename = 'draft.txt'): string | undefined {
    const file = this.file(filename);
    return file.exists ? file.textSync() : undefined;
  }

  write(value: string, filename = 'draft.txt') {
    const target = this.file(filename);
    this.directory.create({ intermediates: true, idempotent: true });
    target.writeSync(value);
  }

  reset() {
    const file = this.file('draft.txt');
    if (file.exists) file.delete();
  }

  private file(filename: string) {
    if (!validFilename.test(filename)) {
      throw new Error('已拒绝越界路径：仅允许当前命名空间内的普通文件名。');
    }
    return new File(this.directory, filename);
  }
}
