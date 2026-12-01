import { InjectionToken, Provider } from '@angular/core';
import type { WuPdfAnnotation, WuPdfPageRef } from '@wirabyte/ui/core';

/** What `[src]` takes: a URL, a `data:` URL, a `Blob` / `File`, or the bytes of the file. */
export type WuPdfSource = string | URL | Blob | ArrayBuffer | Uint8Array | null | undefined;

/**
 * Each part of the viewer, on or off. Everything is on unless said otherwise; the editing parts only show while the
 * viewer is `editable`. Set them for every viewer with `provideWuPdfViewer({ features })` and per viewer with
 * `[features]`.
 */
export interface WuPdfViewerFeatures {
  /** The whole bar above the pages. */
  toolbar: boolean;
  /** The panel beside the pages and its button. */
  sidebar: boolean;
  /** The list of small pages in the sidebar. */
  thumbnails: boolean;
  /** The document's own table of contents in the sidebar. */
  outline: boolean;
  /** Previous / next and the page number box. */
  navigation: boolean;
  zoom: boolean;
  /** The button that turns every page on screen. The file is not changed (the page organiser turns pages in it). */
  rotate: boolean;
  find: boolean;
  /** A button to open a file from the device. Off by default. */
  open: boolean;
  download: boolean;
  print: boolean;
  fullscreen: boolean;
  /** Selecting and copying text. */
  textSelection: boolean;
  /** Links inside the document and to the web. */
  links: boolean;
  /** Filling the form fields of the file. */
  forms: boolean;
  /** The save button (editing). */
  save: boolean;
  /** Undo and redo (editing). */
  undo: boolean;
  /** Text boxes (editing). */
  text: boolean;
  /** Freehand drawing (editing). */
  draw: boolean;
  /** Highlighting text or an area (editing). */
  highlight: boolean;
  /** Rectangles, ellipses, lines and arrows (editing). */
  shapes: boolean;
  /** Pictures from the device (editing). */
  image: boolean;
  /** The menu of ready-made `stamps` (editing). */
  stamps: boolean;
  /** Signing by hand in a box (editing). */
  signature: boolean;
  /** Moving, turning, deleting and adding pages in the sidebar (editing). */
  pages: boolean;
}

export const WU_PDF_VIEWER_FEATURES: WuPdfViewerFeatures = {
  toolbar: true,
  sidebar: true,
  thumbnails: true,
  outline: true,
  navigation: true,
  zoom: true,
  rotate: true,
  find: true,
  open: false,
  download: true,
  print: true,
  fullscreen: true,
  textSelection: true,
  links: true,
  forms: true,
  save: true,
  undo: true,
  text: true,
  draw: true,
  highlight: true,
  shapes: true,
  image: true,
  stamps: true,
  signature: true,
  pages: true,
};

/**
 * What the viewer needs from the app. WiraUI does not bundle a PDF engine: the app installs the libraries and hands
 * them over as functions, so they load only when a viewer is on screen (and the writers only when something is saved).
 */
export interface WuPdfViewerOptions {
  /** pdf.js, which reads and draws the file: `() => import('pdfjs-dist')`. Needed. */
  pdfjs?: () => Promise<unknown>;
  /** URL of pdf.js's worker file (`pdf.worker.min.mjs`). Default `'assets/pdfjs/pdf.worker.min.mjs'`. */
  workerSrc?: string;
  /** A worker the app built itself, instead of `workerSrc`. */
  workerPort?: () => Worker;
  /** URL of pdf.js's `cmaps/` folder (ends with `/`): needed by files that use CJK fonts without embedding them. */
  cMapUrl?: string;
  /** URL of pdf.js's `standard_fonts/` folder (ends with `/`): for files that do not embed the 14 standard fonts. */
  standardFontDataUrl?: string;
  /** URL of pdf.js's `wasm/` folder (ends with `/`): decoders for JPEG 2000 and some colour profiles. */
  wasmUrl?: string;
  /** More parameters for pdf.js's `getDocument()`. */
  documentOptions?: Record<string, unknown>;
  /**
   * @wirabyte/w-pdfmaker, which writes annotations into the file and moves, removes and adds pages:
   * `() => import('@wirabyte/w-pdfmaker')`. Needed to save those.
   */
  pdfmake?: () => Promise<unknown>;
  /** @cantoo/pdf-lib, which turns pages in the file: `() => import('@cantoo/pdf-lib')`. Needed to save a rotation. */
  pdfLib?: () => Promise<unknown>;
  /** The font of text boxes in the saved file, by the name w-pdfmaker knows it. Default: TH Sarabun New. */
  font?: string;
  features?: Partial<WuPdfViewerFeatures>;
}

export const WU_PDF_VIEWER_OPTIONS = new InjectionToken<WuPdfViewerOptions>('WU_PDF_VIEWER_OPTIONS');

/**
 * Tells every `<wu-pdf-viewer>` below where its libraries are. Put it in the app's (or a module's, or a component's)
 * `providers`:
 *
 * ```ts
 * provideWuPdfViewer({
 *   pdfjs: () => import('pdfjs-dist'),
 *   workerSrc: 'assets/pdfjs/pdf.worker.min.mjs',
 *   pdfmake: () => import('@wirabyte/w-pdfmaker'),
 * })
 * ```
 */
export function provideWuPdfViewer(options: WuPdfViewerOptions): Provider {
  return { provide: WU_PDF_VIEWER_OPTIONS, useValue: options };
}

/** What the tools start with. Changing a colour or a width in the toolbar changes these for the next thing drawn. */
export interface WuPdfToolDefaults {
  /** Text and pen. Default `'#1e3a8a'`. */
  color: string;
  /** Default `'#fde047'`. */
  highlightColor: string;
  /** Rectangles, ellipses, lines and arrows. Default `'#dc2626'`. */
  shapeColor: string;
  /** In points. Default 2. */
  lineWidth: number;
  /** In points. Default 16. */
  fontSize: number;
}

export interface WuPdfLoadEvent {
  /** Number of pages. */
  pages: number;
  /** The document's title, when it has one. */
  title: string | null;
  /** True when the file has form fields. */
  hasForm: boolean;
}

export interface WuPdfErrorEvent {
  /** `'load'` opening the file, `'save'` writing it, `'print'`, or `'file'` adding a picture or pages. */
  during: 'load' | 'save' | 'print' | 'file';
  error: unknown;
  /** Text for the person, in the UI language. */
  message: string;
}

export interface WuPdfSaveEvent {
  /** The file with every change written into it. */
  bytes: Uint8Array;
  blob: Blob;
  /** The same as a `File` named by `filename`, ready for `FormData`. */
  file: File;
  /** The annotations that were written (they are part of the page now). */
  annotations: WuPdfAnnotation[];
  /** The pages as saved. */
  pages: WuPdfPageRef[];
}

export interface WuPdfFormChangeEvent {
  /** The field's name in the file. */
  name: string;
  value: unknown;
  /** Every field's value by name. */
  values: Record<string, unknown>;
}

// ---------- the parts of pdf.js the viewer uses (structural types, so no version of its typings is required) ----------

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ɵPdfViewport {
  width: number;
  height: number;
  scale: number;
  rotation: number;
  transform: number[];
}
export interface ɵPdfRenderTask {
  promise: Promise<void>;
  cancel(): void;
}
export interface ɵPdfPage {
  rotate: number;
  getViewport(params: { scale: number; rotation?: number }): ɵPdfViewport;
  render(params: Record<string, unknown>): ɵPdfRenderTask;
  getTextContent(params?: Record<string, unknown>): Promise<{ items: any[]; styles: Record<string, any> }>;
  getAnnotations(params?: Record<string, unknown>): Promise<any[]>;
  cleanup?(): void;
}
export interface ɵPdfDocument {
  numPages: number;
  annotationStorage: { getValue(key: string, fallback: any): any; setValue(key: string, value: any): void };
  getPage(n: number): Promise<ɵPdfPage>;
  getData(): Promise<Uint8Array>;
  saveDocument(): Promise<Uint8Array>;
  getOutline(): Promise<any[] | null>;
  getDestination(id: string): Promise<any[] | null>;
  getPageIndex(ref: unknown): Promise<number>;
  getMetadata(): Promise<{ info?: Record<string, any> }>;
  getFieldObjects?(): Promise<any>;
}
export interface ɵPdfLoadingTask {
  promise: Promise<ɵPdfDocument>;
  onPassword: ((update: (password: string) => void, reason: number) => void) | null;
  destroy(): Promise<void>;
}
export interface ɵPdfJs {
  getDocument(params: Record<string, unknown>): ɵPdfLoadingTask;
  GlobalWorkerOptions: { workerSrc: string; workerPort: Worker | null; rendererSrc?: string };
  PDFWorker?: new (params?: Record<string, unknown>) => { destroyed?: boolean; destroy(): void };
  version?: string;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
