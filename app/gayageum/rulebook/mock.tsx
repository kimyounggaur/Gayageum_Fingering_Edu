import type { ReactNode } from "react";
import { FINGER_COLOR, STRING_DATA, labelFor, type Finger, type LabelMode, type StringDatum } from "../../data";
import { CloseupArt } from "./closeupArt";
import { C, FONT, SERIF, Stage, LeftHand, RightHand, BookIcon } from "./kit";

/**
 * 앱 화면 모형. 모든 좌표는 앱의 실제 CSS 픽셀(세로 390×844)이다.
 * 그림에서는 <Crop>으로 필요한 구역만 잘라 확대하거나 <g transform>으로 줄여 쓴다.
 */

export const APP_W = 390;
export const APP_H = 844;

/** 앱 CSS와 같은 구역 높이 */
export const ZONE = { header: 52, minimap: 32, stageTop: 84, stageBottom: 551, info: 96, quick: 44, keypad: 152 } as const;

/** 머리줄 ‘매뉴얼’ 단추(알약)의 폭(폭 390px 화면에서 실제로 잰 값, 76.8). 오른쪽 끝은 288이다. */
export const BOOK_PILL_W = 77;
export const BOOK_PILL_RIGHT = 288;

export const PAPER = "#FBF6EB";
export const PAGE = "#EFE5D0";
export const KEY_BG = "#FFFAF0";
export const KEYPAD_BG = "#F7EFDF";
export const LINE = "#CFBD9A";

type CropProps = { x: number; y: number; w: number; h: number; vx: number; vy: number; vw: number; vh: number; children: ReactNode };

/** 원본 좌표 (vx,vy,vw,vh) 구역을 그림 좌표 (x,y,w,h) 칸에 맞춰 잘라 넣는다 */
export function Crop({ x, y, w, h, vx, vy, vw, vh, children }: CropProps) {
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${vx} ${vy} ${vw} ${vh}`} overflow="hidden" preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

/** 글자 대신 모양으로 그린 음표(♪ 켬, ♩ 끔) */
export function NoteGlyph({ x, y, size = 20, color = C.ink, flag = true }: { x: number; y: number; size?: number; color?: string; flag?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
      <ellipse cx={6.4} cy={15.6} rx={4.3} ry={3.1} transform="rotate(-22 6.4 15.6)" fill={color} />
      <path d={flag ? "M10.3 14.6V2.6C11.2 6.4 16.2 7 15.9 12" : "M10.3 14.6V2.6"} fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export type ScreenOpts = {
  id: string;
  active?: number | null;
  pressed?: readonly number[];
  yoseong?: boolean;
  haptic?: boolean;
  scale?: { cur: number; total: number; bpm: number } | null;
  badge?: boolean;
  muted?: boolean;
  book?: boolean;
  labelMode?: LabelMode;
  gueum?: boolean;
  cam?: number | null;
  hands?: boolean;
  /** 건반 강조(이 번호들 외에는 흐리게) */
  focusKeys?: readonly number[];
  /** 정보 패널에 보일 감쇠 단계(0~1) */
  level?: number;
  /** 근접 보기: 닫힘(여는 단추만) 또는 악기 아래에 열림 */
  closeup?: "closed" | "stack";
};

/* ───────── 헤더 ───────── */

export function MHeader({ badge = false, muted = false, book = true, bookLabel = true, line = true, hideBadge = false }: { badge?: boolean; muted?: boolean; book?: boolean; bookLabel?: boolean; line?: boolean; hideBadge?: boolean }) {
  return (
    <g>
      <rect x={0} y={0} width={APP_W} height={ZONE.header} fill={PAPER} />
      {line && <line x1={0} y1={ZONE.header - 0.5} x2={APP_W} y2={ZONE.header - 0.5} stroke="#D8C9A7" />}
      <rect x={12} y={9} width={34} height={34} rx={10} fill={C.red} />
      <text x={29} y={33.5} fontSize={21} fontWeight={700} fill="#FFF9EC" textAnchor="middle" fontFamily={SERIF}>
        琴
      </text>
      <text x={55} y={25} fontSize={17} fontWeight={850} fill={C.ink} fontFamily={FONT} letterSpacing={-0.7}>
        가야금 운지법
      </text>
      <text x={55} y={38} fontSize={9} fill={C.muted} fontFamily={FONT}>
        열두 현, 손끝으로 익히기
      </text>
      {!hideBadge && (
      <g opacity={badge ? 1 : 0.45}>
        <circle cx={176} cy={26} r={14.5} fill={badge ? "#F3DFAC" : "none"} stroke={badge ? "#B08954" : "#A98F5F"} strokeDasharray={badge ? undefined : "3 2.4"} />
        <text x={176} y={29} fontSize={8} fill={badge ? "#704822" : "#A98F5F"} textAnchor="middle" fontFamily={SERIF}>
          十二
        </text>
      </g>
      )}
      {book && (
        <g>
          <rect x={bookLabel ? BOOK_PILL_RIGHT - BOOK_PILL_W : 248} y={8} width={bookLabel ? BOOK_PILL_W : 36} height={36} rx={18} fill="#FBF3EE" stroke="#D9B3A8" />
          <BookIcon x={bookLabel ? BOOK_PILL_RIGHT - BOOK_PILL_W + 10 : 257} y={17} size={18} color={C.red} sw={1.8} />
          {bookLabel && (
            <text x={BOOK_PILL_RIGHT - BOOK_PILL_W + 34} y={30.5} fontSize={12.5} fontWeight={800} fill={C.red} fontFamily={FONT} letterSpacing={-0.25}>
              매뉴얼
            </text>
          )}
        </g>
      )}
      <NoteGlyph x={302} y={16} size={20} color={C.ink} flag={!muted} />
      <text x={358} y={33} fontSize={20} fontWeight={800} fill={C.ink} textAnchor="middle" fontFamily={FONT}>
        ?
      </text>
    </g>
  );
}

/* ───────── 미니맵 ───────── */

export function MMinimap({ active = null, cam = null, y = ZONE.header }: { active?: number | null; cam?: number | null; y?: number }) {
  const sx = 370 / 360;
  const sy = 28 / 36;
  const top = y + 2;
  const lineY = (i: number) => top + (3 + i * 2.7) * sy;
  return (
    <g>
      <rect x={0} y={y} width={APP_W} height={ZONE.minimap} fill="#F6EDDE" />
      <line x1={0} y1={y + ZONE.minimap - 0.5} x2={APP_W} y2={y + ZONE.minimap - 0.5} stroke="#DCCDAC" />
      {STRING_DATA.map((d, i) => (
        <line key={d.n} x1={10 + 54 * sx} x2={10 + 330 * sx} y1={lineY(i)} y2={lineY(i)} stroke={active === d.n ? C.red : "#8D7757"} strokeWidth={active === d.n ? 2.4 * sy : 1 * sy + 0.2} />
      ))}
      {cam ? <rect x={10 + 48 * sx} y={top + Math.max(1, (cam - 1) * 2.7 - 3) * sy} width={288 * sx} height={9 * sy} rx={3} fill="rgba(158,59,44,0.08)" stroke={C.red} strokeWidth={1.2} /> : null}
      <rect x={14} y={y + 10} width={34} height={12} rx={4} fill="#F6EDDE" opacity={0.9} />
      <text x={19} y={y + 19} fontSize={8} fill={C.muted} fontFamily={FONT}>
        낮은 음
      </text>
      <rect x={342} y={y + 10} width={34} height={12} rx={4} fill="#F6EDDE" opacity={0.9} />
      <text x={347} y={y + 19} fontSize={8} fill={C.muted} fontFamily={FONT}>
        높은 음
      </text>
    </g>
  );
}

/* ───────── 무대 ───────── */

/** 무대 아래 가운데의 [근접 보기] 단추 */
export function CloseupPill({ cx, bottom }: { cx: number; bottom: number }) {
  return (
    <g>
      <rect x={cx - 45} y={bottom - 37} width={90} height={30} rx={15} fill="#FBF3EE" stroke="#D9B3A8" />
      <g transform={`translate(${cx - 36} ${bottom - 29.5}) scale(0.83)`} fill="none" stroke={C.red} strokeWidth={1.8} strokeLinecap="round">
        <circle cx={7.8} cy={7.8} r={5.3} />
        <path d="M11.7 11.7l3.8 3.8M7.8 5.6v4.4M5.6 7.8H10" />
      </g>
      <text x={cx - 17} y={bottom - 17.7} fontSize={12} fontWeight={800} fill={C.red} fontFamily={FONT} letterSpacing={-0.24}>
        근접 보기
      </text>
    </g>
  );
}

export function MStage({ id, hands = true, active = null, cam = null, closeup = "closed" }: { id: string; hands?: boolean; active?: number | null; cam?: number | null; closeup?: "closed" | "stack" }) {
  void cam;
  const top = ZONE.stageTop;
  const h = ZONE.stageBottom - top;
  const s = APP_W / 978;
  const w = 860 * s;
  const sx = (148 - 36) * s;
  const stageH = 260 * s;
  const open = closeup === "stack";
  const y0 = open ? top + 23.5 : top + (h - stageH) / 2 - 8;
  const n = active ?? 6;
  return (
    <g>
      <rect x={0} y={top} width={APP_W} height={h} fill={PAGE} />
      <Stage id={id} x={sx} y={y0} w={w} sw={1.15} hl={active ? { [active]: C.red } : undefined}>
        {hands && (
          <g>
            <LeftHand n={clampN(n)} id={`${id}-l`} />
            <RightHand n={clampN(n)} finger={STRING_DATA[clampN(n) - 1].finger} id={`${id}-r`} />
          </g>
        )}
      </Stage>
      {open ? (
        <CloseupArt id={`${id}-cu`} view="front" x={12} y={269} w={366} />
      ) : (
        <g>
          <text x={14} y={ZONE.stageBottom - 6} fontSize={9} fontWeight={750} fill={C.green} fontFamily={FONT}>
            왼손 · 시김새
          </text>
          <text x={APP_W - 14} y={ZONE.stageBottom - 6} fontSize={9} fontWeight={750} fill={C.red} textAnchor="end" fontFamily={FONT}>
            오른손 · 뜯기
          </text>
          <CloseupPill cx={APP_W / 2} bottom={ZONE.stageBottom} />
        </g>
      )}
    </g>
  );
}

const clampN = (n: number) => Math.max(1, Math.min(12, n));

/* ───────── 정보 패널 ───────── */

export function MInfo({ y = ZONE.stageBottom + 1, active = null, yoseong = false, labelMode = "kid", level = 0.6, id, line = true }: { y?: number; active?: number | null; yoseong?: boolean; labelMode?: LabelMode; level?: number; id: string; line?: boolean }) {
  const d = active ? STRING_DATA[active - 1] : null;
  return (
    <g>
      <rect x={0} y={y} width={APP_W} height={ZONE.info} fill={PAPER} />
      {line && <line x1={0} y1={y + ZONE.info - 0.5} x2={APP_W} y2={y + ZONE.info - 0.5} stroke="#E3D5B8" />}
      {d ? (
        <g>
          {/* 앱의 .info-primary처럼 글자(31px)와 보조 글(12px)이 한 줄 기준선 위에서 이어 흐른다 */}
          <text x={14} y={y + 38} fontFamily={FONT}>
            <tspan fontSize={31} fontWeight={900} fill={C.ink} letterSpacing={-2.48}>
              {labelFor(d, labelMode)}
            </tspan>
            <tspan dx={11} fontSize={12} fill={C.muted} letterSpacing={0}>
              {`${d.n}현 · 구음 ${d.gueum} · ${d.pitch} · ${d.freq.toFixed(2)} Hz`}
            </tspan>
          </text>
          <FingerChip3 x={14} y={y + 44} finger={d.finger} />
          {yoseong && (
            <text x={146} y={y + 70} fontSize={10} fontWeight={750} fill={C.green} fontFamily={FONT}>
              왼손: 요성(농현)
            </text>
          )}
          <DecayBars x={APP_W - 14 - 36} y={y + 52} level={level} id={id} />
        </g>
      ) : (
        <g>
          <circle cx={33} cy={y + 48} r={19} fill="none" stroke={LINE} />
          <NoteGlyph x={23.5} y={y + 38} size={19} color={C.red} />
          <text x={65} y={y + 44} fontSize={13} fill={C.muted} fontFamily={FONT}>
            숫자 버튼을 눌러 보세요 — 손이
          </text>
          <text x={65} y={y + 63} fontSize={13} fill={C.muted} fontFamily={FONT}>
            움직이며 소리가 납니다
          </text>
        </g>
      )}
    </g>
  );
}

/** 손가락 칩(앱의 .finger-chip) */
export function FingerChip3({ x, y, finger, w = 102 }: { x: number; y: number; finger: Finger; w?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={44} rx={22} fill={KEY_BG} stroke="#C5B188" />
      <circle cx={x + 16} cy={y + 22} r={4.8} fill={FINGER_COLOR[finger]} stroke="#5E2F1D" strokeWidth={1} />
      <text x={x + 27} y={y + 26.5} fontSize={11} fontWeight={750} fill={C.ink} fontFamily={FONT}>
        {finger}로 뜯기
      </text>
      <text x={x + w - 16} y={y + 26.5} fontSize={11} fontWeight={750} fill={C.muted} textAnchor="middle" fontFamily={FONT}>
        ⓘ
      </text>
    </g>
  );
}

/** 감쇠 막대 5개. level(0~1)에 따라 켜진다. */
export function DecayBars({ x, y, level, id }: { x: number; y: number; level: number; id: string }) {
  void id;
  return (
    <g>
      {[0.1, 0.3, 0.5, 0.7, 0.9].map((t, i) => {
        const h = 5 + t * 16;
        const opacity = Math.min(1, Math.max(0.16, (level - t + 0.16) * 7));
        return <rect key={t} x={x + i * 7} y={y + 21 - h} width={4} height={h} rx={2} fill={C.red} opacity={opacity} />;
      })}
    </g>
  );
}

/* ───────── 빠른 조작줄 ───────── */

export function QBtn({ x, w, label, dot, red = false, y }: { x: number; w: number; label: string; dot?: "on" | "off"; red?: boolean; y: number }) {
  return (
    <g>
      <rect x={x} y={y + 0.5} width={w} height={43} rx={11} fill={KEY_BG} stroke={red ? "#D9B3A8" : LINE} />
      {dot && (
        <g>
          <circle cx={x + 15} cy={y + 22} r={4.4} fill={dot === "on" ? C.green : "#E2D4B9"} stroke={dot === "on" ? C.green : "#A98F5F"} />
          {dot === "on" && <circle cx={x + 15} cy={y + 22} r={6.8} fill="none" stroke="rgba(47,107,94,0.2)" strokeWidth={2} />}
        </g>
      )}
      {red && <NoteGlyph x={x + 9} y={y + 11} size={17} color={C.red} />}
      <text x={x + (dot || red ? 24 : w / 2)} y={y + 26.5} fontSize={12} fontWeight={800} fill={red ? C.red : C.ink} fontFamily={FONT} textAnchor="start">
        {label}
      </text>
    </g>
  );
}

export function MQuick({ y = ZONE.stageBottom + 1 + ZONE.info, yoseong = false, haptic = true, scale = null, line = true }: { y?: number; yoseong?: boolean; haptic?: boolean; scale?: { cur: number; total: number; bpm: number } | null; line?: boolean }) {
  return (
    <g>
      <rect x={0} y={y} width={APP_W} height={ZONE.quick} fill={PAPER} />
      {line && <line x1={0} y1={y + ZONE.quick - 0.5} x2={APP_W} y2={y + ZONE.quick - 0.5} stroke="#E3D5B8" />}
      {scale ? (
        <g>
          <rect x={9} y={y} width={APP_W - 18} height={44} rx={11} fill={C.red} />
          <text x={APP_W / 2} y={y + 27} fontSize={12} fontWeight={800} fill="#FFFFFF" textAnchor="middle" fontFamily={FONT}>
            {`■ 정지 · ${scale.cur}/${scale.total} · ${scale.bpm}BPM`}
          </text>
        </g>
      ) : (
        <g>
          <QBtn x={9} w={64} y={y} label="요성" dot={yoseong ? "on" : "off"} />
          <QBtn x={78} w={64} y={y} label="햅틱" dot={haptic ? "on" : "off"} />
          <QBtn x={147} w={76} y={y} label="음계" red />
          {(["장지", "식지", "모지"] as const).map((f, i) => (
            <g key={f}>
              <circle cx={278 + i * 38} cy={y + 22} r={3.4} fill={FINGER_COLOR[f]} stroke="rgba(94,47,29,0.35)" />
              <text x={284 + i * 38} y={y + 25} fontSize={9} fontWeight={700} fill={C.muted} fontFamily={FONT}>
                {f}
              </text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/* ───────── 건반 ───────── */

export const PORTRAIT_ORDER = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6] as const;

type KeyOpts = { state?: "idle" | "active" | "pressed"; dim?: boolean; labelMode?: LabelMode; gueum?: boolean; layout?: "portrait" | "landscape"; trunc?: boolean };

/** 건반 한 칸(앱의 .string-key) — (x,y,w,h)는 앱 픽셀 */
export function MKey({ x, y, w, h, d, state = "idle", dim = false, labelMode = "kid", gueum = true, layout = "portrait", trunc = false }: { x: number; y: number; w: number; h: number; d: StringDatum } & KeyOpts) {
  const color = FINGER_COLOR[d.finger];
  const pressed = state === "pressed";
  const fg = pressed ? (d.finger === "모지" ? C.ink : "#FFFFFF") : C.ink;
  const sub = pressed ? (d.finger === "모지" ? C.ink : "rgba(255,255,255,0.86)") : C.muted;
  const full = labelFor(d, labelMode);
  const label = trunc ? `${full.slice(0, 1)}${d.gueum.length > 2 ? "" : "…"}` : full;
  const fs = layout === "landscape" ? 12 : Math.min(17, Math.max(12, 0.042 * 390));
  const bx = pressed ? x + w * 0.025 : x;
  const by = pressed ? y + h * 0.025 : y;
  const bw = pressed ? w * 0.95 : w;
  const bh = pressed ? h * 0.95 : h;
  return (
    <g opacity={dim ? 0.48 : 1}>
      <rect x={bx} y={by} width={bw} height={bh} rx={layout === "landscape" ? 8 : 12} fill={pressed ? color : KEY_BG} stroke={state === "active" ? color : pressed ? color : LINE} strokeWidth={state === "active" ? 1.6 : 1} />
      {state === "active" && <rect x={bx - 1.5} y={by - 1.5} width={bw + 3} height={bh + 3} rx={layout === "landscape" ? 9 : 13.5} fill="none" stroke={color} strokeOpacity={0.16} strokeWidth={3} />}
      {!pressed && <rect x={bx} y={by + 7} width={3} height={bh - 14} rx={1.5} fill={color} />}
      {layout === "portrait" ? (
        <g>
          <text x={bx + bw / 2 + 2} y={by + 17} fontSize={13} fontWeight={850} fill={fg} textAnchor="middle" fontFamily={FONT}>
            {d.n}
          </text>
          <text x={bx + bw / 2 + 2} y={by + bh / 2 + 6} fontSize={fs} fontWeight={900} fill={fg} textAnchor="middle" fontFamily={FONT} letterSpacing={-1.2}>
            {label}
          </text>
          {gueum && (
            <text x={bx + bw / 2 + 2} y={by + bh - 7} fontSize={9} fontWeight={650} fill={sub} textAnchor="middle" fontFamily={FONT}>
              {d.gueum}
            </text>
          )}
        </g>
      ) : (
        <g>
          <text x={bx + 12} y={by + bh / 2 + 4.5} fontSize={13} fontWeight={850} fill={fg} fontFamily={FONT}>
            {d.n}
          </text>
          <text x={bx + 28} y={by + bh / 2 + 4.5} fontSize={fs} fontWeight={900} fill={fg} textAnchor="start" fontFamily={FONT} letterSpacing={-1}>
            {label}
          </text>
          {gueum && (
            <text x={bx + bw - 6} y={by + bh / 2 + 3.5} fontSize={8} fontWeight={650} fill={sub} textAnchor="end" fontFamily={FONT}>
              {d.gueum}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

export function MKeypad({ y = APP_H - ZONE.keypad, active = null, pressed = [], focusKeys, labelMode = "kid", gueum = true, scaleRunning = false }: { y?: number; active?: number | null; pressed?: readonly number[]; focusKeys?: readonly number[]; labelMode?: LabelMode; gueum?: boolean; scaleRunning?: boolean }) {
  const kw = (APP_W - 18 - 5 * 8) / 6;
  return (
    <g>
      <rect x={0} y={y} width={APP_W} height={ZONE.keypad} fill={KEYPAD_BG} />
      {PORTRAIT_ORDER.map((n, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const dim = (focusKeys ? !focusKeys.includes(n) : false) || (scaleRunning && active !== n);
        return <MKey key={n} x={9 + col * (kw + 8)} y={y + 8 + row * 72} w={kw} h={64} d={STRING_DATA[n - 1]} state={pressed.includes(n) ? "pressed" : active === n ? "active" : "idle"} dim={dim} labelMode={labelMode} gueum={gueum} />;
      })}
    </g>
  );
}

/* ───────── 전체 화면 ───────── */

export function AppScreen(o: ScreenOpts) {
  const infoY = ZONE.stageBottom + 1;
  return (
    <g>
      <rect x={0} y={0} width={APP_W} height={APP_H} fill={PAPER} />
      <MStage id={`${o.id}-st`} hands={o.hands ?? true} active={o.active ?? null} cam={o.cam} closeup={o.closeup} />
      <MMinimap active={o.active ?? null} cam={o.cam ?? null} />
      <line x1={0} y1={ZONE.stageBottom - 0.5} x2={APP_W} y2={ZONE.stageBottom - 0.5} stroke={LINE} />
      <MInfo y={infoY} active={o.active ?? null} yoseong={o.yoseong} labelMode={o.labelMode} level={o.level} id={o.id} />
      <MQuick y={infoY + ZONE.info} yoseong={o.yoseong} haptic={o.haptic ?? true} scale={o.scale ?? null} />
      <MKeypad pressed={o.pressed} active={o.scale ? (o.active ?? null) : (o.active ?? null)} focusKeys={o.focusKeys} labelMode={o.labelMode} gueum={o.gueum ?? true} scaleRunning={Boolean(o.scale)} />
      <MHeader badge={o.badge} muted={o.muted} book={o.book ?? true} />
    </g>
  );
}

/** 폰 테두리(그림용) */
export function PhoneFrame({ x, y, w, h, r = 18 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={r} fill="none" stroke={C.ink} strokeWidth={3} />;
}

/* ───────── 가로 화면(844×390) ───────── */

export const LAND_W = 844;
export const LAND_H = 390;
export const LANDSCAPE_ORDER = [10, 11, 12, 7, 8, 9, 4, 5, 6, 1, 2, 3] as const;

export function MLandscape({ id, active = null, pressed = [], trunc = true, labelMode = "kid" }: { id: string; active?: number | null; pressed?: readonly number[]; trunc?: boolean; labelMode?: LabelMode }) {
  const left = LAND_W - 236;
  const s = 608 / 978;
  const w = 860 * s;
  const sx = (148 - 36) * s;
  const stageH = 260 * s;
  const y0 = 44 + (LAND_H - 44 - stageH) / 2 - 14;
  const kw = 73;
  return (
    <g>
      <rect x={0} y={0} width={LAND_W} height={LAND_H} fill={PAPER} />
      <rect x={0} y={0} width={left} height={LAND_H} fill={PAGE} />
      <Stage id={`${id}-ls`} x={sx} y={y0} w={w} sw={1.1} hl={active ? { [active]: C.red } : undefined}>
        <g>
          <LeftHand n={6} id={`${id}-ll`} />
          <RightHand n={6} finger="식지" id={`${id}-lr`} />
        </g>
      </Stage>
      <rect x={0} y={0} width={left} height={44} fill={PAPER} opacity={0.94} />
      <line x1={0} y1={43.5} x2={left} y2={43.5} stroke="#D8C9A7" />
      <rect x={12} y={7} width={30} height={30} rx={10} fill={C.red} />
      <text x={27} y={28.5} fontSize={18} fontWeight={700} fill="#FFF9EC" textAnchor="middle" fontFamily={SERIF}>
        琴
      </text>
      <text x={51} y={28} fontSize={17} fontWeight={850} fill={C.ink} fontFamily={FONT} letterSpacing={-0.7}>
        가야금 운지법
      </text>
      <circle cx={171} cy={22} r={14.5} fill="none" stroke="#A98F5F" strokeDasharray="3 2.4" opacity={0.45} />
      <rect x={left - 102 - BOOK_PILL_W} y={4} width={BOOK_PILL_W} height={36} rx={18} fill="#FBF3EE" stroke="#D9B3A8" />
      <BookIcon x={left - 102 - BOOK_PILL_W + 10} y={13} size={18} color={C.red} sw={1.8} />
      <text x={left - 102 - BOOK_PILL_W + 34} y={26.5} fontSize={12.5} fontWeight={800} fill={C.red} fontFamily={FONT} letterSpacing={-0.25}>
        매뉴얼
      </text>
      <NoteGlyph x={left - 88} y={12} size={20} />
      <text x={left - 32} y={29} fontSize={20} fontWeight={800} fill={C.ink} textAnchor="middle" fontFamily={FONT}>
        ?
      </text>
      <text x={14} y={LAND_H - 8} fontSize={9} fontWeight={750} fill={C.green} fontFamily={FONT}>
        왼손 · 시김새
      </text>
      <text x={left - 14} y={LAND_H - 8} fontSize={9} fontWeight={750} fill={C.red} textAnchor="end" fontFamily={FONT}>
        오른손 · 뜯기
      </text>
      <CloseupPill cx={left / 2} bottom={LAND_H} />
      <rect x={left} y={0} width={236} height={LAND_H} fill={PAPER} />
      <line x1={left + 0.5} y1={0} x2={left + 0.5} y2={LAND_H} stroke={LINE} />
      <rect x={left} y={0} width={236} height={88} fill={PAPER} />
      <circle cx={left + 26} cy={44} r={19} fill="none" stroke={LINE} />
      <NoteGlyph x={left + 16.5} y={34} size={19} color={C.red} />
      <text x={left + 54} y={38} fontSize={13} fill={C.muted} fontFamily={FONT}>
        숫자 버튼을 눌러 보세요 — 손이
      </text>
      <text x={left + 54} y={57} fontSize={13} fill={C.muted} fontFamily={FONT}>
        움직이며 소리가 납니다
      </text>
      <line x1={left} y1={88.5} x2={LAND_W} y2={88.5} stroke="#E3D5B8" />
      <rect x={left} y={89} width={236} height={258} fill={KEYPAD_BG} />
      {LANDSCAPE_ORDER.map((n, i) => (
        <MKey key={n} x={left + 5 + (i % 3) * (kw + 4)} y={94 + Math.floor(i / 3) * 62} w={kw} h={58} d={STRING_DATA[n - 1]} layout="landscape" trunc={trunc} labelMode={labelMode} state={pressed.includes(n) ? "pressed" : active === n ? "active" : "idle"} />
      ))}
      <rect x={left} y={346} width={236} height={44} fill={PAPER} />
      <QBtn x={left + 5} w={64} y={346} label="요성" dot="off" />
      <QBtn x={left + 73} w={64} y={346} label="햅틱" dot="on" />
      <QBtn x={left + 141} w={76} y={346} label="음계" red />
    </g>
  );
}
