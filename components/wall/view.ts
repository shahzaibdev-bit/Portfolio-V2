/** Camera state shared between pointer handlers and the render loop. x, y, d ease toward tx, ty, td. */
export const view = { x: 0, y: 0, d: 30, tx: 0, ty: 0, td: 15, vx: 0, vy: 0, px: 0, py: 0, held: false, hover: -1, w: 1, h: 1, reach: 11 };
export const near = 2.6, far = 26, FOV = 34;
export const clampView = () => { const r = view.reach; view.tx = Math.max(-r, Math.min(r, view.tx)); view.ty = Math.max(-r, Math.min(r, view.ty)); view.td = Math.max(near, Math.min(far, view.td)); };
export const perPixel = () => (2 * view.d * Math.tan((FOV * Math.PI) / 360)) / view.h;
/** Screen position of every print this frame: x, y, radius. */
export const screen: { list: Float32Array } = { list: new Float32Array(0) };
