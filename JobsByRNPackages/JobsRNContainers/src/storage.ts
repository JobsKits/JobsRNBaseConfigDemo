import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const root = 'JobsMicroAppLab';
const validFilename = /^[a-zA-Z0-9_-]{1,60}\.[a-zA-Z0-9]{1,8}$/;

export class DraftStore {
  private readonly directory?: Directory;
  readonly uri: string;

  constructor(namespace: string) {
    if (!/^[a-z0-9-]{1,40}$/.test(namespace)) {
      throw new Error('已拒绝越界路径：仅允许当前命名空间内的普通文件名。');
    }
    // 浏览器无法读取 Expo 的原生文档目录。两端共用命名空间和文件名校验。
    if (Platform.OS === 'web') {
      this.uri = `localStorage://${root}/${namespace}/`;
    } else {
      this.directory = new Directory(Paths.document, root, namespace);
      this.uri = this.directory.uri;
    }
  }

  read(filename = 'draft.txt'): string | undefined {
    const file = this.file(filename);
    if (typeof file === 'string') return localStorage.getItem(file) ?? undefined;
    return file.exists ? file.textSync() : undefined;
  }

  write(value: string, filename = 'draft.txt') {
    const target = this.file(filename);
    if (typeof target === 'string') {
      localStorage.setItem(target, value);
      return;
    }
    this.directory?.create({ intermediates: true, idempotent: true });
    target.writeSync(value);
  }

  reset() {
    const file = this.file('draft.txt');
    if (typeof file === 'string') localStorage.removeItem(file);
    else if (file.exists) file.delete();
  }

  private file(filename: string) {
    if (!validFilename.test(filename)) {
      throw new Error('已拒绝越界路径：仅允许当前命名空间内的普通文件名。');
    }
    return this.directory ? new File(this.directory, filename) : this.uri + filename;
  }
}
