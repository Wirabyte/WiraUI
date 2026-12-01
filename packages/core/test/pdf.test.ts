import { describe, expect, it } from 'vitest';
import {
  WU_PDF_PX_PER_POINT,
  WuPdfAnnotation,
  WuPdfHistory,
  WuPdfImageAnnotation,
  WuPdfInkAnnotation,
  WuPdfLineAnnotation,
  WuPdfTextAnnotation,
  wuPdfAngle,
  wuPdfArrowHead,
  wuPdfBounds,
  wuPdfClamp,
  wuPdfColor,
  wuPdfDeltaFromView,
  wuPdfFindText,
  wuPdfFoldText,
  wuPdfFromView,
  wuPdfHighlightBox,
  wuPdfHighlightRects,
  wuPdfInitialPages,
  wuPdfInkBox,
  wuPdfInkPoints,
  wuPdfInsertPages,
  wuPdfInside,
  wuPdfLineBox,
  wuPdfLineEnds,
  wuPdfMatchRanges,
  wuPdfMergeRuns,
  wuPdfMove,
  wuPdfMovePage,
  wuPdfPagesChanged,
  wuPdfRemovePages,
  wuPdfResize,
  wuPdfResolveZoom,
  wuPdfRotate,
  wuPdfRotatePages,
  wuPdfSimplify,
  wuPdfStampContent,
  wuPdfTextRuns,
  wuPdfToBottomLeft,
  wuPdfToView,
  wuPdfTurnedSize,
  wuPdfZoomStep,
} from '../src';

const A4 = { width: 595, height: 842 };
const image = (over: Partial<WuPdfImageAnnotation> = {}): WuPdfImageAnnotation => ({
  id: 'a',
  type: 'image',
  page: 1,
  src: 'data:image/png;base64,AAAA',
  x: 100,
  y: 100,
  width: 160,
  height: 80,
  ...over,
});

describe('pdf geometry', () => {
  it('finds the upright bounds of a turned box', () => {
    const b = wuPdfBounds({ x: 0, y: 0, width: 100, height: 50 }, 90);
    expect(b.x).toBeCloseTo(25);
    expect(b.y).toBeCloseTo(-25);
    expect(b.width).toBeCloseTo(50);
    expect(b.height).toBeCloseTo(100);
    expect(wuPdfBounds({ x: 3, y: 4, width: 10, height: 20 })).toEqual({ x: 3, y: 4, width: 10, height: 20 });
  });

  it('keeps a box on the page', () => {
    expect(wuPdfClamp({ x: -20, y: 800, width: 100, height: 100 }, A4)).toEqual({ x: 0, y: 742, width: 100, height: 100 });
    const same = { x: 10, y: 10, width: 100, height: 100 };
    expect(wuPdfClamp(same, A4)).toBe(same);
    // Larger than the page: shrunk in shape, then moved in.
    const big = wuPdfClamp({ x: 0, y: 0, width: 1190, height: 842 }, A4);
    expect(big.width).toBeCloseTo(595);
    expect(big.height).toBeCloseTo(421);
    expect(wuPdfInside(big, A4)).toBe(true);
  });

  it('moves up to the edge and no further', () => {
    const moved = wuPdfMove(image(), 1000, -1000, A4);
    expect(moved).toMatchObject({ x: 435, y: 0, width: 160, height: 80 });
    // A turned picture stops where its turned corners reach the edge.
    const turned = wuPdfMove(image({ rotation: 90 }), -1000, 0, A4);
    expect(wuPdfBounds(turned, 90).x).toBeCloseTo(0);
  });

  it('resizes from a corner with the opposite corner fixed', () => {
    const next = wuPdfResize(image(), 'se', 40, 10, { page: A4 });
    expect(next).toMatchObject({ x: 100, y: 100, width: 200, height: 90 });
    const fromTopLeft = wuPdfResize(image(), 'nw', -20, -20, { page: A4 });
    expect(fromTopLeft).toMatchObject({ x: 80, y: 80, width: 180, height: 100 });
    // The far corner did not move.
    expect(fromTopLeft.x + fromTopLeft.width).toBe(260);
    expect(fromTopLeft.y + fromTopLeft.height).toBe(180);
  });

  it('keeps the shape when asked, and a minimum size', () => {
    const kept = wuPdfResize(image(), 'se', 80, 0, { page: A4, keepRatio: true });
    expect(kept.width / kept.height).toBeCloseTo(2);
    expect(kept.width).toBe(240);
    const tiny = wuPdfResize(image(), 'e', -1000, 0, { page: A4, min: 10 });
    expect(tiny.width).toBe(10);
    expect(tiny.x).toBe(100);
  });

  it('stops growing at the page edge', () => {
    const next = wuPdfResize(image({ x: 400, y: 700 }), 'se', 500, 500, { page: A4 });
    expect(wuPdfInside(next, A4)).toBe(true);
    expect(next.x).toBe(400);
    expect(next.x + next.width).toBeGreaterThan(590);
  });

  it('resizes a turned picture along its own sides', () => {
    // Turned 90° clockwise, the picture's "east" side faces down: dragging it down makes the picture wider.
    const next = wuPdfResize(image({ rotation: 90 }), 'e', 0, 30, { page: A4 });
    expect(next.width).toBeCloseTo(190);
    expect(next.height).toBeCloseTo(80);
  });

  it('turns a picture and reads the angle of a rotate handle', () => {
    expect(wuPdfRotate(image(), 370.4, A4).rotation).toBe(10);
    expect(wuPdfRotate(image(), -90, A4).rotation).toBe(270);
    const box = { x: 0, y: 0, width: 100, height: 100 };
    expect(wuPdfAngle(box, 50, -20)).toBeCloseTo(0);
    expect(wuPdfAngle(box, 200, 50)).toBeCloseTo(90);
    expect(wuPdfAngle(box, 50, 300)).toBeCloseTo(180);
    expect(wuPdfAngle(box, -40, 50)).toBeCloseTo(270);
  });

  it('maps a turned view back to the page and forth', () => {
    for (const rotation of [0, 90, 180, 270]) {
      const [a, b] = wuPdfFromView(0.2, 0.7, rotation);
      const [u, v] = wuPdfToView(a, b, rotation);
      expect(u).toBeCloseTo(0.2);
      expect(v).toBeCloseTo(0.7);
    }
    // A page turned 90° clockwise shows its top-left corner at the top right.
    expect(wuPdfToView(0, 0, 90)).toEqual([1, 0]);
    expect(wuPdfFromView(1, 0, 90)).toEqual([0, 0]);
    // Moving right on that screen is moving up the page.
    expect(wuPdfDeltaFromView(10, 0, 90)).toEqual([0, -10]);
    expect(wuPdfDeltaFromView(10, 5, 180)).toEqual([-10, -5]);
    expect(wuPdfTurnedSize(A4, 270)).toEqual({ width: 842, height: 595 });
    expect(wuPdfTurnedSize(A4, 180)).toEqual(A4);
  });

  it('measures from the bottom-left for libraries that draw into a page', () => {
    expect(wuPdfToBottomLeft({ x: 100, y: 100, width: 160, height: 80 }, A4)).toEqual({ x: 100, y: 662, width: 160, height: 80 });
  });

  it('keeps a line as a box and two ends', () => {
    const box = wuPdfLineBox(200, 300, 100, 350);
    expect(box).toEqual({ x: 100, y: 300, width: 100, height: 50, points: [1, 0, 0, 1] });
    const line: WuPdfLineAnnotation = { id: 'l', type: 'line', page: 1, color: '#000', lineWidth: 2, ...box };
    expect(wuPdfLineEnds(line)).toEqual([200, 300, 100, 350]);
    // A flat line has no height to divide by.
    const flat: WuPdfLineAnnotation = { id: 'f', type: 'line', page: 1, color: '#000', lineWidth: 2, ...wuPdfLineBox(10, 20, 110, 20) };
    expect(wuPdfLineEnds(flat)).toEqual([10, 20, 110, 20]);
    expect(wuPdfLineBox(-50, 10, 700, 900, A4)).toMatchObject({ x: 0, y: 10, width: 595, height: 832 });
  });

  it('draws an arrow head behind the tip', () => {
    const head = wuPdfArrowHead(0, 0, 100, 0, 2);
    expect(head.tip).toEqual([100, 0]);
    expect(head.base[0]).toBeCloseTo(92);
    expect(head.left[1]).toBeCloseTo(3.2);
    expect(head.right[1]).toBeCloseTo(-3.2);
  });

  it('thins a freehand line and boxes it', () => {
    expect(wuPdfSimplify([0, 0, 0.1, 0, 0.2, 0, 5, 0, 5.1, 0, 10, 0])).toEqual([0, 0, 5, 0, 10, 0]);
    const box = wuPdfInkBox([[10, 20, 60, 20, 110, 120]]);
    expect(box).toMatchObject({ x: 10, y: 20, width: 100, height: 100 });
    expect(box.strokes).toEqual([[0, 0, 0.5, 0, 1, 1]]);
    const ink: WuPdfInkAnnotation = { id: 'i', type: 'ink', page: 1, color: '#000', lineWidth: 2, ...box };
    expect(wuPdfInkPoints(ink)).toEqual([[10, 20, 60, 20, 110, 120]]);
    // Moved and stretched, the strokes follow the box.
    expect(wuPdfInkPoints({ ...ink, x: 0, y: 0, width: 200 })).toEqual([[0, 0, 100, 0, 200, 100]]);
    expect(wuPdfInkBox([[-5, 900]], A4)).toMatchObject({ x: 0, y: 842 });
  });

  it('joins the rectangles of a text selection into one bar per line', () => {
    const box = wuPdfHighlightBox([
      { x: 100, y: 100, width: 50, height: 12 },
      { x: 150, y: 101, width: 40, height: 12 },
      { x: 100, y: 120, width: 30, height: 12 },
    ]);
    expect(box).toMatchObject({ x: 100, y: 100, width: 90, height: 32 });
    expect(box!.rects.length).toBe(2);
    const rects = wuPdfHighlightRects({ id: 'h', type: 'highlight', page: 1, color: '#ff0', ...box! });
    expect(rects[0]).toMatchObject({ x: 100, y: 100, width: 90 });
    expect(rects[1]).toMatchObject({ x: 100, y: 120, width: 30 });
    expect(wuPdfHighlightBox([])).toBeNull();
    expect(wuPdfHighlightRects({ id: 'h', type: 'highlight', page: 1, color: '#ff0', x: 1, y: 2, width: 3, height: 4 })).toEqual([{ x: 1, y: 2, width: 3, height: 4 }]);
  });
});

describe('pdf pages', () => {
  it('moves, removes, turns and inserts pages', () => {
    const pages = wuPdfInitialPages(4);
    expect(pages.map((p) => p.page)).toEqual([1, 2, 3, 4]);
    expect(wuPdfMovePage(pages, 0, 2).map((p) => p.page)).toEqual([2, 3, 1, 4]);
    expect(wuPdfMovePage(pages, 3, 99).map((p) => p.page)).toEqual([1, 2, 3, 4]);
    expect(wuPdfMovePage(pages, 1, 1)).toBe(pages);
    expect(wuPdfRemovePages(pages, [1, 2]).map((p) => p.page)).toEqual([1, 4]);
    // A document keeps at least one page.
    expect(wuPdfRemovePages(pages, [0, 1, 2, 3])).toBe(pages);
    expect(wuPdfRotatePages(pages, [0], -90)[0].rotation).toBe(270);
    expect(wuPdfRotatePages(wuPdfRotatePages(pages, [1], 270), [1], 90)[1].rotation).toBe(0);
    const added = wuPdfInsertPages(pages, 1, wuPdfInitialPages(2, 'f1'));
    expect(added.map((p) => p.file + p.page)).toEqual(['1', 'f11', 'f12', '2', '3', '4']);
  });

  it('knows what changed and writes the order as runs', () => {
    const pages = wuPdfInitialPages(5);
    expect(wuPdfPagesChanged(pages, 5)).toEqual({ order: false, rotation: false });
    expect(wuPdfPagesChanged(wuPdfRotatePages(pages, [2], 90), 5)).toEqual({ order: false, rotation: true });
    expect(wuPdfPagesChanged(wuPdfRemovePages(pages, [4]), 5).order).toBe(true);
    expect(wuPdfMergeRuns(pages)).toEqual([{ file: '', from: 1, to: 5 }]);
    const mixed = wuPdfInsertPages(wuPdfRemovePages(pages, [2]), 2, wuPdfInitialPages(2, 'x'));
    expect(wuPdfMergeRuns(mixed)).toEqual([
      { file: '', from: 1, to: 2 },
      { file: 'x', from: 1, to: 2 },
      { file: '', from: 4, to: 5 },
    ]);
    expect(wuPdfMergeRuns(wuPdfMovePage(pages, 4, 0))).toEqual([
      { file: '', from: 5, to: 5 },
      { file: '', from: 1, to: 4 },
    ]);
  });

  it('steps through zoom stops and fits a page', () => {
    expect(wuPdfZoomStep(1, 1)).toBe(1.25);
    expect(wuPdfZoomStep(1.1, -1)).toBe(1);
    expect(wuPdfZoomStep(4, 1)).toBe(4);
    expect(wuPdfZoomStep(0.25, -1)).toBe(0.25);
    const box = { width: 595 * WU_PDF_PX_PER_POINT * 2, height: 842 * WU_PDF_PX_PER_POINT };
    expect(wuPdfResolveZoom('page-width', A4, box)).toBeCloseTo(2);
    expect(wuPdfResolveZoom('page-fit', A4, box)).toBeCloseTo(1);
    expect(wuPdfResolveZoom('auto', A4, box)).toBe(1.25);
    expect(wuPdfResolveZoom(1.5, A4, box)).toBe(1.5);
    expect(wuPdfResolveZoom(99, A4, box)).toBe(8);
  });

  it('undoes and redoes', () => {
    const h = new WuPdfHistory<number>(0, 3);
    expect(h.canUndo).toBe(false);
    h.push(1);
    h.push(2);
    expect(h.undo()).toBe(1);
    expect(h.canRedo).toBe(true);
    expect(h.redo()).toBe(2);
    h.undo();
    h.push(5);
    expect(h.canRedo).toBe(false);
    h.amend(6);
    expect(h.current).toBe(6);
    expect(h.undo()).toBe(1);
    // Only the last `limit` steps are kept.
    for (let i = 10; i < 20; i++) h.push(i);
    let steps = 0;
    while (h.undo() !== null) steps++;
    expect(steps).toBe(3);
    h.reset(0);
    expect(h.canUndo || h.canRedo).toBe(false);
    expect(h.redo()).toBeNull();
  });
});

describe('pdf stamp content', () => {
  it('reads colours a PDF writer takes', () => {
    expect(wuPdfColor('#0A5')).toBe('#00aa55');
    expect(wuPdfColor('#1E40AFcc')).toBe('#1e40af');
    expect(wuPdfColor('rgb(255, 0, 16)')).toBe('#ff0010');
    expect(wuPdfColor('rgba(0 128 255 / 0.5)')).toBe('#0080ff');
    expect(wuPdfColor('tomato')).toBe('#000000');
    expect(wuPdfColor(undefined)).toBe('#000000');
  });

  it('places a picture by its top-left corner', () => {
    expect(wuPdfStampContent([image({ opacity: 0.5 })])).toEqual([
      { image: 'data:image/png;base64,AAAA', width: 160, height: 80, absolutePosition: { x: 100, y: 100 }, opacity: 0.5 },
    ]);
    expect(wuPdfStampContent([image({ src: '' })])).toEqual([]);
  });

  it('writes a text box, and a border under a rubber stamp', () => {
    const text: WuPdfTextAnnotation = { id: 't', type: 'text', page: 1, x: 50, y: 60, width: 200, height: 40, text: 'รับที่ 123\n1 ธ.ค. 2569', fontSize: 16, color: '#1e40af' };
    expect(wuPdfStampContent([text])).toEqual([
      { columns: [{ width: 200, text: 'รับที่ 123\n1 ธ.ค. 2569', fontSize: 16, color: '#1e40af' }], absolutePosition: { x: 50, y: 60 } },
    ]);
    const stamp = wuPdfStampContent([{ ...text, bold: true, align: 'center', borderColor: '#1e40af', borderWidth: 2, radius: 4 }], { font: 'THSarabunIT9' });
    expect(stamp[0]).toEqual({
      canvas: [{ type: 'rect', x: 1, y: 1, w: 198, h: 38, r: 4, lineColor: '#1e40af', lineWidth: 2 }],
      absolutePosition: { x: 50, y: 60 },
    });
    // 4pt of padding by default once there is a border, inside the 2pt line.
    expect(stamp[1]).toEqual({
      columns: [{ width: 188, text: 'รับที่ 123\n1 ธ.ค. 2569', fontSize: 16, color: '#1e40af', bold: true, alignment: 'center', font: 'THSarabunIT9' }],
      absolutePosition: { x: 56, y: 66 },
    });
    expect(wuPdfStampContent([{ ...text, text: '' }])).toEqual([]);
  });

  it('draws strokes, highlights, shapes and arrows from the page corner', () => {
    const ink: WuPdfAnnotation = { id: 'i', type: 'ink', page: 1, color: '#f00', lineWidth: 2, ...wuPdfInkBox([[10, 20, 110, 120], [30, 30]]) };
    const [inkNode] = wuPdfStampContent([ink]) as Array<{ canvas: Array<{ points: unknown[] }>; absolutePosition: unknown }>;
    expect(inkNode.absolutePosition).toEqual({ x: 0, y: 0 });
    expect(inkNode.canvas[0]).toMatchObject({ type: 'polyline', lineWidth: 2, lineColor: '#ff0000', lineCap: 'round', points: [{ x: 10, y: 20 }, { x: 110, y: 120 }] });
    // A tap is drawn as a dot.
    expect(inkNode.canvas[1].points.length).toBe(2);

    const [highlight] = wuPdfStampContent([{ id: 'h', type: 'highlight', page: 1, color: '#ffe600', x: 10, y: 10, width: 100, height: 14 }]) as Array<{ canvas: unknown[] }>;
    expect(highlight.canvas).toEqual([{ type: 'rect', x: 10, y: 10, w: 100, h: 14, color: '#ffe600', fillOpacity: 0.35 }]);

    const [rect, ellipse] = wuPdfStampContent([
      { id: 'r', type: 'rect', page: 1, color: '#000', lineWidth: 2, fill: '#fff', x: 10, y: 10, width: 100, height: 50 },
      { id: 'e', type: 'ellipse', page: 1, color: '#000', lineWidth: 2, x: 10, y: 10, width: 100, height: 50 },
    ]) as Array<{ canvas: unknown[] }>;
    expect(rect.canvas[0]).toEqual({ type: 'rect', x: 11, y: 11, w: 98, h: 48, color: '#ffffff', lineColor: '#000000', lineWidth: 2 });
    expect(ellipse.canvas[0]).toEqual({ type: 'ellipse', x: 60, y: 35, r1: 49, r2: 24, lineColor: '#000000', lineWidth: 2 });

    const [arrow] = wuPdfStampContent([{ id: 'a', type: 'arrow', page: 1, color: '#000', lineWidth: 2, ...wuPdfLineBox(0, 10, 100, 10) }]) as Array<{ canvas: Array<Record<string, unknown>> }>;
    expect(arrow.canvas[0]).toMatchObject({ type: 'line', x1: 0, y1: 10, x2: 92, y2: 10 });
    expect(arrow.canvas[1]).toMatchObject({ type: 'polyline', closePath: true, color: '#000000' });
  });
});

describe('pdf text', () => {
  it('places text pieces under a viewport', () => {
    // pdf.js's viewport transform of an A4 page at scale 2: y flipped, origin at the top.
    const viewport = [2, 0, 0, -2, 0, 1684];
    const [run] = wuPdfTextRuns([{ str: 'สวัสดี', transform: [12, 0, 0, 12, 72, 770], width: 40, height: 12, fontName: 'f1' }], viewport, 2, { f1: { ascent: 0.9, fontFamily: 'serif' } });
    expect(run).toMatchObject({ str: 'สวัสดี', left: 144, fontSize: 24, angle: 0, width: 80, fontFamily: 'serif', item: 0 });
    expect(run.top).toBeCloseTo(1684 - 1540 - 24 * 0.9);
  });

  it('reads sara am the same however the file stores it', () => {
    expect(wuPdfFoldText('จํานวน ABC')).toEqual({ text: 'จำนวน abc', map: [0, 1, 3, 4, 5, 6, 7, 8, 9] });
    expect(wuPdfFoldText('ABC', true).text).toBe('ABC');
  });

  it('finds a term inside and across pieces', () => {
    const items = [{ str: 'บันทึก' }, { str: 'ข้อความ ที่ 12' }, { str: 'Hello', hasEOL: true }, { str: 'World' }];
    expect(wuPdfFindText(items, 'ข้อความ')).toEqual([{ startItem: 1, startOffset: 0, endItem: 1, endOffset: 7 }]);
    // Thai joins straight across pieces.
    expect(wuPdfFindText(items, 'ทึกข้อ')).toEqual([{ startItem: 0, startOffset: 3, endItem: 1, endOffset: 3 }]);
    // A line end between Latin words is a space.
    expect(wuPdfFindText(items, 'hello world')).toEqual([{ startItem: 2, startOffset: 0, endItem: 3, endOffset: 5 }]);
    expect(wuPdfFindText(items, 'hello world', true)).toEqual([]);
    expect(wuPdfFindText(items, '  ')).toEqual([]);
    expect(wuPdfFindText([{ str: 'aaaa' }], 'aa').length).toBe(2);
  });

  it('finds sara am typed as one letter in text stored as two', () => {
    const items = [{ str: 'จํานวน' }];
    expect(wuPdfFindText(items, 'จำ')).toEqual([{ startItem: 0, startOffset: 0, endItem: 0, endOffset: 3 }]);
  });

  it('cuts a piece into the parts matches cover', () => {
    const matches = wuPdfFindText([{ str: 'abcabc' }, { str: 'ab' }], 'ca');
    expect(matches.length).toBe(2);
    expect(wuPdfMatchRanges(matches, 0, 6)).toEqual([
      { start: 2, end: 4, match: 0 },
      { start: 5, end: 6, match: 1 },
    ]);
    expect(wuPdfMatchRanges(matches, 1, 2)).toEqual([{ start: 0, end: 1, match: 1 }]);
  });
});
