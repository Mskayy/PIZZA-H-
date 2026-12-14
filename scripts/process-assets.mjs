import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ARTIFACT_DIR =
  "C:\\Users\\mustu\\.gemini\\antigravity\\brain\\628ad8f9-5a25-4f78-b824-ce76bd00b799";
const OUT_DIR = path.resolve(process.cwd(), "public", "images");
fs.mkdirSync(OUT_DIR, { recursive: true });

/**
 * Flood-fill BFS from all 4 edges to remove only connected exterior background pixels.
 * Preserves interior highlights/whites/blacks inside the subject.
 * Applies 2.5px smooth anti-aliased alpha feathering + edge color decontamination.
 */
async function floodFillCutout({
  inputPath,
  outputPath,
  targetSize,
  paddingRatio = 0.06,
  isBgPixel,
  bgColor = [255, 255, 255],
  cropRect = null, // { leftRatio, topRatio, widthRatio, heightRatio }
}) {
  let pipeline = sharp(inputPath).ensureAlpha();
  const meta = await pipeline.metadata();

  if (cropRect) {
    const left = Math.round(cropRect.leftRatio * meta.width);
    const top = Math.round(cropRect.topRatio * meta.height);
    const width = Math.round(cropRect.widthRatio * meta.width);
    const height = Math.round(cropRect.heightRatio * meta.height);
    pipeline = pipeline.extract({ left, top, width, height });
  }

  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const total = width * height;

  const visited = new Uint8Array(total);
  const isExterior = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfBg = (idx) => {
    if (visited[idx]) return;
    const o = idx * channels;
    if (isBgPixel(data[o], data[o + 1], data[o + 2])) {
      visited[idx] = 1;
      isExterior[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x);
    pushIfBg((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    pushIfBg(y * width);
    pushIfBg(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) pushIfBg(idx - 1);
    if (x < width - 1) pushIfBg(idx + 1);
    if (y > 0) pushIfBg(idx - width);
    if (y < height - 1) pushIfBg(idx + width);
  }

  // Compute distance (up to 3px) from exterior mask into foreground for clean anti-aliased edge feathering
  const dist = new Float32Array(total).fill(99);
  const edgeQueue = new Int32Array(total);
  let eHead = 0;
  let eTail = 0;

  for (let i = 0; i < total; i++) {
    if (isExterior[i]) {
      dist[i] = 0;
      edgeQueue[eTail++] = i;
    }
  }

  while (eHead < eTail) {
    const idx = edgeQueue[eHead++];
    const d = dist[idx];
    if (d >= 3) continue;
    const x = idx % width;
    const y = (idx - x) / width;
    const neighbors = [];
    if (x > 0) neighbors.push(idx - 1);
    if (x < width - 1) neighbors.push(idx + 1);
    if (y > 0) neighbors.push(idx - width);
    if (y < height - 1) neighbors.push(idx + width);
    for (const n of neighbors) {
      if (dist[n] > d + 1) {
        dist[n] = d + 1;
        edgeQueue[eTail++] = n;
      }
    }
  }

  const out = Buffer.from(data);
  const [br, bg, bb] = bgColor;

  for (let i = 0; i < total; i++) {
    const o = i * channels;
    if (isExterior[i]) {
      out[o + 3] = 0;
      continue;
    }
    const d = dist[i];
    if (d === 1) {
      // Soft feather & color decontamination on immediate perimeter pixel
      const r = out[o];
      const g = out[o + 1];
      const b = out[o + 2];
      const alphaFactor = 0.55;
      out[o] = Math.max(0, Math.min(255, Math.round((r - br * (1 - alphaFactor)) / alphaFactor)));
      out[o + 1] = Math.max(0, Math.min(255, Math.round((g - bg * (1 - alphaFactor)) / alphaFactor)));
      out[o + 2] = Math.max(0, Math.min(255, Math.round((b - bb * (1 - alphaFactor)) / alphaFactor)));
      out[o + 3] = Math.round(255 * alphaFactor);
    } else if (d === 2) {
      out[o + 3] = 225;
    } else {
      out[o + 3] = 255;
    }
  }

  // Trim and center on square transparent canvas
  const trimmedBuf = await sharp(out, { raw: { width, height, channels: 4 } })
    .trim({ threshold: 12 })
    .png()
    .toBuffer();

  const innerMax = Math.round(targetSize * (1 - paddingRatio * 2));
  const resizedBuf = await sharp(trimmedBuf)
    .resize(innerMax, innerMax, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: targetSize,
      height: targetSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resizedBuf, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

const isWhiteBg = (r, g, b) => {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  return minC > 232 && maxC - minC < 24;
};

const isWhiteShadowBg = (r, g, b) => {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  return minC > 214 && maxC - minC < 24;
};

const isBlackBg = (r, g, b) => {
  return Math.max(r, g, b) < 26;
};

async function createCraftFerment(margheritaPngPath, outputPath) {
  const size = 960;
  const { data, info } = await sharp(margheritaPngPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const outerR = width * 0.44;
  const innerCut = outerR * 0.71;
  const feather = 14;

  const out = Buffer.from(data);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      const r = Math.hypot(x - cx, y - cy);
      if (r < innerCut - feather) {
        out[o + 3] = 0;
      } else if (r < innerCut) {
        const t = (r - (innerCut - feather)) / feather;
        out[o + 3] = Math.round(out[o + 3] * t);
      }
    }
  }

  const trimmed = await sharp(out, { raw: { width, height, channels: 4 } })
    .trim({ threshold: 10 })
    .resize(630, 630, { fit: "inside" })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 720,
      height: 720,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: trimmed, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function createIngPepperoni(infernoJpgPath, outputPath) {
  const meta = await sharp(infernoJpgPath).metadata();
  // Crisp cupped pepperoni slice near top-center (cx=50.5%, cy=27.6%)
  const cx = Math.round(meta.width * 0.506);
  const cy = Math.round(meta.height * 0.276);
  const r = Math.round(meta.width * 0.0365);
  const cropSize = r * 2 + 12;
  const left = cx - Math.floor(cropSize / 2);
  const top = cy - Math.floor(cropSize / 2);

  const { data, info } = await sharp(infernoJpgPath)
    .extract({ left, top, width: cropSize, height: cropSize })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  const half = cropSize / 2;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const d = Math.hypot(x - half, y - half);
      const o = (y * info.width + x) * 4;
      if (d > r + 1.5) {
        out[o + 3] = 0;
      } else if (d > r - 1.5) {
        const a = Math.max(0, Math.min(1, (r + 1.5 - d) / 3));
        out[o + 3] = Math.round(255 * a);
      }
    }
  }

  const upscaled = await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .resize(260, 260, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 320,
      height: 320,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: upscaled, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function createIngOlive(freshJpgPath, outputPath) {
  const meta = await sharp(freshJpgPath).metadata();
  // Glossy dark whole Kalamata olive near (60.6%, 47.1%)
  const cx = Math.round(meta.width * 0.606);
  const cy = Math.round(meta.height * 0.471);
  const rx = Math.round(meta.width * 0.029);
  const ry = Math.round(meta.height * 0.021);
  const w = rx * 2 + 16;
  const h = ry * 2 + 16;

  const { data, info } = await sharp(freshJpgPath)
    .extract({ left: cx - Math.floor(w / 2), top: cy - Math.floor(h / 2), width: w, height: h })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  const hw = w / 2;
  const hh = h / 2;
  const cos = Math.cos(-0.22);
  const sin = Math.sin(-0.22);

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const dx = x - hw;
      const dy = y - hh;
      const rxp = dx * cos - dy * sin;
      const ryp = dx * sin + dy * cos;
      const ell = Math.hypot(rxp / rx, ryp / ry);
      const o = (y * info.width + x) * 4;
      // Also strip bright stracciatella cream surrounding the dark olive
      const brightness = (out[o] + out[o + 1] + out[o + 2]) / 3;
      if (ell > 1.05 || (ell > 0.72 && brightness > 120)) {
        out[o + 3] = 0;
      } else if (ell > 0.92) {
        const a = Math.max(0, Math.min(1, (1.05 - ell) / 0.13));
        out[o + 3] = Math.round(255 * a);
      }
    }
  }

  const singleOlive = await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .resize(150, 150, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  const secondOlive = await sharp(singleOlive)
    .rotate(48, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(130, 130, { fit: "inside" })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 320,
      height: 320,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: singleOlive, left: 40, top: 64 },
      { input: secondOlive, left: 145, top: 128 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function createIngTruffle(luxuriousJpgPath, outputPath) {
  const meta = await sharp(luxuriousJpgPath).metadata();
  // Clean single marbled black truffle disc sitting on center burrata
  const left = Math.round(meta.width * 0.460);
  const top = Math.round(meta.height * 0.438);
  const width = Math.round(meta.width * 0.084);
  const height = Math.round(meta.height * 0.078);

  const { data, info } = await sharp(luxuriousJpgPath)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const total = info.width * info.height;
  const visited = new Uint8Array(total);
  const isExt = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isLightCream = (r, g, b) => (r + g + b) / 3 > 165;
  const push = (idx) => {
    if (visited[idx]) return;
    const o = idx * 4;
    if (isLightCream(data[o], data[o + 1], data[o + 2])) {
      visited[idx] = 1;
      isExt[idx] = 1;
      queue[tail++] = idx;
    }
  };
  for (let x = 0; x < info.width; x++) {
    push(x);
    push((info.height - 1) * info.width + x);
  }
  for (let y = 1; y < info.height - 1; y++) {
    push(y * info.width);
    push(y * info.width + info.width - 1);
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % info.width;
    const y = (idx - x) / info.width;
    if (x > 0) push(idx - 1);
    if (x < info.width - 1) push(idx + 1);
    if (y > 0) push(idx - info.width);
    if (y < info.height - 1) push(idx + info.width);
  }

  const out = Buffer.from(data);
  for (let i = 0; i < total; i++) {
    if (isExt[i]) {
      out[i * 4 + 3] = 0;
    }
  }

  const disc1 = await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .resize(175, 175, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  const disc2 = await sharp(disc1)
    .rotate(-34, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(138, 138, { fit: "inside" })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 320,
      height: 320,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: disc1, left: 42, top: 45 },
      { input: disc2, left: 132, top: 124 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function renderSvgToPng(svg, size, outputPath) {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function createFirstSlicePair(infernoPngPath, sliceOut, wholeOut) {
  const { data, info } = await sharp(infernoPngPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const cx = width / 2;
  const cy = height / 2;
  const startAngle = (-55 * Math.PI) / 180;
  const endAngle = (-10 * Math.PI) / 180;

  const sliceBuf = Buffer.from(data);
  const wholeBuf = Buffer.from(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      const origA = data[o + 3];
      if (origA === 0) continue;

      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r < 2) {
        // tiny center tip belongs cleanly to slice
        wholeBuf[o + 3] = 0;
        continue;
      }

      const angle = Math.atan2(dy, dx);
      // Angular distance inside [startAngle, endAngle]
      const distStart = (angle - startAngle) * r;
      const distEnd = (endAngle - angle) * r;
      const insideDist = Math.min(distStart, distEnd);

      const feather = 1.6;
      if (insideDist <= -feather) {
        sliceBuf[o + 3] = 0;
      } else if (insideDist >= feather) {
        wholeBuf[o + 3] = 0;
      } else {
        const t = (insideDist + feather) / (2 * feather);
        sliceBuf[o + 3] = Math.round(origA * t);
        wholeBuf[o + 3] = Math.round(origA * (1 - t));
      }
    }
  }

  await sharp(sliceBuf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(sliceOut);

  await sharp(wholeBuf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(wholeOut);
}

const SVG_TOMATO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <radialGradient id="skin1" cx="42%" cy="38%" r="58%">
      <stop offset="0%" stop-color="#ff5a47"/>
      <stop offset="55%" stop-color="#d61f19"/>
      <stop offset="100%" stop-color="#7f0d0a"/>
    </radialGradient>
    <radialGradient id="flesh1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f25744"/>
      <stop offset="72%" stop-color="#c91d18"/>
      <stop offset="100%" stop-color="#9e1410"/>
    </radialGradient>
    <radialGradient id="gel1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#b81c14" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#6e0906" stop-opacity="0.95"/>
    </radialGradient>
  </defs>
  <!-- Left/Back half -->
  <g transform="translate(115 130) rotate(-22)">
    <ellipse cx="0" cy="0" rx="76" ry="70" fill="url(#skin1)"/>
    <ellipse cx="0" cy="0" rx="64" ry="59" fill="url(#flesh1)"/>
    <path d="M-8,-6 C-42,-36 -48,14 -14,14 Z" fill="url(#gel1)"/>
    <path d="M8,-6 C42,-36 48,14 14,14 Z" fill="url(#gel1)"/>
    <path d="M0,12 C-28,44 28,44 0,12 Z" fill="url(#gel1)"/>
    <g fill="#f5d57a">
      <ellipse cx="-24" cy="-10" rx="4.5" ry="2.6" transform="rotate(-30 -24 -10)"/>
      <ellipse cx="-28" cy="2" rx="4" ry="2.4" transform="rotate(15 -28 2)"/>
      <ellipse cx="24" cy="-10" rx="4.5" ry="2.6" transform="rotate(30 24 -10)"/>
      <ellipse cx="26" cy="3" rx="4" ry="2.4" transform="rotate(-12 26 3)"/>
      <ellipse cx="-6" cy="28" rx="4" ry="2.4" transform="rotate(42 -6 28)"/>
      <ellipse cx="7" cy="28" rx="4" ry="2.4" transform="rotate(-42 7 28)"/>
    </g>
    <ellipse cx="-20" cy="-35" rx="18" ry="6" fill="#ffffff" opacity="0.32" transform="rotate(-24 -20 -35)"/>
  </g>
  <!-- Right/Front half -->
  <g transform="translate(205 190) rotate(18)">
    <ellipse cx="0" cy="0" rx="74" ry="68" fill="url(#skin1)"/>
    <ellipse cx="0" cy="0" rx="62" ry="57" fill="url(#flesh1)"/>
    <path d="M-8,-6 C-40,-34 -46,12 -12,12 Z" fill="url(#gel1)"/>
    <path d="M8,-6 C40,-34 46,12 12,12 Z" fill="url(#gel1)"/>
    <path d="M0,12 C-26,42 26,42 0,12 Z" fill="url(#gel1)"/>
    <g fill="#fde69a">
      <ellipse cx="-22" cy="-10" rx="4.5" ry="2.6" transform="rotate(-24 -22 -10)"/>
      <ellipse cx="-25" cy="3" rx="4" ry="2.4" transform="rotate(10 -25 3)"/>
      <ellipse cx="22" cy="-10" rx="4.5" ry="2.6" transform="rotate(24 22 -10)"/>
      <ellipse cx="24" cy="4" rx="4" ry="2.4" transform="rotate(-18 24 4)"/>
      <ellipse cx="0" cy="27" rx="4.2" ry="2.5"/>
    </g>
    <ellipse cx="-16" cy="-34" rx="16" ry="5" fill="#ffffff" opacity="0.36" transform="rotate(-16 -16 -34)"/>
  </g>
</svg>`;

const SVG_CHILI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="chiliBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff4938"/>
      <stop offset="52%" stop-color="#c91313"/>
      <stop offset="100%" stop-color="#6b0505"/>
    </linearGradient>
    <linearGradient id="stem" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#65a30d"/>
      <stop offset="100%" stop-color="#1a4715"/>
    </linearGradient>
  </defs>
  <!-- Whole curved chili -->
  <g transform="translate(135 125) rotate(-25)">
    <path d="M-85,-8 C-40,-24 35,-12 84,32 C38,24 -42,26 -85,12 Z" fill="url(#chiliBody)"/>
    <path d="M-76,-4 C-30,-14 25,-5 62,20" fill="none" stroke="#ff9d91" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    <path d="M-104,-6 C-96,-9 -88,-5 -84,-6 L-84,10 C-90,10 -98,6 -108,2 Z" fill="url(#stem)"/>
  </g>
  <!-- 3 sliced chili rings -->
  <g transform="translate(212 195)">
    <circle cx="0" cy="0" r="34" fill="#b91c1c"/>
    <circle cx="0" cy="0" r="24" fill="#fca5a5"/>
    <circle cx="0" cy="0" r="16" fill="#7f1d1d" opacity="0.4"/>
    <circle cx="-6" cy="-4" r="4.5" fill="#fde68a"/>
    <circle cx="7" cy="-3" r="4.5" fill="#fde68a"/>
    <circle cx="1" cy="7" r="4.5" fill="#fde68a"/>
    <path d="M-18,-20 A24,24 0 0,1 16,-22" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
  </g>
  <g transform="translate(122 225) rotate(18)">
    <ellipse cx="0" cy="0" rx="30" ry="26" fill="#dc2626"/>
    <ellipse cx="0" cy="0" rx="20" ry="17" fill="#fecaca"/>
    <circle cx="-5" cy="-2" r="4" fill="#fde047"/>
    <circle cx="6" cy="2" r="4" fill="#fde047"/>
    <circle cx="-1" cy="6" r="3.5" fill="#fde047"/>
  </g>
  <g transform="translate(230 105) rotate(-14)">
    <ellipse cx="0" cy="0" rx="24" ry="21" fill="#b91c1c"/>
    <ellipse cx="0" cy="0" rx="15" ry="13" fill="#fca5a5"/>
    <circle cx="-4" cy="0" r="3.5" fill="#fde68a"/>
    <circle cx="4" cy="-2" r="3.5" fill="#fde68a"/>
  </g>
</svg>`;

const SVG_ONION = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="caramel1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="45%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#5c280b"/>
    </linearGradient>
    <linearGradient id="caramel2" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="55%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <g fill="none" stroke-linecap="round">
    <path d="M58,155 C66,84 156,56 226,96 C262,116 266,174 228,202" stroke="url(#caramel1)" stroke-width="22"/>
    <path d="M62,152 C74,88 154,62 220,98" stroke="#fef3c7" stroke-width="4" opacity="0.5"/>
    <path d="M88,214 C58,166 90,104 156,102 C214,100 250,152 214,224" stroke="url(#caramel2)" stroke-width="18"/>
    <path d="M94,206 C68,164 98,112 154,110" stroke="#fde68a" stroke-width="3.5" opacity="0.48"/>
    <path d="M110,242 C152,258 214,242 246,192" stroke="url(#caramel1)" stroke-width="16"/>
    <path d="M124,162 C142,134 192,136 196,176 C198,208 152,226 122,202" stroke="url(#caramel2)" stroke-width="14"/>
  </g>
</svg>`;

const SVG_CRAFT_TOMATOES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720">
  <defs>
    <radialGradient id="sanMarzano" cx="36%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#ff6b57"/>
      <stop offset="48%" stop-color="#d41e18"/>
      <stop offset="88%" stop-color="#8c0d09"/>
      <stop offset="100%" stop-color="#5e0705"/>
    </radialGradient>
    <radialGradient id="crush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c81d18" stop-opacity="0.88"/>
      <stop offset="70%" stop-color="#9e120f" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#7f0d0a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="vineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#65a30d"/>
      <stop offset="100%" stop-color="#1e4614"/>
    </linearGradient>
  </defs>
  <!-- Subtle crushed tomato base accent -->
  <path d="M195,385 C155,305 225,195 335,205 C445,215 545,275 535,385 C525,495 405,545 295,515 C225,495 215,435 195,385 Z" fill="url(#crush)"/>
  <!-- Main Vine -->
  <path d="M150,245 C235,215 365,245 485,335 C530,368 560,415 585,455" fill="none" stroke="url(#vineGrad)" stroke-width="14" stroke-linecap="round"/>
  <!-- Tomato 1 (Upper Left) -->
  <g transform="translate(245 275) rotate(-18)">
    <ellipse cx="0" cy="0" rx="92" ry="118" fill="url(#sanMarzano)"/>
    <ellipse cx="-28" cy="-42" rx="22" ry="42" fill="#ffffff" opacity="0.28" transform="rotate(-14 -28 -42)"/>
    <path d="M-24,-96 L0,-86 L24,-98 L10,-112 L34,-118 L6,-122 L0,-136 L-8,-120 L-36,-116 L-12,-108 Z" fill="url(#vineGrad)"/>
  </g>
  <!-- Tomato 2 (Center Right) -->
  <g transform="translate(465 290) rotate(24)">
    <ellipse cx="0" cy="0" rx="86" ry="112" fill="url(#sanMarzano)"/>
    <ellipse cx="-24" cy="-38" rx="18" ry="38" fill="#ffffff" opacity="0.30" transform="rotate(-10 -24 -38)"/>
    <path d="M-22,-90 L0,-80 L22,-92 L8,-106 L30,-112 L5,-116 L0,-128 L-7,-114 L-32,-110 L-10,-102 Z" fill="url(#vineGrad)"/>
  </g>
  <!-- Tomato 3 (Lower Center) -->
  <g transform="translate(360 455) rotate(-8)">
    <ellipse cx="0" cy="0" rx="96" ry="120" fill="url(#sanMarzano)"/>
    <ellipse cx="-30" cy="-44" rx="22" ry="44" fill="#ffffff" opacity="0.32" transform="rotate(-14 -30 -44)"/>
    <path d="M-24,-98 L0,-88 L24,-100 L10,-114 L34,-120 L6,-124 L0,-138 L-8,-122 L-36,-118 L-12,-110 Z" fill="url(#vineGrad)"/>
  </g>
</svg>`;

async function verifyAsset(filePath) {
  const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const corners = [
    data[3],
    data[(width - 1) * channels + 3],
    data[(height - 1) * width * channels + 3],
    data[((height - 1) * width + width - 1) * channels + 3],
  ];
  let opaqueCount = 0;
  for (let i = 3; i < data.length; i += channels) {
    if (data[i] >= 250) opaqueCount++;
  }
  const cornersOk = corners.every((a) => a === 0);
  const opaquePct = ((opaqueCount / (width * height)) * 100).toFixed(1);
  return {
    file: path.basename(filePath),
    size: `${width}x${height}`,
    cornersAlpha: corners.join("/"),
    cornersOk,
    opaquePct: `${opaquePct}%`,
  };
}

const SVG_TRUFFLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
  <defs>
    <radialGradient id="trufBase1" cx="48%" cy="48%" r="54%">
      <stop offset="0%" stop-color="#5c4938"/>
      <stop offset="62%" stop-color="#2e241b"/>
      <stop offset="92%" stop-color="#17120e"/>
      <stop offset="100%" stop-color="#0d0a08"/>
    </radialGradient>
    <radialGradient id="trufBase2" cx="45%" cy="45%" r="54%">
      <stop offset="0%" stop-color="#6b5644"/>
      <stop offset="68%" stop-color="#362a20"/>
      <stop offset="100%" stop-color="#140f0b"/>
    </radialGradient>
  </defs>
  <!-- Shaving 1 -->
  <g transform="translate(134 134) rotate(-18)">
    <path d="M-74,-18 C-78,-54 -38,-82 -2,-76 C36,-86 78,-56 76,-14 C88,28 54,74 12,72 C-34,86 -78,44 -74,-18 Z" fill="url(#trufBase1)" stroke="#0d0907" stroke-width="4"/>
    <g fill="none" stroke="#c8b39a" stroke-linecap="round" opacity="0.58">
      <path d="M-12,-4 Q18,-22 46,-40" stroke-width="2.2"/>
      <path d="M-8,2 Q-34,-24 -52,-36" stroke-width="2"/>
      <path d="M4,8 Q24,32 48,46" stroke-width="2.1"/>
      <path d="M-10,12 Q-28,38 -42,52" stroke-width="1.8"/>
      <path d="M0,-12 Q4,-42 12,-58" stroke-width="1.8"/>
      <path d="M12,0 Q42,4 58,12" stroke-width="1.6"/>
      <path d="M-20,2 Q-46,6 -58,16" stroke-width="1.7"/>
      <path d="M-26,-16 Q-4,-12 22,-22" stroke-width="1.2" opacity="0.65"/>
      <path d="M-18,28 Q6,18 28,26" stroke-width="1.2" opacity="0.65"/>
    </g>
  </g>
  <!-- Shaving 2 -->
  <g transform="translate(208 206) rotate(24) scale(0.76)">
    <path d="M-72,-16 C-74,-52 -36,-80 2,-74 C38,-82 76,-52 72,-12 C84,26 50,70 10,68 C-34,82 -76,42 -72,-16 Z" fill="url(#trufBase2)" stroke="#0d0907" stroke-width="4"/>
    <g fill="none" stroke="#d4c0a8" stroke-linecap="round" opacity="0.6">
      <path d="M-10,-4 Q16,-20 44,-36" stroke-width="2.2"/>
      <path d="M-6,4 Q-32,-20 -48,-32" stroke-width="2"/>
      <path d="M6,8 Q22,30 44,44" stroke-width="2"/>
      <path d="M-8,12 Q-24,34 -38,48" stroke-width="1.8"/>
      <path d="M2,-10 Q6,-38 14,-54" stroke-width="1.7"/>
    </g>
  </g>
</svg>`;

async function main() {
  console.log("Processing pizzas...");
  const pizzas = [
    ["pizza_margherita_noshadow_1797194243220.jpg", "pizza-margherita.png"],
    ["pizza_inferno_pure_white_1797194249318.jpg", "pizza-inferno.png"],
    ["pizza_cheesy_noshadow_1797194254930.jpg", "pizza-cheesy.png"],
    ["pizza_fresh_1797194230839.jpg", "pizza-fresh.png"],
    ["pizza_smoky_clean_1797194258157.jpg", "pizza-smoky.png"],
    ["pizza_luxurious_clean_1797194252194.jpg", "pizza-luxurious.png"],
  ];

  for (const [src, dst] of pizzas) {
    await floodFillCutout({
      inputPath: path.join(ARTIFACT_DIR, src),
      outputPath: path.join(OUT_DIR, dst),
      targetSize: 960,
      paddingRatio: 0.04,
      isBgPixel: isWhiteBg,
      bgColor: [255, 255, 255],
    });
  }

  console.log("Processing studio cutouts & macro extractions...");
  await floodFillCutout({
    inputPath: path.join(ARTIFACT_DIR, "sweet_basil_leaves_1797194269469.jpg"),
    outputPath: path.join(OUT_DIR, "ing-basil.png"),
    targetSize: 320,
    paddingRatio: 0.08,
    isBgPixel: isWhiteShadowBg,
    bgColor: [255, 255, 255],
  });

  await floodFillCutout({
    inputPath: path.join(ARTIFACT_DIR, "parmesan_mozzarella_overhead_1797194263044.jpg"),
    outputPath: path.join(OUT_DIR, "ing-cheese.png"),
    targetSize: 320,
    paddingRatio: 0.08,
    isBgPixel: isBlackBg,
    bgColor: [0, 0, 0],
  });

  await floodFillCutout({
    inputPath: path.join(ARTIFACT_DIR, "sourdough_pizza_dough_ball_1797194269540.jpg"),
    outputPath: path.join(OUT_DIR, "craft-dough.png"),
    targetSize: 720,
    paddingRatio: 0.07,
    isBgPixel: isBlackBg,
    bgColor: [0, 0, 0],
  });

  await floodFillCutout({
    inputPath: path.join(ARTIFACT_DIR, "parmesan_mozzarella_overhead_1797194263044.jpg"),
    outputPath: path.join(OUT_DIR, "craft-mozzarella.png"),
    targetSize: 720,
    paddingRatio: 0.08,
    isBgPixel: isBlackBg,
    bgColor: [0, 0, 0],
    cropRect: { leftRatio: 0.515, topRatio: 0.39, widthRatio: 0.27, heightRatio: 0.31 },
  });

  await createCraftFerment(
    path.join(OUT_DIR, "pizza-margherita.png"),
    path.join(OUT_DIR, "craft-ferment.png")
  );

  await createIngPepperoni(
    path.join(ARTIFACT_DIR, "pizza_inferno_pure_white_1797194249318.jpg"),
    path.join(OUT_DIR, "ing-pepperoni.png")
  );

  await createIngOlive(
    path.join(ARTIFACT_DIR, "pizza_fresh_1797194230839.jpg"),
    path.join(OUT_DIR, "ing-olive.png")
  );

  console.log("Rendering editorial shaded food SVG->PNG assets...");
  await renderSvgToPng(SVG_TRUFFLE, 320, path.join(OUT_DIR, "ing-truffle.png"));
  await renderSvgToPng(SVG_TOMATO, 320, path.join(OUT_DIR, "ing-tomato.png"));
  await renderSvgToPng(SVG_CHILI, 320, path.join(OUT_DIR, "ing-chili.png"));
  await renderSvgToPng(SVG_ONION, 320, path.join(OUT_DIR, "ing-onion.png"));
  await renderSvgToPng(SVG_CRAFT_TOMATOES, 720, path.join(OUT_DIR, "craft-tomatoes.png"));

  console.log("Creating First Slice pixel-aligned split pair...");
  await createFirstSlicePair(
    path.join(OUT_DIR, "pizza-inferno.png"),
    path.join(OUT_DIR, "pizza-first-slice.png"),
    path.join(OUT_DIR, "pizza-whole-cut.png")
  );

  console.log("\nVerification Table:");
  const files = fs.readdirSync(OUT_DIR).sort();
  const rows = [];
  for (const f of files) {
    rows.push(await verifyAsset(path.join(OUT_DIR, f)));
  }
  console.table(rows);

  const anyFail = rows.some((r) => !r.cornersOk || parseFloat(r.opaquePct) < 3);
  if (anyFail) {
    console.error("ASSET VERIFICATION FAILED!");
    process.exit(1);
  }
  console.log(`All ${rows.length} transparent PNG assets verified cleanly.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
