import { expect, Locator, Page, test } from '@playwright/test';

// The prerendered page of playground-v3 (`ng build --configuration ssr`, apps/playground-v3/src/ssr): the server
// sends the HTML and the browser hydrates it. Directives that write their own elements into the host (wuButton,
// wuBadge, wuResizableColumn) must take over what the server sent, not add a second set beside it (issue #3), and
// must leave the app's own nodes where Angular looks for them. It is a development build: there Angular reports a
// node it does not find in its place as an error in the console, which `open` collects.

/** Errors and warnings of the test that is running; every test must end with none. */
let messages: string[] = [];
test.beforeEach(() => {
  messages = [];
});
test.afterEach(() => {
  expect(messages).toEqual([]);
});

/** Opens the page and waits until the browser has hydrated it. */
async function open(page: Page): Promise<void> {
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') messages.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
  await page.goto('/');
  await expect(page.locator('app-root[data-hydrated]')).toBeAttached();
}

/** The direct children of a host that carry `cls`: the parts a directive draws there. */
const parts = (host: Locator, cls: string) => host.locator(`:scope > .${cls}`);

test('the server sends the page with the parts of each directive in it', async ({ request }) => {
  // Without this the tests below would pass on a page drawn only in the browser.
  const html = await (await request.get('/')).text();
  expect(html).toContain('ng-server-context');
  expect(html).toMatch(/<a[^>]*id="ssr-link"[^>]*>\s*<span[^>]*wu-btn-label[^>]*>Open<\/span>\s*<span[^>]*wu-btn-icon/);
  expect(html).toMatch(/id="ssr-inbox"[^>]*>.*?wu-btn-badge[^>]*>3</s);
  expect(html).toMatch(/id="ssr-busy"[^>]*>\s*<span[^>]*wu-btn-spinner/);
  expect(html).toMatch(/id="ssr-bell"[^>]*>\s*<span[^>]*wu-badge[^>]*>5</);
  expect(html.match(/<span class="wu-column-resizer/g)).toHaveLength(2);
});

test('a directive button keeps one label, one icon and one badge after hydration', async ({ page }) => {
  await open(page);
  const link = page.locator('#ssr-link');
  await expect(parts(link, 'wu-btn-label')).toHaveCount(1);
  await expect(parts(link, 'wu-btn-icon')).toHaveCount(1);
  await expect(link).toHaveText('Open');
  // iconPos="right": the label, then the icon.
  expect(await link.evaluate((el) => Array.from(el.children).map((c) => c.className.split(' ')[0]))).toEqual(['wu-btn-label', 'wu-btn-icon']);

  const inbox = page.locator('#ssr-inbox');
  await expect(parts(inbox, 'wu-btn-label')).toHaveCount(1);
  await expect(parts(inbox, 'wu-btn-icon')).toHaveCount(1);
  await expect(parts(inbox, 'wu-btn-badge')).toHaveCount(1);
  expect(await inbox.evaluate((el) => Array.from(el.children).map((c) => c.className.split(' ')[0]))).toEqual(['wu-btn-icon', 'wu-btn-label', 'wu-btn-badge']);

  // Content the app wrote itself is not a part of the directive and stays as it is.
  const own = page.locator('#ssr-own');
  await expect(own.locator('span')).toHaveCount(1);
  await expect(own).toHaveText('Own');
});

test('a button the server sent as loading has one spinner, and works again when loading ends', async ({ page }) => {
  await open(page);
  const busy = page.locator('#ssr-busy');
  const locked = page.locator('#ssr-locked');
  await expect(parts(busy, 'wu-btn-spinner')).toHaveCount(1);
  await expect(parts(busy, 'wu-btn-label')).toHaveCount(1);
  await expect(busy).toBeDisabled();
  await expect(busy).toHaveAttribute('aria-busy', 'true');
  await expect(locked).toBeDisabled();

  await page.locator('#ssr-done').click();
  await expect(parts(busy, 'wu-btn-spinner')).toHaveCount(0);
  await expect(busy).not.toHaveAttribute('aria-busy', 'true');
  await expect(busy).not.toHaveClass(/wu-btn-loading|p-button-loading/);
  // The `disabled` the server put there for loading goes away; the one the app wrote itself stays.
  await expect(busy).toBeEnabled();
  await expect(locked).toBeDisabled();
  await expect(parts(locked, 'wu-btn-spinner')).toHaveCount(0);
});

test('a class the server put on a directive button goes when its input changes', async ({ page }) => {
  await open(page);
  const tone = page.locator('#ssr-tone');
  await expect(tone).toHaveClass(/wu-btn-danger/);
  await page.locator('#ssr-done').click();
  await expect(tone).toHaveClass(/wu-btn-success/);
  await expect(tone).not.toHaveClass(/wu-btn-danger|p-button-danger/);
  // Nothing the server left for the browser to read stays on the element.
  expect(await tone.evaluate((el) => el.getAttributeNames().filter((n) => n.startsWith('data-wu-')))).toEqual([]);
});

test('an icon in front of content the app wrote itself does not get in the way of hydration', async ({ page, request }) => {
  // In the HTML the app's nodes come first, as Angular expects, and `order` shows the leading parts before them.
  const html = await (await request.get('/')).text();
  expect(html).toMatch(/id="ssr-mixed"[^>]*>Saving<span[^>]*wu-btn-icon[^>]*style="order:-2"/);
  expect(html).toMatch(/id="ssr-mixed-el"[^>]*><b>now<\/b><span[^>]*wu-btn-icon[^>]*style="order:-2"><\/span><span[^>]*wu-btn-label[^>]*style="order:-1">Go</);

  await open(page);
  expect(messages).toEqual([]);
  const mixed = page.locator('#ssr-mixed');
  const nodes = (host: Locator) =>
    host.evaluate((el) => Array.from(el.childNodes).map((n) => (n instanceof HTMLElement ? `${n.tagName.toLowerCase()}.${n.className.split(' ')[0]}[${n.getAttribute('style') ?? ''}]` : n.nodeType === 3 ? `"${n.textContent}"` : '')).filter(Boolean));
  // Once hydrated, the parts are in their place and `order` is gone.
  expect(await nodes(mixed)).toEqual(['span.wu-btn-icon[]', '"Saving"']);
  expect(await nodes(page.locator('#ssr-mixed-el'))).toEqual(['span.wu-btn-icon[]', 'span.wu-btn-label[]', 'b.[]']);
  // The text is still the node Angular updates.
  await page.locator('#ssr-done').click();
  await expect(mixed).toHaveText('Save');
  expect(await nodes(mixed)).toEqual(['span.wu-btn-icon[]', '"Save"']);
});

test('before the browser hydrates, a leading icon already shows in front of the content the app wrote', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('app-root[data-hydrated]')).toHaveCount(0);
  const host = page.locator('#ssr-mixed-el');
  const left = async (part: string) => (await host.locator(part).boundingBox())!.x;
  expect(await left('.wu-btn-icon')).toBeLessThan(await left('.wu-btn-label'));
  expect(await left('.wu-btn-label')).toBeLessThan(await left('b'));
  await context.close();
});

test('wuBadge keeps one badge after hydration', async ({ page }) => {
  await open(page);
  const bell = page.locator('#ssr-bell');
  await expect(parts(bell, 'wu-badge')).toHaveCount(1);
  await expect(parts(bell, 'wu-badge')).toHaveText('5');
});

test('a resizable column keeps one grip after hydration, and it resizes the column', async ({ page }) => {
  await open(page);
  const th = page.locator('#ssr-table thead th').first();
  await expect(parts(th, 'wu-column-resizer')).toHaveCount(1);
  const before = (await th.boundingBox())!;
  const g = (await parts(th, 'wu-column-resizer').boundingBox())!;
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(g.x + g.width / 2 + 40, g.y + g.height / 2, { steps: 6 });
  await page.mouse.up();
  expect((await th.boundingBox())!.width).toBeGreaterThan(before.width + 25);
});
