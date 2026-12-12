import type { ReactNode } from "react";
import { FINGER_COLOR, STRING_DATA, yOf, type Finger, type StringDatum } from "../../data";
import { RIGHT_FINGERS } from "../handGeometry";

/**
 * 온라인 매뉴얼 삽화 도구함.
 * - 모든 삽화는 폭 360 단위의 SVG이며, 글자는 TONES에 등록된 (글자색, 바탕색) 쌍만 쓴다.
 *   쌍마다 대비비를 tests/rulebook.test.mjs가 계산해 확인한다.
 * - 악기·손 그림은 앱 무대(InstrumentStage)와 같은 좌표·색을 쓴다(1 단위 ≈ 1 mm).
 */

export const FIG_W = 360;
export const FONT = "'Noto Sans KR','Noto Sans CJK KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
export const SERIF = "'Noto Serif KR','Noto Serif CJK KR','Nanum Myeongjo',serif";

export type FigureDef = {
  id: string;
  /** viewBox 높이(폭은 항상 360) */
  h: number;
  title: string;
  /** 스크린 리더용 대체 글. 그림이 전하는 내용을 문장으로 쓴다. */
  alt: string;
  caption: ReactNode;
  draw: (fid: string) => ReactNode;
};

export const C = {
  ink: "#2A241C",
  paper: "#FBF6EB",
  cream: "#FFFAF0",
  lb: "#F4ECDA",
  hd: "#EFE3C9",
  page: "#EFE5D0",
  muted: "#5A4A34",
  grid: "#CFBD9A",
  gridDk: "#A98F5F",
  wood: "#B08954",
  woodLt: "#E5CB9E",
  woodMd: "#D9BB86",
  head: "#C49A5F",
  bongmi: "#8A6335",
  red: "#9E3B2C",
  green: "#2F6B5E",
  brown: "#5E2F1D",
  ahn: "#8C4A32",
  string: "#453521",
  skin: "#F2CBA6",
  skinDk: "#D9A57C",
  redTint: "#F3E0DA",
  greenTint: "#DDEAE2",
  goldTint: "#F2E6CE",
  white: "#FFFFFF",
} as const;

/** 글자색과 그 글자가 놓이는 바탕색. 새 조합이 필요하면 여기에 추가하고 테스트가 대비를 확인하게 한다. */
export const TONES = {
  ink: { fg: "#2A241C", bg: "#FFFAF0" },
  mute: { fg: "#5A4A34", bg: "#FFFAF0" },
  red: { fg: "#9E3B2C", bg: "#FFFAF0" },
  green: { fg: "#2F6B5E", bg: "#FFFAF0" },
  gold: { fg: "#6B4A1B", bg: "#FFFAF0" },
  onRed: { fg: "#FFFFFF", bg: "#9E3B2C" },
  onGreen: { fg: "#FFFFFF", bg: "#2F6B5E" },
  onInk: { fg: "#FFF9EC", bg: "#2A241C" },
  onGold: { fg: "#2A241C", bg: "#B08954" },
  onWood: { fg: "#2A241C", bg: "#E5CB9E" },
  onLb: { fg: "#2A241C", bg: "#F4ECDA" },
  onTintRed: { fg: "#7A2B1E", bg: "#F3E0DA" },
  onTintGreen: { fg: "#1F4F44", bg: "#DDEAE2" },
  onTintGold: { fg: "#4A3412", bg: "#F2E6CE" },
} as const;
export type Tone = keyof typeof TONES;

export const FINGERS: readonly Finger[] = ["장지", "식지", "모지"];
export const fingerTone = (finger: Finger): Tone => (finger === "장지" ? "green" : finger === "식지" ? "red" : "gold");
export const fingerTint = (finger: Finger): Tone => (finger === "장지" ? "onTintGreen" : finger === "식지" ? "onTintRed" : "onTintGold");
export const fingerFill = (finger: Finger) => (finger === "장지" ? C.greenTint : finger === "식지" ? C.redTint : C.goldTint);
export const fingerText = (finger: Finger): Tone => (finger === "장지" ? "onGreen" : finger === "식지" ? "onRed" : "onGold");

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ───────── 글자·도형 ───────── */

type Txt = string | readonly string[];
const txt = (value: Txt) => (typeof value === "string" ? value : value.join(""));

type TProps = {
  x: number;
  y: number;
  children: Txt;
  size?: number;
  tone?: Tone;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  halo?: boolean;
  lh?: number;
  serif?: boolean;
  ls?: number;
};

/** 글자. 줄바꿈은 \n. halo는 배경 위에서 읽히게 하는 종이색 테두리. */
export function T({ x, y, children, size = 12, tone = "ink", weight = 600, anchor = "start", halo = false, lh = 1.34, serif = false, ls }: TProps) {
  const lines = txt(children).split("\n");
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={TONES[tone].fg}
      textAnchor={anchor}
      fontFamily={serif ? SERIF : FONT}
      letterSpacing={ls}
      {...(halo ? { stroke: "#FFFAF0", strokeWidth: size * 0.32, paintOrder: "stroke", strokeLinejoin: "round" as const } : {})}
    >
      {lines.map((line, index) => (
        <tspan key={index} x={x} dy={index === 0 ? 0 : size * lh}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

type ChipProps = {
  x: number;
  y: number;
  w: number;
  h?: number;
  children: Txt;
  tone?: Tone;
  fill?: string;
  stroke?: string;
  size?: number;
  weight?: number;
  r?: number;
  sw?: number;
};

/** 글자가 가운데 놓인 둥근 상자 */
export function Chip({ x, y, w, h = 22, children, tone = "ink", fill = C.cream, stroke = C.grid, size = 11, weight = 700, r, sw = 1 }: ChipProps) {
  const lines = txt(children).split("\n");
  const total = (lines.length - 1) * size * 1.25;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r ?? h / 2} fill={fill} stroke={stroke} strokeWidth={sw} />
      <text x={x + w / 2} y={y + h / 2 - total / 2 + size * 0.36} fontSize={size} fontWeight={weight} fill={TONES[tone].fg} textAnchor="middle" fontFamily={FONT}>
        {lines.map((line, index) => (
          <tspan key={index} x={x + w / 2} dy={index === 0 ? 0 : size * 1.25}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/** 화살표(촉은 직접 그려 marker id를 쓰지 않는다) */
export function Arrow({ x1, y1, x2, y2, color = C.ink, w = 2, head = 8, dash }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; head?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - Math.cos(a) * head;
  const by = y2 - Math.sin(a) * head;
  const nx = -Math.sin(a) * head * 0.5;
  const ny = Math.cos(a) * head * 0.5;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx + Math.cos(a) * 1.2} y2={by + Math.sin(a) * 1.2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`} fill={color} />
    </g>
  );
}

/** 번호 표지(빨강 원 + 흰 숫자) */
export function Num({ x, y, n, r = 9, fill = C.red }: { x: number; y: number; n: number | string; r?: number; fill?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <text x={x} y={y + r * 0.38} fontSize={r * 1.15} fontWeight={800} fill="#FFFFFF" textAnchor="middle" fontFamily={FONT}>
        {n}
      </text>
    </g>
  );
}

/** 점선 연결선 */
export function Leader({ d, color = C.muted }: { d: string; color?: string }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={1.2} strokeDasharray="3 3" strokeLinecap="round" />;
}

/** 둥근 판 */
export function Panel({ x, y, w, h, fill = C.cream, stroke = C.grid, r = 10, sw = 1.2 }: { x: number; y: number; w: number; h: number; fill?: string; stroke?: string; r?: number; sw?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} />;
}

/** 손가락 색 점 */
export function FDot({ x, y, finger, r = 5 }: { x: number; y: number; finger: Finger; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={FINGER_COLOR[finger]} stroke={C.brown} strokeWidth={0.8} />;
}

/* ───────── 무대 축소판 ───────── */

export const BODY = { x: 148, y: 100, w: 860, h: 260 } as const;

/** 무대 좌표 ↔ 그림 좌표 변환 */
export function stageMap(x: number, y: number, w: number) {
  const s = w / BODY.w;
  return { s, h: BODY.h * s, px: (sx: number) => x + (sx - BODY.x) * s, py: (sy: number) => y + (sy - BODY.y) * s };
}

type StageProps = {
  /** 이 무대 하나를 가리키는 고유 접두사(그라디언트 id에 쓴다) */
  id: string;
  x?: number;
  y?: number;
  w: number;
  /** 줄 굵기 배율 */
  sw?: number;
  /** 현 번호 → 줄 색 */
  hl?: Readonly<Record<number, string>>;
  /** 강조하지 않은 줄을 흐리게 */
  dim?: boolean;
  /** 무대 좌표로 그리는 덧그림(손, 영역 표시 등) */
  children?: ReactNode;
};

/** 앱 무대와 같은 모양의 악기 축소판. 자식은 무대 좌표(SVG 1 단위 ≈ 1 mm)로 그린다. */
export function Stage({ id, x = 0, y = 0, w, sw = 1.5, hl, dim = false, children }: StageProps) {
  const s = w / BODY.w;
  const k = Math.max(1, 0.5 / s / 1.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-BODY.x} ${-BODY.y})`}>
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E5CB9E" />
          <stop offset="1" stopColor="#D9BB86" />
        </linearGradient>
        <linearGradient id={`${id}-head`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#C49A5F" />
          <stop offset="1" stopColor="#B7854A" />
        </linearGradient>
      </defs>
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={15} fill={`url(#${id}-wood)`} stroke={C.wood} strokeWidth={1.6 * k} />
      <path d="M 166 134 C 360 127, 560 141, 740 130.5 S 940 141, 992 134" fill="none" stroke={C.wood} strokeWidth={k} opacity={0.18} />
      <path d="M 166 218 C 360 209, 560 227, 740 213.5 S 940 227, 992 218" fill="none" stroke={C.wood} strokeWidth={k} opacity={0.18} />
      <path d="M 166 296 C 360 290, 560 302, 740 293 S 940 302, 992 296" fill="none" stroke={C.wood} strokeWidth={k} opacity={0.18} />
      <path d="M 184 100 H 164 Q 148 100 148 116 V 344 Q 148 360 164 360 H 184 Z" fill={C.bongmi} opacity={0.92} />
      <line x1={184} y1={106} x2={184} y2={354} stroke={C.brown} strokeWidth={1.2 * k} opacity={0.5} />
      <path d="M 946 100 H 992 Q 1008 100 1008 116 V 344 Q 1008 360 992 360 H 946 Z" fill={`url(#${id}-head)`} />
      <rect x={936} y={104} width={9} height={252} rx={4.5} fill={C.bongmi} stroke={C.brown} strokeWidth={0.9 * k} />
      {STRING_DATA.map((d) => {
        const color = hl?.[d.n];
        const faded = dim && !color;
        return (
          <g key={d.n} opacity={faded ? 0.38 : 1}>
            <path d={`M 184 ${d.y + 4} Q 191 ${d.y + 7} 198 ${d.y}`} fill="none" stroke="#7A5B36" strokeWidth={2.4 * k} strokeLinecap="round" />
            <circle cx={198} cy={d.y} r={2.6 * k} fill="#6E5335" />
            <path transform={`translate(${d.ax} ${d.y})`} d="M -10.5 13.5 C -7 3 -3.5 -2.5 0 -4.5 C 3.5 -2.5 7 3 10.5 13.5 Z" fill={C.ahn} stroke={C.brown} strokeWidth={0.9 * k} />
            <line x1={198} y1={d.y} x2={946} y2={d.y} stroke={color ?? C.string} strokeWidth={d.w * sw * k} strokeLinecap="round" />
            <circle cx={962} cy={d.y} r={2.1 * k} fill="#7A5B36" />
          </g>
        );
      })}
      {children}
    </g>
  );
}

/** 무대 좌표의 오른손(모지·식지·장지가 보이는 위에서 본 손). finger="all"이면 세 손끝 모두 색 표지를 단다. */
export function RightHand({ n, finger, contact = false, id }: { n: number; finger: Finger | "all"; contact?: boolean; id: string }) {
  const lead: Finger = finger === "all" ? "식지" : finger;
  const f = RIGHT_FINGERS[lead];
  const dx = lead === "모지" ? 0 : -6 * (1 - (n - 1) / 11);
  const target = contact ? yOf(n) : yOf(n) - 6 * f.direction;
  const dy = target - f.tip[1];
  const order: Finger[] = ["모지", "식지", "장지"];
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.32" r="0.85">
          <stop offset="0" stopColor="#F6D2AE" />
          <stop offset="1" stopColor="#DBA97F" />
        </radialGradient>
      </defs>
      <ellipse cx={897} cy={372} rx={52} ry={16} fill="#3F2B15" opacity={0.1} />
      <rect x={848} y={304} width={92} height={118} rx={40} fill={`url(#${id}-skin)`} stroke={C.skinDk} strokeWidth={1.4} />
      {order.map((name) => {
        const finger3 = RIGHT_FINGERS[name];
        const active = finger === "all" || name === finger;
        return (
          <g key={name}>
            <line x1={finger3.pivot[0]} y1={finger3.pivot[1]} x2={finger3.tip[0]} y2={finger3.tip[1]} stroke={C.skinDk} strokeWidth={name === "모지" ? 21 : 19} strokeLinecap="round" />
            <line x1={finger3.pivot[0]} y1={finger3.pivot[1]} x2={finger3.tip[0]} y2={finger3.tip[1]} stroke={`url(#${id}-skin)`} strokeWidth={name === "모지" ? 18.4 : 16.4} strokeLinecap="round" />
            {active && <circle cx={finger3.tip[0]} cy={finger3.tip[1] - 2} r={6.2} fill={FINGER_COLOR[name]} stroke="#FFFFFF" strokeWidth={1.6} />}
          </g>
        );
      })}
    </g>
  );
}

/** 무대 좌표의 왼손(식지·장지·무명지로 줄을 누른 모습) */
export function LeftHand({ n, id, strong = false }: { n: number; id: string; strong?: boolean }) {
  const d = STRING_DATA[n - 1];
  const tx = clamp(0.35 * (d.ax - 198), 64, 113);
  const x0 = d.ax - tx;
  const tipY = d.y;
  const xs = [x0, x0 + 15, x0 + 29];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-lskin`} cx="0.5" cy="0.32" r="0.85">
          <stop offset="0" stopColor="#F6D2AE" />
          <stop offset="1" stopColor="#DBA97F" />
        </radialGradient>
      </defs>
      <ellipse cx={x0 + 18} cy={tipY + 96} rx={50} ry={14} fill="#3F2B15" opacity={0.1} />
      <rect x={x0 - 26} y={tipY + 52} width={86} height={100} rx={36} fill={`url(#${id}-lskin)`} stroke={C.skinDk} strokeWidth={1.4} />
      <line x1={x0 - 22} y1={tipY + 78} x2={x0 - 34} y2={tipY + 38} stroke={C.skinDk} strokeWidth={20} strokeLinecap="round" />
      <line x1={x0 - 22} y1={tipY + 78} x2={x0 - 34} y2={tipY + 38} stroke={`url(#${id}-lskin)`} strokeWidth={17.4} strokeLinecap="round" />
      {xs.map((fx) => (
        <g key={fx}>
          <line x1={fx} y1={tipY + 66} x2={fx} y2={tipY} stroke={C.skinDk} strokeWidth={17.5} strokeLinecap="round" />
          <line x1={fx} y1={tipY + 66} x2={fx} y2={tipY} stroke={`url(#${id}-lskin)`} strokeWidth={15} strokeLinecap="round" />
          <circle cx={fx} cy={tipY + 1} r={strong ? 5 : 4} fill={C.green} stroke="#FFFFFF" strokeWidth={1.4} />
        </g>
      ))}
    </g>
  );
}

/* ───────── 건반(키패드) 축소판 ───────── */

type KeyState = "idle" | "pressed" | "active";

type MiniKeyProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  d: StringDatum;
  /** 건반에 쓰일 계이름 글자 */
  label?: string;
  state?: KeyState;
  showGueum?: boolean;
  /** 글자 크기 배율 */
  z?: number;
};

/** 앱 키패드의 건반 한 칸 */
export function MiniKey({ x, y, w, h, d, label, state = "idle", showGueum = true, z = 1 }: MiniKeyProps) {
  const color = FINGER_COLOR[d.finger];
  const pressed = state === "pressed";
  const fg = pressed ? "#FFFFFF" : C.ink;
  const sub = pressed ? "#FFFFFF" : C.muted;
  const radius = Math.min(10, h * 0.28);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={radius} fill={pressed ? color : C.cream} stroke={state === "active" ? color : C.grid} strokeWidth={state === "active" ? 2 : 1} />
      {!pressed && <rect x={x} y={y + h * 0.14} width={3} height={h * 0.72} rx={1.5} fill={color} />}
      <text x={x + 8 * z} y={y + h * 0.36} fontSize={10.5 * z} fontWeight={850} fill={fg} fontFamily={FONT}>
        {d.n}
      </text>
      <text x={x + 8 * z} y={y + h * 0.66} fontSize={11.5 * z} fontWeight={800} fill={fg} fontFamily={FONT}>
        {label ?? d.label}
      </text>
      {showGueum && (
        <text x={x + w - 4} y={y + h - 4} fontSize={8.5 * z} fontWeight={600} fill={sub} textAnchor="end" fontFamily={FONT}>
          {d.gueum}
        </text>
      )}
    </g>
  );
}

/** 현 번호 줄(앱이 세로 화면에서 쓰는 순서: 위 7~12, 아래 1~6) */
export const PORTRAIT_ROWS: readonly (readonly number[])[] = [
  [7, 8, 9, 10, 11, 12],
  [1, 2, 3, 4, 5, 6],
];
/** 가로 화면 순서(3열 4행) */
export const LANDSCAPE_ROWS: readonly (readonly number[])[] = [
  [10, 11, 12],
  [7, 8, 9],
  [4, 5, 6],
  [1, 2, 3],
];

export function KeyGrid({ x, y, w, h, rows, gap = 5, labelOf, stateOf, showGueum = true, z = 1 }: { x: number; y: number; w: number; h: number; rows: readonly (readonly number[])[]; gap?: number; labelOf?: (d: StringDatum) => string; stateOf?: (n: number) => KeyState; showGueum?: boolean; z?: number }) {
  const cols = rows[0].length;
  const cw = (w - gap * (cols - 1)) / cols;
  const ch = (h - gap * (rows.length - 1)) / rows.length;
  return (
    <g>
      {rows.map((row, r) =>
        row.map((n, c) => (
          <MiniKey key={n} x={x + c * (cw + gap)} y={y + r * (ch + gap)} w={cw} h={ch} d={STRING_DATA[n - 1]} label={labelOf?.(STRING_DATA[n - 1])} state={stateOf?.(n) ?? "idle"} showGueum={showGueum} z={z} />
        )),
      )}
    </g>
  );
}

/** 스위치(켜짐/꺼짐) */
export function Switch({ x, y, on, w = 34, h = 18 }: { x: number; y: number; on: boolean; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={on ? C.green : "#CFC3A8"} />
      <circle cx={on ? x + w - h / 2 : x + h / 2} cy={y + h / 2} r={h / 2 - 2.2} fill="#FFFFFF" />
    </g>
  );
}

/** 열린 책 아이콘(매뉴얼 단추와 표지에 쓴다). 20×20 기준. */
export function BookIcon({ x, y, size = 20, color = C.red, sw = 1.7 }: { x: number; y: number; size?: number; color?: string; sw?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
      <path d="M2 4.6c2.9-1.3 5.8-1.2 8 .5v11c-2.3-1.7-5.1-1.8-8-.6z M18 4.6c-2.9-1.3-5.8-1.2-8 .5v11c2.3-1.7 5.1-1.8 8-.6z" fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

/** 설명 칸: 번호표 + 제목 + 설명(줄바꿈 \n) */
export function Note({ x, y, n, title, body, tone = "mute" }: { x: number; y: number; n?: number; title: string; body?: string; tone?: Tone }) {
  return (
    <g>
      {n !== undefined && <Num x={x + 9} y={y + 9} n={n} />}
      <T x={x + (n !== undefined ? 24 : 0)} y={y + 13} size={12.5} weight={800}>
        {title}
      </T>
      {body && (
        <T x={x + (n !== undefined ? 24 : 0)} y={y + 29} size={11} tone={tone} weight={500} lh={1.38}>
          {body}
        </T>
      )}
    </g>
  );
}

/** 현 굵기·색으로 줄 하나를 그린다(가로) */
export function StringBar({ x, y, len, d, color, sw = 1.5 }: { x: number; y: number; len: number; d: StringDatum; color?: string; sw?: number }) {
  return <line x1={x} y1={y} x2={x + len} y2={y} stroke={color ?? C.string} strokeWidth={d.w * sw} strokeLinecap="round" />;
}

/** 손가락 이름 칩 */
export function FingerChip({ x, y, finger, w = 44, h = 20, size = 11 }: { x: number; y: number; finger: Finger; w?: number; h?: number; size?: number }) {
  return (
    <Chip x={x} y={y} w={w} h={h} tone={fingerText(finger)} fill={FINGER_COLOR[finger]} stroke="none" size={size}>
      {finger}
    </Chip>
  );
}

/** 현 번호별 손가락 묶음(1~4 장지, 5~8 식지, 9~12 모지) */
export const BANDS: readonly { finger: Finger; from: number; to: number }[] = [
  { finger: "장지", from: 1, to: 4 },
  { finger: "식지", from: 5, to: 8 },
  { finger: "모지", from: 9, to: 12 },
];

/** 위쪽(높은 음)이 위로 가는 12현 세로 사다리의 y 좌표 */
export const rungY = (n: number, top: number, step: number) => top + (12 - n) * step;

/* ───────── 카메라 ───────── */

export type CamBox = readonly [number, number, number, number];

/** 앱 전체 모습(runtime.ts FULL_VIEW와 같다) */
export const FULL_VIEW: CamBox = [36, 96, 978, 349];

/**
 * n현을 울릴 때 카메라가 비추는 범위.
 * runtime.ts의 focusBox와 같은 식이다(화면 폭 cssWidth = 390 기준).
 */
export function focusBox(n: number, cssWidth = 390): CamBox {
  const d = STRING_DATA[clamp(n, 1, 12) - 1];
  const contentX0 = Math.max(36, d.ax - 135);
  const contentX1 = 1014;
  const naturalWidth = contentX1 - contentX0 + 48;
  const scale = clamp(cssWidth / naturalWidth, 0.42, 0.95);
  const width = cssWidth / scale;
  const centerX = (contentX0 + contentX1) / 2;
  const x = clamp(centerX - width / 2, 12, Math.max(12, 1110 - width));
  const y = Math.max(96, d.y - 74);
  const bottom = Math.min(445, d.y + 154);
  return [x, y, width, bottom - y];
}

/** 무대의 한 구역(카메라 상자)만 잘라 보여 주는 칸. 상자 밖은 종이색. */
export function StageView({ id, x, y, w, h, box, hl, children }: { id: string; x: number; y: number; w: number; h: number; box: CamBox; hl?: Readonly<Record<number, string>>; children?: ReactNode }) {
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={box.join(" ")} preserveAspectRatio="xMidYMid meet" overflow="hidden">
      <rect x={box[0] - 600} y={box[1] - 600} width={box[2] + 1200} height={box[3] + 1200} fill={C.page} />
      <Stage id={id} x={148} y={100} w={860} sw={1.7} hl={hl}>
        {children}
      </Stage>
    </svg>
  );
}
