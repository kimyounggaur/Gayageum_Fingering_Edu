import { FINGER_COLOR, STRING_DATA, labelFor } from "../../data";
import { Arrow, C, Chip, FigureDef, Num, Panel, T, fingerText } from "./kit";
import { APP_W, Crop, MHeader, MInfo, MKeypad, MQuick, MStage, ZONE } from "./mock";
import { Lines, SheetTop, Tag, Tick } from "./parts";

/* ════════ 시작하기 ════════ */

const whatIsApp: FigureDef = {
  id: "what-is-app",
  h: 376,
  title: "이 앱으로 할 수 있는 일",
  alt: "앱으로 할 수 있는 일 네 가지를 앱 화면 조각과 함께 보여 줍니다. 첫째, 건반을 누르면 무대의 손이 그 줄로 가서 줄을 뜯는 모습을 봅니다. 둘째, 줄 소리를 들으며 정보 패널에서 이름·구음·음높이를 읽습니다. 셋째, 번호와 색띠가 있는 열두 건반을 누릅니다. 넷째, 요성을 켜고 끄며 비교하고 음계 시연으로 줄의 순서를 듣습니다. 맨 아래에는 연주를 녹음하거나 점수를 매기지는 않는다는 안내가 있습니다.",
  caption: "열두 줄을 보고(손), 듣고(소리), 눌러 보며(건반) 익히는 연습 도구예요. 요성과 음계 시연으로 소리를 비교해 볼 수도 있어요.",
  draw: (fid) => {
    const cards = [
      { x: 12, y: 34, title: "보기 — 손이 줄로 가요", desc: ["건반을 누르면 무대의 손이", "그 줄로 가서 줄을 뜯어요"] },
      { x: 184, y: 34, title: "듣기 — 소리와 이름", desc: ["줄 소리와 함께 이름·구음·", "음높이가 정보 패널에 떠요"] },
      { x: 12, y: 184, title: "누르기 — 열두 건반", desc: ["번호와 색띠를 보고", "줄과 손가락을 찾아 눌러요"] },
      { x: 184, y: 184, title: "비교하기 — 요성·음계", desc: ["요성을 켜고 끄며 듣고,", "음계로 줄 순서를 들어요"] },
    ] as const;
    const box = { w: 148, h: 68 };
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          앱으로 할 수 있는 네 가지
        </T>
        {cards.map((c, i) => (
          <g key={c.title}>
            <Panel x={c.x} y={c.y} w={164} h={142} r={12} fill={C.cream} />
            <rect x={c.x + 8} y={c.y + 8} width={box.w} height={box.h} rx={7} fill={C.paper} stroke={C.grid} />
            {i === 0 && (
              <Crop x={c.x + 9} y={c.y + 9} w={box.w - 2} h={box.h - 2} vx={170} vy={238} vw={220} vh={116}>
                <MStage id={`${fid}-a`} active={6} />
              </Crop>
            )}
            {i === 1 && (
              <Crop x={c.x + 9} y={c.y + 9} w={box.w - 2} h={box.h - 2} vx={0} vy={552} vw={390} vh={140}>
                <MInfo active={5} level={0.7} id={`${fid}-b`} />
                <MQuick />
              </Crop>
            )}
            {i === 2 && (
              <Crop x={c.x + 9} y={c.y + 9} w={box.w - 2} h={box.h - 2} vx={0} vy={684} vw={390} vh={160}>
                <MKeypad pressed={[5]} active={5} />
              </Crop>
            )}
            {i === 3 && (
              <g>
                <T x={c.x + 16} y={c.y + 30} size={9.5} tone="mute" weight={700}>
                  요성 끔
                </T>
                <line x1={c.x + 56} y1={c.y + 26} x2={c.x + 148} y2={c.y + 26} stroke={C.gridDk} strokeWidth={2} strokeLinecap="round" />
                <T x={c.x + 16} y={c.y + 56} size={9.5} tone="green" weight={850}>
                  요성 켬
                </T>
                <path d={`M${c.x + 56} ${c.y + 54} ${Array.from({ length: 9 }, (_, k) => `q ${5.1} ${k % 2 ? 7 : -7} ${10.2} 0`).join(" ")}`} fill="none" stroke={C.green} strokeWidth={2} strokeLinecap="round" />
              </g>
            )}
            <T x={c.x + 10} y={c.y + 96} size={11} weight={850}>
              {c.title}
            </T>
            <T x={c.x + 10} y={c.y + 112} size={9.6} tone="mute" weight={600} lh={1.3}>
              {c.desc.join("\n")}
            </T>
          </g>
        ))}
        <rect x={12} y={336} width={336} height={30} rx={9} fill={C.lb} />
        <T x={22} y={355} size={10.2} weight={750}>
          녹음이나 채점은 하지 않아요. 눈과 귀로 확인하는 연습 도구예요.
        </T>
      </g>
    );
  },
};

const firstRun: FigureDef = {
  id: "first-run",
  h: 316,
  title: "처음 열면 나오는 안내 두 장",
  alt: "앱을 처음 열면 차례로 나오는 안내 카드 두 장입니다. 첫 번째 카드는 처음 오셨군요라는 인사와 함께 1에서 4현 장지, 5에서 8현 식지, 9에서 12현 모지라는 손가락 배정과 시작하기 단추를 보여 줍니다. 두 번째 카드는 아래는 낮은 음, 위는 높은 음이라는 안내와 건반 왼쪽 색이 담당 손가락이라는 설명, 알겠어요 단추가 있습니다.",
  caption: "마지막 [알겠어요]까지 누르면 이 기기에서는 다시 나오지 않아요. 뜻은 3장에서 자세히 설명해요.",
  draw: () => {
    const card = (x: number) => (
      <g>
        <rect x={x - 1} y={33} width={152} height={228} rx={15} fill={C.ink} opacity={0.1} />
        <rect x={x} y={34} width={150} height={226} rx={14} fill={C.cream} stroke={C.grid} />
      </g>
    );
    const x1 = 12;
    const x2 = 198;
    return (
      <g>
        <Tag x={x1} y={10} w={64} tone="onTintRed" fill={C.redTint}>
          ① 첫 안내
        </Tag>
        <Tag x={x2} y={10} w={80} tone="onTintRed" fill={C.redTint}>
          ② 키패드 안내
        </Tag>
        {card(x1)}
        <rect x={x1 + 58} y={44} width={34} height={34} rx={10} fill={C.red} />
        <text x={x1 + 75} y={69} fontSize={21} fontWeight={700} fill="#FFF9EC" textAnchor="middle" fontFamily="'Noto Serif KR','Noto Serif CJK KR',serif">
          琴
        </text>
        <T x={x1 + 75} y={95} size={9.5} tone="red" weight={850} anchor="middle">
          처음 오셨군요
        </T>
        <T x={x1 + 75} y={112} size={11.5} weight={850} anchor="middle" lh={1.25}>
          {"손가락 배정을\n먼저 알려드릴게요"}
        </T>
        {(["장지", "식지", "모지"] as const).map((f, i) => (
          <g key={f}>
            <circle cx={x1 + 34} cy={152 + i * 22} r={5.5} fill={FINGER_COLOR[f]} />
            <T x={x1 + 46} y={156 + i * 22} size={10.5} weight={650}>
              {["1–4현", "5–8현", "9–12현"][i]}
            </T>
            <T x={x1 + 92} y={156 + i * 22} size={10.5} weight={850}>
              {f}
            </T>
          </g>
        ))}
        <Chip x={x1 + 25} y={224} w={100} h={24} tone="onRed" fill={C.red} stroke="none" size={11} weight={850}>
          시작하기
        </Chip>

        <Arrow x1={x1 + 154} y1={150} x2={x2 - 4} y2={150} color={C.red} w={2} head={7} />

        {card(x2)}
        <T x={x2 + 75} y={66} size={24} tone="red" weight={800} anchor="middle">
          ↓
        </T>
        <T x={x2 + 75} y={92} size={11} weight={850} anchor="middle" lh={1.25}>
          {"아래 = 낮은 음\n위 = 높은 음"}
        </T>
        <T x={x2 + 75} y={134} size={9.6} tone="mute" weight={600} anchor="middle" lh={1.3}>
          {"버튼 왼쪽의 색은\n담당 손가락을 알려 줍니다."}
        </T>
        {STRING_DATA.slice(0, 6).map((d, i) => {
          const kx = x2 + 17 + i * 19;
          return (
            <g key={d.n}>
              <rect x={kx} y={170} width={16} height={34} rx={4} fill={C.paper} stroke={C.grid} />
              <rect x={kx} y={174} width={2.6} height={26} rx={1.3} fill={FINGER_COLOR[d.finger]} />
              <T x={kx + 9} y={191} size={8.8} weight={800} anchor="middle">
                {String(d.n)}
              </T>
            </g>
          );
        })}
        <Chip x={x2 + 25} y={224} w={100} h={24} tone="onRed" fill={C.red} stroke="none" size={11} weight={850}>
          알겠어요
        </Chip>
        <rect x={12} y={274} width={336} height={30} rx={9} fill={C.greenTint} />
        <T x={22} y={293} size={10.2} tone="onTintGreen" weight={800}>
          [알겠어요]까지 누르면 이 기기에서는 다시 나오지 않아요
        </T>
      </g>
    );
  },
};

const quickStart: FigureDef = {
  id: "quick-start",
  h: 472,
  title: "1분 따라 하기",
  alt: "처음 쓰는 사람을 위한 다섯 단계입니다. 1 건반 하나를 톡 눌러 소리와 손의 움직임을 확인합니다. 2 정보 패널에서 줄 이름·구음·음높이·손가락을 읽습니다. 3 건반을 0.6초 넘게 꾹 눌러 자세히 보기 시트를 엽니다. 4 요성을 켜고 같은 줄을 다시 누르면 왼손이 줄을 눌러 음을 흔듭니다. 5 음계 단추로 음계 시연을 들어 봅니다. 각 단계 옆에 해당 앱 화면 조각이 있고, 자세한 설명은 2장·4장·6장·7장에 있습니다.",
  caption: "다섯 단계를 차례로 해 보면 1분 안에 소리 → 이름 → 자세히 보기 → 요성 → 음계까지 한 바퀴 돌아볼 수 있어요.",
  draw: (fid) => {
    const steps = [
      { t: "건반 하나를 톡 눌러요", d: ["누르는 순간 소리가 나고", "무대의 손이 그 줄로 가요"], ch: "2장" },
      { t: "정보 패널을 읽어요", d: ["줄 이름·구음·음높이와", "담당 손가락이 나와요"], ch: "4장" },
      { t: "건반을 꾹 눌러요", d: ["0.6초 넘게 누르면 ‘자세히", "보기’ 시트가 열려요"], ch: "4장" },
      { t: "요성을 켜고 다시 눌러요", d: ["왼손이 줄을 눌러", "음을 흔드는 걸 보고 들어요"], ch: "6장" },
      { t: "♪ 음계를 들어 봐요", d: ["줄 순서대로 자동으로", "울려요(언제든 정지)"], ch: "7장" },
    ] as const;
    const rowH = 86;
    const top = 34;
    const bx = 214;
    const bw = 134;
    const bh = 66;
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          위에서 아래로 차례로 해 보세요
        </T>
        {steps.map((s, i) => {
          const y = top + i * rowH;
          return (
            <g key={s.t}>
              <Panel x={10} y={y} w={340} h={rowH - 8} r={12} fill={C.cream} />
              <Num x={30} y={y + 22} n={i + 1} r={11} />
              <T x={48} y={y + 25} size={11.8} weight={850}>
                {s.t}
              </T>
              <T x={48} y={y + 41} size={10} tone="mute" weight={600} lh={1.3}>
                {s.d.join("\n")}
              </T>
              <T x={48} y={y + 69} size={9.6} tone="red" weight={800}>
                {`자세히 → ${s.ch}`}
              </T>
              <rect x={bx - 1} y={y + 3} width={bw + 2} height={bh + 2} rx={8} fill={C.paper} stroke={C.grid} />
              {i === 0 && (
                <Crop x={bx} y={y + 4} w={bw} h={bh} vx={0} vy={684} vw={390} vh={160}>
                  <MKeypad pressed={[5]} active={5} />
                </Crop>
              )}
              {i === 1 && (
                <Crop x={bx} y={y + 4} w={bw} h={bh} vx={0} vy={552} vw={390} vh={178}>
                  <MInfo active={5} level={0.7} id={`${fid}-i`} />
                  <MQuick />
                  <MKeypad active={5} />
                </Crop>
              )}
              {i === 2 && (
                <g>
                  <rect x={bx + 14} y={y + 20} width={bw - 28} height={bh - 16} rx={9} fill={C.cream} stroke={C.gridDk} />
                  <rect x={bx + bw / 2 - 12} y={y + 24} width={24} height={3} rx={1.5} fill={C.grid} />
                  <T x={bx + 24} y={y + 42} size={9.8} weight={850}>
                    5현 자세히 보기
                  </T>
                  <rect x={bx + 24} y={y + 49} width={bw - 48} height={13} rx={6.5} fill={FINGER_COLOR["식지"]} />
                  <T x={bx + bw / 2} y={y + 59} size={8.8} tone="onRed" weight={850} anchor="middle">
                    5현 · 라 · A3
                  </T>
                </g>
              )}
              {i === 3 && (
                <Crop x={bx} y={y + 4} w={bw} h={bh} vx={0} vy={552} vw={390} vh={178}>
                  <MInfo active={5} yoseong level={0.7} id={`${fid}-y`} />
                  <MQuick yoseong />
                  <MKeypad active={5} />
                  <rect x={7} y={647} width={68} height={46} rx={13} fill="none" stroke={C.red} strokeWidth={3.5} />
                </Crop>
              )}
              {i === 4 && (
                <Crop x={bx} y={y + 4} w={bw} h={bh} vx={0} vy={552} vw={390} vh={178}>
                  <MInfo active={6} level={0.5} id={`${fid}-s`} />
                  <MQuick scale={{ cur: 3, total: 5, bpm: 60 }} />
                  <MKeypad active={6} scaleRunning />
                </Crop>
              )}
            </g>
          );
        })}
      </g>
    );
  },
};

const readingPaths: FigureDef = {
  id: "reading-paths",
  h: 338,
  title: "어디부터 읽을까요?",
  alt: "하고 싶은 일에 따라 읽을 곳을 안내하는 길잡이입니다. 바로 써 보고 싶다면 시작하기와 2장 건반 누르기, 화면과 기능을 차례로 알고 싶다면 1장부터 11장, 가야금과 운지법이 궁금하면 12장부터 15장, 수업과 연습에 쓰고 싶다면 16장과 17장, 문제가 생겼다면 11장과 18장을 읽습니다.",
  caption: "왼쪽에서 지금 하고 싶은 일을 고르고, 화살표 끝의 장부터 읽어 보세요. 장 이름을 누르면 차례에서 바로 갈 수 있어요.",
  draw: () => {
    const rows = [
      { goal: ["바로 써 보고", "싶어요"], chips: [["시작하기", 58], ["2장 건반 누르기", 100]] },
      { goal: ["화면과 기능을", "차례로 알고 싶어요"], chips: [["1장 화면 보기", 88], ["2~11장 기능", 80]] },
      { goal: ["가야금과 운지법이", "궁금해요"], chips: [["12장 악기", 54], ["13장 소리", 54], ["14·15장 손", 66]] },
      { goal: ["수업·연습에", "쓰고 싶어요"], chips: [["16장 익히는 순서", 100], ["17장 수업", 58]] },
      { goal: ["문제가", "생겼어요"], chips: [["11장 설치·소리", 86], ["18장 문제 해결", 90]] },
    ] as const;
    const tints = [
      { f: C.redTint, t: "onTintRed" },
      { f: C.greenTint, t: "onTintGreen" },
      { f: C.goldTint, t: "onTintGold" },
      { f: C.redTint, t: "onTintRed" },
      { f: C.greenTint, t: "onTintGreen" },
    ] as const;
    return (
      <g>
        {rows.map((r, i) => {
          const y = 12 + i * 64;
          const tint = tints[i];
          let cx = 160;
          return (
            <g key={r.goal[0]}>
              <Panel x={10} y={y} w={134} h={50} r={12} fill={C.cream} />
              <Num x={25} y={y + 25} n={i + 1} r={9} />
              <Lines x={40} cy={y + 25} lines={r.goal} size={10.2} weight={800} />
              <Arrow x1={147} y1={y + 25} x2={157} y2={y + 25} color={C.muted} w={1.8} head={6} />
              {r.chips.map(([label, w]) => {
                const x = cx;
                cx += w + 5;
                return (
                  <Chip key={label} x={x} y={y + 10} w={w} h={30} tone={tint.t} fill={tint.f} stroke="none" size={9.4} weight={850} r={9}>
                    {label.includes(" ") ? label.replace(" ", "\n") : label}
                  </Chip>
                );
              })}
            </g>
          );
        })}
      </g>
    );
  },
};

/** 매뉴얼 화면 한 조각(좁은 화면용 / 넓은 화면용)을 단순하게 그린다. */
const manualSheet = (x: number, y: number, w: number, h: number, wide: boolean) => {
  const bodyX = wide ? x + 62 : x;
  const bodyW = wide ? w - 62 : w;
  const barH = wide ? 0 : 26;
  const top = y + 38;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={C.paper} stroke={C.ink} strokeWidth={1.6} />
      <SheetTop x={x} y={y} w={w} title="온라인 매뉴얼" size={10.5} />
      <line x1={x} y1={top} x2={x + w} y2={top} stroke={C.grid} />
      {!wide && (
        <g>
          <rect x={x} y={top} width={w} height={barH} fill={C.lb} />
          <rect x={x + 6} y={top + 4} width={44} height={18} rx={6} fill={C.redTint} stroke="#D9B3A8" />
          <path d={`M${x + 12} ${top + 9} h9 M${x + 12} ${top + 13} h9 M${x + 12} ${top + 17} h9`} stroke={C.red} strokeWidth={1.4} strokeLinecap="round" />
          <T x={x + 25} y={top + 17} size={9} tone="red" weight={850}>
            차례
          </T>
          <T x={x + 56} y={top + 17} size={8.8} weight={800}>
            3장 열두 줄과 손가락
          </T>
        </g>
      )}
      {wide && (
        <g>
          <rect x={x} y={top} width={62} height={h - 38} fill={C.lb} />
          <rect x={x + 4} y={top + 5} width={26} height={14} rx={5} fill={C.redTint} stroke="#D9B3A8" />
          <T x={x + 17} y={top + 15} size={7.6} tone="onTintRed" weight={800} anchor="middle">
            장
          </T>
          <rect x={x + 32} y={top + 5} width={26} height={14} rx={5} fill="none" stroke={C.grid} />
          <T x={x + 45} y={top + 15} size={7.6} tone="mute" weight={800} anchor="middle">
            그림
          </T>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <g key={k}>
              <rect x={x + 5} y={top + 26 + k * 17} width={52} height={14} rx={5} fill={k === 2 ? C.redTint : "none"} stroke={k === 2 ? "#D9B3A8" : "none"} />
              <rect x={x + 8} y={top + 30 + k * 17} width={6} height={6} rx={2} fill={k === 2 ? C.red : C.grid} />
              <rect x={x + 17} y={top + 31 + k * 17} width={k % 2 ? 26 : 34} height={4} rx={2} fill={k === 2 ? C.red : C.grid} />
            </g>
          ))}
        </g>
      )}
      <T x={bodyX + 10} y={top + barH + 18} size={8.8} tone="red" weight={850}>
        3장
      </T>
      <T x={bodyX + 10} y={top + barH + 34} size={11} weight={850}>
        열두 줄과 손가락
      </T>
      <rect x={bodyX + 10} y={top + barH + 42} width={bodyW - 20} height={22} rx={6} fill={C.redTint} />
      <rect x={bodyX + 10} y={top + barH + 72} width={bodyW - 20} height={wide ? 52 : 46} rx={7} fill={C.cream} stroke={C.grid} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={bodyX + 18} y={top + barH + 82 + k * 8} width={bodyW - 36 - k * 3} height={2.4} rx={1.2} fill={FINGER_COLOR[(["장지", "식지", "모지"] as const)[k % 3]]} />
      ))}
      <rect x={bodyX + 10} y={y + h - 38} width={bodyW / 2 - 14} height={26} rx={7} fill={C.lb} stroke={C.grid} />
      <rect x={bodyX + bodyW / 2 + 4} y={y + h - 38} width={bodyW / 2 - 14} height={26} rx={7} fill={C.lb} stroke={C.grid} />
      <T x={bodyX + 15} y={y + h - 21} size={8.2} tone="mute" weight={800}>
        ← 이전
      </T>
      <T x={bodyX + bodyW - 15} y={y + h - 21} size={8.2} tone="mute" weight={800} anchor="end">
        다음 →
      </T>
    </g>
  );
};

const manualUi: FigureDef = {
  id: "manual-ui",
  h: 410,
  title: "매뉴얼 화면 읽는 법",
  alt: "온라인 매뉴얼 창의 짜임을 좁은 화면과 넓은 화면 두 가지로 보여 줍니다. 위쪽 제목줄 오른쪽에 닫기 단추가 있고, 좁은 화면에서는 차례 단추와 지금 읽는 장 이름이 있는 줄이 본문 위에 있습니다. 넓은 화면에서는 장 차례와 그림 찾아보기 탭이 있는 차례 열이 왼쪽에 늘 보입니다. 본문 아래에는 이전과 다음 단추가 있습니다. 번호 1에서 6의 설명이 그림 아래에 있습니다.",
  caption: "좁은 화면(왼쪽)은 [차례] 단추로 장 목록을 열고, 넓은 화면(오른쪽)은 차례가 왼쪽에 늘 보여요.",
  draw: () => (
    <g>
      <T x={14} y={20} size={10.4} tone="mute" weight={700}>
        좁은 화면(폰)
      </T>
      <T x={186} y={20} size={10.4} tone="mute" weight={700}>
        넓은 화면(태블릿·PC)
      </T>
      {manualSheet(12, 28, 154, 252, false)}
      {manualSheet(186, 28, 162, 252, true)}
      <Num x={62} y={70} n={1} r={8} />
      <Num x={152} y={70} n={2} r={8} />
      <Num x={88} y={166} n={3} r={8} />
      <Num x={88} y={256} n={4} r={8} />
      <Num x={157} y={40} n={5} r={8} />
      <Num x={246} y={71} n={6} r={8} />
      {[
        ["차례", "장 목록을 열어요(넓은 화면은 왼쪽에 늘 보여요)"],
        ["장 이름", "지금 읽는 장이 어디인지 알려 줘요"],
        ["본문", "위아래로 밀어서 읽어요"],
        ["이전 · 다음", "책처럼 장을 넘겨요"],
        ["닫기", "× 단추 · Esc 키 · 제목줄을 아래로 밀기"],
        ["그림 찾아보기", "차례의 두 번째 탭. 그림 이름으로 바로 가요"],
      ].map(([title, desc], i) => (
        <g key={title}>
          <Num x={22} y={298 + i * 17} n={i + 1} r={7.2} />
          <T x={36} y={301.4 + i * 17} size={9.9} weight={850}>
            {title}
          </T>
          <T x={104} y={301.4 + i * 17} size={9.6} tone="mute" weight={600}>
            {desc}
          </T>
        </g>
      ))}
    </g>
  ),
};

/* ════════ 1장 · 머리줄이 바뀌는 모습 ════════ */

const headerStates: FigureDef = {
  id: "header-states",
  h: 424,
  title: "머리줄이 바뀌는 모습",
  alt: "머리줄이 상황에 따라 바뀌는 다섯 가지 모습입니다. 처음에는 十二 배지가 점선 테두리이고 소리 단추가 켜진 ♪ 모양입니다. 소리를 끄면 단추가 ♩로 바뀝니다. 열두 줄을 모두 누르면 배지가 금색으로 채워집니다. 화면이 좁으면 매뉴얼 단추가 책 모양만 남고, 더 좁으면 배지도 사라집니다.",
  caption: "머리줄은 상태에 따라 조금씩 바뀌어요. 좁은 화면에서는 단추 이름이 줄어도 책 모양을 누르면 같은 매뉴얼이 열려요.",
  draw: () => {
    const k = 0.8;
    const x0 = (360 - APP_W * k) / 2;
    const items = [
      { label: "처음 열었을 때", note: "배지는 점선, 소리는 ♪(켜짐)", props: {} },
      { label: "소리를 껐을 때", note: "♪가 ♩로 바뀌어요(이번에 열어 둔 동안만)", props: { muted: true } },
      { label: "열두 줄을 모두 눌렀을 때", note: "十二 배지가 금색으로 채워져요", props: { badge: true } },
      { label: "화면이 좁을 때", note: "‘매뉴얼’ 글자가 빠지고 책 모양만 남아요", props: { bookLabel: false } },
      { label: "화면이 아주 좁을 때", note: "十二 배지도 숨어요(소리·도움말은 그대로)", props: { bookLabel: false, hideBadge: true } },
    ] as const;
    return (
      <g>
        {items.map((it, i) => {
          const y = 8 + i * 83;
          return (
            <g key={it.label}>
              <T x={14} y={y + 11} size={10.8} weight={850}>
                {`${i + 1}. ${it.label}`}
              </T>
              <Panel x={x0 - 2} y={y + 16} w={APP_W * k + 4} h={ZONE.header * k + 4} r={8} fill={C.paper} stroke={C.grid} />
              <g transform={`translate(${x0} ${y + 18}) scale(${k})`}>
                <MHeader line={false} {...it.props} />
              </g>
              <T x={14} y={y + 20 + ZONE.header * k + 16} size={9.6} tone="mute" weight={600}>
                {it.note}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 2장 · 꾹 누르기의 시계 ════════ */

const holdTimer: FigureDef = {
  id: "hold-timer",
  h: 362,
  title: "꾹 누르기의 시계",
  alt: "건반을 누르는 시간과 결과를 보여 주는 그림입니다. 누르는 순간 소리가 나고 손이 줄로 갑니다. 0.6초가 지나면 자세히 보기 시트가 열립니다. 아래 세 가지 경우를 비교합니다. 0.6초 안에 떼면 소리만 납니다. 0.6초 넘게 누르고 있으면 소리와 함께 자세히 보기 시트가 열립니다. 누른 채 손가락을 조금 밀면 시트는 열리지 않고 소리는 이미 난 뒤입니다.",
  caption: "소리는 누르는 순간 나요. 0.6초가 지나도록 같은 자리를 누르고 있어야 ‘자세히 보기’가 열려요.",
  draw: () => {
    const x0 = 30;
    const x6 = 210;
    const rows = [
      { t: "톡 — 0.6초 안에 떼요", r: "소리만 나요", fill: 0.45, sheet: false, slide: false },
      { t: "꾹 — 0.6초 넘게 눌러요", r: "소리 + ‘자세히 보기’ 시트", fill: 1, sheet: true, slide: false },
      { t: "누른 채 조금 밀어요", r: "시트는 열리지 않아요(소리는 이미 났어요)", fill: 0.7, sheet: false, slide: true },
    ] as const;
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          한 번 누르는 동안의 시간
        </T>
        <rect x={x0} y={54} width={300} height={12} rx={6} fill={C.lb} stroke={C.grid} />
        <rect x={x0} y={54} width={x6 - x0} height={12} rx={6} fill={C.redTint} />
        <line x1={x0} y1={46} x2={x0} y2={74} stroke={C.ink} strokeWidth={2} />
        <line x1={x6} y1={46} x2={x6} y2={74} stroke={C.red} strokeWidth={2} />
        <T x={x0 - 4} y={92} size={10} weight={850}>
          0초
        </T>
        <T x={x6} y={92} size={10} tone="red" weight={850} anchor="middle">
          0.6초
        </T>
        <T x={x0 + 4} y={40} size={9.6} tone="mute" weight={700}>
          ♪ 소리 시작 · 손이 줄로
        </T>
        <T x={x6 + 6} y={40} size={9.6} tone="red" weight={800}>
          시트가 열려요
        </T>
        <Arrow x1={x6 + 2} y1={80} x2={x6 + 56} y2={80} color={C.red} w={1.6} head={6} />
        {rows.map((r, i) => {
          const y = 114 + i * 74;
          const bx = 150;
          return (
            <g key={r.t}>
              <Panel x={10} y={y} w={340} h={64} r={12} fill={C.cream} />
              <Num x={28} y={y + 20} n={i + 1} r={9.5} />
              <T x={46} y={y + 24} size={11} weight={850}>
                {r.t}
              </T>
              <T x={46} y={y + 46} size={10} tone="mute" weight={700}>
                {r.r}
              </T>
              <rect x={bx + 100} y={y + 12} width={80} height={9} rx={4.5} fill={C.lb} stroke={C.grid} />
              <rect x={bx + 100} y={y + 12} width={80 * Math.min(1, r.fill)} height={9} rx={4.5} fill={r.sheet ? C.red : C.wood} />
              <line x1={bx + 100 + 80 * 0.6} y1={y + 8} x2={bx + 100 + 80 * 0.6} y2={y + 25} stroke={C.red} strokeWidth={1.2} strokeDasharray="2 2" />
              {r.sheet && <Tick x={338} y={y + 17} r={8} />}
              {r.slide && (
                <g>
                  <circle cx={bx + 150} cy={y + 46} r={8} fill={C.redTint} stroke="#D9B3A8" />
                  <Arrow x1={bx + 160} y1={y + 46} x2={bx + 190} y2={y + 46} color={C.red} w={2} head={7} />
                </g>
              )}
            </g>
          );
        })}
        <T x={14} y={346} size={9.8} tone="mute" weight={600}>
          햅틱이 켜져 있으면 누를 때와 시트가 열릴 때 폰이 짧게 울려요.
        </T>
      </g>
    );
  },
};

/* ════════ 4장 · 정보 패널 상태 · 손가락 안내 시트 · 정보 위치표 ════════ */

const panelStates: FigureDef = {
  id: "panel-states",
  h: 430,
  title: "정보 패널의 세 가지 모습",
  alt: "정보 패널이 상황에 따라 달라지는 세 가지 모습입니다. 첫째, 아직 아무 줄도 누르지 않았을 때는 음표와 숫자 버튼을 눌러 보세요라는 안내 문장이 보입니다. 둘째, 5현을 누르면 큰 글자의 계이름 라, 5현·구음 동·A3·220헤르츠, 식지로 뜯기 손가락 칩, 소리 막대가 나타납니다. 셋째, 요성을 켜 두면 둘째 모습에 왼손 요성 농현이라는 글자가 더해집니다.",
  caption: "패널은 줄을 누르기 전·후, 요성을 켠 뒤에 모습이 달라져요. 손가락 칩(ⓘ)을 누르면 손가락 배정 안내가 열려요.",
  draw: (fid) => {
    const k = 0.86;
    const x0 = (360 - APP_W * k) / 2;
    const items = [
      { label: "① 아직 아무 줄도 안 눌렀을 때", note: "안내 문장과 ♪ 표시가 보여요", active: null, yoseong: false },
      { label: "② 줄을 눌렀을 때(예: 5현)", note: "손가락 칩 ⓘ → 손가락 배정 안내", active: 5, yoseong: false },
      { label: "③ 요성을 켜 두었을 때", note: "‘왼손: 요성(농현)’ 글자가 더해져요", active: 5, yoseong: true },
    ] as const;
    return (
      <g>
        {items.map((it, i) => {
          const y = 8 + i * 140;
          return (
            <g key={it.label}>
              <T x={14} y={y + 12} size={10.8} weight={850}>
                {it.label}
              </T>
              <Panel x={x0 - 2} y={y + 18} w={APP_W * k + 4} h={ZONE.info * k + 4} r={8} fill={C.paper} stroke={C.grid} />
              <g transform={`translate(${x0} ${y + 20}) scale(${k})`}>
                <MInfo y={0} active={it.active} yoseong={it.yoseong} level={0.7} id={`${fid}-${i}`} line={false} />
              </g>
              <T x={14} y={y + 20 + ZONE.info * k + 16} size={9.8} tone="mute" weight={600}>
                {it.note}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const fingerSheet: FigureDef = {
  id: "finger-sheet",
  h: 372,
  title: "손가락 배정 안내 시트",
  alt: "정보 패널의 손가락 칩을 누르면 열리는 손가락 배정 안내 시트입니다. 1에서 4현 장지, 5에서 8현 식지, 9에서 12현 모지가 각각 손가락 색과 함께 한 줄씩 나오고, 그 아래에 이것은 음역대에 따른 교육용 기본값이며 곡과 선생님에 따라 달라질 수 있다는 안내 문구가 있습니다. 맨 아래에는 매뉴얼 3장으로 가는 링크가 있습니다.",
  caption: "정보 패널의 손가락 칩(ⓘ)을 누르면 열려요. 색과 줄 범위, ‘교육용 기본값’이라는 안내를 한 화면에 모았어요.",
  draw: () => {
    const sx = 40;
    const sy = 66;
    const sw = 280;
    const rows = [
      { f: "장지", r: "1–4현" },
      { f: "식지", r: "5–8현" },
      { f: "모지", r: "9–12현" },
    ] as const;
    return (
      <g>
        <rect x={74} y={10} width={112} height={36} rx={18} fill={C.cream} stroke="#C5B188" />
        <circle cx={90} cy={28} r={5} fill={FINGER_COLOR["식지"]} stroke="#5E2F1D" />
        <T x={101} y={32} size={10.4} weight={800}>
          식지로 뜯기
        </T>
        <T x={170} y={32} size={10.4} tone="mute" weight={800} anchor="middle">
          ⓘ
        </T>
        <Num x={62} y={28} n={1} r={8} />
        <Arrow x1={130} y1={48} x2={130} y2={sy - 2} color={C.red} w={2} head={7} />
        <T x={200} y={32} size={10} tone="mute" weight={650}>
          ← 정보 패널의 칩을 눌러요
        </T>
        <rect x={sx} y={sy} width={sw} height={240} rx={14} fill={C.paper} stroke={C.ink} strokeWidth={1.6} />
        <SheetTop x={sx} y={sy} w={sw} title="손가락 배정 안내" size={11} />
        <rect x={sx + 12} y={sy + 46} width={sw - 24} height={86} rx={11} fill={C.cream} stroke={C.grid} />
        {rows.map((r, i) => (
          <g key={r.f}>
            <rect x={sx + 22} y={sy + 55 + i * 25} width={16} height={16} rx={5} fill={FINGER_COLOR[r.f]} />
            <T x={sx + 46} y={sy + 68 + i * 25} size={11} weight={650}>
              {r.r}
            </T>
            <T x={sx + 98} y={sy + 68 + i * 25} size={11.4} weight={900}>
              {r.f}
            </T>
          </g>
        ))}
        <Num x={24} y={sy + 66} n={2} r={8} />
        <rect x={sx + 12} y={sy + 142} width={sw - 24} height={52} rx={11} fill={C.goldTint} />
        <T x={sx + 22} y={sy + 159} size={9.6} tone="onTintGold" weight={650} lh={1.34}>
          {"교육용 기본값이에요. 실제 연주에서는 곡·빠르기·주법에\n따라 손가락이 달라지고, 유파와 선생님마다 지도 방식이\n다를 수 있어요."}
        </T>
        <Num x={24} y={sy + 168} n={3} r={8} />
        <T x={sx + 14} y={sy + 218} size={10.4} tone="red" weight={850}>
          매뉴얼 3장에서 그림으로 자세히 보기 →
        </T>
        <Num x={24} y={sy + 214} n={4} r={8} />
        {[
          ["2", "손가락 색과 줄 범위(건반의 색띠와 같아요)"],
          ["3", "앱의 배정은 처음 배우기 쉬운 기본값이에요"],
          ["4", "매뉴얼의 해당 장으로 바로 가요"],
        ].map(([n, t], i) => (
          <g key={n}>
            <Num x={22} y={326 + i * 17} n={Number(n)} r={7.2} />
            <T x={36} y={329.4 + i * 17} size={9.8} tone="mute" weight={650}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

const infoWhere: FigureDef = {
  id: "info-where",
  h: 414,
  title: "어떤 정보를 어디서 볼 수 있나요?",
  alt: "줄 하나에 대한 정보가 건반, 정보 패널, 자세히 보기 시트 중 어디에 나오는지 정리한 표입니다. 현 번호, 계이름, 구음, 담당 손가락은 세 곳 모두에 나옵니다. 음높이와 진동수는 정보 패널과 자세히 보기에 나옵니다. 실음과 기보음, 같은 계이름 줄은 자세히 보기에만 나옵니다. 소리 막대는 정보 패널에만 있습니다.",
  caption: "찾는 정보가 안 보이면 이 표를 보세요. 가장 자세한 정보는 건반을 꾹 눌러 여는 ‘자세히 보기’에 있어요.",
  draw: () => {
    const cols = [
      { cx: 196, w: 50, t: "건반" },
      { cx: 252, w: 58, t: "정보 패널" },
      { cx: 316, w: 62, t: "자세히 보기" },
    ] as const;
    const rows: readonly { t: string; sub?: string; v: readonly (boolean | string)[] }[] = [
      { t: "현 번호", v: [true, true, true] },
      { t: "계이름", sub: "자세히 보기는 두 가지 표기", v: [true, true, true] },
      { t: "구음", sub: "건반은 설정에서 켜고 꺼요", v: ["설정", true, true] },
      { t: "음높이(예: A3)", v: [false, true, true] },
      { t: "진동수(Hz)", v: [false, true, true] },
      { t: "담당 손가락", sub: "건반은 색띠로 알려 줘요", v: ["색띠", true, true] },
      { t: "실음 · 기보음", v: [false, false, true] },
      { t: "같은 계이름 줄", v: [false, false, true] },
      { t: "소리 막대", sub: "소리가 잦아드는 모습", v: [false, true, false] },
    ];
    const top = 62;
    const step = 36;
    return (
      <g>
        {cols.map((c) => (
          <Chip key={c.t} x={c.cx - c.w / 2} y={12} w={c.w} h={26} tone="onInk" fill={C.ink} stroke="none" size={10.4} weight={850} r={9}>
            {c.t}
          </Chip>
        ))}
        <T x={14} y={30} size={10.4} tone="mute" weight={750}>
          줄 하나에 대한 정보
        </T>
        {rows.map((r, i) => {
          const y = top + i * step;
          return (
            <g key={r.t}>
              <rect x={10} y={y - 14} width={340} height={step - 2} rx={8} fill={i % 2 ? "none" : C.lb} />
              <T x={16} y={r.sub ? y - 1 : y + 4} size={10.8} weight={850}>
                {r.t}
              </T>
              {r.sub && (
                <T x={16} y={y + 12} size={9} tone="mute" weight={600}>
                  {r.sub}
                </T>
              )}
              {r.v.map((v, j) => (
                <g key={cols[j].t}>
                  {v === false ? (
                    <line x1={cols[j].cx - 5} y1={y + 3} x2={cols[j].cx + 5} y2={y + 3} stroke={C.gridDk} strokeWidth={2} strokeLinecap="round" />
                  ) : typeof v === "string" ? (
                    <g>
                      <Tick x={cols[j].cx - 14} y={y + 3} r={7} />
                      <T x={cols[j].cx - 4} y={y + 7} size={9.4} tone="mute" weight={750}>
                        {v}
                      </T>
                    </g>
                  ) : (
                    <Tick x={cols[j].cx} y={y + 3} r={7.5} />
                  )}
                </g>
              ))}
            </g>
          );
        })}
        <T x={14} y={top + rows.length * step + 8} size={9.6} tone="mute" weight={600}>
          ✓ 나와요 · — 안 나와요 (건반은 이름·번호·색이 작게 들어가요)
        </T>
      </g>
    );
  },
};

/* ════════ 5장 · 배·청 표기의 규칙 ════════ */

const baeCheongRule: FigureDef = {
  id: "bae-cheong-rule",
  h: 286,
  title: "‘배·청’ 이름이 붙는 규칙",
  alt: "열두 줄에 번호를 붙이고 세 구간으로 나눈 그림입니다. 1에서 3현은 계이름 앞에 배가 붙어 배솔, 배도, 배레입니다. 4에서 8현은 계이름 그대로 솔, 라, 도, 레, 미입니다. 9에서 12현은 앞에 청이 붙어 청솔, 청라, 청도, 청레입니다. 각 줄 아래에는 어린이 표기인 낮은솔부터 높은레가 작게 있습니다.",
  caption: "배·청 표기는 번호 구간으로 정해져요: 1~3현은 ‘배’, 9~12현은 ‘청’, 가운데 4~8현은 그대로예요.",
  draw: () => {
    const x0 = 11;
    const w = 27.6;
    const bands = [
      { from: 1, to: 3, t: "1~3현 → 앞에 ‘배’", tone: "onTintRed", fill: C.redTint },
      { from: 4, to: 8, t: "4~8현 → 그대로", tone: "onLb", fill: C.lb },
      { from: 9, to: 12, t: "9~12현 → 앞에 ‘청’", tone: "onTintGreen", fill: C.greenTint },
    ] as const;
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          줄 번호 → 국악식 표기(설정 → 계이름 표기 → 배·청)
        </T>
        {STRING_DATA.map((d, i) => {
          const x = x0 + i * w;
          return (
            <g key={d.n}>
              <rect x={x + 1} y={36} width={w - 2} height={92} rx={7} fill={C.cream} stroke={C.grid} />
              <circle cx={x + w / 2} cy={52} r={9} fill={FINGER_COLOR[d.finger]} />
              <T x={x + w / 2} y={55.6} size={9.6} tone={fingerText(d.finger)} weight={850} anchor="middle">
                {String(d.n)}
              </T>
              <T x={x + w / 2} y={86} size={10.4} weight={900} anchor="middle">
                {labelFor(d, "gugak")}
              </T>
              <line x1={x + 5} y1={96} x2={x + w - 5} y2={96} stroke={C.grid} strokeDasharray="2 2" />
              <T x={x + w / 2} y={113} size={8.6} tone="mute" weight={650} anchor="middle">
                {labelFor(d, "kid")}
              </T>
            </g>
          );
        })}
        <T x={14} y={142} size={9.4} tone="mute" weight={650}>
          위 = 배·청 표기 · 아래 작은 글씨 = 처음 설정(낮은·높은) 표기
        </T>
        {bands.map((b) => {
          const bx = x0 + (b.from - 1) * w + 1;
          const bw = (b.to - b.from + 1) * w - 2;
          return (
            <g key={b.t}>
              <path d={`M${bx} 154 v6 h${bw} v-6`} fill="none" stroke={C.gridDk} strokeWidth={1.4} />
              <rect x={bx} y={166} width={bw} height={26} rx={9} fill={b.fill} />
              <T x={bx + bw / 2} y={183} size={b.to - b.from < 3 ? 8.8 : 9.8} tone={b.tone} weight={850} anchor="middle">
                {b.t}
              </T>
            </g>
          );
        })}
        <rect x={12} y={208} width={336} height={66} rx={11} fill={C.lb} />
        <T x={22} y={228} size={10.2} weight={800} lh={1.45}>
          {"‘배’는 낮은 쪽, ‘청’은 높은 쪽을 가리키는 국악의 옥타브\n관행을 계이름에 빌려 쓴 표기예요. 번호 구간으로 정한 이\n앱의 약속이라, 줄은 그대로고 이름표만 바뀌어요."}
        </T>
      </g>
    );
  },
};

export const figsG: FigureDef[] = [whatIsApp, firstRun, quickStart, readingPaths, manualUi, headerStates, holdTimer, panelStates, fingerSheet, infoWhere, baeCheongRule];
