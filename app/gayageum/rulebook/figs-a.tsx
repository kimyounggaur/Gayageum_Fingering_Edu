import { FINGER_COLOR, STRING_DATA, labelFor, yOf } from "../../data";
import { RIGHT_FINGERS } from "../handGeometry";
import { Arrow, C, Chip, FDot, FigureDef, Leader, Num, Panel, RightHand, Stage, T, fingerText } from "./kit";
import { APP_H, APP_W, AppScreen, Crop, DecayBars, MHeader, MInfo, MKey, MKeypad, MLandscape, NoteGlyph, PAGE, PAPER, ZONE } from "./mock";

/* ════════ 1장 · 한눈에 보는 화면 ════════ */

const mapItems: readonly { n: number; title: string; body: string; zone: number }[] = [
  { n: 1, title: "머리줄", body: "매뉴얼·소리·도움말 단추", zone: 26 },
  { n: 2, title: "미니맵", body: "열두 줄 위치를 보고\n눌러서 카메라 이동", zone: 68 },
  { n: 3, title: "무대", body: "가야금과 두 손이\n움직이는 곳", zone: 318 },
  { n: 4, title: "정보 패널", body: "누른 줄의 이름·구음\n음높이·소리 상태", zone: 599 },
  { n: 5, title: "빠른 조작", body: "요성·햅틱·음계 단추\n손가락 색 범례", zone: 669 },
  { n: 6, title: "키패드", body: "열두 줄 건반\n아래줄이 낮은 음", zone: 768 },
];

const screenMap: FigureDef = {
  id: "screen-map",
  h: 424,
  title: "화면 지도",
  alt: "세로 화면의 여섯 구역을 위에서 아래로 보여 줍니다. 1 머리줄, 2 미니맵, 3 무대, 4 정보 패널, 5 빠른 조작, 6 키패드 순서이며 각 구역이 하는 일을 오른쪽 설명과 선으로 이었습니다.",
  caption: "앱 화면은 위에서 아래로 여섯 구역이에요. 번호를 따라 오른쪽 설명을 읽어 보세요.",
  draw: (fid) => {
    const k = 0.46;
    const px = 16;
    const py = 14;
    const ys = mapItems.map((_, i) => 40 + i * 62);
    return (
      <g>
        <g transform={`translate(${px} ${py}) scale(${k})`}>
          <AppScreen id={fid} active={null} />
        </g>
        <rect x={px - 2} y={py - 2} width={APP_W * k + 4} height={APP_H * k + 4} rx={14} fill="none" stroke={C.ink} strokeWidth={2.5} />
        {mapItems.map((it, i) => {
          const zy = py + it.zone * k;
          const ly = ys[i];
          return (
            <g key={it.n}>
              <Leader d={`M${px + APP_W * k - 6} ${zy} L${px + APP_W * k + 12} ${zy} L${214} ${ly}`} />
              <circle cx={px + APP_W * k - 6} cy={zy} r={2.6} fill={C.red} />
              <Num x={224} y={ly} n={it.n} r={10} />
              <T x={242} y={ly + 4} size={12.5} weight={850}>
                {it.title}
              </T>
              <T x={242} y={ly + 20} size={10.5} tone="mute" weight={500} lh={1.3}>
                {it.body}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const headerParts: readonly { n: number; x: number; title: string; body: string }[] = [
  { n: 1, x: 55, title: "앱 이름", body: "빨간 琴 도장과 ‘가야금 운지법’" },
  { n: 2, x: 176, title: "十二 배지", body: "열두 줄을 다 눌러 보면 노랗게 켜져요" },
  { n: 3, x: 250, title: "매뉴얼 단추", body: "지금 보는 이 책을 여는 단추" },
  { n: 4, x: 312, title: "소리 켬·끔", body: "♪는 소리 켬, ♩는 음소거예요" },
  { n: 5, x: 358, title: "도움말", body: "사용법·설정·출처 세 갈래" },
];

const headerZoom: FigureDef = {
  id: "header-zoom",
  h: 262,
  title: "머리줄 단추 읽기",
  alt: "화면 맨 위 머리줄을 확대했습니다. 왼쪽부터 앱 이름, 열두 줄 배지, 매뉴얼 단추, 소리 켬·끔 단추, 도움말 단추가 있고 번호와 설명이 아래에 붙어 있습니다.",
  caption: "매뉴얼 단추는 소리 단추 바로 왼쪽에 있어요. 좁은 화면에서는 책 모양만 보일 수 있어요.",
  draw: (fid) => {
    const k = 0.9;
    const x0 = (360 - APP_W * k) / 2;
    return (
      <g>
        <Panel x={x0 - 2} y={12} w={APP_W * k + 4} h={ZONE.header * k + 4} r={8} fill={C.paper} stroke={C.grid} />
        <g transform={`translate(${x0} 14) scale(${k})`}>
          <MHeader badge={false} muted={false} line={false} />
        </g>
        {headerParts.map((p, i) => {
          const cx = x0 + p.x * k;
          const ty = 78;
          const ly = 106 + i * 30;
          void fid;
          return (
            <g key={p.n}>
              <Leader d={`M${cx} ${12 + ZONE.header * k + 4} L${cx} ${ty - 9}`} />
              <Num x={cx} y={ty} n={p.n} r={9} />
              <Num x={20} y={ly} n={p.n} r={9} />
              <T x={36} y={ly + 4} size={12} weight={850}>
                {p.title}
              </T>
              <T x={112} y={ly + 4} size={11} tone="mute" weight={500}>
                {p.body}
              </T>
            </g>
          );
        })}
        <T x={20} y={250} size={10.5} tone="mute" weight={500}>
          ※ 가로 화면에서는 부제 ‘열두 현, 손끝으로 익히기’가 빠져요.
        </T>
      </g>
    );
  },
};

const flowSteps = [
  { title: "건반을 누른다", body: "누르는 그 순간 곧바로 소리가 나요" },
  { title: "손이 그 줄로 간다", body: "담당 손가락이 줄 위로 옮겨 가요" },
  { title: "손끝이 줄에 닿는다", body: "소리와 줄 떨림이 함께 시작돼요" },
  { title: "정보 패널이 바뀐다", body: "줄 이름·구음·음높이·손가락이 나타나요" },
  { title: "소리가 잦아든다", body: "빨간 막대 다섯 칸이 점점 줄어요" },
] as const;

const pressFlow: FigureDef = {
  id: "press-flow",
  h: 306,
  title: "건반을 누르면 일어나는 일",
  alt: "건반을 누른 뒤 일어나는 다섯 단계를 위에서 아래로 보여 줍니다. 건반 누름, 손이 줄로 이동, 손끝이 줄에 닿으며 소리와 떨림 시작, 정보 패널 갱신, 소리가 잦아들며 막대가 줄어듦입니다.",
  caption: "한 번 누르는 사이에 다섯 가지가 이어서 일어나요. 햅틱이 켜져 있으면 폰도 이때 짧게 울려요.",
  draw: (fid) => {
    const rowH = 58;
    const top = 12;
    const icon = (i: number, y: number) => {
      const cx = 44;
      const d = STRING_DATA[4];
      if (i === 0) return <g transform={`translate(${cx - 24} ${y + 4}) scale(0.62)`}><MKey x={0} y={0} w={64} h={64} d={d} state="pressed" /></g>;
      if (i === 1)
        return (
          <g>
            <rect x={cx - 26} y={y + 6} width={52} height={36} rx={6} fill="#E5CB9E" stroke={C.wood} />
            <line x1={cx - 26} y1={y + 16} x2={cx + 26} y2={y + 16} stroke={C.string} strokeWidth={1} />
            <line x1={cx - 26} y1={y + 24} x2={cx + 26} y2={y + 24} stroke={C.string} strokeWidth={1.4} />
            <line x1={cx - 26} y1={y + 32} x2={cx + 26} y2={y + 32} stroke={C.string} strokeWidth={1.8} />
            <circle cx={cx + 6} cy={y + 24} r={6} fill={C.skin} stroke={C.skinDk} />
            <Arrow x1={cx - 18} y1={y + 38} x2={cx + 1} y2={y + 27} color={C.red} w={1.6} head={5} />
          </g>
        );
      if (i === 2)
        return (
          <g>
            <path d={`M${cx - 26} ${y + 24} q6.5 -${14} 13 0 t13 0 t13 0 t13 0`} fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
            <circle cx={cx - 26} cy={y + 24} r={5.5} fill={C.skin} stroke={C.skinDk} />
            <FDot x={cx - 26} y={y + 24} finger="식지" r={3.4} />
          </g>
        );
      if (i === 3)
        return (
          <g>
            <rect x={cx - 28} y={y + 6} width={56} height={36} rx={5} fill={C.paper} stroke={C.grid} />
            <rect x={cx - 23} y={y + 11} width={26} height={9} rx={2} fill={C.ink} />
            <rect x={cx - 23} y={y + 24} width={36} height={4} rx={2} fill={C.grid} />
            <FDot x={cx - 19} y={y + 35} finger="식지" r={3.6} />
            <rect x={cx - 11} y={y + 33} width={26} height={4} rx={2} fill={C.grid} />
          </g>
        );
      return (
        <g transform={`translate(${cx - 18} ${y + 6})`}>
          <DecayBars x={0} y={0} level={0.5} id={fid} />
        </g>
      );
    };
    return (
      <g>
        {flowSteps.map((s, i) => {
          const y = top + i * rowH;
          return (
            <g key={s.title}>
              <rect x={12} y={y} width={336} height={rowH - 8} rx={10} fill={i % 2 ? C.cream : C.lb} stroke={C.grid} />
              {icon(i, y)}
              <Num x={84} y={y + 20} n={i + 1} r={9} />
              <T x={100} y={y + 24} size={12.5} weight={850}>
                {s.title}
              </T>
              <T x={100} y={y + 39} size={10.5} tone="mute" weight={500}>
                {s.body}
              </T>
              {i < flowSteps.length - 1 && <Arrow x1={180} y1={y + rowH - 8} x2={180} y2={y + rowH} color={C.red} w={1.6} head={5} />}
            </g>
          );
        })}
      </g>
    );
  },
};

const orientation: FigureDef = {
  id: "orientation",
  h: 262,
  title: "세로 화면과 가로 화면",
  alt: "같은 앱의 세로 화면과 가로 화면을 나란히 비교합니다. 세로 화면은 건반이 맨 아래 가로 두 줄(6칸씩)이고, 가로 화면은 건반이 오른쪽 세로 네 줄(3칸씩)이며 무대가 넓어집니다.",
  caption: "폰을 눕히면 건반이 오른쪽으로 가고 무대가 넓어져요. 건반 번호와 색은 그대로예요.",
  draw: (fid) => {
    const kp = 0.236;
    const pw = APP_W * kp;
    const ph = APP_H * kp;
    const lw = 844 * kp;
    const lh = 390 * kp;
    const x1 = 16;
    const x2 = x1 + pw + 28;
    const y0 = 26;
    return (
      <g>
        <T x={x1 + pw / 2} y={16} size={12} weight={850} anchor="middle">
          세로
        </T>
        <T x={x2 + lw / 2} y={16} size={12} weight={850} anchor="middle">
          가로
        </T>
        <g transform={`translate(${x1} ${y0}) scale(${kp})`}>
          <AppScreen id={`${fid}-p`} active={null} hands={false} />
        </g>
        <rect x={x1 - 1.5} y={y0 - 1.5} width={pw + 3} height={ph + 3} rx={7} fill="none" stroke={C.ink} strokeWidth={2} />
        <g transform={`translate(${x2} ${y0}) scale(${kp})`}>
          <MLandscape id={`${fid}-l`} />
        </g>
        <rect x={x2 - 1.5} y={y0 - 1.5} width={lw + 3} height={lh + 3} rx={7} fill="none" stroke={C.ink} strokeWidth={2} />
        <g>
          <Num x={x2 + 6} y={y0 + lh + 24} n={1} />
          <T x={x2 + 22} y={y0 + lh + 28} size={11} tone="mute" weight={500}>
            건반 6칸 × 2줄 → 3칸 × 4줄
          </T>
          <Num x={x2 + 6} y={y0 + lh + 48} n={2} />
          <T x={x2 + 22} y={y0 + lh + 52} size={11} tone="mute" weight={500}>
            정보 패널과 건반이 오른쪽 열로
          </T>
          <Num x={x2 + 6} y={y0 + lh + 72} n={3} />
          <T x={x2 + 22} y={y0 + lh + 76} size={11} tone="mute" weight={500}>
            무대(가야금)가 더 크게 보여요
          </T>
          <T x={x2 + 6} y={y0 + lh + 100} size={10.5} tone="red" weight={700} lh={1.3}>
            ※ 가로에서는 칸이 좁아 이름이
            {"\n"}‘높…’처럼 줄어도 번호·색은 같아요
          </T>
        </g>
      </g>
    );
  },
};

/* ════════ 2장 · 열두 줄 키패드 ════════ */

const keyAnatomy: FigureDef = {
  id: "key-anatomy",
  h: 238,
  title: "건반 한 칸 해부",
  alt: "건반 한 칸을 크게 그리고 네 부분에 번호를 붙였습니다. 1 왼쪽 가장자리의 손가락 색띠, 2 맨 위 현 번호, 3 가운데 계이름, 4 맨 아래 구음입니다.",
  caption: "건반 한 칸에는 네 가지 정보가 들어 있어요. 구음은 설정에서 끌 수 있어요.",
  draw: () => {
    const d = STRING_DATA[4];
    const kx = 200;
    const ky = 44;
    const s = 2.3;
    const parts = [
      { n: 1, y: 66, t: "손가락 색띠", b: "왼쪽 가장자리 색이 담당 손가락", bx: kx - 12, by: ky + 32 * s },
      { n: 2, y: 106, t: "현 번호", b: "1(가장 낮은 줄) ~ 12", bx: kx + 126, by: ky + 13 * s },
      { n: 3, y: 146, t: "계이름", b: "설정에서 표기를 바꿀 수 있어요", bx: kx + 126, by: ky + 32 * s },
      { n: 4, y: 186, t: "구음", b: "청·흥·둥… 소리의 이름", bx: kx + 126, by: ky + 55 * s },
    ];
    return (
      <g>
        <g transform={`translate(${kx} ${ky}) scale(${s})`}>
          <MKey x={0} y={0} w={64} h={64} d={d} />
        </g>
        {parts.map((p) => (
          <g key={p.n}>
            <Num x={22} y={p.y} n={p.n} r={10} />
            <T x={40} y={p.y + 4} size={12.5} weight={850}>
              {p.t}
            </T>
            <T x={40} y={p.y + 19} size={10.5} tone="mute" weight={500}>
              {p.b}
            </T>
            <Num x={p.bx} y={p.by} n={p.n} r={10} />
          </g>
        ))}
      </g>
    );
  },
};

const gridPortrait: FigureDef = {
  id: "grid-portrait",
  h: 218,
  title: "세로 화면의 건반 배열",
  alt: "세로 화면의 건반 두 줄입니다. 윗줄은 왼쪽부터 7에서 12현, 아랫줄은 왼쪽부터 1에서 6현이며 아래쪽이 낮은 음, 위쪽이 높은 음입니다.",
  caption: "아랫줄 1→6, 윗줄 7→12 순서로 음이 높아져요. 그래서 ‘아래는 낮은 음, 위는 높은 음’이에요.",
  draw: () => {
    const k = 0.9;
    const x0 = (360 - APP_W * k) / 2;
    return (
      <g>
        <T x={x0 + 4} y={22} size={11.5} tone="red" weight={800}>
          윗줄 7 → 12 · 높은 음 쪽
        </T>
        <Panel x={x0 - 2} y={30} w={APP_W * k + 4} h={ZONE.keypad * k + 4} r={8} fill="#F7EFDF" />
        <g transform={`translate(${x0} 32) scale(${k})`}>
          <Crop x={0} y={0} w={APP_W} h={ZONE.keypad} vx={0} vy={APP_H - ZONE.keypad} vw={APP_W} vh={ZONE.keypad}>
            <MKeypad />
          </Crop>
        </g>
        <T x={x0 + 4} y={188} size={11.5} tone="green" weight={800}>
          아랫줄 1 → 6 · 낮은 음 쪽
        </T>
        <Arrow x1={238} y1={184} x2={344} y2={184} color={C.muted} w={1.6} head={6} />
        <Arrow x1={238} y1={20} x2={344} y2={20} color={C.muted} w={1.6} head={6} />
        <T x={x0 + 4} y={208} size={10.5} tone="mute" weight={500}>
          오른쪽으로 갈수록, 위로 갈수록 높은 음이에요.
        </T>
      </g>
    );
  },
};

const gridLandscape: FigureDef = {
  id: "grid-landscape",
  h: 292,
  title: "가로 화면의 건반 배열",
  alt: "가로 화면의 건반 열두 칸입니다. 위에서 아래로 10 11 12, 7 8 9, 4 5 6, 1 2 3 순서이며 위가 높은 음, 아래가 낮은 음입니다.",
  caption: "가로 화면은 3칸 × 4줄이에요. 위에서 아래로 12현쪽(높은 음)에서 1현쪽(낮은 음)으로 내려가요.",
  draw: () => (
    <g>
      <Panel x={10} y={10} w={244} h={262} r={8} fill="#F7EFDF" />
      <Crop x={14} y={14} w={236} h={254} vx={608} vy={90} vw={236} vh={254}>
        <MLandscape id="gl" />
      </Crop>
      <Arrow x1={284} y1={254} x2={284} y2={36} color={C.muted} w={2} head={8} />
      <T x={294} y={50} size={11.5} tone="red" weight={800}>
        높은 음
      </T>
      <T x={294} y={68} size={10.5} tone="mute" weight={500}>
        10·11·12현
      </T>
      <T x={294} y={242} size={11.5} tone="green" weight={800}>
        낮은 음
      </T>
      <T x={294} y={260} size={10.5} tone="mute" weight={500}>
        1·2·3현
      </T>
    </g>
  ),
};

const keyStates: FigureDef = {
  id: "key-states",
  h: 178,
  title: "건반의 네 가지 모습",
  alt: "같은 5현 건반의 네 모습입니다. 평소, 방금 누른 줄(테두리가 색으로 바뀜), 누르고 있는 중(바탕이 색으로 꽉 참), 음계 시연 중(다른 줄은 흐려짐)입니다.",
  caption: "건반의 모습만 봐도 지금 상태를 알 수 있어요. 같은 5현 건반을 네 가지 상태로 그렸어요.",
  draw: () => {
    const d = STRING_DATA[4];
    const states = [
      { s: "idle" as const, dim: false, t: "평소" },
      { s: "active" as const, dim: false, t: "방금 누른 줄" },
      { s: "pressed" as const, dim: false, t: "누르는 중" },
      { s: "idle" as const, dim: true, t: "음계 시연 중" },
    ];
    const notes = ["", "테두리가 색으로", "바탕이 색으로 꽉", "다른 줄은 흐려져요"];
    return (
      <g>
        {states.map((st, i) => {
          const x = 14 + i * 85;
          return (
            <g key={st.t}>
              <g transform={`translate(${x} 18) scale(1.18)`}>
                <MKey x={0} y={0} w={64} h={64} d={d} state={st.s} dim={st.dim} />
              </g>
              <T x={x + 38} y={120} size={11.5} weight={850} anchor="middle">
                {st.t}
              </T>
              <T x={x + 38} y={136} size={10} tone="mute" weight={500} anchor="middle">
                {notes[i]}
              </T>
            </g>
          );
        })}
        <T x={180} y={164} size={10.5} tone="mute" weight={500} anchor="middle">
          5현 · 라 · 식지(빨강) 건반
        </T>
      </g>
    );
  },
};

const keypadVsStage: FigureDef = {
  id: "keypad-vs-stage",
  h: 324,
  title: "건반과 무대는 위아래가 반대",
  alt: "왼쪽은 건반을 세로로 늘어놓은 모양으로 위가 12현, 아래가 1현입니다. 오른쪽은 무대 속 가야금으로 위가 1현, 아래가 12현입니다. 1현, 6현, 12현을 선으로 이어 위아래가 뒤집혀 있음을 보여 줍니다.",
  caption: "건반은 높은 음이 위, 무대의 가야금은 1현(낮은 음)이 위쪽에 그려져요. 번호로 짝을 찾으면 헷갈리지 않아요.",
  draw: () => {
    const lx = 22;
    const rx = 240;
    const top = 40;
    const step = 20;
    const rowKeyY = (n: number) => top + (12 - n) * step;
    const rowStageY = (n: number) => top + (n - 1) * step;
    return (
      <g>
        <T x={lx + 36} y={22} size={12} weight={850} anchor="middle">
          건반(키패드)
        </T>
        <T x={rx + 40} y={22} size={12} weight={850} anchor="middle">
          무대의 가야금
        </T>
        {STRING_DATA.map((d) => {
          const y1 = rowKeyY(d.n);
          const y2 = rowStageY(d.n);
          const mark = d.n === 1 || d.n === 6 || d.n === 12;
          return (
            <g key={d.n}>
              <rect x={lx} y={y1 - 8} width={72} height={17} rx={5} fill={C.cream} stroke={C.grid} />
              <rect x={lx} y={y1 - 5} width={3} height={11} rx={1.5} fill={FINGER_COLOR[d.finger]} />
              <T x={lx + 12} y={y1 + 4} size={10.5} weight={800}>
                {String(d.n)}
              </T>
              <T x={lx + 30} y={y1 + 4} size={10.5} weight={700}>
                {d.label}
              </T>
              <line x1={rx} y1={y2} x2={rx + 80} y2={y2} stroke={mark ? C.red : C.string} strokeWidth={mark ? 2 : d.w * 0.5} />
              <T x={rx + 86} y={y2 + 4} size={10} tone={mark ? "red" : "mute"} weight={mark ? 800 : 500}>
                {String(d.n)}
              </T>
              {mark && <Leader d={`M${lx + 74} ${y1} C ${lx + 130} ${y1}, ${rx - 56} ${y2}, ${rx - 2} ${y2}`} color={C.red} />}
            </g>
          );
        })}
        <T x={lx + 36} y={top + 12 * step + 2} size={10.5} tone="green" weight={800} anchor="middle">
          아래 = 낮은 음
        </T>
        <T x={rx + 40} y={top + 12 * step + 2} size={10.5} tone="red" weight={800} anchor="middle">
          위 = 1현(낮은 음)
        </T>
        <T x={180} y={314} size={10.5} tone="mute" weight={500} anchor="middle">
          빨간 선은 같은 번호의 건반과 줄을 이어 줘요
        </T>
      </g>
    );
  },
};

/* ════════ 3장 · 손가락 색과 담당 줄 ════════ */

const bandLadder: FigureDef = {
  id: "band-ladder",
  h: 302,
  title: "열두 줄과 손가락 색",
  alt: "12현에서 1현까지 위에서 아래로 놓고 줄 굵기와 손가락 색을 보여 줍니다. 9에서 12현은 모지(금색), 5에서 8현은 식지(빨강), 1에서 4현은 장지(초록)입니다. 낮은 음일수록 줄이 굵습니다.",
  caption: "낮은 음(1현)일수록 줄이 굵고 장지, 높은 음(12현)일수록 줄이 가늘고 모지가 맡아요.",
  draw: () => {
    const top = 40;
    const step = 21;
    const rows = [...STRING_DATA].reverse();
    return (
      <g>
        <T x={20} y={22} size={11} tone="mute" weight={700}>
          현
        </T>
        <T x={104} y={22} size={11} tone="mute" weight={700}>
          줄 굵기
        </T>
        {rows.map((d, i) => {
          const y = top + i * step;
          return (
            <g key={d.n}>
              <rect x={12} y={y - 9} width={84} height={19} rx={6} fill={C.cream} stroke={C.grid} />
              <rect x={12} y={y - 6} width={3.5} height={13} rx={1.7} fill={FINGER_COLOR[d.finger]} />
              <T x={24} y={y + 4} size={11} weight={800}>
                {String(d.n)}
              </T>
              <T x={42} y={y + 4} size={10.5} weight={700}>
                {d.label}
              </T>
              <line x1={104} y1={y} x2={226} y2={y} stroke={C.string} strokeWidth={d.w * 0.95} strokeLinecap="round" />
            </g>
          );
        })}
        {[
          { f: "모지" as const, a: 12, b: 9, t: "모지 (엄지)", s: "9–12현 · 높은 음" },
          { f: "식지" as const, a: 8, b: 5, t: "식지 (검지)", s: "5–8현 · 가운데 음" },
          { f: "장지" as const, a: 4, b: 1, t: "장지 (중지)", s: "1–4현 · 낮은 음" },
        ].map((band) => {
          const yA = top + (12 - band.a) * step - 9;
          const yB = top + (12 - band.b) * step + 10;
          const mid = (yA + yB) / 2;
          return (
            <g key={band.f}>
              <path d={`M236 ${yA + 2} H242 V${yB - 2} H236`} fill="none" stroke={FINGER_COLOR[band.f]} strokeWidth={2.4} strokeLinejoin="round" />
              <Chip x={250} y={mid - 22} w={92} h={20} tone={fingerText(band.f)} fill={FINGER_COLOR[band.f]} stroke="none" size={11}>
                {band.t}
              </Chip>
              <T x={250} y={mid + 14} size={10.5} tone="mute" weight={600}>
                {band.s}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const rightHandFingers: FigureDef = {
  id: "right-hand-fingers",
  h: 292,
  title: "오른손 세 손가락",
  alt: "위에서 본 오른손입니다. 엄지에 해당하는 모지는 금색, 검지에 해당하는 식지는 빨강, 중지에 해당하는 장지는 초록으로 손끝을 표시했고 각각 담당하는 줄 번호를 적었습니다.",
  caption: "가야금 오른손은 모지·식지·장지, 세 손가락으로 줄을 뜯고 튕겨요. 손끝의 색 점이 건반의 색띠와 같아요.",
  draw: (fid) => {
    const ox = -700;
    const oy = -134;
    const lead = RIGHT_FINGERS["식지"];
    const dx = -6 * (1 - 5 / 11);
    const dy = yOf(6) - 6 * lead.direction - lead.tip[1];
    const tip = (name: "모지" | "식지" | "장지"): [number, number] => {
      const t = RIGHT_FINGERS[name].tip;
      const ddx = name === "모지" ? 0 : dx;
      return [t[0] + ddx + dy * 0 + ox, t[1] + dy + oy];
    };
    const m = tip("모지");
    const sk = tip("식지");
    const j = tip("장지");
    return (
      <g>
        <g transform={`translate(${ox} ${oy})`}>
          <RightHand n={6} finger="all" id={fid} />
        </g>
        <Leader d={`M${m[0]} ${m[1]} H${m[0] - 28} V${150} H${100}`} />
        <Chip x={14} y={139} w={86} h={22} tone="onGold" fill={FINGER_COLOR["모지"]} stroke="none" size={11.5}>
          모지 · 엄지
        </Chip>
        <T x={14} y={178} size={10.5} tone="mute" weight={600} lh={1.34}>
          {"9–12현\n높은 음의 가는 줄"}
        </T>
        <Leader d={`M${sk[0]} ${sk[1]} V28 H112`} />
        <Chip x={14} y={17} w={98} h={22} tone="onRed" fill={FINGER_COLOR["식지"]} stroke="none" size={11.5}>
          식지 · 검지
        </Chip>
        <T x={14} y={56} size={10.5} tone="mute" weight={600}>
          5–8현 · 가운데 음
        </T>
        <Leader d={`M${j[0]} ${j[1]} V28 H248`} />
        <Chip x={248} y={17} w={98} h={22} tone="onGreen" fill={FINGER_COLOR["장지"]} stroke="none" size={11.5}>
          장지 · 중지
        </Chip>
        <T x={248} y={56} size={10.5} tone="mute" weight={600}>
          1–4현 · 낮은 음
        </T>
        <T x={180} y={278} size={10.5} tone="mute" weight={500} anchor="middle">
          악기 위에서 내려다본 오른손 · 앱 속 그림(교육용 단순 모형)
        </T>
      </g>
    );
  },
};

const handSlide: FigureDef = {
  id: "hand-slide",
  h: 232,
  title: "누른 줄을 따라 움직이는 오른손",
  alt: "세 가지 예입니다. 2현 낮은도는 장지, 6현 도는 식지, 11현 높은도는 모지가 맡습니다. 선택한 줄은 빨갛게 표시되고 오른손이 그 줄 앞으로 옮겨 갑니다.",
  caption: "누른 건반의 줄 앞으로 오른손이 옮겨 가요. 어느 손가락이 뜯는지는 줄 번호가 정해 줘요. (가야금의 오른쪽 부분만 확대했어요)",
  draw: (fid) => {
    const cols = [
      { n: 2, f: "장지" as const },
      { n: 6, f: "식지" as const },
      { n: 11, f: "모지" as const },
    ];
    return (
      <g>
        {cols.map((c, i) => {
          const x = 12 + i * 116;
          const d = STRING_DATA[c.n - 1];
          return (
            <g key={c.n}>
              <Chip x={x + 2} y={12} w={100} h={21} tone={fingerText(c.f)} fill={FINGER_COLOR[c.f]} stroke="none" size={11}>
                {`${c.n}현 · ${c.f}`}
              </Chip>
              <T x={x + 52} y={48} size={10.5} tone="mute" weight={600} anchor="middle">
                {`${d.label} · ${d.gueum}`}
              </T>
              <rect x={x} y={56} width={104} height={162} rx={8} fill={C.page} stroke={C.grid} />
              <svg x={x + 2} y={58} width={100} height={158} viewBox="735 98 270 380" overflow="hidden" preserveAspectRatio="xMidYMid meet">
                <Stage id={`${fid}-${c.n}`} x={148} y={100} w={860} sw={1.6} hl={{ [c.n]: C.red }}>
                  <RightHand n={c.n} finger={c.f} id={`${fid}-${c.n}`} />
                </Stage>
              </svg>
            </g>
          );
        })}
      </g>
    );
  },
};

const whyDiffers: FigureDef = {
  id: "why-differs",
  h: 250,
  title: "앱의 기본값과 실제 연주",
  alt: "왼쪽은 앱이 보여 주는 음역대별 기본 배정입니다. 오른쪽은 실제 연주에서 손가락이 달라질 수 있는 네 가지 이유, 곡의 흐름, 빠르기, 주법, 유파와 선생님 방식을 보여 줍니다.",
  caption: "앱의 손가락 배정은 처음 배우기 쉽게 음역대로 나눈 ‘기본값’이에요. 선생님이 다르게 가르치시면 그 방식이 먼저예요.",
  draw: () => (
    <g>
      <Panel x={12} y={12} w={150} h={196} r={10} fill={C.lb} />
      <T x={87} y={34} size={12} weight={850} anchor="middle">
        앱의 기본값
      </T>
      {(
        [
          ["모지", "9–12현"],
          ["식지", "5–8현"],
          ["장지", "1–4현"],
        ] as const
      ).map(([f, r], i) => (
        <g key={f}>
          <rect x={26} y={50 + i * 46} width={122} height={38} rx={8} fill={FINGER_COLOR[f]} />
          <T x={87} y={74 + i * 46} size={12} tone={fingerText(f)} weight={850} anchor="middle">
            {`${r} → ${f}`}
          </T>
        </g>
      ))}
      <T x={87} y={196} size={10} tone="mute" weight={500} anchor="middle">
        음역대로 나눈 교육용 약속
      </T>
      <Arrow x1={166} y1={110} x2={194} y2={110} color={C.red} w={2} head={8} />
      <Panel x={198} y={12} w={150} h={196} r={10} fill={C.cream} />
      <T x={273} y={34} size={12} weight={850} anchor="middle">
        실제 연주에서는
      </T>
      {["곡의 흐름", "빠르기", "주법(연주 방법)", "유파·선생님 방식"].map((t, i) => (
        <g key={t}>
          <Chip x={212} y={48 + i * 38} w={122} h={28} tone="onTintGold" fill={C.goldTint} stroke={C.grid} size={11}>
            {t}
          </Chip>
        </g>
      ))}
      <T x={180} y={236} size={11} tone="red" weight={800} anchor="middle">
        → 손가락이 달라질 수 있어요
      </T>
    </g>
  ),
};

export const figsA: FigureDef[] = [screenMap, headerZoom, pressFlow, orientation, keyAnatomy, gridPortrait, gridLandscape, keyStates, keypadVsStage, bandLadder, rightHandFingers, handSlide, whyDiffers];

void NoteGlyph;
void MInfo;
void PAGE;
void PAPER;
void labelFor;
