export type InkColorMode = 'original' | 'black' | 'navy' | 'blue' | 'purple' | 'red';

export interface CleanAssetOptions {
  /** 'signature' emphasizes dark pen strokes; 'stamp' preserves colored ink & circular rings */
  kind: 'signature' | 'stamp';
  /** Sensitivity from 0 (gentle) to 100 (aggressive paper cleanup). Default 58 */
  sensitivity?: number;
  /** Optional recoloring for signatures or stamps */
  inkMode?: InkColorMode;
}

export interface CleanedImageResult {
  dataUrl: string;
  width: number;
  height: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca gambar yang dipilih.'));
    img.src = src;
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Gagal membaca berkas gambar.'));
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

/**
 * Estimates a smooth 2D local paper-background map across coarse grid cells so
 * uneven lighting, shadows, or scanner gradients are removed without eating ink.
 */
function buildLocalBackgroundMap(data: Uint8ClampedArray, w: number, h: number) {
  const cellSize = Math.max(18, Math.round(Math.min(w, h) / 14));
  const cols = Math.max(1, Math.ceil(w / cellSize));
  const rows = Math.max(1, Math.ceil(h / cellSize));
  const total = cols * rows;

  const gridR = new Float32Array(total);
  const gridG = new Float32Array(total);
  const gridB = new Float32Array(total);
  const gridValid = new Uint8Array(total);

  // Sample perimeter bright fallback in case whole image is already transparent
  let globalBgR = 248;
  let globalBgG = 248;
  let globalBgB = 248;
  const globalSamples: { r: number; g: number; b: number; lum: number }[] = [];

  for (let gy = 0; gy < rows; gy++) {
    const y0 = gy * cellSize;
    const y1 = Math.min(h, y0 + cellSize);
    for (let gx = 0; gx < cols; gx++) {
      const x0 = gx * cellSize;
      const x1 = Math.min(w, x0 + cellSize);

      const neutralPixels: { r: number; g: number; b: number; lum: number }[] = [];
      const brightPixels: { r: number; g: number; b: number; lum: number }[] = [];
      const step = Math.max(1, Math.floor(cellSize / 10));

      for (let y = y0; y < y1; y += step) {
        for (let x = x0; x < x1; x += step) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] < 200) continue;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const chroma = Math.max(r, g, b) - Math.min(r, g, b);
          const item = { r, g, b, lum };
          brightPixels.push(item);
          if (chroma < 38 && lum > 115) {
            neutralPixels.push(item);
          }
        }
      }

      const cellIdx = gy * cols + gx;
      if (neutralPixels.length >= 4) {
        neutralPixels.sort((a, b) => a.lum - b.lum);
        const pick = neutralPixels[Math.floor(neutralPixels.length * 0.78)];
        gridR[cellIdx] = pick.r;
        gridG[cellIdx] = pick.g;
        gridB[cellIdx] = pick.b;
        gridValid[cellIdx] = 1;
        globalSamples.push(pick);
      } else if (brightPixels.length >= 4) {
        brightPixels.sort((a, b) => a.lum - b.lum);
        const pick = brightPixels[Math.floor(brightPixels.length * 0.88)];
        if (pick.lum > 140) {
          gridR[cellIdx] = pick.r;
          gridG[cellIdx] = pick.g;
          gridB[cellIdx] = pick.b;
          gridValid[cellIdx] = 1;
          globalSamples.push(pick);
        }
      }
    }
  }

  if (globalSamples.length > 0) {
    globalSamples.sort((a, b) => a.lum - b.lum);
    const gPick = globalSamples[Math.floor(globalSamples.length * 0.72)];
    globalBgR = gPick.r;
    globalBgG = gPick.g;
    globalBgB = gPick.b;
  }

  for (let i = 0; i < total; i++) {
    if (!gridValid[i]) {
      gridR[i] = globalBgR;
      gridG[i] = globalBgG;
      gridB[i] = globalBgB;
    }
  }

  // Fill invalid (ink-covered) cells from nearest valid paper neighbors
  for (let pass = 0; pass < 4; pass++) {
    const nextValid = new Uint8Array(gridValid);
    const nextR = new Float32Array(gridR);
    const nextG = new Float32Array(gridG);
    const nextB = new Float32Array(gridB);
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const idx = gy * cols + gx;
        if (gridValid[idx]) continue;
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = gx + dx;
            const ny = gy + dy;
            if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
            const nIdx = ny * cols + nx;
            if (gridValid[nIdx]) {
              sr += gridR[nIdx];
              sg += gridG[nIdx];
              sb += gridB[nIdx];
              cnt++;
            }
          }
        }
        if (cnt > 0) {
          nextR[idx] = sr / cnt;
          nextG[idx] = sg / cnt;
          nextB[idx] = sb / cnt;
          nextValid[idx] = 1;
        }
      }
    }
    gridR.set(nextR);
    gridG.set(nextG);
    gridB.set(nextB);
    gridValid.set(nextValid);
  }

  // Smooth the illumination map twice with 3x3 box blur
  for (let pass = 0; pass < 2; pass++) {
    const sR = new Float32Array(total);
    const sG = new Float32Array(total);
    const sB = new Float32Array(total);
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = Math.min(cols - 1, Math.max(0, gx + dx));
            const ny = Math.min(rows - 1, Math.max(0, gy + dy));
            const nIdx = ny * cols + nx;
            sr += gridR[nIdx];
            sg += gridG[nIdx];
            sb += gridB[nIdx];
            cnt++;
          }
        }
        const idx = gy * cols + gx;
        sR[idx] = sr / cnt;
        sG[idx] = sg / cnt;
        sB[idx] = sb / cnt;
      }
    }
    gridR.set(sR);
    gridG.set(sG);
    gridB.set(sB);
  }

  return {
    sample(x: number, y: number): [number, number, number] {
      const fx = Math.max(0, Math.min(cols - 1, (x + 0.5) / cellSize - 0.5));
      const fy = Math.max(0, Math.min(rows - 1, (y + 0.5) / cellSize - 0.5));
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const x1 = Math.min(cols - 1, x0 + 1);
      const y1 = Math.min(rows - 1, y0 + 1);
      const tx = fx - x0;
      const ty = fy - y0;

      const i00 = y0 * cols + x0;
      const i10 = y0 * cols + x1;
      const i01 = y1 * cols + x0;
      const i11 = y1 * cols + x1;

      const w00 = (1 - tx) * (1 - ty);
      const w10 = tx * (1 - ty);
      const w01 = (1 - tx) * ty;
      const w11 = tx * ty;

      return [
        gridR[i00] * w00 + gridR[i10] * w10 + gridR[i01] * w01 + gridR[i11] * w11,
        gridG[i00] * w00 + gridG[i10] * w10 + gridG[i01] * w01 + gridG[i11] * w11,
        gridB[i00] * w00 + gridB[i10] * w10 + gridB[i01] * w01 + gridB[i11] * w11,
      ];
    },
  };
}

/**
 * Automatically removes paper/scanner background & uneven shadows using a local
 * illumination map, unmixes edge halos, enhances stroke/stamp ink clarity,
 * removes speckle dust noise, and auto-crops transparent edges into a crisp PNG.
 */
export async function cleanSignatureOrStamp(
  rawDataUrl: string,
  options: CleanAssetOptions
): Promise<CleanedImageResult> {
  const img = await loadImageElement(rawDataUrl);

  const maxDim = options.kind === 'stamp' ? 640 : 780;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round((img.width || 1) * scale));
  const h = Math.max(1, Math.round((img.height || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas tidak tersedia di peramban.');
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const bgMap = buildLocalBackgroundMap(data, w, h);
  const sensitivity = Math.max(0, Math.min(100, options.sensitivity ?? 58));
  const sensDelta = (sensitivity - 55) * 0.72;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const origA = data[i + 3];
      if (origA < 12) {
        data[i + 3] = 0;
        continue;
      }

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const [bgR, bgG, bgB] = bgMap.sample(x, y);
      const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;
      const bgChroma = Math.max(bgR, bgG, bgB) - Math.min(bgR, bgG, bgB);

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const distFromPaper = Math.sqrt(dr * dr + dg * dg + db * db);
      // True hue divergence relative to local paper (cancels out gray/warm shadows!)
      const inkColorShift = Math.max(dr, dg, db) - Math.min(dr, dg, db);
      const darkness = Math.max(0, bgLum - lum);

      if (options.kind === 'signature') {
        const signal = Math.max(darkness * 1.05, inkColorShift * 1.15, distFromPaper * 0.65);
        const lowCut = Math.max(14, 34 - sensDelta * 0.5);
        const highCut = Math.max(lowCut + 18, 72 - sensDelta * 0.42);

        if (signal <= lowCut || (lum > 226 && chroma < 24)) {
          data[i + 3] = 0;
        } else {
          const t = Math.min(1, (signal - lowCut) / (highCut - lowCut));
          const smoothAlpha = Math.round(t * t * (3 - 2 * t) * 255 * (origA / 255));
          if (smoothAlpha < 24) {
            data[i + 3] = 0;
            continue;
          }
          data[i + 3] = Math.min(255, smoothAlpha);

          if (options.inkMode === 'black') {
            data[i] = 14;
            data[i + 1] = 22;
            data[i + 2] = 36;
          } else if (options.inkMode === 'navy' || options.inkMode === 'blue') {
            data[i] = 18;
            data[i + 1] = 48;
            data[i + 2] = 112;
          } else {
            // Color-unmix against local paper & deepen pen stroke
            const unmix = Math.max(0.45, t);
            const pureR = clampByte(bgR + dr / unmix);
            const pureG = clampByte(bgG + dg / unmix);
            const pureB = clampByte(bgB + db / unmix);
            data[i] = clampByte(pureR * 0.68);
            data[i + 1] = clampByte(pureG * 0.68);
            data[i + 2] = clampByte(pureB * 0.68);
          }
        }
      } else {
        // STAMP MODE: reject neutral/warm shadows aggressively, preserve & sharpen stamp ink
        const isNeutralShadow = inkColorShift < 22 && darkness < 68;
        const effectiveChroma = Math.max(0, chroma - bgChroma * 0.55);
        const stampSignal =
          inkColorShift * 1.45 +
          effectiveChroma * 0.65 +
          Math.max(0, darkness - 26) * 0.68;

        const lowCut = Math.max(24, 56 - sensDelta * 0.72);
        const highCut = Math.max(lowCut + 24, 114 - sensDelta * 0.55);

        if (
          isNeutralShadow ||
          stampSignal <= lowCut ||
          (lum > bgLum - 16 && inkColorShift < lowCut * 1.1)
        ) {
          data[i + 3] = 0;
        } else {
          const t = Math.min(1, (stampSignal - lowCut) / (highCut - lowCut));
          const curve = t * t * (3 - 2 * t);
          const smoothAlpha = Math.round(Math.pow(curve, 0.8) * 246 * (origA / 255));
          if (smoothAlpha < 30) {
            data[i + 3] = 0;
            continue;
          }
          data[i + 3] = Math.min(255, smoothAlpha);

          if (options.inkMode === 'blue') {
            data[i] = 22;
            data[i + 1] = 72;
            data[i + 2] = 175;
          } else if (options.inkMode === 'purple') {
            data[i] = 92;
            data[i + 1] = 42;
            data[i + 2] = 158;
          } else if (options.inkMode === 'red') {
            data[i] = 185;
            data[i + 1] = 32;
            data[i + 2] = 48;
          } else {
            // Unmix whitish paper halo out of semi-transparent stamp edges & deepen ink
            const unmix = Math.max(0.38, t);
            const uR = clampByte(bgR + dr / unmix);
            const uG = clampByte(bgG + dg / unmix);
            const uB = clampByte(bgB + db / unmix);
            const avg = (uR + uG + uB) / 3;
            const satBoost = 1.28;
            data[i] = clampByte(avg + (uR - avg) * satBoost - 10);
            data[i + 1] = clampByte(avg + (uG - avg) * satBoost - 10);
            data[i + 2] = clampByte(avg + (uB - avg) * satBoost - 6);
          }
        }
      }
    }
  }

  // Two-pass despeckle to remove isolated 1px-2px dust specks & tiny scanner dots
  for (let pass = 0; pass < 2; pass++) {
    const alphaCopy = new Uint8ClampedArray(w * h);
    for (let p = 0; p < w * h; p++) {
      alphaCopy[p] = data[p * 4 + 3];
    }
    const minNeighbors = pass === 0 ? 2 : 1;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        if (alphaCopy[p] === 0) continue;
        let neighbors = 0;
        if (alphaCopy[p - 1] > 35) neighbors++;
        if (alphaCopy[p + 1] > 35) neighbors++;
        if (alphaCopy[p - w] > 35) neighbors++;
        if (alphaCopy[p + w] > 35) neighbors++;
        if (alphaCopy[p - w - 1] > 35) neighbors++;
        if (alphaCopy[p - w + 1] > 35) neighbors++;
        if (alphaCopy[p + w - 1] > 35) neighbors++;
        if (alphaCopy[p + w + 1] > 35) neighbors++;
        if (neighbors < minNeighbors) {
          data[p * 4 + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Auto-crop transparent borders cleanly
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
  }

  const pad = 8;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement('canvas');
  cropped.width = cropW;
  cropped.height = cropH;
  const croppedCtx = cropped.getContext('2d');
  if (!croppedCtx) {
    return { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
  }

  croppedCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return {
    dataUrl: cropped.toDataURL('image/png'),
    width: cropW,
    height: cropH,
  };
}
