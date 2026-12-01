import { wuPdfBounds, wuPdfMergeRuns, wuPdfPagesChanged, wuPdfStampContent } from '@wirabyte/ui/core';
import type { WuPdfAnnotation, WuPdfPageRef } from '@wirabyte/ui/core';
import type { WuPdfSource, WuPdfViewerOptions, ɵPdfDocument, ɵPdfJs, ɵPdfLoadingTask } from './pdfviewer.types';

/* eslint-disable @typescript-eslint/no-explicit-any */

/** A file the viewer has open: the document itself, or one whose pages were added to it. */
export interface ɵOpenedPdf {
  /** `''` for the document. */
  id: string;
  doc: ɵPdfDocument;
  task: ɵPdfLoadingTask;
  /** The file's bytes when it came as data; a file opened by URL is read back from pdf.js when needed. */
  bytes: Uint8Array | null;
  name: string | null;
}

export interface ɵPdfOpenParams {
  password?: string | null;
  httpHeaders?: Record<string, string> | null;
  withCredentials?: boolean;
  /** Asks the person for the password; `wrong` is true after a failed try. Rejecting stops the load. */
  onPassword?: (wrong: boolean) => Promise<string>;
}

export interface ɵPdfExportInput {
  files: Map<string, ɵOpenedPdf>;
  pages: WuPdfPageRef[];
  annotations: WuPdfAnnotation[];
  /** True when form fields were filled in. */
  formsDirty: boolean;
}

/** Why a file could not be written: a library the app did not hand over. */
export class ɵWuPdfMissingLibrary extends Error {
  constructor(
    readonly library: 'pdfjs' | 'pdfmake' | 'pdfLib',
    message: string
  ) {
    super(message);
    this.name = 'WuPdfMissingLibrary';
  }
}

// One copy of each library per loader function, and one worker per pdf.js: viewers on the same page share them.
const libraries = new WeakMap<object, Promise<any>>();
const sharedWorkers = new WeakMap<object, { destroyed?: boolean; destroy(): void }>();

/** A module as `import()` gives it: the namespace, or its default export for CommonJS and UMD builds. */
function unwrap(mod: any, member: string): any {
  if (mod && mod[member]) return mod;
  if (mod && mod.default && mod.default[member]) return mod.default;
  return null;
}

function loadOnce(loader: () => Promise<unknown>, member: string, what: string): Promise<any> {
  let lib = libraries.get(loader);
  if (!lib) {
    lib = loader().then((mod) => {
      const found = unwrap(mod, member);
      if (!found) throw new Error(`wu-pdf-viewer: ${what} did not load (no ${member}).`);
      return found;
    });
    // A failed download may work next time.
    lib.catch(() => libraries.delete(loader));
    libraries.set(loader, lib);
  }
  return lib;
}

/**
 * Apps with zone.js (the default up to Angular 20) run on zone.js's own Promise, which lacks two newer static methods
 * that pdf.js calls: `Promise.withResolvers` (missing before zone.js 0.14.3) and `Promise.try` (missing in every
 * release so far). Without them no page is ever drawn. Both are added to the global Promise, only where missing and
 * as the standard defines them.
 */
function completePromise(): void {
  const P = Promise as any;
  const define = (name: string, value: unknown) => Object.defineProperty(P, name, { value, writable: true, configurable: true });
  if (typeof P.withResolvers !== 'function') {
    define('withResolvers', function (this: any) {
      let resolve: unknown;
      let reject: unknown;
      const promise = new this((res: unknown, rej: unknown) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    });
  }
  if (typeof P.try !== 'function') {
    define('try', function (this: any, fn: (...args: unknown[]) => unknown, ...args: unknown[]) {
      // A throw inside the executor rejects the promise, which is what Promise.try promises.
      return new this((resolve: (value: unknown) => void) => resolve(fn(...args)));
    });
  }
}

async function toBytes(source: Blob | ArrayBuffer | Uint8Array): Promise<Uint8Array> {
  if (source instanceof Uint8Array) return source.slice();
  if (source instanceof ArrayBuffer) return new Uint8Array(source.slice(0));
  return new Uint8Array(await source.arrayBuffer());
}

/**
 * A URL as the page means it: against `<base href>`. pdf.js resolves against the address of the page instead, so on
 * a route such as `/reports/12` a relative `assets/file.pdf` would be looked for under `/reports/`.
 */
function absolute(url: string): string {
  if (typeof document === 'undefined' || /^(data|blob):/i.test(url)) return url;
  try {
    return new URL(url, document.baseURI).href;
  } catch {
    return url;
  }
}

function nameFromUrl(url: string): string | null {
  if (/^(data|blob):/i.test(url)) return null;
  const path = url.split(/[?#]/)[0];
  const last = path.slice(path.lastIndexOf('/') + 1);
  if (!/\.pdf$/i.test(last)) return null;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

/** Opens files with pdf.js and writes changes back with the libraries the app handed over. One per viewer. */
export class ɵWuPdfEngine {
  constructor(public options: WuPdfViewerOptions) {}

  pdfjs(): Promise<ɵPdfJs> {
    const options = this.options;
    if (!options.pdfjs) {
      return Promise.reject(new ɵWuPdfMissingLibrary('pdfjs', "wu-pdf-viewer needs pdf.js. Add provideWuPdfViewer({ pdfjs: () => import('pdfjs-dist') }) to the app's providers."));
    }
    completePromise();
    return loadOnce(options.pdfjs, 'getDocument', 'pdf.js').then((pdfjs: ɵPdfJs) => {
      const worker = pdfjs.GlobalWorkerOptions;
      if (options.workerPort) {
        if (!worker.workerPort) worker.workerPort = options.workerPort();
      } else if (!worker.workerSrc) {
        worker.workerSrc = absolute(options.workerSrc || 'assets/pdfjs/pdf.worker.min.mjs');
      }
      return pdfjs;
    });
  }

  async open(source: Exclude<WuPdfSource, null | undefined>, params: ɵPdfOpenParams = {}, id = ''): Promise<ɵOpenedPdf> {
    const pdfjs = await this.pdfjs();
    const options = this.options;
    const init: Record<string, unknown> = { disableWorkerRendering: true };
    if (options.cMapUrl) {
      init['cMapUrl'] = absolute(options.cMapUrl);
      init['cMapPacked'] = true;
    }
    if (options.standardFontDataUrl) init['standardFontDataUrl'] = absolute(options.standardFontDataUrl);
    if (options.wasmUrl) init['wasmUrl'] = absolute(options.wasmUrl);
    Object.assign(init, options.documentOptions || {});
    let bytes: Uint8Array | null = null;
    let name: string | null = null;
    if (typeof source === 'string' || source instanceof URL) {
      init['url'] = absolute(String(source));
      if (params.httpHeaders) init['httpHeaders'] = params.httpHeaders;
      if (params.withCredentials) init['withCredentials'] = true;
      name = nameFromUrl(String(source));
    } else {
      bytes = await toBytes(source);
      // pdf.js hands the data to its worker, which empties the array it was given.
      init['data'] = bytes.slice();
      if (typeof File !== 'undefined' && source instanceof File) name = source.name;
    }
    if (params.password) init['password'] = params.password;
    const worker = this.worker(pdfjs);
    if (worker) init['worker'] = worker;
    const task = pdfjs.getDocument(init);
    const ask = params.onPassword;
    if (ask) {
      task.onPassword = (update, reason) => {
        ask(reason === 2).then(update, () => void task.destroy());
      };
    }
    const doc = await task.promise;
    return { id, doc, task, bytes, name };
  }

  /** One worker for every document of every viewer, instead of a thread per file. */
  private worker(pdfjs: ɵPdfJs): unknown {
    if (this.options.workerPort || !pdfjs.PDFWorker) return null;
    let worker = sharedWorkers.get(pdfjs);
    if (!worker || worker.destroyed) {
      try {
        worker = new pdfjs.PDFWorker({ name: 'wu-pdf-viewer' });
        sharedWorkers.set(pdfjs, worker);
      } catch {
        return null;
      }
    }
    return worker;
  }

  /** The bytes of a file as it was opened. */
  async bytes(file: ɵOpenedPdf): Promise<Uint8Array> {
    return file.bytes ? file.bytes.slice() : await file.doc.getData();
  }

  private writer(): Promise<any> {
    const loader = this.options.pdfmake;
    if (!loader) {
      throw new ɵWuPdfMissingLibrary(
        'pdfmake',
        "wu-pdf-viewer: saving annotations or a new page order needs @wirabyte/w-pdfmaker. Add pdfmake: () => import('@wirabyte/w-pdfmaker') to provideWuPdfViewer()."
      );
    }
    return loadOnce(loader, 'stamp', '@wirabyte/w-pdfmaker');
  }

  private rotator(): Promise<any> {
    const loader = this.options.pdfLib;
    if (!loader) {
      throw new ɵWuPdfMissingLibrary('pdfLib', "wu-pdf-viewer: saving turned pages needs @cantoo/pdf-lib. Add pdfLib: () => import('@cantoo/pdf-lib') to provideWuPdfViewer().");
    }
    return loadOnce(loader, 'PDFDocument', '@cantoo/pdf-lib');
  }

  /**
   * The document with everything written into it, in this order: form values (pdf.js), annotations on each file
   * (`stamp`), the page order (`merge`), then the pages' rotation (pdf-lib). A step nothing asks for is skipped, so a
   * file nobody changed comes back as it was opened.
   */
  async export(input: ɵPdfExportInput): Promise<Uint8Array> {
    const main = input.files.get('');
    if (!main) throw new Error('wu-pdf-viewer: no document is open.');
    const change = wuPdfPagesChanged(input.pages, main.doc.numPages);
    const key = (file: string | undefined, page: number) => `${file || ''}\n${page}`;
    const kept = new Set(input.pages.map((p) => key(p.file, p.page)));
    const annotations = input.annotations.filter((a) => kept.has(key(a.file, a.page)));
    if (!annotations.length && !change.order && !change.rotation && !input.formsDirty) return this.bytes(main);
    // Ask for both libraries before any work, so a missing one fails at once.
    const pdfmake = annotations.length || change.order ? await this.writer() : null;
    const pdfLib = change.rotation ? await this.rotator() : null;
    const written = new Map<string, Uint8Array>();
    for (const id of Array.from(new Set(['', ...input.pages.map((p) => p.file)]))) {
      const file = input.files.get(id);
      if (!file) throw new Error(`wu-pdf-viewer: file "${id}" is not open.`);
      let bytes = id === '' && input.formsDirty ? await file.doc.saveDocument() : await this.bytes(file);
      const mine = annotations.filter((a) => (a.file || '') === id);
      if (mine.length) {
        const ready = await Promise.all(mine.map((a) => ɵbakeAnnotation(a)));
        const font = this.options.font;
        const stamped = await pdfmake.stamp(bytes, (page: { pageNumber: number }) => {
          const content = wuPdfStampContent(
            ready.filter((a) => a.page === page.pageNumber),
            { font }
          );
          return content.length ? content : null;
        });
        bytes = new Uint8Array(stamped);
      }
      written.set(id, bytes);
    }
    let result = written.get('') as Uint8Array;
    if (change.order) {
      result = new Uint8Array(await pdfmake.merge(wuPdfMergeRuns(input.pages).map((run) => ({ pdf: written.get(run.file), from: run.from, to: run.to }))));
    }
    if (pdfLib) {
      const lib = pdfLib;
      let doc: any;
      try {
        // Files locked with an owner password only open with an empty password.
        doc = await lib.PDFDocument.load(result, { password: '' });
      } catch {
        doc = await lib.PDFDocument.load(result, { ignoreEncryption: true });
      }
      const pages = doc.getPages();
      input.pages.forEach((p, i) => {
        if (p.rotation && pages[i]) pages[i].setRotation(lib.degrees((pages[i].getRotation().angle + p.rotation) % 360));
      });
      result = new Uint8Array(await doc.save());
    }
    return result;
  }
}

// ---------- pictures ----------

export function ɵloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Without this, a picture from another origin could be shown but not written into the file.
    if (!/^(data|blob):/i.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`wu-pdf-viewer: the picture could not be loaded (${src.slice(0, 60)}).`));
    img.src = src;
  });
}

export function ɵreadAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * A picture annotation as the PDF writer takes it: a PNG or JPEG data URL, upright. Other formats (WebP, SVG, a URL)
 * are drawn to PNG, and a turned picture is drawn turned into the box it covers.
 */
export async function ɵbakeAnnotation(a: WuPdfAnnotation): Promise<WuPdfAnnotation> {
  if (a.type !== 'image') return a;
  const rotation = (((a.rotation || 0) % 360) + 360) % 360;
  if (!rotation && /^data:image\/(png|jpe?g)[;,]/i.test(a.src)) return a;
  const img = await ɵloadImage(a.src);
  const box = wuPdfBounds(a, rotation);
  // Pixels per point: the picture's own detail, between 144 and 288 dpi.
  const detail = Math.max(img.naturalWidth / (a.width || 1), img.naturalHeight / (a.height || 1)) || 3;
  const k = Math.min(Math.max(detail, 2), 4);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(box.width * k));
  canvas.height = Math.max(1, Math.ceil(box.height * k));
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(img, (-a.width * k) / 2, (-a.height * k) / 2, a.width * k, a.height * k);
  return { ...a, src: canvas.toDataURL('image/png'), x: box.x, y: box.y, width: box.width, height: box.height, rotation: 0 };
}

/** A drawing cut down to its ink, with a little room around it: a signature without the empty pad around it. */
export async function ɵtrimImage(src: string, margin = 4): Promise<{ src: string; width: number; height: number }> {
  const img = await ɵloadImage(src);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  let left = w;
  let top = h;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) return { src, width: w, height: h };
  left = Math.max(0, left - margin);
  top = Math.max(0, top - margin);
  right = Math.min(w - 1, right + margin);
  bottom = Math.min(h - 1, bottom + margin);
  const out = document.createElement('canvas');
  out.width = right - left + 1;
  out.height = bottom - top + 1;
  (out.getContext('2d') as CanvasRenderingContext2D).drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return { src: out.toDataURL('image/png'), width: out.width, height: out.height };
}
