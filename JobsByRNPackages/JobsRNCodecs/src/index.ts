import { deflate, deflateRaw, Inflate } from 'pako';

const base32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const base64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const marker = [74, 111, 98, 115, 90, 108, 105, 98, 49, 58];
const archiveLimit = 2_000_000;
const base85Range = 0xFFFFFFFF;
const imageSaltPrefix = 'Jobs@Swift#Image<';
const imageSaltSuffix = '>egamI#tfiwS@sboJ';

export const imageCodecs = ['Hexadecimal', 'Base16', 'Base32', 'Base64', 'Base85', 'MIME'] as const;
export type ImageCodec = typeof imageCodecs[number];

function encodeBits(bytes: Uint8Array, alphabet: string, bitWidth: number, padding: number): string {
  let buffer = 0;
  let bits = 0;
  let output = '';
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= bitWidth) {
      bits -= bitWidth;
      output += alphabet[(buffer >> bits) & (alphabet.length - 1)];
    }
  }
  if (bits) output += alphabet[(buffer << (bitWidth - bits)) & (alphabet.length - 1)];
  return output.padEnd(Math.ceil(output.length / padding) * padding, '=');
}

function decodeBits(input: string, alphabet: string, bitWidth: number): Uint8Array {
  const paddingStart = input.indexOf('=');
  const text = paddingStart < 0 ? input : input.slice(0, paddingStart);
  if (paddingStart >= 0) {
    // 兼容省略填充的归档。显式填充必须补齐且仅补齐当前编码组。
    const group = bitWidth === 5 ? 8 : 4;
    const paddedLength = Math.ceil(text.length / group) * group;
    if (input.length !== paddedLength || !/^=+$/.test(input.slice(paddingStart))) {
      throw new Error('编码填充无效');
    }
  }
  const output = new Uint8Array(Math.floor(text.length * bitWidth / 8));
  let buffer = 0;
  let bits = 0;
  let written = 0;
  for (const character of text) {
    const index = alphabet.indexOf(character);
    if (index < 0) throw new Error('编码中含有无效字符');
    buffer = (buffer << bitWidth) | index;
    bits += bitWidth;
    if (bits >= 8) {
      bits -= 8;
      output[written++] = (buffer >> bits) & 255;
    }
  }
  if (bits >= bitWidth || (buffer & ((1 << bits) - 1)) !== 0) {
    throw new Error('编码长度或末尾字符无效');
  }
  return output;
}

export function encodeBase64(bytes: Uint8Array): string {
  return encodeBits(bytes, base64, 6, 4);
}

function ascii85(bytes: Uint8Array): string {
  let output = '';
  for (let index = 0; index < bytes.length; index += 4) {
    const count = Math.min(4, bytes.length - index);
    let value = 0;
    for (let offset = 0; offset < 4; offset++) value = value * 256 + (offset < count ? (bytes[index + offset] ?? 0) : 0);
    const encoded = new Array<number>(5);
    for (let position = 4; position >= 0; position--) {
      encoded[position] = 33 + value % 85;
      value = Math.floor(value / 85);
    }
    output += String.fromCharCode(...encoded.slice(0, count + 1));
  }
  return output;
}

function decodeASCII85(text: string): Uint8Array {
  const output = new Uint8Array(Math.floor(text.length * 4 / 5));
  let written = 0;
  for (let index = 0; index < text.length; index += 5) {
    let value = 0;
    const count = Math.min(5, text.length - index);
    if (count === 1) throw new Error('Base85 长度无效');
    for (let offset = 0; offset < 5; offset++) {
      const digit = offset < count ? text.charCodeAt(index + offset) - 33 : 84;
      if (digit < 0 || digit > 84) throw new Error('Base85 字符无效');
      value = value * 85 + digit;
    }
    if (value > base85Range) throw new Error('Base85 数据无效');
    for (let offset = 0; offset < count - 1; offset++) {
      output[written++] = (value >>> (24 - offset * 8)) & 255;
    }
  }
  return output;
}

export function encodeImage(bytes: Uint8Array, codec: ImageCodec): string {
  let encoded: string;
  switch (codec) {
    case 'Hexadecimal':
    case 'Base16': {
      const parts = Array.from(bytes, byte => byte.toString(16).padStart(2, '0'));
      const hex = parts.join('');
      encoded = codec === 'Base16' ? hex.toUpperCase() : hex;
      break;
    }
    case 'Base32':
      encoded = encodeBits(bytes, base32, 5, 8);
      break;
    case 'Base64':
      encoded = encodeBase64(bytes);
      break;
    case 'Base85':
      encoded = ascii85(bytes);
      break;
    case 'MIME':
      encoded = `data:image/png;base64,${encodeBase64(bytes)}`;
      break;
  }
  return imageSaltPrefix + encoded + imageSaltSuffix;
}

export function decodeImage(archive: string, codec: ImageCodec): Uint8Array {
  if (!archive.startsWith(imageSaltPrefix) || !archive.endsWith(imageSaltSuffix)) {
    throw new Error('图片盐值不匹配');
  }
  const encoded = archive.slice(imageSaltPrefix.length, -imageSaltSuffix.length);
  switch (codec) {
    case 'Hexadecimal':
    case 'Base16': {
      if (encoded.length % 2 || /[^\dA-F]/i.test(encoded)) throw new Error('十六进制编码无效');
      const bytes = encoded.match(/../g) ?? [];
      return Uint8Array.from(bytes, byte => Number.parseInt(byte, 16));
    }
    case 'Base32':
      return decodeBits(encoded.toUpperCase(), base32, 5);
    case 'Base64':
      return decodeBits(encoded, base64, 6);
    case 'Base85':
      return decodeASCII85(encoded);
    case 'MIME': {
      const head = 'data:image/png;base64,';
      if (!encoded.startsWith(head)) throw new Error('MIME 类型无效');
      return decodeBits(encoded.slice(head.length), base64, 6);
    }
  }
}

function readUTF8(bytes: Uint8Array): string {
  const escapes = Array.from(bytes, byte => `%${byte.toString(16).padStart(2, '0')}`);
  return decodeURIComponent(escapes.join(''));
}

function readLegacyData(archive: Uint8Array): Uint8Array {
  if (archive.length < 40 || String.fromCharCode(...archive.slice(0, 8)) !== 'bplist00') {
    throw new Error('无法识别字符串归档格式');
  }
  const trailer = archive.length - 32;
  const offsetWidth = unsigned(trailer + 6, 1);
  const referenceWidth = unsigned(trailer + 7, 1);

  function unsigned(start: number, width: number): number {
    if (width < 1 || width > 8 || start < 0 || start + width > archive.length) throw new Error('归档中的整数越界');
    let value = 0;
    for (let index = start; index < start + width; index++) value = value * 256 + (archive[index] ?? 0);
    if (!Number.isSafeInteger(value)) throw new Error('归档中的整数过大');
    return value;
  }

  const count = unsigned(trailer + 8, 8);
  const root = unsigned(trailer + 16, 8);
  const offsetTable = unsigned(trailer + 24, 8);
  if (offsetTable < 8 || offsetTable + count * offsetWidth > trailer) throw new Error('归档偏移表无效');

  function object(index: number, type: number) {
    if (index >= count) throw new Error('归档对象索引越界');
    const start = unsigned(offsetTable + index * offsetWidth, offsetWidth);
    const descriptor = unsigned(start, 1);
    if (start < 8 || start >= offsetTable || descriptor >> 4 !== type) throw new Error('归档对象类型无效');
    let length = descriptor & 15;
    let position = start + 1;
    if (length === 15 && type !== 8) {
      const extra = unsigned(position++, 1);
      if (extra >> 4 !== 1) throw new Error('归档长度无效');
      const width = 2 ** (extra & 15);
      length = unsigned(position, width);
      position += width;
    }
    return { position, length };
  }

  function keyOf(index: number): string {
    const { position, length } = object(index, 5);
    if (length > 50 || position + length > offsetTable) throw new Error('归档键长度无效');
    return String.fromCharCode(...archive.slice(position, position + length));
  }

  function valueInDictionary(index: number, key: string): number {
    const { position, length } = object(index, 13);
    if (position + length * referenceWidth * 2 > offsetTable) throw new Error('归档字典越界');
    for (let entry = 0; entry < length; entry++) {
      const nameIndex = unsigned(position + entry * referenceWidth, referenceWidth);
      if (keyOf(nameIndex) === key) {
        return unsigned(position + (entry + length) * referenceWidth, referenceWidth);
      }
    }
    throw new Error(`归档缺少 ${key}`);
  }

  const topDictionary = valueInDictionary(root, '$top');
  const rootUID = object(valueInDictionary(topDictionary, 'root'), 8);
  const selected = unsigned(rootUID.position, rootUID.length + 1);
  const archivedObjects = object(valueInDictionary(root, '$objects'), 10);
  if (selected >= archivedObjects.length
    || archivedObjects.position + archivedObjects.length * referenceWidth > offsetTable) {
    throw new Error('归档根对象无效');
  }
  const scalar = unsigned(archivedObjects.position + selected * referenceWidth, referenceWidth);
  const payload = object(scalar, 4);
  if (payload.position + payload.length > offsetTable) throw new Error('归档数据越界');
  return archive.subarray(payload.position, payload.position + payload.length);
}

export function compressString(input: string): string {
  const compressed = deflateRaw(input);
  const archive = new Uint8Array(marker.length + compressed.length);
  archive.set(marker);
  archive.set(compressed, marker.length);
  return encodeBase64(archive);
}

export function decompressString(input: string): string {
  const base = input.replace(/\s+/g, '');
  if (base.length > archiveLimit) throw new Error('归档超出示例大小上限');
  const decoded = decodeBits(base, base64, 6);
  if (!marker.every((byte, index) => decoded[index] === byte)) return readUTF8(readLegacyData(decoded));

  const raw = decoded.subarray(marker.length);
  const inflate = new Inflate({ raw: true, to: 'string' });
  let output = '';
  let finished = false;
  inflate.onEnd = status => { finished = status === 0; };
  inflate.onData = chunk => {
    output += chunk;
    if (output.length > archiveLimit) throw new Error('解压结果超出示例大小上限');
  };
  if (!inflate.push(raw, true) || !finished) {
    throw new Error('解压数据损坏或不完整');
  }
  return output;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let point = 0; point < 8; point++) {
    value = value & 1 ? (value >>> 1) ^ 0xEDB88320 : value >>> 1;
  }
  return value >>> 0;
});

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length);
  chunk.set([...type].map(character => character.charCodeAt(0)), 4);
  chunk.set(data, 8);
  let crc = 0xFFFFFFFF;
  for (const byte of chunk.subarray(4, -4)) {
    crc = (crc >>> 8) ^ (crcTable[(crc ^ byte) & 255] ?? 0);
  }
  view.setUint32(chunk.length - 4, (crc ^ 0xFFFFFFFF) >>> 0);
  return chunk;
}

export function encodePNG(width: number, height: number, rgba: Uint8Array): Uint8Array {
  const stride = width * 4;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || stride * height !== rgba.length) {
    throw new Error('无效的 RGBA 图像');
  }
  const header = new Uint8Array(13);
  const headerView = new DataView(header.buffer);
  headerView.setUint32(0, width);
  headerView.setUint32(4, height);
  header.set([8, 6, 0, 0, 0], 8);

  const scanlines = new Uint8Array((stride + 1) * height);
  for (let row = 0; row < height; row++) {
    scanlines.set(rgba.subarray(row * stride, (row + 1) * stride), row * (stride + 1) + 1);
  }
  const chunks = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflate(scanlines)),
    pngChunk('IEND', new Uint8Array()),
  ];
  const output = new Uint8Array(chunks.reduce((length, chunk) => length + chunk.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}
