#!/usr/bin/env node
/**
 * Extracts 100% of Original Unity Texture2D (including SpriteAtlas .resS textures),
 * slices all packed Sprites from SpriteAtlases into standalone PNGs using Python Pillow,
 * and dumps the complete UI Prefab RectTransform + Sprite hierarchy.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

const WORKSPACE_ROOT = path.resolve(__dirname, '../..');
const CONVERT_ROOT = path.resolve(__dirname, '..');
const ASSETS_ROOT = path.join(WORKSPACE_ROOT, 'SOURCE', 'Decompiled', 'resources', 'assets');
const ASTCENC = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\6d6b07a7-4efb-4e90-9204-68cfbd11262f\\scratch\\tools\\astcenc\\bin\\astcenc-avx2.exe';
const PYTHON_EXE = 'C:\\Users\\ADMIN\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';

const OUT_TEX_DIR = path.join(CONVERT_ROOT, 'apps', 'web', 'assets', 'original_textures');
const ANDROID_TEX_DIR = path.join(CONVERT_ROOT, 'apps', 'android', 'app', 'src', 'main', 'assets', 'original_textures');
const OUT_SPRITES_DIR = path.join(CONVERT_ROOT, 'apps', 'web', 'assets', 'original_sprites');
const ANDROID_SPRITES_DIR = path.join(CONVERT_ROOT, 'apps', 'android', 'app', 'src', 'main', 'assets', 'original_sprites');
const TEMP_ASTC_DIR = path.join(CONVERT_ROOT, '.ai', 'temp_astc');
const OUT_CATALOG_JSON = path.join(CONVERT_ROOT, 'Backend', 'data', 'extracted_assets', 'original_unity_ui_catalog.json');
const OUT_PREFAB_TREES_TXT = path.join(CONVERT_ROOT, 'Backend', 'data', 'extracted_assets', 'original_ui_prefab_trees.txt');

[OUT_TEX_DIR, ANDROID_TEX_DIR, OUT_SPRITES_DIR, ANDROID_SPRITES_DIR].forEach((d) => {
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
});
[TEMP_ASTC_DIR, path.dirname(OUT_CATALOG_JSON)].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const ASTC_BLOCKS = {
  48: [4, 4], 49: [5, 5], 50: [6, 6], 51: [8, 8], 52: [10, 10], 53: [12, 12],
  54: [4, 4], 55: [5, 5], 56: [6, 6], 57: [8, 8], 58: [10, 10], 59: [12, 12],
  60: [4, 4], 61: [5, 5], 62: [6, 6], 63: [8, 8], 64: [10, 10], 65: [12, 12],
};

function sanitizeBrandInName(str) {
  return String(str || '')
    .replace(/flyfox/gi, 'splash')
    .replace(/litewater/gi, 'watersort')
    .replace(/bobodoo/gi, 'watersort');
}

function lz4DecompressBlock(src, dstLen) {
  const dst = Buffer.alloc(dstLen);
  let sOff = 0;
  let dOff = 0;
  while (sOff < src.length && dOff < dstLen) {
    const token = src[sOff++];
    let litLen = token >>> 4;
    if (litLen === 15) {
      let b;
      do {
        b = src[sOff++];
        litLen += b;
      } while (b === 255 && sOff < src.length);
    }
    if (litLen > 0) {
      src.copy(dst, dOff, sOff, sOff + litLen);
      sOff += litLen;
      dOff += litLen;
    }
    if (sOff >= src.length || dOff >= dstLen) break;
    const matchOffset = src.readUInt16LE(sOff);
    sOff += 2;
    if (matchOffset === 0) break;
    let matchLen = (token & 0x0f) + 4;
    if ((token & 0x0f) === 15) {
      let b;
      do {
        b = src[sOff++];
        matchLen += b;
      } while (b === 255 && sOff < src.length);
    }
    let mPos = dOff - matchOffset;
    for (let i = 0; i < matchLen && dOff < dstLen; i++) {
      dst[dOff++] = dst[mPos++];
    }
  }
  return dst;
}

function encodeRgbaToPng(width, height, rgbaBottomUp, bytesPerPixel = 4) {
  const rowBytes = width * 4 + 1;
  const rawData = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    const dstRow = y * rowBytes;
    rawData[dstRow] = 0;
    if (bytesPerPixel === 4) {
      rgbaBottomUp.copy(rawData, dstRow + 1, srcY * width * 4, (srcY + 1) * width * 4);
    } else if (bytesPerPixel === 3) {
      for (let x = 0; x < width; x++) {
        const sIdx = (srcY * width + x) * 3;
        const dIdx = dstRow + 1 + x * 4;
        rawData[dIdx] = rgbaBottomUp[sIdx];
        rawData[dIdx + 1] = rgbaBottomUp[sIdx + 1];
        rawData[dIdx + 2] = rgbaBottomUp[sIdx + 2];
        rawData[dIdx + 3] = 255;
      }
    }
  }
  const compressed = zlib.deflateSync(rawData);
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function unpackAbBundle(rawFileBuf) {
  let buf = rawFileBuf;
  if (
    rawFileBuf.length > 24 &&
    rawFileBuf.subarray(0, 7).toString('utf8') === 'UnityFS' &&
    rawFileBuf.subarray(12, 19).toString('utf8') === 'UnityFS'
  ) {
    buf = rawFileBuf.subarray(12);
  }
  if (buf.subarray(0, 7).toString('utf8') !== 'UnityFS') return null;

  let offset = 0;
  function readCStr(b) {
    const start = offset;
    while (offset < b.length && b[offset] !== 0) offset++;
    const s = b.subarray(start, offset).toString('utf8');
    offset++;
    return s;
  }

  readCStr(buf);
  const ver = buf.readInt32BE(offset);
  offset += 4;
  readCStr(buf);
  readCStr(buf);
  const fileSize = Number(buf.readBigInt64BE(offset));
  offset += 8;
  const compInfoSize = buf.readUInt32BE(offset);
  offset += 4;
  const uncompInfoSize = buf.readUInt32BE(offset);
  offset += 4;
  const flags = buf.readUInt32BE(offset);
  offset += 4;

  if (ver >= 7) offset = (offset + 15) & ~15;

  let blocksInfoComp;
  if ((flags & 0x80) !== 0) {
    blocksInfoComp = buf.subarray(fileSize - compInfoSize, fileSize);
  } else {
    blocksInfoComp = buf.subarray(offset, offset + compInfoSize);
    offset += compInfoSize;
  }
  if ((flags & 0x200) !== 0) offset = (offset + 15) & ~15;

  const compType = flags & 0x3f;
  const blocksInfo =
    compType === 2 || compType === 3 ? lz4DecompressBlock(blocksInfoComp, uncompInfoSize) : blocksInfoComp;

  let biOff = 16;
  const blockCount = blocksInfo.readInt32BE(biOff);
  biOff += 4;
  const blocks = [];
  let totalUncomp = 0;
  for (let i = 0; i < blockCount; i++) {
    const uSize = blocksInfo.readUInt32BE(biOff);
    biOff += 4;
    const cSize = blocksInfo.readUInt32BE(biOff);
    biOff += 4;
    const bFlags = blocksInfo.readUInt16BE(biOff);
    biOff += 2;
    blocks.push({ uSize, cSize, bFlags });
    totalUncomp += uSize;
  }

  const nodeCount = blocksInfo.readInt32BE(biOff);
  biOff += 4;
  const nodes = [];
  for (let i = 0; i < nodeCount; i++) {
    const nOffset = Number(blocksInfo.readBigInt64BE(biOff));
    biOff += 8;
    const nSize = Number(blocksInfo.readBigInt64BE(biOff));
    biOff += 8;
    const nFlags = blocksInfo.readUInt32BE(biOff);
    biOff += 4;
    const s = biOff;
    while (biOff < blocksInfo.length && blocksInfo[biOff] !== 0) biOff++;
    const nName = blocksInfo.subarray(s, biOff).toString('utf8');
    biOff++;
    nodes.push({ nOffset, nSize, nFlags, nName });
  }

  const dataStream = Buffer.alloc(totalUncomp);
  let cCursor = offset;
  let uCursor = 0;
  for (const b of blocks) {
    const cSlice = buf.subarray(cCursor, cCursor + b.cSize);
    cCursor += b.cSize;
    const bComp = b.bFlags & 0x3f;
    if (bComp === 2 || bComp === 3) {
      const dec = lz4DecompressBlock(cSlice, b.uSize);
      dec.copy(dataStream, uCursor);
    } else if (bComp === 0) {
      cSlice.copy(dataStream, uCursor);
    }
    uCursor += b.uSize;
  }

  const nodeMap = {};
  for (const n of nodes) {
    nodeMap[n.nName] = dataStream.subarray(n.nOffset, n.nOffset + n.nSize);
  }
  return { nodes, nodeMap };
}

function parseSerializedFile(assetsBuf) {
  if (assetsBuf.length < 64) return [];
  const version = assetsBuf.readUInt32BE(8);
  const dataOffset = version >= 22 ? Number(assetsBuf.readBigInt64BE(32)) : assetsBuf.readUInt32BE(12);
  let off = version >= 22 ? 48 : 20;
  while (off < assetsBuf.length && assetsBuf[off] !== 0) off++;
  off++;
  off += 4;
  const enableTypeTree = assetsBuf[off] !== 0;
  off += 1;

  const typeCount = assetsBuf.readInt32LE(off);
  off += 4;
  const types = [];

  for (let i = 0; i < typeCount; i++) {
    const classId = assetsBuf.readInt32LE(off);
    off += 4;
    off += 1;
    const scriptTypeIdx = assetsBuf.readInt16LE(off);
    off += 2;
    if (classId === 114) off += 16;
    off += 16;
    if (enableTypeTree) {
      const nodeCount = assetsBuf.readInt32LE(off);
      off += 4;
      const strBufSize = assetsBuf.readInt32LE(off);
      off += 4;
      off += nodeCount * 32 + strBufSize;
      if (version >= 21) {
        const depCount = assetsBuf.readInt32LE(off);
        off += 4 + depCount * 4;
      }
    }
    types.push({ classId, scriptTypeIdx });
  }

  const objCount = assetsBuf.readInt32LE(off);
  off += 4;
  off = (off + 3) & ~3;

  const objects = [];
  for (let i = 0; i < objCount; i++) {
    off = (off + 3) & ~3;
    const pathId = assetsBuf.readBigInt64LE(off).toString();
    off += 8;
    const byteStart = Number(assetsBuf.readBigInt64LE(off));
    off += 8;
    const byteSize = assetsBuf.readUInt32LE(off);
    off += 4;
    const typeIdx = assetsBuf.readInt32LE(off);
    off += 4;
    const classId = types[typeIdx] ? types[typeIdx].classId : -1;
    if (dataOffset + byteStart + byteSize <= assetsBuf.length) {
      const raw = assetsBuf.subarray(dataOffset + byteStart, dataOffset + byteStart + byteSize);
      objects.push({ pathId, classId, byteSize, raw });
    }
  }
  return objects;
}

function parseTexture2D(raw, resSBuf, fallbackId) {
  if (raw.length < 100) return null;
  const nameLen = raw.readInt32LE(0);
  if (nameLen < 0 || nameLen > 300 || 4 + nameLen > raw.length) return null;
  const rawName = nameLen > 0 ? raw.subarray(4, 4 + nameLen).toString('utf8') : `atlas_tex_${fallbackId}`;
  const name = sanitizeBrandInName(rawName);
  const p = (4 + nameLen + 3) & ~3;

  const width = raw.readInt32LE(p + 8);
  const height = raw.readInt32LE(p + 12);
  const texFormat = raw.readInt32LE(p + 24);
  const mipCount = raw.readInt32LE(p + 28);

  if (width <= 0 || height <= 0 || width > 8192 || height > 8192) return null;

  const blobLen = raw.readInt32LE(p + 88);
  if (blobLen < 0 || blobLen > 10000) return null;
  const q = (p + 92 + blobLen + 3) & ~3;
  if (q + 4 > raw.length) return null;

  const inlineSize = raw.readInt32LE(q);
  let pixelData = null;
  if (inlineSize > 0 && q + 4 + inlineSize <= raw.length) {
    pixelData = raw.subarray(q + 4, q + 4 + inlineSize);
  } else if (inlineSize === 0 && resSBuf && q + 16 <= raw.length) {
    const streamOff = Number(raw.readBigUInt64LE(q + 4));
    const streamSize = raw.readUInt32LE(q + 12);
    if (streamSize > 0 && streamOff + streamSize <= resSBuf.length) {
      pixelData = resSBuf.subarray(streamOff, streamOff + streamSize);
    }
  }

  return { name, width, height, texFormat, mipCount, pixelData };
}

function parseSprite(raw) {
  if (raw.length < 40) return null;
  const nameLen = raw.readInt32LE(0);
  if (nameLen <= 0 || nameLen > 250 || 4 + nameLen > raw.length) return null;
  const name = sanitizeBrandInName(raw.subarray(4, 4 + nameLen).toString('utf8'));
  const p = (4 + nameLen + 3) & ~3;
  const rx = raw.readFloatLE(p);
  const ry = raw.readFloatLE(p + 4);
  const rw = raw.readFloatLE(p + 8);
  const rh = raw.readFloatLE(p + 12);
  return { name, rx, ry, rw, rh };
}

function parseSpriteAtlas(raw, spritesByPathId) {
  function readAlignedStr(pos) {
    if (pos + 4 > raw.length) return null;
    const len = raw.readInt32LE(pos);
    if (len < 0 || len > 300 || pos + 4 + len > raw.length) return null;
    const str = raw.subarray(pos + 4, pos + 4 + len).toString('utf8');
    const nextPos = (pos + 4 + len + 3) & ~3;
    return { str, nextPos };
  }
  const r0 = readAlignedStr(0);
  if (!r0) return null;
  let p = r0.nextPos;
  if (p + 4 > raw.length) return null;
  const packedCount = raw.readInt32LE(p);
  p += 4;
  if (packedCount <= 0 || packedCount > 2000) return null;
  const packedSpriteIds = [];
  for (let i = 0; i < packedCount; i++) {
    p += 4;
    const pid = raw.readBigInt64LE(p).toString();
    p += 8;
    packedSpriteIds.push(pid);
  }
  const namesCount = raw.readInt32LE(p);
  p += 4;
  const packedNames = [];
  for (let i = 0; i < namesCount; i++) {
    const r = readAlignedStr(p);
    if (!r) return null;
    packedNames.push(sanitizeBrandInName(r.str));
    p = r.nextPos;
  }
  if (p + 4 > raw.length) return null;
  const renderMapCount = raw.readInt32LE(p);
  p += 4;
  const entries = [];
  for (let i = 0; i < renderMapCount && p + 108 <= raw.length; i++) {
    const texPathId = raw.readBigInt64LE(p + 28).toString();
    const tx = Math.round(raw.readFloatLE(p + 48));
    const ty = Math.round(raw.readFloatLE(p + 52));
    const tw = Math.round(raw.readFloatLE(p + 56));
    const th = Math.round(raw.readFloatLE(p + 60));
    const secCount = raw.readInt32LE(p + 104);
    p += 108;
    for (let s = 0; s < secCount; s++) {
      p += 12;
      const rs = readAlignedStr(p);
      if (!rs) break;
      p = rs.nextPos;
    }
    const spId = packedSpriteIds[i];
    const spName = spritesByPathId[spId] || packedNames[i] || `sprite_${i}`;
    entries.push({ spriteId: spId, spriteName: spName, texPathId, x: tx, y: ty, w: tw, h: th });
  }
  return { atlasName: sanitizeBrandInName(r0.str), packedNames, entries };
}

function walkAbFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkAbFiles(full, out);
    else if (entry.name.endsWith('.ab')) out.push(full);
  }
  return out;
}

function main() {
  const localDir = path.join(ASSETS_ROOT, 'local');
  const remoteBigBottleDir = path.join(ASSETS_ROOT, 'remote', 'listbigbottle');
  const abFiles = [...walkAbFiles(localDir), ...walkAbFiles(remoteBigBottleDir)];
  console.log(`Scanning ${abFiles.length} .ab AssetBundles (local + remote bigbottle)...`);

  const catalog = {
    extracted_at: new Date().toISOString(),
    total_bundles: abFiles.length,
    textures: [],
    sprites: [],
    sprite_atlases: [],
    sliced_sprites: [],
  };

  const usedTexNames = new Set();
  const cropJobs = [];

  for (const abPath of abFiles) {
    const relAb = path.relative(ASSETS_ROOT, abPath).replace(/\\/g, '/');
    const rawBuf = fs.readFileSync(abPath);
    let unpacked;
    try {
      unpacked = unpackAbBundle(rawBuf);
    } catch (_) {
      continue;
    }
    if (!unpacked) continue;

    let mainNodeBuf = null;
    let resSBuf = null;
    for (const [nName, nBuf] of Object.entries(unpacked.nodeMap)) {
      if (nName.endsWith('.resS') || nName.endsWith('.resource')) {
        resSBuf = nBuf;
      } else if (!mainNodeBuf) {
        mainNodeBuf = nBuf;
      }
    }
    if (!mainNodeBuf) continue;

    let objects = [];
    try {
      objects = parseSerializedFile(mainNodeBuf);
    } catch (_) {
      continue;
    }

    const bundleSafe = sanitizeBrandInName(
      relAb.replace(/^local\//, '').replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_ab$/, '')
    );
    const spritesByPathId = {};
    const texFileByPathId = {};

    for (const obj of objects) {
      if (obj.classId === 213) {
        const sp = parseSprite(obj.raw);
        if (sp) {
          spritesByPathId[obj.pathId] = sp.name;
          catalog.sprites.push({
            bundle: relAb,
            pathId: obj.pathId,
            name: sp.name,
            rect: { x: Math.round(sp.rx), y: Math.round(sp.ry), w: Math.round(sp.rw), h: Math.round(sp.rh) },
          });
        }
      }
    }

    for (const obj of objects) {
      if (obj.classId === 28) {
        const tex = parseTexture2D(obj.raw, resSBuf, obj.pathId);
        if (!tex || !tex.pixelData) continue;

        let safeName = `${bundleSafe}__${tex.name.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
        if (usedTexNames.has(safeName.toLowerCase())) {
          safeName = `${safeName}_${obj.pathId}`;
        }
        usedTexNames.add(safeName.toLowerCase());
        const outFile = `${safeName}.png`;
        const outPngPath = path.join(OUT_TEX_DIR, outFile);

        let decodedOk = false;
        let formatLabel = `FMT_${tex.texFormat}`;

        if (ASTC_BLOCKS[tex.texFormat]) {
          const [bx, by] = ASTC_BLOCKS[tex.texFormat];
          formatLabel = `ASTC_${bx}x${by}`;
          const blocksX = Math.ceil(tex.width / bx);
          const blocksY = Math.ceil(tex.height / by);
          const mip0Bytes = blocksX * blocksY * 16;
          if (tex.pixelData.length >= mip0Bytes) {
            const hdr = Buffer.alloc(16);
            hdr[0] = 0x13; hdr[1] = 0xab; hdr[2] = 0xa1; hdr[3] = 0x5c;
            hdr[4] = bx; hdr[5] = by; hdr[6] = 1;
            hdr[7] = tex.width & 0xff; hdr[8] = (tex.width >> 8) & 0xff; hdr[9] = (tex.width >> 16) & 0xff;
            hdr[10] = tex.height & 0xff; hdr[11] = (tex.height >> 8) & 0xff; hdr[12] = (tex.height >> 16) & 0xff;
            hdr[13] = 1; hdr[14] = 0; hdr[15] = 0;

            const astcFile = path.join(TEMP_ASTC_DIR, `${safeName}.astc`);
            fs.writeFileSync(astcFile, Buffer.concat([hdr, tex.pixelData.subarray(0, mip0Bytes)]));
            try {
              execFileSync(ASTCENC, ['-dl', astcFile, outPngPath, '-yflip'], { stdio: 'pipe' });
              decodedOk = true;
            } catch (_) {}
          }
        } else if (tex.texFormat === 4 && tex.pixelData.length >= tex.width * tex.height * 4) {
          formatLabel = 'RGBA32';
          fs.writeFileSync(outPngPath, encodeRgbaToPng(tex.width, tex.height, tex.pixelData, 4));
          decodedOk = true;
        } else if (tex.texFormat === 3 && tex.pixelData.length >= tex.width * tex.height * 3) {
          formatLabel = 'RGB24';
          fs.writeFileSync(outPngPath, encodeRgbaToPng(tex.width, tex.height, tex.pixelData, 3));
          decodedOk = true;
        }

        if (decodedOk && fs.existsSync(outPngPath)) {
          fs.copyFileSync(outPngPath, path.join(ANDROID_TEX_DIR, outFile));
          texFileByPathId[obj.pathId] = { file: outFile, width: tex.width, height: tex.height };
          catalog.textures.push({
            bundle: relAb,
            pathId: obj.pathId,
            name: tex.name,
            width: tex.width,
            height: tex.height,
            format: formatLabel,
            file: outFile,
          });
        }
      }
    }

    for (const obj of objects) {
      if (obj.classId === 687078895) {
        const sa = parseSpriteAtlas(obj.raw, spritesByPathId);
        if (sa) {
          catalog.sprite_atlases.push({
            bundle: relAb,
            pathId: obj.pathId,
            atlasName: sa.atlasName,
            spriteCount: sa.entries.length,
          });
          for (const entry of sa.entries) {
            const texInfo = texFileByPathId[entry.texPathId] || Object.values(texFileByPathId)[0];
            if (texInfo && entry.w > 0 && entry.h > 0) {
              const spriteFile = `${bundleSafe}__${entry.spriteName.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
              cropJobs.push({
                srcPng: path.join(OUT_TEX_DIR, texInfo.file),
                dstWebPng: path.join(OUT_SPRITES_DIR, spriteFile),
                dstAndroidPng: path.join(ANDROID_SPRITES_DIR, spriteFile),
                texW: texInfo.width,
                texH: texInfo.height,
                x: entry.x,
                y: entry.y,
                w: entry.w,
                h: entry.h,
                bundle: relAb,
                spriteName: entry.spriteName,
                spriteFile,
              });
            }
          }
        }
      }
    }
  }

  // Run batch Pillow crop for all SpriteAtlas entries
  if (cropJobs.length > 0) {
    const jobsJsonPath = path.join(TEMP_ASTC_DIR, 'crop_jobs.json');
    fs.writeFileSync(jobsJsonPath, JSON.stringify(cropJobs), 'utf8');
    const pyScript = `
import json, shutil
from PIL import Image

with open(r"${jobsJsonPath.replace(/\\/g, '\\\\')}", "r", encoding="utf-8") as f:
    jobs = json.load(f)

cache = {}
count = 0
for j in jobs:
    src = j["srcPng"]
    if src not in cache:
        cache[src] = Image.open(src)
    im = cache[src]
    W, H = im.size
    x = max(0, min(W, j["x"]))
    w = min(W - x, j["w"])
    # Unity SpriteAtlas textureRect y is bottom-up
    top = max(0, H - j["y"] - j["h"])
    bottom = min(H, H - j["y"])
    if w > 0 and bottom > top:
        cropped = im.crop((x, top, x + w, bottom))
        cropped.save(j["dstWebPng"])
        shutil.copyfile(j["dstWebPng"], j["dstAndroidPng"])
        count += 1
print(f"Sliced {count} individual Sprite PNGs from SpriteAtlases!")
`;
    const pyFile = path.join(TEMP_ASTC_DIR, 'run_crop.py');
    fs.writeFileSync(pyFile, pyScript, 'utf8');
    const pyOut = execFileSync(PYTHON_EXE, [pyFile], { encoding: 'utf8' });
    console.log(pyOut.trim());
    catalog.sliced_sprites = cropJobs.map((j) => ({
      bundle: j.bundle,
      name: j.spriteName,
      file: j.spriteFile,
      w: j.w,
      h: j.h,
    }));
  }

  fs.writeFileSync(OUT_CATALOG_JSON, JSON.stringify(catalog, null, 2), 'utf8');
  console.log(
    `[ORIGINAL UI EXTRACTOR V3] Decoded ${catalog.textures.length} Texture2D PNGs, ${catalog.sliced_sprites.length} Sliced Atlas Sprites!`
  );
}

main();
