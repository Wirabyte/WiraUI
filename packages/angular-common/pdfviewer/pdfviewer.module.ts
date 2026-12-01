import { NgModule } from '@angular/core';
import { WuPdfViewer } from './pdfviewer.component';

/** For NgModule apps. Standalone apps can import `WuPdfViewer` directly. */
@NgModule({
  imports: [WuPdfViewer],
  exports: [WuPdfViewer],
})
export class WuPdfViewerModule {}
