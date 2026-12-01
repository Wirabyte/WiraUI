import { ComponentDoc } from '../core/component-doc';
import { row, STYLE_ROW, tok } from './doc-helpers';

const BOOL = 'boolean';

/** One feature of WuPdfViewerFeatures: every one is a boolean, on unless `def` says otherwise. */
const feature = (name: string, th: string, en: string, def = 'true') => row(name, BOOL, def, th, en);

export const PDFVIEWER_DOC: ComponentDoc = {
  id: 'pdfviewer',
  title: 'PdfViewer',
  group: 'Media',
  entry: 'pdfviewer',
  standalone: 'WuPdfViewer',
  module: 'WuPdfViewerModule',
  selector: 'wu-pdf-viewer',
  requires: [
    {
      name: 'pdf.js',
      install: 'npm install pdfjs-dist @wirabyte/w-pdfmaker @cantoo/pdf-lib',
      url: 'https://mozilla.github.io/pdf.js/',
      note: {
        th: '<code>pdfjs-dist</code> (รุ่น 5 ขึ้นไป) ใช้แสดงไฟล์ · <code>@wirabyte/w-pdfmaker</code> และ <code>@cantoo/pdf-lib</code> ใช้ตอนบันทึก ติดตั้งเฉพาะเมื่อต้องการบันทึก',
        en: '<code>pdfjs-dist</code> (version 5 or later) shows the file · <code>@wirabyte/w-pdfmaker</code> and <code>@cantoo/pdf-lib</code> write it: install them only if the app saves.',
      },
    },
  ],
  description: {
    th: 'ตัวแสดงและแก้ไขไฟล์ PDF: เลื่อนดูหน้า ย่อขยาย ค้นหา ดูหน้าย่อและสารบัญ กรอกฟอร์มของไฟล์ วางลายเซ็น ตราประทับ ข้อความ เส้นวาด ไฮไลต์ และรูปทรงบนหน้า จัดลำดับหน้า แล้วบันทึกทั้งหมดลงไฟล์ viewer แต่ละตัวมีเอกสารของตัวเอง จึงวางกี่ตัวก็ได้ในหน้าเดียว',
    en: 'A PDF viewer and editor: scroll the pages, zoom, search, see thumbnails and the outline, fill in the form fields of the file, put signatures, stamps, text, drawings, highlights and shapes on the pages, reorder the pages, then write all of it into the file. Every viewer keeps its own document, so any number can sit on one page.',
  },
  english: {
    'หน้า': 'Page',
    'จาก': 'of',
    'ปิดบางส่วน: ไม่มีแถบข้าง พิมพ์ ดาวน์โหลด เต็มจอ และหมุน': 'some parts off: no sidebar, print, download, full screen or rotate',
    'ไม่มีแถบเครื่องมือ แสดงทั้งหน้าในกรอบ': 'no toolbar, the whole page fits the box',
    'ค่าเริ่มต้นของทุก viewer ในแอป': 'the defaults of every viewer in the app',
    'ของแต่ละตัวทับค่านี้อีกชั้น': 'on one viewer goes on top of these',
    'ปุ่มเปิดไฟล์จากเครื่อง (ปกติปิดอยู่)': 'the button that opens a file from the device (off by default)',
    'จำเป็น: ใช้แสดงไฟล์': 'needed: shows the file',
    'ค่าเริ่มต้น': 'the default',
    'บันทึก annotation และลำดับหน้าที่เปลี่ยน': 'saves annotations and a changed page order',
    'บันทึกหน้าที่หมุนในแถบจัดการหน้า': 'saves pages turned in the organiser',
    'หรือ providers ของ AppModule': "or the AppModule's providers",
    'รูปภาพ: data URL หรือ URL ที่หน้าเว็บโหลดได้': 'a picture: a data URL, or a URL the page can load',
    'เครื่องหมายถูก': 'Check mark',
    'ข้อความ': 'text',
    'นางสาวสมมติ ตัวอย่าง': 'Ms Jane Sample',
    'ข้อความที่มี borderColor เป็นตรายาง': 'text with a borderColor is a rubber stamp',
    'ตรารับเอกสาร': 'Received stamp',
    'โรงเรียนสมมติวิทยา': 'Sample School',
    'รับที่ 1234': 'Received no. 1234',
    'วันที่ 1 ธ.ค. 2569 เวลา 09.30 น.': '1 Dec 2026, 09:30',
    'พร้อมส่งด้วย FormData': 'is ready for FormData',
    'คือรายการที่เขียนลงไฟล์แล้ว': 'are the ones now written into the file',
    'ชื่อช่องในไฟล์': "the field's name in the file",
    'ค่าของทุกช่อง ตามชื่อช่อง': "every field's value, by name",
    'เพิ่มหน้าจากไฟล์แนบ': 'Add pages from the attachment',
    'คือเอกสารที่เปิดอยู่ ค่าอื่นคือไฟล์ที่เพิ่มเข้ามา': 'is the opened document, anything else a file added to it',
    'องศาที่หมุนเพิ่ม': 'the extra degrees it is turned',
    'ต่อท้ายหน้าสุดท้าย': 'after the last page',
    'ต่อจากหน้า 2': 'after page 2',
    'ประทับตราที่หน้า 1': 'Stamp page 1',
    'เพิ่มข้อความที่หน้า 2': 'Add text to page 2',
    'ไปหน้า 3': 'Go to page 3',
    'ซูม 150%': 'Zoom 150%',
    'พอดีหน้า': 'Whole page',
    'ค้นหา A4': 'Find A4',
    'อนุมัติ': 'Approved',
    'ตรวจรายการแล้ว': 'Items checked',
    'มุมบนซ้ายของตรา หน่วยเป็น point นับจากมุมบนซ้ายของหน้า': 'the top-left corner of the stamp, in points from the top-left of the page',
    'ไม่ส่งตำแหน่ง = กลางส่วนที่เห็นของหน้าปัจจุบัน': 'no place = the middle of what is visible of the current page',
    'ความสูงตามข้อความจริงเมื่อแสดงแล้ว': 'the height follows the text once it is on screen',
    'จำนวนที่พบ': 'how many were found',
    'ไฟล์พร้อมการแก้ไข โดยหน้าจอไม่เปลี่ยน': 'the file with the changes, the screen stays as it is',
    'เมื่อไม่สำเร็จ': 'when it failed',
    'บอกสาเหตุ': 'says why',
    'บนเซิร์ฟเวอร์ (Node.js): เขียน annotations ที่แอปส่งมาลงไฟล์ต้นฉบับ': 'on the server (Node.js): write the annotations the app sent into the original file',
    'annotation ของเอกสารที่เปิด (ไม่มี file) ทีละหน้า': 'the annotations of the opened document (no file), page by page',
    'หน้านี้ไม่มีอะไรต้องเขียน': 'nothing to write on this page',
    'styles.css ของแอป': "the app's styles.css",
    'ทุกค่าเป็น point (1/72 นิ้ว) นับจากมุมบนซ้ายของหน้าตามที่แสดง': 'everything is in points (1/72 inch) from the top-left corner of the page as shown',
    'ไม่ซ้ำกันใน viewer': 'unique within the viewer',
    'หน้าของไฟล์ เริ่มจาก 1 (ย้ายหน้าแล้วยังอยู่กับหน้าเดิม)': 'page of the file, from 1 (it stays with that page when pages move)',
    "'' หรือไม่มี = เอกสารที่เปิดอยู่": "'' or missing = the opened document",
    'ข้อมูลของแอปเอง ไม่ถูกวาดและไม่ถูกเขียนลงไฟล์': "the app's own data: not drawn, not written into the file",
    'รูป: ลายเซ็น ตรา เครื่องหมาย · rotation เป็นองศาตามเข็มนาฬิกา': 'a picture: a signature, a stamp, a mark · rotation is in degrees clockwise',
    'กล่องข้อความ · มี borderColor หรือ background เป็นตรายาง · height ตามข้อความ': 'a text box · with borderColor or background it is a rubber stamp · height follows the text',
    'เส้นวาด · strokes เป็นสัดส่วน 0–1 ของกล่อง': 'freehand lines · strokes are fractions (0–1) of the box',
    'ไฮไลต์ · ไม่มี rects = ทั้งกล่อง': 'a highlight · no rects = the whole box',
    'สี่เหลี่ยมและวงรี': 'rectangles and ellipses',
    'เส้นตรงและลูกศร (หัวลูกศรอยู่ที่ปลายที่สอง)': 'lines and arrows (the head is at the second end)',
    'หนึ่งหน้าของไฟล์ที่จะบันทึก': 'one page of what will be saved',
    'ชื่อในเมนูและสำหรับ screen reader': 'shown in the menu and read to screen readers',
    'รูป (data URL หรือ URL)': 'a picture (a data URL or a URL)',
    'ข้อความแทนรูป': 'text instead of a picture',
    'ขึ้นบรรทัดใหม่': 'starts a new line',
    'ขนาดบนหน้า หน่วยเป็น point': 'size on the page, in points',
    'คัดลอกไปที่ data ของ annotation': "copied to the annotation's data",
    'ไฟล์ที่เขียนทุกอย่างลงไปแล้ว': 'the file with every change written into it',
    'ชื่อตาม filename': 'named by filename',
    'ข้อความสำหรับผู้ใช้ ตามภาษาของแอป': "text for the person, in the app's language",
    'ชื่อเอกสาร ถ้ามี': "the document's title, when it has one",
    'ค่าของทุกช่อง': "every field's value",
    'ข้อความและปากกา': 'text and pen',
    'สี่เหลี่ยม วงรี เส้น ลูกศร': 'rectangles, ellipses, lines, arrows',
  },
  sections: {
    import: {
      title: 'Import',
      text: {
        th: 'ใช้ได้ทั้ง NgModule (<code>WuPdfViewerModule</code>) และ standalone (<code>WuPdfViewer</code>) และอ้างถึงด้วย <code>#viewer="wuPdfViewer"</code> ได้ · แท็ก <code>wu-pdf-viewer</code>, <code>wu-pdfViewer</code> และ <code>wu-pdfviewer</code> ใช้ได้เหมือนกัน',
        en: 'Works as an NgModule (<code>WuPdfViewerModule</code>) or standalone (<code>WuPdfViewer</code>), and is exported as <code>#viewer="wuPdfViewer"</code> · the tags <code>wu-pdf-viewer</code>, <code>wu-pdfViewer</code> and <code>wu-pdfviewer</code> are the same component.',
      },
    },
    setup: {
      title: { th: 'ติดตั้งและตั้งค่า', en: 'Install and set up' },
      text: {
        th: 'WiraUI ไม่ได้รวมตัวอ่าน PDF มาด้วย แอปติดตั้งไลบรารีเอง แล้วส่งให้เป็นฟังก์ชันผ่าน <code>provideWuPdfViewer()</code> ใน providers ของแอป (หรือของ module หรือ component) ไลบรารีจึงโหลดเมื่อมี viewer บนหน้าจอเท่านั้น และตัวเขียนไฟล์โหลดเมื่อบันทึก ทั้งสามตัวเป็น peer dependency แบบไม่บังคับ · <code>pdfjs</code> (pdfjs-dist) จำเป็นสำหรับแสดงไฟล์ · <code>pdfmake</code> (@wirabyte/w-pdfmaker) จำเป็นเมื่อบันทึก annotation และลำดับหน้าที่เปลี่ยน · <code>pdfLib</code> (@cantoo/pdf-lib) จำเป็นเฉพาะเมื่อบันทึกหน้าที่หมุนในแถบจัดการหน้า ถ้าไม่ส่งมา ปุ่มหมุนในแถบนั้นจะไม่แสดง · ค่าที่กรอกในฟอร์มของไฟล์ pdf.js บันทึกเอง ไม่ต้องใช้ไลบรารีเพิ่ม',
        en: 'WiraUI bundles no PDF engine. The app installs the libraries and hands them over as functions with <code>provideWuPdfViewer()</code> in the providers of the app (or of a module, or a component), so they load only when a viewer is on screen, and the writers only when something is saved. All three are optional peer dependencies · <code>pdfjs</code> (pdfjs-dist) is needed to show a file · <code>pdfmake</code> (@wirabyte/w-pdfmaker) is needed to save annotations and a changed page order · <code>pdfLib</code> (@cantoo/pdf-lib) is needed only to save pages turned in the organiser: without it the turn buttons in the organiser do not show · form values are saved by pdf.js itself, with no other library.',
      },
    },
    worker: {
      title: { th: 'ไฟล์ worker ของ pdf.js', en: "pdf.js's worker file" },
      text: {
        th: 'pdf.js อ่านไฟล์ใน web worker แอปจึงต้องเสิร์ฟไฟล์ <code>pdf.worker.min.mjs</code> ของ pdfjs-dist รุ่นที่ติดตั้ง: เพิ่มรายการด้านล่างใน <code>assets</code> ของ <code>angular.json</code> ไฟล์จะอยู่ที่ <code>assets/pdfjs/pdf.worker.min.mjs</code> ซึ่งเป็นค่าเริ่มต้นของ <code>workerSrc</code> · เว็บเซิร์ฟเวอร์ต้องส่งไฟล์ <code>.mjs</code> เป็น JavaScript (<code>text/javascript</code>) มิฉะนั้นเบราว์เซอร์จะไม่เปิด worker',
        en: 'pdf.js reads the file in a web worker, so the app must serve <code>pdf.worker.min.mjs</code> of the pdfjs-dist version it installed: add the entry below to <code>assets</code> in <code>angular.json</code>. The file then sits at <code>assets/pdfjs/pdf.worker.min.mjs</code>, the default of <code>workerSrc</code> · the web server must serve <code>.mjs</code> files as JavaScript (<code>text/javascript</code>), or the browser refuses to start the worker.',
      },
    },
    angular15: {
      title: 'Angular 15',
      text: {
        th: 'ตัวรวมไฟล์ของ Angular 15 อ่าน <code>@cantoo/pdf-lib</code> ไม่ได้ ให้ติดตั้ง <code>pdf-lib</code> แทนแล้วส่ง <code>pdfLib: () =&gt; import(\'pdf-lib\')</code> ซึ่งเรียกใช้แบบเดียวกัน · TypeScript 4.9 ของ Angular 15 อ่าน type ของ pdf.js 6 และ w-pdfmaker ไม่ได้ ให้เขียนฟังก์ชันโหลดทั้งสามไว้ในไฟล์ <code>.js</code> (เช่น <code>pdf-libraries.js</code>: <code>export const pdfjs = () =&gt; import(\'pdfjs-dist\')</code>) และประกาศชนิดไว้ในไฟล์ <code>pdf-libraries.d.ts</code> ข้างกัน (<code>export declare const pdfjs: () =&gt; Promise&lt;unknown&gt;</code>) แล้ว import มาส่งให้ <code>provideWuPdfViewer()</code> TypeScript จะไม่เปิดดูไลบรารีทั้งสอง',
        en: "Angular 15's bundler cannot read <code>@cantoo/pdf-lib</code>: install <code>pdf-lib</code> instead and pass <code>pdfLib: () =&gt; import('pdf-lib')</code>, which has the same calls · Angular 15's TypeScript (4.9) cannot read the typings of pdf.js 6 and w-pdfmaker: write the three loaders in a plain <code>.js</code> file (say <code>pdf-libraries.js</code>: <code>export const pdfjs = () =&gt; import('pdfjs-dist')</code>), declare them in a <code>pdf-libraries.d.ts</code> beside it (<code>export declare const pdfjs: () =&gt; Promise&lt;unknown&gt;</code>) and import them for <code>provideWuPdfViewer()</code>, so TypeScript never opens the two libraries.",
      },
    },
    basic: {
      title: 'Basic',
      text: {
        th: '<code>src</code> รับ URL, data URL, <code>Blob</code> / <code>File</code>, <code>ArrayBuffer</code> หรือ <code>Uint8Array</code> · ไม่ตั้ง <code>editable</code> คือดูอย่างเดียว: เลื่อนหน้า ย่อขยาย (รวมถึง Ctrl + ล้อเมาส์) หมุนบนจอ ค้นหา ดูหน้าย่อและสารบัญในแถบข้าง เลือกและคัดลอกข้อความ กดลิงก์ ดาวน์โหลด พิมพ์ และแสดงเต็มจอ · <code>height</code> เป็น px หรือหน่วย CSS (ค่าเริ่มต้น 40rem) · <code>[(page)]</code> หน้าที่แสดง · <code>[(zoom)]</code> เป็น <code>\'auto\'</code>, <code>\'page-width\'</code>, <code>\'page-fit\'</code> หรือตัวเลข (1 = 100%) · <code>[(rotation)]</code> หมุนทุกหน้าบนจอ ไม่ถูกบันทึก · <code>httpHeaders</code> และ <code>withCredentials</code> ใช้เมื่อ <code>src</code> เป็น URL ที่ต้องยืนยันตัวตน · <code>filename</code> ชื่อไฟล์ที่ดาวน์โหลดและบันทึก · <code>(onLoad)</code> ส่ง <code>{ pages, title, hasForm }</code> เมื่อหน้าแรกแสดงแล้ว และ <code>(onError)</code> ส่ง <code>{ during, error, message }</code> เมื่อเปิด บันทึก หรือพิมพ์ไม่สำเร็จ · การค้นหาพบคำไทยที่มีสระอำไม่ว่าไฟล์จะเก็บไว้แบบใด',
        en: '<code>src</code> takes a URL, a data URL, a <code>Blob</code> / <code>File</code>, an <code>ArrayBuffer</code> or a <code>Uint8Array</code> · without <code>editable</code> it only reads: scroll, zoom (Ctrl + wheel too), turn on screen, search, thumbnails and the outline in the sidebar, select and copy text, follow links, download, print and full screen · <code>height</code> in px or any CSS length (default 40rem) · <code>[(page)]</code> is the page shown · <code>[(zoom)]</code> is <code>\'auto\'</code>, <code>\'page-width\'</code>, <code>\'page-fit\'</code> or a number (1 = 100%) · <code>[(rotation)]</code> turns every page on screen and is not saved · <code>httpHeaders</code> and <code>withCredentials</code> are for a <code>src</code> URL that needs signing in · <code>filename</code> names the downloaded and the saved file · <code>(onLoad)</code> gives <code>{ pages, title, hasForm }</code> once the first page is on screen, and <code>(onError)</code> gives <code>{ during, error, message }</code> when opening, saving or printing failed · search finds Thai words with sara am however the file stores them.',
      },
    },
    parts: {
      title: { th: 'เปิดปิดแต่ละส่วน และหลาย viewer ในหน้าเดียว', en: 'Parts on and off, and several viewers on one page' },
      text: {
        th: '<code>[features]</code> เปิดหรือปิดแต่ละส่วนของ viewer ตัวนั้น ทุกส่วนเปิดอยู่ ยกเว้น <code>open</code> (ปุ่มเปิดไฟล์จากเครื่อง) · ส่วนของการดู: <code>toolbar</code>, <code>sidebar</code>, <code>thumbnails</code>, <code>outline</code>, <code>navigation</code>, <code>zoom</code>, <code>rotate</code>, <code>find</code>, <code>open</code>, <code>download</code>, <code>print</code>, <code>fullscreen</code>, <code>textSelection</code>, <code>links</code>, <code>forms</code> · ส่วนของการแก้ไข แสดงเมื่อ <code>editable</code> เท่านั้น: <code>save</code>, <code>undo</code>, <code>text</code>, <code>draw</code>, <code>highlight</code>, <code>shapes</code>, <code>image</code>, <code>stamps</code>, <code>signature</code>, <code>pages</code> · <code>provideWuPdfViewer({ features })</code> ตั้งค่าเริ่มต้นของทั้งแอป แล้ว <code>[features]</code> ของแต่ละตัวทับอีกชั้น · viewer แต่ละตัวมีเอกสาร หน้า และการแก้ไขของตัวเอง จึงวางกี่ตัวก็ได้ในหน้าเดียว และทุกตัวใช้ไลบรารีกับ worker ชุดเดียวกัน',
        en: '<code>[features]</code> turns each part of that viewer on or off. Everything is on except <code>open</code> (the button that opens a file from the device) · reading: <code>toolbar</code>, <code>sidebar</code>, <code>thumbnails</code>, <code>outline</code>, <code>navigation</code>, <code>zoom</code>, <code>rotate</code>, <code>find</code>, <code>open</code>, <code>download</code>, <code>print</code>, <code>fullscreen</code>, <code>textSelection</code>, <code>links</code>, <code>forms</code> · editing, shown only while <code>editable</code>: <code>save</code>, <code>undo</code>, <code>text</code>, <code>draw</code>, <code>highlight</code>, <code>shapes</code>, <code>image</code>, <code>stamps</code>, <code>signature</code>, <code>pages</code> · <code>provideWuPdfViewer({ features })</code> sets the defaults of the whole app, and <code>[features]</code> on one viewer goes on top · every viewer keeps its own document, pages and changes, so any number can sit on one page, and they all share one copy of the libraries and one worker.',
      },
    },
    password: {
      title: { th: 'ไฟล์ที่มีรหัสผ่าน', en: 'Files with a password' },
      text: {
        th: 'ไฟล์ที่ต้องใช้รหัสผ่าน: ส่ง <code>password</code> มาเลย หรือไม่ส่ง แล้ว viewer จะถามผู้ใช้ และถามอีกครั้งเมื่อรหัสไม่ถูกต้อง · ไฟล์ตัวอย่างนี้ใช้รหัส <code>wiraui</code>',
        en: 'A file that needs a password: pass <code>password</code>, or leave it out and the viewer asks, and asks again when the password is wrong · the sample file opens with <code>wiraui</code>.',
      },
    },
    editing: {
      title: { th: 'แก้ไข: ตราประทับ ข้อความ และ annotations', en: 'Editing: stamps, text and annotations' },
      text: {
        th: '<code>[editable]="true"</code> แสดงแถบเครื่องมือแก้ไข: เลือกและย้าย กล่องข้อความ วาดเส้น ไฮไลต์ รูปทรง (สี่เหลี่ยม วงรี เส้นตรง ลูกศร) รูปจากเครื่อง เซ็นชื่อในกล่อง เมนูตราประทับ ย้อนกลับและทำซ้ำ พร้อมตัวเลือกสีและขนาดของสิ่งที่เลือกอยู่ · <code>[(annotations)]</code> คือทุกอย่างที่วางบนหน้า เป็น array ของ object ธรรมดา ตำแหน่งและขนาดเป็น point (1/72 นิ้ว) นับจากมุมบนซ้ายของหน้าตามที่แสดง ซึ่งเป็นพิกัดเดียวกับที่ <code>stamp()</code> ของ @wirabyte/w-pdfmaker ใช้ · <code>[stamps]</code> คือรายการในเมนูตราประทับ: รูป (<code>image</code>) หรือข้อความ (<code>text</code>) ข้อความที่มี <code>borderColor</code> เป็นตรายาง · ปุ่มบันทึกเรียก <code>save()</code> ซึ่งเขียนทุกอย่างลงไฟล์ ส่ง <code>(onSave)</code> พร้อม <code>{ bytes, blob, file, annotations, pages }</code> แล้วแสดงไฟล์ที่บันทึกแทนที่เดิมโดยอยู่ที่หน้าเดิม (<code>applyOnSave</code> ค่าเริ่มต้น true) annotations จึงกลายเป็นส่วนหนึ่งของหน้าและ array กลับเป็นว่าง · <code>[applyOnSave]="false"</code> คงหน้าจอไว้ตามเดิมหลังบันทึก · <code>(onDirtyChange)</code> บอกว่ามีสิ่งที่รอบันทึกหรือไม่ · กล่องข้อความถูกเขียนลงไฟล์ด้วยฟอนต์ TH Sarabun New ที่มากับ w-pdfmaker ถ้าต้องการให้ตัดบรรทัดบนจอตรงกับไฟล์ ให้โหลดฟอนต์นั้นในแอป หรือกำหนด <code>[textFont]</code> · การหมุน annotation ทีละชิ้นทำได้กับรูปเท่านั้น',
        en: '<code>[editable]="true"</code> shows the editing bar: select and move, text boxes, freehand drawing, highlights, shapes (rectangle, ellipse, line, arrow), a picture from the device, signing in a box, the stamp menu, undo and redo, and the colour and size of what is selected · <code>[(annotations)]</code> is everything put on the pages: an array of plain objects, placed and sized in points (1/72 inch) from the top-left of the page as shown, the same coordinates <code>stamp()</code> of @wirabyte/w-pdfmaker takes · <code>[stamps]</code> fills the stamp menu: pictures (<code>image</code>) or text (<code>text</code>); text with a <code>borderColor</code> is a rubber stamp · the save button calls <code>save()</code>, which writes everything into the file, emits <code>(onSave)</code> with <code>{ bytes, blob, file, annotations, pages }</code> and then shows the saved file in place, staying on the same page (<code>applyOnSave</code>, true by default): the annotations are part of the pages now, and the array is empty again · <code>[applyOnSave]="false"</code> leaves the screen as it was after a save · <code>(onDirtyChange)</code> says whether something waits to be saved · text boxes are written with TH Sarabun New, the font bundled in w-pdfmaker: for the same line breaks on screen, load that font in the app or set <code>[textFont]</code> · only pictures can be rotated one by one.',
      },
    },
    forms: {
      title: { th: 'ฟอร์มในไฟล์', en: 'Form fields' },
      text: {
        th: 'ช่องฟอร์มของไฟล์ (ข้อความ ข้อความหลายบรรทัด ช่องติ๊ก ตัวเลือก และรายการ) กรอกได้โดยไม่ต้องตั้ง <code>editable</code> ปิดได้ด้วย <code>features.forms</code> · ไฟล์ที่มีฟอร์มจะมีปุ่มบันทึก และ pdf.js เป็นผู้เขียนค่าลงไฟล์เอง · <code>(onFormChange)</code> ส่ง <code>{ name, value, values }</code> ทุกครั้งที่กรอก และ <code>getFormValues()</code> คืนค่าของช่องในหน้าที่แสดงแล้ว ตามชื่อช่อง · ข้อจำกัด: ภาษาไทยที่พิมพ์ในช่องจะแสดงในไฟล์ได้หรือไม่ขึ้นกับฟอนต์ที่ฝังอยู่ในไฟล์นั้น และหน้าที่เพิ่มมาจากไฟล์อื่นจะแสดงช่องฟอร์มเป็นภาพ กรอกไม่ได้',
        en: 'The form fields of a file (text, multi-line text, checkboxes, radio buttons, dropdowns and lists) can be filled in without <code>editable</code>; <code>features.forms</code> turns that off · a file with a form gets the save button, and pdf.js itself writes the values into the file · <code>(onFormChange)</code> gives <code>{ name, value, values }</code> on every change, and <code>getFormValues()</code> returns the values of the fields on pages already shown, by field name · limits: whether Thai typed into a field shows in the file depends on the fonts inside that file, and pages added from another file show their form fields as a picture that cannot be filled in.',
      },
    },
    pages: {
      title: { th: 'จัดการหน้า', en: 'Page organiser' },
      text: {
        th: 'เมื่อ <code>editable</code> หน้าย่อในแถบข้างจะมีปุ่มเลื่อนหน้าไปก่อนหรือหลัง (หรือลากวาง) หมุนหน้า ลบหน้า และเพิ่มหน้าจากไฟล์ PDF อื่น ปิดได้ด้วย <code>features.pages</code> · ปุ่มหมุนแสดงเมื่อส่ง <code>pdfLib</code> มาเท่านั้น · จากโค้ดใช้ <code>movePage(from, to)</code>, <code>rotatePage(index)</code>, <code>removePage(index)</code> (ตำแหน่งนับจาก 0) และ <code>addPages(source, after?)</code> · <code>(pagesChange)</code> ส่งลำดับหน้าใหม่เป็น <code>{ file, page, rotation }</code> · annotation อยู่กับหน้าของมันเมื่อย้ายหน้า และหายไปพร้อมหน้าที่ลบ · ย้อนกลับและทำซ้ำใช้กับหน้าได้ด้วย · ปุ่มหมุนบนแถบเครื่องมือหลักหมุนทุกหน้าบนจอเท่านั้น ไม่ถูกบันทึก · ข้อจำกัด: การย้าย ลบ หรือเพิ่มหน้าทำให้ไฟล์ถูกสร้างใหม่ตอนบันทึก สารบัญ (bookmarks) และช่องฟอร์มของไฟล์เดิมจึงไม่ถูกนำไปด้วย ซึ่งเป็นข้อจำกัดของ <code>merge</code> ใน w-pdfmaker',
        en: 'While <code>editable</code>, the thumbnails in the sidebar get buttons to move a page earlier or later (or drag it), turn it, delete it, and add the pages of another PDF; <code>features.pages</code> turns them off · the turn buttons show only when <code>pdfLib</code> was handed over · from code: <code>movePage(from, to)</code>, <code>rotatePage(index)</code>, <code>removePage(index)</code> (positions from 0) and <code>addPages(source, after?)</code> · <code>(pagesChange)</code> gives the new order as <code>{ file, page, rotation }</code> · annotations stay with their page when it moves, and go with a page that is removed · undo and redo cover pages too · the rotate button of the main toolbar turns every page on screen only and is not saved · limit: moving, removing or adding pages rebuilds the file when it is saved, so the bookmarks and form fields of the original are not carried over (a limit of <code>merge</code> in w-pdfmaker).',
      },
    },
    methods: {
      title: { th: 'สั่งงานจากโค้ด', en: 'From code' },
      text: {
        th: 'เรียกผ่าน template reference (<code>#viewer</code>) หรือ <code>@ViewChild(WuPdfViewer)</code> · <code>save()</code> เขียนทุกอย่างลงไฟล์ ส่ง <code>(onSave)</code> และคืนค่าเดียวกัน (<code>null</code> เมื่อไม่สำเร็จ) · <code>toBytes()</code> / <code>toBlob()</code> คืนไฟล์พร้อมการแก้ไขโดยหน้าจอไม่เปลี่ยน · <code>download()</code> และ <code>print()</code> ใช้ไฟล์พร้อมการแก้ไขล่าสุด · <code>addStamp(stamp, { page, x, y })</code> วางตราและเลือกไว้ · <code>addAnnotation()</code>, <code>removeAnnotation()</code>, <code>clearAnnotations()</code>, <code>select()</code> · <code>goToPage()</code>, <code>setZoom()</code>, <code>rotate()</code> · <code>find(query)</code> ทำเครื่องหมายทุกจุดที่พบ แล้วคืนจำนวน · <code>setTool()</code>, <code>undo()</code>, <code>redo()</code> · <code>markSaved()</code> ใช้เมื่อแอปเก็บ annotations เองแล้ว และ <code>reload()</code> เปิด <code>src</code> ใหม่โดยทิ้งสิ่งที่ยังไม่บันทึก',
        en: 'Call them through a template reference (<code>#viewer</code>) or <code>@ViewChild(WuPdfViewer)</code> · <code>save()</code> writes everything into the file, emits <code>(onSave)</code> and resolves with the same event (<code>null</code> when it failed) · <code>toBytes()</code> / <code>toBlob()</code> give the file with the changes and leave the screen alone · <code>download()</code> and <code>print()</code> use the file with the changes so far · <code>addStamp(stamp, { page, x, y })</code> places a stamp and selects it · <code>addAnnotation()</code>, <code>removeAnnotation()</code>, <code>clearAnnotations()</code>, <code>select()</code> · <code>goToPage()</code>, <code>setZoom()</code>, <code>rotate()</code> · <code>find(query)</code> marks every match and resolves with how many there are · <code>setTool()</code>, <code>undo()</code>, <code>redo()</code> · <code>markSaved()</code> is for apps that stored the annotations themselves, and <code>reload()</code> opens <code>src</code> again, dropping what was not saved.',
      },
    },
    server: {
      title: { th: 'บันทึกบนเซิร์ฟเวอร์', en: 'Saving on a server' },
      text: {
        th: 'annotations เป็น JSON ธรรมดา แอปจึงส่งไปให้ API แล้วให้เซิร์ฟเวอร์เขียนลงไฟล์ต้นฉบับเองได้ โดยไม่ต้องส่งไฟล์ทั้งไฟล์กลับไป · <code>wuPdfStampContent()</code> แปลง annotations ของหนึ่งหน้าเป็น content ที่ <code>stamp()</code> ของ @wirabyte/w-pdfmaker รับ เพราะใช้พิกัดเดียวกัน · import ได้จาก <code>@wirabyte/ui/pdfviewer</code> หรือ <code>@wirabyte/ui/core</code> · รูปต้องเป็น data URL แบบ PNG หรือ JPEG และหมุนเรียบร้อยแล้ว (viewer ทำสองอย่างนี้ให้ก่อนบันทึกเองเท่านั้น) · <code>wuPdfToBottomLeft(box, pageSize)</code> แปลงกล่องเป็นพิกัดจากมุมล่างซ้าย สำหรับไลบรารีที่วาดลงหน้าโดยตรง · หลังแอปเก็บ annotations แล้ว เรียก <code>markSaved()</code> เพื่อบอกว่าไม่มีอะไรรอบันทึก',
        en: 'Annotations are plain JSON, so the app can send them to its API and let the server write them into the original file, without sending the whole file back · <code>wuPdfStampContent()</code> turns the annotations of one page into content for <code>stamp()</code> of @wirabyte/w-pdfmaker, which takes the same coordinates · import it from <code>@wirabyte/ui/pdfviewer</code> or <code>@wirabyte/ui/core</code> · pictures must be PNG or JPEG data URLs and already turned (the viewer does both only before it saves by itself) · <code>wuPdfToBottomLeft(box, pageSize)</code> gives a box measured from the bottom-left corner, for libraries that draw into a page directly · once the app has stored the annotations, call <code>markSaved()</code> so nothing waits to be saved.',
      },
    },
    tokens: {
      title: { th: 'ปรับหน้าตาด้วย token', en: 'Theming tokens' },
      text: {
        th: 'viewer อ่านตัวแปร <code>--wu-pdf-*</code>: ความสูง มุมโค้ง พื้นหลังของพื้นที่หน้าและแถบเครื่องมือ ขนาดปุ่ม ความกว้างแถบข้าง เงาของหน้า ขนาดจุดจับ สีของคำที่ค้นพบ และฟอนต์ของกล่องข้อความ กำหนดที่ <code>:root</code> สำหรับทั้งแอป หรือที่ class ที่ส่งผ่าน <code>styleClass</code> สำหรับ viewer ตัวเดียว · <code>height</code> ตั้งค่า <code>--wu-pdf-height</code> ของตัวนั้น · รายการทั้งหมดอยู่ในแท็บปรับแต่ง',
        en: 'The viewer reads the <code>--wu-pdf-*</code> variables: height, corner radius, the background behind the pages and of the toolbar, button size, sidebar width, the shadow of a page, handle size, the colours of search matches and the font of text boxes. Set them on <code>:root</code> for the whole app, or on a class passed through <code>styleClass</code> for one viewer · <code>height</code> sets <code>--wu-pdf-height</code> of that viewer · the full list is on the Styling tab.',
      },
    },
    keyboard: {
      title: { th: 'คีย์บอร์ดและ ARIA', en: 'Keyboard and ARIA' },
      text: {
        th: '<code>Ctrl</code> + <code>F</code> (หรือ <code>⌘</code> + <code>F</code>) เปิดช่องค้นหาเมื่อโฟกัสอยู่ใน viewer · ในช่องค้นหา <code>Enter</code> ไปจุดถัดไป และ <code>Shift</code> + <code>Enter</code> ย้อนกลับ · <code>Esc</code> ปิดเมนูที่เปิดอยู่ ปิดช่องค้นหา ยกเลิกการเลือก แล้วกลับไปที่เครื่องมือเลือก ตามลำดับ · เมื่อ <code>editable</code> และถือเครื่องมือเลือกอยู่ annotation ทุกชิ้นกด <code>Tab</code> ไปถึงได้ · ลูกศรย้ายชิ้นที่เลือกทีละ 1 point (<code>Shift</code> + ลูกศร ทีละ 10) · <code>Delete</code> หรือ <code>Backspace</code> ลบ · <code>Enter</code> แก้ข้อความในกล่องข้อความ และ <code>Esc</code> จบการพิมพ์ · <code>Ctrl</code> + <code>Z</code> ย้อนกลับ · <code>Ctrl</code> + <code>Y</code> หรือ <code>Ctrl</code> + <code>Shift</code> + <code>Z</code> ทำซ้ำ · viewer เป็น <code>role="region"</code> ที่มีชื่อ (<code>ariaLabel</code> ค่าเริ่มต้นจาก locale) แถบเครื่องมือเป็น <code>role="toolbar"</code> ปุ่มทุกปุ่มมีชื่อตามภาษาของแอป ปุ่มที่เปิดปิดได้บอกสถานะด้วย <code>aria-pressed</code> แต่ละหน้าเป็นกลุ่มที่มีชื่อ จำนวนที่ค้นพบประกาศผ่าน <code>aria-live</code> และมี <code>aria-busy</code> ระหว่างโหลดและบันทึก',
        en: '<code>Ctrl</code> + <code>F</code> (or <code>⌘</code> + <code>F</code>) opens the find bar while focus is inside the viewer · in the find box <code>Enter</code> goes to the next match and <code>Shift</code> + <code>Enter</code> to the previous one · <code>Esc</code> closes the open menu, then the find bar, then clears the selection, then goes back to the select tool · while <code>editable</code> with the select tool in hand, every annotation can be reached with <code>Tab</code> · the arrow keys move the selected one by 1 point (<code>Shift</code> + arrow by 10) · <code>Delete</code> or <code>Backspace</code> removes it · <code>Enter</code> edits the text of a text box and <code>Esc</code> ends typing · <code>Ctrl</code> + <code>Z</code> undoes · <code>Ctrl</code> + <code>Y</code> or <code>Ctrl</code> + <code>Shift</code> + <code>Z</code> redoes · the viewer is a named <code>role="region"</code> (<code>ariaLabel</code>, from the locale by default), the bars are <code>role="toolbar"</code>, every button has a name in the app\'s language, toggles say their state with <code>aria-pressed</code>, each page is a named group, the number of matches is announced through <code>aria-live</code>, and <code>aria-busy</code> is set while loading and saving.',
      },
    },
  },
  code: {
    install: `npm install pdfjs-dist @wirabyte/w-pdfmaker @cantoo/pdf-lib`,
    setup: `// app.config.ts หรือ providers ของ AppModule
import { provideWuPdfViewer } from '@wirabyte/ui/pdfviewer';

providers: [
  provideWuPdfViewer({
    pdfjs: () => import('pdfjs-dist'),               // จำเป็น: ใช้แสดงไฟล์
    workerSrc: 'assets/pdfjs/pdf.worker.min.mjs',    // ค่าเริ่มต้น
    pdfmake: () => import('@wirabyte/w-pdfmaker'),   // บันทึก annotation และลำดับหน้าที่เปลี่ยน
    pdfLib: () => import('@cantoo/pdf-lib'),         // บันทึกหน้าที่หมุนในแถบจัดการหน้า
  }),
]`,
    worker: `"assets": [
  { "glob": "**/*", "input": "public" },
  { "glob": "pdf.worker.min.mjs", "input": "node_modules/pdfjs-dist/build", "output": "assets/pdfjs" }
]`,
    basic: `<wu-pdf-viewer src="pdf/memo.pdf" [height]="520" [(page)]="page" (onLoad)="pages = $event.pages"></wu-pdf-viewer>

<p>หน้า {{ page }} จาก {{ pages }}</p>`,
    parts: `<!-- ปิดบางส่วน: ไม่มีแถบข้าง พิมพ์ ดาวน์โหลด เต็มจอ และหมุน -->
<wu-pdf-viewer src="pdf/memo.pdf" [height]="460"
  [features]="{ sidebar: false, print: false, download: false, fullscreen: false, rotate: false }"></wu-pdf-viewer>

<!-- ไม่มีแถบเครื่องมือ แสดงทั้งหน้าในกรอบ -->
<wu-pdf-viewer src="pdf/memo.pdf" [height]="460" zoom="page-fit" [features]="{ toolbar: false }"></wu-pdf-viewer>`,
    password: `<wu-pdf-viewer src="pdf/locked.pdf" [height]="360" [features]="{ toolbar: false }"
  (onLoad)="lockedPages = $event.pages"></wu-pdf-viewer>`,
    editing: `<wu-pdf-viewer src="pdf/memo.pdf" [height]="640" [editable]="true" [stamps]="stamps"
  [(annotations)]="annotations" (onDirtyChange)="dirty = $event" (onSave)="saved($event)"></wu-pdf-viewer>

<p>annotations: {{ annotations.length }} · dirty: {{ dirty }} · saved: {{ savedSize }}</p>
<pre>{{ summary() }}</pre>`,
    forms: `<wu-pdf-viewer src="pdf/form.pdf" [height]="520" [features]="{ sidebar: false, rotate: false, find: false }"
  (onFormChange)="formChanged($event)" (onSave)="formSaved($event)"></wu-pdf-viewer>

<p>{{ lastField }} · {{ formValues }} · saved: {{ formSize }}</p>`,
    pages: `<wu-pdf-viewer #organizer src="pdf/memo.pdf" [height]="560" [editable]="true" [sidebarVisible]="true"
  [features]="{ text: false, draw: false, highlight: false, shapes: false, image: false, stamps: false, signature: false }"
  (pagesChange)="pageOrder = order($event)"></wu-pdf-viewer>

<wu-button label="เพิ่มหน้าจากไฟล์แนบ" icon="wi wi-plus" (onClick)="addAttachment(organizer)"></wu-button>
<p>pagesChange: {{ pageOrder }}</p>`,
    methods: `<wu-pdf-viewer #viewer src="pdf/memo.pdf" [height]="560" [editable]="true"></wu-pdf-viewer>

<wu-button label="ประทับตราที่หน้า 1" icon="wi wi-stamp" (onClick)="stampFirstPage(viewer)"></wu-button>
<wu-button label="เพิ่มข้อความที่หน้า 2" icon="wi wi-pencil" severity="secondary" [outlined]="true" (onClick)="addNote(viewer)"></wu-button>
<wu-button label="ไปหน้า 3" severity="secondary" [outlined]="true" (onClick)="viewer.goToPage(3)"></wu-button>
<wu-button label="ซูม 150%" severity="secondary" [outlined]="true" (onClick)="viewer.setZoom(1.5)"></wu-button>
<wu-button label="พอดีหน้า" severity="secondary" [outlined]="true" (onClick)="viewer.setZoom('page-fit')"></wu-button>
<wu-button label="ค้นหา A4" icon="wi wi-search" severity="secondary" [outlined]="true" (onClick)="search(viewer)"></wu-button>
<wu-button label="toBytes()" severity="secondary" [outlined]="true" (onClick)="measure(viewer)"></wu-button>
<wu-button label="save()" icon="wi wi-save" (onClick)="saveNow(viewer)"></wu-button>

<p>find('A4'): {{ found }} · {{ size }}</p>`,
    server: `// บนเซิร์ฟเวอร์ (Node.js): เขียน annotations ที่แอปส่งมาลงไฟล์ต้นฉบับ
import pdfmake from '@wirabyte/w-pdfmaker';
import { wuPdfStampContent, WuPdfAnnotation } from '@wirabyte/ui/core';

export function writeAnnotations(pdf: Buffer, annotations: WuPdfAnnotation[]): Promise<Buffer> {
  // annotation ของเอกสารที่เปิด (ไม่มี file) ทีละหน้า
  const own = annotations.filter((a) => !a.file);
  return pdfmake.stamp(pdf, ({ pageNumber }) => {
    const content = wuPdfStampContent(own.filter((a) => a.page === pageNumber));
    return content.length ? content : null;   // หน้านี้ไม่มีอะไรต้องเขียน
  });
}`,
    tokens: `<wu-pdf-viewer src="pdf/memo.pdf" [height]="420" styleClass="paper-viewer" [features]="{ sidebar: false }"></wu-pdf-viewer>`,
  },
  ts: {
    basic: `page = 1;
pages = 0;`,
    parts: `// ค่าเริ่มต้นของทุก viewer ในแอป: [features] ของแต่ละตัวทับค่านี้อีกชั้น
provideWuPdfViewer({
  pdfjs: () => import('pdfjs-dist'),
  features: {
    print: false,
    open: true,   // ปุ่มเปิดไฟล์จากเครื่อง (ปกติปิดอยู่)
  },
})`,
    password: `lockedPages = 0;`,
    editing: `import { WuPdfAnnotation, WuPdfSaveEvent, WuPdfStamp } from '@wirabyte/ui/pdfviewer';

annotations: WuPdfAnnotation[] = [];
dirty = false;
savedSize = '';

stamps: WuPdfStamp[] = [
  // รูปภาพ: data URL หรือ URL ที่หน้าเว็บโหลดได้
  { id: 'check', label: 'เครื่องหมายถูก', image: 'pdf/check.svg', width: 32 },
  // ข้อความ
  { id: 'name', label: 'นางสาวสมมติ ตัวอย่าง', text: 'นางสาวสมมติ ตัวอย่าง' },
  // ข้อความที่มี borderColor เป็นตรายาง
  {
    id: 'received',
    label: 'ตรารับเอกสาร',
    text: 'โรงเรียนสมมติวิทยา\\nรับที่ 1234\\nวันที่ 1 ธ.ค. 2569 เวลา 09.30 น.',
    width: 180,
    color: '#1e40af',
    bold: true,
    align: 'center',
    borderColor: '#1e40af',
    borderWidth: 1.5,
    radius: 4,
  },
];

saved(event: WuPdfSaveEvent): void {
  // event.file พร้อมส่งด้วย FormData · event.annotations คือรายการที่เขียนลงไฟล์แล้ว
  this.savedSize = (event.bytes.length / 1024).toFixed(1) + ' KB';
}

summary(): string {
  return JSON.stringify(this.annotations.map((a) => ({ type: a.type, page: a.page, x: Math.round(a.x), y: Math.round(a.y) })));
}`,
    forms: `import { WuPdfFormChangeEvent, WuPdfSaveEvent } from '@wirabyte/ui/pdfviewer';

lastField = '';
formValues = '{}';
formSize = '';

formChanged(event: WuPdfFormChangeEvent): void {
  this.lastField = event.name;                      // ชื่อช่องในไฟล์
  this.formValues = JSON.stringify(event.values);   // ค่าของทุกช่อง ตามชื่อช่อง
}

formSaved(event: WuPdfSaveEvent): void {
  this.formSize = (event.bytes.length / 1024).toFixed(1) + ' KB';
}`,
    pages: `import { WuPdfPageRef, WuPdfViewer } from '@wirabyte/ui/pdfviewer';

pageOrder = '';

// file: '' คือเอกสารที่เปิดอยู่ ค่าอื่นคือไฟล์ที่เพิ่มเข้ามา · rotation: องศาที่หมุนเพิ่ม
order(pages: WuPdfPageRef[]): string {
  return pages.map((p) => (p.file ? p.file + ':' : '') + p.page + (p.rotation ? ' (' + p.rotation + '°)' : '')).join(', ');
}

async addAttachment(viewer: WuPdfViewer): Promise<void> {
  const file = await fetch('pdf/attachment.pdf');
  // ต่อท้ายหน้าสุดท้าย · addPages(source, 2) = ต่อจากหน้า 2
  await viewer.addPages(await file.arrayBuffer());
}`,
    methods: `import { WuPdfStamp, WuPdfViewer } from '@wirabyte/ui/pdfviewer';

approved: WuPdfStamp = {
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

async stampFirstPage(viewer: WuPdfViewer): Promise<void> {
  // x / y: มุมบนซ้ายของตรา หน่วยเป็น point นับจากมุมบนซ้ายของหน้า
  // ไม่ส่งตำแหน่ง = กลางส่วนที่เห็นของหน้าปัจจุบัน
  await viewer.addStamp(this.approved, { page: 1, x: 440, y: 40 });
  viewer.goToPage(1);
}

addNote(viewer: WuPdfViewer): void {
  // height: ความสูงตามข้อความจริงเมื่อแสดงแล้ว
  viewer.addAnnotation({ type: 'text', page: 2, x: 60, y: 720, width: 240, height: 24, text: 'ตรวจรายการแล้ว', fontSize: 16, color: '#1e3a8a' });
  viewer.goToPage(2);
}

async search(viewer: WuPdfViewer): Promise<void> {
  this.found = await viewer.find('A4');   // จำนวนที่พบ
}

async measure(viewer: WuPdfViewer): Promise<void> {
  const bytes = await viewer.toBytes();   // ไฟล์พร้อมการแก้ไข โดยหน้าจอไม่เปลี่ยน
  this.size = 'toBytes(): ' + (bytes.length / 1024).toFixed(1) + ' KB';
}

async saveNow(viewer: WuPdfViewer): Promise<void> {
  const event = await viewer.save();      // null เมื่อไม่สำเร็จ ((onError) บอกสาเหตุ)
  if (event) this.size = 'save(): ' + (event.bytes.length / 1024).toFixed(1) + ' KB';
}`,
  },
  css: {
    tokens: `/* styles.css ของแอป */
.paper-viewer {
  --wu-pdf-bg: color-mix(in srgb, var(--wu-primary-color) 10%, var(--wu-card-bg));
  --wu-pdf-radius: 16px;
  --wu-pdf-button-size: 2.5rem;
  --wu-pdf-page-shadow: 0 0 0 1px var(--wu-border);
  --wu-pdf-hit-bg: rgba(34, 197, 94, 0.4);
}`,
  },
  api: [
    {
      id: 'api-inputs',
      title: 'Inputs',
      rows: [
        row('src', 'string | URL | Blob | ArrayBuffer | Uint8Array', undefined, 'ไฟล์: URL, data URL, Blob / File หรือ bytes ของไฟล์', 'The file: a URL, a data URL, a Blob / File, or the bytes of the file'),
        row('password', 'string', undefined, 'รหัสผ่านของไฟล์ ไม่ส่งมา viewer จะถามผู้ใช้', 'The password of the file; without it the viewer asks'),
        row('httpHeaders', 'Record<string, string>', undefined, "header ที่ส่งไปกับคำขอเมื่อ src เป็น URL เช่น { Authorization: 'Bearer …' }", "Headers sent with the request when src is a URL, e.g. { Authorization: 'Bearer …' }"),
        row('withCredentials', BOOL, 'false', 'ส่ง cookie ไปกับคำขอเมื่อ src เป็น URL ของ origin อื่น', 'Send cookies with the request when src is a URL on another origin'),
        row('filename', 'string', undefined, 'ชื่อไฟล์ที่ดาวน์โหลดและบันทึก (ค่าเริ่มต้น: ชื่อใน src หรือ document.pdf)', 'Name of the downloaded and the saved file (default: the name in src, or document.pdf)'),
        row('height', 'number | string', 'theme (40rem)', 'ความสูงของ viewer: number เป็น px หรือหน่วย CSS', 'Height of the viewer: a number in px, or any CSS length'),
        row('page', 'number', '1', 'หน้าที่แสดง เริ่มจาก 1 · two-way: [(page)]', 'The page shown, from 1 · two-way: [(page)]'),
        row('zoom', 'WuPdfZoom', "'auto'", "'auto', 'page-width', 'page-fit' หรือตัวเลข (1 = 100%) · two-way: [(zoom)]", "'auto', 'page-width', 'page-fit' or a number (1 = 100%) · two-way: [(zoom)]"),
        row('rotation', 'number', '0', 'องศาที่หมุนทุกหน้าบนจอ: 0, 90, 180 หรือ 270 ไม่ถูกบันทึก · two-way: [(rotation)]', 'Degrees every page is turned on screen: 0, 90, 180 or 270. Not saved · two-way: [(rotation)]'),
        row('editable', BOOL, 'false', 'แสดงเครื่องมือแก้ไข และเพิ่ม ย้าย ลบ annotation ได้', 'Shows the editing tools and lets annotations be added, moved and removed'),
        row('features', 'Partial<WuPdfViewerFeatures>', undefined, 'ส่วนที่เปิดหรือปิดของ viewer ตัวนี้ ทับค่าจาก provideWuPdfViewer({ features })', 'Parts to turn on or off for this viewer, over provideWuPdfViewer({ features })'),
        row('options', 'WuPdfViewerOptions', undefined, 'การตั้งค่าของ viewer ตัวนี้เท่านั้น ทับค่าจาก provideWuPdfViewer()', 'Settings for this viewer only, over provideWuPdfViewer()'),
        row('annotations', 'WuPdfAnnotation[]', '[]', 'สิ่งที่วางบนหน้า · two-way: [(annotations)]', 'What is drawn over the pages · two-way: [(annotations)]'),
        row('stamps', 'WuPdfStamp[]', '[]', 'รายการในเมนูตราประทับ: ลายเซ็น ชื่อ ตรารับเอกสาร', 'Ready-made things for the stamp menu: signatures, names, "received" stamps'),
        row('tool', 'WuPdfTool', "'select'", 'เครื่องมือที่ใช้อยู่ · two-way: [(tool)]', 'The tool in hand · two-way: [(tool)]'),
        row('toolDefaults', 'Partial<WuPdfToolDefaults>', undefined, 'สีและขนาดเริ่มต้นของเครื่องมือ', 'Colours and sizes the tools start with'),
        row('sidebarVisible', BOOL, 'false', 'แถบข้างเปิดอยู่หรือไม่ · two-way: [(sidebarVisible)]', 'Whether the sidebar is open · two-way: [(sidebarVisible)]'),
        row('applyOnSave', BOOL, 'true', 'หลัง save() แสดงไฟล์ที่บันทึกแทนที่เดิม: annotations กลายเป็นส่วนหนึ่งของหน้า', 'After save(), show the saved file: the annotations become part of the pages'),
        row('textFont', 'string', 'theme', 'ฟอนต์ (CSS font family) ของกล่องข้อความบนจอ ใช้ฟอนต์เดียวกับไฟล์ที่บันทึก (TH Sarabun New) เพื่อให้ตัดบรรทัดตรงกัน', 'CSS font family of text boxes on screen. Use the font the saved file gets (TH Sarabun New) for the same line breaks'),
        row('ariaLabel', 'string', 'locale', 'ชื่อของ viewer สำหรับ screen reader', 'Accessible name of the viewer'),
        STYLE_ROW,
      ],
    },
    {
      id: 'api-outputs',
      title: 'Outputs',
      typeLabel: 'Event',
      rows: [
        row('onLoad', 'WuPdfLoadEvent', undefined, 'เปิดไฟล์แล้วและหน้าแรกแสดงอยู่', 'The file is open and its first page is on screen'),
        row('onError', 'WuPdfErrorEvent', undefined, 'เปิด บันทึก หรือพิมพ์ไม่สำเร็จ', 'Opening, saving or printing failed'),
        row('onSave', 'WuPdfSaveEvent', undefined, 'save() เสร็จแล้ว พร้อมไฟล์ใหม่', 'save() finished: the new file'),
        row('onFormChange', 'WuPdfFormChangeEvent', undefined, 'มีการกรอกช่องฟอร์มของไฟล์', 'A form field of the file was filled in'),
        row('onDirtyChange', BOOL, undefined, 'มีสิ่งที่รอบันทึก หรือไม่มีแล้ว', 'Something waits to be saved, or no longer does'),
        row('onSelect', 'WuPdfAnnotation | null', undefined, 'เลือก annotation (null = ไม่ได้เลือกอะไร)', 'An annotation was selected (null: nothing is)'),
        row('pagesChange', 'WuPdfPageRef[]', undefined, 'ลำดับหน้าหลังย้าย หมุน ลบ หรือเพิ่มหน้า', 'The pages after one was moved, turned, removed or added'),
        row(
          'pageChange · zoomChange · rotationChange · annotationsChange · toolChange · sidebarVisibleChange',
          'number · WuPdfZoom · number · WuPdfAnnotation[] · WuPdfTool · boolean',
          undefined,
          'คู่ของ input แบบ two-way',
          'The other half of the two-way inputs'
        ),
      ],
    },
    {
      id: 'api-methods',
      title: { th: 'Methods', en: 'Methods' },
      typeLabel: { th: 'คืนค่า', en: 'Returns' },
      note: {
        th: 'เรียกผ่าน template reference เช่น #viewer หรือ #viewer="wuPdfViewer" หรือ @ViewChild(WuPdfViewer)',
        en: 'Call them through a template reference such as #viewer or #viewer="wuPdfViewer", or @ViewChild(WuPdfViewer).',
      },
      rows: [
        row('save()', 'Promise<WuPdfSaveEvent | null>', undefined, 'เขียนทุกอย่างลงไฟล์และส่ง (onSave) · null เมื่อไม่สำเร็จ', 'Writes every change into the file and emits (onSave) · null when it failed'),
        row('toBytes() · toBlob()', 'Promise<Uint8Array> · Promise<Blob>', undefined, 'ไฟล์พร้อมการแก้ไข โดยหน้าจอไม่เปลี่ยน', 'The document with every change written into it, without changing the screen'),
        row('download()', 'Promise<void>', undefined, 'ดาวน์โหลดไฟล์พร้อมการแก้ไขล่าสุด', 'Downloads the document with the changes so far'),
        row('print()', 'Promise<void>', undefined, 'พิมพ์ไฟล์พร้อมการแก้ไขล่าสุด ผ่านการพิมพ์ PDF ของเบราว์เซอร์', "Prints the document with the changes so far, through the browser's own PDF printing"),
        row('reload()', 'Promise<void>', undefined, 'เปิด src ใหม่ตั้งแต่ต้น ทิ้งสิ่งที่ยังไม่บันทึก', 'Opens src again from the start, dropping what was not saved'),
        row('goToPage(n) · previousPage() · nextPage()', 'void', undefined, 'เลื่อนไปที่หน้า (เริ่มจาก 1)', 'Scrolls to a page (from 1)'),
        row('setZoom(zoom) · zoomIn() · zoomOut()', 'void', undefined, "ตั้งขนาดการแสดงผล: ตัวเลข (1 = 100%) หรือ 'auto', 'page-width', 'page-fit'", "Sets the zoom: a number (1 = 100%) or 'auto', 'page-width', 'page-fit'"),
        row('rotate(direction = 1)', 'void', undefined, 'หมุนทุกหน้าบนจอ 90 องศาตามเข็มนาฬิกา (-1 = ทวนเข็ม) ไฟล์ไม่เปลี่ยน', 'Turns every page a quarter clockwise on screen (-1 the other way). The file is not changed'),
        row('find(query, matchCase?) · findNext() · findPrevious()', 'Promise<number> · void', undefined, 'ค้นหาทั้งเอกสารและทำเครื่องหมายทุกจุดที่พบ คืนจำนวนที่พบ', 'Searches the document and marks every match; resolves with how many there are'),
        row('setTool(tool)', 'void', undefined, 'หยิบเครื่องมือ', 'Picks a tool up'),
        row('addStamp(stamp, { page?, x?, y? })', 'Promise<WuPdfAnnotation | null>', undefined, 'วางตราบนหน้าและเลือกไว้ · ไม่ส่งตำแหน่ง = กลางส่วนที่เห็นของหน้าปัจจุบัน · x / y คือมุมบนซ้าย หน่วยเป็น point', 'Puts a stamp on a page and selects it · without a place it lands in the middle of what is visible of the current page · x / y are the top-left corner in points'),
        row('addAnnotation(annotation)', 'WuPdfAnnotation', undefined, 'เพิ่ม annotation และคืนค่าที่เก็บไว้จริง (มี id แล้ว และอยู่ในหน้า)', 'Adds an annotation and returns it as kept (given an id, moved onto its page)'),
        row('removeAnnotation(id?) · clearAnnotations()', 'void', undefined, 'ลบ annotation ตาม id (ค่าเริ่มต้น: ชิ้นที่เลือก) · ลบทั้งหมด', 'Removes an annotation by id (default: the selected one) · removes everything'),
        row('select(id)', 'void', undefined, 'เลือก annotation ตาม id (null = ไม่เลือก)', 'Selects an annotation by id (null: nothing)'),
        row('setStyle(patch)', 'void', undefined, 'เปลี่ยนสี ขนาด หรือรูปแบบของชิ้นที่เลือก หรือของสิ่งที่เครื่องมือจะวาดต่อไป', 'Changes the selected annotation, or what the tool in hand draws next'),
        row('undo() · redo()', 'void', undefined, 'ย้อนกลับและทำซ้ำ (annotations และหน้า)', 'Undo and redo (annotations and pages)'),
        row('movePage(from, to) · removePage(index)', 'void', undefined, 'ย้ายหรือลบหน้า (ตำแหน่งนับจาก 0)', 'Moves or removes a page (positions from 0)'),
        row('rotatePage(index, direction = 1)', 'void', undefined, 'หมุนหนึ่งหน้าในไฟล์ 90 องศา บันทึกไปกับเอกสาร ต้องมี pdfLib', 'Turns one page in the file by a quarter. Saved with the document; needs pdfLib'),
        row('addPages(source, after?)', 'Promise<void>', undefined, 'เพิ่มหน้าของ PDF อื่นต่อจากตำแหน่ง after (เริ่มจาก 1 · ค่าเริ่มต้น: ต่อท้าย)', 'Adds the pages of another PDF after position after (from 1; default: after the last page)'),
        row('getFormValues()', 'Record<string, unknown>', undefined, 'ค่าของช่องฟอร์มที่กรอกแล้ว และของช่องในหน้าที่แสดงแล้ว ตามชื่อช่อง', 'The values of the fields filled in so far (and of the fields on pages already shown), by field name'),
        row('markSaved()', 'void', undefined, 'ถือว่าสิ่งที่อยู่บนจอบันทึกแล้ว (เช่น หลังแอปเก็บ annotations เอง)', 'Treats what is on screen as saved (after the app stored the annotations itself, say)'),
        row('hasChanges', BOOL, undefined, 'true เมื่อมีสิ่งที่รอบันทึก (property)', 'True while something waits to be saved (a property)'),
      ],
    },
    {
      id: 'api-features',
      title: 'WuPdfViewerFeatures',
      note: {
        th: 'ใช้กับ [features] และ provideWuPdfViewer({ features }) · ส่วนของการแก้ไขแสดงเมื่อ editable เท่านั้น',
        en: 'For [features] and provideWuPdfViewer({ features }) · the editing parts only show while the viewer is editable.',
      },
      rows: [
        feature('toolbar', 'แถบเครื่องมือทั้งแถบเหนือหน้าเอกสาร', 'The whole bar above the pages'),
        feature('sidebar', 'แถบข้างและปุ่มเปิดแถบข้าง', 'The panel beside the pages and its button'),
        feature('thumbnails', 'รายการหน้าย่อในแถบข้าง', 'The list of small pages in the sidebar'),
        feature('outline', 'สารบัญของเอกสารในแถบข้าง', "The document's own table of contents in the sidebar"),
        feature('navigation', 'ปุ่มหน้าก่อนหน้า ถัดไป และช่องเลขหน้า', 'Previous / next and the page number box'),
        feature('zoom', 'ย่อขยาย', 'Zoom'),
        feature('rotate', 'ปุ่มหมุนหน้าบนจอ', 'The button that turns the pages on screen'),
        feature('find', 'ค้นหาในเอกสาร', 'Search in the document'),
        feature('open', 'ปุ่มเปิดไฟล์จากเครื่อง', 'A button to open a file from the device', 'false'),
        feature('download', 'ปุ่มดาวน์โหลด', 'The download button'),
        feature('print', 'ปุ่มพิมพ์', 'The print button'),
        feature('fullscreen', 'ปุ่มแสดงเต็มจอ', 'The full screen button'),
        feature('textSelection', 'เลือกและคัดลอกข้อความ', 'Selecting and copying text'),
        feature('links', 'ลิงก์ภายในเอกสารและลิงก์ไปเว็บ', 'Links inside the document and to the web'),
        feature('forms', 'กรอกช่องฟอร์มของไฟล์', 'Filling the form fields of the file'),
        feature('save', 'ปุ่มบันทึก (แก้ไข)', 'The save button (editing)'),
        feature('undo', 'ย้อนกลับและทำซ้ำ (แก้ไข)', 'Undo and redo (editing)'),
        feature('text', 'กล่องข้อความ (แก้ไข)', 'Text boxes (editing)'),
        feature('draw', 'วาดเส้นด้วยมือ (แก้ไข)', 'Freehand drawing (editing)'),
        feature('highlight', 'ไฮไลต์ข้อความหรือพื้นที่ (แก้ไข)', 'Highlighting text or an area (editing)'),
        feature('shapes', 'สี่เหลี่ยม วงรี เส้นตรง และลูกศร (แก้ไข)', 'Rectangles, ellipses, lines and arrows (editing)'),
        feature('image', 'รูปจากเครื่อง (แก้ไข)', 'Pictures from the device (editing)'),
        feature('stamps', 'เมนูตราประทับจาก [stamps] (แก้ไข)', 'The menu of ready-made stamps (editing)'),
        feature('signature', 'เซ็นชื่อด้วยมือในกล่อง (แก้ไข)', 'Signing by hand in a box (editing)'),
        feature('pages', 'ย้าย หมุน ลบ และเพิ่มหน้าในแถบข้าง (แก้ไข)', 'Moving, turning, deleting and adding pages in the sidebar (editing)'),
      ],
    },
    {
      id: 'api-options',
      title: 'WuPdfViewerOptions',
      note: {
        th: 'ใช้กับ provideWuPdfViewer(options) และ [options] ของ viewer ตัวเดียว',
        en: 'For provideWuPdfViewer(options) and [options] on one viewer.',
      },
      rows: [
        row('pdfjs', '() => Promise<unknown>', undefined, "pdf.js ซึ่งอ่านและวาดไฟล์: () => import('pdfjs-dist') จำเป็น", "pdf.js, which reads and draws the file: () => import('pdfjs-dist'). Needed"),
        row('workerSrc', 'string', "'assets/pdfjs/pdf.worker.min.mjs'", 'URL ของไฟล์ worker ของ pdf.js (pdf.worker.min.mjs)', "URL of pdf.js's worker file (pdf.worker.min.mjs)"),
        row('workerPort', '() => Worker', undefined, 'worker ที่แอปสร้างเอง ใช้แทน workerSrc', 'A worker the app built itself, instead of workerSrc'),
        row('cMapUrl', 'string', undefined, 'URL ของโฟลเดอร์ cmaps/ ของ pdf.js (ลงท้ายด้วย /) สำหรับไฟล์ที่ใช้ฟอนต์ CJK โดยไม่ฝังฟอนต์', "URL of pdf.js's cmaps/ folder (ends with /): needed by files that use CJK fonts without embedding them"),
        row('standardFontDataUrl', 'string', undefined, 'URL ของโฟลเดอร์ standard_fonts/ ของ pdf.js (ลงท้ายด้วย /) สำหรับไฟล์ที่ไม่ฝังฟอนต์มาตรฐาน 14 ตัว', "URL of pdf.js's standard_fonts/ folder (ends with /): for files that do not embed the 14 standard fonts"),
        row('wasmUrl', 'string', undefined, 'URL ของโฟลเดอร์ wasm/ ของ pdf.js (ลงท้ายด้วย /): ตัวถอดรหัส JPEG 2000 และ colour profile บางแบบ', "URL of pdf.js's wasm/ folder (ends with /): decoders for JPEG 2000 and some colour profiles"),
        row('documentOptions', 'Record<string, unknown>', undefined, 'พารามิเตอร์เพิ่มเติมของ getDocument() ใน pdf.js', "More parameters for pdf.js's getDocument()"),
        row('pdfmake', '() => Promise<unknown>', undefined, "@wirabyte/w-pdfmaker ซึ่งเขียน annotation ลงไฟล์ และย้าย ลบ เพิ่มหน้า: () => import('@wirabyte/w-pdfmaker')", "@wirabyte/w-pdfmaker, which writes annotations into the file and moves, removes and adds pages: () => import('@wirabyte/w-pdfmaker')"),
        row('pdfLib', '() => Promise<unknown>', undefined, "@cantoo/pdf-lib ซึ่งหมุนหน้าในไฟล์: () => import('@cantoo/pdf-lib') จำเป็นเมื่อบันทึกการหมุนหน้า", "@cantoo/pdf-lib, which turns pages in the file: () => import('@cantoo/pdf-lib'). Needed to save a rotation"),
        row('font', 'string', 'TH Sarabun New', 'ฟอนต์ของกล่องข้อความในไฟล์ที่บันทึก ตามชื่อที่ w-pdfmaker รู้จัก', 'The font of text boxes in the saved file, by the name w-pdfmaker knows it'),
        row('features', 'Partial<WuPdfViewerFeatures>', undefined, 'ค่าเริ่มต้นของส่วนที่เปิดหรือปิด', 'The default parts, on or off'),
      ],
    },
    {
      id: 'api-functions',
      title: { th: 'ฟังก์ชัน', en: 'Functions' },
      typeLabel: { th: 'คืนค่า', en: 'Returns' },
      rows: [
        row('provideWuPdfViewer(options)', 'Provider', undefined, 'บอก wu-pdf-viewer ทุกตัวที่อยู่ใต้ providers นี้ว่าไลบรารีอยู่ที่ใด', 'Tells every wu-pdf-viewer below these providers where its libraries are'),
        row('wuPdfStampContent(annotations, { font? })', 'object[]', undefined, 'annotations ของหนึ่งหน้า เป็น content สำหรับ stamp() ของ @wirabyte/w-pdfmaker ตามลำดับการวาด', 'The annotations of one page as content for stamp() of @wirabyte/w-pdfmaker, in drawing order'),
        row('wuPdfToBottomLeft(box, page)', 'WuPdfBox', undefined, 'กล่องเดียวกันที่วัดจากมุมล่างซ้าย สำหรับไลบรารี PDF ที่วาดลงหน้าโดยตรง', 'The same box measured from the bottom-left corner, as PDF libraries that draw into a page expect'),
      ],
    },
    {
      id: 'api-types',
      title: 'Types',
      code: `import {
  WuPdfAnnotation, WuPdfStamp, WuPdfPageRef, WuPdfTool, WuPdfZoom, WuPdfToolDefaults,
  WuPdfLoadEvent, WuPdfSaveEvent, WuPdfErrorEvent, WuPdfFormChangeEvent,
} from '@wirabyte/ui/pdfviewer';

type WuPdfZoom = number | 'auto' | 'page-width' | 'page-fit';
type WuPdfTool = 'select' | 'text' | 'draw' | 'highlight' | 'rect' | 'ellipse' | 'line' | 'arrow';

// ทุกค่าเป็น point (1/72 นิ้ว) นับจากมุมบนซ้ายของหน้าตามที่แสดง
interface WuPdfBox { x: number; y: number; width: number; height: number }

interface WuPdfAnnotationBase extends WuPdfBox {
  id: string;         // ไม่ซ้ำกันใน viewer
  page: number;       // หน้าของไฟล์ เริ่มจาก 1 (ย้ายหน้าแล้วยังอยู่กับหน้าเดิม)
  file?: string;      // '' หรือไม่มี = เอกสารที่เปิดอยู่
  opacity?: number;   // 0–1
  data?: unknown;     // ข้อมูลของแอปเอง ไม่ถูกวาดและไม่ถูกเขียนลงไฟล์
}

// รูป: ลายเซ็น ตรา เครื่องหมาย · rotation เป็นองศาตามเข็มนาฬิกา
interface WuPdfImageAnnotation extends WuPdfAnnotationBase { type: 'image'; src: string; rotation?: number; label?: string }

// กล่องข้อความ · มี borderColor หรือ background เป็นตรายาง · height ตามข้อความ
interface WuPdfTextAnnotation extends WuPdfAnnotationBase {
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

// เส้นวาด · strokes เป็นสัดส่วน 0–1 ของกล่อง
interface WuPdfInkAnnotation extends WuPdfAnnotationBase { type: 'ink'; strokes: number[][]; color: string; lineWidth: number }

// ไฮไลต์ · ไม่มี rects = ทั้งกล่อง
interface WuPdfHighlightAnnotation extends WuPdfAnnotationBase { type: 'highlight'; color: string; rects?: number[][] }

// สี่เหลี่ยมและวงรี
interface WuPdfShapeAnnotation extends WuPdfAnnotationBase { type: 'rect' | 'ellipse'; color: string; lineWidth: number; fill?: string }

// เส้นตรงและลูกศร (หัวลูกศรอยู่ที่ปลายที่สอง)
interface WuPdfLineAnnotation extends WuPdfAnnotationBase { type: 'line' | 'arrow'; points: number[]; color: string; lineWidth: number }

type WuPdfAnnotation =
  | WuPdfImageAnnotation
  | WuPdfTextAnnotation
  | WuPdfInkAnnotation
  | WuPdfHighlightAnnotation
  | WuPdfShapeAnnotation
  | WuPdfLineAnnotation;

// หนึ่งหน้าของไฟล์ที่จะบันทึก
interface WuPdfPageRef { file: string; page: number; rotation: number }

interface WuPdfStamp {
  id?: string;
  label: string;      // ชื่อในเมนูและสำหรับ screen reader
  image?: string;     // รูป (data URL หรือ URL)
  text?: string;      // ข้อความแทนรูป · \\n ขึ้นบรรทัดใหม่
  width?: number;     // ขนาดบนหน้า หน่วยเป็น point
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
  data?: unknown;     // คัดลอกไปที่ data ของ annotation
}

interface WuPdfToolDefaults {
  color: string;            // ข้อความและปากกา · '#1e3a8a'
  highlightColor: string;   // '#fde047'
  shapeColor: string;       // สี่เหลี่ยม วงรี เส้น ลูกศร · '#dc2626'
  lineWidth: number;        // point · 2
  fontSize: number;         // point · 16
}

interface WuPdfLoadEvent { pages: number; title: string | null; hasForm: boolean }   // title: ชื่อเอกสาร ถ้ามี

interface WuPdfSaveEvent {
  bytes: Uint8Array;   // ไฟล์ที่เขียนทุกอย่างลงไปแล้ว
  blob: Blob;
  file: File;          // ชื่อตาม filename
  annotations: WuPdfAnnotation[];
  pages: WuPdfPageRef[];
}

interface WuPdfErrorEvent {
  during: 'load' | 'save' | 'print' | 'file';
  error: unknown;
  message: string;     // ข้อความสำหรับผู้ใช้ ตามภาษาของแอป
}

interface WuPdfFormChangeEvent { name: string; value: unknown; values: Record<string, unknown> }   // values: ค่าของทุกช่อง`,
    },
  ],
  tokens: [
    tok('--wu-pdf-height', 'ความสูงของ viewer (input height ตั้งค่านี้)', 'Height of the viewer (the height input sets it)'),
    tok('--wu-pdf-radius', 'มุมโค้งของกรอบ', 'Corner radius of the box'),
    tok('--wu-pdf-bg', 'พื้นหลังของพื้นที่แสดงหน้า', 'Background behind the pages'),
    tok('--wu-pdf-toolbar-bg', 'พื้นหลังของแถบเครื่องมือ แถบค้นหา และแถบข้าง', 'Background of the toolbars, the find bar and the sidebar'),
    tok('--wu-pdf-button-size', 'ขนาดของปุ่มบนแถบเครื่องมือ', 'Size of the toolbar buttons'),
    tok('--wu-pdf-sidebar-width', 'ความกว้างของแถบข้าง', 'Width of the sidebar'),
    tok('--wu-pdf-page-shadow', 'เงาของแต่ละหน้า', 'Shadow of each page'),
    tok('--wu-pdf-handle-size', 'ขนาดของจุดจับปรับขนาดและหมุน', 'Size of the resize and rotate handles'),
    tok('--wu-pdf-hit-bg', 'สีของคำที่ค้นพบ', 'Colour of search matches'),
    tok('--wu-pdf-hit-current-bg', 'สีของคำที่ค้นพบซึ่งแสดงอยู่', 'Colour of the match in view'),
    tok('--wu-pdf-text-font', 'ฟอนต์ของกล่องข้อความบนจอ (input textFont ทับค่านี้)', 'Font of text boxes on screen (the textFont input wins)'),
    tok('--wu-primary-color', 'ปุ่มที่เปิดอยู่ ปุ่มบันทึก กรอบของสิ่งที่เลือก และจุดจับ', 'Buttons that are on, the save button, the selection frame and the handles'),
    tok('--wu-border · --wu-text · --wu-text-muted · --wu-hover-bg', 'เส้นขอบ สีตัวอักษร และพื้นของปุ่มเมื่อชี้', 'Borders, text colours and the hover background of buttons'),
    tok('--wu-field-bg · --wu-field-border · --wu-input-radius', 'ช่องเลขหน้า ช่องย่อขยาย และช่องค้นหา เหมือนช่องกรอกอื่น', 'The page, zoom and find fields, like other fields'),
    tok('--wu-danger-color', 'ปุ่มลบ และข้อความเมื่อเปิดไฟล์ไม่สำเร็จ', 'Delete buttons and the message when a file fails to open'),
  ],
};
