import { isPlatformBrowser, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import {
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Directive,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ɵassertSupportedAngular, ɵrefreshOnTranslation, ɵtoBool, ɵuniqueId, ɵWU_SKIP_VERSION_CHECK, WuConfig } from '@wirabyte/ui/config';
import {
  WU_PDF_PX_PER_POINT,
  wuPdfAngle,
  wuPdfArrowHead,
  wuPdfClamp,
  wuPdfDeltaFromView,
  wuPdfFindText,
  wuPdfFromView,
  wuPdfHighlightBox,
  wuPdfHighlightRects,
  WuPdfHistory,
  wuPdfInitialPages,
  wuPdfInkBox,
  wuPdfInkPoints,
  wuPdfInsertPages,
  wuPdfLineBox,
  wuPdfLineEnds,
  wuPdfMatchRanges,
  wuPdfMove,
  wuPdfMovePage,
  wuPdfPagesChanged,
  wuPdfRemovePages,
  wuPdfResize,
  wuPdfResolveZoom,
  wuPdfRotate,
  wuPdfRotatePages,
  wuPdfRound,
  wuPdfSimplify,
  wuPdfTextBorder,
  wuPdfTextPadding,
  wuPdfTextRuns,
  wuPdfToView,
  wuPdfTurnedSize,
  wuPdfZoomStep,
} from '@wirabyte/ui/core';
import type {
  WuPdfAnnotation,
  WuPdfBox,
  WuPdfHandle,
  WuPdfImageAnnotation,
  WuPdfNewAnnotation,
  WuPdfPageRef,
  WuPdfSize,
  WuPdfStamp,
  WuPdfTextAnnotation,
  WuPdfTextMatch,
  WuPdfTool,
  WuPdfViewerMessages,
  WuPdfZoom,
} from '@wirabyte/ui/core';
import { WuSignaturePad } from '@wirabyte/ui/signaturepad';
import { ɵOpenedPdf, ɵloadImage, ɵreadAsDataUrl, ɵtrimImage, ɵWuPdfEngine, ɵWuPdfMissingLibrary } from './pdfviewer.engine';
import { ɵWU_PDF_ICONS } from './pdfviewer.icons';
import {
  WU_PDF_VIEWER_FEATURES,
  WU_PDF_VIEWER_OPTIONS,
  WuPdfErrorEvent,
  WuPdfFormChangeEvent,
  WuPdfLoadEvent,
  WuPdfSaveEvent,
  WuPdfSource,
  WuPdfToolDefaults,
  WuPdfViewerFeatures,
  WuPdfViewerOptions,
  ɵPdfPage,
  ɵPdfRenderTask,
} from './pdfviewer.types';

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Draws one of the viewer's icons: `<span wuPdfIcon="zoomIn"></span>`. */
@Directive({
  selector: '[wuPdfIcon]',
  standalone: true,
})
export class ɵWuPdfIcon {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement;
  @Input() set wuPdfIcon(name: string | null | undefined) {
    const body = name ? (ɵWU_PDF_ICONS as Record<string, string>)[name] : '';
    this.el.innerHTML = body
      ? `<svg class="wu-pdf-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`
      : '';
  }
}

/** A form field or a link of the file, placed over its page in percent. */
export interface ɵPdfWidgetView {
  id: string;
  kind: 'text' | 'textarea' | 'checkbox' | 'radio' | 'select' | 'listbox' | 'link';
  left: number;
  top: number;
  width: number;
  height: number;
  name: string;
  label: string;
  value: any;
  options: Array<{ value: string; label: string }>;
  readOnly: boolean;
  maxLength: number | null;
  /** What a checked box or radio button stands for. */
  on: string;
  url: string | null;
  dest: any;
  /** Font size in points, when the file gives one. */
  fontSize: number | null;
}

/** An annotation as the template draws it. Everything is in percent of the page or in points inside the box. */
export interface ɵPdfAnnView {
  a: WuPdfAnnotation;
  id: string;
  left: number;
  top: number;
  width: number;
  /** Text boxes take the height of their text. */
  height: number | null;
  transform: string | null;
  opacity: number | null;
  label: string;
  viewBox: string | null;
  paths: string[];
  rects: WuPdfBox[];
  line: number[] | null;
  head: string | null;
  /** Width of the invisible line that makes a thin stroke easy to hit. */
  hit: number;
  half: number;
  /** The two ends of a line in percent of its box (`[left1, top1, left2, top2]`), where its handles sit. */
  ends: number[] | null;
  boxWidth: number;
  boxHeight: number;
  padding: number;
  border: string | null;
}

export interface ɵPdfPageView {
  key: string;
  ref: WuPdfPageRef;
  /** Position in the document, from 1. */
  number: number;
  /** The page as the file shows it, in points. */
  base: WuPdfSize;
  /** The page as the viewer shows it (turned), in points. */
  size: WuPdfSize;
  /** Degrees the viewer turns it on top of the file's own rotation. */
  turn: number;
  layerTransform: string | null;
  anns: ɵPdfAnnView[];
  widgets: ɵPdfWidgetView[];
  label: string;
}

interface RenderState {
  scale: number;
  rotation: number;
  task: ɵPdfRenderTask | null;
  spans: Map<number, HTMLElement>;
  widgetsFor: number;
  thumbFor: string;
  seen: number;
}

interface Gesture {
  kind: 'move' | 'resize' | 'rotate' | 'end' | 'draw' | 'shape';
  view: ɵPdfPageView;
  /** Where the pointer went down, in points on the page. */
  x: number;
  y: number;
  start: WuPdfAnnotation | null;
  handle?: WuPdfHandle;
  /** Which end of a line is dragged. */
  end?: 1 | 2;
  moved: boolean;
  shift: boolean;
}

export interface ɵPdfDraft {
  key: string;
  type: WuPdfTool;
  box: WuPdfBox;
  path: string;
  line: number[] | null;
  color: string;
  lineWidth: number;
}

interface Snapshot {
  annotations: WuPdfAnnotation[];
  pages: WuPdfPageRef[];
}

export interface ɵPdfOutlineNode {
  title: string;
  dest: any;
  url: string | null;
  items: ɵPdfOutlineNode[];
  open: boolean;
}

const EMPTY_ANNS: ɵPdfAnnView[] = [];
const EMPTY_WIDGETS: ɵPdfWidgetView[] = [];
/** Canvas pixels a page may take: enough for A4 at 300%, small enough for phones. */
const MAX_CANVAS_PIXELS = 16_000_000;
const KEEP_RENDERED = 14;
const GAP = 16;
const THUMB_WIDTH = 132;
const FALLBACK_SIZE: WuPdfSize = { width: 595.28, height: 841.89 };
const TEXT_COLORS = ['#111827', '#1e3a8a', '#dc2626', '#16a34a', '#d97706', '#7c3aed'];
const HIGHLIGHT_COLORS = ['#fde047', '#86efac', '#93c5fd', '#f9a8d4', '#fdba74'];

const toNumber = (v: unknown, fallback: number): number => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? fallback : Number(v));
const pageKey = (ref: { file?: string; page: number }) => `${ref.file || ''}:${ref.page}`;
const fill = (text: string, ...values: Array<string | number>) => values.reduce<string>((s, v, i) => s.replace(`{${i}}`, String(v)), text);

/**
 * A PDF viewer and editor: `<wu-pdf-viewer [src]="url" [editable]="true" [(annotations)]="marks">`. It shows the
 * pages (zoom, search, thumbnails, outline, form fields), lets people put signatures, stamps, text, drawings,
 * highlights and shapes on them, reorder the pages, and writes all of it into the file with `save()`.
 *
 * Each viewer keeps its own document, so any number of them can be on one page. WiraUI bundles no PDF engine: the
 * app hands over pdf.js (to show) and @wirabyte/w-pdfmaker (to save) with `provideWuPdfViewer()`.
 */
@Component({
  selector: 'wu-pdf-viewer, wu-pdfViewer, wu-pdfviewer',
  standalone: true,
  exportAs: 'wuPdfViewer',
  imports: [NgIf, NgFor, NgTemplateOutlet, WuSignaturePad, ɵWuPdfIcon],
  templateUrl: './pdfviewer.component.html',
  styleUrls: ['./pdfviewer.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'wu-pdf-viewer-host' },
})
export class WuPdfViewer implements OnChanges, AfterViewInit, AfterViewChecked, OnDestroy {
  /** The file: a URL, a `data:` URL, a `Blob` / `File`, an `ArrayBuffer` or a `Uint8Array`. */
  @Input() src: WuPdfSource;
  /** For files that need a password to open. Without it the viewer asks. */
  @Input() password?: string | null;
  /** Headers sent with the request when `src` is a URL, e.g. `{ Authorization: 'Bearer …' }`. */
  @Input() httpHeaders?: Record<string, string> | null;
  /** Send cookies with the request when `src` is a URL on another origin. */
  @Input() set withCredentials(v: unknown) {
    this._withCredentials = ɵtoBool(v);
  }
  get withCredentials(): boolean {
    return this._withCredentials;
  }
  /** Name of the downloaded and the saved file. Default: the name in `src`, or `document.pdf`. */
  @Input() filename?: string | null;
  /** Height of the viewer: px or any CSS length. Default: the theme's (`--wu-pdf-height`, 40rem). */
  @Input() height?: number | string | null;
  /** The page shown, from 1. Two-way: `[(page)]`. */
  @Input() page = 1;
  /** `'auto'` (default), `'page-width'`, `'page-fit'` or a number (1 = 100%). Two-way: `[(zoom)]`. */
  @Input() zoom: WuPdfZoom = 'auto';
  /** Degrees every page is turned on screen: 0, 90, 180 or 270. Not saved. Two-way: `[(rotation)]`. */
  @Input() set rotation(v: unknown) {
    this._rotation = ((Math.round(toNumber(v, 0) / 90) % 4) + 4) % 4 * 90;
  }
  get rotation(): number {
    return this._rotation;
  }
  /** Shows the editing tools and lets annotations be added, moved and removed. */
  @Input() set editable(v: unknown) {
    this._editable = ɵtoBool(v);
  }
  get editable(): boolean {
    return this._editable;
  }
  /** Parts to turn on or off for this viewer, over `provideWuPdfViewer({ features })`: `{ print: false, draw: false }`. */
  @Input() features?: Partial<WuPdfViewerFeatures> | null;
  /** Settings for this viewer only, over `provideWuPdfViewer()`. */
  @Input() options?: WuPdfViewerOptions | null;
  /** What is drawn over the pages. Two-way: `[(annotations)]`. */
  @Input() annotations: WuPdfAnnotation[] | null = [];
  /** Ready-made things for the stamp menu: signatures, names, "received" stamps. */
  @Input() stamps: WuPdfStamp[] | null = [];
  /** The tool in hand. Two-way: `[(tool)]`. */
  @Input() tool: WuPdfTool = 'select';
  /** Colours and sizes the tools start with. */
  @Input() set toolDefaults(v: Partial<WuPdfToolDefaults> | null | undefined) {
    this.defaults = { ...this.defaults, ...(v || {}) };
  }
  /** Whether the sidebar is open. Two-way: `[(sidebarVisible)]`. */
  @Input() set sidebarVisible(v: unknown) {
    this.sidebarOpen = ɵtoBool(v);
    this.freshThumbs();
  }
  get sidebarVisible(): boolean {
    return this.sidebarOpen;
  }
  /** After `save()`, show the saved file: the annotations become part of the pages. Default true. */
  @Input() set applyOnSave(v: unknown) {
    this._applyOnSave = v === undefined ? true : ɵtoBool(v);
  }
  get applyOnSave(): boolean {
    return this._applyOnSave;
  }
  /** CSS font family of text boxes on screen. Use the font the saved file gets (TH Sarabun New) for the same line breaks. */
  @Input() textFont?: string | null;
  @Input() ariaLabel?: string | null;
  @Input() styleClass?: string | null;
  @Input() style?: Record<string, any> | null;

  @Output() readonly pageChange = new EventEmitter<number>();
  @Output() readonly zoomChange = new EventEmitter<WuPdfZoom>();
  @Output() readonly rotationChange = new EventEmitter<number>();
  @Output() readonly annotationsChange = new EventEmitter<WuPdfAnnotation[]>();
  @Output() readonly toolChange = new EventEmitter<WuPdfTool>();
  @Output() readonly sidebarVisibleChange = new EventEmitter<boolean>();
  /** The pages after one was moved, turned, removed or added. */
  @Output() readonly pagesChange = new EventEmitter<WuPdfPageRef[]>();
  /** The file is open and its first page is on screen. */
  @Output() readonly onLoad = new EventEmitter<WuPdfLoadEvent>();
  /** Opening, saving or printing failed. */
  @Output() readonly onError = new EventEmitter<WuPdfErrorEvent>();
  /** `save()` finished: the new file. */
  @Output() readonly onSave = new EventEmitter<WuPdfSaveEvent>();
  /** A form field of the file was filled in. */
  @Output() readonly onFormChange = new EventEmitter<WuPdfFormChangeEvent>();
  /** Something waits to be saved, or no longer does. */
  @Output() readonly onDirtyChange = new EventEmitter<boolean>();
  /** An annotation was selected (`null`: nothing is). */
  @Output() readonly onSelect = new EventEmitter<WuPdfAnnotation | null>();

  @ViewChild('root', { static: true }) private rootRef!: ElementRef<HTMLElement>;
  @ViewChild('scroller', { static: true }) private scrollerRef?: ElementRef<HTMLElement>;
  @ViewChild('pad') private pad?: WuSignaturePad;

  // ---------- what the template reads ----------

  status: 'empty' | 'loading' | 'ready' | 'error' | 'password' = 'empty';
  errorText = '';
  passwordWrong = false;
  views: ɵPdfPageView[] = [];
  /** CSS pixels per point. */
  scale = WU_PDF_PX_PER_POINT;
  /** The zoom in use, as a number (1 = 100%). */
  zoomValue = 1;
  f: WuPdfViewerFeatures = WU_PDF_VIEWER_FEATURES;
  sidebarOpen = false;
  sidebarTab: 'thumbnails' | 'outline' = 'thumbnails';
  outline: ɵPdfOutlineNode[] | null = null;
  findOpen = false;
  findQuery = '';
  findMatchCase = false;
  findTotal = 0;
  findIndex = -1;
  /** Which dropdown of the toolbar is open. */
  menu: 'stamps' | 'shapes' | 'signature' | 'more' | null = null;
  selectedId: string | null = null;
  editingId: string | null = null;
  draft: ɵPdfDraft | null = null;
  saving = false;
  dirty = false;
  narrow = false;
  isFullscreen = false;
  hasForm = false;
  /** True when the app handed over a library that can turn pages in the file. */
  canTurnPages = false;
  defaults: WuPdfToolDefaults = { color: '#1e3a8a', highlightColor: '#fde047', shapeColor: '#dc2626', lineWidth: 2, fontSize: 16 };
  readonly textColors = TEXT_COLORS;
  readonly highlightColors = HIGHLIGHT_COLORS;
  readonly zoomStops = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
  readonly handles: WuPdfHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  readonly sideHandles: WuPdfHandle[] = ['e', 'w'];
  readonly shapeTools: WuPdfTool[] = ['rect', 'ellipse', 'line', 'arrow'];
  readonly fontSizes = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48];
  readonly uid = ɵuniqueId('wu-pdf');

  // ---------- state ----------

  private _withCredentials = false;
  private _rotation = 0;
  private _editable = false;
  private _applyOnSave = true;
  private engine = new ɵWuPdfEngine({});
  private readonly files = new Map<string, ɵOpenedPdf>();
  private readonly sizes = new Map<string, WuPdfSize[]>();
  private pages: WuPdfPageRef[] = [];
  private list: WuPdfAnnotation[] = [];
  private history = new WuPdfHistory<Snapshot>({ annotations: [], pages: [] });
  private saved: Snapshot = this.history.current;
  /** The array last handed to the app, to tell its echo from a new value. */
  private emitted: WuPdfAnnotation[] | null = null;
  private readonly states = new Map<string, RenderState>();
  private readonly near = new Set<string>();
  private readonly textCache = new Map<string, { items: any[]; styles: Record<string, any> }>();
  private readonly matches = new Map<string, WuPdfTextMatch[]>();
  private matchList: Array<{ key: string; index: number }> = [];
  private readonly formValues = new Map<string, any>();
  private readonly fieldNames = new Map<string, string>();
  /** The fields of the file by name. pdf.js gives a Map (6.x) or a plain object (earlier): kept as a Map. */
  private fieldObjects: Map<string, any[]> | null = null;
  private formsDirty = false;
  private queue: string[] = [];
  private rendering = false;
  private generation = 0;
  private loadToken = 0;
  private fileCounter = 0;
  private annCounter = 0;
  private viewReady = false;
  private observeDirty = false;
  private readonly measure = new Set<string>();
  private focusText: string | null = null;
  private gesture: Gesture | null = null;
  private inkId: string | null = null;
  private editStart: WuPdfTextAnnotation | null = null;
  private editNew = false;
  private passwordResolve: ((password: string) => void) | null = null;
  private passwordReject: (() => void) | null = null;
  private pendingPage: number | null = null;
  private pageShown = 1;
  /** Where to scroll once the pages have their new size: a page and how far down it (0–1). */
  private pendingPlace: { key: string; offset: number } | null = null;
  private scrollFrame = 0;
  private findTimer: any = null;
  private findToken = 0;
  private measureCanvas: CanvasRenderingContext2D | null = null;
  private pageObserver?: IntersectionObserver;
  private thumbObserver?: IntersectionObserver;
  private resizeObserver?: ResizeObserver;
  private readonly cleanups: Array<() => void> = [];
  private dragIndex = -1;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);
  private readonly config = inject(WuConfig);
  private readonly injected = inject(WU_PDF_VIEWER_OPTIONS, { optional: true });
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly i18n = ɵrefreshOnTranslation();

  constructor() {
    ɵassertSupportedAngular(inject(ɵWU_SKIP_VERSION_CHECK, { optional: true }));
    this.configure();
  }

  // ---------- lifecycle ----------

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] || changes['features']) this.configure();
    if (changes['annotations'] && this.annotations !== this.emitted) this.adoptAnnotations(this.annotations || []);
    if (changes['tool']) this.switchTool(this.tool || 'select', false);
    if (changes['editable'] && !this._editable) {
      this.finishEditing();
      this.selectedId = null;
      this.menu = null;
    }
    if (!this.viewReady) return;
    if (changes['src'] || changes['password'] || changes['httpHeaders']) {
      // A new file starts clean, unless the app sent its annotations along.
      if (changes['src'] && !changes['annotations'] && this.list.length) {
        this.list = [];
        this.emitAnnotations();
      }
      void this.load();
      return;
    }
    if (changes['zoom'] || changes['rotation']) {
      if (changes['rotation']) this.rebuildViews();
      this.applyZoom();
    }
    // The viewer's own (pageChange) coming back through [(page)] must not snap the scroll to that page's top.
    if (changes['page'] && this.status === 'ready' && this.page !== this.pageShown) {
      this.pageShown = this.page;
      this.scrollToPage(this.page);
    }
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (!this.browser) return;
    const root = this.rootRef.nativeElement;
    const doc = root.ownerDocument;
    this.zone.runOutsideAngular(() => {
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.onResize());
        this.resizeObserver.observe(root);
      }
      const onFullscreen = () => this.zone.run(() => {
        this.isFullscreen = doc.fullscreenElement === root;
        this.cdr.markForCheck();
      });
      doc.addEventListener('fullscreenchange', onFullscreen);
      this.cleanups.push(() => doc.removeEventListener('fullscreenchange', onFullscreen));
      const fonts = (doc as any).fonts;
      if (fonts && fonts.ready) {
        // Text boxes measured before their font arrived have the wrong height.
        fonts.ready.then(() => this.zone.run(() => this.remeasureTexts()));
      }
    });
    this.onResize();
    Promise.resolve().then(() => void this.load());
  }

  ngAfterViewChecked(): void {
    if (!this.browser) return;
    if (this.pendingPlace) {
      const place = this.pendingPlace;
      this.pendingPlace = null;
      const el = this.pageEl(place.key);
      const scroller = this.scrollerRef?.nativeElement;
      if (el && scroller) scroller.scrollTop = el.offsetTop + place.offset * el.offsetHeight;
    }
    if (this.observeDirty) {
      this.observeDirty = false;
      this.observePages();
    }
    if (this.focusText) {
      const id = this.focusText;
      this.focusText = null;
      const input = this.rootRef.nativeElement.querySelector<HTMLTextAreaElement>(`[data-ann="${id}"] textarea`);
      if (input) {
        // Set once, not bound: writing the value back while someone types would move the caret.
        const editing = this.list.find((a) => a.id === id);
        input.value = editing && editing.type === 'text' ? editing.text : '';
        this.growInput(input);
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
    if (this.measure.size) this.measureTexts();
  }

  ngOnDestroy(): void {
    this.loadToken++;
    this.generation++;
    this.i18n.unsubscribe();
    this.resizeObserver?.disconnect();
    this.pageObserver?.disconnect();
    this.thumbObserver?.disconnect();
    for (const fn of this.cleanups) fn();
    clearTimeout(this.findTimer);
    if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
    this.passwordReject?.();
    this.closeFiles();
  }

  private configure(): void {
    const injected = this.injected || {};
    const own = this.options || {};
    const merged: WuPdfViewerOptions = { ...injected, ...own };
    this.f = { ...WU_PDF_VIEWER_FEATURES, ...(injected.features || {}), ...(own.features || {}), ...(this.features || {}) };
    this.engine = new ɵWuPdfEngine(merged);
    this.canTurnPages = !!merged.pdfLib;
    if (!this.f.thumbnails && this.f.outline) this.sidebarTab = 'outline';
    if (!this.f.outline) this.sidebarTab = 'thumbnails';
    this.observeDirty = true;
  }

  // ---------- labels and classes ----------

  get t(): WuPdfViewerMessages {
    return this.config.translation.pdfViewer as WuPdfViewerMessages;
  }
  get rootClass(): string {
    return [
      'wu-pdf',
      this.narrow ? 'wu-pdf-narrow' : '',
      this.canEdit ? 'wu-pdf-editable' : '',
      this.canEdit ? `wu-pdf-tool-${this.tool}` : '',
      this.capture ? 'wu-pdf-capture' : '',
      this.f.textSelection || (this.canEdit && this.tool === 'highlight') ? 'wu-pdf-selectable' : '',
      this.isFullscreen ? 'wu-pdf-fullscreen' : '',
      this.styleClass || '',
    ]
      .filter(Boolean)
      .join(' ');
  }
  get rootStyle(): Record<string, any> {
    const own = this.style && typeof this.style === 'object' ? this.style : {};
    const h = this.height;
    const height = h === null || h === undefined || h === '' ? undefined : typeof h === 'number' || /^\d+(\.\d+)?$/.test(String(h)) ? `${h}px` : String(h);
    return height ? { ...own, '--wu-pdf-height': height } : own;
  }
  get canEdit(): boolean {
    return this._editable && this.status === 'ready';
  }
  /** True while the pointer draws on the page instead of picking things up. */
  get capture(): boolean {
    return this.canEdit && this.tool !== 'select' && this.tool !== 'highlight';
  }
  get pageCount(): number {
    return this.views.length;
  }
  get pageOfText(): string {
    return fill(this.t.pageOf, this.pageCount);
  }
  get findCountText(): string {
    if (!this.findQuery.trim()) return '';
    return this.findTotal ? fill(this.t.findCount, this.findIndex + 1, this.findTotal) : this.t.findNone;
  }
  get zoomText(): string {
    return `${Math.round(this.zoomValue * 100)}%`;
  }
  /** The zoom select's value: a mode, a stop, or `'custom'` for anything in between. */
  get zoomSelect(): string {
    if (typeof this.zoom !== 'number') return this.zoom;
    return this.zoomStops.includes(this.zoom) ? String(this.zoom) : 'custom';
  }
  get canUndo(): boolean {
    return this.history.canUndo;
  }
  get canRedo(): boolean {
    return this.history.canRedo;
  }
  get showSave(): boolean {
    return this.f.save && (this._editable || this.hasForm) && this.status === 'ready';
  }
  /** A narrow viewer keeps these behind one button. */
  get hasMore(): boolean {
    const f = this.f;
    return this.status === 'ready' && ((f.sidebar && (f.thumbnails || f.outline)) || f.find || f.zoom || f.rotate || f.open || f.download || f.print || f.fullscreen);
  }
  get showOrganizer(): boolean {
    return this.canEdit && this.f.pages;
  }
  get selected(): WuPdfAnnotation | null {
    return this.selectedId ? this.list.find((a) => a.id === this.selectedId) || null : null;
  }
  get isShapeTool(): boolean {
    return this.shapeTools.includes(this.tool);
  }
  /** What the colour and size controls act on: the selected annotation, or the tool about to draw. */
  get styleTarget(): 'text' | 'ink' | 'highlight' | 'shape' | 'line' | 'image' | null {
    const a = this.selected;
    const type = a ? a.type : this.canEdit && this.tool !== 'select' ? this.tool : null;
    switch (type) {
      case 'text':
        return 'text';
      case 'ink':
      case 'draw':
        return 'ink';
      case 'highlight':
        return 'highlight';
      case 'rect':
      case 'ellipse':
        return 'shape';
      case 'line':
      case 'arrow':
        return 'line';
      case 'image':
        return 'image';
      default:
        return null;
    }
  }
  get styleColor(): string {
    const a = this.selected as any;
    if (a && a.color) return a.color;
    const target = this.styleTarget;
    return target === 'highlight' ? this.defaults.highlightColor : target === 'shape' || target === 'line' ? this.defaults.shapeColor : this.defaults.color;
  }
  get styleLineWidth(): number {
    const a = this.selected as any;
    return a && a.lineWidth !== undefined ? a.lineWidth : this.defaults.lineWidth;
  }
  get styleFontSize(): number {
    const a = this.selected as any;
    return a && a.fontSize !== undefined ? a.fontSize : this.defaults.fontSize;
  }
  get styleFill(): string | null {
    const a = this.selected as any;
    return a && (a.type === 'rect' || a.type === 'ellipse') ? a.fill || null : null;
  }
  get styleOpacity(): number {
    const a = this.selected;
    return a && a.opacity !== undefined && a.opacity !== null ? a.opacity : a && a.type === 'highlight' ? 0.35 : 1;
  }
  get palette(): string[] {
    return this.styleTarget === 'highlight' ? this.highlightColors : this.textColors;
  }
  toolLabel(tool: string): string {
    return (this.t as any)[tool] || tool;
  }
  trackView(_: number, v: ɵPdfPageView): string {
    return v.key;
  }
  trackAnn(_: number, a: ɵPdfAnnView): string {
    return a.id;
  }
  trackWidget(_: number, w: ɵPdfWidgetView): string {
    return w.id;
  }
  trackIndex(i: number): number {
    return i;
  }
  atLeast0(n: number): number {
    return n > 0 ? n : 0;
  }
  /** Whether the selected text box is bold or italic. */
  isOn(key: 'bold' | 'italic'): boolean {
    const a = this.selected as any;
    return !!a && !!a[key];
  }
  alignOf(): string {
    const a = this.selected as any;
    return (a && a.align) || 'left';
  }
  /** Font size of a form field on screen: the file's own, or one that fits the field's height. */
  fieldFont(w: ɵPdfWidgetView, v: ɵPdfPageView): number {
    const fits = ((w.height / 100) * v.size.height * 0.62) / (w.kind === 'textarea' || w.kind === 'listbox' ? 3 : 1);
    return Math.max(Math.min(w.fontSize || 12, Math.max(fits, 6)), 4) * this.scale;
  }

  // ---------- loading ----------

  /** Opens `src` again from the start, dropping what was not saved. */
  reload(): Promise<void> {
    return this.load();
  }

  private async load(): Promise<void> {
    const token = ++this.loadToken;
    this.resetDocument();
    const src = this.src;
    if (!this.browser || src === null || src === undefined || src === '') {
      this.status = 'empty';
      this.cdr.markForCheck();
      return;
    }
    this.status = 'loading';
    this.cdr.markForCheck();
    try {
      const file = await this.engine.open(src, {
        password: this.password,
        httpHeaders: this.httpHeaders,
        withCredentials: this._withCredentials,
        onPassword: (wrong) => this.askPassword(wrong, token),
      });
      if (token !== this.loadToken) {
        void file.task.destroy();
        return;
      }
      await this.show(file);
    } catch (error) {
      if (token !== this.loadToken) return;
      this.fail('load', error);
    }
  }

  /** Makes an opened file the document on screen. */
  private async show(file: ɵOpenedPdf, announce = true): Promise<void> {
    const token = this.loadToken;
    const first = await file.doc.getPage(1);
    if (token !== this.loadToken) {
      void file.task.destroy();
      return;
    }
    const size = this.sizeOfPage(first);
    this.files.set('', file);
    this.sizes.set('', Array.from({ length: file.doc.numPages }, () => size));
    this.pages = wuPdfInitialPages(file.doc.numPages);
    this.history.reset({ annotations: this.list, pages: this.pages });
    this.saved = this.history.current;
    this.status = 'ready';
    this.rebuildViews();
    this.refreshAnnotations();
    this.applyZoom(false);
    this.setDirty();
    this.cdr.markForCheck();
    let title: string | null = null;
    try {
      const meta = await file.doc.getMetadata();
      title = (meta && meta.info && meta.info['Title']) || null;
    } catch {
      title = null;
    }
    try {
      const fields: any = file.doc.getFieldObjects ? await file.doc.getFieldObjects() : null;
      this.fieldObjects = fields instanceof Map ? fields : fields ? new Map(Object.entries(fields)) : null;
    } catch {
      this.fieldObjects = null;
    }
    if (token !== this.loadToken) return;
    this.hasForm = !!this.fieldObjects && this.fieldObjects.size > 0;
    const wanted = this.pendingPage || this.page;
    this.pendingPage = null;
    if (wanted > 1) Promise.resolve().then(() => this.scrollToPage(wanted));
    if (announce) this.onLoad.emit({ pages: file.doc.numPages, title, hasForm: this.hasForm });
    this.cdr.markForCheck();
    void this.loadSizes('', file, token);
  }

  /** The sizes of the other pages, read in the background: until then they take the first page's. */
  private async loadSizes(id: string, file: ɵOpenedPdf, token: number): Promise<void> {
    const sizes = this.sizes.get(id);
    if (!sizes) return;
    let changed = false;
    for (let n = 2; n <= file.doc.numPages; n++) {
      let page: ɵPdfPage;
      try {
        page = await file.doc.getPage(n);
      } catch {
        return;
      }
      if (token !== this.loadToken || this.files.get(id) !== file) return;
      const size = this.sizeOfPage(page);
      if (size.width !== sizes[n - 1].width || size.height !== sizes[n - 1].height) {
        sizes[n - 1] = size;
        changed = true;
      }
      if (changed && (n % 25 === 0 || n === file.doc.numPages)) {
        changed = false;
        this.rebuildViews();
        this.refreshAnnotations();
        this.cdr.markForCheck();
      }
    }
  }

  private sizeOfPage(page: ɵPdfPage): WuPdfSize {
    const viewport = page.getViewport({ scale: 1 });
    return { width: wuPdfRound(viewport.width), height: wuPdfRound(viewport.height) };
  }

  private askPassword(wrong: boolean, token: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      if (token !== this.loadToken) return reject();
      this.zone.run(() => {
        this.status = 'password';
        this.passwordWrong = wrong;
        this.passwordResolve = resolve;
        this.passwordReject = reject;
        this.cdr.markForCheck();
      });
    });
  }

  submitPassword(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    if (!this.passwordResolve || !input.value) return;
    const resolve = this.passwordResolve;
    this.passwordResolve = this.passwordReject = null;
    this.status = 'loading';
    resolve(input.value);
  }

  private fail(during: WuPdfErrorEvent['during'], error: unknown): void {
    const message = during === 'load' ? this.t.error : during === 'save' ? this.t.saveError : this.t.error;
    if (during === 'load') {
      this.status = 'error';
      this.errorText = message;
    }
    if (error instanceof ɵWuPdfMissingLibrary || during === 'load') console.error(error);
    this.onError.emit({ during, error, message });
    this.cdr.markForCheck();
  }

  private resetDocument(): void {
    this.generation++;
    this.passwordReject?.();
    this.passwordResolve = this.passwordReject = null;
    this.closeFiles();
    this.pages = [];
    this.views = [];
    this.states.clear();
    this.near.clear();
    this.textCache.clear();
    this.matches.clear();
    this.matchList = [];
    this.findTotal = 0;
    this.findIndex = -1;
    this.formValues.clear();
    this.fieldNames.clear();
    this.fieldObjects = null;
    this.formsDirty = false;
    this.hasForm = false;
    this.outline = null;
    this.queue = [];
    this.selectedId = null;
    this.editingId = null;
    this.draft = null;
    this.inkId = null;
    this.menu = null;
    this.errorText = '';
  }

  private closeFiles(): void {
    for (const file of this.files.values()) void file.task.destroy().catch(() => undefined);
    this.files.clear();
    this.sizes.clear();
  }

  // ---------- pages on screen ----------

  private rebuildViews(): void {
    const old = new Map(this.views.map((v) => [v.key, v]));
    this.views = this.pages.map((ref, index) => {
      const key = pageKey(ref);
      const sizes = this.sizes.get(ref.file);
      const base = (sizes && sizes[ref.page - 1]) || FALLBACK_SIZE;
      const turn = (ref.rotation + this._rotation) % 360;
      const size = wuPdfTurnedSize(base, turn);
      const previous = old.get(key);
      return {
        key,
        ref,
        number: index + 1,
        base,
        size,
        turn,
        layerTransform: turn === 90 ? `translateX(${size.width * this.scale}px) rotate(90deg)` : turn === 180 ? `translate(${size.width * this.scale}px, ${size.height * this.scale}px) rotate(180deg)` : turn === 270 ? `translateY(${size.height * this.scale}px) rotate(270deg)` : null,
        anns: previous ? previous.anns : EMPTY_ANNS,
        // Fields are placed for one rotation; a turned page gets them again when it is drawn.
        widgets: previous && previous.turn === turn ? previous.widgets : EMPTY_WIDGETS,
        label: fill(this.t.pageLabel, index + 1),
      };
    });
    const keys = new Set(this.views.map((v) => v.key));
    for (const key of Array.from(this.states.keys())) if (!keys.has(key)) this.states.delete(key);
    this.observeDirty = true;
  }

  private viewOf(key: string): ɵPdfPageView | undefined {
    return this.views.find((v) => v.key === key);
  }

  private pageEl(key: string): HTMLElement | null {
    return this.rootRef.nativeElement.querySelector<HTMLElement>(`.wu-pdf-page[data-key="${key}"]`);
  }

  private state(key: string): RenderState {
    let s = this.states.get(key);
    if (!s) {
      s = { scale: 0, rotation: -1, task: null, spans: new Map(), widgetsFor: -1, thumbFor: '', seen: 0 };
      this.states.set(key, s);
    }
    return s;
  }

  private observePages(): void {
    const scroller = this.scrollerRef?.nativeElement;
    if (!scroller || typeof IntersectionObserver === 'undefined') return;
    if (!this.pageObserver) {
      this.zone.runOutsideAngular(() => {
        this.pageObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const key = (entry.target as HTMLElement).dataset['key'] || '';
              if (entry.isIntersecting) {
                this.near.add(key);
                this.enqueue(key);
              } else this.near.delete(key);
            }
          },
          { root: scroller, rootMargin: '800px 0px' }
        );
        const onScroll = () => {
          if (this.scrollFrame) return;
          this.scrollFrame = requestAnimationFrame(() => {
            this.scrollFrame = 0;
            this.trackPage();
          });
        };
        scroller.addEventListener('scroll', onScroll, { passive: true });
        const onWheel = (event: WheelEvent) => {
          if (!event.ctrlKey || !this.f.zoom) return;
          event.preventDefault();
          this.zone.run(() => this.setZoom(Math.min(Math.max(this.zoomValue * (event.deltaY < 0 ? 1.1 : 1 / 1.1), 0.25), 4)));
        };
        scroller.addEventListener('wheel', onWheel, { passive: false });
        this.cleanups.push(() => {
          scroller.removeEventListener('scroll', onScroll);
          scroller.removeEventListener('wheel', onWheel);
        });
      });
    }
    const observer = this.pageObserver as IntersectionObserver;
    observer.disconnect();
    scroller.querySelectorAll('.wu-pdf-page').forEach((el) => observer.observe(el));
    this.observeThumbs();
  }

  private observeThumbs(): void {
    const list = this.rootRef.nativeElement.querySelector<HTMLElement>('.wu-pdf-thumbs');
    this.thumbObserver?.disconnect();
    if (!list || typeof IntersectionObserver === 'undefined') return;
    this.zone.runOutsideAngular(() => {
      this.thumbObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) void this.renderThumb((entry.target as HTMLElement).dataset['thumb'] || '');
          }
        },
        { root: list, rootMargin: '300px 0px' }
      );
      list.querySelectorAll('[data-thumb]').forEach((el) => (this.thumbObserver as IntersectionObserver).observe(el));
    });
  }

  private enqueue(key: string): void {
    if (!this.queue.includes(key)) this.queue.push(key);
    this.pump();
  }

  private pump(): void {
    if (this.rendering) return;
    const key = this.queue.shift();
    if (key === undefined) return;
    const view = this.viewOf(key);
    if (!view || !this.near.has(key)) return this.pump();
    this.rendering = true;
    const generation = this.generation;
    this.renderPage(view, generation)
      .catch((error) => {
        if (generation === this.generation && !(error && error.name === 'RenderingCancelledException')) console.error(error);
      })
      .then(() => {
        this.rendering = false;
        this.pump();
      });
  }

  private async renderPage(view: ɵPdfPageView, generation: number): Promise<void> {
    const el = this.pageEl(view.key);
    const file = this.files.get(view.ref.file);
    if (!el || !file) return;
    const state = this.state(view.key);
    state.seen = Date.now();
    const page = await file.doc.getPage(view.ref.page);
    if (generation !== this.generation) return;
    const rotation = (page.rotate + view.turn) % 360;
    const scale = this.scale;
    if (state.scale !== scale || state.rotation !== rotation) {
      const ratio = Math.min((el.ownerDocument.defaultView && el.ownerDocument.defaultView.devicePixelRatio) || 1, 3);
      let k = scale * ratio;
      const pixels = view.size.width * view.size.height * k * k;
      if (pixels > MAX_CANVAS_PIXELS) k *= Math.sqrt(MAX_CANVAS_PIXELS / pixels);
      const viewport = page.getViewport({ scale: k, rotation });
      const canvas = el.ownerDocument.createElement('canvas');
      canvas.className = 'wu-pdf-canvas';
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      state.task?.cancel();
      // Fields the viewer draws as inputs are left off the picture, or they would show twice.
      const task = page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport, annotationMode: this.f.forms ? 2 : 1 });
      state.task = task;
      try {
        await task.promise;
      } finally {
        if (state.task === task) state.task = null;
      }
      if (generation !== this.generation) return;
      const holder = el.querySelector('.wu-pdf-canvas-holder');
      if (!holder) return;
      holder.textContent = '';
      holder.appendChild(canvas);
      state.scale = scale;
      state.rotation = rotation;
      await this.buildText(view, page, rotation, el);
    }
    if (state.widgetsFor !== rotation) {
      state.widgetsFor = rotation;
      await this.buildWidgets(view, page, rotation);
    }
    this.evict();
  }

  /** Lets go of the pictures of pages far from view: a long document must not keep every page in memory. */
  private evict(): void {
    const drawn = Array.from(this.states.entries()).filter(([key, s]) => s.scale && !this.near.has(key));
    const spare = drawn.length + this.near.size - KEEP_RENDERED;
    if (spare <= 0) return;
    drawn
      .sort((a, b) => a[1].seen - b[1].seen)
      .slice(0, spare)
      .forEach(([key, s]) => {
        const el = this.pageEl(key);
        if (el) {
          const holder = el.querySelector('.wu-pdf-canvas-holder');
          const text = el.querySelector('.wu-pdf-text');
          if (holder) holder.textContent = '';
          if (text) text.textContent = '';
        }
        s.scale = 0;
        s.rotation = -1;
        s.spans.clear();
      });
  }

  private async textOf(view: ɵPdfPageView): Promise<{ items: any[]; styles: Record<string, any> }> {
    let text = this.textCache.get(view.key);
    if (!text) {
      const file = this.files.get(view.ref.file);
      if (!file) return { items: [], styles: {} };
      const page = await file.doc.getPage(view.ref.page);
      const content = await page.getTextContent();
      text = { items: content.items.filter((item) => item && typeof item.str === 'string'), styles: content.styles || {} };
      this.textCache.set(view.key, text);
    }
    return text;
  }

  /** The invisible text over the picture: what makes selecting, copying and searching work. */
  private async buildText(view: ɵPdfPageView, page: ɵPdfPage, rotation: number, el: HTMLElement): Promise<void> {
    const layer = el.querySelector<HTMLElement>('.wu-pdf-text');
    if (!layer) return;
    const state = this.state(view.key);
    const generation = this.generation;
    const text = await this.textOf(view);
    if (generation !== this.generation) return;
    const viewport = page.getViewport({ scale: this.scale, rotation });
    const runs = wuPdfTextRuns(text.items, viewport.transform, this.scale, text.styles);
    const doc = el.ownerDocument;
    if (!this.measureCanvas) this.measureCanvas = doc.createElement('canvas').getContext('2d');
    const ctx = this.measureCanvas;
    const fragment = doc.createDocumentFragment();
    state.spans.clear();
    let font = '';
    for (const run of runs) {
      if (!run.str) continue;
      const span = doc.createElement('span');
      span.textContent = run.str;
      const size = Math.max(run.fontSize, 1);
      span.style.left = `${run.left.toFixed(2)}px`;
      span.style.top = `${run.top.toFixed(2)}px`;
      span.style.fontSize = `${size.toFixed(2)}px`;
      span.style.fontFamily = run.fontFamily;
      let stretch = 1;
      if (ctx && run.width > 0 && run.str.trim()) {
        const next = `${size.toFixed(2)}px ${run.fontFamily}`;
        if (next !== font) ctx.font = font = next;
        const natural = ctx.measureText(run.str).width;
        if (natural > 0) stretch = run.width / natural;
      }
      const transforms: string[] = [];
      if (run.angle) transforms.push(`rotate(${run.angle.toFixed(2)}deg)`);
      if (Math.abs(stretch - 1) > 0.005) transforms.push(`scaleX(${stretch.toFixed(4)})`);
      if (transforms.length) span.style.transform = transforms.join(' ');
      state.spans.set(run.item, span);
      fragment.appendChild(span);
      if (run.eol) fragment.appendChild(doc.createElement('br'));
    }
    layer.textContent = '';
    layer.appendChild(fragment);
    this.paintMatches(view.key);
  }

  /** The form fields and links of a page, as things the template can draw. */
  private async buildWidgets(view: ɵPdfPageView, page: ɵPdfPage, rotation: number): Promise<void> {
    if (!this.f.forms && !this.f.links) return;
    const generation = this.generation;
    let annotations: any[];
    try {
      annotations = await page.getAnnotations({ intent: 'display' });
    } catch {
      return;
    }
    if (generation !== this.generation) return;
    const viewport = page.getViewport({ scale: 1, rotation });
    const file = this.files.get(view.ref.file);
    const widgets: ɵPdfWidgetView[] = [];
    for (const a of annotations) {
      if (!a || !a.rect || a.hidden) continue;
      // The viewport's own matrix, applied by hand: pdf.js renamed its helper for this between versions.
      const m = viewport.transform;
      const r = [m[0] * a.rect[0] + m[2] * a.rect[1] + m[4], m[1] * a.rect[0] + m[3] * a.rect[1] + m[5], m[0] * a.rect[2] + m[2] * a.rect[3] + m[4], m[1] * a.rect[2] + m[3] * a.rect[3] + m[5]];
      const box = {
        id: `${view.key}:${a.id}`,
        left: (Math.min(r[0], r[2]) / viewport.width) * 100,
        top: (Math.min(r[1], r[3]) / viewport.height) * 100,
        width: (Math.abs(r[2] - r[0]) / viewport.width) * 100,
        height: (Math.abs(r[3] - r[1]) / viewport.height) * 100,
      };
      if (a.subtype === 'Link' && this.f.links && (a.url || a.dest)) {
        widgets.push({ ...box, kind: 'link', name: '', label: a.url || '', value: null, options: [], readOnly: true, maxLength: null, on: '', url: a.url || null, dest: a.dest || null, fontSize: null });
        continue;
      }
      // Fields are filled in on the document itself; pages added from another file show theirs as a picture.
      if (a.subtype !== 'Widget' || !this.f.forms || view.ref.file !== '' || !file) continue;
      let kind: ɵPdfWidgetView['kind'] | null = null;
      if (a.fieldType === 'Tx') kind = a.multiLine ? 'textarea' : 'text';
      else if (a.fieldType === 'Btn' && a.checkBox) kind = 'checkbox';
      else if (a.fieldType === 'Btn' && a.radioButton) kind = 'radio';
      else if (a.fieldType === 'Ch') kind = a.combo ? 'select' : 'listbox';
      if (!kind) continue;
      const on = kind === 'checkbox' ? a.exportValue || 'Yes' : kind === 'radio' ? a.buttonValue || '' : '';
      const initial = kind === 'checkbox' || kind === 'radio' ? a.fieldValue === on && on !== '' : kind === 'select' || kind === 'listbox' ? (Array.isArray(a.fieldValue) ? a.fieldValue[0] : a.fieldValue) || '' : a.fieldValue || '';
      const stored = file.doc.annotationStorage.getValue(a.id, { value: initial });
      const value = this.formValues.has(a.id) ? this.formValues.get(a.id) : stored && stored.value !== undefined ? stored.value : initial;
      this.formValues.set(a.id, value);
      this.fieldNames.set(a.id, a.fieldName || a.id);
      widgets.push({
        ...box,
        id: a.id,
        kind,
        name: a.fieldName || a.id,
        label: a.alternativeText || a.fieldName || this.t.field,
        value,
        options: (a.options || []).map((o: any) => ({ value: String(o.exportValue ?? o.displayValue ?? ''), label: String(o.displayValue ?? o.exportValue ?? '') })),
        readOnly: !!a.readOnly,
        maxLength: a.maxLen || null,
        on,
        url: null,
        dest: null,
        fontSize: a.defaultAppearanceData && a.defaultAppearanceData.fontSize ? a.defaultAppearanceData.fontSize : null,
      });
    }
    const current = this.viewOf(view.key);
    if (current) current.widgets = widgets.length ? widgets : EMPTY_WIDGETS;
    this.zone.run(() => this.cdr.markForCheck());
  }

  // ---------- form fields ----------

  fieldInput(w: ɵPdfWidgetView, event: Event): void {
    const el = event.target as HTMLInputElement & HTMLSelectElement;
    let value: any;
    if (w.kind === 'checkbox') value = el.checked;
    else if (w.kind === 'radio') value = true;
    else value = el.value;
    const main = this.files.get('');
    if (!main) return;
    const storage = main.doc.annotationStorage;
    if (w.kind === 'radio') {
      // The other buttons of the group go off, on whichever page they are.
      const siblings = (this.fieldObjects && this.fieldObjects.get(w.name)) || [];
      for (const s of siblings) {
        if (s && s.id && s.id !== w.id && !s.kidIds) {
          storage.setValue(s.id, { value: false });
          this.formValues.set(s.id, false);
        }
      }
      for (const v of this.views) for (const other of v.widgets) if (other.kind === 'radio' && other.name === w.name) other.value = other.id === w.id;
    }
    w.value = value;
    this.formValues.set(w.id, value);
    storage.setValue(w.id, { value });
    this.formsDirty = true;
    this.setDirty();
    // A radio group's value is the chosen button's name; a checkbox is true or false.
    this.onFormChange.emit({ name: w.name, value: w.kind === 'radio' ? w.on : value, values: this.getFormValues() });
  }

  /** The values of the fields filled in so far (and of the fields on pages already shown), by field name. */
  getFormValues(): Record<string, unknown> {
    const values: Record<string, unknown> = {};
    for (const v of this.views) {
      for (const w of v.widgets) {
        if (w.kind === 'link') continue;
        if (w.kind === 'radio') {
          if (w.value) values[w.name] = w.on;
          else if (!(w.name in values)) values[w.name] = null;
        } else values[w.name] = w.value;
      }
    }
    return values;
  }

  followLink(w: ɵPdfWidgetView, event: Event): void {
    if (w.url) return;
    event.preventDefault();
    void this.goToDestination(w.dest);
  }

  private async goToDestination(dest: any): Promise<void> {
    const main = this.files.get('');
    if (!main || !dest) return;
    try {
      const explicit = typeof dest === 'string' ? await main.doc.getDestination(dest) : dest;
      if (!Array.isArray(explicit)) return;
      const target = explicit[0];
      const index = typeof target === 'number' ? target : await main.doc.getPageIndex(target);
      const position = this.pages.findIndex((p) => p.file === '' && p.page === index + 1);
      if (position >= 0) this.goToPage(position + 1);
    } catch {
      /* A destination the file does not have: nothing to go to. */
    }
  }

  // ---------- moving around ----------

  /** Scrolls to a page, from 1. */
  goToPage(n: number): void {
    const target = Math.min(Math.max(Math.round(n) || 1, 1), Math.max(this.pageCount, 1));
    this.scrollToPage(target);
    this.setPage(target);
  }
  previousPage(): void {
    this.goToPage(this.page - 1);
  }
  nextPage(): void {
    this.goToPage(this.page + 1);
  }
  pageInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.goToPage(Number(input.value));
    input.value = String(this.page);
  }

  private scrollToPage(n: number): void {
    const scroller = this.scrollerRef?.nativeElement;
    const view = this.views[n - 1];
    if (!scroller || !view) {
      this.pendingPage = n;
      return;
    }
    const el = this.pageEl(view.key);
    if (el) scroller.scrollTop = Math.max(el.offsetTop - GAP / 2, 0);
  }

  private setPage(n: number): void {
    this.pageShown = n;
    if (n === this.page) return;
    this.page = n;
    this.pageChange.emit(n);
    this.cdr.markForCheck();
  }

  /** The page most of the middle of the viewer shows. */
  private trackPage(): void {
    const scroller = this.scrollerRef?.nativeElement;
    if (!scroller || this.status !== 'ready') return;
    const line = scroller.scrollTop + scroller.clientHeight * 0.4;
    const pages = scroller.querySelectorAll<HTMLElement>('.wu-pdf-page');
    let current = pages.length ? 1 : 0;
    for (let i = 0; i < pages.length; i++) {
      if (pages[i].offsetTop <= line) current = i + 1;
      else break;
    }
    if (current && current !== this.page) this.zone.run(() => this.setPage(current));
  }

  // ---------- zoom and rotation ----------

  zoomIn(): void {
    this.setZoom(wuPdfZoomStep(this.zoomValue, 1));
  }
  zoomOut(): void {
    this.setZoom(wuPdfZoomStep(this.zoomValue, -1));
  }
  zoomPick(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'custom') return;
    this.setZoom(value === 'auto' || value === 'page-width' || value === 'page-fit' ? value : Number(value));
  }
  /** Sets the zoom: a number (1 = 100%) or `'auto'`, `'page-width'`, `'page-fit'`. */
  setZoom(zoom: WuPdfZoom): void {
    const next = typeof zoom === 'number' ? Math.round(zoom * 100) / 100 : zoom;
    if (next === this.zoom) return;
    this.zoom = next;
    this.zoomChange.emit(next);
    this.applyZoom();
  }

  /** Turns every page a quarter clockwise on screen (`-1` the other way). The file is not changed. */
  rotate(direction: 1 | -1 = 1): void {
    this._rotation = (this._rotation + direction * 90 + 360) % 360;
    this.rotationChange.emit(this._rotation);
    this.rebuildViews();
    this.applyZoom();
    this.cdr.markForCheck();
  }

  private applyZoom(keepPlace = true): void {
    const scroller = this.scrollerRef?.nativeElement;
    const view = this.views[this.page - 1] || this.views[0];
    const box = scroller ? { width: scroller.clientWidth, height: scroller.clientHeight } : { width: 0, height: 0 };
    const value = wuPdfResolveZoom(this.zoom, view ? view.size : FALLBACK_SIZE, box, GAP);
    const scale = value * WU_PDF_PX_PER_POINT;
    this.zoomValue = value;
    if (scale === this.scale) {
      this.cdr.markForCheck();
      return;
    }
    // Stay on the same spot of the same page.
    const el = keepPlace && scroller && view ? this.pageEl(view.key) : null;
    const offset = el && scroller ? (scroller.scrollTop - el.offsetTop) / (el.offsetHeight || 1) : 0;
    this.scale = scale;
    this.rebuildViews();
    if (el && view) this.pendingPlace = { key: view.key, offset };
    this.cdr.markForCheck();
    this.generation++;
    this.rendering = false;
    this.queue = [];
    const order = this.views.filter((v) => this.near.has(v.key)).sort((a, b) => Math.abs(a.number - this.page) - Math.abs(b.number - this.page));
    for (const v of order) this.enqueue(v.key);
  }

  private onResize(): void {
    const root = this.rootRef.nativeElement;
    const narrow = root.clientWidth > 0 && root.clientWidth < 640;
    const changed = narrow !== this.narrow;
    if (changed) this.narrow = narrow;
    if (this.status === 'ready' && typeof this.zoom !== 'number') this.zone.run(() => this.applyZoom());
    else if (changed) this.zone.run(() => this.cdr.markForCheck());
  }

  /** The wheel over a bar too narrow for its buttons scrolls the bar sideways (a mouse has no other way to). */
  barWheel(event: WheelEvent): void {
    const bar = event.currentTarget as HTMLElement;
    if (event.ctrlKey || !event.deltaY || event.deltaX || bar.scrollWidth <= bar.clientWidth + 1) return;
    const before = bar.scrollLeft;
    bar.scrollLeft += event.deltaY;
    // At either end the wheel goes on to the page.
    if (bar.scrollLeft !== before) event.preventDefault();
  }

  toggleFullscreen(): void {
    const root = this.rootRef.nativeElement;
    const doc = root.ownerDocument;
    if (doc.fullscreenElement === root) void doc.exitFullscreen();
    else if (root.requestFullscreen) void root.requestFullscreen().catch(() => undefined);
  }

  // ---------- sidebar ----------

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    this.sidebarVisibleChange.emit(this.sidebarOpen);
    this.freshThumbs();
    if (this.sidebarOpen && this.sidebarTab === 'outline') void this.loadOutline();
    // The pages get narrower or wider with the panel.
    Promise.resolve().then(() => this.onResize());
  }

  showTab(tab: 'thumbnails' | 'outline'): void {
    this.sidebarTab = tab;
    this.freshThumbs();
    if (tab === 'outline') void this.loadOutline();
  }

  /** The list of small pages is built anew each time it shows: its pictures have to be drawn again. */
  private freshThumbs(): void {
    this.states.forEach((state) => (state.thumbFor = ''));
    this.observeDirty = true;
  }

  private async loadOutline(): Promise<void> {
    const main = this.files.get('');
    if (this.outline || !main) return;
    const convert = (items: any[]): ɵPdfOutlineNode[] => (items || []).map((i) => ({ title: i.title || '', dest: i.dest || null, url: i.url || null, items: convert(i.items), open: false }));
    try {
      const outline = await main.doc.getOutline();
      if (this.files.get('') !== main) return;
      this.outline = convert(outline || []);
    } catch {
      this.outline = [];
    }
    this.cdr.markForCheck();
  }

  openOutline(node: ɵPdfOutlineNode, event: Event): void {
    if (node.url) return;
    event.preventDefault();
    void this.goToDestination(node.dest);
  }

  private async renderThumb(key: string): Promise<void> {
    const view = this.viewOf(key);
    const file = view && this.files.get(view.ref.file);
    const canvas = this.rootRef.nativeElement.querySelector<HTMLCanvasElement>(`canvas[data-thumb="${key}"]`);
    if (!view || !file || !canvas) return;
    const state = this.state(key);
    const stamp = `${view.turn}`;
    if (state.thumbFor === stamp) return;
    state.thumbFor = stamp;
    const generation = this.generation;
    try {
      const page = await file.doc.getPage(view.ref.page);
      if (generation !== this.generation) return;
      const ratio = Math.min((canvas.ownerDocument.defaultView && canvas.ownerDocument.defaultView.devicePixelRatio) || 1, 2);
      const viewport = page.getViewport({ scale: (THUMB_WIDTH * ratio) / view.size.width, rotation: (page.rotate + view.turn) % 360 });
      const buffer = canvas.ownerDocument.createElement('canvas');
      buffer.width = Math.max(1, Math.floor(viewport.width));
      buffer.height = Math.max(1, Math.floor(viewport.height));
      await page.render({ canvas: buffer, canvasContext: buffer.getContext('2d'), viewport, annotationMode: 1 }).promise;
      canvas.width = buffer.width;
      canvas.height = buffer.height;
      (canvas.getContext('2d') as CanvasRenderingContext2D).drawImage(buffer, 0, 0);
    } catch {
      state.thumbFor = '';
    }
  }

  // ---------- organising pages ----------

  movePage(from: number, to: number): void {
    this.setPages(wuPdfMovePage(this.pages, from, to));
  }
  /** Turns one page in the file by a quarter (`-1` anticlockwise). Saved with the document; needs `pdfLib`. */
  rotatePage(index: number, direction: 1 | -1 = 1): void {
    this.setPages(wuPdfRotatePages(this.pages, [index], direction * 90));
  }
  removePage(index: number): void {
    const next = wuPdfRemovePages(this.pages, [index]);
    if (next === this.pages) return;
    const gone = this.pages[index];
    // What was drawn on a removed page goes with it.
    const annotations = this.list.filter((a) => pageKey(a) !== pageKey(gone));
    this.setPages(next, annotations);
  }

  /** Adds the pages of another PDF after position `after` (from 1; default: after the last page). */
  async addPages(source: Blob | ArrayBuffer | Uint8Array, after?: number): Promise<void> {
    if (this.status !== 'ready') return;
    const id = `file-${++this.fileCounter}`;
    try {
      const file = await this.engine.open(source, {}, id);
      const first = await file.doc.getPage(1);
      const size = this.sizeOfPage(first);
      this.files.set(id, file);
      this.sizes.set(id, Array.from({ length: file.doc.numPages }, () => size));
      const at = after === undefined ? this.pages.length : after;
      this.setPages(wuPdfInsertPages(this.pages, at, wuPdfInitialPages(file.doc.numPages, id)));
      void this.loadSizes(id, file, this.loadToken);
    } catch (error) {
      this.fail('file', error);
    }
  }

  pickPages(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    input.value = '';
    if (file) void this.addPages(file, this.page);
  }

  private setPages(pages: WuPdfPageRef[], annotations: WuPdfAnnotation[] = this.list): void {
    if (pages === this.pages && annotations === this.list) return;
    this.finishEditing();
    const listChanged = annotations !== this.list;
    this.pages = pages;
    this.list = annotations;
    this.history.push({ annotations, pages });
    this.rebuildViews();
    this.refreshAnnotations();
    this.applyZoom(false);
    this.setDirty();
    this.pagesChange.emit(pages);
    if (listChanged) this.emitAnnotations();
    this.cdr.markForCheck();
  }

  thumbDragStart(index: number, event: DragEvent): void {
    this.dragIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }
  thumbDragOver(event: DragEvent): void {
    if (this.dragIndex >= 0) event.preventDefault();
  }
  thumbDrop(index: number, event: DragEvent): void {
    if (this.dragIndex < 0) return;
    event.preventDefault();
    const from = this.dragIndex;
    this.dragIndex = -1;
    if (from !== index) this.movePage(from, index);
  }

  // ---------- find ----------

  toggleFind(): void {
    this.findOpen = !this.findOpen;
    this.menu = null;
    if (!this.findOpen) this.clearFind();
    else setTimeout(() => this.rootRef.nativeElement.querySelector<HTMLInputElement>('.wu-pdf-find-input')?.focus());
  }

  findInput(event: Event): void {
    this.findQuery = (event.target as HTMLInputElement).value;
    clearTimeout(this.findTimer);
    this.findTimer = setTimeout(() => void this.find(this.findQuery), 250);
  }

  toggleMatchCase(event: Event): void {
    this.findMatchCase = (event.target as HTMLInputElement).checked;
    void this.find(this.findQuery);
  }

  /** Searches the document and marks every match. Resolves with how many there are. */
  async find(query: string, matchCase = this.findMatchCase): Promise<number> {
    const token = ++this.findToken;
    this.findQuery = query;
    this.findMatchCase = matchCase;
    const found = new Map<string, WuPdfTextMatch[]>();
    const list: Array<{ key: string; index: number }> = [];
    if (query.trim() && this.status === 'ready') {
      for (const view of this.views) {
        const text = await this.textOf(view);
        if (token !== this.findToken) return this.findTotal;
        const matches = wuPdfFindText(text.items, query, matchCase);
        if (!matches.length) continue;
        found.set(view.key, matches);
        matches.forEach((_, index) => list.push({ key: view.key, index }));
      }
    }
    const touched = new Set([...Array.from(this.matches.keys()), ...Array.from(found.keys())]);
    this.matches.clear();
    found.forEach((value, key) => this.matches.set(key, value));
    this.matchList = list;
    this.findTotal = list.length;
    // Start at the first match on or after the page in view.
    const start = list.findIndex((m) => (this.viewOf(m.key) || { number: 0 }).number >= this.page);
    this.findIndex = list.length ? Math.max(start, 0) : -1;
    touched.forEach((key) => this.paintMatches(key));
    this.showMatch();
    this.cdr.markForCheck();
    return list.length;
  }

  findNext(): void {
    if (!this.findTotal) return;
    this.stepMatch(1);
  }
  findPrevious(): void {
    if (!this.findTotal) return;
    this.stepMatch(-1);
  }
  findKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.shiftKey) this.findPrevious();
      else this.findNext();
    }
  }

  private stepMatch(direction: 1 | -1): void {
    const before = this.matchList[this.findIndex];
    this.findIndex = (this.findIndex + direction + this.findTotal) % this.findTotal;
    const after = this.matchList[this.findIndex];
    if (before) this.paintMatches(before.key);
    if (after && (!before || after.key !== before.key)) this.paintMatches(after.key);
    this.showMatch();
  }

  private clearFind(): void {
    this.findToken++;
    this.findQuery = '';
    const keys = Array.from(this.matches.keys());
    this.matches.clear();
    this.matchList = [];
    this.findTotal = 0;
    this.findIndex = -1;
    keys.forEach((key) => this.paintMatches(key));
  }

  /** Brings the current match into view; a page not drawn yet is scrolled to and marked once it is. */
  private showMatch(): void {
    const match = this.matchList[this.findIndex];
    const scroller = this.scrollerRef?.nativeElement;
    if (!match || !scroller) return;
    const el = this.pageEl(match.key);
    const mark = el && el.querySelector<HTMLElement>('.wu-pdf-hit-current');
    if (mark) {
      const r = mark.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      if (r.top < s.top + 40 || r.bottom > s.bottom - 40) scroller.scrollTop += r.top - s.top - scroller.clientHeight / 3;
      if (r.left < s.left || r.right > s.right) scroller.scrollLeft += r.left - s.left - scroller.clientWidth / 3;
    } else {
      const view = this.viewOf(match.key);
      if (view) this.scrollToPage(view.number);
    }
  }

  /** Marks the matches in the text of a page that is drawn. */
  private paintMatches(key: string): void {
    const state = this.states.get(key);
    const text = this.textCache.get(key);
    if (!state || !text || !state.spans.size) return;
    const matches = this.matches.get(key) || [];
    const current = this.matchList[this.findIndex];
    const currentIndex = current && current.key === key ? current.index : -1;
    state.spans.forEach((span, item) => {
      const str = text.items[item] ? String(text.items[item].str) : '';
      const ranges = matches.length ? wuPdfMatchRanges(matches, item, str.length) : [];
      if (!ranges.length) {
        if (span.childElementCount) span.textContent = str;
        return;
      }
      const doc = span.ownerDocument;
      span.textContent = '';
      let at = 0;
      for (const r of ranges) {
        if (r.start > at) span.appendChild(doc.createTextNode(str.slice(at, r.start)));
        const mark = doc.createElement('mark');
        mark.className = r.match === currentIndex ? 'wu-pdf-hit wu-pdf-hit-current' : 'wu-pdf-hit';
        mark.textContent = str.slice(r.start, r.end);
        span.appendChild(mark);
        at = r.end;
      }
      if (at < str.length) span.appendChild(doc.createTextNode(str.slice(at)));
    });
  }

  // ---------- annotations: state ----------

  private nextId(): string {
    return `${this.uid}-${Date.now().toString(36)}-${++this.annCounter}`;
  }

  /** A value from the app replaces what is there and starts a new undo history. */
  private adoptAnnotations(annotations: WuPdfAnnotation[]): void {
    this.list = annotations.slice();
    this.emitted = this.annotations;
    this.selectedId = this.editingId = this.inkId = null;
    this.history.reset({ annotations: this.list, pages: this.pages });
    this.saved = this.history.current;
    this.list.forEach((a) => a.type === 'text' && this.measure.add(a.id));
    this.refreshAnnotations();
    this.setDirty();
  }

  private emitAnnotations(): void {
    this.emitted = this.list;
    this.annotations = this.list;
    this.annotationsChange.emit(this.list);
  }

  /** A finished change: shown, remembered for undo and handed to the app. */
  private commit(list: WuPdfAnnotation[], record = true): void {
    this.list = list;
    if (record) this.history.push({ annotations: list, pages: this.pages });
    else this.history.amend({ annotations: list, pages: this.pages });
    this.refreshAnnotations();
    this.setDirty();
    this.emitAnnotations();
    this.cdr.markForCheck();
  }

  private replace(next: WuPdfAnnotation): WuPdfAnnotation[] {
    return this.list.map((a) => (a.id === next.id ? next : a));
  }

  private setDirty(): void {
    const current = this.history.current;
    const dirty = this.status === 'ready' && (this.formsDirty || current.annotations !== this.saved.annotations || current.pages !== this.saved.pages);
    if (dirty === this.dirty) return;
    this.dirty = dirty;
    this.onDirtyChange.emit(dirty);
  }

  /** True while something waits to be saved. */
  get hasChanges(): boolean {
    return this.dirty;
  }

  /** Treats what is on screen as saved (after the app stored the annotations itself, say). */
  markSaved(): void {
    this.saved = this.history.current;
    this.formsDirty = false;
    this.setDirty();
    this.cdr.markForCheck();
  }

  private pageSize(a: { file?: string; page: number }): WuPdfSize {
    const sizes = this.sizes.get(a.file || '');
    return (sizes && sizes[a.page - 1]) || FALLBACK_SIZE;
  }

  /** Builds what the template draws for each page. */
  private refreshAnnotations(): void {
    const byPage = new Map<string, ɵPdfAnnView[]>();
    for (const a of this.list) {
      const key = pageKey(a);
      const size = this.pageSize(a);
      let group = byPage.get(key);
      if (!group) byPage.set(key, (group = []));
      group.push(this.annView(a, size));
    }
    for (const v of this.views) v.anns = byPage.get(v.key) || EMPTY_ANNS;
  }

  private annView(a: WuPdfAnnotation, page: WuPdfSize): ɵPdfAnnView {
    const view: ɵPdfAnnView = {
      a,
      id: a.id,
      left: (a.x / page.width) * 100,
      top: (a.y / page.height) * 100,
      width: (a.width / page.width) * 100,
      height: (a.height / page.height) * 100,
      transform: null,
      opacity: a.opacity === undefined || a.opacity === null ? null : a.opacity,
      label: '',
      viewBox: null,
      paths: [],
      rects: [],
      line: null,
      head: null,
      hit: 0,
      half: 0,
      ends: null,
      boxWidth: a.width,
      boxHeight: a.height,
      padding: 0,
      border: null,
    };
    let what = this.toolLabel(a.type === 'ink' ? 'draw' : a.type);
    // Thin things get room around them, so a flat line still has a box to be drawn in.
    const padded = (pad: number) => {
      view.left = ((a.x - pad) / page.width) * 100;
      view.top = ((a.y - pad) / page.height) * 100;
      view.width = ((a.width + pad * 2) / page.width) * 100;
      view.height = ((a.height + pad * 2) / page.height) * 100;
      view.viewBox = `${-pad} ${-pad} ${a.width + pad * 2} ${a.height + pad * 2}`;
    };
    if (a.type === 'image') {
      if (a.rotation) view.transform = `rotate(${a.rotation}deg)`;
      if (a.label) what = a.label;
    } else if (a.type === 'text') {
      view.height = null;
      view.padding = wuPdfTextPadding(a);
      const border = wuPdfTextBorder(a);
      view.border = border ? `${border * this.scale}px solid ${a.borderColor}` : null;
      what = a.text.split('\n')[0].slice(0, 40) || what;
    } else if (a.type === 'ink') {
      padded(a.lineWidth / 2 + 1);
      view.paths = wuPdfInkPoints(a).map((s) => {
        let d = `M${wuPdfRound(s[0] - a.x)} ${wuPdfRound(s[1] - a.y)}`;
        if (s.length === 2) d += 'l0.01 0';
        for (let i = 2; i < s.length; i += 2) d += `L${wuPdfRound(s[i] - a.x)} ${wuPdfRound(s[i + 1] - a.y)}`;
        return d;
      });
    } else if (a.type === 'highlight') {
      view.viewBox = `0 0 ${Math.max(a.width, 0.01)} ${Math.max(a.height, 0.01)}`;
      view.rects = wuPdfHighlightRects(a).map((r) => ({ x: r.x - a.x, y: r.y - a.y, width: r.width, height: r.height }));
      view.opacity = a.opacity === undefined || a.opacity === null ? 0.35 : a.opacity;
    } else if (a.type === 'rect' || a.type === 'ellipse') {
      view.viewBox = `0 0 ${Math.max(a.width, 0.01)} ${Math.max(a.height, 0.01)}`;
      view.half = a.lineWidth / 2;
    } else if (a.type === 'line' || a.type === 'arrow') {
      const pad = a.lineWidth * 2 + 2;
      padded(pad);
      const [x1, y1, x2, y2] = wuPdfLineEnds(a);
      const across = (v: number, size: number) => ((v + pad) / (size + pad * 2)) * 100;
      view.ends = [across(x1 - a.x, a.width), across(y1 - a.y, a.height), across(x2 - a.x, a.width), across(y2 - a.y, a.height)];
      view.line = [x1 - a.x, y1 - a.y, x2 - a.x, y2 - a.y];
      view.hit = Math.max(a.lineWidth, 12 / this.scale);
      if (a.type === 'arrow') {
        const head = wuPdfArrowHead(x1, y1, x2, y2, a.lineWidth);
        view.line = [x1 - a.x, y1 - a.y, head.base[0] - a.x, head.base[1] - a.y];
        view.head = [head.tip, head.left, head.right].map((p) => `${wuPdfRound(p[0] - a.x)},${wuPdfRound(p[1] - a.y)}`).join(' ');
      }
    }
    view.label = fill(this.t.annotationOn, what, this.positionOf(a) || a.page);
    return view;
  }

  /** Where the annotation's page is in the document now, from 1. */
  private positionOf(a: { file?: string; page: number }): number {
    const key = pageKey(a);
    const view = this.views.find((v) => v.key === key);
    return view ? view.number : 0;
  }

  /** Text boxes take the height of their text; this copies it back into the annotation. */
  private measureTexts(): void {
    const root = this.rootRef.nativeElement;
    let list = this.list;
    this.measure.forEach((id) => {
      const a = list.find((x) => x.id === id);
      const el = root.querySelector<HTMLElement>(`[data-ann="${id}"]`);
      if (!a || a.type !== 'text' || !el) return;
      const view = el.ownerDocument.defaultView;
      const px = view ? parseFloat(view.getComputedStyle(el).height) : el.offsetHeight;
      if (!px || !Number.isFinite(px)) return;
      const height = wuPdfRound(px / this.scale);
      if (Math.abs(height - a.height) < 0.4) return;
      const next = wuPdfClamp({ ...a, height }, this.pageSize(a));
      list = list.map((x) => (x.id === id ? next : x));
    });
    this.measure.clear();
    if (list === this.list) return;
    this.list = list;
    this.refreshAnnotations();
    // While a box is typed in or dragged, the change in progress is recorded when it ends.
    const busy = !!this.editingId || !!this.gesture;
    if (!busy) {
      // A measured height is not a step to undo.
      const wasSaved = this.history.current === this.saved;
      this.history.amend({ annotations: list, pages: this.pages });
      if (wasSaved) this.saved = this.history.current;
    }
    Promise.resolve().then(() => {
      if (!busy) this.emitAnnotations();
      this.cdr.markForCheck();
    });
  }

  private remeasureTexts(): void {
    this.list.forEach((a) => a.type === 'text' && this.measure.add(a.id));
    this.cdr.markForCheck();
  }

  // ---------- annotations: what people do ----------

  /** Picks a tool up: `'select'`, `'text'`, `'draw'`, `'highlight'`, `'rect'`, `'ellipse'`, `'line'`, `'arrow'`. */
  setTool(tool: WuPdfTool): void {
    this.switchTool(tool, true);
  }

  private switchTool(tool: WuPdfTool, emit: boolean): void {
    this.finishEditing();
    this.inkId = null;
    this.menu = null;
    if (tool !== 'select') this.select(null);
    if (tool === this.tool) return;
    this.tool = tool;
    if (emit) this.toolChange.emit(tool);
    this.cdr.markForCheck();
  }

  toggleMenu(menu: 'stamps' | 'shapes' | 'signature' | 'more'): void {
    this.menu = this.menu === menu ? null : menu;
    if (this.menu) this.holdFocus();
  }

  /**
   * Safari does not focus a button that is clicked. Without focus inside the viewer its keys (Escape, Delete, the
   * arrows) would go nowhere, so the viewer itself takes focus when nothing inside it has it.
   */
  private holdFocus(): void {
    const root = this.rootRef.nativeElement;
    if (!root.contains(root.ownerDocument.activeElement)) root.focus({ preventScroll: true });
  }

  /** Selects an annotation by id (`null`: nothing). */
  select(id: string | null): void {
    if (id === this.selectedId) return;
    this.selectedId = id;
    this.inkId = null;
    this.onSelect.emit(this.selected);
    this.cdr.markForCheck();
  }

  /** Adds an annotation and returns it as kept (given an id, moved onto its page). */
  addAnnotation(annotation: WuPdfNewAnnotation): WuPdfAnnotation {
    const a = { ...annotation, id: annotation.id || this.nextId() } as WuPdfAnnotation;
    const next = a.type === 'image' ? wuPdfClamp(a, this.pageSize(a), a.rotation || 0) : wuPdfClamp(a, this.pageSize(a));
    if (next.type === 'text') this.measure.add(next.id);
    this.commit([...this.list, next]);
    return next;
  }

  /** Removes an annotation by id (default: the selected one). */
  removeAnnotation(id: string | null = this.selectedId): void {
    if (!id || !this.list.some((a) => a.id === id)) return;
    if (this.editingId === id) this.editingId = null;
    if (this.selectedId === id) this.select(null);
    this.commit(this.list.filter((a) => a.id !== id));
  }

  /** Removes everything drawn over the pages. */
  clearAnnotations(): void {
    if (!this.list.length) return;
    this.finishEditing();
    this.select(null);
    this.commit([]);
  }

  undo(): void {
    this.finishEditing();
    this.restore(this.history.undo());
  }
  redo(): void {
    this.finishEditing();
    this.restore(this.history.redo());
  }

  private restore(state: Snapshot | null): void {
    if (!state) return;
    const pagesChanged = state.pages !== this.pages;
    this.list = state.annotations;
    this.pages = state.pages;
    if (this.selectedId && !this.list.some((a) => a.id === this.selectedId)) this.select(null);
    this.inkId = null;
    if (pagesChanged) {
      this.rebuildViews();
      this.pagesChange.emit(this.pages);
    }
    this.refreshAnnotations();
    if (pagesChanged) this.applyZoom(false);
    this.setDirty();
    this.emitAnnotations();
    this.cdr.markForCheck();
  }

  /** Where the middle of what is visible of a page is, in points: where new stamps land. */
  private centreOf(view: ɵPdfPageView): [number, number] {
    const el = this.pageEl(view.key);
    const scroller = this.scrollerRef?.nativeElement;
    if (!el || !scroller) return [view.base.width / 2, view.base.height / 2];
    const r = el.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    const x = (Math.max(r.left, s.left) + Math.min(r.right, s.right)) / 2;
    const y = (Math.max(r.top, s.top) + Math.min(r.bottom, s.bottom)) / 2;
    return this.pointAt(view, x, y);
  }

  /** A point of the screen as points on a page. */
  private pointAt(view: ɵPdfPageView, clientX: number, clientY: number): [number, number] {
    const el = this.pageEl(view.key);
    if (!el) return [0, 0];
    const r = el.getBoundingClientRect();
    const [a, b] = wuPdfFromView((clientX - r.left) / (r.width || 1), (clientY - r.top) / (r.height || 1), view.turn);
    return [wuPdfRound(Math.min(Math.max(a, 0), 1) * view.base.width), wuPdfRound(Math.min(Math.max(b, 0), 1) * view.base.height)];
  }

  private currentView(): ɵPdfPageView | undefined {
    return this.views[this.page - 1] || this.views[0];
  }

  /**
   * Puts a stamp on a page and selects it. Without a place it lands in the middle of what is visible of the
   * current page. `x` / `y` are the top-left corner in points.
   */
  async addStamp(stamp: WuPdfStamp, at: { page?: number; x?: number; y?: number } = {}): Promise<WuPdfAnnotation | null> {
    const view = (at.page ? this.views[at.page - 1] : undefined) || this.currentView();
    if (!view || this.status !== 'ready') return null;
    this.menu = null;
    const page = view.base;
    const base = { page: view.ref.page, file: view.ref.file || undefined, opacity: stamp.opacity, data: stamp.data === undefined ? stamp.id : stamp.data };
    let width: number;
    let height: number;
    let draft: any;
    if (stamp.image) {
      let ratio = 0.5;
      try {
        const img = await ɵloadImage(stamp.image);
        if (img.naturalWidth && img.naturalHeight) ratio = img.naturalHeight / img.naturalWidth;
      } catch (error) {
        this.fail('file', error);
        return null;
      }
      width = stamp.width || (stamp.height ? stamp.height / ratio : Math.min(140, page.width / 2));
      height = stamp.height || width * ratio;
      draft = { ...base, type: 'image', src: stamp.image, label: stamp.label };
    } else {
      const text = stamp.text === undefined ? stamp.label : stamp.text;
      const fontSize = stamp.fontSize || this.defaults.fontSize;
      const lines = text.split('\n');
      const padding = wuPdfTextPadding(stamp) + wuPdfTextBorder(stamp);
      // A first guess; the box takes the real height of its text once it is on screen.
      width = stamp.width || Math.min(Math.max(...lines.map((l) => l.length)) * fontSize * 0.5 + padding * 2 + 8, page.width);
      height = stamp.height || lines.length * fontSize * 1.3 + padding * 2;
      draft = {
        ...base,
        type: 'text',
        text,
        fontSize,
        color: stamp.color || this.defaults.color,
        bold: stamp.bold,
        align: stamp.align,
        borderColor: stamp.borderColor,
        borderWidth: stamp.borderWidth,
        background: stamp.background,
        padding: stamp.padding,
        radius: stamp.radius,
      };
    }
    const [cx, cy] = at.x === undefined || at.y === undefined ? this.centreOf(view) : [at.x + width / 2, at.y + height / 2];
    const added = this.addAnnotation({ ...draft, x: cx - width / 2, y: cy - height / 2, width, height });
    this.switchTool('select', true);
    this.select(added.id);
    this.holdFocus();
    return added;
  }

  pickImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    ɵreadAsDataUrl(file).then(
      (src) => void this.addStamp({ label: file.name, image: src }),
      (error) => this.fail('file', error)
    );
  }

  /** Places what was signed in the box, cut down to the ink. */
  async useSignature(): Promise<void> {
    const drawn = this.pad ? this.pad.toDataURL() : null;
    if (!drawn) return;
    this.menu = null;
    try {
      const cut = await ɵtrimImage(drawn);
      const width = Math.min(160, cut.width * 0.6);
      await this.addStamp({ label: this.t.signature, image: cut.src, width });
    } catch (error) {
      this.fail('file', error);
    }
  }

  // ---------- pointer ----------

  /** A press on a page: clears the selection, or starts a highlight. */
  pageDown(event: PointerEvent, view: ɵPdfPageView): void {
    if (!this.canEdit || event.button !== 0) return;
    const target = event.target as HTMLElement;
    // A press that arrives before the page has been redrawn for the tool just picked misses the drawing layer:
    // it is handled as if it had landed there.
    if (this.capture) return this.layerDown(event, view);
    if (target.closest('.wu-pdf-annot, .wu-pdf-select, .wu-pdf-widget')) return;
    if (this.tool === 'select') {
      this.finishEditing();
      this.select(null);
      return;
    }
    if (this.tool !== 'highlight') return;
    if (target.closest('.wu-pdf-text span')) {
      // Over text: let the browser select, then mark what was selected.
      const up = () => {
        target.ownerDocument.removeEventListener('pointerup', up);
        this.zone.run(() => this.highlightSelection(view));
      };
      target.ownerDocument.addEventListener('pointerup', up);
      return;
    }
    event.preventDefault();
    this.begin(event, { kind: 'shape', view, start: null });
  }

  /** A press on the drawing layer while a tool that draws is in hand. */
  layerDown(event: PointerEvent, view: ɵPdfPageView): void {
    if (!this.capture || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (this.tool === 'text') {
      const [x, y] = this.pointAt(view, event.clientX, event.clientY);
      this.finishEditing();
      const width = Math.max(Math.min(220, view.base.width - x), 40);
      const box: WuPdfTextAnnotation = { id: this.nextId(), type: 'text', page: view.ref.page, file: view.ref.file || undefined, x, y, width, height: this.defaults.fontSize * 1.3, text: '', fontSize: this.defaults.fontSize, color: this.defaults.color };
      // The empty box is shown but not recorded: it becomes a step of the history once something is typed.
      this.list = [...this.list, wuPdfClamp(box, view.base)];
      this.refreshAnnotations();
      this.editText(box.id, true);
      return;
    }
    this.begin(event, { kind: this.tool === 'draw' ? 'draw' : 'shape', view, start: null });
  }

  annDown(event: PointerEvent, view: ɵPdfPageView, a: ɵPdfAnnView): void {
    if (!this.canEdit || this.tool !== 'select' || event.button !== 0 || this.editingId === a.id) return;
    event.stopPropagation();
    event.preventDefault();
    this.finishEditing();
    this.select(a.id);
    (event.currentTarget as HTMLElement).focus({ preventScroll: true });
    this.begin(event, { kind: 'move', view, start: a.a });
  }

  handleDown(event: PointerEvent, view: ɵPdfPageView, a: ɵPdfAnnView, handle: WuPdfHandle | 'rotate' | 'end1' | 'end2'): void {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    if (handle === 'rotate') this.begin(event, { kind: 'rotate', view, start: a.a });
    else if (handle === 'end1' || handle === 'end2') this.begin(event, { kind: 'end', view, start: a.a, end: handle === 'end1' ? 1 : 2 });
    else this.begin(event, { kind: 'resize', view, start: a.a, handle });
  }

  private begin(event: PointerEvent, g: Pick<Gesture, 'kind' | 'view' | 'start'> & Partial<Gesture>): void {
    const [x, y] = this.pointAt(g.view, event.clientX, event.clientY);
    const gesture: Gesture = { moved: false, shift: event.shiftKey, ...g, x, y };
    this.gesture = gesture;
    const doc = this.rootRef.nativeElement.ownerDocument;
    if (gesture.kind === 'draw') {
      this.draft = { key: g.view.key, type: 'draw', box: { x, y, width: 0, height: 0 }, path: `M${x} ${y}`, line: null, color: this.defaults.color, lineWidth: this.defaults.lineWidth };
      this.points = [x, y];
    }
    const move = (e: PointerEvent) => {
      if (this.gesture !== gesture) return;
      gesture.shift = e.shiftKey;
      this.drag(gesture, e);
      this.cdr.detectChanges();
    };
    const up = (e: PointerEvent) => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      if (this.gesture !== gesture) return;
      this.gesture = null;
      this.zone.run(() => this.end(gesture, e));
    };
    this.zone.runOutsideAngular(() => {
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
      doc.addEventListener('pointercancel', up);
    });
    this.cdr.markForCheck();
  }

  /** The points of the stroke being drawn, in points on the page. */
  private points: number[] = [];

  private drag(g: Gesture, event: PointerEvent): void {
    const view = g.view;
    const [x, y] = this.pointAt(view, event.clientX, event.clientY);
    const dx = x - g.x;
    const dy = y - g.y;
    if (!g.moved && Math.hypot(dx, dy) * this.scale < 3) return;
    g.moved = true;
    const page = view.base;
    const a = g.start;
    if (g.kind === 'move' && a) {
      this.preview(wuPdfMove(a, dx, dy, page));
    } else if (g.kind === 'resize' && a && g.handle) {
      // Pictures keep their shape unless Shift is held; everything else the other way round.
      const keep = a.type === 'image' ? !g.shift : g.shift;
      const next = wuPdfResize(a, g.handle, dx, dy, { page, keepRatio: keep, min: a.type === 'text' ? 24 : 6 });
      if (next.type === 'text') this.measure.add(next.id);
      this.preview(next);
    } else if (g.kind === 'rotate' && a) {
      let angle = wuPdfAngle(a, x, y);
      // Snaps to the quarter turns; Shift turns freely.
      if (!g.shift) for (const stop of [0, 90, 180, 270, 360]) if (Math.abs(angle - stop) < 4) angle = stop % 360;
      this.preview(wuPdfRotate(a, angle, page));
    } else if (g.kind === 'end' && a && (a.type === 'line' || a.type === 'arrow')) {
      const ends = wuPdfLineEnds(a);
      const box = g.end === 1 ? wuPdfLineBox(x, y, ends[2], ends[3], page) : wuPdfLineBox(ends[0], ends[1], x, y, page);
      this.preview({ ...a, ...box });
    } else if (g.kind === 'draw' && this.draft) {
      this.points.push(x, y);
      this.draft = { ...this.draft, path: `${this.draft.path}L${x} ${y}` };
    } else if (g.kind === 'shape') {
      const tool = this.tool;
      if (tool === 'line' || tool === 'arrow') {
        this.draft = { key: view.key, type: tool, box: { x: 0, y: 0, width: 0, height: 0 }, path: '', line: [g.x, g.y, x, y], color: this.defaults.shapeColor, lineWidth: this.defaults.lineWidth };
      } else {
        const box = { x: Math.min(g.x, x), y: Math.min(g.y, y), width: Math.abs(x - g.x), height: Math.abs(y - g.y) };
        this.draft = { key: view.key, type: tool, box, path: '', line: null, color: tool === 'highlight' ? this.defaults.highlightColor : this.defaults.shapeColor, lineWidth: this.defaults.lineWidth };
      }
    }
  }

  /** Shows a change in progress without recording it. */
  private preview(next: WuPdfAnnotation): void {
    this.list = this.replace(next);
    this.refreshAnnotations();
  }

  private end(g: Gesture, event: PointerEvent): void {
    const view = g.view;
    const [x, y] = this.pointAt(view, event.clientX, event.clientY);
    const draft = this.draft;
    this.draft = null;
    const where = { page: view.ref.page, file: view.ref.file || undefined };
    if (g.kind === 'draw') {
      const stroke = wuPdfSimplify(this.points);
      this.points = [];
      const current = this.inkId ? this.list.find((a) => a.id === this.inkId) : null;
      if (current && current.type === 'ink' && pageKey(current) === view.key) {
        // More strokes with the pen still in hand belong to the same drawing.
        const box = wuPdfInkBox([...wuPdfInkPoints(current), stroke], view.base);
        this.commit(this.replace({ ...current, ...box }));
      } else {
        const box = wuPdfInkBox([stroke], view.base);
        const a = this.addAnnotation({ ...where, type: 'ink', color: this.defaults.color, lineWidth: this.defaults.lineWidth, ...box });
        this.inkId = a.id;
      }
      return;
    }
    if (g.kind === 'shape') {
      const tool = this.tool;
      let added: WuPdfAnnotation | null = null;
      if (tool === 'line' || tool === 'arrow') {
        const line = draft && draft.line && g.moved ? draft.line : [g.x - 50, g.y, g.x + 50, g.y];
        added = this.addAnnotation({ ...where, type: tool, color: this.defaults.shapeColor, lineWidth: this.defaults.lineWidth, ...wuPdfLineBox(line[0], line[1], line[2], line[3], view.base) });
      } else if (tool === 'rect' || tool === 'ellipse' || tool === 'highlight') {
        // A click without a drag gives a shape of a handy size around the point.
        const small = !draft || !g.moved || (draft.box.width < 4 && draft.box.height < 4);
        const box = small ? (tool === 'highlight' ? { x: x - 60, y: y - 8, width: 120, height: 16 } : { x: x - 60, y: y - 40, width: 120, height: 80 }) : draft.box;
        const fitted = wuPdfClamp({ x: wuPdfRound(box.x), y: wuPdfRound(box.y), width: wuPdfRound(Math.max(box.width, 4)), height: wuPdfRound(Math.max(box.height, 4)) }, view.base);
        added =
          tool === 'highlight'
            ? this.addAnnotation({ ...where, type: 'highlight', color: this.defaults.highlightColor, ...fitted })
            : this.addAnnotation({ ...where, type: tool, color: this.defaults.shapeColor, lineWidth: this.defaults.lineWidth, ...fitted });
      }
      if (added && tool !== 'highlight') {
        this.switchTool('select', true);
        this.select(added.id);
      }
      return;
    }
    if (!g.moved || !g.start) return;
    const current = this.list.find((a) => a.id === (g.start as WuPdfAnnotation).id);
    if (!current || current === g.start) return;
    // The drag showed each step; record the last one.
    this.commit(this.list);
  }

  /** Marks the text the person just selected on a page. */
  private highlightSelection(view: ɵPdfPageView): void {
    const el = this.pageEl(view.key);
    const selection = el && el.ownerDocument.getSelection();
    if (!el || !selection || selection.isCollapsed || !selection.rangeCount) return;
    const page = el.getBoundingClientRect();
    const rects: WuPdfBox[] = [];
    for (let i = 0; i < selection.rangeCount; i++) {
      const list = selection.getRangeAt(i).getClientRects();
      for (let j = 0; j < list.length; j++) {
        const r = list[j];
        if (r.width < 1 || r.height < 1 || r.right < page.left || r.left > page.right || r.bottom < page.top || r.top > page.bottom) continue;
        const [x1, y1] = this.pointAt(view, r.left, r.top);
        const [x2, y2] = this.pointAt(view, r.right, r.bottom);
        rects.push({ x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) });
      }
    }
    selection.removeAllRanges();
    const box = wuPdfHighlightBox(rects);
    if (box) this.addAnnotation({ type: 'highlight', page: view.ref.page, file: view.ref.file || undefined, color: this.defaults.highlightColor, ...box });
  }

  // ---------- typing ----------

  editText(id: string, isNew = false): void {
    const a = this.list.find((x) => x.id === id);
    if (!this.canEdit || !a || a.type !== 'text') return;
    this.selectedId = id;
    this.editingId = id;
    this.editStart = a;
    this.editNew = isNew;
    this.focusText = id;
    this.cdr.markForCheck();
  }

  annDblClick(a: ɵPdfAnnView): void {
    if (a.a.type === 'text' && this.tool === 'select') this.editText(a.id);
  }

  textInput(event: Event, a: ɵPdfAnnView): void {
    const input = event.target as HTMLTextAreaElement;
    this.growInput(input);
    if (a.a.type !== 'text') return;
    this.measure.add(a.id);
    this.preview({ ...a.a, text: input.value });
  }

  private growInput(input: HTMLTextAreaElement): void {
    input.style.height = '0';
    input.style.height = `${input.scrollHeight}px`;
  }

  textKey(event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.finishEditing();
    }
  }

  /** Ends typing: an empty box goes away, a changed one becomes one step of the history. */
  finishEditing(): void {
    const id = this.editingId;
    if (!id) return;
    this.editingId = null;
    const a = this.list.find((x) => x.id === id);
    const start = this.editStart;
    const isNew = this.editNew;
    this.editStart = null;
    this.editNew = false;
    if (!a || a.type !== 'text') return;
    if (!a.text.trim()) {
      this.selectedId = null;
      const without = this.list.filter((x) => x.id !== id);
      if (isNew) {
        // A box that was never typed in leaves no trace.
        this.list = without;
        this.refreshAnnotations();
        this.cdr.markForCheck();
      } else this.commit(without);
      if (this.tool === 'text') this.switchTool('select', true);
      return;
    }
    if (isNew || (start && start.text !== a.text)) {
      this.measure.add(id);
      this.commit(this.list);
    }
    if (this.tool === 'text') this.switchTool('select', true);
    this.select(id);
  }

  // ---------- colour, size ----------

  /** Changes the selected annotation, or what the tool in hand draws next. */
  setStyle(patch: { color?: string; lineWidth?: number; fontSize?: number; fill?: string | null; opacity?: number; bold?: boolean; italic?: boolean; align?: 'left' | 'center' | 'right' }): void {
    const a = this.selected;
    const target = this.styleTarget;
    if (patch.color !== undefined) {
      if (target === 'highlight') this.defaults = { ...this.defaults, highlightColor: patch.color };
      else if (target === 'shape' || target === 'line') this.defaults = { ...this.defaults, shapeColor: patch.color };
      else this.defaults = { ...this.defaults, color: patch.color };
    }
    if (patch.lineWidth !== undefined) this.defaults = { ...this.defaults, lineWidth: patch.lineWidth };
    if (patch.fontSize !== undefined) this.defaults = { ...this.defaults, fontSize: patch.fontSize };
    this.inkId = null;
    if (!a) {
      this.cdr.markForCheck();
      return;
    }
    const next: any = { ...a };
    if (patch.color !== undefined && a.type !== 'image') next.color = patch.color;
    if (patch.lineWidth !== undefined && 'lineWidth' in a) next.lineWidth = patch.lineWidth;
    if (patch.opacity !== undefined) next.opacity = patch.opacity;
    if (a.type === 'text') {
      if (patch.fontSize !== undefined) next.fontSize = patch.fontSize;
      if (patch.bold !== undefined) next.bold = patch.bold;
      if (patch.italic !== undefined) next.italic = patch.italic;
      if (patch.align !== undefined) next.align = patch.align;
      if (patch.color !== undefined && a.borderColor) next.borderColor = patch.color;
      this.measure.add(a.id);
    }
    if ((a.type === 'rect' || a.type === 'ellipse') && patch.fill !== undefined) next.fill = patch.fill || undefined;
    this.commit(this.replace(next));
  }

  colorInput(event: Event): void {
    this.setStyle({ color: (event.target as HTMLInputElement).value });
  }
  fillInput(event: Event): void {
    this.setStyle({ fill: (event.target as HTMLInputElement).value });
  }
  numberInput(event: Event, key: 'lineWidth' | 'fontSize' | 'opacity'): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value)) return;
    if (key === 'opacity') this.setStyle({ opacity: Math.min(Math.max(value / 100, 0.05), 1) });
    else if (key === 'lineWidth') this.setStyle({ lineWidth: Math.min(Math.max(value, 0.5), 24) });
    else this.setStyle({ fontSize: Math.min(Math.max(value, 6), 96) });
  }
  toggleText(key: 'bold' | 'italic'): void {
    const a = this.selected as any;
    if (a && a.type === 'text') this.setStyle({ [key]: !a[key] });
  }

  // ---------- keyboard ----------

  onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (mod && key === 'f' && this.f.find && this.f.toolbar && this.status === 'ready') {
      event.preventDefault();
      if (!this.findOpen) this.toggleFind();
      else this.rootRef.nativeElement.querySelector<HTMLInputElement>('.wu-pdf-find-input')?.focus();
      return;
    }
    if (event.key === 'Escape') {
      if (this.menu) this.menu = null;
      else if (this.findOpen && (!typing || target.classList.contains('wu-pdf-find-input'))) this.toggleFind();
      else if (this.selectedId) this.select(null);
      else if (this.canEdit && this.tool !== 'select') this.setTool('select');
      return;
    }
    if (typing || !this.canEdit) return;
    if (mod && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (mod && key === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }
    const a = this.selected;
    if (!a) return;
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.removeAnnotation(a.id);
      return;
    }
    if (event.key === 'Enter' && a.type === 'text') {
      event.preventDefault();
      this.editText(a.id);
      return;
    }
    const step = event.shiftKey ? 10 : 1;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = delta[event.key];
    if (!d) return;
    event.preventDefault();
    const view = this.viewOf(pageKey(a));
    // Arrows move the way the page looks, also when it is turned.
    const [dx, dy] = wuPdfDeltaFromView(d[0], d[1], view ? view.turn : 0);
    const next = wuPdfMove(a, dx, dy, this.pageSize(a));
    if (next.x !== a.x || next.y !== a.y) this.commit(this.replace(next));
  }

  annFocus(a: ɵPdfAnnView): void {
    if (this.canEdit && this.tool === 'select' && !this.gesture) this.select(a.id);
  }

  // ---------- saving ----------

  private get outputName(): string {
    const main = this.files.get('');
    const name = this.filename || (main && main.name) || 'document.pdf';
    return /\.pdf$/i.test(name) ? name : `${name}.pdf`;
  }

  /** The document with every change written into it, without changing what is on screen. */
  async toBytes(): Promise<Uint8Array> {
    this.finishEditing();
    return this.engine.export({ files: this.files, pages: this.pages, annotations: this.list, formsDirty: this.formsDirty });
  }

  async toBlob(): Promise<Blob> {
    const bytes = await this.toBytes();
    return new Blob([bytes as any], { type: 'application/pdf' });
  }

  /**
   * Writes every change into the file and emits `(onSave)` with it. With `applyOnSave` (the default) the viewer then
   * shows the saved file: annotations are part of the pages, and the page in view stays in view. Resolves with the
   * same event, or `null` when it failed (`(onError)` says why).
   */
  async save(): Promise<WuPdfSaveEvent | null> {
    if (this.saving || this.status !== 'ready') return null;
    this.saving = true;
    this.cdr.markForCheck();
    try {
      const annotations = this.list;
      const pages = this.pages;
      const bytes = await this.toBytes();
      const blob = new Blob([bytes as any], { type: 'application/pdf' });
      const event: WuPdfSaveEvent = { bytes, blob, file: new File([blob], this.outputName, { type: 'application/pdf' }), annotations, pages };
      if (this._applyOnSave) await this.adoptSaved(bytes);
      else this.markSaved();
      this.onSave.emit(event);
      return event;
    } catch (error) {
      this.fail('save', error);
      return null;
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  /** Shows the saved bytes in place of the document, on the page that was in view. */
  private async adoptSaved(bytes: Uint8Array): Promise<void> {
    const page = this.page;
    const name = this.outputName;
    const token = ++this.loadToken;
    const file = await this.engine.open(bytes, { password: this.password });
    if (token !== this.loadToken) {
      void file.task.destroy();
      return;
    }
    file.name = name;
    this.resetDocument();
    this.list = [];
    this.pendingPage = page;
    // The same document, saved: not a new load for the app.
    await this.show(file, false);
    this.emitAnnotations();
    this.pagesChange.emit(this.pages);
  }

  /** Downloads the document with the changes so far. */
  async download(): Promise<void> {
    if (this.status !== 'ready') return;
    try {
      const blob = await this.toBlob();
      const doc = this.rootRef.nativeElement.ownerDocument;
      const url = URL.createObjectURL(blob);
      const link = doc.createElement('a');
      link.href = url;
      link.download = this.outputName;
      doc.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      this.fail('save', error);
    }
  }

  /** Prints the document with the changes so far, through the browser's own PDF printing. */
  async print(): Promise<void> {
    if (this.status !== 'ready') return;
    try {
      const blob = await this.toBlob();
      const doc = this.rootRef.nativeElement.ownerDocument;
      const url = URL.createObjectURL(blob);
      const frame = doc.createElement('iframe');
      frame.className = 'wu-pdf-print-frame';
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.onload = () => {
        try {
          (frame.contentWindow as Window).focus();
          (frame.contentWindow as Window).print();
        } catch {
          // Browsers that cannot print a PDF from a frame get it in a tab of its own.
          doc.defaultView?.open(url, '_blank');
        }
      };
      frame.src = url;
      doc.body.appendChild(frame);
      setTimeout(() => {
        frame.remove();
        URL.revokeObjectURL(url);
      }, 5 * 60_000);
    } catch (error) {
      this.fail('print', error);
    }
  }

  openFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    this.src = file;
    if (this.list.length) {
      this.list = [];
      this.emitAnnotations();
    }
    void this.load();
  }
}
