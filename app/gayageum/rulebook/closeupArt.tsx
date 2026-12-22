import type { ReactNode } from "react";
import { FINGER_COLOR, type Finger } from "../../data";
import { C, FONT, RightHand, Stage } from "./kit";

/**
 * 근접 보기 창을 설명하는 삽화 부품. 좌표는 앱의 근접 창(세로 390×844 화면에서 366×270 px)과 같다.
 * 실제 창은 3D지만 여기서는 무엇이 어디에 보이는지만 알 수 있게 단순한 선 그림으로 그린다.
 */

export const CU_W = 366;
export const CU_H = 270;
const BACK = "#E6D8BD";
const STRING = "#F6EED9";
const NAIL = "#F8E4DA";

export type CloseupView = "front" | "side" | "player" | "left";

/** 뿌리 → 손끝 한 줄로 그린 손가락. */
function Limb({ d, w, wrinkle, children }: { d: string; w: number; wrinkle?: readonly [number, number, number]; children?: ReactNode }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={C.skinDk} strokeWidth={w + 2.8} />
      <path d={d} stroke={C.skin} strokeWidth={w} />
      <path d={d} stroke="#FBE6D0" strokeWidth={w * 0.3} opacity={0.7} transform={`translate(${-w * 0.17} ${-w * 0.06})`} />
      {wrinkle && (
        <g transform={`translate(${wrinkle[0]} ${wrinkle[1]}) rotate(${wrinkle[2]})`} stroke={C.skinDk} strokeWidth={1.3}>
          {[-6, 0, 6].map((y) => (
            <path key={y} d={`M${-w * 0.27} ${y - 1} Q0 ${y + 3} ${w * 0.27} ${y - 1}`} />
          ))}
        </g>
      )}
      {children}
    </g>
  );
}

function Nail({ x, y, a, w = 22, h = 22 }: { x: number; y: number; a: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.42} fill={NAIL} stroke={C.skinDk} strokeWidth={1.3} />
      <path d={`M${-w * 0.26} ${h * 0.3} Q0 ${h * 0.46} ${w * 0.26} ${h * 0.3}`} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

/** 꼰 줄 하나. 뜯은 줄은 빨갛게, 떨리는 모습은 옅은 겹선으로 그린다. */
function Cord({ d, w = 4, hot = false, blur }: { d: string; w?: number; hot?: boolean; blur?: readonly string[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#3F2B15" strokeOpacity={0.2} strokeWidth={w} transform="translate(3 7)" />
      {blur?.map((path) => (
        <path key={path} d={path} stroke={C.red} strokeOpacity={0.3} strokeWidth={w * 0.8} />
      ))}
      <path d={d} stroke={hot ? C.red : STRING} strokeWidth={w} />
      <path d={d} stroke={hot ? "#C96A5A" : "#C9BB97"} strokeWidth={w * 0.62} strokeDasharray={`${w * 0.42} ${w * 1.15}`} strokeLinecap="butt" />
    </g>
  );
}

function Grain({ lines }: { lines: readonly string[] }) {
  return (
    <g fill="none" stroke={C.wood} strokeWidth={1.4} opacity={0.32}>
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

const slope = (y: number, k: number) => `M-8 ${y - k * 0.02} L374 ${y + k}`;

/** 오른손, 관객 쪽: 손끝과 손톱이 정면으로 보인다. */
function FrontArt() {
  const ys = [16, 40, 66, 94, 125, 159, 196, 236];
  return (
    <g>
      <path d="M0 0 H300 L366 30 V270 H0 Z" fill={C.woodMd} />
      <Grain lines={[30, 84, 112, 178, 216, 252].map((y) => slope(y, 74))} />
      <path d="M-14 116 L46 -14" stroke={C.bongmi} strokeWidth={17} strokeLinecap="round" />
      {ys.map((y, i) => (
        <Cord key={y} d={slope(y, 66 + i * 3)} w={3 + i * 0.32} hot={i === 4} blur={i === 4 ? [slope(y - 5, 80), slope(y + 5, 80)] : undefined} />
      ))}
      <path d="M52 -20 H336 Q306 22 246 30 Q150 46 74 18 Z" fill={C.skin} stroke={C.skinDk} strokeWidth={1.4} />
      <Limb d="M92 -10 C86 44 64 92 50 142" w={38} wrinkle={[76, 58, 16]} />
      <Nail x={47} y={150} a={17} w={21} />
      <Limb d="M140 -10 C134 54 114 112 102 166" w={40} wrinkle={[127, 72, 14]} />
      <Nail x={100} y={174} a={13} />
      <Limb d="M200 -10 C204 54 194 116 190 178" w={42} wrinkle={[200, 74, 3]} />
      <Nail x={190} y={187} a={3} w={23} />
      <Limb d="M288 -10 C324 20 344 62 349 112" w={42} wrinkle={[334, 46, -30]} />
      <Nail x={352} y={118} a={-8} w={18} h={26} />
    </g>
  );
}

/** 오른손, 엄지 쪽: 손가락이 굽는 모습과 줄을 당기는 방향이 보인다. */
function SideArt() {
  const tops = [20, 62, 104, 146, 188, 230, 272, 314, 352];
  return (
    <g>
      <path d="M0 84 L366 66 V100 L0 120 Z" fill={C.head} />
      <path d="M0 116 L366 98 V270 H0 Z" fill={C.woodMd} />
      <Grain lines={[-60, 6, 76, 158, 246, 330, 420].map((x, i) => `M${10 + i * 52} 118 L${x} 280`)} />
      <path d="M-10 113 L376 94" stroke={C.brown} strokeWidth={18} strokeLinecap="round" />
      {tops.map((x, i) => (
        <Cord key={x} d={`M${x} ${106 - i * 2.2} L${x * 1.62 - 78} 282`} w={4.6 - i * 0.26} hot={i === 3} blur={i === 3 ? [`M${x} 99 Q${x + 18} 200 ${x * 1.62 - 78} 282`] : undefined} />
      ))}
      <path d="M210 -20 C262 8 300 40 312 78 C330 100 352 96 380 84 V-20 Z" fill={C.skin} stroke={C.skinDk} strokeWidth={1.4} />
      <Limb d="M262 14 C190 0 104 28 78 88 C68 112 64 126 64 140" w={38} wrinkle={[100, 58, 40]} />
      <Limb d="M306 40 C246 14 176 34 154 92 C146 118 146 142 152 168" w={42} wrinkle={[176, 58, 42]} />
      <Limb d="M352 70 C356 120 330 158 302 184" w={46} wrinkle={[349, 118, -22]} />
      <Nail x={300} y={188} a={42} w={27} h={29} />
    </g>
  );
}

/** 오른손, 연주자 쪽: 전체 보기와 좌우가 같다. 무대 그림을 그대로 확대해 쓴다. */
function PlayerArt({ id, finger = "식지", n = 6 }: { id: string; finger?: Finger; n?: number }) {
  return (
    <g transform="rotate(-6 183 135)">
      <rect x={-40} y={-40} width={446} height={350} fill={C.woodMd} />
      <g transform="translate(-1408 -300) scale(1.82)">
        <Stage id={`${id}-cu`} x={148} y={100} w={860} sw={0.9} hl={{ [n]: C.red }}>
          <RightHand n={n} finger={finger} contact id={`${id}-cu`} />
        </Stage>
      </g>
    </g>
  );
}

/** 왼손, 관객 쪽: 안족 옆에서 세 손가락이 줄을 눌러 줄이 내려앉는다. */
function LeftArt() {
  const up = (y: number, k: number) => `M-8 ${y} L374 ${y - k}`;
  return (
    <g>
      <path d="M0 74 L366 20 V270 H0 Z" fill={C.woodMd} />
      <Grain lines={[110, 150, 188, 236, 262].map((y) => up(y, 72))} />
      {[94, 122, 154].map((y, i) => (
        <Cord key={y} d={up(y, 58 + i * 6)} w={3.2 + i * 0.3} />
      ))}
      {/* 누르지 않았을 때의 줄 자리 */}
      <path d="M-8 190 L374 122" stroke={C.muted} strokeWidth={1.6} strokeDasharray="4 5" fill="none" />
      <path d="M8 262 L20 192 H36 L58 262 H44 L30 214 L22 262 Z" fill={C.ahn} stroke={C.brown} strokeWidth={1.4} />
      <Cord d="M-8 192 L28 189 L128 204 L190 198 L252 178 L374 122" w={4.6} hot />
      <path d="M52 -20 H300 Q280 26 214 34 Q130 40 60 12 Z" fill={C.skin} stroke={C.skinDk} strokeWidth={1.4} />
      <Limb d="M66 -10 C34 14 14 52 10 88" w={38} />
      <Limb d="M118 -10 C122 56 124 122 128 178" w={40} wrinkle={[122, 78, 0]} />
      <Nail x={129} y={187} a={-2} />
      <Limb d="M182 -10 C190 54 190 118 190 172" w={40} wrinkle={[189, 74, -2]} />
      <Nail x={190} y={181} a={0} />
      <Limb d="M238 -10 C256 46 256 102 252 152" w={38} wrinkle={[254, 62, -6]} />
      <Nail x={251} y={161} a={4} w={21} />
      <path d="M150 272 L162 226 H176 L194 272 H182 L170 240 L163 272 Z" fill={C.ahn} stroke={C.brown} strokeWidth={1.4} />
      <Cord d="M-8 240 L374 168" w={4.8} />
    </g>
  );
}

function Pill({ x, y, w, h = 32, children, fill = "#FBF6EB", stroke = C.gridDk, color = C.ink, size = 12 }: { x: number; y: number; w: number; h?: number; children: string; fill?: string; stroke?: string; color?: string; size?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.2} />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} fontSize={size} fontWeight={800} fill={color} textAnchor="middle" fontFamily={FONT}>
        {children}
      </text>
    </g>
  );
}

/** 손끝 이름표 */
function Name({ x, y, color, text, main = false }: { x: number; y: number; color: string; text: string; main?: boolean }) {
  const w = main ? 106 : 22 + text.length * 11.5;
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={23} rx={11.5} fill="#FFFAF0" stroke={main ? color : C.grid} strokeWidth={main ? 2.2 : 1} />
      <circle cx={x - w / 2 + 12} cy={y + 11.5} r={4} fill={color} />
      <text x={x - w / 2 + 20} y={y + 15.6} fontSize={11.5} fontWeight={800} fill={C.ink} fontFamily={FONT}>
        {text}
      </text>
    </g>
  );
}

const NAMES: Record<CloseupView, readonly { x: number; y: number; finger?: Finger; text: string; main?: boolean }[]> = {
  front: [
    { x: 92, y: 198, finger: "장지", text: "장지" },
    { x: 206, y: 210, finger: "식지", text: "식지로 6현 뜯기", main: true },
    { x: 332, y: 142, finger: "모지", text: "모지" },
  ],
  side: [
    { x: 44, y: 164, finger: "장지", text: "장지" },
    { x: 126, y: 198, finger: "식지", text: "식지로 6현 뜯기", main: true },
    { x: 262, y: 214, finger: "모지", text: "모지" },
  ],
  player: [],
  left: [
    { x: 112, y: 208, text: "식지" },
    { x: 192, y: 204, text: "장지" },
    { x: 278, y: 180, text: "무명지" },
  ],
};
const ANGLE_TEXT: Record<CloseupView, string> = { front: "관객 쪽", side: "엄지 쪽", player: "연주자 쪽", left: "관객 쪽" };

/**
 * 근접 창 하나. (x, y)에 폭 w로 줄여 그린다(높이 = w × 270/366, h를 주면 그만큼만 보인다).
 * ui가 true면 창 안의 단추를, names가 true면 손끝 이름표를 함께 그린다.
 */
export function CloseupArt({ id, view, x, y, w, h, ui = true, names = true, children }: { id: string; view: CloseupView; x: number; y: number; w: number; h?: number; ui?: boolean; names?: boolean; children?: ReactNode }) {
  const k = w / CU_W;
  const tall = h ? h / k : CU_H;
  const top = (tall - CU_H) / 2;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={0} y={0} width={CU_W} height={tall} rx={14} />
        </clipPath>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={0} y={0} width={CU_W} height={tall} fill={BACK} />
          <g transform={`translate(0 ${top})`}>
            {top > 0 && view !== "player" && <rect x={0} y={CU_H - 2} width={CU_W} height={top + 4} fill={C.woodMd} />}
            {view === "front" && <FrontArt />}
            {view === "side" && <SideArt />}
            {view === "player" && <PlayerArt id={id} />}
            {view === "left" && <LeftArt />}
            {names && NAMES[view].map((name) => <Name key={name.text} x={name.x} y={name.y} color={name.finger ? FINGER_COLOR[name.finger] : C.green} text={name.text} main={name.main} />)}
            {children}
          </g>
          {ui && (
            <g>
              <Pill x={8} y={8} w={88}>
                {"근접 보기 ×"}
              </Pill>
              <rect x={248} y={8} width={110} height={32} rx={16} fill="#FBF6EB" stroke={C.gridDk} strokeWidth={1.2} />
              {(["왼손", "오른손"] as const).map((text, i) => {
                const on = (view === "left") === (i === 0);
                return (
                  <g key={text}>
                    {on && <rect x={i === 0 ? 251 : 299} y={11} width={i === 0 ? 47 : 56} height={26} rx={13} fill={C.red} />}
                    <text x={i === 0 ? 274.5 : 327} y={28.4} fontSize={12} fontWeight={800} fill={on ? "#FFFFFF" : C.ink} textAnchor="middle" fontFamily={FONT}>
                      {text}
                    </text>
                  </g>
                );
              })}
              <Pill x={276} y={tall - 40} w={82}>
                {`↻ ${ANGLE_TEXT[view]}`}
              </Pill>
            </g>
          )}
        </g>
        <rect x={0} y={0} width={CU_W} height={tall} rx={14} fill="none" stroke={C.gridDk} strokeWidth={1.6} />
      </g>
    </g>
  );
}

/** 카메라 모양 표시(번호와 함께 쓴다). a = 바라보는 방향(도, 0 = 오른쪽). */
export function CamMark({ x, y, a, color = C.ink, r = 11 }: { x: number; y: number; a: number; color?: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d={`M${r * 0.6} 0 L${r * 2.6} ${-r * 1.05} L${r * 2.6} ${r * 1.05} Z`} fill={color} opacity={0.2} />
      <rect x={-r * 0.85} y={-r * 0.62} width={r * 1.35} height={r * 1.24} rx={r * 0.3} fill={color} />
      <path d={`M${r * 0.5} 0 L${r * 1.05} ${-r * 0.5} V${r * 0.5} Z`} fill={color} />
    </g>
  );
}
