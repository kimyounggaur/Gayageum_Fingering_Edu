import type { ReactNode } from "react";
import { Arrow, C, FONT, Num, Panel, T, type Tone } from "./kit";

/**
 * 새 삽화들이 함께 쓰는 작은 부품(체크 표시, 가운데 맞춘 여러 줄 글, 순서도 상자 등).
 * 색은 kit.tsx의 팔레트와 TONES 조합만 쓴다(글자 대비 테스트가 TONES를 확인한다).
 */

/** 초록 동그라미 안의 체크(✓) */
export function Tick({ x, y, r = 8, color = C.green }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M${x - r * 0.46} ${y + r * 0.04} l ${r * 0.34} ${r * 0.4} l ${r * 0.62} ${-r * 0.72}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.26} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** 빨간 동그라미 안의 가위표(✕) */
export function Cross({ x, y, r = 8, color = C.red }: { x: number; y: number; r?: number; color?: string }) {
  const d = r * 0.38;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M${x - d} ${y - d} L${x + d} ${y + d} M${x + d} ${y - d} L${x - d} ${y + d}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.26} strokeLinecap="round" />
    </g>
  );
}

/** 빈 체크 칸 */
export function Box({ x, y, s = 14, on = false, color = C.green }: { x: number; y: number; s?: number; on?: boolean; color?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.24} fill={on ? color : C.cream} stroke={on ? color : C.gridDk} strokeWidth={1.4} />
      {on && <path d={`M${x + s * 0.24} ${y + s * 0.52} l ${s * 0.2} ${s * 0.22} l ${s * 0.36} ${-s * 0.42}`} fill="none" stroke="#FFFFFF" strokeWidth={s * 0.16} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
}

/** cy를 가운데로 놓고 여러 줄을 그린다. */
export function Lines({ x, cy, lines, size = 10.5, tone = "ink", weight = 700, anchor = "start", lh = 1.3 }: { x: number; cy: number; lines: readonly string[]; size?: number; tone?: Tone; weight?: number; anchor?: "start" | "middle" | "end"; lh?: number }) {
  const total = (lines.length - 1) * size * lh;
  return (
    <T x={x} y={cy - total / 2 + size * 0.36} size={size} tone={tone} weight={weight} anchor={anchor} lh={lh}>
      {lines.join("\n")}
    </T>
  );
}

/** 순서도의 질문 상자(번호 + 여러 줄). */
export function Ask({ x, y, w, h, n, lines, size = 10.5 }: { x: number; y: number; w: number; h: number; n?: number; lines: readonly string[]; size?: number }) {
  const pad = n === undefined ? 10 : 27;
  return (
    <g>
      <Panel x={x} y={y} w={w} h={h} r={10} fill={C.cream} />
      {n !== undefined && <Num x={x + 14} y={y + h / 2} n={n} r={8} />}
      <Lines x={x + pad} cy={y + h / 2} lines={lines} size={size} weight={800} />
    </g>
  );
}

/** 순서도의 해결 상자(초록 바탕). */
export function Fix({ x, y, w, h, lines, size = 10.5, tint = "green" }: { x: number; y: number; w: number; h: number; lines: readonly string[]; size?: number; tint?: "green" | "red" | "gold" | "lb" }) {
  const fill = tint === "green" ? C.greenTint : tint === "red" ? C.redTint : tint === "gold" ? C.goldTint : C.lb;
  const tone: Tone = tint === "green" ? "onTintGreen" : tint === "red" ? "onTintRed" : tint === "gold" ? "onTintGold" : "onLb";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} />
      <Lines x={x + 10} cy={y + h / 2} lines={lines} size={size} tone={tone} weight={800} />
    </g>
  );
}

/** 질문 → ‘예’ → 해결 한 줄(순서도의 한 행). 아래로 이어지는 화살표는 호출하는 쪽이 그린다. */
export function FlowRow({ y, n, q, a, h = 46, qw = 150, size = 10.5, tint = "green", yes = "예" }: { y: number; n: number; q: readonly string[]; a: readonly string[]; h?: number; qw?: number; size?: number; tint?: "green" | "red" | "gold" | "lb"; yes?: string }) {
  const ax = 12 + qw + 44;
  return (
    <g>
      <Ask x={12} y={y} w={qw} h={h} n={n} lines={q} size={size} />
      <T x={12 + qw + 6} y={y + h / 2 - 5} size={10} tone="green" weight={850}>
        {yes}
      </T>
      <Arrow x1={12 + qw + 4} y1={y + h / 2 + 1} x2={ax - 4} y2={y + h / 2 + 1} color={C.green} w={1.8} head={6} />
      <Fix x={ax} y={y} w={348 - ax} h={h} lines={a} size={size} tint={tint} />
    </g>
  );
}

/** 작은 알약 모양 이름표(장 번호 같은 곳에 쓴다). */
export function Tag({ x, y, w, children, tone = "onLb", fill = C.lb }: { x: number; y: number; w: number; children: string; tone?: Tone; fill?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={17} rx={8.5} fill={fill} />
      <T x={x + w / 2} y={y + 12} size={9.5} tone={tone} weight={800} anchor="middle">
        {children}
      </T>
    </g>
  );
}

/** 폰 겉틀(가로세로 비율이 다른 작은 화면 조각을 감싼다). */
export function Bezel({ x, y, w, h, r = 10, children }: { x: number; y: number; w: number; h: number; r?: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} rx={r + 2} fill={C.ink} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={C.paper} />
      {children}
    </g>
  );
}

/** 시트(아래에서 올라오는 창)의 윗부분 모양. 제목줄과 × 단추를 그린다. */
export function SheetTop({ x, y, w, title, size = 11 }: { x: number; y: number; w: number; title: string; size?: number }) {
  return (
    <g>
      <rect x={x + w / 2 - 14} y={y + 5} width={28} height={4} rx={2} fill={C.grid} />
      <T x={x + 12} y={y + 30} size={size} weight={850}>
        {title}
      </T>
      <text x={x + w - 16} y={y + 31} fontSize={size + 6} fontWeight={700} fill={C.muted} textAnchor="middle" fontFamily={FONT}>
        ×
      </text>
    </g>
  );
}
