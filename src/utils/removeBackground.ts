/**
 * Queue-based edge flood-fill background remover operating on raw RGBA pixel data.
 * Pure function decoupled from DOM APIs so it can be unit-tested directly.
 */
export function removeBackgroundFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance = 30,
): Uint8ClampedArray {
  const totalPixels = width * height;
  if (totalPixels === 0) return data;

  // Sample background color from the four corner pixels
  const cornerIndices = [
    0,
    width - 1,
    (height - 1) * width,
    (height - 1) * width + (width - 1),
  ];

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let opaqueCorners = 0;

  for (const idx of cornerIndices) {
    const offset = idx * 4;
    if (data[offset + 3] > 0) {
      sumR += data[offset];
      sumG += data[offset + 1];
      sumB += data[offset + 2];
      opaqueCorners++;
    }
  }

  // If all corners are already transparent, nothing to strip
  if (opaqueCorners === 0) {
    return data;
  }

  const bgR = sumR / opaqueCorners;
  const bgG = sumG / opaqueCorners;
  const bgB = sumB / opaqueCorners;
  const toleranceSq = tolerance * tolerance;

  const isBackgroundLike = (pixelIdx: number): boolean => {
    const offset = pixelIdx * 4;
    const alpha = data[offset + 3];
    if (alpha === 0) return true;
    const dr = data[offset] - bgR;
    const dg = data[offset + 1] - bgG;
    const db = data[offset + 2] - bgB;
    return dr * dr + dg * dg + db * db <= toleranceSq;
  };

  const visited = new Uint8Array(totalPixels);
  const removed = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const enqueueIfEligible = (pixelIdx: number) => {
    if (visited[pixelIdx]) return;
    visited[pixelIdx] = 1;
    if (isBackgroundLike(pixelIdx)) {
      queue[tail++] = pixelIdx;
    }
  };

  // Seed flood fill from all four corners and every edge pixel
  for (let x = 0; x < width; x++) {
    enqueueIfEligible(x);
    enqueueIfEligible((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueueIfEligible(y * width);
    enqueueIfEligible(y * width + (width - 1));
  }

  // Iterative BFS flood fill
  while (head < tail) {
    const idx = queue[head++];
    removed[idx] = 1;
    data[idx * 4 + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueueIfEligible(idx - 1);
    if (x < width - 1) enqueueIfEligible(idx + 1);
    if (y > 0) enqueueIfEligible(idx - width);
    if (y < height - 1) enqueueIfEligible(idx + width);
  }

  // Soften cut edge by setting alpha to ~50% on pixels adjacent to removed pixels
  for (let idx = 0; idx < totalPixels; idx++) {
    if (removed[idx]) continue;
    const alphaOffset = idx * 4 + 3;
    if (data[alphaOffset] === 0) continue;

    const x = idx % width;
    const y = (idx - x) / width;

    const touchesRemoved =
      (x > 0 && removed[idx - 1] === 1) ||
      (x < width - 1 && removed[idx + 1] === 1) ||
      (y > 0 && removed[idx - width] === 1) ||
      (y < height - 1 && removed[idx + width] === 1);

    if (touchesRemoved) {
      data[alphaOffset] = Math.round(data[alphaOffset] * 0.5);
    }
  }

  return data;
}

/**
 * Loads an image URL onto an offscreen canvas, flood-fill removes its outer
 * background connected to edges/corners, softens cut edges, and returns a PNG data URL.
 * Falls back to the original imageSrc if loading or processing fails.
 */
export async function removeBackground(imageSrc: string): Promise<string> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Failed to load image: ${imageSrc}`));
      image.src = imageSrc;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      return imageSrc;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return imageSrc;
    }

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    removeBackgroundFromImageData(imageData.data, width, height, 30);
    ctx.putImageData(imageData, 0, 0);

    return canvas.toDataURL('image/png');
  } catch {
    return imageSrc;
  }
}
