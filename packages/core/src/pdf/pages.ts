import type { WuPdfPageRef, WuPdfSize } from './types';

/** The pages of a freshly opened file, in order and not turned. */
export function wuPdfInitialPages(count: number, file = ''): WuPdfPageRef[] {
  const pages: WuPdfPageRef[] = [];
  for (let page = 1; page <= count; page++) pages.push({ file, page, rotation: 0 });
  return pages;
}

/** Moves the page at `from` so it ends up at `to` (both from 0). */
export function wuPdfMovePage(pages: WuPdfPageRef[], from: number, to: number): WuPdfPageRef[] {
  if (from < 0 || from >= pages.length) return pages;
  const target = Math.min(Math.max(to, 0), pages.length - 1);
  if (target === from) return pages;
  const next = pages.slice();
  const [moved] = next.splice(from, 1);
  next.splice(target, 0, moved);
  return next;
}

/** Takes pages out. The last page of a document cannot be removed: a PDF needs one. */
export function wuPdfRemovePages(pages: WuPdfPageRef[], indexes: number[]): WuPdfPageRef[] {
  const drop = new Set(indexes);
  const next = pages.filter((_, i) => !drop.has(i));
  return next.length ? next : pages;
}

/** Turns pages by `delta` degrees clockwise (multiples of 90; negative is anticlockwise). */
export function wuPdfRotatePages(pages: WuPdfPageRef[], indexes: number[], delta: number): WuPdfPageRef[] {
  const turn = new Set(indexes);
  const step = Math.round(delta / 90) * 90;
  return pages.map((p, i) => (turn.has(i) ? { ...p, rotation: (((p.rotation + step) % 360) + 360) % 360 } : p));
}

/** Puts pages in before position `at` (from 0; past the end appends). */
export function wuPdfInsertPages(pages: WuPdfPageRef[], at: number, added: WuPdfPageRef[]): WuPdfPageRef[] {
  const index = Math.min(Math.max(at, 0), pages.length);
  return [...pages.slice(0, index), ...added, ...pages.slice(index)];
}

/** What differs from the file as opened: the order (moved, removed or added pages) and the rotation. */
export function wuPdfPagesChanged(pages: WuPdfPageRef[], count: number): { order: boolean; rotation: boolean } {
  return {
    order: pages.length !== count || pages.some((p, i) => p.file !== '' || p.page !== i + 1),
    rotation: pages.some((p) => p.rotation !== 0),
  };
}

/** A run of pages of one file: what `merge()` of @wirabyte/w-pdfmaker takes as `{ pdf, from, to }`. */
export interface WuPdfMergeRun {
  file: string;
  from: number;
  to: number;
}

/** The page list as the fewest runs of consecutive pages, in order. */
export function wuPdfMergeRuns(pages: WuPdfPageRef[]): WuPdfMergeRun[] {
  const runs: WuPdfMergeRun[] = [];
  for (const p of pages) {
    const last = runs[runs.length - 1];
    if (last && last.file === p.file && last.to + 1 === p.page) last.to = p.page;
    else runs.push({ file: p.file, from: p.page, to: p.page });
  }
  return runs;
}

// ---------- zoom ----------

/** The stops of the zoom buttons: 1 is 100%, a point drawn as 1/72 inch. */
export const WU_PDF_ZOOM_STOPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

/** `page-width` fills the width, `page-fit` shows a whole page, `auto` fills the width but never past 125%. */
export type WuPdfZoom = number | 'auto' | 'page-width' | 'page-fit';

/** The next stop above (`direction` 1) or below (−1) a zoom level. */
export function wuPdfZoomStep(zoom: number, direction: 1 | -1, stops: number[] = WU_PDF_ZOOM_STOPS): number {
  if (direction > 0) {
    const up = stops.find((s) => s > zoom + 0.001);
    return up === undefined ? stops[stops.length - 1] : up;
  }
  const down = stops.filter((s) => s < zoom - 0.001).pop();
  return down === undefined ? stops[0] : down;
}

/** CSS pixels per point at 100%. */
export const WU_PDF_PX_PER_POINT = 96 / 72;

/**
 * The zoom level (1 = 100%) a setting means for a page in points inside a box in CSS pixels. `gap` is the space kept
 * around the page.
 */
export function wuPdfResolveZoom(zoom: WuPdfZoom, page: WuPdfSize, box: WuPdfSize, gap = 0): number {
  if (typeof zoom === 'number') return Math.min(Math.max(zoom || 1, 0.1), 8);
  if (!page.width || !page.height || !box.width) return 1;
  const byWidth = Math.max(box.width - gap * 2, 50) / (page.width * WU_PDF_PX_PER_POINT);
  const byHeight = Math.max(box.height - gap * 2, 50) / (page.height * WU_PDF_PX_PER_POINT);
  const value = zoom === 'page-fit' ? Math.min(byWidth, byHeight) : zoom === 'auto' ? Math.min(byWidth, 1.25) : byWidth;
  return Math.min(Math.max(Math.round(value * 1000) / 1000, 0.1), 8);
}

// ---------- undo ----------

/** Steps of an editing session: `push` after each change, `undo` / `redo` hand back the state to show. */
export class WuPdfHistory<T> {
  private readonly past: T[] = [];
  private future: T[] = [];

  constructor(
    private present: T,
    private readonly limit = 100
  ) {}

  get current(): T {
    return this.present;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  push(state: T): void {
    this.past.push(this.present);
    if (this.past.length > this.limit) this.past.shift();
    this.present = state;
    this.future = [];
  }

  /** Replaces the current step without adding one (a size the page measured, say). */
  amend(state: T): void {
    this.present = state;
  }

  undo(): T | null {
    const previous = this.past.pop();
    if (previous === undefined) return null;
    this.future.push(this.present);
    this.present = previous;
    return previous;
  }

  redo(): T | null {
    const next = this.future.pop();
    if (next === undefined) return null;
    this.past.push(this.present);
    this.present = next;
    return next;
  }

  /** Forgets every step and starts from `state`. */
  reset(state: T): void {
    this.past.length = 0;
    this.future = [];
    this.present = state;
  }
}
