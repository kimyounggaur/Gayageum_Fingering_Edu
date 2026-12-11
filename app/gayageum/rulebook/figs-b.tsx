import { FINGER_COLOR, STRING_DATA, SOLFEGE_FAMILY, labelFor, type Finger } from "../../data";
import { Arrow, C, Chip, FDot, FigureDef, LeftHand, Num, Panel, RightHand, Stage, Switch, T, fingerFill, fingerText, fingerTint } from "./kit";
import { APP_H, APP_W, AppScreen, Crop, DecayBars, FingerChip3, MInfo, MQuick, NoteGlyph, PAPER, ZONE } from "./mock";

export const sheetCard = (x: number, y: number, w: number, h: number) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={16} fill={PAPER} stroke={C.gridDk} strokeOpacity={0.5} />
    <rect x={x + w / 2 - 18} y={y + 7} width={36} height={4} rx={2} fill={C.grid} />
  </g>
);

export const sheetHead = (x: number, y: number, w: number, title: string) => (
  <g>
    <T x={x + 18} y={y + 40} size={14.5} weight={850} ls={-0.5}>
      {title}
    </T>
    <T x={x + w - 22} y={y + 42} size={20} tone="mute" weight={400} anchor="middle">
      ×
    </T>
    <line x1={x} y1={y + 52} x2={x + w} y2={y + 52} stroke={C.grid} strokeOpacity={0.7} />
  </g>
);

/* ════════ 4장 · 정보 패널과 소리 읽기 ════════ */

const panelAnatomy: FigureDef = {
  id: "panel-anatomy",
  h: 286,
  title: "정보 패널 읽는 법",
  alt: "정보 패널을 확대해 다섯 부분에 번호를 붙였습니다. 1 큰 글자의 계이름, 2 현 번호·구음·음높이·진동수, 3 손가락 칩, 4 요성을 켰을 때 나타나는 왼손 표시, 5 오른쪽 끝의 소리 감쇠 막대입니다.",
  caption: "줄을 하나 누르면 정보 패널이 채워져요. 요성을 켜 두었을 때의 모습으로 그렸어요.",
  draw: (fid) => {
    const k = 0.86;
    const x0 = (360 - APP_W * k) / 2;
    const y0 = 20;
    const p = (px: number, py: number) => [x0 + px * k, y0 + py * k] as const;
    /* 번호표는 글자 위가 아니라 글자 옆 빈 곳에 둔다(좌표는 앱 화면 px) */
    const marks: readonly [number, number, number][] = [
      [1, 112, 8],
      [2, 292, 14],
      [3, 128, 80],
      [4, 232, 68],
      [5, 326, 52],
    ];
    return (
      <g>
        <Panel x={x0 - 2} y={y0 - 2} w={APP_W * k + 4} h={ZONE.info * k + 4} r={8} fill={PAPER} stroke={C.grid} />
        <g transform={`translate(${x0} ${y0}) scale(${k})`}>
          <MInfo id={fid} y={0} active={10} yoseong level={0.62} line={false} />
        </g>
        {marks.map(([n, px, py]) => {
          const [cx, cy] = p(px, py);
          return <Num key={n} x={cx} y={cy} n={n} r={9.5} />;
        })}
        {[
          ["큰 글자 = 계이름", "설정의 표기(낮은·높은 / 배·청 / G2·C3)를 따라가요"],
          ["10현 · 구음 칭 · A4 · 440.00 Hz", "현 번호 · 구음 · 음높이 · 진동수(헤르츠)"],
          ["손가락 칩 ‘모지로 뜯기 ⓘ’", "누르면 손가락 배정 안내가 열려요"],
          ["왼손: 요성(농현)", "요성을 켰을 때만 나타나요"],
          ["소리 막대", "빨간 막대 다섯 개가 소리 크기를 따라 줄어요"],
        ].map(([a, b], i) => {
          const y = 136 + i * 29;
          return (
            <g key={a}>
              <Num x={22} y={y} n={i + 1} r={9.5} />
              <T x={40} y={y + 3} size={11.5} weight={850}>
                {a}
              </T>
              <T x={40} y={y + 17} size={10} tone="mute" weight={500}>
                {b}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const decayMeter: FigureDef = {
  id: "decay-meter",
  h: 304,
  title: "소리 막대는 이렇게 줄어요",
  alt: "시간이 지나면서 소리의 크기가 빠르게 줄었다가 긴 꼬리를 남기고 사라지는 곡선입니다. 곡선 위의 점 다섯 개는 막대가 하나씩 꺼지는 순간이고, 곡선 아래에 그때의 막대 모습이 시간순으로 놓여 있습니다. 처음에는 다섯 막대가 모두 켜져 있다가 0.03초, 0.1초, 0.2초, 0.35초, 0.7초쯤에 하나씩 흐려집니다.",
  caption: "막대는 처음에 빠르게 줄고, 마지막 꼬리는 길게 이어져요. 소리가 다 사라질 때까지는 줄에 따라 약 2~3초 걸려요(낮은 줄이 더 오래).",
  draw: (fid) => {
    const px0 = 44;
    const px1 = 340;
    const top = 38;
    const bot = 138;
    const xAt = (p: number) => px0 + p * (px1 - px0);
    const level = (p: number) => Math.pow(0.0002, p);
    const yAt = (lv: number) => bot - lv * (bot - top);
    const pts: string[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const p = i / 60;
      pts.push(`${xAt(p).toFixed(1)},${yAt(level(p)).toFixed(1)}`);
    }
    /* 막대가 하나씩 꺼지는 순간 — 앱의 감쇠 곡선(0.0002^진행)에서 소리 크기가 0.9·0.7·0.5·0.3·0.1이 되는 때 */
    const snaps = [
      { p: 0.012, t: "0.03초" },
      { p: 0.042, t: "0.1초" },
      { p: 0.081, t: "0.2초" },
      { p: 0.141, t: "0.35초" },
      { p: 0.27, t: "0.7초" },
    ];
    const bw = 54;
    const gapx = 10;
    const rx0 = (360 - (snaps.length * bw + (snaps.length - 1) * gapx)) / 2;
    const ry = 208;
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          소리 크기(막대가 켜지는 정도)
        </T>
        {[0.9, 0.7, 0.5, 0.3, 0.1].map((t) => (
          <g key={t}>
            <line x1={px0} y1={yAt(t)} x2={px1} y2={yAt(t)} stroke={C.grid} strokeDasharray="3 3" />
            <T x={px0 - 6} y={yAt(t) + 3.5} size={9.5} tone="mute" weight={600} anchor="end">
              {t.toFixed(1)}
            </T>
          </g>
        ))}
        <line x1={px0} y1={bot} x2={px1} y2={bot} stroke={C.ink} strokeWidth={1.4} />
        <line x1={px0} y1={top - 6} x2={px0} y2={bot} stroke={C.ink} strokeWidth={1.4} />
        <polyline points={pts.join(" ")} fill="none" stroke={C.red} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        {snaps.map((s, i) => (
          <Num key={s.t} x={xAt(s.p) + (i === 0 ? 9 : 10)} y={yAt(level(s.p)) - (i === 0 ? 9 : 5)} n={i + 1} r={8} />
        ))}
        <Arrow x1={px0} y1={bot + 14} x2={px1 - 2} y2={bot + 14} color={C.muted} w={1.5} head={6} />
        <T x={px0} y={bot + 30} size={10} tone="mute" weight={600}>
          소리를 낸 순간
        </T>
        <T x={px1} y={bot + 30} size={10} tone="mute" weight={600} anchor="end">
          시간 → 다 사라질 때까지
        </T>
        <T x={14} y={ry - 14} size={10.5} weight={850}>
          막대가 하나씩 꺼지는 순간 (2.5초 가는 줄 기준)
        </T>
        {snaps.map((s, i) => {
          const x = rx0 + i * (bw + gapx);
          return (
            <g key={s.t}>
              <rect x={x} y={ry} width={bw} height={42} rx={9} fill={C.cream} stroke={C.grid} />
              <DecayBars x={x + (bw - 32) / 2} y={ry + 8} level={[0.9, 0.7, 0.5, 0.3, 0.1][i]} id={`${fid}-${i}`} />
              <Num x={x + 9} y={ry + 9} n={i + 1} r={8} />
              <T x={x + bw / 2} y={ry + 58} size={10} tone="mute" weight={700} anchor="middle">
                {s.t}
              </T>
            </g>
          );
        })}
        <T x={180} y={ry + 84} size={10.5} tone="red" weight={800} anchor="middle">
          앞쪽에서 막대가 빠르게 줄고, 뒤쪽 꼬리는 길게 이어져요
        </T>
      </g>
    );
  },
};

const detailSheet: FigureDef = {
  id: "detail-sheet",
  h: 430,
  title: "‘자세히 보기’ 시트",
  alt: "건반을 0.6초 이상 누르면 열리는 자세히 보기 시트입니다. 맨 위에 10현 높은라 A4, 이어서 어린이 표기·국악식 차용 표기·과학적 피치·구음·실음과 기보음·담당 손가락의 여섯 칸, 진동수 안내, 같은 계이름 줄, 손가락 배정 안내로 가는 링크가 있습니다.",
  caption: "건반을 0.6초 넘게 꾹 누르면 열려요. 이 줄의 이름과 높이를 여러 가지 방식으로 한꺼번에 보여 줘요.",
  draw: () => {
    const d = STRING_DATA[9];
    const sx = 10;
    const sw = 340;
    const cx = sx + 16;
    const cw = sw - 32;
    const cells: readonly [string, string][] = [
      ["어린이 표기", d.label],
      ["국악식 차용 표기", labelFor(d, "gugak")],
      ["과학적 피치", d.pitch],
      ["구음", d.gueum],
      ["실음 / 기보음", `${d.pitch} / ${d.wr}`],
      ["담당 손가락", d.finger],
    ];
    const gy = 130;
    return (
      <g>
        {sheetCard(sx, 8, sw, 318)}
        {sheetHead(sx, 8, sw, `${d.n}현 자세히 보기`)}
        <g>
          <rect x={cx} y={74} width={cw} height={44} rx={8} fill={C.lb} />
          <rect x={cx} y={74} width={5} height={44} rx={2} fill={FINGER_COLOR[d.finger]} />
          <T x={cx + 18} y={103} size={11} tone="mute" weight={600}>
            {`${d.n}현`}
          </T>
          <T x={cx + 52} y={105} size={24} weight={900} ls={-1.6}>
            {d.label}
          </T>
          <T x={cx + cw - 12} y={103} size={11} tone="mute" weight={600} anchor="end">
            {d.pitch}
          </T>
        </g>
        {cells.map(([dt, dd], i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = cx + col * (cw / 2);
          const y = gy + row * 36;
          return (
            <g key={dt}>
              <rect x={x} y={y} width={cw / 2} height={36} fill="none" stroke={C.grid} />
              <T x={x + 10} y={y + 14} size={9.5} tone="mute" weight={600}>
                {dt}
              </T>
              <T x={x + 10} y={y + 29} size={12.5} weight={850}>
                {dd}
              </T>
            </g>
          );
        })}
        <g>
          <rect x={cx} y={246} width={cw} height={26} rx={5} fill="#EDF2E9" />
          <rect x={cx} y={246} width={4} height={26} rx={2} fill={C.green} />
          <T x={cx + 14} y={263} size={10} weight={500} tone="mute">
            {`${d.freq.toFixed(2)} Hz · 12평균율(A4=440Hz) 참고치`}
          </T>
        </g>
        <T x={cx + 2} y={291} size={10.5} tone="mute" weight={500}>
          같은 계이름 라: 5현 · 10현
        </T>
        <T x={cx + 2} y={313} size={11} tone="red" weight={850}>
          손가락 배정 근거와 안내 보기 →
        </T>
        <Num x={cx + 144} y={96} n={1} r={9} />
        <Num x={cx + cw / 2 - 14} y={gy + 18} n={2} r={9} />
        <Num x={cx + cw - 14} y={gy + 54} n={3} r={9} />
        <Num x={cx + 138} y={287} n={4} r={9} />
        <Num x={cx + 168} y={309} n={5} r={9} />
        {[
          "맨 위 — 이 줄의 번호·이름·음높이",
          "표기 비교 — 어린이 표기와 국악식 차용 표기",
          "구음 · 실음/기보음 · 담당 손가락",
          "같은 계이름 — 소리 이름이 같은 줄들",
          "링크 — 손가락 배정 안내 시트로 이동",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={350 + i * 17} n={i + 1} r={7.5} />
            <T x={36} y={353.5 + i * 17} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

/* ════════ 5장 · 계이름 표기와 구음 ════════ */

const notationCompare: FigureDef = {
  id: "notation-compare",
  h: 330,
  title: "계이름 표기 세 가지",
  alt: "열두 줄의 계이름을 세 가지 표기로 나란히 놓은 표입니다. 어린이 표기(낮은솔부터 높은레), 국악식 차용 표기(배솔부터 청레), 과학적 피치(G2부터 D5)이며 줄 번호는 1에서 12입니다.",
  caption: "표기는 바뀌어도 줄은 그대로예요. 도움말(?) → 설정 → 계이름 표기에서 바꿔요.",
  draw: () => {
    const top = 62;
    const step = 20;
    const cols = [
      { x: 14, w: 40, head: "현", sub: "" },
      { x: 60, w: 92, head: "낮은·높은", sub: "처음 설정" },
      { x: 158, w: 92, head: "배·청", sub: "국악식 차용" },
      { x: 256, w: 90, head: "G2·C3", sub: "과학적 피치" },
    ];
    return (
      <g>
        {cols.map((c) => (
          <g key={c.head}>
            <Chip x={c.x} y={12} w={c.w} h={22} tone={c.sub ? "onInk" : "mute"} fill={c.sub ? C.ink : C.lb} stroke="none" size={11.5}>
              {c.head}
            </Chip>
            {c.sub && (
              <T x={c.x + c.w / 2} y={48} size={9.5} tone="mute" weight={600} anchor="middle">
                {c.sub}
              </T>
            )}
          </g>
        ))}
        {STRING_DATA.map((d, i) => {
          const y = top + i * step;
          return (
            <g key={d.n}>
              <rect x={10} y={y - 14} width={340} height={19} rx={5} fill={i % 2 ? "none" : C.lb} />
              <rect x={14} y={y - 11} width={3} height={13} rx={1.5} fill={FINGER_COLOR[d.finger]} />
              <T x={24} y={y} size={11} weight={800}>
                {String(d.n)}
              </T>
              <T x={cols[1].x + cols[1].w / 2} y={y} size={11.5} weight={800} anchor="middle">
                {labelFor(d, "kid")}
              </T>
              <T x={cols[2].x + cols[2].w / 2} y={y} size={11.5} weight={800} anchor="middle">
                {labelFor(d, "gugak")}
              </T>
              <T x={cols[3].x + cols[3].w / 2} y={y} size={11.5} weight={800} anchor="middle">
                {labelFor(d, "pitch")}
              </T>
            </g>
          );
        })}
        <T x={14} y={322} size={10} tone="mute" weight={500}>
          ‘배·청’은 국악의 옥타브 관행을 계이름에 빌려 쓴 표기예요.
        </T>
      </g>
    );
  },
};

const gueumToggle: FigureDef = {
  id: "gueum-toggle",
  h: 282,
  title: "구음 표시 켜기·끄기",
  alt: "설정의 구음 표시 스위치와 그 결과입니다. 켜면 건반 아래쪽에 청, 흥, 둥 같은 구음이 보이고, 끄면 구음 글자가 사라져 칸이 한결 단순해집니다. 아래에는 1현부터 12현까지 구음 열두 가지가 현 번호와 함께 놓여 있습니다.",
  caption: "구음은 줄 소리를 입으로 부르는 이름이에요. 익숙해지면 끄고 연습해도 좋아요.",
  draw: () => {
    const kw = 42;
    const kg = 5;
    const key = (x: number, y: number, d: (typeof STRING_DATA)[number], showG: boolean) => (
      <g key={`${x}-${d.n}`}>
        <rect x={x} y={y} width={kw} height={64} rx={10} fill={C.cream} stroke={C.grid} />
        <rect x={x} y={y + 7} width={3} height={50} rx={1.5} fill={FINGER_COLOR[d.finger]} />
        <T x={x + kw / 2 + 1} y={y + 17} size={11} weight={850} anchor="middle">
          {String(d.n)}
        </T>
        <T x={x + kw / 2 + 1} y={y + 40} size={12.5} weight={900} anchor="middle" ls={-0.8}>
          {d.label}
        </T>
        {showG && (
          <T x={x + kw / 2 + 1} y={y + 55} size={9.5} tone="mute" weight={650} anchor="middle">
            {d.gueum}
          </T>
        )}
      </g>
    );
    const three = STRING_DATA.slice(0, 3);
    const colW = 3 * kw + 2 * kg;
    const xOn = 24;
    const xOff = 360 - 24 - colW;
    const cw = 52;
    const cg = 4.8;
    return (
      <g>
        <Panel x={12} y={12} w={336} h={52} r={10} fill={C.cream} />
        <T x={26} y={34} size={12} weight={850}>
          구음 표시
        </T>
        <T x={26} y={51} size={10} tone="mute" weight={500}>
          버튼에 청·흥·둥 같은 구음을 표시합니다.
        </T>
        <Switch x={298} y={29} on />
        <T x={xOn} y={90} size={12} tone="green" weight={850}>
          켜짐
        </T>
        <T x={xOff} y={90} size={12} tone="red" weight={850}>
          꺼짐
        </T>
        {three.map((d, i) => key(xOn + i * (kw + kg), 98, d, true))}
        {three.map((d, i) => key(xOff + i * (kw + kg), 98, d, false))}
        <line x1={180} y1={92} x2={180} y2={160} stroke={C.grid} strokeDasharray="3 3" />
        <T x={14} y={196} size={10.5} weight={850}>
          구음 열두 가지 (현 번호 순서)
        </T>
        {STRING_DATA.map((d, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          return (
            <Chip key={d.n} x={12 + col * (cw + cg)} y={204 + row * 32} w={cw} h={26} tone={fingerTint(d.finger)} fill={fingerFill(d.finger)} stroke={FINGER_COLOR[d.finger]} size={10.5} weight={800}>
              {`${d.n} ${d.gueum}`}
            </Chip>
          );
        })}
      </g>
    );
  },
};

const solFamily: FigureDef = {
  id: "sol-family",
  h: 318,
  title: "같은 계이름끼리 묶어 보기",
  alt: "열두 줄을 계이름별로 묶었습니다. 솔은 1, 4, 9현, 도는 2, 6, 11현, 레는 3, 7, 12현, 라는 5, 10현, 미는 8현입니다. 같은 계이름은 옥타브만 다른 같은 이름의 음입니다.",
  caption: "이 앱의 열두 줄은 솔·라·도·레·미, 다섯 가지 계이름이 옥타브를 바꿔 되풀이돼요. 같은 계이름 줄은 소리를 낼 때 서로 아주 살짝 함께 울려요(공명).",
  draw: () => {
    const names = ["솔", "라", "도", "레", "미"] as const;
    const x0 = 66;
    const gap = 23.4;
    return (
      <g>
        {Array.from({ length: 12 }, (_, i) => (
          <T key={i} x={x0 + i * gap + 0} y={22} size={9.5} tone="mute" weight={700} anchor="middle">
            {String(i + 1)}
          </T>
        ))}
        {names.map((sol, r) => {
          const y = 56 + r * 48;
          const family = SOLFEGE_FAMILY[sol];
          return (
            <g key={sol}>
              <Chip x={12} y={y - 14} w={36} h={28} tone="onInk" fill={C.ink} stroke="none" size={13}>
                {sol}
              </Chip>
              <line x1={x0 - 10} y1={y} x2={x0 + 11 * gap + 10} y2={y} stroke={C.grid} />
              {STRING_DATA.map((d, i) => {
                const on = family.includes(d.n);
                return on ? (
                  <g key={d.n}>
                    <circle cx={x0 + i * gap} cy={y} r={9.5} fill={FINGER_COLOR[d.finger]} />
                    <T x={x0 + i * gap} y={y + 3.6} size={9.5} tone={fingerText(d.finger)} weight={850} anchor="middle">
                      {String(d.n)}
                    </T>
                  </g>
                ) : (
                  <circle key={d.n} cx={x0 + i * gap} cy={y} r={2.6} fill={C.grid} />
                );
              })}
              <T x={x0 - 10} y={y + 24} size={10} tone="mute" weight={600}>
                {family.map((n) => `${n}현 ${STRING_DATA[n - 1].pitch}`).join("  ·  ")}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 6장 · 요성(농현) ════════ */

const yoseongToggle: FigureDef = {
  id: "yoseong-toggle",
  h: 300,
  title: "요성을 켜는 두 곳",
  alt: "요성을 켜는 방법 두 가지입니다. 화면의 빠른 조작줄에서 요성 단추를 누르거나, 도움말의 설정 탭에서 요성(농현) 스위치를 켭니다. 켜면 정보 패널에 왼손: 요성(농현)이 나타납니다.",
  caption: "어느 쪽에서 켜도 같은 설정이에요. 켜 두면 줄을 누를 때마다 왼손이 함께 움직여요.",
  draw: (fid) => {
    const d = STRING_DATA[4];
    return (
      <g>
        <defs>
          <linearGradient id={`${fid}-fade`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={PAPER} stopOpacity="0" />
            <stop offset="1" stopColor={PAPER} stopOpacity="1" />
          </linearGradient>
        </defs>
        <Num x={22} y={22} n={1} r={10} />
        <T x={40} y={26} size={12} weight={850}>
          화면의 빠른 조작줄
        </T>
        <Panel x={12} y={36} w={336} h={50} r={8} fill={PAPER} stroke={C.grid} />
        <Crop x={15} y={39} w={330} h={44} vx={0} vy={0} vw={330} vh={44}>
          <MQuick yoseong y={0} />
        </Crop>
        <rect x={321} y={38} width={26} height={46} fill={`url(#${fid}-fade)`} />
        <rect x={23} y={38} width={66} height={48} rx={12} fill="none" stroke={C.red} strokeWidth={2.2} />
        <Num x={22} y={110} n={2} r={10} />
        <T x={40} y={114} size={12} weight={850}>
          도움말(?) → 설정 탭
        </T>
        <Panel x={12} y={124} w={336} h={58} r={10} fill={C.cream} />
        <T x={26} y={146} size={12} weight={850}>
          요성(농현)
        </T>
        <T x={26} y={163} size={10} tone="mute" weight={500}>
          왼손 누름과 2.9Hz 상향 농현을 더합니다.
        </T>
        <Switch x={298} y={142} on />
        <Num x={22} y={206} n={3} r={10} />
        <T x={40} y={210} size={12} weight={850}>
          켜면 정보 패널에 이렇게 나와요
        </T>
        <Panel x={12} y={220} w={336} h={66} r={8} fill={PAPER} stroke={C.grid} />
        <T x={26} y={250} size={24} weight={900} ls={-1.9}>
          {d.sol}
        </T>
        <T x={52} y={248} size={10} tone="mute" weight={500}>
          {`${d.n}현 · 구음 ${d.gueum} · ${d.pitch} · ${d.freq.toFixed(2)} Hz`}
        </T>
        <rect x={24} y={258} width={98} height={22} rx={11} fill={C.cream} stroke={C.gridDk} />
        <circle cx={37} cy={269} r={4.2} fill={FINGER_COLOR[d.finger]} stroke={C.brown} strokeWidth={0.9} />
        <T x={46} y={272.5} size={10.5} weight={750}>
          {`${d.finger}로 뜯기 ⓘ`}
        </T>
        <T x={134} y={273} size={10.5} tone="green" weight={850}>
          왼손: 요성(농현)
        </T>
        <DecayBars x={296} y={250} level={0.5} id={fid} />
      </g>
    );
  },
};

const yoseongCurve: FigureDef = {
  id: "yoseong-curve",
  h: 330,
  title: "음높이가 출렁이는 모습",
  alt: "시간에 따른 음높이 그래프 두 장입니다. 요성을 끄면 음높이가 평평한 선이고, 켜면 접촉 0.15초 뒤부터 약 0.9초 동안 1초에 약 3번씩, 원래 음에서 위쪽으로만 출렁였다가 가라앉습니다.",
  caption: "요성은 원래 음에서 위로 올라갔다 내려오기를 1초에 약 3번(2.9Hz) 되풀이해요. 올라가는 폭은 최대 반음 가까이(약 90센트)예요.",
  draw: () => {
    const px0 = 40;
    const w = 290;
    const secs = 1.4;
    const xAt = (t: number) => px0 + (t / secs) * w;
    const plot = (top: number, label: string, on: boolean) => {
      const base = top + 84;
      const rise = 62;
      const pts: string[] = [];
      for (let i = 0; i <= 280; i += 1) {
        const t = (i / 280) * secs;
        let dev = 0;
        if (on && t >= 0.15 && t <= 1.05) {
          const u = t - 0.15;
          const fade = Math.min(1, u / 0.1, (0.9 - u) / 0.1);
          dev = 0.5 * (1 - Math.cos(2 * Math.PI * 2.9 * u)) * Math.max(0, fade);
        }
        pts.push(`${xAt(t).toFixed(1)},${(base - dev * rise).toFixed(1)}`);
      }
      return (
        <g>
          <T x={14} y={top + 14} size={12} tone={on ? "green" : "mute"} weight={850}>
            {label}
          </T>
          <line x1={px0} y1={base} x2={px0 + w} y2={base} stroke={C.grid} strokeDasharray="3 3" />
          <line x1={px0} y1={top + 18} x2={px0} y2={base + 6} stroke={C.ink} strokeWidth={1.3} />
          <line x1={px0} y1={base + 6} x2={px0 + w} y2={base + 6} stroke={C.ink} strokeWidth={1.3} />
          <polyline points={pts.join(" ")} fill="none" stroke={on ? C.green : C.muted} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
          <T x={px0 - 5} y={base + 3.5} size={9.5} tone="mute" weight={600} anchor="end">
            원래 음
          </T>
        </g>
      );
    };
    return (
      <g>
        {plot(8, "요성 끔 — 평평해요", false)}
        {plot(128, "요성 켬 — 위로 출렁여요", true)}
        <line x1={xAt(0.15)} y1={146} x2={xAt(0.15)} y2={226} stroke={C.red} strokeDasharray="3 3" />
        <line x1={xAt(1.05)} y1={146} x2={xAt(1.05)} y2={226} stroke={C.red} strokeDasharray="3 3" />
        <T x={xAt(0.15) - 4} y={258} size={10} tone="red" weight={800} anchor="end">
          0.15초 시작
        </T>
        <T x={xAt(1.05) + 4} y={258} size={10} tone="red" weight={800}>
          1.05초쯤 끝
        </T>
        <T x={px0} y={272} size={10} tone="mute" weight={600}>
          소리를 낸 순간(0초)
        </T>
        <Arrow x1={px0} y1={282} x2={px0 + w} y2={282} color={C.muted} w={1.5} head={6} />
        <T x={px0 + w} y={296} size={10} tone="mute" weight={600} anchor="end">
          시간(초)
        </T>
        <T x={180} y={318} size={10.5} tone="mute" weight={500} anchor="middle">
          올라가는 폭은 최대 약 90센트(반음 = 100센트)
        </T>
      </g>
    );
  },
};

const yoseongTimeline: FigureDef = {
  id: "yoseong-timeline",
  h: 336,
  title: "요성이 일어나는 순서",
  alt: "요성을 켜고 줄을 눌렀을 때의 순서를 네 장면으로 보여 줍니다. 두 손이 줄로 이동하고, 오른손이 줄에 닿아 소리가 시작되고, 0.15초 뒤 왼손이 흔들리며 초록 물결이 줄 위에 나타나고, 1초쯤 뒤 물결이 사라집니다.",
  caption: "소리가 나고 0.15초 뒤에 요성이 시작돼요. 요성이 끝나도 소리는 잠시 더 울려요.",
  draw: (fid) => {
    const n = 6;
    const d = STRING_DATA[n - 1];
    const frames = [
      { t: "누름", sub: "두 손이 줄로 이동", wave: 0, contact: false },
      { t: "0초", sub: "오른손이 줄에 닿아 소리 시작", wave: 0, contact: true },
      { t: "0.15초", sub: "왼손이 흔들리기 시작", wave: 1, contact: true },
      { t: "1초쯤", sub: "물결이 사라져요", wave: 0.35, contact: true },
    ];
    return (
      <g>
        {frames.map((f, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 12 + col * 172;
          const y = 12 + row * 156;
          return (
            <g key={f.t}>
              <Panel x={x} y={y} w={164} h={146} r={10} fill={C.cream} />
              <Num x={x + 16} y={y + 18} n={i + 1} r={9.5} />
              <T x={x + 32} y={y + 22} size={12.5} weight={850}>
                {f.t}
              </T>
              <svg x={x + 6} y={y + 30} width={152} height={86} viewBox="380 150 540 305" overflow="hidden" preserveAspectRatio="xMidYMid slice">
                <Stage id={`${fid}-${i}`} x={148} y={100} w={860} sw={1.7} hl={{ [n]: C.red }}>
                  <LeftHand n={n} id={`${fid}-l${i}`} strong={f.wave > 0} />
                  <RightHand n={n} finger={d.finger} contact={f.contact} id={`${fid}-r${i}`} />
                  {f.wave > 0 && <path d={`M ${d.ax + 52} ${d.y} q 6.5 -4.6 13 0 t 13 0 t 13 0 t 13 0`} fill="none" stroke={C.green} strokeWidth={3} strokeLinecap="round" opacity={f.wave} />}
                </Stage>
              </svg>
              <T x={x + 82} y={y + 134} size={10.5} tone="mute" weight={600} anchor="middle">
                {f.sub}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 7장 · 음계 시연 ════════ */

const scaleSheet: FigureDef = {
  id: "scale-sheet",
  h: 428,
  title: "음계 시연 시트",
  alt: "음계 시연 시트입니다. 위에서부터 방향(오름·내림·왕복), 범위(전체 1에서 12, 저 1에서 4, 중 5에서 8, 고 9에서 12, 가온5음 4에서 8), 빠르기(40에서 120 BPM 슬라이더), 그리고 이 음계 들어보기 단추가 있습니다.",
  caption: "‘♪ 음계’ 단추를 누르면 열려요. 처음에는 오름 · 가온5음 4–8 · 60 BPM으로 맞춰져 있어요.",
  draw: () => {
    const sx = 10;
    const sw = 340;
    const cx = sx + 16;
    const cw = sw - 32;
    const chips = [
      ["전체 1–12", 62],
      ["저 1–4", 46],
      ["중 5–8", 46],
      ["고 9–12", 52],
      ["가온5음 4–8", 84],
    ] as const;
    let cursor = cx;
    return (
      <g>
        {sheetCard(sx, 8, sw, 326)}
        {sheetHead(sx, 8, sw, "음계 시연")}
        <T x={cx} y={84} size={10.5} tone="mute" weight={800}>
          방향
        </T>
        <rect x={cx} y={92} width={cw} height={40} rx={10} fill={C.lb} stroke={C.grid} />
        <rect x={cx + 4} y={96} width={cw / 3 - 6} height={32} rx={8} fill="#FFFDF8" />
        <T x={cx + cw / 6} y={117} size={11.5} tone="red" weight={850} anchor="middle">
          오름
        </T>
        <T x={cx + cw / 2} y={117} size={11.5} tone="mute" weight={800} anchor="middle">
          내림
        </T>
        <T x={cx + (cw * 5) / 6} y={117} size={11.5} tone="mute" weight={800} anchor="middle">
          왕복
        </T>
        <T x={cx} y={156} size={10.5} tone="mute" weight={800}>
          범위
        </T>
        {chips.map(([label, w], i) => {
          const x = cursor;
          cursor += w + 6;
          const selected = i === 4;
          return (
            <Chip key={label} x={x} y={164} w={w} h={28} tone={selected ? "onRed" : "ink"} fill={selected ? C.red : C.cream} stroke={selected ? C.red : C.grid} size={10}>
              {label}
            </Chip>
          );
        })}
        <T x={cx} y={222} size={10.5} tone="mute" weight={600}>
          빠르기
        </T>
        <T x={cx + cw} y={222} size={11.5} tone="red" weight={850} anchor="end">
          60 BPM
        </T>
        <rect x={cx} y={236} width={cw} height={6} rx={3} fill="#E5DCCB" />
        <rect x={cx} y={236} width={cw * 0.25} height={6} rx={3} fill={C.red} />
        <circle cx={cx + cw * 0.25} cy={239} r={9} fill={C.red} stroke="#FFFFFF" strokeWidth={2} />
        <rect x={cx} y={262} width={cw} height={44} rx={12} fill={C.red} />
        <NoteGlyph x={cx + cw / 2 - 68} y={274} size={20} color="#FFFFFF" />
        <T x={cx + cw / 2 - 40} y={289} size={13.5} tone="onRed" weight={850}>
          이 음계 들어보기
        </T>
        <Num x={cx + cw - 9} y={80} n={1} r={9} />
        <Num x={cx + cw - 9} y={152} n={2} r={9} />
        <Num x={cx + cw - 58} y={218} n={3} r={9} />
        <Num x={cx + cw - 16} y={284} n={4} r={9} />
        {[
          "방향 — 오름 · 내림 · 왕복 중 하나",
          "범위 — 어느 줄부터 어느 줄까지 칠지",
          "빠르기 — 40~120 BPM (5씩)",
          "누르면 시트가 닫히고 시연이 시작돼요",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={358 + i * 18} n={i + 1} r={7.5} />
            <T x={36} y={361.5 + i * 18} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

const scaleDirections: FigureDef = {
  id: "scale-directions",
  h: 252,
  title: "오름·내림·왕복",
  alt: "가온5음(4현에서 8현)을 예로 든 세 가지 방향입니다. 오름은 4, 5, 6, 7, 8현 순서, 내림은 8, 7, 6, 5, 4현 순서, 왕복은 4부터 8까지 올라갔다가 7, 6, 5, 4로 내려오는 아홉 음입니다.",
  caption: "가온5음(4–8현)으로 본 세 방향이에요. 왕복은 맨 위 음(8현)을 한 번만 치고 되돌아와요.",
  draw: () => {
    const rows: { name: string; seq: number[]; note: string }[] = [
      { name: "오름", seq: [4, 5, 6, 7, 8], note: "5음" },
      { name: "내림", seq: [8, 7, 6, 5, 4], note: "5음" },
      { name: "왕복", seq: [4, 5, 6, 7, 8, 7, 6, 5, 4], note: "9음" },
    ];
    return (
      <g>
        {rows.map((r, ri) => {
          const y = 40 + ri * 70;
          const gap = r.seq.length > 5 ? 28 : 40;
          const x0 = 96;
          return (
            <g key={r.name}>
              <Chip x={14} y={y - 14} w={52} h={28} tone="onInk" fill={C.ink} stroke="none" size={12.5}>
                {r.name}
              </Chip>
              {r.seq.map((n, i) => {
                const d = STRING_DATA[n - 1];
                const cx = x0 + i * gap;
                return (
                  <g key={`${n}-${i}`}>
                    {i > 0 && <Arrow x1={cx - gap + 11} y1={y} x2={cx - 11} y2={y} color={C.muted} w={1.3} head={5} />}
                    <circle cx={cx} cy={y} r={10} fill={FINGER_COLOR[d.finger]} />
                    <T x={cx} y={y + 3.8} size={10.5} tone={fingerText(d.finger)} weight={850} anchor="middle">
                      {String(n)}
                    </T>
                    <T x={cx} y={y + 26} size={9.5} tone="mute" weight={600} anchor="middle">
                      {d.sol}
                    </T>
                  </g>
                );
              })}
              <T x={40} y={y + 26} size={10} tone="red" weight={800} anchor="middle">
                {r.note}
              </T>
            </g>
          );
        })}
        <T x={14} y={246} size={10} tone="mute" weight={500}>
          동그라미 안 숫자 = 현 번호, 아래 글자 = 계이름
        </T>
      </g>
    );
  },
};

const scaleRanges: FigureDef = {
  id: "scale-ranges",
  h: 306,
  title: "범위 다섯 가지",
  alt: "열두 줄을 가로로 늘어놓고 범위 다섯 가지를 막대로 보여 줍니다. 전체는 1에서 12현, 저는 1에서 4현, 중은 5에서 8현, 고는 9에서 12현, 가온5음은 4에서 8현입니다.",
  caption: "저·중·고는 손가락 색 구역과 똑같이 나뉘어요. ‘가온5음’은 가운데 음 다섯 개(솔·라·도·레·미)만 쳐요.",
  draw: () => {
    const x0 = 18;
    const cw = 27;
    const slot = (n: number) => x0 + (n - 1) * cw;
    const ranges = [
      { label: "전체 1–12", a: 1, b: 12, f: null as Finger | null },
      { label: "저 1–4", a: 1, b: 4, f: "장지" as Finger },
      { label: "중 5–8", a: 5, b: 8, f: "식지" as Finger },
      { label: "고 9–12", a: 9, b: 12, f: "모지" as Finger },
      { label: "가온5음 4–8", a: 4, b: 8, f: null },
    ];
    return (
      <g>
        {STRING_DATA.map((d) => (
          <g key={d.n}>
            <rect x={slot(d.n) + 1} y={14} width={cw - 2} height={34} rx={6} fill={fingerFill(d.finger)} stroke={FINGER_COLOR[d.finger]} />
            <T x={slot(d.n) + cw / 2} y={29} size={11} weight={850} anchor="middle">
              {String(d.n)}
            </T>
            <T x={slot(d.n) + cw / 2} y={42} size={9} tone="mute" weight={600} anchor="middle">
              {d.sol}
            </T>
          </g>
        ))}
        {ranges.map((r, i) => {
          const y = 64 + i * 42;
          const tone = r.f ? fingerText(r.f) : i === 0 ? "onInk" : "onRed";
          const fill = r.f ? FINGER_COLOR[r.f] : i === 0 ? C.ink : C.red;
          return (
            <g key={r.label}>
              <rect x={slot(r.a) + 1} y={y} width={(r.b - r.a + 1) * cw - 2} height={30} rx={15} fill={fill} />
              <T x={slot(r.a) + ((r.b - r.a + 1) * cw) / 2} y={y + 19.5} size={11.5} tone={tone} weight={850} anchor="middle">
                {r.label}
              </T>
            </g>
          );
        })}
        <T x={14} y={286} size={10.5} tone="mute" weight={500}>
          범위 안의 줄만 낮은 쪽부터 차례로 울려요
        </T>
      </g>
    );
  },
};

const scaleBpm: FigureDef = {
  id: "scale-bpm",
  h: 262,
  title: "빠르기(BPM)와 음 사이 간격",
  alt: "시간 눈금 위에 음이 울리는 순간을 점으로 찍은 세 줄입니다. 40BPM은 1.5초마다, 60BPM은 1초마다, 120BPM은 0.5초마다 한 음씩 울립니다.",
  caption: "BPM은 1분에 몇 박인지를 뜻해요. 음계 시연은 박마다 한 음씩 쳐요(간격 = 60초 ÷ BPM).",
  draw: () => {
    const x0 = 52;
    const pps = 90;
    const rows = [
      { bpm: 40, gap: 1.5 },
      { bpm: 60, gap: 1 },
      { bpm: 120, gap: 0.5 },
    ];
    return (
      <g>
        {[0, 1, 2, 3].map((s) => (
          <g key={s}>
            <line x1={x0 + s * pps} y1={26} x2={x0 + s * pps} y2={194} stroke={C.grid} strokeDasharray="2 3" />
            <T x={x0 + s * pps} y={20} size={10} tone="mute" weight={700} anchor="middle">
              {`${s}초`}
            </T>
          </g>
        ))}
        {rows.map((r, i) => {
          const y = 52 + i * 52;
          const dots: number[] = [];
          for (let t = 0; t <= 3.001; t += r.gap) dots.push(t);
          return (
            <g key={r.bpm}>
              <T x={14} y={y + 4} size={11} weight={850}>
                {`${r.bpm}`}
              </T>
              <line x1={x0} y1={y} x2={x0 + 3 * pps} y2={y} stroke={C.grid} />
              {dots.map((t) => (
                <circle key={t} cx={x0 + t * pps} cy={y} r={5.5} fill={r.bpm === 60 ? C.red : C.ink} />
              ))}
              <T x={x0 + 6} y={y + 22} size={10} tone="mute" weight={600}>
                {`${r.gap}초마다 한 음`}
              </T>
            </g>
          );
        })}
        <T x={14} y={214} size={10.5} tone="red" weight={800}>
          빨간 줄 = 처음 설정(60 BPM)
        </T>
        <T x={14} y={234} size={10.5} tone="mute" weight={500}>
          고를 수 있는 범위는 40~120 BPM, 5씩 바뀌어요.
        </T>
        <T x={14} y={252} size={10.5} tone="mute" weight={500}>
          BPM이 클수록 간격이 짧아져 빨라져요.
        </T>
      </g>
    );
  },
};

const scaleRunning: FigureDef = {
  id: "scale-running",
  h: 342,
  title: "음계 시연 중의 화면",
  alt: "음계 시연이 진행되는 화면의 아랫부분입니다. 빠른 조작줄이 빨간 정지 단추로 바뀌어 정지, 현재 음 번호와 전체 음 수, BPM이 보이고, 지금 울리는 5현 건반만 또렷하고 나머지 건반은 흐립니다.",
  caption: "시연 중에는 빠른 조작줄이 ‘정지’ 단추로 바뀌어요. 아무 건반이나 누르면 시연이 멈추고 그 줄이 울려요.",
  draw: (fid) => {
    const k = 0.9;
    const x0 = (360 - APP_W * k) / 2;
    return (
      <g>
        <Panel x={x0 - 2} y={10} w={APP_W * k + 4} h={(APP_H - ZONE.stageBottom) * k + 4} r={8} fill={PAPER} stroke={C.grid} />
        <g transform={`translate(${x0} 12) scale(${k})`}>
          <Crop x={0} y={0} w={APP_W} h={APP_H - ZONE.stageBottom} vx={0} vy={ZONE.stageBottom} vw={APP_W} vh={APP_H - ZONE.stageBottom}>
            <AppScreen id={fid} active={5} scale={{ cur: 2, total: 5, bpm: 60 }} hands={false} />
          </Crop>
        </g>
        <Num x={348} y={98} n={1} r={10} />
        <Num x={x0 + 318 * k - 1} y={12 + (772 - ZONE.stageBottom) * k + 5} n={2} r={10} />
        <Num x={x0 + 199 * k + 2} y={12 + (772 - ZONE.stageBottom) * k + 5} n={3} r={10} />
        {[
          "빨간 줄 — ■ 정지 · 지금 음 / 전체 음 · BPM",
          "지금 울리는 줄(5현)의 건반은 또렷하게",
          "나머지 건반은 흐리게(눌러도 괜찮아요)",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={292 + i * 17} n={i + 1} r={7.5} />
            <T x={36} y={295.5 + i * 17} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

export const figsB: FigureDef[] = [panelAnatomy, decayMeter, detailSheet, notationCompare, gueumToggle, solFamily, yoseongToggle, yoseongCurve, yoseongTimeline, scaleSheet, scaleDirections, scaleRanges, scaleBpm, scaleRunning];

void FDot;
void FingerChip3;
void fingerFill;
