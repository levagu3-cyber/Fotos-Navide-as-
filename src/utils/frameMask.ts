import { FILTER_PRESETS } from '../data/frames';
import {
  CaptionSettings,
  CardBackgroundId,
  PhotoAdjustments,
  PhotoTransform,
} from '../types';

export interface AnalyzedFrame {
  src: string;
  image: HTMLImageElement;
  /** Analysis canvas resolution */
  maskSize: number;
  /** White-filled silhouette representing the inner opening (dilated slightly to hide hairline gaps) */
  innerMaskCanvas: HTMLCanvasElement;
  /** Outer background removed image (cached lazily when user selects a non-white background) */
  transparentOuterCanvas: HTMLCanvasElement | null;
  /** True if outer corners appear opaque white */
  hasOpaqueWhiteCorners: boolean;
  /** Normalized bounding box of the inner hole (0..1) */
  hole: {
    cx: number;
    cy: number;
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
}

const frameCache = new Map<string, Promise<AnalyzedFrame>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar el marco: ${src}`));
    img.src = src;
  });
}

function getOpaquePixelAtCorner(data: Uint8ClampedArray, w: number, h: number): boolean {
  const sampleCoords = [
    [4, 4],
    [w - 5, 4],
    [4, h - 5],
    [w - 5, h - 5],
  ];
  let opaqueWhiteCount = 0;
  for (const [x, y] of sampleCoords) {
    const idx = (y * w + x) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    if (a > 235 && r > 235 && g > 235 && b > 235) {
      opaqueWhiteCount++;
    }
  }
  return opaqueWhiteCount >= 3;
}

/**
 * Flood-fills the transparent region starting from the frame center so that
 * any user photo can be clipped strictly inside the wreath opening without
 * spilling outside the wreath's outer edge.
 */
function buildInnerHoleMask(img: HTMLImageElement, maskSize = 512): Pick<AnalyzedFrame, 'innerMaskCanvas' | 'hole' | 'hasOpaqueWhiteCorners'> {
  const canvas = document.createElement('canvas');
  canvas.width = maskSize;
  canvas.height = maskSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, maskSize, maskSize);

  const imgData = ctx.getImageData(0, 0, maskSize, maskSize);
  const data = imgData.data;
  const total = maskSize * maskSize;
  const hasOpaqueWhiteCorners = getOpaquePixelAtCorner(data, maskSize, maskSize);

  // Find a transparent seed near the center (fallback: spiral search up to 22% radius)
  const cx0 = Math.floor(maskSize / 2);
  const cy0 = Math.floor(maskSize / 2);
  let seedIdx = -1;

  if (data[(cy0 * maskSize + cx0) * 4 + 3] < 80) {
    seedIdx = cy0 * maskSize + cx0;
  } else {
    const maxR = Math.floor(maskSize * 0.22);
    outer: for (let r = 2; r <= maxR; r += 2) {
      for (let angle = 0; angle < 360; angle += 15) {
        const rad = (angle * Math.PI) / 180;
        const x = Math.round(cx0 + Math.cos(rad) * r);
        const y = Math.round(cy0 + Math.sin(rad) * r);
        if (x >= 0 && x < maskSize && y >= 0 && y < maskSize) {
          const i = y * maskSize + x;
          if (data[i * 4 + 3] < 80) {
            seedIdx = i;
            break outer;
          }
        }
      }
    }
  }

  const visited = new Uint8Array(total);
  let minX = maskSize;
  let minY = maskSize;
  let maxX = 0;
  let maxY = 0;
  let holePixelCount = 0;

  // If the frame already has true transparent exterior corners AND no closed interior,
  // we still handle it safely with a centered circular mask fallback if flood fill leaks to borders.
  let touchedBorder = false;

  if (seedIdx !== -1) {
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    visited[seedIdx] = 1;
    queue[tail++] = seedIdx;

    while (head < tail) {
      const curr = queue[head++];
      const x = curr % maskSize;
      const y = (curr - x) / maskSize;
      holePixelCount++;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      if (x === 0 || y === 0 || x === maskSize - 1 || y === maskSize - 1) {
        touchedBorder = true;
      }

      if (x > 0) {
        const n = curr - 1;
        if (!visited[n] && data[n * 4 + 3] < 190) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (x < maskSize - 1) {
        const n = curr + 1;
        if (!visited[n] && data[n * 4 + 3] < 190) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (y > 0) {
        const n = curr - maskSize;
        if (!visited[n] && data[n * 4 + 3] < 190) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (y < maskSize - 1) {
        const n = curr + maskSize;
        if (!visited[n] && data[n * 4 + 3] < 190) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }
  }

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = maskSize;
  maskCanvas.height = maskSize;
  const maskCtx = maskCanvas.getContext('2d')!;

  if (holePixelCount > 120 && !touchedBorder) {
    // Dilate mask by 2px so photo tucks cleanly behind delicate pine needles & edges
    const out = maskCtx.createImageData(maskSize, maskSize);
    const outData = out.data;

    for (let y = 0; y < maskSize; y++) {
      for (let x = 0; x < maskSize; x++) {
        let hit = visited[y * maskSize + x] === 1;
        if (!hit) {
          const y0 = Math.max(0, y - 2);
          const y1 = Math.min(maskSize - 1, y + 2);
          const x0 = Math.max(0, x - 2);
          const x1 = Math.min(maskSize - 1, x + 2);
          loop: for (let ny = y0; ny <= y1; ny++) {
            for (let nx = x0; nx <= x1; nx++) {
              if (visited[ny * maskSize + nx] === 1) {
                hit = true;
                break loop;
              }
            }
          }
        }
        if (hit) {
          const idx = (y * maskSize + x) * 4;
          outData[idx] = 255;
          outData[idx + 1] = 255;
          outData[idx + 2] = 255;
          outData[idx + 3] = 255;
        }
      }
    }
    maskCtx.putImageData(out, 0, 0);

    return {
      innerMaskCanvas: maskCanvas,
      hasOpaqueWhiteCorners,
      hole: {
        cx: (minX + maxX) / 2 / maskSize,
        cy: (minY + maxY) / 2 / maskSize,
        minX: minX / maskSize,
        minY: minY / maskSize,
        maxX: maxX / maskSize,
        maxY: maxY / maskSize,
        width: (maxX - minX) / maskSize,
        height: (maxY - minY) / maskSize,
      },
    };
  }

  // Fallback for custom PNG frames with fully transparent outer corners (use centered soft circle)
  maskCtx.fillStyle = '#FFFFFF';
  maskCtx.beginPath();
  maskCtx.arc(maskSize / 2, maskSize / 2, maskSize * 0.44, 0, Math.PI * 2);
  maskCtx.fill();

  return {
    innerMaskCanvas: maskCanvas,
    hasOpaqueWhiteCorners,
    hole: {
      cx: 0.5,
      cy: 0.5,
      minX: 0.08,
      minY: 0.08,
      maxX: 0.92,
      maxY: 0.92,
      width: 0.84,
      height: 0.84,
    },
  };
}

/**
 * Flood-fills ONLY the outer opaque near-white background connected to the 4 outer corners
 * so users can pick a colored or transparent card background without eroding inner ribbons.
 */
function buildTransparentOuterCanvas(img: HTMLImageElement, targetSize = 1024): HTMLCanvasElement {
  const w = Math.min(targetSize, Math.max(img.naturalWidth || targetSize, 512));
  const h = w;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isNearWhite = (idx: number) => {
    const a = data[idx + 3];
    if (a < 20) return true;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    // Strict luminance + low chroma so cream ribbons and warm gold highlights stay intact
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r >= 238 && g >= 238 && b >= 238 && maxC - minC <= 14;
  };

  // Seed along all 4 outer edges
  for (let x = 0; x < w; x++) {
    const top = x;
    if (!visited[top] && isNearWhite(top * 4)) {
      visited[top] = 1;
      queue[tail++] = top;
    }
    const bottom = (h - 1) * w + x;
    if (!visited[bottom] && isNearWhite(bottom * 4)) {
      visited[bottom] = 1;
      queue[tail++] = bottom;
    }
  }
  for (let y = 0; y < h; y++) {
    const left = y * w;
    if (!visited[left] && isNearWhite(left * 4)) {
      visited[left] = 1;
      queue[tail++] = left;
    }
    const right = y * w + (w - 1);
    if (!visited[right] && isNearWhite(right * 4)) {
      visited[right] = 1;
      queue[tail++] = right;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    data[curr * 4 + 3] = 0;
    const x = curr % w;
    const y = (curr - x) / w;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && isNearWhite(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < w - 1) {
      const n = curr + 1;
      if (!visited[n] && isNearWhite(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = curr - w;
      if (!visited[n] && isNearWhite(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < h - 1) {
      const n = curr + w;
      if (!visited[n] && isNearWhite(n * 4)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Soft 1px feather on border pixels touching cleared background
  const edgePixels: number[] = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (visited[i] === 0 && data[i * 4 + 3] > 200) {
        if (visited[i - 1] || visited[i + 1] || visited[i - w] || visited[i + w]) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          if (r > 215 && g > 215 && b > 215) {
            edgePixels.push(i);
          }
        }
      }
    }
  }
  for (const i of edgePixels) {
    data[i * 4 + 3] = Math.round(data[i * 4 + 3] * 0.45);
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function getAnalyzedFrame(src: string): Promise<AnalyzedFrame> {
  const existing = frameCache.get(src);
  if (existing) return existing;

  const promise = loadImage(src).then((image) => {
    const { innerMaskCanvas, hole, hasOpaqueWhiteCorners } = buildInnerHoleMask(image, 512);
    return {
      src,
      image,
      maskSize: 512,
      innerMaskCanvas,
      transparentOuterCanvas: null,
      hasOpaqueWhiteCorners,
      hole,
    };
  });

  frameCache.set(src, promise);
  return promise;
}

export function getOuterRemovedFrame(frame: AnalyzedFrame, exportSize = 1024): HTMLCanvasElement {
  if (!frame.transparentOuterCanvas) {
    frame.transparentOuterCanvas = buildTransparentOuterCanvas(frame.image, Math.max(1024, exportSize));
  }
  return frame.transparentOuterCanvas;
}

export function buildFilterString(adjustments: PhotoAdjustments): string {
  const preset = FILTER_PRESETS.find((p) => p.id === adjustments.preset);
  const parts: string[] = [];
  if (preset && preset.cssFilter !== 'none') {
    parts.push(preset.cssFilter);
  }
  if (adjustments.brightness !== 100) {
    parts.push(`brightness(${(adjustments.brightness / 100).toFixed(2)})`);
  }
  if (adjustments.contrast !== 100) {
    parts.push(`contrast(${(adjustments.contrast / 100).toFixed(2)})`);
  }
  if (adjustments.saturation !== 100) {
    parts.push(`saturate(${(adjustments.saturation / 100).toFixed(2)})`);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export interface RenderCompositionOptions {
  targetCanvas: HTMLCanvasElement;
  size: number;
  frame: AnalyzedFrame;
  photo: HTMLImageElement | null;
  transform: PhotoTransform;
  adjustments: PhotoAdjustments;
  backgroundId: CardBackgroundId;
  backgroundColor: string;
  caption: CaptionSettings;
  showEmptyPlaceholder?: boolean;
}

/**
 * Renders the full Christmas framed card onto `targetCanvas`.
 * Uses a clean 3-layer stack:
 * 1. Optional card background color
 * 2. User photo masked strictly to the wreath's inner transparent hole
 * 3. Sharp full-resolution wreath overlay on top
 * 4. Optional festive greeting text below the wreath
 */
export function renderComposition({
  targetCanvas,
  size,
  frame,
  photo,
  transform,
  adjustments,
  backgroundId,
  backgroundColor,
  caption,
  showEmptyPlaceholder = false,
}: RenderCompositionOptions): void {
  const hasCaption = caption.enabled && caption.text.trim().length > 0;
  const captionBandHeight = hasCaption ? Math.round(size * 0.14) : 0;
  const totalWidth = size;
  const totalHeight = size + captionBandHeight;

  if (targetCanvas.width !== totalWidth || targetCanvas.height !== totalHeight) {
    targetCanvas.width = totalWidth;
    targetCanvas.height = totalHeight;
  }

  const ctx = targetCanvas.getContext('2d')!;
  ctx.clearRect(0, 0, totalWidth, totalHeight);

  // Layer 1: Background
  if (backgroundId !== 'transparent') {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  }

  // Slight padding around wreath when caption is active so it balances like a real greeting card
  const frameDrawSize = hasCaption ? Math.round(size * 0.96) : size;
  const frameOffsetX = Math.round((totalWidth - frameDrawSize) / 2);
  const frameOffsetY = hasCaption ? Math.round(size * 0.03) : 0;

  // Layer 2: Photo clipped to inner hole mask
  if (photo) {
    const holeLayer = document.createElement('canvas');
    holeLayer.width = frameDrawSize;
    holeLayer.height = frameDrawSize;
    const hCtx = holeLayer.getContext('2d')!;

    // Compute auto-cover scale based on the inner hole's bounding box
    const holePxW = Math.max(frameDrawSize * frame.hole.width, frameDrawSize * 0.35);
    const holePxH = Math.max(frameDrawSize * frame.hole.height, frameDrawSize * 0.35);
    const holeCenterX = frame.hole.cx * frameDrawSize;
    const holeCenterY = frame.hole.cy * frameDrawSize;

    const imgW = photo.naturalWidth || photo.width;
    const imgH = photo.naturalHeight || photo.height;
    const baseScale = Math.max(holePxW / imgW, holePxH / imgH) * 1.06;
    const finalScale = baseScale * transform.scale;

    hCtx.save();
    hCtx.translate(
      holeCenterX + transform.x * frameDrawSize,
      holeCenterY + transform.y * frameDrawSize
    );
    hCtx.rotate((transform.rotation * Math.PI) / 180);
    hCtx.scale(transform.flipX ? -finalScale : finalScale, finalScale);
    hCtx.filter = buildFilterString(adjustments);
    hCtx.imageSmoothingEnabled = true;
    hCtx.imageSmoothingQuality = 'high';
    hCtx.drawImage(photo, -imgW / 2, -imgH / 2, imgW, imgH);
    hCtx.restore();

    // Clip to the wreath's exact inner hole mask
    hCtx.save();
    hCtx.globalCompositeOperation = 'destination-in';
    hCtx.drawImage(frame.innerMaskCanvas, 0, 0, frameDrawSize, frameDrawSize);
    hCtx.restore();

    ctx.drawImage(holeLayer, frameOffsetX, frameOffsetY);
  } else if (showEmptyPlaceholder) {
    // Soft neutral placeholder fill inside the wreath opening when no photo is loaded yet
    const holeLayer = document.createElement('canvas');
    holeLayer.width = frameDrawSize;
    holeLayer.height = frameDrawSize;
    const hCtx = holeLayer.getContext('2d')!;

    hCtx.fillStyle = '#F2F3EF';
    hCtx.fillRect(0, 0, frameDrawSize, frameDrawSize);

    hCtx.globalCompositeOperation = 'destination-in';
    hCtx.drawImage(frame.innerMaskCanvas, 0, 0, frameDrawSize, frameDrawSize);
    ctx.drawImage(holeLayer, frameOffsetX, frameOffsetY);
  }

  // Layer 3: Sharp Christmas wreath frame on top
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (backgroundId === 'white' || !frame.hasOpaqueWhiteCorners) {
    ctx.drawImage(frame.image, frameOffsetX, frameOffsetY, frameDrawSize, frameDrawSize);
  } else {
    const cleanFrame = getOuterRemovedFrame(frame, Math.max(1024, frameDrawSize));
    ctx.drawImage(cleanFrame, frameOffsetX, frameOffsetY, frameDrawSize, frameDrawSize);
  }
  ctx.restore();

  // Layer 4: Optional holiday greeting caption at the bottom
  if (hasCaption) {
    const fontScale = size / 1080;
    const fontSize = Math.round(caption.size * fontScale);
    const fontFamily =
      caption.font === 'serif'
        ? '"Fraunces", Georgia, serif'
        : '"Plus Jakarta Sans", system-ui, sans-serif';
    ctx.save();
    ctx.font = `${caption.font === 'serif' ? '600' : '600'} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = caption.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = size + Math.round(captionBandHeight * 0.42);
    ctx.fillText(caption.text.trim(), totalWidth / 2, textY, totalWidth * 0.88);
    ctx.restore();
  }
}
