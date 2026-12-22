"use client";

import { type CSSProperties, type RefObject, useEffect, useRef } from "react";

import { FINGER_COLOR, type Finger, type StringDatum } from "../data";
import { CLOSEUP_ANGLE_LABEL, nextAngle, placeLabels, type Box, type CloseupAngle, type CloseupSide } from "./closeupView";
import type { CloseupLabelKey, CloseupLabelPoint, CloseupStatus } from "./hands3d";

/** 3D 쪽이 손끝의 화면 위치를 알려 줄 때 부르는 자리. 근접 창이 떠 있는 동안만 채워진다. */
export type CloseupLabelSink = (points: CloseupLabelPoint[]) => void;

type LabelInfo = { key: CloseupLabelKey; name: string; color: string; finger: Finger | null };

const LEFT_COLOR = "#2f6b5e";
const LABELS: Record<CloseupSide, readonly LabelInfo[]> = {
  right: [
    { key: "right-jangji", name: "장지", color: FINGER_COLOR.장지, finger: "장지" },
    { key: "right-sikji", name: "식지", color: FINGER_COLOR.식지, finger: "식지" },
    { key: "right-moji", name: "모지", color: FINGER_COLOR.모지, finger: "모지" },
  ],
  left: [
    { key: "left-mumyeong", name: "무명지", color: LEFT_COLOR, finger: null },
    { key: "left-jangji", name: "장지", color: LEFT_COLOR, finger: null },
    { key: "left-sikji", name: "식지", color: LEFT_COLOR, finger: null },
    { key: "left-moji", name: "모지", color: LEFT_COLOR, finger: null },
  ],
};

type CloseupPanelProps = {
  side: CloseupSide;
  angle: CloseupAngle;
  status: CloseupStatus | null;
  active: StringDatum | null;
  yoseongOn: boolean;
  sinkRef: RefObject<CloseupLabelSink | null>;
  onClose: () => void;
  onSide: (side: CloseupSide) => void;
  onAngle: (angle: CloseupAngle) => void;
  onYoseong: () => void;
  onTurn: (yaw: number, pitch: number) => void;
  onResetTurn: () => void;
};

export function CloseupPanel({ side, angle, status, active, yoseongOn, sinkRef, onClose, onSide, onAngle, onYoseong, onTurn, onResetTurn }: CloseupPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pointsRef = useRef<CloseupLabelPoint[]>([]);
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const plucking = side === "right" ? (active?.finger ?? null) : null;
  const needsYoseong = side === "left" && !yoseongOn;

  // 이름표 글자나 단추가 바뀌면 크기를 다시 재고, 그 뒤로는 3D가 알려 주는 위치만 반영한다.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    let sizes: Map<string, { w: number; h: number }> | null = null;
    let obstacles: Box[] = [];
    let bounds = { w: 0, h: 0 };

    const measure = () => {
      const frame = panel.getBoundingClientRect();
      bounds = { w: frame.width, h: frame.height };
      sizes = new Map();
      panel.querySelectorAll<HTMLElement>("[data-label]").forEach((element) => {
        element.hidden = false;
        sizes?.set(element.dataset.label as string, { w: element.offsetWidth, h: element.offsetHeight });
      });
      obstacles = Array.from(panel.querySelectorAll<HTMLElement>("[data-obstacle]"), (element) => {
        const box = element.getBoundingClientRect();
        return { x: box.left - frame.left, y: box.top - frame.top, w: box.width, h: box.height };
      });
    };

    const place: CloseupLabelSink = (points) => {
      pointsRef.current = points;
      if (!sizes) measure();
      const requests = points.map((point) => {
        const size = sizes?.get(point.key) ?? { w: 40, h: 22 };
        const main = panel.querySelector(`[data-label="${point.key}"]`)?.classList.contains("main") ?? false;
        // 오른손은 뜯는 손가락만, 왼손은 세 손가락이 함께 움직인다.
        const moves = main || side === "left";
        return { ...point, hitX: moves ? point.hitX : point.x, hitY: moves ? point.hitY : point.y, w: size.w, h: size.h, main };
      });
      for (const spot of placeLabels(requests, bounds, obstacles)) {
        const element = panel.querySelector<HTMLElement>(`[data-label="${spot.key}"]`);
        if (!element) continue;
        element.hidden = !spot.visible;
        element.style.left = `${spot.x}px`;
        element.style.top = `${spot.y}px`;
      }
    };

    sinkRef.current = place;
    if (pointsRef.current.length && pointsRef.current[0].key.startsWith(side)) place(pointsRef.current);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      sizes = null;
    });
    observer?.observe(panel);
    return () => {
      observer?.disconnect();
      if (sinkRef.current === place) sinkRef.current = null;
    };
  }, [side, plucking, active?.n, needsYoseong, status, angle, sinkRef]);

  const describe =
    side === "right"
      ? active
        ? `오른손 ${active.finger}로 ${active.n}현을 뜯는 모습을 ${CLOSEUP_ANGLE_LABEL[angle]}에서 가까이 본 장면`
        : `오른손을 ${CLOSEUP_ANGLE_LABEL[angle]}에서 가까이 본 장면`
      : `왼손을 ${CLOSEUP_ANGLE_LABEL[angle]}에서 가까이 본 장면`;

  return (
    <div className="closeup" id="closeup" ref={panelRef} role="group" aria-label="근접 보기" data-status={status ?? "loading"}>
      <div
        className="cu-view"
        tabIndex={0}
        role="group"
        aria-label={`${describe}. 화살표 키로 돌려 보고 Home 키로 되돌립니다.`}
        onPointerDown={(event) => {
          if (dragRef.current) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.id !== event.pointerId) return;
          onTurn((drag.x - event.clientX) * 0.45, (event.clientY - drag.y) * 0.35);
          drag.x = event.clientX;
          drag.y = event.clientY;
        }}
        onPointerUp={(event) => {
          if (dragRef.current?.id === event.pointerId) dragRef.current = null;
        }}
        onPointerCancel={(event) => {
          if (dragRef.current?.id === event.pointerId) dragRef.current = null;
        }}
        onDoubleClick={onResetTurn}
        onKeyDown={(event) => {
          const step: Record<string, [number, number]> = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] };
          if (step[event.key]) {
            event.preventDefault();
            onTurn(...step[event.key]);
          } else if (event.key === "Home") {
            event.preventDefault();
            onResetTurn();
          }
        }}
      />

      {status === "ready" &&
        LABELS[side].map((label) => {
          const main = label.finger !== null && label.finger === plucking;
          return (
            <span key={label.key} className={`cu-label${main ? " main" : ""}`} data-label={label.key} style={{ "--finger": label.color } as CSSProperties} aria-hidden="true" hidden>
              <i />
              {main && active ? `${label.name}로 ${active.n}현 뜯기` : label.name}
            </span>
          );
        })}

      {status !== "ready" && (
        <p className="cu-status" role="status">
          {status === "failed" ? "이 기기에서는 근접 화면을 열 수 없어요" : "근접 화면을 준비하고 있어요"}
        </p>
      )}

      <button type="button" id="closeup-close" className="cu-button cu-close" data-obstacle onClick={onClose} aria-label="근접 보기 닫기">
        근접 보기 <i aria-hidden="true">×</i>
      </button>
      <div className="cu-hands" role="group" aria-label="가까이 볼 손" data-obstacle>
        {(["left", "right"] as const).map((value) => (
          <button type="button" key={value} className={side === value ? "selected" : ""} aria-pressed={side === value} onClick={() => onSide(value)}>
            {value === "left" ? "왼손" : "오른손"}
          </button>
        ))}
      </div>
      {needsYoseong && (
        <button type="button" className="cu-button cu-yoseong" data-obstacle onClick={onYoseong}>
          요성을 켜면 왼손이 움직여요
        </button>
      )}
      <button
        type="button"
        className="cu-button cu-angle"
        data-obstacle
        onClick={() => onAngle(nextAngle(angle))}
        aria-label={`보는 방향 바꾸기. 지금은 ${CLOSEUP_ANGLE_LABEL[angle]}, 다음은 ${CLOSEUP_ANGLE_LABEL[nextAngle(angle)]}`}
      >
        <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">
          <path d="M13.2 6.2A5.6 5.6 0 1 0 13.6 9M13.6 2.6v3.8H9.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {CLOSEUP_ANGLE_LABEL[angle]}
      </button>
    </div>
  );
}
