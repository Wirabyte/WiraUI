import type {
  WuPdfAnnotation,
  WuPdfBox,
  WuPdfHandle,
  WuPdfHighlightAnnotation,
  WuPdfInkAnnotation,
  WuPdfLineAnnotation,
  WuPdfSize,
} from './types';

/** Two decimals are plenty for points and keep saved values short. */
export function wuPdfRound(n: number): number {
  return Math.round(n * 100) / 100;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const clampNumber = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Turns a vector clockwise on screen (y grows downwards), as CSS `rotate()` does. */
function turn(x: number, y: number, deg: number): [number, number] {
  if (!deg) return [x, y];
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return [x * c - y * s, x * s + y * c];
}

function roundBox<T extends WuPdfBox>(box: T): T {
  return { ...box, x: wuPdfRound(box.x), y: wuPdfRound(box.y), width: wuPdfRound(box.width), height: wuPdfRound(box.height) };
}

/** The upright rectangle a box covers once it is turned `rotation` degrees around its middle. */
export function wuPdfBounds(box: WuPdfBox, rotation = 0): WuPdfBox {
  const r = ((rotation % 360) + 360) % 360;
  if (!r) return { x: box.x, y: box.y, width: box.width, height: box.height };
  const c = Math.abs(Math.cos(rad(r)));
  const s = Math.abs(Math.sin(rad(r)));
  const width = box.width * c + box.height * s;
  const height = box.width * s + box.height * c;
  return { x: box.x + box.width / 2 - width / 2, y: box.y + box.height / 2 - height / 2, width, height };
}

/** The rotation of an annotation; only pictures turn. */
export function wuPdfRotationOf(a: WuPdfAnnotation): number {
  return a.type === 'image' ? a.rotation || 0 : 0;
}

/**
 * Keeps a box on its page: shrunk (same shape) when it is larger than the page, then moved in. Content that hangs
 * over the edge cannot be written into the file.
 */
export function wuPdfClamp<T extends WuPdfBox>(box: T, page: WuPdfSize, rotation = 0): T {
  let next: T = box;
  let b = wuPdfBounds(next, rotation);
  if (b.width > page.width || b.height > page.height) {
    const k = Math.min(page.width / (b.width || 1), page.height / (b.height || 1));
    const cx = next.x + next.width / 2;
    const cy = next.y + next.height / 2;
    next = { ...next, width: next.width * k, height: next.height * k };
    next.x = cx - next.width / 2;
    next.y = cy - next.height / 2;
    b = wuPdfBounds(next, rotation);
  }
  const dx = b.x < 0 ? -b.x : b.x + b.width > page.width ? page.width - b.x - b.width : 0;
  const dy = b.y < 0 ? -b.y : b.y + b.height > page.height ? page.height - b.y - b.height : 0;
  if (dx || dy || next !== box) next = { ...next, x: next.x + dx, y: next.y + dy };
  return next === box ? box : roundBox(next);
}

/** True when the (turned) box lies on the page, with a hair of tolerance for rounding. */
export function wuPdfInside(box: WuPdfBox, page: WuPdfSize, rotation = 0): boolean {
  const b = wuPdfBounds(box, rotation);
  const e = 0.011;
  return b.x >= -e && b.y >= -e && b.x + b.width <= page.width + e && b.y + b.height <= page.height + e;
}

/** Moves an annotation by a distance in points, stopping at the page's edges. */
export function wuPdfMove<T extends WuPdfAnnotation>(a: T, dx: number, dy: number, page: WuPdfSize): T {
  return wuPdfClamp({ ...a, x: a.x + dx, y: a.y + dy }, page, wuPdfRotationOf(a));
}

export interface WuPdfResizeOptions {
  page: WuPdfSize;
  /** Smallest width and height in points. Default 8. */
  min?: number;
  /** Keep the box's shape (pictures; Shift on the others). */
  keepRatio?: boolean;
}

function resizeOnce<T extends WuPdfAnnotation>(a: T, handle: WuPdfHandle, dx: number, dy: number, min: number, keepRatio: boolean): T {
  const rotation = wuPdfRotationOf(a);
  // The pointer's movement as the box sees it.
  const [lx, ly] = turn(dx, dy, -rotation);
  const east = handle.includes('e');
  const west = handle.includes('w');
  const south = handle.includes('s');
  const north = handle.includes('n');
  let width = a.width + (east ? lx : west ? -lx : 0);
  let height = a.height + (south ? ly : north ? -ly : 0);
  if (keepRatio && a.width > 0 && a.height > 0) {
    const horizontal = east || west;
    const vertical = south || north;
    const k =
      horizontal && vertical
        ? Math.abs(width / a.width - 1) > Math.abs(height / a.height - 1)
          ? width / a.width
          : height / a.height
        : horizontal
          ? width / a.width
          : height / a.height;
    const least = Math.max(min / a.width, min / a.height);
    width = a.width * Math.max(k, least);
    height = a.height * Math.max(k, least);
  } else {
    width = Math.max(width, min);
    height = Math.max(height, min);
  }
  // The side or corner opposite the handle stays where it is.
  const ax = east ? -0.5 : west ? 0.5 : 0;
  const ay = south ? -0.5 : north ? 0.5 : 0;
  const cx = a.x + a.width / 2;
  const cy = a.y + a.height / 2;
  const [ox, oy] = turn(ax * a.width, ay * a.height, rotation);
  const [nx, ny] = turn(ax * width, ay * height, rotation);
  const ncx = cx + ox - nx;
  const ncy = cy + oy - ny;
  return { ...a, x: ncx - width / 2, y: ncy - height / 2, width, height };
}

/**
 * Drags a handle of the selection box by a distance in points. The opposite side stays put, the box never gets
 * smaller than `min`, and it stops growing where it would leave the page.
 */
export function wuPdfResize<T extends WuPdfAnnotation>(a: T, handle: WuPdfHandle, dx: number, dy: number, options: WuPdfResizeOptions): T {
  const min = options.min === undefined ? 8 : options.min;
  const keep = !!options.keepRatio;
  const rotation = wuPdfRotationOf(a);
  let next = resizeOnce(a, handle, dx, dy, min, keep);
  if (!wuPdfInside(next, options.page, rotation)) {
    // Walk the drag back to the last point that still fits.
    let low = 0;
    let high = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2;
      if (wuPdfInside(resizeOnce(a, handle, dx * mid, dy * mid, min, keep), options.page, rotation)) low = mid;
      else high = mid;
    }
    next = resizeOnce(a, handle, dx * low, dy * low, min, keep);
    if (!wuPdfInside(next, options.page, rotation)) return a;
  }
  return roundBox(next);
}

/** Turns a picture to `rotation` degrees clockwise (snapped to whole degrees), kept on its page. */
export function wuPdfRotate<T extends WuPdfAnnotation>(a: T, rotation: number, page: WuPdfSize): T {
  if (a.type !== 'image') return a;
  const r = ((Math.round(rotation) % 360) + 360) % 360;
  return wuPdfClamp({ ...a, rotation: r }, page, r);
}

/** The angle, clockwise from straight up, of a point seen from the middle of a box: what a rotate handle follows. */
export function wuPdfAngle(box: WuPdfBox, x: number, y: number): number {
  const deg = (Math.atan2(x - (box.x + box.width / 2), -(y - (box.y + box.height / 2))) * 180) / Math.PI;
  return (deg + 360) % 360;
}

// ---------- the page as shown on screen (turned by the viewer) and the page as the file has it ----------

const quarter = (rotation: number) => ((Math.round(rotation / 90) % 4) + 4) % 4;

/**
 * A point on a page turned `rotation` degrees clockwise by the viewer, as fractions (0–1) of what is on screen,
 * back to fractions of the page as the file has it.
 */
export function wuPdfFromView(u: number, v: number, rotation: number): [number, number] {
  switch (quarter(rotation)) {
    case 1:
      return [v, 1 - u];
    case 2:
      return [1 - u, 1 - v];
    case 3:
      return [1 - v, u];
    default:
      return [u, v];
  }
}

/** The other way: fractions of the page as the file has it, to fractions of what is on screen. */
export function wuPdfToView(a: number, b: number, rotation: number): [number, number] {
  switch (quarter(rotation)) {
    case 1:
      return [1 - b, a];
    case 2:
      return [1 - a, 1 - b];
    case 3:
      return [b, 1 - a];
    default:
      return [a, b];
  }
}

/** A movement on screen, as a movement on the page the file has. */
export function wuPdfDeltaFromView(dx: number, dy: number, rotation: number): [number, number] {
  switch (quarter(rotation)) {
    case 1:
      return [dy, -dx];
    case 2:
      return [-dx, -dy];
    case 3:
      return [-dy, dx];
    default:
      return [dx, dy];
  }
}

/** The size on screen of a page turned by the viewer. */
export function wuPdfTurnedSize(size: WuPdfSize, rotation: number): WuPdfSize {
  return quarter(rotation) % 2 ? { width: size.height, height: size.width } : { width: size.width, height: size.height };
}

/** The same box measured from the bottom-left corner, as PDF libraries that draw into a page expect. */
export function wuPdfToBottomLeft(box: WuPdfBox, page: WuPdfSize): WuPdfBox {
  return { x: box.x, y: wuPdfRound(page.height - box.y - box.height), width: box.width, height: box.height };
}

// ---------- lines ----------

/** The two ends of a line in points: `[x1, y1, x2, y2]`. */
export function wuPdfLineEnds(a: WuPdfLineAnnotation): [number, number, number, number] {
  const p = a.points;
  return [a.x + p[0] * a.width, a.y + p[1] * a.height, a.x + p[2] * a.width, a.y + p[3] * a.height];
}

/** The box and `points` of a line between two points (kept on the page when one is given). */
export function wuPdfLineBox(x1: number, y1: number, x2: number, y2: number, page?: WuPdfSize): WuPdfBox & { points: number[] } {
  if (page) {
    x1 = clampNumber(x1, 0, page.width);
    x2 = clampNumber(x2, 0, page.width);
    y1 = clampNumber(y1, 0, page.height);
    y2 = clampNumber(y2, 0, page.height);
  }
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const width = Math.abs(x2 - x1);
  const height = Math.abs(y2 - y1);
  return {
    x: wuPdfRound(x),
    y: wuPdfRound(y),
    width: wuPdfRound(width),
    height: wuPdfRound(height),
    points: [x1 <= x2 ? 0 : 1, y1 <= y2 ? 0 : 1, x1 <= x2 ? 1 : 0, y1 <= y2 ? 1 : 0],
  };
}

/** The arrow head at the second end: where the line stops (`base`) and the triangle's three corners. */
export function wuPdfArrowHead(x1: number, y1: number, x2: number, y2: number, lineWidth: number): { base: [number, number]; tip: [number, number]; left: [number, number]; right: [number, number] } {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const head = Math.min(Math.max(lineWidth * 4, 8), length);
  const half = head * 0.4;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  return { base: [bx, by], tip: [x2, y2], left: [bx - uy * half, by + ux * half], right: [bx + uy * half, by - ux * half] };
}

// ---------- freehand lines ----------

/** Drops points closer than `tolerance` points to the one before, keeping the first and the last. */
export function wuPdfSimplify(points: number[], tolerance = 0.75): number[] {
  if (points.length <= 4) return points.slice();
  const out = [points[0], points[1]];
  for (let i = 2; i < points.length - 2; i += 2) {
    if (Math.hypot(points[i] - out[out.length - 2], points[i + 1] - out[out.length - 1]) >= tolerance) out.push(points[i], points[i + 1]);
  }
  out.push(points[points.length - 2], points[points.length - 1]);
  return out;
}

/** The box around strokes drawn in points (`[x0, y0, x1, y1, …]` each), and the strokes as fractions of it. */
export function wuPdfInkBox(strokes: number[][], page?: WuPdfSize): WuPdfBox & { strokes: number[][] } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const kept = strokes.map((s) => {
    const out = s.slice();
    for (let i = 0; i < out.length; i += 2) {
      if (page) {
        out[i] = clampNumber(out[i], 0, page.width);
        out[i + 1] = clampNumber(out[i + 1], 0, page.height);
      }
      minX = Math.min(minX, out[i]);
      maxX = Math.max(maxX, out[i]);
      minY = Math.min(minY, out[i + 1]);
      maxY = Math.max(maxY, out[i + 1]);
    }
    return out;
  });
  if (minX === Infinity) return { x: 0, y: 0, width: 0, height: 0, strokes: [] };
  const width = maxX - minX;
  const height = maxY - minY;
  return {
    x: wuPdfRound(minX),
    y: wuPdfRound(minY),
    width: wuPdfRound(width),
    height: wuPdfRound(height),
    strokes: kept.map((s) => s.map((v, i) => Math.round((i % 2 ? (height ? (v - minY) / height : 0) : width ? (v - minX) / width : 0) * 10000) / 10000)),
  };
}

/** The strokes of a freehand annotation in points. */
export function wuPdfInkPoints(a: WuPdfInkAnnotation): number[][] {
  return a.strokes.map((s) => s.map((v, i) => wuPdfRound(i % 2 ? a.y + v * a.height : a.x + v * a.width)));
}

/** The rectangles a highlight covers, in points. */
export function wuPdfHighlightRects(a: WuPdfHighlightAnnotation): WuPdfBox[] {
  if (!a.rects || !a.rects.length) return [{ x: a.x, y: a.y, width: a.width, height: a.height }];
  return a.rects.map((r) => ({
    x: wuPdfRound(a.x + r[0] * a.width),
    y: wuPdfRound(a.y + r[1] * a.height),
    width: wuPdfRound(r[2] * a.width),
    height: wuPdfRound(r[3] * a.height),
  }));
}

/**
 * One highlight over several rectangles in points (the lines of a text selection). Rectangles on the same line are
 * joined, so a sentence gets one bar per line.
 */
export function wuPdfHighlightBox(rects: WuPdfBox[]): (WuPdfBox & { rects: number[][] }) | null {
  const lines: WuPdfBox[] = [];
  for (const r of rects.filter((r) => r.width > 0.5 && r.height > 0.5).sort((a, b) => a.y - b.y || a.x - b.x)) {
    const line = lines.find((l) => Math.abs(l.y + l.height / 2 - (r.y + r.height / 2)) < Math.min(l.height, r.height) / 2 && r.x <= l.x + l.width + 2 && r.x + r.width >= l.x - 2);
    if (!line) {
      lines.push({ ...r });
      continue;
    }
    const right = Math.max(line.x + line.width, r.x + r.width);
    const bottom = Math.max(line.y + line.height, r.y + r.height);
    line.x = Math.min(line.x, r.x);
    line.y = Math.min(line.y, r.y);
    line.width = right - line.x;
    line.height = bottom - line.y;
  }
  if (!lines.length) return null;
  const x = Math.min(...lines.map((l) => l.x));
  const y = Math.min(...lines.map((l) => l.y));
  const width = Math.max(...lines.map((l) => l.x + l.width)) - x;
  const height = Math.max(...lines.map((l) => l.y + l.height)) - y;
  const f = (v: number) => Math.round(v * 10000) / 10000;
  return {
    x: wuPdfRound(x),
    y: wuPdfRound(y),
    width: wuPdfRound(width),
    height: wuPdfRound(height),
    rects: lines.map((l) => [f((l.x - x) / width), f((l.y - y) / height), f(l.width / width), f(l.height / height)]),
  };
}
