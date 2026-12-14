/** Decorative geometry only: never consumes a score, topic or confidence. */
export const MAP_WIDTH = 1040;
export const MAP_HEIGHT = 820;
export const MAP_PAGE_SIZE = 5;
export const MAP_CENTER = { x: 520, y: 410 };
export const ARTICLE_WIDTH = 268;
export const ARTICLE_HEIGHT = 184;

export function orbitLayout(count: number): Array<{ x: number; y: number; endX: number; endY: number; labelX: number; labelY: number; startX: number; startY: number }> {
  if (!Number.isInteger(count) || count < 0 || count > MAP_PAGE_SIZE) throw new RangeError("Orbit contains 0..5 articles");
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / count;
    const dx = Math.cos(angle) * 350;
    const dy = Math.sin(angle) * 280;
    const length = Math.hypot(dx, dy);
    const ux = dx / length, uy = dy / length;
    const inset = Math.min(ARTICLE_WIDTH / 2 / Math.abs(ux), ARTICLE_HEIGHT / 2 / Math.abs(uy));
    const startX = MAP_CENTER.x + ux * 116, startY = MAP_CENTER.y + uy * 116;
    const endX = MAP_CENTER.x + dx - ux * (inset + 7), endY = MAP_CENTER.y + dy - uy * (inset + 7);
    return { x: MAP_CENTER.x + dx, y: MAP_CENTER.y + dy, startX, startY, endX, endY,
      labelX: (startX + endX) / 2, labelY: (startY + endY) / 2 };
  });
}

export type Point = { x: number; y: number };
export type Box = { w: number; h: number };

const clamp = (value: number, limit: number): number => Math.max(-limit, Math.min(limit, value));

/**
 * Smooth S-shaped connector between two boxes. It leaves and enters through
 * the faces separated by the largest gap, so arrows always meet a face head-on.
 * The midpoint (mx, my) lies exactly on the curve.
 */
export function connector(from: Point, fromBox: Box, to: Point, toBox: Box, gap = 6): { d: string; sx: number; sy: number; ex: number; ey: number; mx: number; my: number } {
  const dx = to.x - from.x, dy = to.y - from.y;
  const horizontalGap = Math.abs(dx) - (fromBox.w + toBox.w) / 2;
  const verticalGap = Math.abs(dy) - (fromBox.h + toBox.h) / 2;
  if (horizontalGap >= verticalGap) {
    const dir = dx >= 0 ? 1 : -1;
    const sx = from.x + dir * (fromBox.w / 2 + gap), sy = from.y + clamp(dy * 0.2, fromBox.h / 2 - 12);
    const ex = to.x - dir * (toBox.w / 2 + gap + 4), ey = to.y;
    const cx = (sx + ex) / 2;
    return { d: `M${sx} ${sy} C${cx} ${sy} ${cx} ${ey} ${ex} ${ey}`, sx, sy, ex, ey, mx: cx, my: (sy + ey) / 2 };
  }
  const dir = dy >= 0 ? 1 : -1;
  const sx = from.x + clamp(dx * 0.2, fromBox.w / 2 - 16), sy = from.y + dir * (fromBox.h / 2 + gap);
  const ex = to.x, ey = to.y - dir * (toBox.h / 2 + gap + 4);
  const cy = (sy + ey) / 2;
  return { d: `M${sx} ${sy} C${sx} ${cy} ${ex} ${cy} ${ex} ${ey}`, sx, sy, ex, ey, mx: (sx + ex) / 2, my: cy };
}
