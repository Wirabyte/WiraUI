import { expect, Locator, Page, test } from '@playwright/test';

// wu-pdf-viewer in every major: several viewers on one page, reading (pages, zoom, find, outline, links, password),
// editing (stamps, text, drawing, shapes, highlights, undo), organising pages, form fields, and saving all of it into
// the file. The samples in e2e/fixtures/pdf are made-up documents: memo.pdf (4 pages, the third one landscape, with
// bookmarks and a link), form.pdf (text, checkbox, dropdown, radio), attachment.pdf (2 pages) and locked.pdf
// (password "wiraui").

const edit = (page: Page) => page.locator('#pdf-edit');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.locator('#pdf-show').click();
  await expect(edit(page).locator('.wu-pdf-canvas').first()).toBeVisible();
  await edit(page).scrollIntoViewIfNeeded();
});

const firstPage = (viewer: Locator) => viewer.locator('.wu-pdf-page').first();
const annots = (viewer: Locator, type?: string) => viewer.locator(type ? `.wu-pdf-annot[data-type="${type}"]` : '.wu-pdf-annot');

/** A point of the first page as fractions of it, in the window. The viewer is scrolled so the point is in view. */
async function at(viewer: Locator, fx: number, fy: number): Promise<[number, number]> {
  await viewer.locator('.wu-pdf-scroll').evaluate((el, f) => {
    const page = el.querySelector('.wu-pdf-page') as HTMLElement;
    el.scrollTop = Math.max(page.offsetTop + page.offsetHeight * f - el.clientHeight / 2, 0);
  }, fy);
  const box = (await firstPage(viewer).boundingBox())!;
  return [box.x + box.width * fx, box.y + box.height * fy];
}

async function drag(page: Page, from: [number, number], to: [number, number], steps = 8): Promise<void> {
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move(to[0], to[1], { steps });
  await page.mouse.up();
}

/** Draws with the tool in hand between two points of the first page. */
async function draw(page: Page, viewer: Locator, from: [number, number], to: [number, number]): Promise<void> {
  const start = await at(viewer, from[0], from[1]);
  const box = (await firstPage(viewer).boundingBox())!;
  await drag(page, start, [box.x + box.width * to[0], box.y + box.height * to[1]]);
}

/** Picks a tool up and waits until the viewer shows it is in hand. */
async function useTool(viewer: Locator, tool: string): Promise<void> {
  if (['rect', 'ellipse', 'line', 'arrow'].includes(tool)) {
    await viewer.locator('[data-action="shapes"]').click();
    await viewer.locator(`.wu-pdf-menu-item[data-tool="${tool}"]`).click();
  } else await viewer.locator(`[data-tool="${tool}"]`).click();
  await expect(viewer.locator('.wu-pdf')).toHaveClass(new RegExp(`wu-pdf-tool-${tool}( |$)`));
}

async function placeStamp(viewer: Locator, label: string): Promise<void> {
  await viewer.locator('[data-action="stamps"]').click();
  await viewer.locator('.wu-pdf-menu-item', { hasText: label }).click();
}

test('several viewers show their own file at once, each with its own parts on or off', async ({ page }) => {
  const viewers = ['#pdf-edit', '#pdf-form', '#pdf-plain'];
  for (const id of viewers) await expect(page.locator(`${id} .wu-pdf-canvas`).first()).toBeVisible();
  await expect(edit(page).locator('.wu-pdf-page')).toHaveCount(4);
  await expect(page.locator('#pdf-form .wu-pdf-page')).toHaveCount(1);
  await expect(page.locator('#pdf-plain .wu-pdf-page')).toHaveCount(4);
  // The editor has everything; the form viewer lost five parts; the plain one has no toolbar at all.
  await expect(edit(page).locator('.wu-pdf-toolbar')).toHaveCount(2);
  await expect(edit(page).locator('[data-action="print"]')).toBeVisible();
  const form = page.locator('#pdf-form');
  await expect(form.locator('.wu-pdf-toolbar')).toHaveCount(1);
  for (const off of ['sidebar', 'print', 'fullscreen', 'rotate', 'find']) await expect(form.locator(`[data-action="${off}"]`)).toHaveCount(0);
  // Half the row wide, it is a narrow viewer: what is left of its bar is behind "more", and only what is switched on.
  await form.locator('[data-action="more"]').click();
  await expect(form.locator('.wu-pdf-sheet [data-action="download"]')).toBeVisible();
  for (const off of ['sidebar', 'print', 'fullscreen', 'rotate', 'find']) await expect(form.locator(`.wu-pdf-sheet [data-action="${off}"]`)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(form.locator('.wu-pdf-sheet')).toHaveCount(0);
  await expect(page.locator('#pdf-plain .wu-pdf-toolbar')).toHaveCount(0);
  // "Whole page": the page fits the viewer's height.
  const plain = (await firstPage(page.locator('#pdf-plain')).boundingBox())!;
  expect(plain.height).toBeLessThan(460);
  await expect(page.locator('#pdf-state')).toContainText('หน้า 1 จาก 4');
});

test('pages are turned to, zoomed and rotated on screen', async ({ page }) => {
  const viewer = edit(page);
  await viewer.locator('[data-action="next"]').click();
  await expect(viewer.locator('.wu-pdf-page-input')).toHaveValue('2');
  await expect(page.locator('#pdf-state')).toContainText('หน้า 2 จาก 4');
  await viewer.locator('.wu-pdf-page-input').fill('4');
  await viewer.locator('.wu-pdf-page-input').press('Enter');
  await expect(page.locator('#pdf-state')).toContainText('หน้า 4 จาก 4');
  await expect(viewer.locator('[data-action="next"]')).toBeDisabled();
  await viewer.locator('.wu-pdf-page-input').fill('1');
  await viewer.locator('.wu-pdf-page-input').press('Enter');
  await expect(page.locator('#pdf-state')).toContainText('หน้า 1 จาก 4');

  const before = (await firstPage(viewer).boundingBox())!.width;
  await viewer.locator('[data-action="zoom-in"]').click();
  await expect.poll(async () => (await firstPage(viewer).boundingBox())!.width).toBeGreaterThan(before + 20);
  await viewer.locator('.wu-pdf-zoom').selectOption('page-fit');
  await expect.poll(async () => (await firstPage(viewer).boundingBox())!.height).toBeLessThan(620);
  // The page is drawn again at the new size, and keeps its text.
  await expect(viewer.locator('.wu-pdf-page').first().locator('.wu-pdf-text > span').first()).toBeAttached();

  const upright = (await firstPage(viewer).boundingBox())!;
  await viewer.locator('[data-action="rotate"]').click();
  await expect.poll(async () => {
    const turned = (await firstPage(viewer).boundingBox())!;
    return turned.width > turned.height;
  }).toBe(true);
  expect(upright.height).toBeGreaterThan(upright.width);
});

test('find marks matches on every page, however the file stores sara am', async ({ page }) => {
  const viewer = edit(page);
  await viewer.locator('[data-action="find"]').click();
  const input = viewer.locator('.wu-pdf-find-input');
  await input.fill('รายการ');
  // Page 1 has it three times, page 2 once in its title.
  await expect(viewer.locator('.wu-pdf-find-count')).toHaveText(/^1 จาก \d+$/);
  await expect(viewer.locator('.wu-pdf-hit-current')).toHaveCount(1);
  await input.press('Enter');
  await expect(viewer.locator('.wu-pdf-find-count')).toHaveText(/^2 จาก \d+$/);
  // "จำนวน" typed with one ำ is found although the file stores it as two characters.
  await input.fill('จำนวน');
  await expect(viewer.locator('.wu-pdf-find-count')).toHaveText(/^1 จาก [1-9]\d*$/);
  await expect(viewer.locator('.wu-pdf-hit').first()).toBeAttached();
  await input.fill('ไม่มีคำนี้ในเอกสาร');
  await expect(viewer.locator('.wu-pdf-find-count')).toHaveText('ไม่พบข้อความ');
  await input.press('Escape');
  await expect(viewer.locator('.wu-pdf-find')).toHaveCount(0);
  await expect(viewer.locator('.wu-pdf-hit')).toHaveCount(0);
});

test('the outline and a link inside the file go to their page', async ({ page }) => {
  const viewer = edit(page);
  await viewer.locator('[data-action="sidebar"]').click();
  await expect(viewer.locator('.wu-pdf-thumb')).toHaveCount(4);
  await viewer.locator('.wu-pdf-tab', { hasText: 'สารบัญ' }).click();
  await viewer.locator('.wu-pdf-outline-link', { hasText: 'แผนผังห้องเก็บวัสดุ' }).click();
  await expect(page.locator('#pdf-state')).toContainText('หน้า 3 จาก 4');
  await viewer.locator('.wu-pdf-tab', { hasText: 'หน้าเอกสาร' }).click();
  await viewer.locator('.wu-pdf-thumb-button').first().click();
  await expect(page.locator('#pdf-state')).toContainText('หน้า 1 จาก 4');
  await viewer.locator('[data-action="sidebar"]').click();
  await expect(viewer.locator('.wu-pdf-sidebar')).toHaveCount(0);
  // "ไปที่รายการวัสดุ" on page 1 is a link to page 2.
  await viewer.locator('.wu-pdf-link').first().click();
  await expect(page.locator('#pdf-state')).toContainText('หน้า 2 จาก 4');
});

test('a stamp is placed, moved, resized, turned and removed; undo and redo walk through it', async ({ page }) => {
  const viewer = edit(page);
  await placeStamp(viewer, 'ตรารับเอกสาร');
  const stamp = annots(viewer, 'text');
  await expect(stamp).toHaveCount(1);
  await expect(stamp).toContainText('รับที่ 1234');
  await expect(stamp).toHaveClass(/wu-pdf-annot-selected/);
  await expect(page.locator('#pdf-state')).toContainText('รอบันทึก true · 1 รายการ');

  const placed = (await stamp.boundingBox())!;
  await drag(page, [placed.x + placed.width / 2, placed.y + placed.height / 2], [placed.x + placed.width / 2 + 120, placed.y + placed.height / 2 + 40]);
  await expect.poll(async () => (await stamp.boundingBox())!.x).toBeGreaterThan(placed.x + 100);

  // A text box is resized sideways; its height follows the text.
  const moved = (await stamp.boundingBox())!;
  const handle = (await viewer.locator('.wu-pdf-handle[data-handle="e"]').boundingBox())!;
  await drag(page, [handle.x + handle.width / 2, handle.y + handle.height / 2], [handle.x + handle.width / 2 + 60, handle.y + handle.height / 2]);
  await expect.poll(async () => (await stamp.boundingBox())!.width).toBeGreaterThan(moved.width + 40);

  // A picture has eight handles and one to turn it; it snaps to a quarter turn.
  await placeStamp(viewer, 'เครื่องหมายถูก');
  const image = annots(viewer, 'image');
  await expect(image).toHaveCount(1);
  await expect(viewer.locator('.wu-pdf-handle')).toHaveCount(9);
  const box = (await image.boundingBox())!;
  const turn = (await viewer.locator('.wu-pdf-handle-rotate').boundingBox())!;
  await drag(page, [turn.x + turn.width / 2, turn.y + turn.height / 2], [box.x + box.width + 80, box.y + box.height / 2]);
  await expect(image).toHaveAttribute('style', /rotate\(90deg\)/);

  // Arrow keys nudge the selected one, Delete removes it.
  const beforeKeys = (await image.boundingBox())!;
  await image.focus();
  await page.keyboard.press('Shift+ArrowRight');
  await expect.poll(async () => (await image.boundingBox())!.x).toBeGreaterThan(beforeKeys.x + 5);
  await page.keyboard.press('Delete');
  await expect(image).toHaveCount(0);
  await expect(page.locator('#pdf-state')).toContainText('1 รายการ');

  await viewer.locator('[data-action="undo"]').click();
  await expect(image).toHaveCount(1);
  await viewer.locator('[data-action="redo"]').click();
  await expect(image).toHaveCount(0);
  // The trash button removes the selected stamp.
  await stamp.click();
  await viewer.locator('[data-action="delete"]').click();
  await expect(annots(viewer)).toHaveCount(0);
});

test('text is typed in Thai, strokes make one drawing, shapes and highlights are added', async ({ page, browserName }) => {
  const viewer = edit(page);

  await useTool(viewer, 'text');
  const where = await at(viewer, 0.55, 0.47);
  await page.mouse.click(where[0], where[1]);
  const input = viewer.locator('.wu-pdf-annot-input');
  await expect(input).toBeFocused();
  await page.keyboard.type('อนุมัติตามเสนอ');
  await page.keyboard.press('Enter');
  await page.keyboard.type('ลงชื่อ ผู้อำนวยการ');
  await page.keyboard.press('Escape');
  const text = annots(viewer, 'text');
  await expect(text).toHaveCount(1);
  await expect(text).toHaveText(/อนุมัติตามเสนอ\s*ลงชื่อ ผู้อำนวยการ/);
  // Typing ends with the select tool in hand and the box selected: bold applies to it.
  await expect(viewer.locator('[data-tool="select"]')).toHaveAttribute('aria-pressed', 'true');
  await viewer.locator('[data-action="bold"]').click();
  await expect(text.locator('.wu-pdf-annot-text')).toHaveCSS('font-weight', '700');
  // A box nothing was typed in leaves nothing behind, not even an undo step.
  await useTool(viewer, 'text');
  const empty = await at(viewer, 0.2, 0.47);
  await page.mouse.click(empty[0], empty[1]);
  await expect(input).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(text).toHaveCount(1);

  // Two strokes without putting the pen down are one drawing.
  await useTool(viewer, 'draw');
  await draw(page, viewer, [0.1, 0.45], [0.25, 0.5]);
  await draw(page, viewer, [0.25, 0.45], [0.1, 0.5]);
  await expect(annots(viewer, 'ink')).toHaveCount(1);
  await expect(annots(viewer, 'ink').locator('path')).toHaveCount(2);

  const shapes: Array<[string, [number, number], [number, number]]> = [
    ['rect', [0.1, 0.52], [0.2, 0.55]],
    ['ellipse', [0.25, 0.52], [0.35, 0.55]],
    ['line', [0.4, 0.52], [0.5, 0.52]],
    ['arrow', [0.4, 0.54], [0.5, 0.56]],
  ];
  for (const [tool, from, to] of shapes) {
    await useTool(viewer, tool);
    await draw(page, viewer, from, to);
    await expect(annots(viewer, tool)).toHaveCount(1);
    // A shape drawn is selected, with the select tool back in hand.
    await expect(annots(viewer, tool)).toHaveClass(/wu-pdf-annot-selected/);
  }
  // A line has a handle at each end; dragging one moves that end only.
  await expect(viewer.locator('.wu-pdf-handle-end')).toHaveCount(2);

  // Highlight: a box dragged over an empty part of the page…
  await useTool(viewer, 'highlight');
  await draw(page, viewer, [0.6, 0.52], [0.8, 0.54]);
  await expect(annots(viewer, 'highlight')).toHaveCount(1);
  // …or the text that was selected (the mouse selects text the same way only in Chromium's test driver).
  if (browserName === 'chromium') {
    await at(viewer, 0.5, 0.2);
    const span = (await viewer.locator('.wu-pdf-text > span', { hasText: 'เรื่อง' }).first().boundingBox())!;
    await drag(page, [span.x + 4, span.y + span.height / 2], [span.x + span.width - 4, span.y + span.height / 2], 12);
    await expect(annots(viewer, 'highlight')).toHaveCount(2);
    const marked = (await annots(viewer, 'highlight').last().boundingBox())!;
    expect(marked.height).toBeGreaterThan(span.height * 0.6);
    expect(marked.width).toBeGreaterThan(span.width * 0.6);
  }
  await expect(page.locator('#pdf-state')).toContainText('รอบันทึก true');
});

test('pages are moved, turned, removed and added from another file', async ({ page }) => {
  const viewer = edit(page);
  const keys = () => viewer.locator('.wu-pdf-page').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['key']).join(' '));
  await viewer.locator('[data-action="sidebar"]').click();
  const thumbs = viewer.locator('.wu-pdf-thumb');
  await expect(thumbs).toHaveCount(4);
  await expect(thumbs.first().locator('[data-action="page-earlier"]')).toBeDisabled();

  await thumbs.nth(2).locator('[data-action="page-earlier"]').click();
  await expect.poll(keys).toBe(':1 :3 :2 :4');
  // The landscape page, turned a quarter, stands upright.
  const before = (await viewer.locator('.wu-pdf-page[data-key=":3"]').boundingBox())!;
  expect(before.width).toBeGreaterThan(before.height);
  await thumbs.nth(1).locator('[data-action="page-rotate"]').click();
  await expect.poll(async () => {
    const turned = (await viewer.locator('.wu-pdf-page[data-key=":3"]').boundingBox())!;
    return turned.height > turned.width;
  }).toBe(true);

  await thumbs.nth(3).locator('[data-action="page-delete"]').click();
  await expect.poll(keys).toBe(':1 :3 :2');
  await expect(page.locator('#pdf-state')).toContainText('รอบันทึก true');

  // Two pages of another file go in at the end.
  await page.locator('#pdf-add').click();
  await expect(viewer.locator('.wu-pdf-page')).toHaveCount(5);
  await expect(thumbs).toHaveCount(5);
  await viewer.locator('[data-action="undo"]').click();
  await expect(viewer.locator('.wu-pdf-page')).toHaveCount(3);
  await viewer.locator('[data-action="redo"]').click();
  await expect(viewer.locator('.wu-pdf-page')).toHaveCount(5);
});

test('save writes annotations and the new page order into the file', async ({ page }) => {
  const viewer = edit(page);
  await expect(viewer.locator('[data-action="save"]')).toBeDisabled();
  await placeStamp(viewer, 'ตรารับเอกสาร');
  await placeStamp(viewer, 'เครื่องหมายถูก');
  await useTool(viewer, 'draw');
  await draw(page, viewer, [0.1, 0.45], [0.25, 0.5]);
  await useTool(viewer, 'arrow');
  await draw(page, viewer, [0.4, 0.5], [0.5, 0.53]);
  await expect(annots(viewer)).toHaveCount(4);

  await viewer.locator('[data-action="sidebar"]').click();
  await viewer.locator('.wu-pdf-thumb').nth(3).locator('[data-action="page-delete"]').click();
  await viewer.locator('.wu-pdf-thumb').nth(2).locator('[data-action="page-rotate"]').click();
  await page.locator('#pdf-add').click();
  await expect(viewer.locator('.wu-pdf-page')).toHaveCount(5);

  await viewer.locator('[data-action="save"]').click();
  // The viewer now shows the saved file: nothing left to save, and the annotations are part of the pages.
  await expect(page.locator('#pdf-state')).toContainText('รอบันทึก false · 0 รายการ', { timeout: 60_000 });
  await expect(page.locator('#pdf-state')).not.toContainText('บันทึกแล้ว 0 ไบต์');
  await expect(annots(viewer)).toHaveCount(0);
  await expect(viewer.locator('.wu-pdf-page')).toHaveCount(5);
  await expect(viewer.locator('[data-action="save"]')).toBeDisabled();

  // The bytes save() handed over, opened by another viewer: five pages, and the stamp's text is real text in the file.
  const saved = page.locator('#pdf-saved');
  await expect(page.locator('#pdf-saved-state')).toHaveText('5');
  await saved.scrollIntoViewIfNeeded();
  await expect(saved.locator('.wu-pdf-page').first().locator('.wu-pdf-text')).toContainText('รับที่ 1234');
  // The page turned in the organiser was landscape and is upright in the saved file.
  const third = (await saved.locator('.wu-pdf-page').nth(2).boundingBox())!;
  expect(third.height).toBeGreaterThan(third.width);
  // The added pages are A5: smaller than the A4 ones before them.
  const first = (await saved.locator('.wu-pdf-page').first().boundingBox())!;
  const last = (await saved.locator('.wu-pdf-page').nth(4).boundingBox())!;
  expect(last.width).toBeLessThan(first.width * 0.85);
});

test('the fields of a form are filled in and saved with the file', async ({ page }) => {
  const form = page.locator('#pdf-form');
  await form.scrollIntoViewIfNeeded();
  await expect(form.locator('.wu-pdf-field').first()).toBeVisible();
  await expect(form.locator('[data-action="save"]')).toBeDisabled();
  await form.locator('input[data-field="fullName"]').fill('Somsak Jaidee');
  await form.locator('textarea[data-field="note"]').fill('Line one');
  await form.locator('input[data-field="agree"]').check();
  await form.locator('select[data-field="department"]').selectOption('Finance');
  await form.locator('input[data-field="shift"]').nth(1).check();
  await expect(form.locator('input[data-field="shift"]').first()).not.toBeChecked();
  await expect(page.locator('#pdf-form-state')).toContainText('agree=true department=Finance fullName=Somsak Jaidee note=Line one shift=afternoon');
  await form.locator('[data-action="save"]').click();
  await expect(page.locator('#pdf-form-state')).not.toContainText('· 0', { timeout: 60_000 });
  // The saved file is shown in place, with the values in its fields.
  await expect(form.locator('input[data-field="fullName"]')).toHaveValue('Somsak Jaidee');
  await expect(form.locator('select[data-field="department"]')).toHaveValue('Finance');
  await expect(form.locator('input[data-field="agree"]')).toBeChecked();
  await expect(form.locator('input[data-field="shift"]').nth(1)).toBeChecked();
});

test('a file with a password asks for it, and says when it is wrong', async ({ page }) => {
  const locked = page.locator('#pdf-locked');
  await locked.scrollIntoViewIfNeeded();
  await expect(locked.locator('.wu-pdf-password')).toBeVisible();
  await expect(locked.locator('.wu-pdf-password label')).toHaveText('เอกสารนี้ต้องใช้รหัสผ่าน');
  await locked.locator('.wu-pdf-password input').fill('guess');
  await locked.locator('.wu-pdf-password button').click();
  await expect(locked.locator('.wu-pdf-password label')).toHaveText('รหัสผ่านไม่ถูกต้อง กรุณาลองอีกครั้ง');
  await locked.locator('.wu-pdf-password input').fill('wiraui');
  await locked.locator('.wu-pdf-password input').press('Enter');
  await expect(locked.locator('.wu-pdf-canvas').first()).toBeVisible();
  await expect(page.locator('#pdf-locked-state')).toHaveText('1');
});

test('a stamp dropped on a page turned on screen lands where it shows, and stays on the page', async ({ page }) => {
  const viewer = edit(page);
  await viewer.locator('[data-action="rotate"]').click();
  await expect.poll(async () => {
    const turned = (await firstPage(viewer).boundingBox())!;
    return turned.width > turned.height;
  }).toBe(true);
  await placeStamp(viewer, 'ตรารับเอกสาร');
  const stamp = annots(viewer, 'text');
  await expect(stamp).toHaveCount(1);
  const inside = async () => {
    const p = (await firstPage(viewer).boundingBox())!;
    const s = (await stamp.boundingBox())!;
    return s.x >= p.x - 1 && s.y >= p.y - 1 && s.x + s.width <= p.x + p.width + 1 && s.y + s.height <= p.y + p.height + 1;
  };
  expect(await inside()).toBe(true);
  // Dragged right on screen it moves right on screen, although that is "up" on the page as the file has it.
  const before = (await stamp.boundingBox())!;
  await drag(page, [before.x + before.width / 2, before.y + before.height / 2], [before.x + before.width / 2 + 90, before.y + before.height / 2]);
  await expect.poll(async () => (await stamp.boundingBox())!.x).toBeGreaterThan(before.x + 70);
  expect(Math.abs((await stamp.boundingBox())!.y - before.y)).toBeLessThan(4);
  // Dragged far past the edge it stops at the edge.
  const now = (await stamp.boundingBox())!;
  await drag(page, [now.x + now.width / 2, now.y + now.height / 2], [now.x + 3000, now.y + now.height / 2]);
  expect(await inside()).toBe(true);
});

test('a narrow viewer keeps each bar on one row, with the rest behind "more" and menus as a sheet', async ({ page }) => {
  const viewer = edit(page);
  // Narrower still than a phone (the viewer is about 270px here): the row scrolls sideways, the page does not.
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(viewer.locator('.wu-pdf')).toHaveClass(/wu-pdf-narrow/);
  const tiny = await viewer.locator('.wu-pdf-toolbar').first().evaluate((bar) => ({ rows: Math.round(bar.getBoundingClientRect().height), scrolls: getComputedStyle(bar).overflowX, hidden: bar.scrollWidth - bar.clientWidth }));
  expect(tiny.rows).toBeLessThan(64);
  expect(tiny.scrolls).toBe('auto');
  expect(tiny.hidden).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  // A phone (the viewer is about 340px wide inside this page's margins).
  await page.setViewportSize({ width: 430, height: 800 });
  await expect.poll(() => viewer.evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBeGreaterThan(320);
  const oneRow = async () =>
    viewer.locator('.wu-pdf-toolbar').evaluateAll((bars) => bars.map((b) => ({ height: Math.round(b.getBoundingClientRect().height), hidden: b.scrollWidth - b.clientWidth })));
  // The top bar and the tools: one row each, nothing scrolled out of sight on a phone.
  for (const bar of await oneRow()) {
    expect(bar.height).toBeLessThan(56);
    expect(bar.hidden).toBeLessThanOrEqual(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  // Undo and redo moved up beside Save; print, find and the sidebar are in the "more" menu.
  await expect(viewer.locator('.wu-pdf-toolbar').first().locator('[data-action="undo"]')).toBeVisible();
  for (const action of ['print', 'find', 'sidebar', 'download']) await expect(viewer.locator(`.wu-pdf-toolbar [data-action="${action}"]`)).toHaveCount(0);
  await viewer.locator('[data-action="more"]').click();
  const sheet = viewer.locator('.wu-pdf-sheet');
  for (const action of ['print', 'find', 'sidebar', 'download']) await expect(sheet.locator(`[data-action="${action}"]`)).toBeVisible();
  const box = (await viewer.boundingBox())!;
  const panel = (await sheet.boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(box.x);
  expect(panel.x + panel.width).toBeLessThanOrEqual(box.x + box.width);
  await sheet.locator('[data-action="find"]').click();
  await expect(sheet).toHaveCount(0);
  await expect(viewer.locator('.wu-pdf-find-input')).toBeFocused();
  await page.keyboard.press('Escape');
  // A stamp from the sheet: its colours and sizes get a row of their own, with Delete first, in view.
  await viewer.locator('[data-action="stamps"]').click();
  await sheet.locator('.wu-pdf-menu-item', { hasText: 'ตรารับเอกสาร' }).click();
  await expect(annots(viewer, 'text')).toHaveCount(1);
  await expect(viewer.locator('.wu-pdf-toolbar')).toHaveCount(3);
  const trash = (await viewer.locator('.wu-pdf-stylebar [data-action="delete"]').boundingBox())!;
  expect(trash.x + trash.width).toBeLessThan(box.x + box.width / 2);
  for (const bar of await oneRow()) expect(bar.height).toBeLessThan(56);
  await viewer.locator('.wu-pdf-stylebar [data-action="delete"]').click();
  await expect(annots(viewer)).toHaveCount(0);
});
