import type {
  ChartAnnotations,
  ChartBoxStats,
  ChartNode,
  ChartRange,
  ChartColorRange,
  ChartCurve,
  ChartPointAnnotation,
  ChartReferenceLine,
  ChartSeries,
  ChartSeriesType,
  ChartType,
  ChartValueFormat,
  ChartXAnnotation,
  ChartXY,
} from '@wirabyte/ui/core';

export type {
  ChartAnnotations as WuChartAnnotations,
  ChartBoxStats as WuChartBoxStats,
  ChartNode as WuChartNode,
  ChartRange as WuChartRange,
  ChartColorRange as WuChartColorRange,
  ChartCurve as WuChartCurve,
  ChartPointAnnotation as WuChartPointAnnotation,
  ChartReferenceLine as WuChartReferenceLine,
  ChartSeries as WuChartSeries,
  ChartSeriesType,
  ChartType as WuChartType,
  ChartValueFormat,
  ChartXAnnotation as WuChartXAnnotation,
  ChartXY,
};

/** Where the legend goes. */
export type WuChartLegend = 'top' | 'bottom' | 'right' | 'none';

/** `(pointClick)`: the bar, point or slice clicked (or chosen with Enter). */
export interface WuChartClickEvent {
  /** Index of the series (pie: 0). */
  series: number;
  seriesName: string;
  /** Index of the label (pie: the slice). */
  index: number;
  label: string;
  value: number;
  originalEvent: Event;
}

/** `(seriesToggle)`: a legend click showed or hid a series (pie: a slice). */
export interface WuChartToggleEvent {
  index: number;
  name: string;
  hidden: boolean;
}

/** One row of the tooltip. */
export interface WuChartTipRow {
  color: string;
  name: string;
  value: string;
}

/** The tooltip as drawn: where it is and which way it points (`follow`: beside the pointer). */
export interface WuChartTip {
  title: string;
  rows: WuChartTipRow[];
  x: number;
  y: number;
  place: 'follow' | 'follow-flip' | 'top' | 'right' | 'left';
}

/** What an anchored tooltip points at: a point of the drawing and how far the hovered marks reach to each side. */
export interface WuChartTipAnchor {
  x: number;
  y: number;
  left: number;
  right: number;
  /** Bars drawn across: the point is their far end, and the tooltip goes beside it. */
  across?: boolean;
}

/** `(zoomChange)`: the labels zoomed into, by index in the whole data (both included). */
export interface WuChartZoomEvent {
  from: number;
  to: number;
}
