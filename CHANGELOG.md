# Changelog

รุ่นของ `@wirabyte/ui` แยก major ตามช่วง Angular: `1.x` = 15–17, `2.x` = 18–20, `3.x` = 21 ขึ้นไป ทุก major ออกจาก source ชุดเดียวกัน หัวข้อด้านล่างจึงใช้กับทุก major ยกเว้นที่ระบุไว้ ส่วน `@wirabyte/icons` ออกพร้อมกันแต่ใช้เลขของตัวเอง

## 1.3.1 · 2.3.1 · 3.3.1

**แก้บั๊ก**

แอปที่ server เรนเดอร์หน้า (SSR หรือ prerender) แล้ว hydrate ใน browser ด้วย `provideClientHydration()` หน้าที่เรนเดอร์ใน browser อย่างเดียวไม่ได้รับผลกระทบ ([#3](https://github.com/Wirabyte/WiraUI/issues/3))

- ปุ่มแบบ directive (`wuButton` / `pButton` บน `<button>` และ `<a>`): label, icon, spinner และ badge ที่มาจาก input แสดงชุดเดียวหลัง hydrate เดิมมีสองชุด ปุ่มที่ตั้ง `label="Open"` จึงแสดงเป็น "Open Open" เนื่องจาก directive สร้างชุดใหม่ต่อจากชุดที่มากับ HTML ของ server
- ปุ่มแบบ directive: class ของ `severity`, `variant`, `size`, `raised`, `rounded` และ `loading` ที่ server ใส่ไว้ ถูกถอดออกเมื่อ input เปลี่ยนค่าหลัง hydrate เดิมค้างอยู่ ปุ่มที่เปลี่ยนจาก `danger` เป็น `success` จึงมี class ของทั้งสองสี
- ปุ่มแบบ directive ที่ server เรนเดอร์ขณะ `loading`: กดได้อีกครั้งเมื่อ loading จบ เดิมค้าง `disabled` ส่วนปุ่มที่แอปตั้ง `disabled` เองยังคง disabled ตามเดิม
- ปุ่มแบบ directive ที่มี icon ด้านซ้ายหรือด้านบน (หรือ spinner) พร้อมเนื้อหาที่แอปเขียนเองในปุ่ม เช่น `<button wuButton icon="pi pi-check">บันทึก</button>`: hydrate ได้ถูกต้อง เดิม dev mode ขึ้น NG0500 และ production ข้อความในปุ่มไม่เปลี่ยนตามค่าที่ bind ใน HTML ของ server ส่วนที่ directive วาดจะอยู่หลังเนื้อหาของแอป และใช้ `order` จัดให้แสดงก่อน เมื่อ hydrate แล้วจะย้ายกลับตำแหน่งเดิม หน้าตาไม่เปลี่ยน
- `wuBadge` / `pBadge`: badge แสดงอันเดียวหลัง hydrate เดิมมีสองอันซ้อนกัน
- `wuResizableColumn` / `pResizableColumn`: แต่ละหัวคอลัมน์มี grip อันเดียวหลัง hydrate

## 1.3.0 · 2.3.0 · 3.3.0

**Component ใหม่**

- PdfViewer (`wu-pdf-viewer`, `@wirabyte/ui/pdfviewer`): ดูและแก้ไข PDF ในหน้าเว็บ วางได้หลายตัวในหน้าเดียว และเปิด-ปิดแต่ละส่วนได้ด้วย `[features]` ส่วนดูไฟล์มีเปลี่ยนหน้า ซูม หมุน ค้นหา (หาคำที่มี ำ ได้) ภาพย่อ สารบัญ ลิงก์ ช่องฟอร์มของไฟล์ และไฟล์ติดรหัสผ่าน เมื่อใส่ `[editable]` มีตราประทับ รูป ลายเซ็น กล่องข้อความ วาดเส้น ไฮไลต์ รูปทรง undo / redo และการย้าย หมุน ลบ เพิ่มหน้า `save()` เขียนทั้งหมดลงไฟล์แล้วส่งไฟล์ใหม่ออกทาง `(onSave)` ข้อความไทยเป็นตัวอักษรจริงที่ค้นหาและคัดลอกได้ แอปติดตั้งไลบรารีเองตามที่ใช้ แล้วส่งให้ผ่าน `provideWuPdfViewer()`: `pdfjs-dist` สำหรับแสดงไฟล์, `@wirabyte/w-pdfmaker` สำหรับบันทึก annotation และลำดับหน้า, `@cantoo/pdf-lib` เฉพาะเมื่อต้องบันทึกการหมุนหน้า ทั้งสามเป็น optional peer dependency แอปที่ไม่ใช้ PdfViewer ไม่ต้องติดตั้ง ตำแหน่งของ annotation เป็น point จากมุมซ้ายบนของหน้า ตรงกับ `stamp()` ของ w-pdfmaker จึงส่งไปเขียนลงไฟล์ที่ server ได้ด้วย `wuPdfStampContent()`

**ปรับปรุง**

- Chart (`wu-chart`, v3): tooltip อยู่เหนือแท่ง จุด หรือชิ้นที่มันบอกค่า และมีหางชี้ไปหา เดิมอยู่ข้างเมาส์ จึงไปทับแท่งข้าง ๆ และดูไม่ออกว่าเป็นค่าของอันไหน เมื่อด้านบนไม่มีที่ (แท่งสูงชนขอบ) จะย้ายไปอยู่ด้านข้างของแท่งนั้น ไม่ล้นออกนอกกราฟ ต้องการแบบเดิมใส่ `tooltipPosition="pointer"`

**แก้บั๊ก**

- เลื่อนหน้าด้วยล้อเมาส์ได้เมื่อเมาส์อยู่บน Editor, Chat, PickList, Listbox, Scroller, ScrollPanel, Terminal และ AsideMenu เดิมเมื่อชี้อยู่บนกล่องเหล่านี้ หน้าจะไม่เลื่อนเลย แม้ข้างในไม่มีอะไรให้เลื่อน เพราะกล่องกันการเลื่อนส่งต่อทั้งแนวตั้งและแนวนอน (อาการเดียวกับ Table ในรุ่น 1.1.1) ตอนนี้กันเฉพาะแนวนอน เมื่อเลื่อนข้างในจนสุดแล้วหน้าจะเลื่อนต่อ AsideMenu ยังกันไว้เฉพาะตอนเป็น drawer บนมือถือ ส่วน Dialog, Drawer, รายการของ Select และปฏิทินแบบ popup ไม่เปลี่ยน (WUI-028)

## 1.2.0 · 2.2.0 · 3.2.0

**ธีม**

- เตือนใน dev mode เมื่อสีหลักถูกเปลี่ยนที่ `--wu-primary-color` ตัวเดียว (CSS ของแอป, `$tokens` หรือ `tokens`) โดยเฉด 50–950 ยังเป็นของธีมเดิม อาการคือปุ่มเป็นสีใหม่ แต่ตอนเมาส์ชี้ ตอนกด และสีของรายการที่เลือก (ตัวเลือกใน Select, แถวที่เลือกในตาราง, หน้าปัจจุบันของ Paginator, ช่วงวันที่ใน DatePicker ฯลฯ) ยังเป็นสีเดิมของธีม คำเตือนขึ้นครั้งเดียวใน console ตอนแอปเริ่มหรือตอน overrides เปลี่ยน พร้อมบอกวิธีที่เปลี่ยนทั้งชุด: `$primary` ใน SCSS, `semantic.primary` คู่กับ `palette()` หรือ `WuThemeService.setPrimary()` ส่วนธีมที่ตั้ง `--wu-primary-hover` เองด้วยจะไม่ถูกเตือน และ production ไม่มีการตรวจนี้ (WUI-027)

**เครื่องมือ**

- Skill ของ WiraUI สำหรับ Claude Code: สอน coding agent ให้ติดตั้ง ตั้งธีม และใช้ component ได้ถูกตาม major ของแอป มี `SKILL.md` กับไฟล์อ้างอิงแยกราย component `ng add @wirabyte/ui` ถามว่าจะคัดลอกไปไว้ที่ `.claude/skills/wiraui/` หรือไม่ (ค่าเริ่มต้นคือไม่ ใส่ `--claude-skill` เพื่อคัดลอกโดยไม่ต้องตอบ) และ `ng g @wirabyte/ui:claude-skill` ใช้เพิ่มหรืออัปเดตภายหลัง ควรรันซ้ำหลังอัปเดตแพ็กเกจ เพราะ skill ระบุรุ่นที่ตัวเองอธิบายไว้ การรันซ้ำแทนที่ทั้งโฟลเดอร์นั้น commit โฟลเดอร์เพื่อแชร์ให้ทีม

**เอกสาร**

- หน้า Theming → CSS: ตัวอย่าง "ปรับค่าด้วย CSS ของแอป" ไม่ตั้ง `--wu-primary-color` ตัวเดียวแล้ว (ทำตามแล้วเกิดอาการข้างบน) และมีหมายเหตุบอกวิธีเปลี่ยนสีหลักทั้งชุด ตัวอย่าง "ธีมเฉพาะจุด" ตั้ง `--wu-primary-soft` และ `--wu-primary-soft-text` เพิ่ม รายการที่เลือกในโซนนั้นจึงเป็นสีเดียวกับปุ่ม (WUI-027)

## 1.1.2 · 2.1.2 · 3.1.2

**แก้บั๊ก**

- SelectButton แบบ `variant="chips"` และ `variant="cards"`: ตัวเลือกที่เลือกแล้วแสดงสีพื้นและขอบของตัวที่เลือกไม่ว่าอยู่ลำดับใด เดิมแสดงถูกเฉพาะตัวแรก ตัวที่ 2 เป็นต้นไปค่าเปลี่ยนจริงแต่ยังเป็นสีของตัวที่ไม่ได้เลือก จะเห็นเป็นสีที่เลือกเฉพาะตอนเมาส์ชี้อยู่ แบบแถบต่อกัน (ไม่ระบุ `variant`) ไม่ได้รับผลกระทบ (WUI-026)

## 1.1.1 · 2.1.1 · 3.1.1

**แก้บั๊ก**

- Table แบบ `scrollable`: เลื่อนเมาส์บนตารางแล้วหน้าเลื่อนตามได้ เดิมเมื่อชี้อยู่บนตาราง หน้าจะไม่เลื่อนลงเลย แม้ตารางไม่ได้กำหนดความสูงและไม่มีอะไรให้เลื่อนในตัว เพราะ wrapper กันการเลื่อนส่งต่อทั้งแนวตั้งและแนวนอน ตอนนี้กันเฉพาะแนวนอน (ไม่ให้ปัดตารางแล้วเบราว์เซอร์ย้อนหน้า) ตารางที่กำหนด `scrollHeight` เลื่อนในตัวจนสุดแล้วหน้าเลื่อนต่อ (WUI-025)

## 1.1.0 · 2.1.0 · 3.1.0

**ของใหม่**

- นาฬิกากลางของแอป: `provideWiraUI({ now: () => serverTime.now() })` ให้ทุก component ใช้เวลานี้เป็น "ตอนนี้" แทนนาฬิกาเครื่องผู้ใช้ ได้แก่ วันนี้และเดือนแรกที่แสดงใน DatePicker, วันนี้และเส้นเวลาปัจจุบันใน Scheduler, pipe `wuTimeAgo`, ป้ายวันในแชท และปีใน SiteFooter เปลี่ยนภายหลังได้ที่ `WuConfig.clock` และอ่านด้วย `WuConfig.now()` ส่วนตัวจับเวลา (หน่วงการค้นหา อายุของ toast) ยังใช้นาฬิกาเครื่อง (WUI-024)

**แก้บั๊ก**

- Textarea ที่ใช้ `autoResize` ไม่ทำให้เบราว์เซอร์แจ้ง error "ResizeObserver loop completed with undelivered notifications" แล้ว เดิมเกิดเมื่อเปิด dialog หรือ panel ที่ช่องมีข้อความอยู่ก่อน และแอปที่ส่ง error ของหน้าเว็บเข้า `ErrorHandler` จะเห็นเป็น `ERROR` ใน console (WUI-022) ตอนนี้ช่องยังขยายตามข้อความตั้งแต่เฟรมแรกที่แสดงเหมือนเดิม
- Aside Menu บนมือถือ: ปุ่มปิดอยู่มุมบนด้านท้ายแถวเดียวกับโลโก้ และส่วน start กว้างเต็มหัวเมนู เดิมเมื่อ start สูง (โลโก้ นาฬิกา การ์ดผู้ใช้) ปุ่มไปอยู่กึ่งกลางความสูงและกินความกว้างทุกแถว ควรเว้นท้ายแถวแรกของ start ไว้ให้ปุ่ม (WUI-023)

## 1.0.0 · 2.0.0 · 3.0.0 · @wirabyte/icons 1.0.0

รุ่นจริงรุ่นแรก ติดตั้งได้ด้วย `ng add @wirabyte/ui` (Angular 21 ขึ้นไป), `@wirabyte/ui@2` (18–20) หรือ `@wirabyte/ui@1` (15–17) โดยไม่ต้องระบุ tag แล้ว รวมทุกข้อที่พบจากการใช้จริงกับแอปแรก (รหัส WUI-001 ถึง WUI-021)

**แก้บั๊ก**

- Card, Panel, Accordion, Fieldset, Tabs, SelectButton, Toolbar, Popover และ cell editor ของ Table ไม่ดึง template `#header` / `#content` / `#footer` ของ component ที่อยู่ข้างในไปใช้อีก เช่น ตารางหรือ timeline ในการ์ด
- Textarea ที่ใช้ `autoResize` วัดขนาดใหม่เมื่อเริ่มแสดง จึงไม่สูง 0px ใน dialog หรือ panel ที่เปิดทีหลัง
- Datepicker ใช้ปฏิทินตามภาษาของแอปเหมือน pipe `wuDate`: ภาษาไทยใช้ `calendar` ที่ตั้งไว้ ภาษาอื่นใช้ ค.ศ. (`WuConfig.calendarFor()`)
- ปุ่ม icon-only ที่มี `badge` แสดงป้ายลอยที่มุมปุ่ม ปุ่มไม่ขยายตาม
- Navbar ไม่ล้นจอบนมือถือ: ปุ่มด้านขวาคงขนาด ชื่อหรือ brand ที่ยาวตัดด้วย …

**ธีม**

- `$tokens` / `$dark-tokens` (SCSS) และ `tokens` (TypeScript) ตั้งค่า token ใดก็ได้ด้วยชื่อ ชื่อที่สะกดผิดจะแจ้ง error
- token ฟอนต์หัวข้อ `$heading-font-family` / `semantic.headingFontFamily` ใช้กับหัวข้อของ card, dialog, drawer, panel และอื่น ๆ
- `provideWiraUI({ fonts })`: ค่าเริ่มต้น `'google'` โหลดฟอนต์ของธีมจาก Google Fonts ให้ ถ้าหน้าเว็บยังไม่ได้โหลด ตั้ง `'none'` สำหรับแอปที่ใช้ฟอนต์ของตัวเอง ส่วน `ng add --font=none` จะเขียนค่านี้ให้
- preset `wira` หน้าตาใหม่: มุมโค้ง 10, เงา soft, หัวตารางโปร่ง, เมนูที่เลือกเป็นสีอ่อน
- tag แบบ soft ใช้สีโปร่งของสีหลัก จึงเห็นชัดบนพื้นเทา และ breadcrumb มี `variant="plain"`

**ของใหม่**

- `wu-chat`: แชทพร้อม bubble, จัดกลุ่มตามผู้ส่ง, คั่นวัน, ไฟล์และรูป, สถานะอ่านแล้ว, ตัวบอกกำลังพิมพ์ และช่องพิมพ์ที่วางรูปได้
- `wu-scheduler`: ปฏิทินนัดหมายแบบวัน สัปดาห์ เดือน ลากเลื่อนนัดได้ และแสดงปี พ.ศ. ตามภาษา
- `wu-signature-pad`: ช่องเซ็นลายเซ็นสำหรับฟอร์ม ค่าที่ได้เป็นรูป PNG
- `wu-stat`: การ์ดตัวเลข KPI พร้อมไอคอน, แนวโน้ม และสีตามความหมาย
- `wu-descriptions`: รายการ label / value หลายคอลัมน์ ยุบเหลือคอลัมน์เดียวเมื่อกรอบแคบ
- SelectButton `variant="chips"` (ตัวกรองแบบ chip) และ `variant="cards"` (การ์ดตัวเลือก), Avatar `severity`, MeterGroup `showValue` และ legend ที่คลิกได้ (`clickable`, `(onItemClick)`)

**เอกสาร:** วิธีวาง global CSS ใน `@layer reset` และ override ใน `@layer wiraui.overrides`, การโหลดฟอนต์เมื่อติดตั้งแบบ manual และ footer ของ card

## 1.0.0-beta.0 · 2.0.0-beta.0 · 3.0.0-beta.0 · @wirabyte/icons 1.0.0-beta.0

รุ่นแรกที่ออกให้ทดลองใช้ เอกสารอยู่ที่ https://ui.wirabyte.com

- แพ็กเกจอยู่ใต้ org Wirabyte: `@wirabyte/ui` และ `@wirabyte/icons` (ชื่อ `wiraui` และ `wiraicon` ที่ขึ้นไปก่อนหน้าถูกถอนออกแล้ว)

- Component มากกว่า 90 entry point ใช้ได้ทั้ง NgModule และ standalone พร้อมธีม SCSS / CSS / TypeScript, Theme Studio และ `ng add`
- ของงานไทย: พ.ศ., เลขบัตรประชาชน, pipe `@wirabyte/ui/thai`, ข้อความไทยในตัว
- เขียนเองทั้งหมด ไม่ต้องลง library เพิ่ม: Editor, Flow, Excel export, Chart แบบ SVG (เฉพาะ v3)
- ใช้คู่กับ UI library เดิมแล้วย้ายทีละหน้าได้ พร้อมเครื่องมือช่วยย้ายแบบไม่บังคับ
- `@wirabyte/ui@3` รับ Angular 21 และทุกรุ่นที่ใหม่กว่า ทดสอบบน 21, 22 และรุ่นล่าสุด
- `@wirabyte/icons`: 424 icon × 5 น้ำหนัก ติดตั้งแยกได้

**ยังไม่มี:** TreeTable, InputChips, DataView, CascadeSelect, MegaMenu, SpeedDial, ConfirmPopup, ScrollTop, AutoComplete แบบ `multiple`, virtual scroll ของ Table และ Listbox
