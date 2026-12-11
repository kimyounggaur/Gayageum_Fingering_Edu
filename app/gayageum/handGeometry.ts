import type { Finger } from "../data";

/**
 * SVG 무대(1 단위 ≈ 1 mm)에서 손가락이 놓이는 기준점.
 * 2D 런타임(runtime.ts)과 3D 손(hands3d.ts)이 같은 값을 쓰도록 한 곳에 둔다.
 */
export type SvgPoint = readonly [number, number];

export const RIGHT_FINGERS: Record<
  Finger,
  { pivot: SvgPoint; tip: SvgPoint; direction: 1 | -1 }
> = {
  모지: { pivot: [858, 326], tip: [846, 281], direction: -1 },
  식지: { pivot: [868, 294], tip: [869, 243], direction: 1 },
  장지: { pivot: [886, 292], tip: [887, 236], direction: 1 },
};

export const LEFT_PRESS_FINGERS = [
  { id: "lf-sikji", pivot: [430, 306] as const, tipX: 431 },
  { id: "lf-jangji", pivot: [446, 304] as const, tipX: 446 },
  { id: "lf-mumyeong", pivot: [461, 306] as const, tipX: 460 },
] as const;
