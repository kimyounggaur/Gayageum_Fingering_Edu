import { FINGER_COLOR, STRING_DATA } from "../../data";
import { Arrow, C, FONT, FigureDef, Leader, Num, Panel, Stage, T, TONES, stageMap } from "./kit";

/** 굵은 이름 + 옅은 설명이 한 줄로 이어지는 범례 줄 */
export const LegendLine = ({ x, y, title, body, size = 10.5 }: { x: number; y: number; title: string; body: string; size?: number }) => (
  <text x={x} y={y} fontSize={size} fontFamily={FONT}>
    <tspan fontWeight={850} fill={TONES.ink.fg}>
      {title}
    </tspan>
    <tspan dx={6} fontWeight={500} fill={TONES.mute.fg}>
      {body}
    </tspan>
  </text>
);

const bandBg = (finger: "장지" | "식지" | "모지") => (finger === "장지" ? C.greenTint : finger === "식지" ? C.redTint : C.goldTint);

/* ════════ 12장 · 악기의 생김새 ════════ */

const partsOverview: FigureDef = {
  id: "parts-overview",
  h: 404,
  title: "가야금의 각 부분",
  alt: "앱 화면의 가야금 그림에 일곱 가지 부위 이름을 번호로 표시했습니다. 몸통(울림통), 열두 줄, 줄을 받치는 안족, 줄을 올려 두는 현침, 줄을 매는 부들, 한쪽 끝의 봉미, 현침이 붙은 쪽 끝인 좌단입니다.",
  caption: "앱 화면의 악기 그림에 이름을 붙였어요. 번호는 아래 설명과 같아요.",
  draw: (fid) => {
    const SX = 12;
    const SY = 74;
    const W = 336;
    const m = stageMap(SX, SY, W);
    const P = (sx: number, sy: number): [number, number] => [m.px(sx), m.py(sy)];
    const top = 46;
    const bot = SY + m.h + 34;
    const [bx, by] = P(560, 104);
    const [sx, sy] = P(800, 122);
    const [rx, ry] = P(980, 150);
    const [ax, ay] = P(688, 342);
    const [hx, hy] = P(940, 346);
    const [ux, uy] = P(191, 337);
    const [px_, py_] = P(166, 300);
    const parts: readonly [number, string, string][] = [
      [1, "몸통(울림통)", "소리를 울려 주는 긴 나무통"],
      [2, "줄(현)", "열두 줄. 줄마다 굵기와 음이 달라요"],
      [3, "안족(雁足)", "줄을 받치는 이동식 받침(기러기발)"],
      [4, "현침(絃枕)", "줄을 올려 두는 대. 좌단 쪽에 붙어 있어요"],
      [5, "부들", "줄을 몸통에 매어 고정하는 무명 끈"],
      [6, "봉미(鳳尾)", "산조 가야금에서 현침 반대편 끝"],
      [7, "좌단(左端)", "현침이 있는 쪽의 끝 부분"],
    ];
    return (
      <g>
        <Stage id={fid} x={SX} y={SY} w={W} sw={1.6} />
        {/* 위쪽 표지 */}
        <Num x={bx} y={top} n={1} r={9} />
        <Leader d={`M${bx} ${top + 9} V${by - 2}`} />
        <Num x={sx} y={top} n={2} r={9} />
        <Leader d={`M${sx} ${top + 9} V${sy - 1}`} />
        <Num x={rx + 4} y={top} n={7} r={9} />
        <Leader d={`M${rx + 4} ${top + 9} V${ry - 2}`} />
        {/* 아래쪽 표지 */}
        <Num x={px_} y={bot} n={6} r={9} />
        <Leader d={`M${px_} ${bot - 9} V${py_ + 2}`} />
        <Num x={ux + 20} y={bot} n={5} r={9} />
        <Leader d={`M${ux + 20} ${bot - 9} L${ux + 1} ${uy + 2}`} />
        <Num x={ax} y={bot} n={3} r={9} />
        <Leader d={`M${ax} ${bot - 9} V${ay + 2}`} />
        <Num x={hx} y={bot} n={4} r={9} />
        <Leader d={`M${hx} ${bot - 9} V${hy + 2}`} />
        <T x={14} y={24} size={11.5} weight={850}>
          산조 가야금을 위에서 본 모습
        </T>
        {parts.map(([n, name, desc], i) => (
          <g key={n}>
            <Num x={22} y={SY + m.h + 70 + i * 23} n={n} r={8.5} />
            <LegendLine x={38} y={SY + m.h + 74 + i * 23} title={name} body={desc} />
          </g>
        ))}
      </g>
    );
  },
};

const anjokDiagonal: FigureDef = {
  id: "anjok-diagonal",
  h: 332,
  title: "안족이 늘어선 모양",
  alt: "열두 개의 안족이 비스듬한 계단 모양으로 늘어서 있습니다. 1현의 안족은 현침에서 멀어 소리 나는 줄이 길고, 12현의 안족은 현침에 가까워 소리 나는 줄이 짧습니다.",
  caption: "안족에서 현침까지가 소리를 내는 줄이에요. 낮은 줄은 길고, 높은 줄은 짧아요.",
  draw: (fid) => {
    const SX = 12;
    const SY = 70;
    const W = 336;
    const m = stageMap(SX, SY, W);
    const x1 = m.px(292);
    const x12 = m.px(688);
    const xe = m.px(936);
    const y1 = m.py(122);
    const y12 = m.py(337.6);
    const dimTop = SY - 14;
    const dimBot = SY + m.h + 16;
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          안족이 만드는 비스듬한 줄
        </T>
        <Stage id={fid} x={SX} y={SY} w={W} sw={1.6} />
        <line x1={x1} y1={m.py(117.5)} x2={x12} y2={m.py(333)} stroke={C.red} strokeWidth={1.5} strokeDasharray="4 3" />
        {/* 1현: 안족 ~ 현침 */}
        <Leader d={`M${x1} ${y1 - 3} V${dimTop}`} />
        <Leader d={`M${xe} ${y1 - 3} V${dimTop}`} />
        <Arrow x1={x1 + 2} y1={dimTop} x2={xe - 2} y2={dimTop} color={C.green} w={1.6} head={6} />
        <Arrow x1={xe - 2} y1={dimTop} x2={x1 + 2} y2={dimTop} color={C.green} w={1.6} head={6} />
        <T x={(x1 + xe) / 2} y={dimTop - 5} size={10.5} tone="green" weight={850} anchor="middle">
          1현 — 소리 나는 줄이 길어요
        </T>
        {/* 12현 */}
        <Leader d={`M${x12} ${y12 + 3} V${dimBot}`} />
        <Leader d={`M${xe} ${y12 + 3} V${dimBot}`} />
        <Arrow x1={x12 + 2} y1={dimBot} x2={xe - 2} y2={dimBot} color={C.red} w={1.6} head={6} />
        <Arrow x1={xe - 2} y1={dimBot} x2={x12 + 2} y2={dimBot} color={C.red} w={1.6} head={6} />
        <T x={(x12 + xe) / 2} y={dimBot + 15} size={10.5} tone="red" weight={850} anchor="middle">
          12현 — 짧아요
        </T>
        <Num x={22} y={SY + m.h + 70} n={1} r={8.5} />
        <T x={38} y={SY + m.h + 74} size={10.5} tone="mute" weight={600}>
          안족은 비스듬한 계단 모양으로 놓여요(빨간 점선).
        </T>
        <Num x={22} y={SY + m.h + 94} n={2} r={8.5} />
        <T x={38} y={SY + m.h + 98} size={10.5} tone="mute" weight={600}>
          안족에서 현침까지가 소리를 내요. 짧을수록 높은 소리예요.
        </T>
        <Num x={22} y={SY + m.h + 118} n={3} r={8.5} />
        <T x={38} y={SY + m.h + 122} size={10.5} tone="mute" weight={600}>
          {"진짜 가야금은 안족을 옮겨 음을 맞춰요(조율).\n앱 그림의 안족은 움직이지 않아요."}
        </T>
      </g>
    );
  },
};

const stringPath: FigureDef = {
  id: "string-path",
  h: 262,
  title: "줄이 지나가는 길(옆에서 본 모습)",
  alt: "줄 하나를 옆에서 본 단면도입니다. 줄은 몸통 위에서 부들에 매이고, 안족 위를 지나, 현침에 얹힙니다. 왼쪽 구간은 안족과 부들 사이로 왼손이 줄을 눌러 음을 꾸미는 자리이고, 오른쪽 구간은 안족에서 현침까지 소리가 나는 길이이며 오른손은 현침 가까이에서 줄을 뜯습니다.",
  caption: "줄 하나를 옆에서 본 단순한 그림이에요(축척 아님). 왼쪽은 왼손 자리, 오른쪽은 오른손 자리예요.",
  draw: () => {
    const BODYY = 150;
    const ahn = 132;
    const hyun = 300;
    const bud = 36;
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          줄 하나를 옆에서 본 모습
        </T>
        {/* 몸통 */}
        <rect x={24} y={BODYY} width={296} height={22} rx={5} fill={C.woodLt} stroke={C.wood} strokeWidth={1.4} />
        <rect x={24} y={BODYY} width={20} height={22} rx={5} fill={C.bongmi} />
        <rect x={hyun - 6} y={BODYY - 11} width={12} height={11} rx={3} fill={C.bongmi} stroke={C.brown} strokeWidth={0.9} />
        {/* 안족 */}
        <path d={`M${ahn - 11} ${BODYY} L${ahn} ${BODYY - 24} L${ahn + 11} ${BODYY} Z`} fill={C.ahn} stroke={C.brown} strokeWidth={1} />
        {/* 줄 */}
        <path d={`M${bud} ${BODYY - 1} L${ahn} ${BODYY - 24} L${hyun} ${BODYY - 11}`} fill="none" stroke={C.string} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={bud} cy={BODYY - 1} r={3.4} fill="#6E5335" />
        {/* 왼손: 누른 줄 */}
        <path d={`M${ahn} ${BODYY - 24} L${82} ${BODYY - 8} L${bud} ${BODYY - 1}`} fill="none" stroke={C.green} strokeWidth={2} strokeDasharray="4 3" />
        <circle cx={82} cy={BODYY - 20} r={8.5} fill={C.skin} stroke={C.skinDk} />
        <Arrow x1={82} y1={BODYY - 44} x2={82} y2={BODYY - 31} color={C.green} w={1.8} head={6} />
        {/* 오른손: 뜯기 */}
        <circle cx={270} cy={BODYY - 24} r={8.5} fill={C.skin} stroke={C.skinDk} />
        <Arrow x1={270} y1={BODYY - 52} x2={270} y2={BODYY - 36} color={C.red} w={1.8} head={6} />
        {/* 이름표 */}
        <T x={bud} y={BODYY + 40} size={10} tone="mute" weight={700} anchor="middle">
          부들
        </T>
        <T x={ahn} y={BODYY + 40} size={10} tone="mute" weight={700} anchor="middle">
          안족
        </T>
        <T x={hyun} y={BODYY + 40} size={10} tone="mute" weight={700} anchor="middle">
          현침
        </T>
        {/* 구간 표시 */}
        <Arrow x1={ahn - 4} y1={BODYY + 56} x2={bud + 2} y2={BODYY + 56} color={C.green} w={1.6} head={6} />
        <T x={(ahn + bud) / 2} y={BODYY + 76} size={10.5} tone="green" weight={850} anchor="middle">
          왼손 자리
        </T>
        <T x={(ahn + bud) / 2} y={BODYY + 91} size={9.5} tone="mute" weight={600} anchor="middle">
          눌러서 꾸며요
        </T>
        <Arrow x1={ahn + 4} y1={BODYY + 56} x2={hyun - 2} y2={BODYY + 56} color={C.red} w={1.6} head={6} />
        <T x={(ahn + hyun) / 2} y={BODYY + 76} size={10.5} tone="red" weight={850} anchor="middle">
          소리가 나는 길이 · 오른손 자리
        </T>
        <T x={(ahn + hyun) / 2} y={BODYY + 91} size={9.5} tone="mute" weight={600} anchor="middle">
          현침 가까이에서 뜯어요
        </T>
      </g>
    );
  },
};

const pungryuVsSanjo: FigureDef = {
  id: "pungryu-vs-sanjo",
  h: 310,
  title: "풍류 가야금과 산조 가야금",
  alt: "같은 비율로 그린 두 가야금의 크기 비교입니다. 풍류(정악) 가야금은 길이 약 160센티미터, 너비 약 30센티미터이고, 산조 가야금은 길이 약 144센티미터, 너비 약 20센티미터로 더 작고 가늡니다. 풍류 가야금은 줄을 매는 끝을 양이두, 산조 가야금은 같은 쪽 끝을 봉미라 부릅니다.",
  caption: "크기를 같은 비율로 그렸어요. 이 앱의 가야금은 산조 가야금의 이름(봉미)을 따르고, 화면에 맞게 짧고 통통하게 그렸어요.",
  draw: () => {
    const k = 1.7;
    const bodies = [
      { y: 54, len: 160, wid: 30, name: "풍류(정악) 가야금", dim: "길이 약 160cm · 너비 약 30cm", end: "양이두", endNote: "부들을 매는 끝", color: C.woodLt },
      { y: 196, len: 144, wid: 20, name: "산조 가야금 (앱의 이름 기준)", dim: "길이 약 144cm · 너비 약 20cm", end: "봉미", endNote: "현침 반대편 끝", color: C.woodLt },
    ];
    return (
      <g>
        {bodies.map((b, bi) => {
          const x = 36;
          const w = b.len * k;
          const h = b.wid * k;
          return (
            <g key={b.name}>
              <T x={14} y={b.y - 22} size={11.5} weight={850}>
                {b.name}
              </T>
              <T x={14} y={b.y - 8} size={10} tone="mute" weight={600}>
                {b.dim}
              </T>
              <rect x={x} y={b.y} width={w} height={h} rx={h * 0.16} fill={b.color} stroke={C.wood} strokeWidth={1.5} />
              <rect x={x} y={b.y} width={h * 0.55} height={h} rx={h * 0.16} fill={bi === 1 ? C.bongmi : C.head} opacity={0.95} />
              <rect x={x + w - h * 0.35} y={b.y} width={h * 0.35} height={h} rx={h * 0.12} fill={C.head} />
              {bi === 0 && (
                <g>
                  <ellipse cx={x - 3} cy={b.y + h * 0.2} rx={5} ry={7} fill={C.head} stroke={C.wood} strokeWidth={1.2} />
                  <ellipse cx={x - 3} cy={b.y + h * 0.8} rx={5} ry={7} fill={C.head} stroke={C.wood} strokeWidth={1.2} />
                </g>
              )}
              {Array.from({ length: 12 }, (_, i) => {
                const yy = b.y + h * 0.1 + (h * 0.8 * i) / 11;
                const ax = x + w * 0.22 + (w * 0.36 * i) / 11;
                return (
                  <g key={i}>
                    <line x1={x + h * 0.55} y1={yy} x2={x + w - h * 0.35} y2={yy} stroke={C.string} strokeWidth={0.7 + (11 - i) * 0.06} />
                    <path d={`M${ax - 2.6} ${yy + 3.4} L${ax} ${yy - 1} L${ax + 2.6} ${yy + 3.4} Z`} fill={C.ahn} />
                  </g>
                );
              })}
              <Arrow x1={x} y1={b.y + h + 14} x2={x + w} y2={b.y + h + 14} color={C.muted} w={1.2} head={5} />
              <Arrow x1={x + w} y1={b.y + h + 14} x2={x} y2={b.y + h + 14} color={C.muted} w={1.2} head={5} />
              <Arrow x1={x + w + 14} y1={b.y} x2={x + w + 14} y2={b.y + h} color={C.muted} w={1.2} head={5} />
              <Arrow x1={x + w + 14} y1={b.y + h} x2={x + w + 14} y2={b.y} color={C.muted} w={1.2} head={5} />
              <T x={x + w / 2} y={b.y + h + 30} size={10} tone="mute" weight={600} anchor="middle">
                {`${b.end} — ${b.endNote}`}
              </T>
            </g>
          );
        })}
        <T x={14} y={296} size={10} tone="mute" weight={500}>
          풍류는 정악에, 산조는 산조·민속악에 주로 써요. 두 악기 모두 12줄이에요.
        </T>
      </g>
    );
  },
};

const thicknessPitch: FigureDef = {
  id: "thickness-pitch",
  h: 292,
  title: "굵은 줄은 낮은 소리",
  alt: "열두 줄을 굵기 순서대로 늘어놓은 그림입니다. 1현이 가장 굵고 낮은 소리(약 98헤르츠)이며 줄 번호가 커질수록 가늘어지고 소리가 높아져 12현은 가장 가늘고 가장 높은 소리(약 587헤르츠)입니다.",
  caption: "굵고 느슨하게 흔들리는 줄일수록 낮은 소리가 나요. 앱 그림에서도 같은 순서로 굵기를 그렸어요.",
  draw: () => (
    <g>
      <T x={14} y={20} size={11.5} weight={850}>
        줄 번호 · 이름
      </T>
      <T x={270} y={20} size={11.5} weight={850}>
        소리 높이
      </T>
      {STRING_DATA.map((d, i) => {
        const y = 40 + i * 19.5;
        return (
          <g key={d.n}>
            {i % 2 === 0 && <rect x={10} y={y - 9} width={340} height={19.5} rx={4} fill={C.lb} />}
            <circle cx={22} cy={y} r={7.5} fill={FINGER_COLOR[d.finger]} />
            <T x={22} y={y + 3.4} size={9} tone={d.finger === "모지" ? "onGold" : d.finger === "식지" ? "onRed" : "onGreen"} weight={850} anchor="middle">
              {String(d.n)}
            </T>
            <T x={36} y={y + 3.8} size={10} weight={700}>
              {d.label}
            </T>
            <line x1={104} y1={y} x2={258} y2={y} stroke={C.string} strokeWidth={d.w * 1.7} strokeLinecap="round" />
            <T x={270} y={y + 3.8} size={10} tone="mute" weight={700}>
              {`약 ${Math.round(d.freq)}Hz`}
            </T>
          </g>
        );
      })}
      <Arrow x1={342} y1={44} x2={342} y2={262} color={C.red} w={1.6} head={6} />
      <T x={14} y={284} size={10} tone="mute" weight={500}>
        1현이 가장 굵고 낮아요 → 12현이 가장 가늘고 높아요.
      </T>
    </g>
  ),
};

/* ════════ 13장 · 열두 음 ════════ */

const WHITE = ["G2", "A2", "B2", "C3", "D3", "E3", "F3", "G3", "A3", "B3", "C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5"] as const;

const twelvePitches: FigureDef = {
  id: "twelve-pitches",
  h: 288,
  title: "열두 줄의 음을 건반으로 보면",
  alt: "피아노 건반 위에 열두 줄의 실제 음을 표시했습니다. 1현 솔(G2), 2현 도(C3), 3현 레(D3), 4현 솔(G3), 5현 라(A3), 6현 도(C4), 7현 레(D4), 8현 미(E4), 9현 솔(G4), 10현 라(A4), 11현 도(C5), 12현 레(D5)입니다. 도·레·미·솔·라 다섯 가지 이름이 위로 거듭되고 파와 시는 쓰지 않습니다.",
  caption: "열두 줄은 도·레·미·솔·라 다섯 음이 위로 거듭 쌓인 모양이에요. 피아노의 파·시와 까만 건반은 쓰지 않아요.",
  draw: () => {
    const x0 = 12;
    const kw = 336 / WHITE.length;
    const y0 = 40;
    const kh = 76;
    const idx = new Map<string, number>(STRING_DATA.map((d) => [d.pitch, d.n]));
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          피아노 건반으로 본 열두 줄(실제 나는 소리 기준)
        </T>
        {WHITE.map((name, i) => {
          const n = idx.get(name);
          const d = n ? STRING_DATA[n - 1] : undefined;
          return (
            <g key={name}>
              <rect x={x0 + i * kw} y={y0} width={kw} height={kh} rx={2} fill={d ? bandBg(d.finger) : "#FFFDF8"} stroke={C.gridDk} strokeWidth={1} />
              {d && (
                <g>
                  <T x={x0 + i * kw + kw / 2} y={y0 + kh - 7} size={9} weight={800} anchor="middle">
                    {name}
                  </T>
                  <circle cx={x0 + i * kw + kw / 2} cy={y0 + kh + 14} r={8} fill={FINGER_COLOR[d.finger]} />
                  <T x={x0 + i * kw + kw / 2} y={y0 + kh + 17.4} size={9} tone={d.finger === "모지" ? "onGold" : d.finger === "식지" ? "onRed" : "onGreen"} weight={850} anchor="middle">
                    {String(d.n)}
                  </T>
                  <T x={x0 + i * kw + kw / 2} y={y0 + kh + 38} size={10} weight={800} anchor="middle">
                    {d.sol}
                  </T>
                </g>
              )}
            </g>
          );
        })}
        {WHITE.slice(0, -1).map((name, i) => {
          const letter = name[0];
          if (letter === "E" || letter === "B") return null;
          return <rect key={`b-${name}`} x={x0 + (i + 1) * kw - kw * 0.3} y={y0} width={kw * 0.6} height={kh * 0.58} rx={1.5} fill="#3A2F22" />;
        })}
        <T x={14} y={y0 + kh + 62} size={10} tone="mute" weight={600}>
          동그라미 숫자 = 줄 번호 · 아래 글자 = 계이름 · 색 = 담당 손가락
        </T>
        <Num x={22} y={y0 + kh + 90} n={1} r={8.5} />
        <T x={38} y={y0 + kh + 94} size={10.5} tone="mute" weight={600}>
          같은 이름이 한 옥타브 위에서 다시 나와요.
        </T>
        <T x={38} y={y0 + kh + 109} size={9.5} tone="mute" weight={500}>
          솔 1·4·9현 · 도 2·6·11현 · 레 3·7·12현 · 라 5·10현 · 미 8현
        </T>
        <Num x={22} y={y0 + kh + 134} n={2} r={8.5} />
        <T x={38} y={y0 + kh + 138} size={10.5} tone="mute" weight={600}>
          쓰지 않는 건반이 있어서 줄 사이 간격이 일정하지 않아요.
        </T>
      </g>
    );
  },
};

const wave = (x: number, cy: number, w: number, amp: number, cycles: number) => {
  const pts: string[] = [];
  const n = 120;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    pts.push(`${(x + w * t).toFixed(1)},${(cy - amp * Math.sin(2 * Math.PI * cycles * t)).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

const octaveDoubling: FigureDef = {
  id: "octave-doubling",
  h: 284,
  title: "한 옥타브 위 = 두 배 빠르게",
  alt: "솔 음이 세 번 나오는 1현(약 98헤르츠), 4현(약 196헤르츠), 9현(약 392헤르츠)의 소리 파형을 같은 시간 동안 그린 그림입니다. 4현은 1현보다 두 배, 9현은 네 배 빠르게 흔들려서 파형이 두 번, 네 번 반복됩니다.",
  caption: "같은 시간 동안 줄이 흔들리는 횟수가 두 배가 되면 한 옥타브 높은 같은 이름의 음이 돼요.",
  draw: () => {
    const rows = [
      { n: 1, cycles: 1, mult: "×1", color: C.green },
      { n: 4, cycles: 2, mult: "×2", color: C.green },
      { n: 9, cycles: 4, mult: "×4", color: C.bongmi },
    ];
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          같은 시간(약 0.01초) 동안의 흔들림
        </T>
        {rows.map((r, i) => {
          const d = STRING_DATA[r.n - 1];
          const cy = 78 + i * 66;
          return (
            <g key={r.n}>
              <Panel x={10} y={cy - 30} w={340} h={60} r={9} fill={C.cream} />
              <T x={20} y={cy - 8} size={11} weight={850}>
                {`${d.n}현 ${d.label}`}
              </T>
              <T x={20} y={cy + 8} size={10} tone="mute" weight={600}>
                {`${d.pitch} · 약 ${Math.round(d.freq)}Hz`}
              </T>
              <line x1={104} y1={cy} x2={296} y2={cy} stroke={C.grid} strokeDasharray="2 3" />
              <path d={wave(104, cy, 192, 17, r.cycles)} fill="none" stroke={r.color} strokeWidth={2.2} strokeLinejoin="round" />
              <T x={338} y={cy + 4} size={13} tone="red" weight={850} anchor="end">
                {r.mult}
              </T>
            </g>
          );
        })}
        <T x={14} y={268} size={10.5} tone="mute" weight={600}>
          같은 이름의 솔끼리는 소리가 닮아서 서로 조금 울려 줘요(공명).
        </T>
      </g>
    );
  },
};

const freqLog: FigureDef = {
  id: "freq-log",
  h: 308,
  title: "열두 줄의 소리 높이 그래프",
  alt: "열두 줄의 소리 높이를 로그 눈금으로 그린 점 그래프입니다. 1현 약 98헤르츠에서 12현 약 587헤르츠까지 오르며, 98, 196, 392헤르츠의 가로선이 한 옥타브씩 두 배가 되는 위치를 보여 줍니다.",
  caption: "한 옥타브 올라갈 때마다 주파수는 두 배가 돼요(98 → 196 → 392Hz). 그래서 세로 눈금을 로그로 그렸어요.",
  draw: () => {
    const X0 = 52;
    const X1 = 336;
    const Y0 = 44;
    const Y1 = 208;
    const lo = Math.log2(84);
    const hi = Math.log2(640);
    const px = (i: number) => X0 + 10 + ((X1 - X0 - 20) * i) / 11;
    const py = (f: number) => Y1 - ((Math.log2(f) - lo) / (hi - lo)) * (Y1 - Y0);
    const pts = STRING_DATA.map((d, i) => `${px(i).toFixed(1)},${py(d.freq).toFixed(1)}`);
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          줄 번호(가로) × 소리 높이(세로, 로그 눈금)
        </T>
        <Panel x={10} y={30} w={340} h={226} r={9} fill={C.cream} />
        {[98, 196, 392].map((f) => (
          <g key={f}>
            <line x1={X0} y1={py(f)} x2={X1} y2={py(f)} stroke={C.gridDk} strokeWidth={1} strokeDasharray="4 3" />
            <T x={X0 - 6} y={py(f) + 3.6} size={9.5} tone="mute" weight={700} anchor="end">
              {`${f}`}
            </T>
          </g>
        ))}
        <T x={14} y={Y0 - 4} size={9.5} tone="mute" weight={700}>
          Hz
        </T>
        <path d={`M${pts.join(" L")}`} fill="none" stroke={C.wood} strokeWidth={1.6} />
        {STRING_DATA.map((d, i) => (
          <g key={d.n}>
            <circle cx={px(i)} cy={py(d.freq)} r={5.5} fill={FINGER_COLOR[d.finger]} stroke={C.brown} strokeWidth={0.8} />
            {![1, 4, 9].includes(d.n) && (
              <T x={px(i) - 6} y={py(d.freq) - 8} size={9} tone="mute" weight={700} anchor="end">
                {`${Math.round(d.freq)}`}
              </T>
            )}
            <T x={px(i)} y={Y1 + 18} size={10} weight={800} anchor="middle">
              {String(d.n)}
            </T>
            <T x={px(i)} y={Y1 + 32} size={9.5} tone="mute" weight={600} anchor="middle">
              {d.sol}
            </T>
          </g>
        ))}
        <T x={X0 - 6} y={Y1 + 18} size={9.5} tone="mute" weight={700} anchor="end">
          줄
        </T>
        <T x={X0 - 6} y={Y1 + 32} size={9.5} tone="mute" weight={700} anchor="end">
          이름
        </T>
        <T x={14} y={276} size={10} tone="mute" weight={500}>
          {"12평균율(A4=440Hz) 기준의 참고값이에요.\n실제 조율은 악곡·유파·습관에 따라 달라요."}
        </T>
      </g>
    );
  },
};

const writtenVsSounding: FigureDef = {
  id: "written-vs-sounding",
  h: 284,
  title: "실음과 기보음",
  alt: "각 줄의 실음(실제로 나는 소리)과 기보음(악보에 쓰는 음)을 짝지은 표입니다. 기보음은 실음보다 완전5도 높게 적는 관례입니다. 예를 들어 1현의 실음 G2는 D3로, 2현의 실음 C3는 G3로 적습니다.",
  caption: "자세히 보기에는 ‘실음 / 기보음’이 함께 나와요. 악보에는 실제 소리보다 완전5도 높게 적는 것이 관례예요.",
  draw: () => {
    const cols = [
      { x: 12, from: 0 },
      { x: 186, from: 6 },
    ];
    return (
      <g>
        {cols.map((c) => (
          <g key={c.x}>
            <T x={c.x + 4} y={24} size={10} tone="mute" weight={800}>
              줄
            </T>
            <T x={c.x + 60} y={24} size={10} tone="mute" weight={800} anchor="middle">
              실음
            </T>
            <T x={c.x + 132} y={24} size={10} tone="mute" weight={800} anchor="middle">
              기보음
            </T>
            {STRING_DATA.slice(c.from, c.from + 6).map((d, i) => {
              const y = 36 + i * 30;
              return (
                <g key={d.n}>
                  <rect x={c.x} y={y} width={162} height={26} rx={8} fill={i % 2 ? "none" : C.lb} />
                  <circle cx={c.x + 14} cy={y + 13} r={8} fill={FINGER_COLOR[d.finger]} />
                  <T x={c.x + 14} y={y + 16.4} size={9} tone={d.finger === "모지" ? "onGold" : d.finger === "식지" ? "onRed" : "onGreen"} weight={850} anchor="middle">
                    {String(d.n)}
                  </T>
                  <T x={c.x + 60} y={y + 17.5} size={12} weight={850} anchor="middle">
                    {d.pitch}
                  </T>
                  <Arrow x1={c.x + 80} y1={y + 13} x2={c.x + 104} y2={y + 13} color={C.red} w={1.6} head={5} />
                  <T x={c.x + 132} y={y + 17.5} size={12} tone="red" weight={850} anchor="middle">
                    {d.wr}
                  </T>
                </g>
              );
            })}
          </g>
        ))}
        <rect x={12} y={226} width={336} height={46} rx={9} fill={C.lb} />
        <T x={22} y={245} size={10.5} weight={800}>
          {"기보음 = 실음 + 완전5도 (예: 솔 → 레)\n악보를 적는 약속이라서 소리가 달라지는 건 아니에요."}
        </T>
      </g>
    );
  },
};

export const figsE: FigureDef[] = [partsOverview, anjokDiagonal, stringPath, pungryuVsSanjo, thicknessPitch, twelvePitches, octaveDoubling, freqLog, writtenVsSounding];
