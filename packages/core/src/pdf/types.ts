/**
 * What wu-pdf-viewer draws over a PDF. Everything is measured in PDF points (1/72 inch) from the top-left corner of
 * the page **as it is shown** by the file (its own rotation and crop applied): the coordinates `stamp()` of
 * @wirabyte/w-pdfmaker takes as `absolutePosition`, so the same numbers work in the browser and on a server.
 * Framework-free; the Angular component draws and listens.
 */

/** A rectangle in points, from the top-left of the page as shown. */
export interface WuPdfBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WuPdfSize {
  width: number;
  height: number;
}

export type WuPdfAnnotationType = 'image' | 'text' | 'ink' | 'highlight' | 'rect' | 'ellipse' | 'line' | 'arrow';

interface WuPdfAnnotationBase extends WuPdfBox {
  /** Unique within the viewer. */
  id: string;
  /** Page of the file the annotation sits on, from 1. It stays with that page when pages are moved. */
  page: number;
  /** The file the page belongs to: `''` (or missing) is the opened document, anything else a file added to it. */
  file?: string;
  /** 0–1. Default 1 (highlights: 0.35). */
  opacity?: number;
  /** Anything the app wants to keep with it, e.g. which stamp it came from. Not drawn, not saved into the file. */
  data?: unknown;
}

/** A picture: a signature, a stamp, a check mark. */
export interface WuPdfImageAnnotation extends WuPdfAnnotationBase {
  type: 'image';
  /** A data URL or a URL the page can load. */
  src: string;
  /** Degrees clockwise around the middle of the box. */
  rotation?: number;
  /** Read to screen readers, e.g. the stamp's label. */
  label?: string;
}

/** A text box. With `borderColor` or `background` it is a rubber stamp. `height` follows the text. */
export interface WuPdfTextAnnotation extends WuPdfAnnotationBase {
  type: 'text';
  text: string;
  /** In points. */
  fontSize: number;
  color: string;
  bold?: boolean;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  borderColor?: string;
  /** In points. Default 1 when `borderColor` is set. */
  borderWidth?: number;
  background?: string;
  /** Space between the border and the text, in points. Default 0 (4 with a border or a background). */
  padding?: number;
  /** Corner radius of the border, in points. */
  radius?: number;
}

/** Freehand lines. Each stroke is `[x0, y0, x1, y1, …]` in fractions (0–1) of the box. */
export interface WuPdfInkAnnotation extends WuPdfAnnotationBase {
  type: 'ink';
  strokes: number[][];
  color: string;
  /** In points. */
  lineWidth: number;
}

/** A marker over text. `rects` are `[x, y, width, height]` in fractions of the box; without them the whole box. */
export interface WuPdfHighlightAnnotation extends WuPdfAnnotationBase {
  type: 'highlight';
  color: string;
  rects?: number[][];
}

export interface WuPdfShapeAnnotation extends WuPdfAnnotationBase {
  type: 'rect' | 'ellipse';
  color: string;
  /** In points. */
  lineWidth: number;
  fill?: string;
}

/** A straight line or an arrow pointing at its second end. `points` is `[x1, y1, x2, y2]` in fractions of the box. */
export interface WuPdfLineAnnotation extends WuPdfAnnotationBase {
  type: 'line' | 'arrow';
  points: number[];
  color: string;
  /** In points. */
  lineWidth: number;
}

export type WuPdfAnnotation =
  | WuPdfImageAnnotation
  | WuPdfTextAnnotation
  | WuPdfInkAnnotation
  | WuPdfHighlightAnnotation
  | WuPdfShapeAnnotation
  | WuPdfLineAnnotation;

/** One page of what will be saved: which page of which file, and how far it is turned on top of its own rotation. */
export interface WuPdfPageRef {
  /** `''` is the opened document. */
  file: string;
  /** From 1. */
  page: number;
  /** Extra degrees clockwise: 0, 90, 180 or 270. */
  rotation: number;
}

/** A corner or an edge of a selection box. */
export type WuPdfHandle = 'n' | 'e' | 's' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/** The tool the pointer uses on a page. `select` moves and resizes what is there. */
export type WuPdfTool = 'select' | 'text' | 'draw' | 'highlight' | 'rect' | 'ellipse' | 'line' | 'arrow';

/** A ready-made thing to drop on a page: a signature image, a name, a "received" stamp. */
export interface WuPdfStamp {
  id?: string;
  /** Shown in the menu and read to screen readers. */
  label: string;
  /** A picture (data URL or URL). */
  image?: string;
  /** Text instead of a picture; `\n` starts a new line. */
  text?: string;
  /** Size on the page in points. Pictures keep their shape when only one is given. */
  width?: number;
  height?: number;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
  borderColor?: string;
  borderWidth?: number;
  background?: string;
  padding?: number;
  radius?: number;
  opacity?: number;
  /** Copied to the annotation's `data`. */
  data?: unknown;
}

type WuPdfWithoutId<T> = T extends unknown ? Omit<T, 'id'> & { id?: string } : never;

/** An annotation about to be added: the viewer gives it an `id` when it has none. */
export type WuPdfNewAnnotation = WuPdfWithoutId<WuPdfAnnotation>;
