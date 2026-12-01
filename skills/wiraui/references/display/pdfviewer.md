# PdfViewer

> Examples are v3-style. For v1/v2 (Angular 15–20) write slots as `<ng-template wuTemplate="x">` instead of `<ng-template #x>`, `*ngIf`/`*ngFor` instead of `@if`/`@for`, and add `standalone: true` to your own standalone components on v1.

`wu-pdf-viewer` (also `wu-pdfViewer`, `wu-pdfviewer`) · `WuPdfViewerModule` / `WuPdfViewer` from `@wirabyte/ui/pdfviewer` (entry is `pdfviewer`, no hyphen) · exportAs `wuPdfViewer`

Shows a PDF (pages, zoom, find, thumbnails, outline, links, form fields) and, with `[editable]`, lets people put signatures, stamps, text, drawings, highlights and shapes on it, reorder its pages, and write all of it into the file. Each viewer keeps its own document: put as many on a page as needed.

## Setup (once per app)

WiraUI bundles no PDF engine. Install the libraries the app needs and hand them over as functions, so they load only when a viewer is on screen:

```
npm install pdfjs-dist @wirabyte/w-pdfmaker @cantoo/pdf-lib
```
```ts
import { provideWuPdfViewer } from '@wirabyte/ui/pdfviewer';

providers: [                                           // app.config.ts, an NgModule's providers, or a component's
  provideWuPdfViewer({
    pdfjs: () => import('pdfjs-dist'),                 // needed: reads and draws the file (pdf.js 5 or 6)
    workerSrc: 'assets/pdfjs/pdf.worker.min.mjs',      // default; the file below
    pdfmake: () => import('@wirabyte/w-pdfmaker'),     // to save annotations or a changed page order
    pdfLib: () => import('@cantoo/pdf-lib'),           // only to save pages turned in the organiser
  }),
]
```
`angular.json` → `assets` (pdf.js's worker must be served by the app; the web server must send `.mjs` as JavaScript):
```json
{ "glob": "pdf.worker.min.mjs", "input": "node_modules/pdfjs-dist/build", "output": "assets/pdfjs" }
```
A read-only app needs only `pdfjs-dist`. Form values are saved by pdf.js itself, with no other library.

**Angular 15–16** (v1; TypeScript 4.9–5.1, webpack) needs two things more, both checked on Angular 15. Angular 17+ with `skipLibCheck` on (the CLI default) uses the snippet above as it is.
- TypeScript there cannot read the typings of pdf.js 6 and w-pdfmaker: keep the loaders in a plain `.js` file and declare them beside it, so TypeScript never opens the libraries.
  ```js
  // pdf-libraries.js
  export const pdfjs = () => import('pdfjs-dist');
  export const pdfmake = () => import('@wirabyte/w-pdfmaker');
  export const pdfLib = () => import('pdf-lib');
  ```
  ```ts
  // pdf-libraries.d.ts
  export declare const pdfjs: () => Promise<unknown>;
  export declare const pdfmake: () => Promise<unknown>;
  export declare const pdfLib: () => Promise<unknown>;
  // then: provideWuPdfViewer({ pdfjs, pdfmake, pdfLib, workerSrc: 'assets/pdfjs/pdf.worker.min.mjs' })
  ```
- Its bundler cannot read `@cantoo/pdf-lib`: install the original `pdf-lib` (1.17) for `pdfLib`, as above. It has the same calls; only files locked with an owner password are not handled when nothing but a page turn is saved.

## Use

```html
<!-- read only -->
<wu-pdf-viewer [src]="fileUrl" height="70vh"></wu-pdf-viewer>

<!-- sign and stamp, then save -->
<wu-pdf-viewer #viewer [src]="file" [editable]="true" [stamps]="stamps" [(annotations)]="marks" [(page)]="page"
  [features]="{ print: false, open: false }" (onSave)="upload($event.file)" (onDirtyChange)="unsaved = $event"></wu-pdf-viewer>
<wu-button label="บันทึก" [disabled]="!unsaved" (onClick)="viewer.save()"></wu-button>
```
```ts
import { WuPdfAnnotation, WuPdfSaveEvent, WuPdfStamp } from '@wirabyte/ui/pdfviewer';

file: Blob | string | null = null;        // URL, data: URL, Blob / File, ArrayBuffer or Uint8Array
marks: WuPdfAnnotation[] = [];
stamps: WuPdfStamp[] = [
  { id: 'sign', label: 'ลายเซ็น', image: signatureDataUrl, width: 140 },                      // a picture
  { id: 'name', label: 'นางสาวสมมติ ตัวอย่าง', text: 'นางสาวสมมติ ตัวอย่าง' },                  // plain text
  { id: 'received', label: 'ตรารับเอกสาร', text: 'รับที่ 1234\nวันที่ 1 ธ.ค. 2569', width: 170,
    color: '#1e40af', bold: true, align: 'center', borderColor: '#1e40af', borderWidth: 1.5, radius: 4 },   // rubber stamp
];
upload(file: File) { /* FormData → API */ }
```

A URL behind a login: `[httpHeaders]="{ Authorization: 'Bearer ' + token }"`, or `[withCredentials]="true"` for cookies on another origin; or fetch it with `HttpClient` (`responseType: 'blob'`) and pass the Blob.

**Inputs**
- `src`: `string | URL | Blob | ArrayBuffer | Uint8Array | null`
- `password`: `string` — else the viewer asks · `httpHeaders`: `Record<string, string>` · `withCredentials`: `boolean` = `false`
- `filename`: `string` — name of the downloaded / saved file (default: the name in `src`, or `document.pdf`)
- `height`: `number | string` = theme (`40rem`) — number = px
- `page`: `number` = `1` — two-way `[(page)]`, from 1
- `zoom`: `'auto' | 'page-width' | 'page-fit' | number` = `'auto'` — number 1 = 100%; two-way `[(zoom)]`
- `rotation`: `0 | 90 | 180 | 270` = `0` — turns every page on screen, not saved; two-way `[(rotation)]`
- `editable`: `boolean` = `false` — shows the editing tools
- `features`: `Partial<WuPdfViewerFeatures>` — parts on/off for this viewer (below)
- `options`: `WuPdfViewerOptions` — settings for this viewer only, over `provideWuPdfViewer()`
- `annotations`: `WuPdfAnnotation[]` = `[]` — two-way `[(annotations)]`
- `stamps`: `WuPdfStamp[]` = `[]` — the stamp menu
- `tool`: `'select' | 'text' | 'draw' | 'highlight' | 'rect' | 'ellipse' | 'line' | 'arrow'` = `'select'` — two-way `[(tool)]`
- `toolDefaults`: `Partial<WuPdfToolDefaults>` — `{ color: '#1e3a8a', highlightColor: '#fde047', shapeColor: '#dc2626', lineWidth: 2, fontSize: 16 }`
- `sidebarVisible`: `boolean` = `false` — two-way `[(sidebarVisible)]`
- `applyOnSave`: `boolean` = `true` — after `save()` show the saved file (annotations become part of the pages)
- `textFont`: `string` — CSS font family of text boxes on screen
- `ariaLabel` · `styleClass` · `style`

**`features`** (all `true` except `open`; the editing ones show only while `editable`): `toolbar` · `sidebar` · `thumbnails` · `outline` · `navigation` · `zoom` · `rotate` · `find` · `open` · `download` · `print` · `fullscreen` · `textSelection` · `links` · `forms` · `save` · `undo` · `text` · `draw` · `highlight` · `shapes` · `image` · `stamps` · `signature` · `pages`. App-wide defaults: `provideWuPdfViewer({ features: { print: false } })`.

**Outputs**
- `(onLoad)`: `WuPdfLoadEvent` `{ pages, title, hasForm }`
- `(onError)`: `WuPdfErrorEvent` `{ during: 'load' | 'save' | 'print' | 'file', error, message }`
- `(onSave)`: `WuPdfSaveEvent` `{ bytes: Uint8Array, blob, file: File, annotations, pages }`
- `(onFormChange)`: `WuPdfFormChangeEvent` `{ name, value, values }`
- `(onDirtyChange)`: `boolean` — something waits to be saved
- `(onSelect)`: `WuPdfAnnotation | null`
- `(pagesChange)`: `WuPdfPageRef[]` `{ file, page, rotation }` — after a page was moved, turned, removed or added
- `(pageChange)` · `(zoomChange)` · `(rotationChange)` · `(annotationsChange)` · `(toolChange)` · `(sidebarVisibleChange)`

**Methods** (via `#viewer` / `@ViewChild(WuPdfViewer)`)
- `save()`: `Promise<WuPdfSaveEvent | null>` — writes everything into the file; `null` when it failed (`(onError)` says why)
- `toBytes()`: `Promise<Uint8Array>` · `toBlob()`: `Promise<Blob>` — the file with the changes, screen unchanged · `download()` · `print()`
- `addStamp(stamp, { page?, x?, y? })`: `Promise<WuPdfAnnotation | null>` — without a place: the middle of what is visible
- `addAnnotation(annotation)`: `WuPdfAnnotation` · `removeAnnotation(id?)` · `clearAnnotations()` · `select(id | null)` · `setTool(tool)` · `setStyle({ color, lineWidth, fontSize, fill, opacity, bold, italic, align })`
- `undo()` · `redo()` · `hasChanges`: `boolean` · `markSaved()`
- `goToPage(n)` · `previousPage()` · `nextPage()` · `setZoom(zoom)` · `zoomIn()` · `zoomOut()` · `rotate(1 | -1)` · `find(query, matchCase?)`: `Promise<number>`
- `movePage(from, to)` · `rotatePage(index, 1 | -1)` · `removePage(index)` · `addPages(blob | bytes, after?)`: `Promise<void>` (indexes from 0)
- `getFormValues()`: `Record<string, unknown>` · `reload()`

**Annotations** — `WuPdfAnnotation` is one of (all have `id`, `page` (from 1, of the file), `x`, `y`, `width`, `height`, optional `opacity`, `file`, `data`):
- `{ type: 'image', src, rotation?, label? }` · `{ type: 'text', text, fontSize, color, bold?, italic?, align?, borderColor?, borderWidth?, background?, padding?, radius? }`
- `{ type: 'ink', strokes, color, lineWidth }` · `{ type: 'highlight', color, rects? }` · `{ type: 'rect' | 'ellipse', color, lineWidth, fill? }` · `{ type: 'line' | 'arrow', points, color, lineWidth }`

Everything is in **PDF points from the top-left corner of the page as shown**: what `stamp()` of @wirabyte/w-pdfmaker takes as `absolutePosition`. To write them on a server instead of in the browser, store `annotations` and do:
```ts
import pdfmake from '@wirabyte/w-pdfmaker';
import { wuPdfStampContent } from '@wirabyte/ui/core';   // the entry without Angular code (ESM); also exported by @wirabyte/ui/pdfviewer

const out = await pdfmake.stamp(pdf, ({ pageNumber }) => {
  const content = wuPdfStampContent(annotations.filter((a) => a.page === pageNumber));
  return content.length ? content : null;
});
```
Libraries that draw from the bottom-left: `wuPdfToBottomLeft(box, { width, height })`.

**Tokens** — `--wu-pdf-height`, `--wu-pdf-radius`, `--wu-pdf-bg`, `--wu-pdf-toolbar-bg`, `--wu-pdf-button-size`, `--wu-pdf-sidebar-width`, `--wu-pdf-page-shadow`, `--wu-pdf-handle-size`, `--wu-pdf-hit-bg`, `--wu-pdf-hit-current-bg`, `--wu-pdf-text-font`

**Keyboard** — Ctrl/⌘+F find · Esc closes the menu / find bar, drops the selection, then the tool · Tab reaches annotations · arrows move the selected one (Shift = 10 pt) · Delete removes it · Enter edits a text box · Ctrl/⌘+Z, Ctrl/⌘+Shift+Z or Y undo / redo · Shift while resizing keeps the shape (pictures keep it unless Shift is held).

**Narrow screens** — under 640px wide (the viewer's own width, not the window's) each bar is one row: the top bar keeps the page, zoom, undo / redo, Save and a "more" button that holds the sidebar, find, zoom modes, rotate, download, print and full screen; the colours and sizes of the selection get a row of their own; menus open as a sheet over the pages. Nothing to configure.

**Gotchas**
- Nothing shows and the console says pdf.js is not set: `provideWuPdfViewer({ pdfjs })` is missing, or the worker file is not served at `workerSrc`.
- `save()` needs `pdfmake` when there are annotations or pages were moved, removed or added, and `pdfLib` when a page was turned in the organiser; without `pdfLib` the organiser has no turn button. The toolbar's rotate button only turns the view.
- Text boxes are written in TH Sarabun New (bundled in w-pdfmaker; `provideWuPdfViewer({ font: 'THSarabunIT9' })` for Thai numerals). Load the same font in the app, or set `[textFont]`, so lines break on screen where they will in the file.
- Pictures may be PNG, JPEG, WebP, SVG, data URLs or URLs; one from another origin needs CORS headers to be written into the file.
- Moving, removing or adding pages rebuilds the file: its bookmarks and form fields are not carried over. Stamping alone keeps them.
- Only pictures turn (`rotation`). Thai typed into a form field shows correctly only when the file's own font has Thai.
- A value bound to `[annotations]` replaces what is on screen and starts a new undo history; a new `src` clears annotations unless new ones come with it.
- `getFormValues()` and `(onFormChange).values` cover the fields of pages that have been shown.
- Selector is `wu-pdf-viewer` (hyphen) but the entry path is `@wirabyte/ui/pdfviewer`.
