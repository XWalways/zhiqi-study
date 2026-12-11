import fs from 'node:fs';
import path from 'node:path';
import { assetName, check } from './io.mjs';

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegFrame = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function rejectMetadata(asset, field) {
  throw new Error(`配图含 ${field} 元数据，清除后再预检：${asset}`);
}

function pngSize(bytes, asset) {
  if (bytes.length < 33 || !bytes.subarray(0, 8).equals(pngSignature) ||
    bytes.readUInt32BE(8) !== 13 || bytes.toString('ascii', 12, 16) !== 'IHDR') return;

  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    if (type === 'eXIf') rejectMetadata(asset, 'PNG eXIf');
    if (type === 'IEND') break;
    offset += length + 12;
  }
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

function jpegSize(bytes, asset) {
  if (bytes.readUInt16BE(0) !== 0xffd8) return;
  let size;
  let offset = 2;
  while ((offset = bytes.indexOf(0xff, offset)) !== -1) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xd9) break;
    // Entropy-coded scan data can contain stuffed bytes and restart markers.
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) break;
    const length = bytes.readUInt16BE(offset);
    if (marker === 0xe1) rejectMetadata(asset, 'JPEG APP1（EXIF/XMP）');
    if (length < 2 || offset + length > bytes.length) break;
    if (jpegFrame.has(marker) && length >= 8) {
      size ??= [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
    }
    offset += length;
  }
  return size;
}

function webpSize(bytes, asset) {
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') return;
  const end = bytes.readUInt32LE(4) + 8;
  if (end > bytes.length) return;
  let size;
  for (let offset = 12; offset + 8 <= end;) {
    const type = bytes.toString('ascii', offset, offset + 4);
    const length = bytes.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === 'EXIF' || type === 'XMP ') rejectMetadata(asset, 'WebP ' + type.trim());
    if (data + length > end) return;
    if (type === 'VP8X' && length >= 10) {
      size ??= [bytes.readUIntLE(data + 4, 3) + 1, bytes.readUIntLE(data + 7, 3) + 1];
    } else if (type === 'VP8L' && length >= 5 && bytes[data] === 0x2f) {
      const bits = bytes.readUInt32LE(data + 1);
      size ??= [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    } else if (type === 'VP8 ' && length >= 10 && bytes.readUIntBE(data + 3, 3) === 0x9d012a) {
      size ??= [bytes.readUInt16LE(data + 6) & 0x3fff, bytes.readUInt16LE(data + 8) & 0x3fff];
    }
    offset = data + length + (length % 2);
  }
  return size;
}

export function imageSize(bytes, asset) {
  check(bytes.length >= 13, `图片文件头无效：${asset}`);
  const extension = path.extname(asset);
  let size;
  switch (extension) {
    case '.png':
      size = pngSize(bytes, asset);
      break;
    case '.jpg':
    case '.jpeg':
      size = jpegSize(bytes, asset);
      break;
    case '.gif':
      if (/^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6))) {
        size = [bytes.readUInt16LE(6), bytes.readUInt16LE(8)];
      }
      break;
    case '.webp':
      size = webpSize(bytes, asset);
      break;
  }
  check(size?.every(dimension => dimension > 0), `图片格式或尺寸无效：${asset}`);
  return size;
}

export function loadFigures(batch, items) {
  const dir = path.join(batch, 'figures');
  const status = fs.lstatSync(dir, { throwIfNoEntry: false });
  check(!status || status.isDirectory(), '批次 figures 必须是普通目录');
  const files = new Map();
  for (const file of status ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
    check(file.isFile() && assetName.test(file.name), `非法图片文件名或类型：${file.name}`);
    files.set(file.name, fs.readFileSync(path.join(dir, file.name)));
  }
  const declared = new Set();
  for (const { figures, sectionId } of items) {
    for (const figure of figures) {
      const bytes = files.get(figure.asset);
      check(bytes, `${sectionId} 缺少批次配图：${figure.asset}`);
      const [width, height] = imageSize(bytes, figure.asset);
      check(figure.originType !== 'generated' || width >= 2560, `生成图宽度必须 ≥ 2560px：${figure.asset}（${width}px）`);
      check(width === figure.width && height === figure.height,
        `配图记录尺寸与文件头不一致：${figure.asset} 应为 ${width}×${height}`);
      declared.add(figure.asset);
    }
  }
  for (const name of files.keys()) check(declared.has(name), `孤立图片：${name}`);
  return files;
}
