"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  FINGER_COLOR,
  FINGER_DISCLAIMER,
  labelFor,
  type LabelMode,
  SOLFEGE_FAMILY,
  STRING_DATA,
  type StringDatum,
} from "../data";
import { CloseupPanel, type CloseupLabelSink } from "./CloseupPanel";
import { CLOSEUP_STACK_QUERY, readChoice } from "./closeupView";
import { InstrumentLabels, InstrumentStage } from "./InstrumentStage";
import type { CloseupStatus, Hands3D } from "./hands3d";
import { createGayageumRuntime, type ScaleConfig } from "./runtime";
import { prefetchRulebook, RulebookBody } from "./RulebookLoader";

type Settings = {
  labelMode: LabelMode;
  gueumOn: boolean;
  yoseongOn: boolean;
  haptic: boolean;
  volume: number;
};

type SheetName = "help" | "finger" | "detail" | "scale" | "rulebook" | null;
type HelpTab = "guide" | "settings" | "sources";

type PendingPress = {
  timer: ReturnType<typeof setTimeout>;
  x: number;
  y: number;
  n: number;
};

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DEFAULT_SETTINGS: Settings = {
  labelMode: "kid",
  gueumOn: true,
  yoseongOn: false,
  haptic: true,
  volume: 0.82,
};

const PORTRAIT_ORDER = [...STRING_DATA.slice(6), ...STRING_DATA.slice(0, 6)];
const LANDSCAPE_ORDER = [10, 11, 12, 7, 8, 9, 4, 5, 6, 1, 2, 3];

const keyForString = (n: number) => (n <= 9 ? String(n) : n === 10 ? "0" : n === 11 ? "-" : "=");

function safeRead<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    const parsed = JSON.parse(value) as T;
    if (typeof fallback === "object" && fallback !== null && !Array.isArray(fallback)) {
      return { ...fallback, ...parsed };
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    // 학습 기능은 저장소 사용이 막혀도 그대로 동작한다.
  }
}

function subscribeRoom(notify: () => void) {
  const query = window.matchMedia(CLOSEUP_STACK_QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const hasRoom = () => window.matchMedia(CLOSEUP_STACK_QUERY).matches;

function BottomSheet({ title, onClose, children, wide = false, book = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; book?: boolean }) {
  const startY = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`bottom-sheet${wide ? " sheet-wide" : ""}${book ? " sheet-book" : ""}`} role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <button
          className="sheet-drag-handle"
          aria-label="아래로 밀어 닫기"
          onPointerDown={(event) => {
            startY.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (startY.current !== null && event.clientY - startY.current > 70) onClose();
            startY.current = null;
          }}
        />
        <header className="sheet-header">
          <h2 id="sheet-title">{title}</h2>
          <button className="icon-button sheet-close" onClick={onClose} aria-label="닫기">×</button>
        </header>
        <div className="sheet-content">{children}</div>
      </section>
    </div>
  );
}

function Segmented<T extends string>({ value, values, onChange, label }: { value: T; values: readonly { value: T; label: string }[]; onChange: (value: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {values.map((item) => (
        <button key={item.value} className={value === item.value ? "selected" : ""} aria-pressed={value === item.value} onClick={() => onChange(item.value)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function GayageumApp() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsReady, setSettingsReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [active, setActive] = useState<StringDatum | null>(null);
  const [pressed, setPressed] = useState<Set<number>>(() => new Set());
  const [sheet, setSheet] = useState<SheetName>(null);
  const [bookStart, setBookStart] = useState<string | null>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>("guide");
  const [detail, setDetail] = useState<StringDatum | null>(null);
  const [onboarding, setOnboarding] = useState<0 | 1 | 2>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [badge, setBadge] = useState(false);
  const [statusText, setStatusText] = useState("숫자 버튼을 눌러 보세요 — 손이 움직이며 소리가 납니다");
  const [announcementSequence, setAnnouncementSequence] = useState(0);
  const [scaleConfig, setScaleConfig] = useState<ScaleConfig>({ direction: "up", range: "center", bpm: 60 });
  const [scaleRun, setScaleRun] = useState<{ current: number; total: number; bpm: number } | null>(null);
  const [cameraString, setCameraString] = useState<number | null>(null);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [closeup, setCloseup] = useState(() => readChoice(null));
  const [closeupStatus, setCloseupStatus] = useState<CloseupStatus | null>(null);
  const [handsReady, setHandsReady] = useState(false);
  const roomForCloseup = useSyncExternalStore(subscribeRoom, hasRoom, () => false);
  // 고르지 않았는데 준비에 실패하면 빈 창을 남기지 않는다. 직접 열면 안내 글이 보인다.
  const closeupOpen = settingsReady && handsReady && (closeup.open ?? (roomForCloseup && closeupStatus !== "failed"));

  const settingsRef = useRef(settings);
  const mutedRef = useRef(muted);
  const runtimeRef = useRef<ReturnType<typeof createGayageumRuntime> | null>(null);
  const pendingPresses = useRef(new Map<number, PendingPress>());
  const activePointers = useRef(new Set<number>());
  const visited = useRef(new Set<number>());
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const decayMeterRef = useRef<HTMLDivElement>(null);
  const keypadRef = useRef<HTMLDivElement>(null);
  const handsRef = useRef<Hands3D | null>(null);
  const closeupLabels = useRef<CloseupLabelSink | null>(null);
  const closeupFocus = useRef<string | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const updateSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  }, []);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      setSettings(safeRead("gayageum.settings.v1", DEFAULT_SETTINGS));
      setCloseup(readChoice(safeRead<unknown>("gayageum.closeup.v1", null)));
      setBadge(safeRead("gayageum.badge.v1", false));
      if (!safeRead("gayageum.onboard.v1", false)) setOnboarding(1);
      setSettingsReady(true);
    }, 0);

    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);

    try {
      if (!sessionStorage.getItem("gayageum.visit.session")) {
        const count = Number(localStorage.getItem("gayageum.visit.count") || "0") + 1;
        localStorage.setItem("gayageum.visit.count", String(count));
        sessionStorage.setItem("gayageum.visit.session", "1");
      }
    } catch {
      // 방문 수는 설치 제안에만 쓰이는 선택 정보다.
    }
    return () => window.clearTimeout(hydrationTimer);
  }, []);

  useEffect(() => {
    if (settingsReady) safeWrite("gayageum.settings.v1", settings);
  }, [settings, settingsReady]);

  useEffect(() => {
    const runtime = createGayageumRuntime(
      {
        onContact(datum) {
          setActive(datum);
          visited.current.add(datum.n);
          if (statusTimer.current) clearTimeout(statusTimer.current);
          statusTimer.current = setTimeout(() => {
            setStatusText(`${datum.n}현 ${labelFor(datum, settingsRef.current.labelMode)}, 구음 ${datum.gueum}, ${datum.finger}로 뜯음`);
            setAnnouncementSequence((sequence) => sequence + 1);
          }, 150);
          if (visited.current.size === 12 && !safeRead("gayageum.badge.v1", false)) {
            setBadge(true);
            safeWrite("gayageum.badge.v1", true);
            setToast("열두 줄을 모두 만났어요!");
          }
          if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !safeRead("gayageum.ios-silent.v1", false)) {
            safeWrite("gayageum.ios-silent.v1", true);
            setToast("소리가 안 들리면 측면 무음 스위치를 확인하세요");
          }
        },
        onPhase() {},
        onDecay(level) {
          decayMeterRef.current?.style.setProperty("--level", String(level));
        },
        onScaleProgress(current, total, bpm) {
          setScaleRun({ current, total, bpm });
        },
        onScaleStop() {
          setScaleRun(null);
        },
        onToast(message) {
          setToast(message);
        },
        onCamera(box, stringNumber) {
          void box;
          setCameraString(stringNumber ?? null);
        },
      },
      () => ({
        yoseongOn: settingsRef.current.yoseongOn,
        volume: settingsRef.current.volume,
        muted: mutedRef.current,
      }),
    );
    runtimeRef.current = runtime;

    // 3D 손은 선택 기능이다. WebGL·GLB를 못 쓰면 SVG 손이 그대로 남는다(?hands=2d로 강제 가능).
    let cancelled = false;
    let hands: Hands3D | null = null;
    const handsCanvas = document.getElementById("hands3d") as HTMLCanvasElement | null;
    const stageHost = handsCanvas?.parentElement ?? null;
    const params = new URLSearchParams(window.location.search);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (handsCanvas && stageHost && params.get("hands") !== "2d") {
      import("./hands3d")
        .then(({ createHands3D }) =>
          createHands3D({
            canvas: handsCanvas,
            stage: document.getElementById("stage"),
            closeupHost: () => document.getElementById("closeup"),
            detailUrl: saveData ? null : undefined,
            adaptive: params.get("debug") !== "hands",
            onContextChange(available) {
              stageHost.dataset.hands = available ? "3d" : "2d";
              setHandsReady(available);
            },
            onCloseupStatus: setCloseupStatus,
          }),
        )
        .then((created) => {
          if (cancelled) {
            created.dispose();
            return;
          }
          hands = created;
          handsRef.current = created;
          created.setCloseupLabelSink((points) => closeupLabels.current?.(points));
          runtime.attachHands(created);
          stageHost.dataset.hands = "3d";
          setHandsReady(true);
          if (params.get("debug") === "hands") {
            (window as unknown as { __gayageumHands?: unknown }).__gayageumHands = { hands: created, runtime };
          }
        })
        .catch(() => {
          stageHost.dataset.hands = "2d";
        });
    }

    const onVisibility = () => {
      if (document.hidden) runtime.visibilityHidden();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      runtime.attachHands(null);
      hands?.dispose();
      hands = null;
      handsRef.current = null;
      if (stageHost) stageHost.dataset.hands = "2d";
      runtime.dispose();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    runtimeRef.current?.setMaster();
  }, [muted, settings.volume]);

  useEffect(() => {
    if (settingsReady) safeWrite("gayageum.closeup.v1", closeup);
  }, [closeup, settingsReady]);

  // 창이 화면에 놓인 뒤에 3D 쪽에 알린다(그릴 자리를 이때 잰다). 무대 폭이 바뀌면 카메라도 다시 맞춘다.
  useEffect(() => {
    if (!handsReady) return;
    handsRef.current?.setCloseup({ open: closeupOpen, side: closeup.side, angle: closeup.angle });
    runtimeRef.current?.layoutChanged();
    if (closeupFocus.current) document.getElementById(closeupFocus.current)?.focus({ preventScroll: true });
    closeupFocus.current = null;
  }, [closeupOpen, closeup.side, closeup.angle, handsReady]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    // 온라인 매뉴얼(코드 이름: rulebook) 본문은 별도 청크다. 3D 손이 먼저 내려받도록 잠시 기다렸다가 한가할 때 미리 받아 두면
    // 처음 열 때 바로 보이고, 서비스 워커가 있으면 오프라인용으로도 저장된다(데이터 절약 모드는 건너뛴다).
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const idle = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId: number | undefined;
    const timer = window.setTimeout(() => {
      if (idle.requestIdleCallback) idleId = idle.requestIdleCallback(prefetchRulebook, { timeout: 10000 });
      else prefetchRulebook();
    }, 3000);
    return () => {
      window.clearTimeout(timer);
      if (idleId !== undefined) idle.cancelIdleCallback?.(idleId);
    };
  }, []);

  useEffect(() => {
    if (!sheet && onboarding === 0) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = Array.from(document.querySelectorAll<HTMLElement>(".app-header, .learning-layout, .install-banner"));
    background.forEach((element) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });

    const dialog = document.querySelector<HTMLElement>(
      ".sheet-backdrop [role='dialog'], .onboarding-backdrop [role='dialog'], .coach-backdrop [role='dialog']",
    );
    const focusables = () => Array.from(dialog?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])") ?? []);
    const focusTimer = window.setTimeout(() => (focusables()[0] ?? dialog)?.focus(), 0);
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", trapFocus);
      background.forEach((element) => {
        element.inert = false;
        element.removeAttribute("aria-hidden");
      });
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onboarding, sheet]);

  useEffect(() => {
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      let count = 0;
      try {
        count = Number(localStorage.getItem("gayageum.visit.count") || "0");
      } catch {}
      if (count >= 3 && !safeRead("gayageum.install.dismissed.v1", false)) setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", beforeInstall);
  }, []);

  const stopScale = useCallback(() => {
    runtimeRef.current?.stopScale();
    setScaleRun(null);
  }, []);

  const play = useCallback((n: number, source: "user" | "poly" = "user", intensity = 0.72) => {
    if (scaleRun) stopScale();
    if (settingsRef.current.haptic && navigator.vibrate) navigator.vibrate(10);
    runtimeRef.current?.play(n, source, intensity);
  }, [scaleRun, stopScale]);

  useEffect(() => {
    const shortcut: Record<string, number> = { "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "0": 10, "-": 11, "=": 12 };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (sheet || onboarding !== 0 || event.repeat || /INPUT|SELECT|TEXTAREA/.test(target.tagName) || target.isContentEditable) return;
      const n = shortcut[event.key];
      if (n) {
        event.preventDefault();
        play(n);
        document.getElementById(`key-${n}`)?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onboarding, play, sheet]);

  const clearPress = useCallback((pointerId: number, n: number) => {
    const pending = pendingPresses.current.get(pointerId);
    if (pending) clearTimeout(pending.timer);
    pendingPresses.current.delete(pointerId);
    activePointers.current.delete(pointerId);
    setPressed((current) => {
      const next = new Set(current);
      next.delete(n);
      return next;
    });
  }, []);

  const pointerDown = useCallback((event: ReactPointerEvent<HTMLButtonElement>, datum: StringDatum) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const source = activePointers.current.size > 0 ? "poly" : "user";
    const intensity = event.pressure > 0 ? Math.min(1, 0.55 + event.pressure * 0.4) : 0.72;
    activePointers.current.add(event.pointerId);
    setPressed((current) => new Set(current).add(datum.n));
    play(datum.n, source, intensity);
    const timer = setTimeout(() => {
      if (settingsRef.current.haptic && navigator.vibrate) navigator.vibrate(10);
      setDetail(datum);
      setSheet("detail");
      pendingPresses.current.delete(event.pointerId);
    }, 600);
    pendingPresses.current.set(event.pointerId, { timer, x: event.clientX, y: event.clientY, n: datum.n });
  }, [play]);

  const pointerMove = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    const pending = pendingPresses.current.get(event.pointerId);
    if (pending && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 10) {
      clearTimeout(pending.timer);
      pendingPresses.current.delete(event.pointerId);
    }
  }, []);

  const openHelp = () => {
    setHelpTab("guide");
    setSheet("help");
  };

  const openRulebook = (chapter: string | null = null) => {
    setBookStart(chapter);
    setSheet("rulebook");
  };

  const startScale = () => {
    runtimeRef.current?.startScale(scaleConfig);
    setSheet(null);
  };

  // 열고 닫으면 누른 단추가 사라지므로, 초점을 짝이 되는 단추로 옮긴다.
  const toggleCloseup = (open: boolean) => {
    closeupFocus.current = open ? "closeup-close" : "closeup-open";
    setCloseup((current) => ({ ...current, open }));
  };

  const minimapPointer = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const n = Math.max(1, Math.min(12, Math.round(((event.clientY - rect.top) / rect.height) * 11) + 1));
    runtimeRef.current?.focusCamera(n, true);
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">琴</div>
        <div className="brand-copy">
          <h1>가야금 운지법</h1>
          <p>열두 현, 손끝으로 익히기</p>
        </div>
        <span className={`badge-dot${badge ? " earned" : ""}`} title={badge ? "열두 줄 탐험 완료" : "열두 줄 탐험 중"} aria-label={badge ? "열두 줄 탐험 배지 획득" : "열두 줄 탐험 진행 중"}>十二</span>
        <div className="header-actions">
          <button className="icon-button book-button" aria-label="온라인 매뉴얼 열기" title="온라인 매뉴얼" onClick={() => openRulebook()}>
            <span className="book-pill" aria-hidden="true">
              <svg viewBox="0 0 20 20" width="18" height="18" focusable="false">
                <path d="M2 4.6c2.9-1.3 5.8-1.2 8 .5v11c-2.3-1.7-5.1-1.8-8-.6z M18 4.6c-2.9-1.3-5.8-1.2-8 .5v11c2.3-1.7 5.1-1.8 8-.6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <span className="book-label">매뉴얼</span>
            </span>
          </button>
          <button className="icon-button" aria-label="음소거" aria-pressed={muted} onClick={() => setMuted((value) => !value)}>
            <span aria-hidden="true">{muted ? "♩" : "♪"}</span>
          </button>
          <button className="icon-button" aria-label="도움말 열기" onClick={openHelp}>?</button>
        </div>
      </header>

      <div className="learning-layout">
        <section className="stage-zone" aria-label="가야금 운지 애니메이션">
          <button className="minimap" aria-label="미니맵에서 카메라 위치 선택" onPointerDown={minimapPointer}>
            <span className="minimap-caption">낮은 음</span>
            <svg viewBox="0 0 360 36" aria-hidden="true" preserveAspectRatio="none">
              {STRING_DATA.map((datum, index) => (
                <line key={datum.n} x1="54" x2="330" y1={3 + index * 2.7} y2={3 + index * 2.7} className={active?.n === datum.n ? "mini-active" : ""} />
              ))}
              {cameraString && <rect x="48" y={Math.max(1, (cameraString - 1) * 2.7 - 3)} width="288" height="9" rx="3" />}
            </svg>
            <span className="minimap-caption">높은 음</span>
          </button>
          <div className="stage-canvas" data-closeup={closeupOpen ? "open" : "closed"}>
            <InstrumentStage />
            <canvas id="hands3d" className="hands3d" aria-hidden="true" />
            <InstrumentLabels />
            <div className="stage-hint" aria-hidden="true">
              <span>왼손 · 시김새</span><span>오른손 · 뜯기</span>
            </div>
            {closeupOpen ? (
              <CloseupPanel
                side={closeup.side}
                angle={closeup.angle}
                status={closeupStatus}
                active={active}
                yoseongOn={settings.yoseongOn}
                sinkRef={closeupLabels}
                onClose={() => toggleCloseup(false)}
                onSide={(side) => setCloseup((current) => ({ ...current, side }))}
                onAngle={(angle) => setCloseup((current) => ({ ...current, angle }))}
                onYoseong={() => updateSetting("yoseongOn", true)}
                onTurn={(yaw, pitch) => handsRef.current?.turnCloseup(yaw, pitch)}
                onResetTurn={() => handsRef.current?.resetCloseupTurn()}
              />
            ) : (
              <button type="button" id="closeup-open" className="closeup-open" onClick={() => toggleCloseup(true)} aria-label="근접 보기 열기">
                <span className="closeup-pill" aria-hidden="true">
                  <svg viewBox="0 0 18 18" width="15" height="15" focusable="false">
                    <path d="M7.8 13.1a5.3 5.3 0 1 0 0-10.6 5.3 5.3 0 0 0 0 10.6zM11.7 11.7l3.8 3.8M7.8 5.6v4.4M5.6 7.8H10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                  근접 보기
                </span>
              </button>
            )}
          </div>
        </section>

        <section className="control-zone">
          <section className="info-panel" aria-label="선택한 현 정보">
            {active ? (
              <>
                <div className="info-primary">
                  <strong>{labelFor(active, settings.labelMode)}</strong>
                  <span>{active.n}현 · 구음 {active.gueum} · {active.pitch} · {active.freq.toFixed(2)} Hz</span>
                </div>
                <div className="info-secondary">
                  <button className="finger-chip" style={{ "--finger": FINGER_COLOR[active.finger] } as CSSProperties} onClick={() => setSheet("finger")} aria-label={`${active.finger} 배정 안내 보기`}>
                    <i />{active.finger}로 뜯기 <b>ⓘ</b>
                  </button>
                  {settings.yoseongOn && <span className="left-state">왼손: 요성(농현)</span>}
                  <div className="decay-meter" ref={decayMeterRef} style={{ "--level": 0 } as CSSProperties} aria-label="소리 감쇠">
                    {[0.1, 0.3, 0.5, 0.7, 0.9].map((threshold) => <i key={threshold} style={{ "--threshold": threshold } as CSSProperties} />)}
                  </div>
                </div>
              </>
            ) : (
              <div className="info-empty">
                <span className="empty-note">♪</span>
                <p>{statusText}</p>
              </div>
            )}
            <span key={announcementSequence} className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusText}</span>
          </section>

          <div className="quick-controls">
            {scaleRun ? (
              <button className="scale-stop" onClick={stopScale}>■ 정지 · {scaleRun.current}/{scaleRun.total} · {scaleRun.bpm}BPM</button>
            ) : (
              <>
                <button className={`compact-toggle${settings.yoseongOn ? " on" : ""}`} aria-pressed={settings.yoseongOn} onClick={() => updateSetting("yoseongOn", !settings.yoseongOn)}><i />요성</button>
                <button className={`compact-toggle${settings.haptic ? " on" : ""}`} aria-pressed={settings.haptic} onClick={() => updateSetting("haptic", !settings.haptic)}><i />햅틱</button>
                <button className="scale-open" onClick={() => setSheet("scale")}>♪ 음계</button>
                <div className="finger-legend" aria-label="손가락 색 범례">
                  {(["장지", "식지", "모지"] as const).map((finger) => <span key={finger}><i style={{ background: FINGER_COLOR[finger] }} />{finger}</span>)}
                </div>
              </>
            )}
          </div>

          <div className={`keypad${scaleRun ? " scale-running" : ""}`} ref={keypadRef} aria-label="12현 가야금 키패드">
            {PORTRAIT_ORDER.map((datum) => (
              <button
                id={`key-${datum.n}`}
                key={datum.n}
                className={`string-key${pressed.has(datum.n) ? " pressed" : ""}${active?.n === datum.n ? " active" : ""}`}
                style={{ "--finger": FINGER_COLOR[datum.finger], "--land-order": LANDSCAPE_ORDER.indexOf(datum.n) } as CSSProperties}
                aria-label={`${datum.n}현 ${labelFor(datum, settings.labelMode)}, 구음 ${datum.gueum}, ${datum.pitch}`}
                aria-keyshortcuts={keyForString(datum.n)}
                onPointerDown={(event) => pointerDown(event, datum)}
                onPointerMove={pointerMove}
                onPointerUp={(event) => clearPress(event.pointerId, datum.n)}
                onPointerCancel={(event) => clearPress(event.pointerId, datum.n)}
                onClick={(event) => event.detail === 0 && play(datum.n)}
                onContextMenu={(event) => event.preventDefault()}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    const next = Math.max(1, Math.min(12, datum.n + (event.key === "ArrowRight" ? 1 : -1)));
                    document.getElementById(`key-${next}`)?.focus();
                  }
                }}
              >
                <span className="key-stripe" />
                <span className="key-number">{datum.n}</span>
                <strong>{labelFor(datum, settings.labelMode)}</strong>
                <small className={settings.gueumOn ? "" : "hidden"}>{datum.gueum}</small>
              </button>
            ))}
          </div>
        </section>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}

      {installPrompt && (
        <aside className="install-banner">
          <div><strong>홈 화면에 가야금을 놓아둘까요?</strong><span>오프라인에서도 바로 연습할 수 있어요.</span></div>
          <button onClick={async () => { await installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}>설치</button>
          <button aria-label="설치 제안 닫기" onClick={() => { safeWrite("gayageum.install.dismissed.v1", true); setInstallPrompt(null); }}>×</button>
        </aside>
      )}

      {sheet === "finger" && (
        <BottomSheet title="손가락 배정 안내" onClose={() => setSheet(null)}>
          <div className="finger-map-card">
            <div className="finger-map-row"><span style={{ background: FINGER_COLOR.장지 }} />1–4현 <strong>장지</strong></div>
            <div className="finger-map-row"><span style={{ background: FINGER_COLOR.식지 }} />5–8현 <strong>식지</strong></div>
            <div className="finger-map-row"><span style={{ background: FINGER_COLOR.모지 }} />9–12현 <strong>모지</strong></div>
          </div>
          <p className="notice-card">{FINGER_DISCLAIMER}</p>
          <button className="text-link" onClick={() => openRulebook("3")}>매뉴얼 3장에서 그림으로 자세히 보기 →</button>
        </BottomSheet>
      )}

      {sheet === "detail" && detail && (
        <BottomSheet title={`${detail.n}현 자세히 보기`} onClose={() => setSheet(null)}>
          <div className="detail-hero" style={{ "--finger": FINGER_COLOR[detail.finger] } as CSSProperties}>
            <span>{detail.n}현</span><strong>{detail.label}</strong><em>{detail.pitch}</em>
          </div>
          <dl className="detail-grid">
            <div><dt>어린이 표기</dt><dd>{detail.label}</dd></div>
            <div><dt>국악식 차용 표기</dt><dd>{labelFor(detail, "gugak")}</dd></div>
            <div><dt>과학적 피치</dt><dd>{detail.pitch}</dd></div>
            <div><dt>구음</dt><dd>{detail.gueum}</dd></div>
            <div><dt>실음 / 기보음</dt><dd>{detail.pitch} / {detail.wr}</dd></div>
            <div><dt>담당 손가락</dt><dd>{detail.finger}</dd></div>
          </dl>
          <p className="reference-note">{detail.freq.toFixed(2)} Hz · 12평균율(A4=440Hz) 참고치</p>
          <p className="family-line">같은 계이름 <b>{detail.sol}</b>: {SOLFEGE_FAMILY[detail.sol].map((n) => `${n}현`).join(" · ")}</p>
          <button className="text-link" onClick={() => setSheet("finger")}>손가락 배정 근거와 안내 보기 →</button>
          <button className="text-link" onClick={() => openRulebook("4")}>매뉴얼 4장에서 읽는 법 보기 →</button>
        </BottomSheet>
      )}

      {sheet === "scale" && (
        <BottomSheet title="음계 시연" onClose={() => setSheet(null)}>
          <label className="field-label">방향</label>
          <Segmented value={scaleConfig.direction} label="음계 진행 방향" values={[{ value: "up", label: "오름" }, { value: "down", label: "내림" }, { value: "round", label: "왕복" }]} onChange={(direction) => setScaleConfig((current) => ({ ...current, direction }))} />
          <label className="field-label">범위</label>
          <div className="range-chips" role="group" aria-label="음계 범위">
            {([
              ["all", "전체 1–12"], ["low", "저 1–4"], ["mid", "중 5–8"], ["high", "고 9–12"], ["center", "가온5음 4–8"],
            ] as const).map(([value, label]) => (
              <button key={value} className={scaleConfig.range === value ? "selected" : ""} aria-pressed={scaleConfig.range === value} onClick={() => setScaleConfig((current) => ({ ...current, range: value }))}>{label}</button>
            ))}
          </div>
          <div className="bpm-row"><label htmlFor="bpm">빠르기</label><output>{scaleConfig.bpm} BPM</output></div>
          <input id="bpm" className="range-input" type="range" min="40" max="120" step="5" value={scaleConfig.bpm} onChange={(event) => setScaleConfig((current) => ({ ...current, bpm: Number(event.target.value) }))} />
          <button className="primary-action" onClick={startScale}>♪ 이 음계 들어보기</button>
          <button className="text-link" onClick={() => openRulebook("7")}>매뉴얼 7장에서 그림으로 보기 →</button>
        </BottomSheet>
      )}

      {sheet === "rulebook" && (
        <BottomSheet title="온라인 매뉴얼" onClose={() => setSheet(null)} book>
          <RulebookBody initialChapter={bookStart} />
        </BottomSheet>
      )}

      {sheet === "help" && (
        <BottomSheet title="도움말" onClose={() => setSheet(null)} wide>
          <div className="help-tabs" role="tablist" aria-label="도움말 항목">
            {([ ["guide", "사용법"], ["settings", "설정"], ["sources", "출처"] ] as const).map(([value, label]) => (
              <button key={value} role="tab" aria-selected={helpTab === value} className={helpTab === value ? "selected" : ""} onClick={() => setHelpTab(value)}>{label}</button>
            ))}
          </div>
          {helpTab === "guide" && (
            <div className="guide-content">
              <ol>
                <li><b>숫자 버튼을 누르세요.</b><span>손이 해당 현으로 이동하고 접촉 순간 소리와 줄 진동이 함께 시작됩니다.</span></li>
                <li><b>아래는 낮은 음, 위는 높은 음입니다.</b><span>버튼 왼쪽 색은 담당 손가락을 뜻합니다.</span></li>
                <li><b>길게 누르면 자세히 볼 수 있어요.</b><span>구음, 실음, 기보음과 같은 계이름 현을 확인합니다.</span></li>
                <li><b>요성을 켜 보세요.</b><span>왼손으로 줄을 눌러 음을 흔드는 시김새를 보고 들을 수 있습니다.</span></li>
                <li><b>근접 보기로 손끝을 크게 보세요.</b><span>무대의 근접 보기 단추로 엽니다. 관객·엄지·연주자 쪽에서 볼 수 있습니다.</span></li>
              </ol>
              <div className="shortcut-card"><b>키보드</b><span>1–9 · 0=10현 · −=11현 · = =12현 · ← → 이동</span></div>
              <p className="notice-card">{FINGER_DISCLAIMER}</p>
              <button className="text-link" onClick={() => openRulebook("S")}>매뉴얼에서 그림으로 자세히 보기 →</button>
            </div>
          )}
          {helpTab === "settings" && (
            <div className="settings-content">
              <label className="field-label">계이름 표기</label>
              <Segmented value={settings.labelMode} label="계이름 표기 방식" values={[{ value: "kid", label: "낮은·높은" }, { value: "gugak", label: "배·청" }, { value: "pitch", label: "G2·C3" }]} onChange={(value) => updateSetting("labelMode", value)} />
              {settings.labelMode === "gugak" && <p className="form-help">배·청은 국악의 옥타브 관행을 계이름에 차용한 표기입니다.</p>}
              <div className="setting-row"><div><b>구음 표시</b><span>버튼에 청·흥·둥 같은 구음을 표시합니다.</span></div><button className={`switch${settings.gueumOn ? " on" : ""}`} aria-label="구음 표시" aria-pressed={settings.gueumOn} onClick={() => updateSetting("gueumOn", !settings.gueumOn)}><i /></button></div>
              <div className="setting-row"><div><b>요성(농현)</b><span>왼손 누름과 2.9Hz 상향 농현을 더합니다.</span></div><button className={`switch${settings.yoseongOn ? " on" : ""}`} aria-label="요성 켜기" aria-pressed={settings.yoseongOn} onClick={() => updateSetting("yoseongOn", !settings.yoseongOn)}><i /></button></div>
              <div className="setting-row"><div><b>햅틱</b><span>지원 기기에서 누를 때 짧게 진동합니다.</span></div><button className={`switch${settings.haptic ? " on" : ""}`} aria-label="햅틱 켜기" aria-pressed={settings.haptic} onClick={() => updateSetting("haptic", !settings.haptic)}><i /></button></div>
              <div className="volume-field"><div><label htmlFor="volume"><b>음량</b></label><output>{Math.round(settings.volume * 100)}%</output></div><input id="volume" className="range-input" type="range" min="0" max="1" step="0.01" value={settings.volume} onChange={(event) => updateSetting("volume", Number(event.target.value))} /></div>
            </div>
          )}
          {helpTab === "sources" && (
            <div className="sources-content">
              <p><b>자료 출처</b></p>
              <ul>
                <li>국립국악원 『국악사전』 <a href="https://www.gugak.go.kr/ency/topic/view/364" target="_blank" rel="noreferrer">「가야금」</a>·<a href="https://www.gugak.go.kr/ency/topic/view/1753" target="_blank" rel="noreferrer">「탄법(彈法)」</a></li>
                <li>한국민족문화대백과사전 「가야금」·「가야금산조」 (2026. 7. 확인)</li>
                <li>원본 차트: 심상건류 제외 전 유파 공통 조율 기준, 개량 가야금(18·21·25현) 제외</li>
                <li>합성음: <a href="https://documentacion.sea-acustica.es/storage/publicaciones/Sevilla02_mus03006.pdf" target="_blank" rel="noreferrer">가야금 음향 특성 측정</a>과 <a href="https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001020675" target="_blank" rel="noreferrer">안족·몸통 임펄스 응답 연구</a>를 바탕으로 한 물리 모델</li>
              </ul>
              <p className="reference-note">주파수는 12평균율(A4=440Hz) 참고치이며, 실제 조율은 악곡·유파·습관에 따라 달라집니다. 기보음은 실음의 완전5도 위 관례입니다.</p>
              <p className="notice-card">{FINGER_DISCLAIMER}</p>
            </div>
          )}
        </BottomSheet>
      )}

      {onboarding === 1 && (
        <div className="onboarding-backdrop">
          <section className="onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
            <div className="onboard-seal">琴</div>
            <span className="eyebrow">처음 오셨군요</span>
            <h2 id="onboard-title">손가락 배정을<br />먼저 알려드릴게요</h2>
            <div className="onboard-fingers">
              <span><i style={{ background: FINGER_COLOR.장지 }} />1–4현<b>장지</b></span>
              <span><i style={{ background: FINGER_COLOR.식지 }} />5–8현<b>식지</b></span>
              <span><i style={{ background: FINGER_COLOR.모지 }} />9–12현<b>모지</b></span>
            </div>
            <p>{FINGER_DISCLAIMER}</p>
            <button className="primary-action" onClick={() => setOnboarding(2)}>시작하기</button>
          </section>
        </div>
      )}

      {onboarding === 2 && (
        <div className="coach-backdrop">
          <section className="coach-card" role="dialog" aria-modal="true" aria-label="키패드 안내">
            <span className="coach-arrow">↓</span>
            <h2>아래 = 낮은 음 · 위 = 높은 음</h2>
            <p>버튼 왼쪽의 색은 담당 손가락을 알려 줍니다.</p>
            <div className="mini-keys" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
            <button className="primary-action" onClick={() => { setOnboarding(0); safeWrite("gayageum.onboard.v1", true); }}>알겠어요</button>
          </section>
        </div>
      )}
    </main>
  );
}
