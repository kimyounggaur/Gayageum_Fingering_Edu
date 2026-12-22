import { STRING_DATA, X_HYP, X0, axOf, yOf, type Finger } from "../data.ts";

/**
 * 근접 보기의 계산만 모은 파일(three.js·DOM 없음, 시험에서 그대로 불러 쓴다).
 *
 * 좌표는 SVG 무대와 같다: x 오른쪽(좌단 쪽), z = SVG y(연주자 쪽이 +), y = 줄 윗면에서 위로. 단위 mm.
 */

export type CloseupSide = "left" | "right";
export type CloseupAngle = "front" | "side" | "player";
export type CloseupState = { open: boolean; side: CloseupSide; angle: CloseupAngle };

export const CLOSEUP_ANGLES: readonly CloseupAngle[] = ["front", "side", "player"];
export const CLOSEUP_ANGLE_LABEL: Record<CloseupAngle, string> = {
  front: "관객 쪽",
  side: "엄지 쪽",
  player: "연주자 쪽",
};

/** 악기 위아래에 빈 공간이 있어 근접 창을 함께 놓을 수 있는 화면. globals.css의 같은 조건과 짝이다. */
export const CLOSEUP_STACK_QUERY = "(orientation: portrait) and (min-height: 750px)";

/** 사용자가 고른 것. open이 null이면 아직 고르지 않은 상태로, 악기 아래에 빈자리가 있는 화면에서만 열어 둔다. */
export type CloseupChoice = { open: boolean | null; side: CloseupSide; angle: CloseupAngle };

/** 저장된 값을 확인하며 읽는다. 없거나 모르는 값은 기본값으로 바꾼다. */
export function readChoice(value: unknown): CloseupChoice {
  const saved = (typeof value === "object" && value !== null ? value : {}) as Partial<Record<keyof CloseupChoice, unknown>>;
  return {
    open: typeof saved.open === "boolean" ? saved.open : null,
    side: saved.side === "left" ? "left" : "right",
    angle: CLOSEUP_ANGLES.find((angle) => angle === saved.angle) ?? "front",
  };
}

export function nextAngle(angle: CloseupAngle): CloseupAngle {
  return CLOSEUP_ANGLES[(CLOSEUP_ANGLES.indexOf(angle) + 1) % CLOSEUP_ANGLES.length];
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// ─── 시점 ────────────────────────────────────────────────────────────────────

/**
 * az: 보는 방향(도). 0 = 연주자 쪽, 180 = 관객 쪽, 270 = 봉미 쪽(화면 왼쪽), 90 = 좌단 쪽(화면 오른쪽).
 * el: 올려다보는 각도가 아니라 줄 면에서 위로 올라간 각도(도).
 * look: 지문면에서 화면 가운데까지의 거리(mm, x 오른쪽 · y 위 · z 연주자 쪽).
 * wide: 다른 방향보다 넓게 담는 비율.
 */
export type Shot = Readonly<{ az: number; el: number; look: readonly [number, number, number]; wide: number }>;

const RIGHT_SHOTS: Record<CloseupAngle, Record<Finger, Shot>> = {
  front: {
    식지: { az: 204, el: 29, look: [8, 7, 9], wide: 1 },
    장지: { az: 200, el: 29, look: [0, 7, 9], wide: 1 },
    모지: { az: 222, el: 31, look: [13, 5, 2], wide: 1 },
  },
  side: {
    식지: { az: 262, el: 20, look: [4, 9, 12], wide: 1 },
    장지: { az: 256, el: 20, look: [-2, 9, 14], wide: 1 },
    모지: { az: 268, el: 24, look: [8, 7, -4], wide: 1 },
  },
  // 연주자가 내려다보는 높이. 손끝은 손등에 가리지만 전체 보기와 좌우가 같다.
  player: {
    식지: { az: 350, el: 64, look: [10, 5, 16], wide: 1.5 },
    장지: { az: 350, el: 64, look: [2, 5, 20], wide: 1.5 },
    모지: { az: 346, el: 62, look: [20, 5, -20], wide: 1.5 },
  },
};
// 왼손은 엄지가 오른쪽(좌단 쪽)에 있어 좌우가 뒤집힌다.
const LEFT_SHOTS: Record<CloseupAngle, Shot> = {
  front: { az: 156, el: 29, look: [-1, 5, 9], wide: 1 },
  side: { az: 100, el: 20, look: [0, 7, 14], wide: 1 },
  player: { az: 10, el: 64, look: [4, 4, 20], wide: 1.5 },
};

export function shotFor(side: CloseupSide, angle: CloseupAngle, finger: Finger): Shot {
  return side === "right" ? RIGHT_SHOTS[angle][finger] : LEFT_SHOTS[angle];
}

/** 화면 돌려 보기(끌기·화살표)의 한계(도). */
export const TURN_LIMIT = { yaw: 100, minEl: 9, maxEl: 78 } as const;

export function clampTurn(shot: Shot, yaw: number, pitch: number): { yaw: number; pitch: number } {
  return {
    yaw: clamp(yaw, -TURN_LIMIT.yaw, TURN_LIMIT.yaw),
    pitch: clamp(pitch, TURN_LIMIT.minEl - shot.el, TURN_LIMIT.maxEl - shot.el),
  };
}

/** 창에 담을 세로 길이(mm). 손가락 폭이 어느 화면에서나 40 px 안팎이 되도록 창 크기에 맞춰 정한다. */
export function closeupField(width: number, height: number): number {
  const byHeight = clamp(height / 3.3, 58, 90);
  const byWidth = 92 / Math.max(0.2, width / Math.max(1, height));
  return Math.max(byHeight, byWidth);
}

/** 얕은 창에서는 손끝을 조금 위에 두어 그 아래에 이름표 자리를 남긴다(mm). */
export const closeupLift = (height: number) => clamp((236 - height) / 70, 0, 1) * 7;

// ─── 줄 ──────────────────────────────────────────────────────────────────────

/** 줄 반지름(mm). 무대 그림의 굵기 순서를 지키되 실제 굵기에 가깝게 줄인다. 줄 윗면이 y = 0이다. */
export const stringRadius = (n: number) => 0.24 + 0.207 * STRING_DATA[n - 1].w;

/** 2D 무대의 진동 폭(베지에 조절점, mm)을 근접 창의 실제 변위(mm)로 바꾸는 비율. */
export const VIBRATION_SCALE = 0.36;

/** 떨리는 구간은 안족에서 현침까지다. 안족 왼쪽(왼손 자리)은 떨리지 않는다. 0~1. */
export function vibrationShape(n: number, x: number): number {
  const from = axOf(n);
  if (x <= from || x >= X_HYP) return 0;
  return Math.sin((Math.PI * (x - from)) / (X_HYP - from));
}

/** 왼손이 누른 줄이 내려앉는 깊이(mm, 0 이상). 줄 끝(X0)과 안족 사이에서 손가락 밑만 꺾인다. */
export function pressDepth(n: number, x: number, pads: readonly { x: number; depth: number }[]): number {
  const right = axOf(n);
  let depth = 0;
  for (const pad of pads) {
    if (pad.depth <= 0) continue;
    const rise = (x - X0) / Math.max(0.001, pad.x - X0);
    const fall = (right - x) / Math.max(0.001, right - pad.x);
    depth = Math.max(depth, pad.depth * clamp(Math.min(rise, fall), 0, 1));
  }
  return depth;
}

/** 손가락(z)에서 가장 가까운 줄 번호. 6 mm보다 멀면 줄 사이에 있는 것으로 보고 null. */
export function stringUnder(z: number): number | null {
  const n = clamp(Math.round((z - yOf(1)) / 19.6) + 1, 1, 12);
  return Math.abs(z - yOf(n)) <= 6 ? n : null;
}

// ─── 이름표 ──────────────────────────────────────────────────────────────────

export type Box = { x: number; y: number; w: number; h: number };
export type LabelRequest = {
  key: string;
  /** 손끝의 화면 위치(창 왼쪽 위 기준 px)와, 손가락이 뻗은 방향(+1 = 화면 아래쪽). */
  x: number;
  y: number;
  /** 손끝이 움직여 가장 멀리 가는 자리(뜯는 순간·누른 순간). 움직이지 않는 손가락은 x, y와 같다. */
  hitX: number;
  hitY: number;
  down: 1 | -1;
  w: number;
  h: number;
  main: boolean;
};
export type LabelPlace = { key: string; x: number; y: number; visible: boolean };

const overlaps = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/**
 * 손끝 이름표 자리 정하기. 쓰는 손가락(main)을 먼저 놓고, 나머지는 겹치지 않는 자리가 있을 때만 보인다.
 * 단추 자리(obstacles)와 창 가장자리를 피하고, 되도록 손끝과 줄에 닿는 자리도 덮지 않는다.
 */
export function placeLabels(requests: readonly LabelRequest[], bounds: { w: number; h: number }, obstacles: readonly Box[] = []): LabelPlace[] {
  const taken: Box[] = [...obstacles];
  const inside = (x: number, y: number) => x >= -8 && x <= bounds.w + 8 && y >= -8 && y <= bounds.h + 8;
  const tips = requests
    .filter((request) => inside(request.x, request.y))
    .map((request): Box => {
      const left = Math.min(request.x, request.hitX) - 12;
      const right = Math.max(request.x, request.hitX) + 12;
      const top = Math.min(request.y, request.hitY) - (request.down > 0 ? 22 : 7);
      const bottom = Math.max(request.y, request.hitY) + (request.down > 0 ? 7 : 22);
      return { x: left, y: top, w: right - left, h: bottom - top };
    });
  const order = [...requests].sort((a, b) => Number(b.main) - Number(a.main));
  const placed = new Map<string, LabelPlace>();
  for (const request of order) {
    let found: Box | null = null;
    if (inside(request.x, request.y) || request.main) {
      const x = (request.x + request.hitX) / 2;
      const y = request.down > 0 ? Math.max(request.y, request.hitY) : Math.min(request.y, request.hitY);
      const drop = request.h / 2 + 11;
      const side = request.w / 2 + 16;
      const tries: readonly (readonly [number, number])[] = [
        [0, request.down * drop],
        [-side * 0.6, request.down * drop],
        [side * 0.6, request.down * drop],
        [0, request.down * (drop + 12)],
        [-side, 0],
        [side, 0],
        [0, request.down * (drop + request.h + 5)],
        [0, -request.down * (drop + 24)],
      ];
      const boxes = tries.map(([dx, dy]): Box => ({
        x: clamp(x + dx - request.w / 2, 6, Math.max(6, bounds.w - request.w - 6)),
        y: clamp(y + dy - request.h / 2, 6, Math.max(6, bounds.h - request.h - 6)),
        w: request.w,
        h: request.h,
      }));
      const free = boxes.filter((box) => !taken.some((other) => overlaps(box, other, 3)));
      found = free.find((box) => !tips.some((tip) => overlaps(box, tip, 0))) ?? free[0] ?? null;
    }
    if (found) taken.push(found);
    placed.set(request.key, { key: request.key, x: found?.x ?? 0, y: found?.y ?? 0, visible: found !== null });
  }
  return requests.map((request) => placed.get(request.key) as LabelPlace);
}
