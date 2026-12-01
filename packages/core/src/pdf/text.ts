/**
 * The text of a page: where each piece sits (for the invisible layer that makes text selectable) and where a search
 * term is found. pdf.js hands the pieces over as `{ str, transform, width, height, fontName, hasEOL }`.
 */

export interface WuPdfTextItem {
  str: string;
  /** `[a, b, c, d, e, f]` in page units. */
  transform: number[];
  width: number;
  height: number;
  fontName?: string;
  hasEOL?: boolean;
}

export interface WuPdfTextStyle {
  ascent?: number;
  descent?: number;
  vertical?: boolean;
  fontFamily?: string;
}

/** One piece of text placed on screen, in CSS pixels of the page at the viewport's scale. */
export interface WuPdfTextRun {
  str: string;
  left: number;
  top: number;
  fontSize: number;
  /** Degrees clockwise. */
  angle: number;
  /** How wide the piece must be; the layer stretches the text to it. */
  width: number;
  fontFamily: string;
  /** Index of the piece in the page's items. */
  item: number;
  eol: boolean;
}

function multiply(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

/**
 * Places the text pieces of a page. `viewportTransform` is pdf.js's `viewport.transform` (it carries the zoom and
 * the rotation) and `scale` the viewport's scale.
 */
export function wuPdfTextRuns(items: WuPdfTextItem[], viewportTransform: number[], scale: number, styles: Record<string, WuPdfTextStyle | undefined> = {}): WuPdfTextRun[] {
  const runs: WuPdfTextRun[] = [];
  items.forEach((item, index) => {
    if (!item || typeof item.str !== 'string' || !item.transform) return;
    const style = (item.fontName && styles[item.fontName]) || {};
    const tx = multiply(viewportTransform, item.transform);
    let angle = Math.atan2(tx[1], tx[0]);
    if (style.vertical) angle += Math.PI / 2;
    const fontHeight = Math.hypot(tx[2], tx[3]);
    const ascent = style.ascent ? style.ascent : style.descent ? 1 + style.descent : 0.8;
    const fontAscent = fontHeight * ascent;
    const left = angle === 0 ? tx[4] : tx[4] + fontAscent * Math.sin(angle);
    const top = angle === 0 ? tx[5] - fontAscent : tx[5] - fontAscent * Math.cos(angle);
    runs.push({
      str: item.str,
      left,
      top,
      fontSize: fontHeight,
      angle: (angle * 180) / Math.PI,
      width: (style.vertical ? item.height : item.width) * scale,
      fontFamily: style.fontFamily || 'sans-serif',
      item: index,
      eol: !!item.hasEOL,
    });
  });
  return runs;
}

// ---------- search ----------

/**
 * Text as a search compares it: lower case unless `matchCase`, and SARA AM written as one letter. PDFs often store
 * ำ as ํ + า, which would hide every word with it from a search typed on a keyboard. `map[i]` is where character
 * `i` of the result came from.
 */
export function wuPdfFoldText(text: string, matchCase = false): { text: string; map: number[] } {
  let out = '';
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let ch = text[i];
    if (ch === 'ํ' && text[i + 1] === 'า') {
      out += 'ำ';
      map.push(i);
      i++;
      continue;
    }
    if (!matchCase) {
      const lower = ch.toLowerCase();
      if (lower.length === 1) ch = lower;
    }
    out += ch;
    map.push(i);
  }
  return { text: out, map };
}

/** A place a search term was found: from character `startOffset` of piece `startItem` to `endOffset` (exclusive) of `endItem`. */
export interface WuPdfTextMatch {
  startItem: number;
  startOffset: number;
  endItem: number;
  endOffset: number;
}

const LATIN = /[A-Za-z0-9]/;

/**
 * Finds `query` in the pieces of a page. Pieces are read as one text; a line end between two Latin words counts as
 * a space, so a phrase broken over lines is still found, while Thai (which has no spaces) joins directly.
 */
export function wuPdfFindText(items: Array<{ str: string; hasEOL?: boolean }>, query: string, matchCase = false): WuPdfTextMatch[] {
  const needle = wuPdfFoldText(query.trim(), matchCase).text.replace(/\s+/g, ' ');
  if (!needle) return [];
  let hay = '';
  // For each character of `hay`: the piece and the offset inside it (-1 for a space the line end added).
  const owner: number[] = [];
  const offset: number[] = [];
  items.forEach((item, index) => {
    const str = item && typeof item.str === 'string' ? item.str : '';
    const folded = wuPdfFoldText(str, matchCase);
    for (let i = 0; i < folded.text.length; i++) {
      const ch = /\s/.test(folded.text[i]) ? ' ' : folded.text[i];
      // Runs of spaces count once.
      if (ch === ' ' && hay.endsWith(' ')) continue;
      hay += ch;
      owner.push(index);
      offset.push(folded.map[i]);
    }
    if (item && item.hasEOL && hay && LATIN.test(hay[hay.length - 1])) {
      hay += ' ';
      owner.push(index);
      offset.push(-1);
    }
  });
  const matches: WuPdfTextMatch[] = [];
  for (let from = hay.indexOf(needle); from !== -1; from = hay.indexOf(needle, from + needle.length)) {
    let first = from;
    let last = from + needle.length - 1;
    while (first < last && offset[first] === -1) first++;
    while (last > first && offset[last] === -1) last--;
    if (offset[first] === -1) continue;
    const endItem = owner[last];
    const str = items[endItem].str;
    // A folded ำ stands for two characters of the piece.
    const width = str[offset[last]] === 'ํ' && str[offset[last] + 1] === 'า' ? 2 : 1;
    matches.push({ startItem: owner[first], startOffset: offset[first], endItem, endOffset: offset[last] + width });
  }
  return matches;
}

/** The parts of one piece that matches cover, as `[start, end)` pairs in order and not overlapping. */
export function wuPdfMatchRanges(matches: WuPdfTextMatch[], item: number, length: number): Array<{ start: number; end: number; match: number }> {
  const ranges: Array<{ start: number; end: number; match: number }> = [];
  matches.forEach((m, index) => {
    if (item < m.startItem || item > m.endItem) return;
    const start = item === m.startItem ? m.startOffset : 0;
    const end = item === m.endItem ? m.endOffset : length;
    if (end > start) ranges.push({ start, end, match: index });
  });
  return ranges.sort((a, b) => a.start - b.start);
}
