import {
  STRING_DATA,
  X0,
  XC,
  X_HYP,
  axOf,
  stringByNumber,
  yOf,
  type Finger,
  type StringDatum,
} from "../data";
import { LEFT_PRESS_FINGERS, RIGHT_FINGERS } from "./handGeometry";
import type { Hands3D, LabelKey } from "./hands3d";
import {
  createGayageumSynth,
  type GayageumSynth,
  type GayageumVoice,
} from "./synth";

export type PlaySource = "user" | "poly" | "auto";
export type RuntimePhase = "IDLE" | "MOVE" | "PREP" | "STRIKE" | "FOLLOW" | "RECOVER";
export type ScaleDirection = "up" | "down" | "round";
export type ScaleRange = "all" | "low" | "mid" | "high" | "center";

export type ScaleConfig = Readonly<{
  direction: ScaleDirection;
  range: ScaleRange;
  bpm: number;
}>;

export type RuntimeSettings = Readonly<{
  yoseongOn: boolean;
  volume: number;
  muted: boolean;
}>;

export type RuntimeCallbacks = Readonly<{
  onContact?: (datum: StringDatum) => void;
  onPhase?: (phase: RuntimePhase) => void;
  onDecay?: (level: number) => void;
  onScaleProgress?: (current: number, total: number, bpm: number) => void;
  onScaleStop?: () => void;
  onToast?: (message: string) => void;
  onCamera?: (box: number[], stringNumber?: number | null) => void;
}>;

export type GayageumRuntime = Readonly<{
  play: (n: number, source?: PlaySource, intensity?: number) => void;
  focusCamera: (n: number, minimap?: boolean) => void;
  startScale: (config: ScaleConfig) => void;
  stopScale: () => void;
  setMaster: () => void;
  visibilityHidden: () => void;
  /** 3D 손 레이어를 연결(null이면 SVG 손만 쓴다). 소유권은 호출한 쪽에 있다. */
  attachHands: (hands: Hands3D | null) => void;
  /** 창 크기는 그대로인데 무대 칸의 크기가 바뀌었을 때(근접 창 여닫기) 카메라를 새 폭에 맞춘다. */
  layoutChanged: () => void;
  dispose: () => void;
}>;

type TimelineTag = "L" | "R" | "contact" | "cam" | "ui";
type Point = { x: number; y: number };
type FingerPose = { dy: number; angle: number };
type CameraBox = [number, number, number, number];

type TimelineEvent = {
  at: number;
  order: number;
  tag: TimelineTag;
  run: () => void;
};

type Tween = {
  key: string;
  start: number;
  duration: number;
  ease: (t: number) => number;
  update: (eased: number) => void;
  complete?: () => void;
};

type Vibration = {
  n: number;
  startedAt: number;
  createdAt: number;
  direction: 1 | -1;
};

type WaveState = {
  n: number;
  startedAt: number;
  opacity: number;
  fadeFrom?: number;
  fadeStartedAt?: number;
  fadeDuration?: number;
  retargeted: boolean;
};

type PendingContact = {
  id: number;
  datum: StringDatum;
  contactAt: number;
  voice: GayageumVoice | null;
  scaleProgress?: { current: number; total: number; bpm: number };
};

type StageRefs = {
  stage: SVGSVGElement | null;
  stageFront: SVGSVGElement | null;
  labels: Record<LabelKey, SVGGElement | null>;
  handRight: SVGGElement | null;
  handLeft: SVGGElement | null;
  rightFingers: Record<Finger, SVGGElement | null>;
  leftSikji: SVGGElement | null;
  leftJangji: SVGGElement | null;
  leftMumyeong: SVGGElement | null;
  pressMarks: SVGGElement | null;
  yoseongWave: SVGPathElement | null;
  strings: Array<SVGPathElement | null>;
  stringGroups: Array<SVGGElement | null>;
};

const FULL_VIEW: CameraBox = [36, 96, 978, 349];
const RIGHT_IDS: Record<Finger, string> = { 모지: "rf-moji", 식지: "rf-sikji", 장지: "rf-jangji" };
const LABEL_IDS: Record<LabelKey, string> = {
  "right-sikji": "lbl-right-sikji",
  "right-jangji": "lbl-right-jangji",
  "right-moji": "lbl-right-moji",
  "left-press": "lbl-left-press",
  "left-moji": "lbl-left-moji",
};
const SCALE_RANGES: Record<ScaleRange, readonly number[]> = {
  all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  low: [1, 2, 3, 4],
  mid: [5, 6, 7, 8],
  high: [9, 10, 11, 12],
  center: [4, 5, 6, 7, 8],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const easeInQuad = (t: number) => t * t;
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const sample = (p1: number, p2: number, t: number) => {
    const inverse = 1 - t;
    return 3 * inverse * inverse * t * p1 + 3 * inverse * t * t * p2 + t * t * t;
  };
  const slope = (p1: number, p2: number, t: number) =>
    3 * (1 - t) * (1 - t) * p1 + 6 * (1 - t) * t * (p2 - p1) + 3 * t * t * (1 - p2);

  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let t = x;
    for (let index = 0; index < 5; index += 1) {
      const difference = sample(x1, x2, t) - x;
      const derivative = slope(x1, x2, t);
      if (Math.abs(derivative) < 1e-6) break;
      t = clamp(t - difference / derivative, 0, 1);
    }
    return sample(y1, y2, t);
  };
}

const swiftOut = cubicBezier(0.22, 1, 0.36, 1);
const format = (value: number) => {
  const rounded = Math.round(value * 1000) / 1000;
  return Object.is(rounded, -0) ? "0" : String(rounded);
};
const straightPath = (datum: StringDatum) => `M ${X0} ${format(datum.y)} Q ${XC} ${format(datum.y)} ${X_HYP} ${format(datum.y)}`;

function rightTarget(datum: StringDatum): Point {
  const finger = RIGHT_FINGERS[datum.finger];
  const hoverY = yOf(datum.n) - 6 * finger.direction;
  return {
    x: datum.finger === "모지" ? 0 : -6 * (1 - (datum.n - 1) / 11),
    y: hoverY - finger.tip[1],
  };
}

function leftTarget(datum: StringDatum): Point {
  const anchorX = axOf(datum.n);
  const offset = clamp(0.35 * (anchorX - X0), 64, 113);
  const x = anchorX - offset - 431;
  console.assert([431, 446, 460].every((tip) => tip + x < anchorX - 24));
  console.assert(472 + x < anchorX && 492 + x < anchorX);
  return { x, y: yOf(datum.n) - 259.2 };
}

function distance(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

function moveDurationRight(from: Point, to: Point): number {
  return clamp(80 + 0.9 * distance(from, to), 90, 260);
}

function moveDurationLeft(from: Point, to: Point): number {
  return clamp(90 + 0.7 * distance(from, to), 120, 320);
}

/**
 * DOM-ref 기반 가야금 무대 런타임. SVG transform 속성, path d, viewBox만
 * 단일 rAF 엔진에서 기록하며 CSS transform과 WAAPI는 사용하지 않는다.
 */
export function createGayageumRuntime(
  callbacks: RuntimeCallbacks = {},
  getSettings: () => RuntimeSettings = () => ({ yoseongOn: false, volume: 0.82, muted: false }),
): GayageumRuntime {
  if (typeof window === "undefined" || typeof document === "undefined") {
    const noop = () => undefined;
    return { play: noop, focusCamera: noop, startScale: noop, stopScale: noop, setMaster: noop, visibilityHidden: noop, attachHands: noop, layoutChanged: noop, dispose: noop };
  }

  const hostWindow = window;
  const hostDocument = document;
  const now = () => hostWindow.performance.now();
  const byId = <T extends Element>(id: string) => hostDocument.getElementById(id) as T | null;

  const refs: StageRefs = {
    stage: null,
    stageFront: null,
    labels: { "right-sikji": null, "right-jangji": null, "right-moji": null, "left-press": null, "left-moji": null },
    handRight: null,
    handLeft: null,
    rightFingers: { 모지: null, 식지: null, 장지: null },
    leftSikji: null,
    leftJangji: null,
    leftMumyeong: null,
    pressMarks: null,
    yoseongWave: null,
    strings: Array.from({ length: 12 }, () => null),
    stringGroups: Array.from({ length: 12 }, () => null),
  };

  let refsReady = false;
  let disposed = false;
  let hidden = false;
  let rafId: number | null = null;
  let wakeTimer: number | null = null;
  let lastFrameAt = now();
  let cameraFollowPending = false;
  let eventOrder = 0;
  let timeline: TimelineEvent[] = [];
  const tweens = new Map<string, Tween>();
  const vibrations = new Map<number, Vibration>();
  const reducedFlashes = new Map<number, number>();
  let wave: WaveState | null = null;
  let meterStartedAt: number | null = null;
  let meterDuration = 1.7;
  let phase: RuntimePhase = "IDLE";
  let rightRoot: Point = { x: 0, y: 0 };
  let rightGoal: Point = { x: 0, y: 0 };
  let leftRoot: Point = { x: 0, y: 0 };
  let leftGoal: Point = { x: 0, y: 0 };
  const rightFingerPose: Record<Finger, FingerPose> = {
    모지: { dy: 0, angle: 0 },
    식지: { dy: 0, angle: 0 },
    장지: { dy: 0, angle: 0 },
  };
  const leftPressPose = [
    { dy: 0, angle: 0 },
    { dy: 0, angle: 0 },
    { dy: 0, angle: 0 },
  ];
  let contactOrder = 0;
  const pendingContacts = new Map<number, PendingContact>();
  let scaleRunning = false;
  // 3D 손: SVG 손과 같은 타이밍을 받아 같은 rAF 안에서 그려진다.
  let hands: Hands3D | null = null;
  let handsBusy = false;
  let lastRightFinger: Finger = "식지";
  let lastLeftOn = false;

  let synth: GayageumSynth | null = null;

  const motionQuery = hostWindow.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
  let reducedMotion = motionQuery?.matches ?? false;

  const camera = {
    current: [...FULL_VIEW] as CameraBox,
    target: [...FULL_VIEW] as CameraBox,
    focusString: null as number | null,
    mode: "full" as "full" | "tween" | "follow",
  };

  function refreshRefs(): void {
    refs.stage = byId<SVGSVGElement>("stage");
    refs.stageFront = byId<SVGSVGElement>("stage-front");
    (Object.keys(LABEL_IDS) as LabelKey[]).forEach((key) => {
      refs.labels[key] = byId<SVGGElement>(LABEL_IDS[key]);
    });
    refs.handRight = byId<SVGGElement>("hand-right");
    refs.handLeft = byId<SVGGElement>("hand-left");
    refs.rightFingers.모지 = byId<SVGGElement>(RIGHT_IDS.모지);
    refs.rightFingers.식지 = byId<SVGGElement>(RIGHT_IDS.식지);
    refs.rightFingers.장지 = byId<SVGGElement>(RIGHT_IDS.장지);
    refs.leftSikji = byId<SVGGElement>("lf-sikji");
    refs.leftJangji = byId<SVGGElement>("lf-jangji");
    refs.leftMumyeong = byId<SVGGElement>("lf-mumyeong");
    refs.pressMarks = byId<SVGGElement>("press-marks");
    refs.yoseongWave = byId<SVGPathElement>("yoseong-wave");
    refs.strings = STRING_DATA.map((datum) => byId<SVGPathElement>(`string-${datum.n}`));
    refs.stringGroups = STRING_DATA.map((datum) => byId<SVGGElement>(`str-${datum.n}`));
    refsReady = Boolean(refs.stage && refs.handRight && refs.handLeft);

    if (refs.stage) {
      const values = (refs.stage.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
      if (values.length === 4 && values.every(Number.isFinite)) {
        camera.current = values as CameraBox;
        camera.target = [...camera.current];
      }
    }
  }

  refreshRefs();

  function setPhase(next: RuntimePhase): void {
    if (phase === next) return;
    phase = next;
    callbacks.onPhase?.(next);
  }

  function setRoot(side: "left" | "right", point: Point): void {
    if (!refsReady) refreshRefs();
    const target = side === "right" ? refs.handRight : refs.handLeft;
    target?.setAttribute("transform", `translate(${format(point.x)} ${format(point.y)})`);
    if (side === "right") rightRoot = { ...point };
    else leftRoot = { ...point };
    hands?.setRoot(side, point);
  }

  function writeLabelShift(key: LabelKey, x: number, y: number): void {
    refs.labels[key]?.setAttribute("transform", `translate(${format(x)} ${format(y)})`);
  }

  function clearLabelShift(): void {
    (Object.keys(refs.labels) as LabelKey[]).forEach((key) => refs.labels[key]?.removeAttribute("transform"));
  }

  function setRightFinger(finger: Finger, pose: FingerPose): void {
    if (!refsReady) refreshRefs();
    rightFingerPose[finger] = { ...pose };
    const pivot = RIGHT_FINGERS[finger].pivot;
    refs.rightFingers[finger]?.setAttribute(
      "transform",
      `translate(0 ${format(pose.dy)}) rotate(${format(pose.angle)} ${pivot[0]} ${pivot[1]})`,
    );
  }

  function leftFingerRef(index: number): SVGGElement | null {
    return index === 0 ? refs.leftSikji : index === 1 ? refs.leftJangji : refs.leftMumyeong;
  }

  function setLeftPressFinger(index: number, pose: FingerPose): void {
    if (!refsReady) refreshRefs();
    leftPressPose[index] = { ...pose };
    const pivot = LEFT_PRESS_FINGERS[index].pivot;
    leftFingerRef(index)?.setAttribute(
      "transform",
      `translate(0 ${format(pose.dy)}) rotate(${format(pose.angle)} ${pivot[0]} ${pivot[1]})`,
    );
  }

  function setHandOpacity(side: "left" | "right", value: number): void {
    const target = side === "right" ? refs.handRight : refs.handLeft;
    target?.setAttribute("opacity", format(value));
  }

  function showPressMarks(datum: StringDatum, leftX: number): void {
    if (!refsReady) refreshRefs();
    const paths = refs.pressMarks ? Array.from(refs.pressMarks.querySelectorAll("path")) : [];
    LEFT_PRESS_FINGERS.forEach((finger, index) => {
      const x = finger.tipX + leftX - 4;
      paths[index]?.setAttribute("d", `M ${format(x)} ${format(datum.y + 5.3)} q 4 2.8 8 0`);
    });
    refs.pressMarks?.setAttribute("opacity", "1");
  }

  function hidePressMarks(): void {
    refs.pressMarks?.setAttribute("opacity", "0");
  }

  function setHighlight(n: number, on: boolean): void {
    if (!refsReady) refreshRefs();
    refs.stringGroups[n - 1]?.classList.toggle("on", on);
    hands?.setStringOn(n, on);
  }

  function restoreString(n: number): void {
    const datum = stringByNumber(n);
    refs.strings[n - 1]?.setAttribute("d", straightPath(datum));
    hands?.setString(n, 0);
    setHighlight(n, false);
  }

  function addTween(tween: Tween): void {
    tweens.set(tween.key, tween);
    requestFrame();
  }

  function cancelTweens(prefix: string): void {
    for (const key of Array.from(tweens.keys())) {
      if (key.startsWith(prefix)) tweens.delete(key);
    }
  }

  function animateRoot(side: "left" | "right", to: Point, start: number, duration: number, ease = swiftOut): void {
    const from = side === "right" ? { ...rightRoot } : { ...leftRoot };
    addTween({
      key: `${side}-root`,
      start,
      duration,
      ease,
      update(value) {
        setRoot(side, { x: mix(from.x, to.x, value), y: mix(from.y, to.y, value) });
      },
      complete() {
        setRoot(side, to);
      },
    });
  }

  function animateRightFinger(finger: Finger, to: FingerPose, start: number, duration: number, ease: (t: number) => number): void {
    const from = { ...rightFingerPose[finger] };
    addTween({
      key: `rf-${finger}`,
      start,
      duration,
      ease,
      update(value) {
        setRightFinger(finger, { dy: mix(from.dy, to.dy, value), angle: mix(from.angle, to.angle, value) });
      },
      complete() {
        setRightFinger(finger, to);
      },
    });
  }

  function animateLeftFinger(index: number, to: FingerPose, start: number, duration: number): void {
    const from = { ...leftPressPose[index] };
    addTween({
      key: `lf-${index}`,
      start,
      duration,
      ease: easeOutQuad,
      update(value) {
        setLeftPressFinger(index, { dy: mix(from.dy, to.dy, value), angle: mix(from.angle, to.angle, value) });
      },
      complete() {
        setLeftPressFinger(index, to);
      },
    });
  }

  function resetRightFingers(start: number, duration = 80, except?: Finger): void {
    (["모지", "식지", "장지"] as const).forEach((finger) => {
      if (finger !== except && (rightFingerPose[finger].dy !== 0 || rightFingerPose[finger].angle !== 0)) {
        animateRightFinger(finger, { dy: 0, angle: 0 }, start, duration, easeOutQuad);
      }
    });
  }

  function resetLeftFingers(start: number, duration = 80): void {
    leftPressPose.forEach((pose, index) => {
      if (pose.dy !== 0 || pose.angle !== 0) animateLeftFinger(index, { dy: 0, angle: 0 }, start, duration);
    });
  }

  function queueEvent(at: number, run: () => void, tag: TimelineTag): void {
    timeline.push({ at, run, tag, order: eventOrder++ });
    timeline.sort((a, b) => a.at - b.at || a.order - b.order);
    kickEngine();
  }

  function cancelTimeline(tag?: TimelineTag): void {
    timeline = tag ? timeline.filter((event) => event.tag !== tag) : [];
    rearmEngine();
  }

  function hasVisualWork(): boolean {
    return tweens.size > 0 || vibrations.size > 0 || reducedFlashes.size > 0 || wave !== null || meterStartedAt !== null || cameraFollowPending || handsBusy;
  }

  function clearWakeTimer(): void {
    if (wakeTimer !== null) {
      hostWindow.clearTimeout(wakeTimer);
      wakeTimer = null;
    }
  }

  function requestFrame(): void {
    if (disposed || hidden || rafId !== null) return;
    clearWakeTimer();
    rafId = hostWindow.requestAnimationFrame(frame);
  }

  function kickEngine(): void {
    if (disposed || hidden) return;
    const next = timeline[0]?.at;
    if (hasVisualWork() || next === undefined || next - now() <= 34) {
      if (hasVisualWork() || next !== undefined) requestFrame();
      return;
    }
    clearWakeTimer();
    wakeTimer = hostWindow.setTimeout(() => {
      wakeTimer = null;
      requestFrame();
    }, Math.max(0, next - now() - 16));
  }

  function rearmEngine(): void {
    clearWakeTimer();
    if (hasVisualWork()) requestFrame();
    else if (timeline.length > 0) kickEngine();
  }

  function updateTweens(frameAt: number): void {
    for (const [key, tween] of Array.from(tweens.entries())) {
      const progress = clamp((frameAt - tween.start) / Math.max(1, tween.duration), 0, 1);
      tween.update(tween.ease(progress));
      if (progress >= 1 && tweens.get(key) === tween) {
        tweens.delete(key);
        tween.complete?.();
      }
    }
  }

  function startVibration(datum: StringDatum, direction: 1 | -1, contactAt: number): void {
    if (!refsReady) refreshRefs();
    if (reducedMotion) {
      restoreString(datum.n);
      setHighlight(datum.n, true);
      reducedFlashes.delete(datum.n);
      reducedFlashes.set(datum.n, contactAt + 180);
      while (reducedFlashes.size > 3) {
        const oldest = reducedFlashes.keys().next().value as number | undefined;
        if (oldest === undefined) break;
        reducedFlashes.delete(oldest);
        restoreString(oldest);
      }
      requestFrame();
      return;
    }

    if (vibrations.has(datum.n)) vibrations.delete(datum.n);
    vibrations.set(datum.n, { n: datum.n, startedAt: contactAt, createdAt: now(), direction });
    setHighlight(datum.n, true);
    while (vibrations.size > 3) {
      let oldest: Vibration | null = null;
      for (const vibration of vibrations.values()) {
        if (!oldest || vibration.createdAt < oldest.createdAt) oldest = vibration;
      }
      if (!oldest) break;
      vibrations.delete(oldest.n);
      restoreString(oldest.n);
    }
    requestFrame();
  }

  function updateVibrations(frameAt: number): void {
    for (const [n, vibration] of Array.from(vibrations.entries())) {
      const datum = stringByNumber(n);
      const elapsed = Math.max(0, (frameAt - vibration.startedAt) / 1000);
      const initialAmplitude = 4 + 0.35 * (12 - n);
      const visualFrequency = clamp(datum.freq / 36, 5, 12);
      const tau = 0.75 - 0.02 * (n - 1);
      const envelope = initialAmplitude * Math.exp(-elapsed / tau);
      if (envelope < 0.25) {
        vibrations.delete(n);
        restoreString(n);
        continue;
      }
      const amplitude = envelope * Math.sin(2 * Math.PI * visualFrequency * elapsed + vibration.direction * Math.PI / 2);
      refs.strings[n - 1]?.setAttribute(
        "d",
        `M ${X0} ${format(datum.y)} Q ${XC} ${format(datum.y + amplitude)} ${X_HYP} ${format(datum.y)}`,
      );
      hands?.setString(n, amplitude);
    }

    for (const [n, expiresAt] of Array.from(reducedFlashes.entries())) {
      if (frameAt >= expiresAt) {
        reducedFlashes.delete(n);
        restoreString(n);
      }
    }
  }

  function fadeWaveForRetarget(frameAt: number): void {
    if (!wave) return;
    wave.fadeFrom = wave.opacity;
    wave.fadeStartedAt = frameAt;
    wave.fadeDuration = 120;
    wave.retargeted = true;
    requestFrame();
  }

  function startWave(datum: StringDatum, startedAt: number): void {
    if (!refsReady) refreshRefs();
    refs.yoseongWave?.setAttribute(
      "d",
      `M ${format(datum.ax + 52)} ${format(datum.y)} q 6.5 -4.6 13 0 t 13 0 t 13 0 t 13 0`,
    );
    refs.yoseongWave?.setAttribute("transform", "translate(0 0)");
    refs.yoseongWave?.setAttribute("opacity", "0");
    wave = { n: datum.n, startedAt, opacity: 0, retargeted: false };
    requestFrame();
  }

  function updateWave(frameAt: number): void {
    if (!wave || !refs.yoseongWave) return;
    if (wave.retargeted && wave.fadeStartedAt !== undefined && wave.fadeFrom !== undefined) {
      const progress = clamp((frameAt - wave.fadeStartedAt) / (wave.fadeDuration ?? 120), 0, 1);
      wave.opacity = mix(wave.fadeFrom, 0, progress);
      refs.yoseongWave.setAttribute("opacity", format(wave.opacity));
      if (progress >= 1) {
        refs.yoseongWave.setAttribute("transform", "translate(0 0)");
        wave = null;
      }
      return;
    }

    const elapsed = Math.max(0, frameAt - wave.startedAt);
    if (elapsed < 120) wave.opacity = elapsed / 120;
    else if (elapsed < 900) wave.opacity = 1;
    else wave.opacity = clamp(1 - (elapsed - 900) / 150, 0, 1);

    refs.yoseongWave.setAttribute("opacity", format(wave.opacity));
    const offset = reducedMotion ? 0 : -26 * ((elapsed % 345) / 345);
    refs.yoseongWave.setAttribute("transform", `translate(${format(offset)} 0)`);
    if (elapsed >= 1050) {
      refs.yoseongWave.setAttribute("opacity", "0");
      refs.yoseongWave.setAttribute("transform", "translate(0 0)");
      wave = null;
    }
  }

  function updateMeter(frameAt: number): void {
    if (meterStartedAt === null) return;
    const elapsed = Math.max(0, (frameAt - meterStartedAt) / 1000);
    if (elapsed >= meterDuration) {
      meterStartedAt = null;
      callbacks.onDecay?.(0);
      return;
    }
    const releaseProgress = clamp(elapsed / Math.max(0.1, meterDuration - 0.012), 0, 1);
    callbacks.onDecay?.(Math.pow(0.0002, releaseProgress));
  }

  function updateCameraFollow(frameAt: number): void {
    if (!cameraFollowPending || camera.mode !== "follow" || camera.focusString === null || reducedMotion) {
      cameraFollowPending = false;
      return;
    }
    const target = focusBox(camera.focusString);
    const dx = target[0] - camera.current[0];
    const dy = target[1] - camera.current[1];
    if (Math.abs(dx) <= 12 && Math.abs(dy) <= 12) {
      cameraFollowPending = false;
      return;
    }
    const delta = Math.max(0, frameAt - lastFrameAt);
    const alpha = 1 - Math.exp(-delta / 180);
    writeCamera([
      camera.current[0] + dx * alpha,
      camera.current[1] + dy * alpha,
      target[2],
      target[3],
    ]);
    cameraFollowPending = Math.abs(target[0] - camera.current[0]) > 12 || Math.abs(target[1] - camera.current[1]) > 12;
  }

  function frame(frameAt: number): void {
    rafId = null;
    if (disposed || hidden) return;

    updateTweens(frameAt);
    while (timeline.length > 0 && timeline[0].at <= frameAt) {
      const event = timeline.shift();
      event?.run();
    }
    updateVibrations(frameAt);
    updateWave(frameAt);
    updateMeter(frameAt);
    updateCameraFollow(frameAt);
    handsBusy = hands ? hands.render(frameAt) : false;
    lastFrameAt = frameAt;

    if (hasVisualWork() || (timeline[0] && timeline[0].at - frameAt <= 34)) requestFrame();
    else kickEngine();
  }

  function focusBox(n: number): CameraBox {
    if (!refsReady) refreshRefs();
    const datum = stringByNumber(n);
    const contentX0 = Math.max(36, datum.ax - 135);
    const contentX1 = 1014;
    const naturalWidth = contentX1 - contentX0 + 48;
    const cssWidth = refs.stage?.getBoundingClientRect().width || 390;
    const scale = clamp(cssWidth / naturalWidth, 0.42, 0.95);
    const width = cssWidth / scale;
    const centerX = (contentX0 + contentX1) / 2;
    const x = clamp(centerX - width / 2, 12, Math.max(12, 1110 - width));
    const y = Math.max(96, datum.y - 74);
    const bottom = Math.min(445, datum.y + 154);
    return [x, y, width, bottom - y];
  }

  function writeCamera(box: CameraBox): void {
    camera.current = [...box];
    const viewBox = box.map(format).join(" ");
    refs.stage?.setAttribute("viewBox", viewBox);
    refs.stageFront?.setAttribute("viewBox", viewBox);
    hands?.setViewBox(box);
  }

  function cameraTo(box: CameraBox, stringNumber: number | null, startAt: number, jump = false): void {
    if (!refsReady) refreshRefs();
    cancelTweens("camera");
    camera.target = [...box];
    camera.focusString = stringNumber;
    callbacks.onCamera?.([...box], stringNumber);

    if (jump || reducedMotion) {
      camera.mode = stringNumber === null ? "full" : "follow";
      writeCamera(box);
      return;
    }

    const from = [...camera.current] as CameraBox;
    camera.mode = "tween";
    addTween({
      key: "camera",
      start: startAt,
      duration: 450,
      ease: easeInOutCubic,
      update(value) {
        const next: CameraBox = [
          mix(from[0], box[0], value),
          mix(from[1], box[1], value),
          from[2] * Math.pow(box[2] / Math.max(0.001, from[2]), value),
          from[3] * Math.pow(box[3] / Math.max(0.001, from[3]), value),
        ];
        writeCamera(next);
      },
      complete() {
        writeCamera(box);
        camera.mode = stringNumber === null ? "full" : "follow";
      },
    });
  }

  function focusCameraInternal(n: number, minimap = false, startAt = now()): void {
    stringByNumber(n);
    cancelTimeline("cam");
    const automaticReduced = reducedMotion && !minimap;
    const target = automaticReduced ? ([...FULL_VIEW] as CameraBox) : focusBox(n);
    cameraTo(target, automaticReduced ? null : n, startAt, reducedMotion);
    queueEvent(startAt + 4000, () => cameraTo([...FULL_VIEW], null, startAt + 4000, reducedMotion), "cam");
  }

  function ensureSynth(): GayageumSynth {
    if (!synth) {
      synth = createGayageumSynth({
        hostWindow,
        now,
        getSettings,
        onUnlockRequired: () => callbacks.onToast?.("소리를 켜려면 화면을 한 번 더 터치하세요."),
      });
    }
    return synth;
  }

  function activateAudio(): void {
    ensureSynth().activate();
  }

  function stopVoice(voice: GayageumVoice, steal = false): void {
    synth?.stopVoice(voice, steal);
  }

  function applyMaster(): void {
    synth?.setMaster();
  }

  function schedulePluck(
    datum: StringDatum,
    contactAt: number,
    yoseongOn: boolean,
    intensity: number,
  ): GayageumVoice | null {
    return ensureSynth().schedulePluck(datum, contactAt, yoseongOn, intensity);
  }

  function cancelRightMotion(): void {
    cancelTimeline("R");
    cancelTweens("right-");
    cancelTweens("rf-");
  }

  function cancelPendingContacts(settleElapsed = true): void {
    const cutoff = now();
    if (settleElapsed) {
      Array.from(pendingContacts.values())
        .filter((contact) => contact.contactAt <= cutoff)
        .sort((a, b) => a.contactAt - b.contactAt || a.id - b.id)
        .forEach((contact) => deliverPendingContact(contact.id));
    }
    cancelTimeline("contact");
    pendingContacts.forEach((contact) => {
      if (contact.voice && !contact.voice.contacted) stopVoice(contact.voice);
    });
    pendingContacts.clear();
  }

  function cancelRightRetarget(): void {
    cancelRightMotion();
    cancelPendingContacts();
  }

  function cancelLeftRetarget(frameAt: number): void {
    cancelTimeline("L");
    cancelTweens("left-");
    cancelTweens("lf-");
    hidePressMarks();
    fadeWaveForRetarget(frameAt);
    hands?.settleYoseong(frameAt);
  }

  function animateReducedHands(right: Point, left: Point, leftOn: boolean, datum: StringDatum, startAt: number): void {
    rightGoal = right;
    leftGoal = left;
    setRoot("right", right);
    setRoot("left", left);
    setHandOpacity("right", 0.45);
    setHandOpacity("left", 0.45);
    addTween({
      key: "right-opacity",
      start: startAt,
      duration: 120,
      ease: easeOutQuad,
      update: (value) => setHandOpacity("right", mix(0.45, 1, value)),
      complete: () => setHandOpacity("right", 1),
    });
    addTween({
      key: "left-opacity",
      start: startAt,
      duration: 120,
      ease: easeOutQuad,
      update: (value) => setHandOpacity("left", mix(0.45, 1, value)),
      complete: () => setHandOpacity("left", 1),
    });
    (["모지", "식지", "장지"] as const).forEach((finger) => setRightFinger(finger, { dy: 0, angle: 0 }));
    leftPressPose.forEach((_, index) => setLeftPressFinger(index, leftOn ? { dy: 1.5, angle: 2 } : { dy: 0, angle: 0 }));
    if (leftOn) showPressMarks(datum, left.x);
    lastRightFinger = datum.finger;
    lastLeftOn = leftOn;
    hands?.anchorRight(datum.finger, startAt, 1);
    hands?.releaseRight(startAt, 1);
    hands?.holdLeft(leftOn);
  }

  function animateLeft(datum: StringDatum, motionStart: number, contactAt: number, duration: number, enabled: boolean): void {
    const target = enabled ? leftTarget(datum) : { x: 0, y: 0 };
    leftGoal = target;
    hidePressMarks();

    lastLeftOn = enabled;
    if (reducedMotion) {
      setRoot("left", target);
      leftPressPose.forEach((_, index) => setLeftPressFinger(index, enabled ? { dy: 1.5, angle: 2 } : { dy: 0, angle: 0 }));
      if (enabled) showPressMarks(datum, target.x);
      hands?.holdLeft(enabled);
    } else {
      resetLeftFingers(motionStart);
      hands?.releaseLeft(motionStart, 80);
      animateRoot("left", target, motionStart, duration, swiftOut);
      if (enabled) {
        const pressAt = motionStart + duration;
        queueEvent(pressAt, () => {
          leftPressPose.forEach((_, index) => animateLeftFinger(index, { dy: 1.5, angle: 2 }, pressAt, 100));
          hands?.pressLeft(pressAt);
        }, "L");
        queueEvent(pressAt + 100, () => showPressMarks(datum, target.x), "L");
      }
    }

    if (enabled) {
      queueEvent(contactAt + 150, () => {
        startWave(datum, contactAt + 150);
        if (!reducedMotion) hands?.yoseongLeft(contactAt + 150);
      }, "L");
    }
  }

  function performContact(
    datum: StringDatum,
    contactAt: number,
    voice: GayageumVoice | null,
    scaleProgress?: { current: number; total: number; bpm: number },
  ): void {
    if (voice) voice.contacted = true;
    const direction = RIGHT_FINGERS[datum.finger].direction;
    startVibration(datum, direction, contactAt);
    meterStartedAt = contactAt;
    meterDuration = voice?.decaySeconds ?? 1.7;
    callbacks.onDecay?.(1);
    callbacks.onContact?.(datum);
    if (scaleProgress) callbacks.onScaleProgress?.(scaleProgress.current, scaleProgress.total, scaleProgress.bpm);
    focusCameraInternal(datum.n, false, contactAt);
  }

  function deliverPendingContact(id: number): void {
    const contact = pendingContacts.get(id);
    if (!contact) return;
    pendingContacts.delete(id);
    performContact(contact.datum, contact.contactAt, contact.voice, contact.scaleProgress);
  }

  function schedulePendingContact(
    datum: StringDatum,
    contactAt: number,
    voice: GayageumVoice | null,
    scaleProgress?: { current: number; total: number; bpm: number },
  ): void {
    const id = contactOrder++;
    pendingContacts.set(id, { id, datum, contactAt, voice, scaleProgress });
    queueEvent(contactAt, () => deliverPendingContact(id), "contact");
  }

  function beginUser(
    datum: StringDatum,
    pressAt: number,
    preservePendingContacts: boolean,
    intensity: number,
  ): void {
    if (preservePendingContacts) cancelRightMotion();
    else cancelRightRetarget();
    cancelLeftRetarget(pressAt);
    const settings = getSettings();
    const target = rightTarget(datum);
    const targetLeft = settings.yoseongOn ? leftTarget(datum) : { x: 0, y: 0 };
    const contactAt = pressAt + 100;
    rightGoal = target;
    leftGoal = targetLeft;
    const leftDuration = moveDurationLeft(leftRoot, targetLeft);
    const voice = schedulePluck(datum, contactAt, settings.yoseongOn, intensity);
    setPhase("MOVE");

    if (reducedMotion) {
      animateReducedHands(target, targetLeft, settings.yoseongOn, datum, pressAt);
      queueEvent(contactAt, () => setPhase("FOLLOW"), "R");
      queueEvent(contactAt + 60, () => setPhase("IDLE"), "R");
      if (settings.yoseongOn) queueEvent(contactAt + 150, () => startWave(datum, contactAt + 150), "L");
    } else {
      const fullDistance = distance(rightRoot, target);
      const ratio = fullDistance === 0 ? 1 : Math.min(1, 180 / fullDistance);
      const partial: Point = {
        x: mix(rightRoot.x, target.x, ratio),
        y: mix(rightRoot.y, target.y, ratio),
      };
      animateRoot("right", partial, pressAt, 70, swiftOut);
      resetRightFingers(pressAt, 80, datum.finger);
      lastRightFinger = datum.finger;
      hands?.anchorRight(datum.finger, pressAt, 70);
      hands?.pluckRight(datum.finger, pressAt);
      const sign = RIGHT_FINGERS[datum.finger].direction;
      const prep: FingerPose = { dy: -3 * sign, angle: 3 * sign };
      const contactPose: FingerPose = {
        dy: 6 * sign,
        angle: datum.finger === "모지" ? 2.0625 : -3.1875,
      };
      const follow: FingerPose = { dy: 13 * sign, angle: datum.finger === "모지" ? 6 : -8 };
      animateRightFinger(datum.finger, prep, pressAt, 70, easeOutQuad);
      queueEvent(pressAt + 35, () => setPhase("PREP"), "R");
      queueEvent(pressAt + 70, () => {
        setRightFinger(datum.finger, prep);
        setPhase("STRIKE");
        animateRightFinger(datum.finger, contactPose, pressAt + 70, 30, easeInQuad);
      }, "R");
      queueEvent(contactAt, () => {
        setRightFinger(datum.finger, contactPose);
        setPhase("FOLLOW");
        animateRoot("right", target, contactAt, 150, easeOutCubic);
        animateRightFinger(datum.finger, follow, contactAt, 60, easeInQuad);
      }, "R");
      queueEvent(pressAt + 160, () => {
        setRightFinger(datum.finger, follow);
        setPhase("RECOVER");
        animateRightFinger(datum.finger, { dy: 0, angle: 0 }, pressAt + 160, 180, easeInOutCubic);
      }, "R");
      queueEvent(pressAt + 340, () => {
        setRightFinger(datum.finger, { dy: 0, angle: 0 });
        setPhase("IDLE");
      }, "R");
      animateLeft(datum, pressAt, contactAt, leftDuration, settings.yoseongOn);
    }

    schedulePendingContact(datum, contactAt, voice);
  }

  function beginAuto(
    datum: StringDatum,
    motionStart: number,
    contactAt: number,
    scaleProgress?: { current: number; total: number; bpm: number },
  ): void {
    const invokedAt = now();
    cancelRightRetarget();
    cancelLeftRetarget(invokedAt);
    const settings = getSettings();
    const target = rightTarget(datum);
    const targetLeft = settings.yoseongOn ? leftTarget(datum) : { x: 0, y: 0 };
    const gateAt = contactAt - 107.5;
    const rightDuration = Math.min(moveDurationRight(rightRoot, target), Math.max(1, gateAt - motionStart));
    const leftDuration = Math.min(
      moveDurationLeft(leftRoot, targetLeft),
      Math.max(1, gateAt - motionStart - (settings.yoseongOn ? 100 : 0)),
    );
    rightGoal = target;
    leftGoal = targetLeft;
    const voice = schedulePluck(datum, contactAt, settings.yoseongOn, 0.66);
    setPhase("MOVE");

    if (reducedMotion) {
      animateReducedHands(target, targetLeft, settings.yoseongOn, datum, invokedAt);
      animateLeft(datum, invokedAt, contactAt, 0, settings.yoseongOn);
      queueEvent(contactAt, () => setPhase("FOLLOW"), "R");
      queueEvent(contactAt + 60, () => setPhase("IDLE"), "R");
    } else {
      animateRoot("right", target, motionStart, rightDuration, swiftOut);
      resetRightFingers(invokedAt, 80, datum.finger);
      lastRightFinger = datum.finger;
      hands?.anchorRight(datum.finger, motionStart, rightDuration);
      queueEvent(contactAt - 100, () => hands?.pluckRight(datum.finger, contactAt - 100), "R");
      animateLeft(datum, motionStart, contactAt, leftDuration, settings.yoseongOn);
      const sign = RIGHT_FINGERS[datum.finger].direction;
      const prep: FingerPose = { dy: -3 * sign, angle: 3 * sign };
      const follow: FingerPose = { dy: 13 * sign, angle: datum.finger === "모지" ? 6 : -8 };
      queueEvent(gateAt, () => {
        setPhase("PREP");
        animateRightFinger(datum.finger, prep, gateAt, 70, easeOutQuad);
      }, "R");
      queueEvent(gateAt + 70, () => {
        setRightFinger(datum.finger, prep);
        setPhase("STRIKE");
        animateRightFinger(datum.finger, follow, gateAt + 70, 50, easeInQuad);
      }, "R");
      queueEvent(contactAt, () => setPhase("FOLLOW"), "R");
      queueEvent(gateAt + 120, () => {
        setRightFinger(datum.finger, follow);
        setPhase("RECOVER");
        animateRightFinger(datum.finger, { dy: 0, angle: 0 }, gateAt + 120, 180, easeInOutCubic);
      }, "R");
      queueEvent(gateAt + 300, () => {
        setRightFinger(datum.finger, { dy: 0, angle: 0 });
        setPhase("IDLE");
      }, "R");
    }

    schedulePendingContact(datum, contactAt, voice, scaleProgress);
  }

  function stopScaleInternal(notify: boolean, cancelCurrent = true): void {
    const wasRunning = scaleRunning;
    scaleRunning = false;
    cancelTimeline("ui");
    if (cancelCurrent) {
      cancelRightRetarget();
      cancelLeftRetarget(now());
      resetRightFingers(now(), 120);
      hands?.releaseRight(now(), 120);
      setPhase("IDLE");
    }
    if (wasRunning && notify) callbacks.onScaleStop?.();
  }

  function play(n: number, source: PlaySource = "user", rawIntensity = 0.72): void {
    const datum = stringByNumber(n);
    hidden = false;
    const startedAt = now();
    const interactive = source === "user" || source === "poly";
    if (interactive) activateAudio();
    if (interactive && scaleRunning) stopScaleInternal(true);
    if (interactive) {
      beginUser(datum, startedAt, source === "poly", clamp(rawIntensity, 0.2, 1));
      return;
    }

    const settings = getSettings();
    const right = rightTarget(datum);
    const left = settings.yoseongOn ? leftTarget(datum) : { x: 0, y: 0 };
    const gateLead = Math.max(
      moveDurationRight(rightRoot, right),
      settings.yoseongOn ? moveDurationLeft(leftRoot, left) + 100 : 0,
    );
    beginAuto(datum, startedAt, startedAt + gateLead + 107.5);
  }

  function startScale(config: ScaleConfig): void {
    // 자동 음계도 클릭 제스처 안에서 컨텍스트를 열어 iOS 자동재생 잠금을 피한다.
    activateAudio();
    stopScaleInternal(false);
    hidden = false;
    const bpm = clamp(Math.round(Number(config.bpm) / 5) * 5 || 60, 40, 120);
    const base = [...SCALE_RANGES[config.range]];
    let sequence: number[];
    if (config.direction === "down") sequence = base.reverse();
    else if (config.direction === "round") sequence = [...base, ...base.slice(0, -1).reverse()];
    else sequence = base;
    if (sequence.length === 0) return;

    scaleRunning = true;
    callbacks.onScaleProgress?.(0, sequence.length, bpm);
    const beat = 60000 / bpm;
    const settings = getSettings();
    let simulatedRight = { ...rightRoot };
    let simulatedLeft = { ...leftRoot };
    const leads = sequence.map((n) => {
      const datum = stringByNumber(n);
      const targetRight = rightTarget(datum);
      const targetLeft = settings.yoseongOn ? leftTarget(datum) : { x: 0, y: 0 };
      const lead = Math.max(
        moveDurationRight(simulatedRight, targetRight),
        settings.yoseongOn ? moveDurationLeft(simulatedLeft, targetLeft) + 100 : 0,
      ) + 107.5;
      simulatedRight = targetRight;
      simulatedLeft = targetLeft;
      return lead;
    });

    const scaleStartedAt = now();
    const firstContact = scaleStartedAt + leads[0] + 40;
    sequence.forEach((n, index) => {
      const datum = stringByNumber(n);
      const contactAt = firstContact + beat * index;
      const motionStart = contactAt - leads[index];
      queueEvent(motionStart, () => {
        if (!scaleRunning) return;
        beginAuto(datum, motionStart, contactAt, { current: index + 1, total: sequence.length, bpm });
      }, "ui");
    });
    const lastContact = firstContact + beat * (sequence.length - 1);
    queueEvent(lastContact + 340, () => stopScaleInternal(true, false), "ui");
  }

  function stopScale(): void {
    stopScaleInternal(true);
  }

  function visibilityHidden(): void {
    if (disposed) return;
    hidden = true;
    const wasScale = scaleRunning;
    scaleRunning = false;
    timeline = [];
    tweens.clear();
    cameraFollowPending = false;
    clearWakeTimer();
    if (rafId !== null) {
      hostWindow.cancelAnimationFrame(rafId);
      rafId = null;
    }
    cancelPendingContacts(false);
    synth?.suspend();
    vibrations.forEach((_, n) => restoreString(n));
    reducedFlashes.forEach((_, n) => restoreString(n));
    vibrations.clear();
    reducedFlashes.clear();
    meterStartedAt = null;
    callbacks.onDecay?.(0);
    if (wave && refs.yoseongWave) {
      refs.yoseongWave.setAttribute("opacity", "0");
      refs.yoseongWave.setAttribute("transform", "translate(0 0)");
    }
    wave = null;
    hidePressMarks();
    setRoot("right", rightGoal);
    setRoot("left", leftGoal);
    (["모지", "식지", "장지"] as const).forEach((finger) => setRightFinger(finger, { dy: 0, angle: 0 }));
    leftPressPose.forEach((_, index) => setLeftPressFinger(index, { dy: 0, angle: 0 }));
    hands?.reset();
    setPhase("IDLE");
    if (wasScale) callbacks.onScaleStop?.();
  }

  function onMotionPreference(event: MediaQueryListEvent): void {
    reducedMotion = event.matches;
    if (reducedMotion) {
      vibrations.forEach((_, n) => restoreString(n));
      vibrations.clear();
      cameraTo([...FULL_VIEW], null, now(), true);
    }
  }

  function onResize(): void {
    if (camera.focusString === null || camera.mode === "tween") return;
    cameraFollowPending = true;
    requestFrame();
  }

  motionQuery?.addEventListener?.("change", onMotionPreference);
  hostWindow.addEventListener("resize", onResize, { passive: true });

  function attachHands(next: Hands3D | null): void {
    if (disposed || next === hands) return;
    if (hands) {
      hands.setLabelSink(null);
      hands.setInvalidate(() => undefined);
    }
    hands = next;
    handsBusy = false;
    clearLabelShift();
    if (!hands) return;
    if (!refsReady) refreshRefs();
    hands.setInvalidate(requestFrame);
    hands.setLabelSink(writeLabelShift);
    hands.setViewBox(camera.current);
    hands.anchorRight(lastRightFinger, now(), 1);
    hands.setRoot("right", rightRoot);
    hands.setRoot("left", leftRoot);
    hands.holdLeft(lastLeftOn);
    refs.stringGroups.forEach((group, index) => next?.setStringOn(index + 1, group?.classList.contains("on") ?? false));
    requestFrame();
  }

  function dispose(): void {
    if (disposed) return;
    scaleRunning = false;
    visibilityHidden();
    if (hands) {
      hands.setLabelSink(null);
      hands.setInvalidate(() => undefined);
      hands = null;
    }
    disposed = true;
    motionQuery?.removeEventListener?.("change", onMotionPreference);
    hostWindow.removeEventListener("resize", onResize);
    synth?.dispose();
    synth = null;
  }

  return {
    play,
    focusCamera: (n, minimap = false) => focusCameraInternal(n, minimap),
    startScale,
    stopScale,
    setMaster: applyMaster,
    visibilityHidden,
    attachHands,
    layoutChanged: onResize,
    dispose,
  };
}
