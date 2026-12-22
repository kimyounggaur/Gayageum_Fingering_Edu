import type { ReactNode } from "react";
import { Arrow, C, FONT, FigureDef, Num, Panel, RightHand, Stage, T } from "./kit";
import { CamMark, CloseupArt, CU_W } from "./closeupArt";
import { APP_W, AppScreen, MHeader, MInfo, MKeypad, MMinimap, MQuick, PAGE, PAPER } from "./mock";
import { Lines } from "./parts";

/**
 * 근접 보기(손끝을 가까이에서 보는 창)의 삽화. 8장에 세 장, 15장에 한 장이 들어간다.
 * 창 안의 그림은 closeupArt.tsx가 그린다.
 */

const closeupWindow: FigureDef = {
  id: "closeup-window",
  h: 424,
  title: "근접 보기 창 읽는 법",
  alt: "식지가 6현을 뜯는 순간을 가까이에서 본 근접 보기 창입니다. 1 왼쪽 위의 근접 보기 가위표를 누르면 창이 닫힙니다. 2 오른쪽 위에서 왼손과 오른손 가운데 볼 손을 고릅니다. 3 손끝의 이름표가 어느 손가락으로 몇 현을 뜯는지 알려 줍니다. 4 오른쪽 아래 단추를 누를 때마다 보는 방향이 관객 쪽, 엄지 쪽, 연주자 쪽으로 바뀝니다. 5 방금 뜯은 줄은 빨갛게 떨립니다. 6 화면을 끌면 돌려 볼 수 있고, 두 번 누르면 제자리로 돌아옵니다.",
  caption: "손가락 이름표와 빨간 줄을 함께 보면 ‘어느 손가락이 어느 줄을’ 뜯는지 바로 알 수 있어요.",
  draw: (fid) => {
    const x = 12;
    const y = 12;
    const k = 336 / CU_W;
    const mark = (px: number, py: number, n: number) => <Num x={x + px * k} y={y + py * k} n={n} r={9} />;
    return (
      <g>
        <CloseupArt id={fid} view="front" x={x} y={y} w={336} />
        {mark(108, 24, 1)}
        {mark(236, 24, 2)}
        {mark(140, 222, 3)}
        {mark(264, 246, 4)}
        {mark(338, 199, 5)}
        <g transform={`translate(${x + 40 * k} ${y + 238 * k})`}>
          <rect x={-10} y={-13} width={58} height={26} rx={13} fill="#FFFAF0" opacity={0.92} />
          <Arrow x1={20} y1={0} x2={6} y2={0} color={C.ink} w={1.8} head={6} />
          <Arrow x1={26} y1={0} x2={40} y2={0} color={C.ink} w={1.8} head={6} />
        </g>
        {mark(24, 238, 6)}
        {[
          "근접 보기 × — 창을 닫고 원래 무대로 돌아가요",
          "왼손·오른손 — 가까이 볼 손을 골라요",
          "이름표 — 지금 어느 손가락으로 몇 현을 뜯는지 알려 줘요",
          "보는 방향 — 누를 때마다 관객 쪽 → 엄지 쪽 → 연주자 쪽",
          "빨간 줄 — 방금 뜯은 줄이 떨리는 모습이에요",
          "화면을 끌면 돌려 볼 수 있고, 두 번 누르면 제자리로 와요",
        ].map((text, i) => (
          <g key={text}>
            <Num x={22} y={284 + i * 24} n={i + 1} r={8.5} />
            <T x={38} y={288 + i * 24} size={10.5} tone="mute" weight={650}>
              {text}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

const closeupAngles: FigureDef = {
  id: "closeup-angles",
  h: 424,
  title: "세 방향에서 보는 손",
  alt: "위에서 내려다본 가야금 그림에 카메라 세 대의 자리를 표시했습니다. 1번 관객 쪽 카메라는 악기 위쪽에서 손끝을 마주 보고, 2번 엄지 쪽 카메라는 오른손의 왼쪽 옆에서 보고, 3번 연주자 쪽 카메라는 손목 쪽에서 내려다봅니다. 아래에는 방향마다 보이는 모습이 있습니다. 관객 쪽은 손끝과 손톱이 정면으로 보여 어느 손가락이 어느 줄에 닿는지 보기 좋고, 엄지 쪽은 손가락이 굽는 모습이 옆에서 보여 당기는 방향과 깊이를 보기 좋고, 연주자 쪽은 내가 내려다보는 모습 그대로라 손 위치를 따라 하기 좋습니다.",
  caption: "같은 순간도 보는 방향에 따라 다르게 보여요. 궁금한 것에 맞춰 방향을 바꿔 보세요.",
  draw: (fid) => {
    const cards = [
      { view: "front", t: "관객 쪽", a: "손끝과 손톱이\n정면으로 보여요", b: "어느 손가락이 어느\n줄에 닿는지 볼 때" },
      { view: "side", t: "엄지 쪽", a: "손가락이 굽는 모습이\n옆에서 보여요", b: "당기는 방향과\n깊이를 볼 때" },
      { view: "player", t: "연주자 쪽", a: "내가 내려다보는\n모습 그대로예요", b: "손 위치를 보며\n따라 할 때" },
    ] as const;
    return (
      <g>
        <rect x={6} y={6} width={348} height={196} rx={12} fill={C.lb} />
        <Stage id={`${fid}-top`} x={14} y={48} w={332} sw={1.2} hl={{ 6: C.red }}>
          <RightHand n={6} finger="식지" contact id={`${fid}-top`} />
        </Stage>
        <T x={18} y={26} size={10.5} tone="onLb" weight={850}>
          위에서 내려다본 카메라 자리
        </T>
        <CamMark x={284} y={24} a={90} />
        <Num x={262} y={24} n={1} r={9} />
        <CamMark x={210} y={102} a={0} />
        <Num x={190} y={102} n={2} r={9} />
        <CamMark x={322} y={182} a={-104} />
        <Num x={300} y={184} n={3} r={9} />
        <T x={18} y={176} size={9.6} tone="onLb" weight={650} lh={1.4}>
          {"위쪽이 관객, 아래쪽이 연주자예요.\n왼손을 고르면 엄지 쪽은 반대편(오른쪽)에서 봐요."}
        </T>
        {cards.map((card, i) => {
          const x = 6 + i * 117;
          return (
            <g key={card.t}>
              <Panel x={x} y={212} w={114} h={204} r={11} />
              <Num x={x + 15} y={228} n={i + 1} r={8.5} />
              <T x={x + 29} y={232} size={11.2} weight={900}>
                {card.t}
              </T>
              <CloseupArt id={`${fid}-${card.view}`} view={card.view} x={x + 5} y={244} w={104} ui={false} names={false} />
              <T x={x + 57} y={340} size={9.8} weight={750} anchor="middle" lh={1.36}>
                {card.a}
              </T>
              <rect x={x + 6} y={366} width={102} height={42} rx={9} fill={C.greenTint} />
              <Lines x={x + 57} cy={387} lines={card.b.split("\n")} size={9.4} tone="onTintGreen" weight={800} anchor="middle" lh={1.4} />
            </g>
          );
        })}
      </g>
    );
  },
};

/** 둥근 테두리 밖으로 모서리가 나오지 않게 자른 작은 화면. (x, y)에 원본 vw×vh를 폭 w로 줄여 넣는다. */
function Screen({ id, x, y, w, vw, vh, r, children }: { id: string; x: number; y: number; w: number; vw: number; vh: number; r: number; children: ReactNode }) {
  const k = w / vw;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={vh * k} rx={r} />
        </clipPath>
      </defs>
      <rect x={x - 3} y={y - 3} width={w + 6} height={vh * k + 6} rx={r + 3} fill={C.ink} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>
      </g>
    </g>
  );
}

/** 폭 375, 높이 667 화면: 근접 창이 무대 자리를 통째로 쓴다. */
function ShortPhone({ id }: { id: string }) {
  return (
    <g>
      <rect x={0} y={0} width={APP_W} height={694} fill={PAPER} />
      <MMinimap active={6} cam={6} />
      <g transform="translate(0 84)">
        <CloseupArt id={`${id}-cover`} view="front" x={0} y={0} w={APP_W} h={302} />
      </g>
      <MInfo y={387} active={6} id={`${id}-info`} />
      <MQuick y={483} />
      <MKeypad y={542} active={6} />
      <MHeader bookLabel={false} />
    </g>
  );
}

/** 1280×800 화면의 배치만 그린 모형(글자는 줄인다). */
function WideScreen({ id }: { id: string }) {
  const keys = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
  return (
    <g>
      <rect x={0} y={0} width={1280} height={800} fill={PAPER} />
      <rect x={16} y={12} width={36} height={36} rx={10} fill={C.red} />
      <rect x={64} y={18} width={150} height={24} rx={6} fill={C.ink} opacity={0.75} />
      <rect x={0} y={52} width={1280} height={32} fill="#F6EDDE" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={190} x2={1160} y1={59 + i * 4.6} y2={59 + i * 4.6} stroke={i === 2 ? C.red : "#8D7757"} strokeWidth={i === 2 ? 4 : 1.6} />
      ))}
      <rect x={0} y={84} width={1280} height={424} fill={PAGE} />
      <Stage id={`${id}-wide`} x={24} y={166} w={770} sw={1.2} hl={{ 6: C.red }}>
        <RightHand n={6} finger="식지" id={`${id}-wide`} />
      </Stage>
      <CloseupArt id={`${id}-side`} view="front" x={822} y={94} w={446} h={404} ui={false} names={false} />
      <line x1={0} x2={1280} y1={508} y2={508} stroke={C.grid} strokeWidth={3} />
      <text x={20} y={562} fontSize={44} fontWeight={900} fill={C.ink} fontFamily={FONT}>
        도
      </text>
      <rect x={0} y={640} width={1280} height={160} fill="#F7EFDF" />
      {keys.map((n, i) => (
        <rect key={n} x={12 + (i % 6) * 211} y={650 + Math.floor(i / 6) * 74} width={201} height={64} rx={12} fill="#FFFAF0" stroke={n === 6 ? C.red : C.grid} strokeWidth={n === 6 ? 7 : 3} />
      ))}
    </g>
  );
}

const closeupLayouts: FigureDef = {
  id: "closeup-layouts",
  h: 344,
  title: "화면 모양마다 창이 열리는 자리",
  alt: "근접 보기 창이 놓이는 자리를 화면 모양별로 비교했습니다. 세로로 긴 화면에서는 악기가 위로 올라가고 그 아래에 창이 처음부터 열려 있습니다. 짧은 세로 화면에서는 근접 보기 단추를 누르면 무대 자리에 창이 열립니다. 가로로 넓은 화면에서는 단추를 누르면 악기 오른쪽 옆에 창이 열립니다. 창을 열고 닫은 것과 고른 손·방향은 이 기기에 기억됩니다.",
  caption: "빈자리가 넉넉한 화면에서만 처음부터 열려 있어요. 다른 화면에서는 [근접 보기] 단추를 눌러 열어요.",
  draw: (fid) => {
    const k = 0.23;
    const columns = [
      { x: 54, t: "세로로 긴 화면", b: ["처음부터 열려 있어요.", "악기는 위, 창은 아래"] },
      { x: 156, t: "짧은 세로 화면", b: ["단추를 누르면", "무대 자리에 열려요"] },
      { x: 279, t: "가로로 넓은 화면", b: ["단추를 누르면", "악기 옆에 열려요"] },
    ];
    return (
      <g>
        <Screen id={`${fid}-a`} x={10} y={16} w={APP_W * k} vw={APP_W} vh={844} r={9}>
          <AppScreen id={`${fid}-tall`} active={6} closeup="stack" />
        </Screen>
        <Screen id={`${fid}-b`} x={111} y={50} w={APP_W * k} vw={APP_W} vh={694} r={9}>
          <ShortPhone id={fid} />
        </Screen>
        <Screen id={`${fid}-c`} x={212} y={72} w={135} vw={1280} vh={800} r={5}>
          <WideScreen id={fid} />
        </Screen>
        <path d="M258 164 L302 164 L308 176 H252 Z" fill={C.ink} opacity={0.8} />
        {columns.map((column) => (
          <g key={column.t}>
            <T x={column.x} y={234} size={10.6} weight={900} anchor="middle">
              {column.t}
            </T>
            <Lines x={column.x} cy={256} lines={column.b} size={9.4} tone="mute" weight={650} anchor="middle" lh={1.42} />
          </g>
        ))}
        <rect x={10} y={284} width={340} height={50} rx={11} fill={C.greenTint} />
        <Lines x={22} cy={309} lines={["창을 열고 닫은 것, 고른 손과 방향은 이 기기에 기억돼요.", "입체 손을 쓸 수 없는 기기에서는 단추와 창이 나오지 않아요."]} size={9.8} tone="onTintGreen" weight={750} lh={1.5} />
      </g>
    );
  },
};

const closeupLeft: FigureDef = {
  id: "closeup-left",
  h: 304,
  title: "근접 보기로 보는 왼손",
  alt: "근접 보기에서 왼손을 고른 모습입니다. 안족 왼쪽 자리에서 식지·장지·무명지가 6현을 누르고, 빨간 줄이 손가락 밑에서 내려앉아 있습니다. 점선은 누르기 전 줄이 있던 자리입니다. 보는 순서는 첫째 요성 단추를 켜고, 둘째 근접 보기에서 왼손을 고르고, 셋째 건반을 누르는 것입니다. 줄이 내려앉은 만큼 팽팽해져 음이 올라가고, 누른 손을 흔들면 요성이 됩니다.",
  caption: "깊이 누를수록 줄이 팽팽해져 음이 더 올라가요. 누른 채 흔들면 요성(농현)이 돼요.",
  draw: (fid) => {
    const steps = ["요성 단추를\n켜요", "근접 보기에서\n왼손을 골라요", "건반을\n눌러요"];
    return (
      <g>
        <CloseupArt id={fid} view="left" x={12} y={12} w={226} />
        {steps.map((text, i) => (
          <g key={text}>
            <Panel x={248} y={12 + i * 57} w={102} h={50} r={10} fill={C.lb} stroke="none" />
            <Num x={262} y={37 + i * 57} n={i + 1} r={8.5} />
            <Lines x={275} cy={37 + i * 57} lines={text.split("\n")} size={9.8} tone="onLb" weight={800} lh={1.35} />
          </g>
        ))}
        <rect x={10} y={194} width={340} height={102} rx={11} fill={C.cream} stroke={C.grid} />
        <line x1={24} y1={214} x2={56} y2={214} stroke={C.muted} strokeWidth={2} strokeDasharray="4 4" />
        <T x={66} y={218} size={10.2} tone="mute" weight={700}>
          누르기 전 줄의 자리
        </T>
        <path d="M24 234 L36 241 L46 240 L56 234" fill="none" stroke={C.red} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
        <T x={66} y={241} size={10.2} tone="mute" weight={700}>
          손가락 밑에서 내려앉아 팽팽해진 줄
        </T>
        <Arrow x1={40} y1={272} x2={40} y2={256} color={C.green} w={2.2} head={7} />
        <T x={66} y={264} size={10.2} tone="green" weight={850}>
          팽팽해진 만큼 음이 올라가요
        </T>
        <path d="M24 284 q 4 -8 8 0 t 8 0 t 8 0 t 8 0" fill="none" stroke={C.green} strokeWidth={2.2} strokeLinecap="round" />
        <T x={66} y={287} size={10.2} tone="green" weight={850}>
          누른 채 흔들면 음이 오르내려 요성이 돼요
        </T>
      </g>
    );
  },
};

export const figsJ: FigureDef[] = [closeupWindow, closeupAngles, closeupLayouts, closeupLeft];
