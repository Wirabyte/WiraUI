import { wuPdfArrowHead, wuPdfHighlightRects, wuPdfInkPoints, wuPdfLineEnds, wuPdfRound } from './geometry';
import type { WuPdfAnnotation, WuPdfTextAnnotation } from './types';

/** `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()` and `rgba()` as `#rrggbb`, the form a PDF writer takes. Anything else is black. */
export function wuPdfColor(color: string | null | undefined): string {
  const c = (color || '').trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(c);
  if (m) return '#' + m[1].replace(/./g, (ch) => ch + ch);
  m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(c);
  if (m) return '#' + m[1];
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(c);
  if (m) return '#' + [m[1], m[2], m[3]].map((n) => Math.min(255, Number(n)).toString(16).padStart(2, '0')).join('');
  return '#000000';
}

/** The space between a text box's edge and its text: `padding`, or 4 points when it has a border or a background. */
export function wuPdfTextPadding(a: Pick<WuPdfTextAnnotation, 'padding' | 'borderColor' | 'background'>): number {
  if (a.padding !== undefined && a.padding !== null) return Math.max(0, a.padding);
  return a.borderColor || a.background ? 4 : 0;
}

/** The border width of a text box in points: 0 without `borderColor`. */
export function wuPdfTextBorder(a: Pick<WuPdfTextAnnotation, 'borderColor' | 'borderWidth'>): number {
  if (!a.borderColor) return 0;
  return a.borderWidth === undefined || a.borderWidth === null ? 1 : Math.max(0, a.borderWidth);
}

export interface WuPdfStampOptions {
  /** The font of text boxes, by the name the PDF writer knows it. Default: the writer's own (TH Sarabun New). */
  font?: string;
}

type Node = Record<string, unknown>;

/**
 * The annotations of **one page** as content for `stamp()` of @wirabyte/w-pdfmaker (pdfmake nodes with
 * `absolutePosition`), in drawing order. Pictures must be PNG or JPEG data URLs and already turned: the viewer does
 * both before it saves. Use it on a server to write the viewer's `annotations` into the file:
 *
 * ```ts
 * const out = await pdfmake.stamp(pdf, ({ pageNumber }) => wuPdfStampContent(annotations.filter((a) => a.page === pageNumber)));
 * ```
 */
export function wuPdfStampContent(annotations: WuPdfAnnotation[], options: WuPdfStampOptions = {}): Node[] {
  const nodes: Node[] = [];
  const at = (x: number, y: number) => ({ x: wuPdfRound(x), y: wuPdfRound(y) });
  const origin = { x: 0, y: 0 };
  for (const a of annotations) {
    const opacity = a.opacity === undefined || a.opacity === null ? 1 : Math.min(Math.max(a.opacity, 0), 1);
    if (a.type === 'image') {
      if (!a.src || a.width <= 0 || a.height <= 0) continue;
      const node: Node = { image: a.src, width: a.width, height: a.height, absolutePosition: at(a.x, a.y) };
      if (opacity < 1) node['opacity'] = opacity;
      nodes.push(node);
    } else if (a.type === 'text') {
      const border = wuPdfTextBorder(a);
      const pad = wuPdfTextPadding(a) + border;
      if (border || a.background) {
        const rect: Node = { type: 'rect', x: border / 2, y: border / 2, w: Math.max(a.width - border, 0), h: Math.max(a.height - border, 0) };
        if (a.radius) rect['r'] = a.radius;
        if (a.background) {
          rect['color'] = wuPdfColor(a.background);
          if (opacity < 1) rect['fillOpacity'] = opacity;
        }
        if (border) {
          rect['lineColor'] = wuPdfColor(a.borderColor);
          rect['lineWidth'] = border;
          if (opacity < 1) rect['strokeOpacity'] = opacity;
        }
        nodes.push({ canvas: [rect], absolutePosition: at(a.x, a.y) });
      }
      if (!a.text) continue;
      const text: Node = { width: Math.max(wuPdfRound(a.width - pad * 2), 1), text: a.text, fontSize: a.fontSize, color: wuPdfColor(a.color) };
      if (a.bold) text['bold'] = true;
      if (a.italic) text['italics'] = true;
      if (a.align && a.align !== 'left') text['alignment'] = a.align;
      if (options.font) text['font'] = options.font;
      const node: Node = { columns: [text], absolutePosition: at(a.x + pad, a.y + pad) };
      if (opacity < 1) node['opacity'] = opacity;
      nodes.push(node);
    } else if (a.type === 'ink') {
      const color = wuPdfColor(a.color);
      const canvas: Node[] = [];
      for (const stroke of wuPdfInkPoints(a)) {
        if (stroke.length < 2) continue;
        const points: { x: number; y: number }[] = [];
        for (let i = 0; i < stroke.length; i += 2) points.push({ x: stroke[i], y: stroke[i + 1] });
        // A tap leaves one point; a line needs two to show.
        if (points.length === 1) points.push({ x: points[0].x + 0.01, y: points[0].y });
        const line: Node = { type: 'polyline', points, lineWidth: a.lineWidth, lineColor: color, lineCap: 'round', lineJoin: 'round' };
        if (opacity < 1) line['strokeOpacity'] = opacity;
        canvas.push(line);
      }
      if (canvas.length) nodes.push({ canvas, absolutePosition: origin });
    } else if (a.type === 'highlight') {
      const fillOpacity = a.opacity === undefined || a.opacity === null ? 0.35 : opacity;
      const canvas = wuPdfHighlightRects(a).map((r) => ({ type: 'rect', x: r.x, y: r.y, w: r.width, h: r.height, color: wuPdfColor(a.color), fillOpacity }));
      if (canvas.length) nodes.push({ canvas, absolutePosition: origin });
    } else if (a.type === 'rect' || a.type === 'ellipse') {
      const half = a.lineWidth / 2;
      const shape: Node =
        a.type === 'rect'
          ? { type: 'rect', x: a.x + half, y: a.y + half, w: Math.max(a.width - a.lineWidth, 0), h: Math.max(a.height - a.lineWidth, 0) }
          : { type: 'ellipse', x: wuPdfRound(a.x + a.width / 2), y: wuPdfRound(a.y + a.height / 2), r1: Math.max(a.width / 2 - half, 0), r2: Math.max(a.height / 2 - half, 0) };
      if (a.fill) {
        shape['color'] = wuPdfColor(a.fill);
        if (opacity < 1) shape['fillOpacity'] = opacity;
      }
      if (a.lineWidth > 0) {
        shape['lineColor'] = wuPdfColor(a.color);
        shape['lineWidth'] = a.lineWidth;
        if (opacity < 1) shape['strokeOpacity'] = opacity;
      }
      nodes.push({ canvas: [shape], absolutePosition: origin });
    } else if (a.type === 'line' || a.type === 'arrow') {
      const [x1, y1, x2, y2] = wuPdfLineEnds(a);
      const color = wuPdfColor(a.color);
      const canvas: Node[] = [];
      const line: Node = { type: 'line', x1: wuPdfRound(x1), y1: wuPdfRound(y1), x2: wuPdfRound(x2), y2: wuPdfRound(y2), lineWidth: a.lineWidth, lineColor: color, lineCap: 'round' };
      if (a.type === 'arrow') {
        const head = wuPdfArrowHead(x1, y1, x2, y2, a.lineWidth);
        line['x2'] = wuPdfRound(head.base[0]);
        line['y2'] = wuPdfRound(head.base[1]);
        line['lineCap'] = 'butt';
        const tip: Node = {
          type: 'polyline',
          closePath: true,
          points: [head.tip, head.left, head.right].map((p) => ({ x: wuPdfRound(p[0]), y: wuPdfRound(p[1]) })),
          color,
          lineColor: color,
          lineWidth: 0.5,
          lineJoin: 'round',
        };
        if (opacity < 1) {
          tip['fillOpacity'] = opacity;
          tip['strokeOpacity'] = opacity;
        }
        canvas.push(tip);
      }
      if (opacity < 1) line['strokeOpacity'] = opacity;
      canvas.unshift(line);
      nodes.push({ canvas, absolutePosition: origin });
    }
  }
  return nodes;
}
