import { inject } from '@angular/core';
import { DOCS_VERSION } from '../../core/version-theme';
import { PDFVIEWER_DOC } from '../../data/pdfviewer';
import { SimpleDemo } from './demos';

/* State behind the PdfViewer page (no wiraui import, like demos.ts: the shapes below match WuPdfAnnotation and friends). */

/**
 * The libraries wu-pdf-viewer works with, handed to `provideWuPdfViewer()` by each version module. They are functions,
 * so pdf.js loads when the first viewer shows and the two writers when something is saved. The worker file is copied
 * to assets/pdfjs by angular.json.
 */
export const DOCS_PDF_LIBRARIES = {
  pdfjs: () => import('pdfjs-dist'),
  workerSrc: 'assets/pdfjs/pdf.worker.min.mjs',
  pdfmake: () => import('@wirabyte/w-pdfmaker'),
  pdfLib: () => import('@cantoo/pdf-lib'),
};

interface PdfAnnotationBase {
  id: string;
  page: number;
  file?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity?: number;
  data?: unknown;
}

interface PdfImageAnnotation extends PdfAnnotationBase {
  type: 'image';
  src: string;
  rotation?: number;
  label?: string;
}

interface PdfTextAnnotation extends PdfAnnotationBase {
  type: 'text';
  text: string;
  fontSize: number;
  color: string;
  bold?: boolean;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  borderColor?: string;
  borderWidth?: number;
  background?: string;
  padding?: number;
  radius?: number;
}

interface PdfInkAnnotation extends PdfAnnotationBase {
  type: 'ink';
  strokes: number[][];
  color: string;
  lineWidth: number;
}

interface PdfHighlightAnnotation extends PdfAnnotationBase {
  type: 'highlight';
  color: string;
  rects?: number[][];
}

interface PdfShapeAnnotation extends PdfAnnotationBase {
  type: 'rect' | 'ellipse';
  color: string;
  lineWidth: number;
  fill?: string;
}

interface PdfLineAnnotation extends PdfAnnotationBase {
  type: 'line' | 'arrow';
  points: number[];
  color: string;
  lineWidth: number;
}

/** What `[(annotations)]` holds: everything in points from the top-left corner of the page as shown. */
type PdfAnnotation = PdfImageAnnotation | PdfTextAnnotation | PdfInkAnnotation | PdfHighlightAnnotation | PdfShapeAnnotation | PdfLineAnnotation;

/** A text box about to be added: the viewer gives it its id. */
type PdfNewText = Omit<PdfTextAnnotation, 'id'>;

interface PdfStamp {
  id?: string;
  label: string;
  image?: string;
  text?: string;
  width?: number;
  color?: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
  borderColor?: string;
  borderWidth?: number;
  radius?: number;
}

interface PdfPageRef {
  file: string;
  page: number;
  rotation: number;
}

/** What the page calls on a viewer through its template ref (the same in every version). */
interface PdfViewerLike {
  save(): Promise<{ bytes: Uint8Array } | null>;
  toBytes(): Promise<Uint8Array>;
  addStamp(stamp: PdfStamp, at?: { page?: number; x?: number; y?: number }): Promise<unknown>;
  addAnnotation(annotation: PdfNewText): unknown;
  addPages(source: ArrayBuffer, after?: number): Promise<void>;
  goToPage(n: number): void;
  find(query: string): Promise<number>;
}

const kb = (bytes: number) => (bytes / 1024).toFixed(1) + ' KB';

export abstract class PdfViewerDemo extends SimpleDemo {
  protected readonly doc = PDFVIEWER_DOC;
  /** The Angular 15 note about pdf-lib is for @wirabyte/ui@1 readers only. */
  protected readonly angular15 = inject(DOCS_VERSION).major === 1;

  /** A sample file in the language of the site: the English site shows English documents (form.pdf is English in both). */
  file(name: 'memo' | 'locked' | 'attachment'): string {
    return this.i18n.lang() === 'en' ? `pdf/${name}.en.pdf` : `pdf/${name}.pdf`;
  }

  // Basic
  page = 1;
  pages = 0;

  // A file with a password
  lockedPages = 0;

  // Editing
  annotations: PdfAnnotation[] = [];
  dirty = false;
  savedSize = '';
  readonly stamps: PdfStamp[] = [
    { id: 'check', label: 'เครื่องหมายถูก', image: 'pdf/check.svg', width: 32 },
    { id: 'name', label: 'นางสาวสมมติ ตัวอย่าง', text: 'นางสาวสมมติ ตัวอย่าง' },
    {
      id: 'received',
      label: 'ตรารับเอกสาร',
      text: 'โรงเรียนสมมติวิทยา\nรับที่ 1234\nวันที่ 1 ธ.ค. 2569 เวลา 09.30 น.',
      width: 180,
      color: '#1e40af',
      bold: true,
      align: 'center',
      borderColor: '#1e40af',
      borderWidth: 1.5,
      radius: 4,
    },
  ];
  private summaryOf: PdfAnnotation[] | null = null;
  private summaryText = '[]';

  // Form fields
  lastField = '';
  formValues = '{}';
  formSize = '';

  // Page organiser
  pageOrder = '';

  // From code
  readonly approved: PdfStamp = {
    label: 'อนุมัติ',
    text: 'อนุมัติ',
    width: 110,
    color: '#16a34a',
    bold: true,
    align: 'center',
    borderColor: '#16a34a',
    borderWidth: 1.5,
    radius: 4,
  };
  found = 0;
  size = '';

  saved(event: { bytes: Uint8Array }): void {
    this.savedSize = kb(event.bytes.length);
  }

  /** What `[(annotations)]` holds, without the long parts (pictures, strokes): built again only when the array changes. */
  summary(): string {
    if (this.summaryOf !== this.annotations) {
      this.summaryOf = this.annotations;
      this.summaryText = JSON.stringify(this.annotations.map((a) => ({ type: a.type, page: a.page, x: Math.round(a.x), y: Math.round(a.y) })));
    }
    return this.summaryText;
  }

  formChanged(event: { name: string; values: Record<string, unknown> }): void {
    this.lastField = event.name;
    this.formValues = JSON.stringify(event.values);
  }

  formSaved(event: { bytes: Uint8Array }): void {
    this.formSize = kb(event.bytes.length);
  }

  order(pages: PdfPageRef[]): string {
    return pages.map((p) => (p.file ? p.file + ':' : '') + p.page + (p.rotation ? ' (' + p.rotation + '°)' : '')).join(', ');
  }

  async addAttachment(viewer: PdfViewerLike): Promise<void> {
    const file = await fetch(this.file('attachment'));
    await viewer.addPages(await file.arrayBuffer());
  }

  async stampFirstPage(viewer: PdfViewerLike): Promise<void> {
    await viewer.addStamp(this.local(this.approved), { page: 1, x: 440, y: 40 });
    viewer.goToPage(1);
  }

  addNote(viewer: PdfViewerLike): void {
    viewer.addAnnotation({ type: 'text', page: 2, x: 60, y: 720, width: 240, height: 24, text: this.tx('ตรวจรายการแล้ว'), fontSize: 16, color: '#1e3a8a' });
    viewer.goToPage(2);
  }

  async search(viewer: PdfViewerLike): Promise<void> {
    this.found = await viewer.find('A4');
  }

  async measure(viewer: PdfViewerLike): Promise<void> {
    const bytes = await viewer.toBytes();
    this.size = 'toBytes(): ' + kb(bytes.length);
  }

  async saveNow(viewer: PdfViewerLike): Promise<void> {
    const event = await viewer.save();
    if (event) this.size = 'save(): ' + kb(event.bytes.length);
  }
}
