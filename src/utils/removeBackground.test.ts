import test from 'node:test';
import assert from 'node:assert/strict';
import { removeBackgroundFromImageData } from './removeBackground';

test('removeBackgroundFromImageData strips outer background while preserving enclosed interior pixels', () => {
  // 5x5 grid:
  // Outer ring (border) = light gray bg (225, 224, 218)
  // 3x3 enclosed box = black border (0, 0, 0) around a center white pixel (255, 255, 255)
  const width = 5;
  const height = 5;
  const data = new Uint8ClampedArray(width * height * 4);

  const setPx = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
    const i = (y * width + x) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = a;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x === 0 || x === 4 || y === 0 || y === 4) {
        setPx(x, y, 225, 224, 218, 255); // outer background
      } else if (x === 2 && y === 2) {
        setPx(x, y, 255, 255, 255, 255); // interior white cell
      } else {
        setPx(x, y, 0, 0, 0, 255); // black outline enclosing white cell
      }
    }
  }

  removeBackgroundFromImageData(data, width, height, 30);

  // Outer corner (0,0) should be transparent (alpha = 0)
  assert.equal(data[3], 0);
  // Edge-connected pixel (4,2) should be transparent (alpha = 0)
  assert.equal(data[(2 * width + 4) * 4 + 3], 0);
  // Black border pixel (1,1) adjacent to removed outer background should be softened (~50% alpha)
  const borderAlpha = data[(1 * width + 1) * 4 + 3];
  assert.equal(borderAlpha, 128);
  // Enclosed interior white cell (2,2) must remain completely opaque (255)
  assert.equal(data[(2 * width + 2) * 4 + 3], 255);
});
