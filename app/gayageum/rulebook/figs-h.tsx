import { FINGER_COLOR, STRING_DATA, labelFor } from "../../data";
import { Arrow, C, Chip, FigureDef, FINGERS, FONT, Num, Panel, T, fingerFill, fingerText, fingerTint } from "./kit";
import { APP_W, MHeader, MKeypad, MQuick } from "./mock";
import { Box, Lines, Tag, Tick } from "./parts";

/* ════════ 9장 · 소리와 저장 ════════ */

const volumeTwoKnobs: FigureDef = {
  id: "volume-two-knobs",
  h: 322,
  title: "소리는 음량 두 곳을 지나서 나와요",
  alt: "건반을 누르면 나는 소리가 앱 음량, 기기 음량 두 곳을 차례로 지나 스피커나 이어폰으로 나온다는 그림입니다. 앱 음량은 도움말의 설정 탭에 있는 음량 막대이고 처음 값은 82퍼센트입니다. 기기 음량은 폰 옆 음량 단추나 기기 설정에서 조절합니다. 소리가 작을 때는 두 곳을 모두 올려 보고, 머리줄의 음소거 단추를 켜면 앱 소리만 꺼집니다.",
  caption: "소리가 작으면 ‘앱 음량’과 ‘기기 음량’ 두 곳을 모두 확인하세요. 아이폰이라면 옆면의 무음 스위치도 봐요.",
  draw: () => {
    const nodes = [
      { t: ["건반을", "눌러요"], fill: C.cream, tone: "ink", stroke: C.grid },
      { t: ["① 앱 음량", "82%(처음)"], fill: C.goldTint, tone: "onTintGold", stroke: "#C5B188" },
      { t: ["② 기기 음량", "폰의 음량"], fill: C.greenTint, tone: "onTintGreen", stroke: "#9DBDAE" },
      { t: ["스피커 ·", "이어폰"], fill: C.cream, tone: "ink", stroke: C.grid },
    ] as const;
    const nw = 74;
    const gap = (336 - nw * 4) / 3;
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          소리가 나오는 길
        </T>
        {nodes.map((n, i) => {
          const x = 12 + i * (nw + gap);
          return (
            <g key={n.t[0]}>
              <rect x={x} y={34} width={nw} height={46} rx={11} fill={n.fill} stroke={n.stroke} />
              <Lines x={x + nw / 2} cy={57} lines={n.t} size={10.4} tone={n.tone} weight={850} anchor="middle" />
              {i < 3 && <Arrow x1={x + nw + 2} y1={57} x2={x + nw + gap - 2} y2={57} color={C.muted} w={1.8} head={6} />}
            </g>
          );
        })}

        <Panel x={12} y={96} w={164} h={124} r={12} fill={C.cream} />
        <Num x={28} y={114} n={1} r={8.5} />
        <T x={44} y={118} size={11} weight={850}>
          앱 음량
        </T>
        <T x={22} y={140} size={9.6} tone="mute" weight={650} lh={1.34}>
          {"도움말(?) → 설정\n→ ‘음량’ 막대"}
        </T>
        <rect x={22} y={170} width={144} height={7} rx={3.5} fill={C.lb} stroke={C.grid} />
        <rect x={22} y={170} width={144 * 0.82} height={7} rx={3.5} fill={C.red} />
        <circle cx={22 + 144 * 0.82} cy={173.5} r={8} fill={C.white} stroke={C.red} strokeWidth={2} />
        <T x={22} y={202} size={9.6} tone="mute" weight={650}>
          처음은 82% · 바꾸면 저장돼요
        </T>

        <Panel x={184} y={96} w={164} h={124} r={12} fill={C.cream} />
        <Num x={200} y={114} n={2} r={8.5} />
        <T x={216} y={118} size={11} weight={850}>
          기기 음량
        </T>
        <T x={194} y={138} size={9.6} tone="mute" weight={650} lh={1.34}>
          {"폰 옆 음량 단추나\n기기 설정에서 조절"}
        </T>
        <rect x={222} y={166} width={42} height={48} rx={8} fill={C.paper} stroke={C.ink} strokeWidth={1.6} />
        <rect x={218.5} y={175} width={3.6} height={11} rx={1.8} fill={C.ink} />
        <rect x={218.5} y={190} width={3.6} height={11} rx={1.8} fill={C.ink} />
        <T x={243} y={195} size={9.4} tone="mute" weight={800} anchor="middle">
          ♪
        </T>
        <T x={278} y={184} size={9.4} tone="mute" weight={650} lh={1.3}>
          {"무음·진동\n모드도\n확인"}
        </T>

        <rect x={12} y={232} width={336} height={38} rx={10} fill={C.lb} />
        <T x={22} y={249} size={10} weight={850}>
          머리줄의 ♪ 단추(음소거)
        </T>
        <T x={22} y={263} size={9.6} tone="onLb" weight={600}>
          켜면 앱 소리만 꺼져요. 이번에 열어 둔 동안만 유지돼요.
        </T>
        <rect x={12} y={278} width={336} height={34} rx={10} fill={C.redTint} />
        <T x={22} y={299} size={10} tone="onTintRed" weight={800}>
          아이폰·아이패드는 옆면 ‘무음 스위치’가 켜져 있는지도 봐 주세요.
        </T>
      </g>
    );
  },
};

const savedOrNot: FigureDef = {
  id: "saved-or-not",
  h: 340,
  title: "저장되는 것과 저장되지 않는 것",
  alt: "앱을 닫았다가 다시 열었을 때 남는 것과 처음으로 돌아가는 것을 비교한 표입니다. 저장되는 것은 설정 다섯 가지(계이름 표기, 구음 표시, 요성, 햅틱, 음량), 근접 보기를 열어 두었는지와 고른 손·방향, 얻은 十二 배지, 처음 안내를 끝까지 본 기록, 설치 안내를 닫은 기록입니다. 저장되지 않는 것은 음소거, 열두 줄을 몇 줄 눌렀는지의 진행 수, 음계 시연 설정, 카메라 위치, 매뉴얼에서 읽던 장입니다. 로그인은 없고 저장된 내용은 이 기기 안에만 있습니다.",
  caption: "저장은 이 기기·이 브라우저 안에서만 이뤄져요. 로그인이나 계정이 없어서 다른 기기로 옮겨 가지는 않아요.",
  draw: () => {
    const saved = [
      ["설정 다섯 가지", "계이름 표기·구음·요성·햅틱·음량"],
      ["근접 보기", "열어 두었는지·고른 손·방향"],
      ["十二 배지", "한 번 얻으면 계속 남아요"],
      ["처음 안내", "‘알겠어요’까지 누른 것"],
      ["설치 안내", "×로 닫은 것"],
    ] as const;
    const gone = [
      ["♪ 음소거", "다시 열면 소리가 켜져 있어요"],
      ["열두 줄 진행 수", "몇 줄을 눌렀는지는 처음부터 세요"],
      ["음계 시연 설정", "방향·범위·빠르기가 처음 값으로"],
      ["카메라 위치", "전체 모습에서 시작해요"],
      ["매뉴얼에서 읽던 장", "‘시작하기’에서 다시 열려요"],
    ] as const;
    const col = (x: number, title: string, tint: "green" | "red", rows: readonly (readonly [string, string])[]) => {
      const fill = tint === "green" ? C.greenTint : C.redTint;
      const tone = tint === "green" ? "onTintGreen" : "onTintRed";
      return (
        <g>
          <rect x={x} y={12} width={166} height={34} rx={11} fill={fill} />
          {tint === "green" ? <Tick x={x + 17} y={29} r={8} /> : <circle cx={x + 17} cy={29} r={8} fill={C.red} />}
          {tint === "red" && <path d={`M${x + 12.5} 29 h9`} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />}
          <T x={x + 32} y={34} size={11.4} tone={tone} weight={900}>
            {title}
          </T>
          {rows.map(([a, b], i) => (
            <g key={a}>
              <Panel x={x} y={54 + i * 48} w={166} h={42} r={10} fill={C.cream} />
              <T x={x + 10} y={72 + i * 48} size={10.6} weight={850}>
                {a}
              </T>
              <T x={x + 10} y={87 + i * 48} size={9.2} tone="mute" weight={600}>
                {b}
              </T>
            </g>
          ))}
        </g>
      );
    };
    return (
      <g>
        {col(10, "저장돼요", "green", saved)}
        {col(184, "저장되지 않아요", "red", gone)}
        <rect x={10} y={300} width={340} height={32} rx={10} fill={C.lb} />
        <Lines x={180} cy={316} lines={["로그인·계정은 없어요. 저장은 이 기기 안에서만 해요."]} size={10} tone="onLb" weight={750} anchor="middle" />
      </g>
    );
  },
};

const screenReaderLines: FigureDef = {
  id: "screen-reader-lines",
  h: 404,
  title: "화면 읽기 프로그램이 읽어 주는 말",
  alt: "스크린 리더가 앱의 각 부분을 어떻게 읽어 주는지 보여 주는 표입니다. 건반은 5현 라, 구음 동, A3처럼 번호·이름·구음·음높이를 읽습니다. 건반을 누른 뒤 약 0.15초 후에는 5현 라, 구음 동, 식지로 뜯음이라는 문장을 알림으로 읽습니다. 손가락 칩은 식지 배정 안내 보기, 머리줄 단추는 온라인 매뉴얼 열기·음소거·도움말 열기, 십이 배지는 열두 줄 탐험 진행 중 또는 배지 획득, 미니맵은 미니맵에서 카메라 위치 선택이라고 읽습니다. 시트나 안내 창이 열리면 대화상자로 알리고 포커스가 창 안에 머뭅니다.",
  caption: "화면을 보지 않아도 어느 줄을 어느 손가락으로 뜯었는지 말로 들을 수 있어요. 예시는 5현을 눌렀을 때예요.",
  draw: () => {
    const rows: readonly { a: string; b: string; say: readonly string[] }[] = [
      { a: "건반", b: "번호·이름·구음·음높이", say: ["“5현 라, 구음 동, A3”"] },
      { a: "누른 뒤(약 0.15초)", b: "자동으로 알려 줘요", say: ["“5현 라, 구음 동, 식지로 뜯음”"] },
      { a: "손가락 칩", b: "정보 패널의 단추", say: ["“식지 배정 안내 보기”"] },
      { a: "머리줄 단추 셋", b: "매뉴얼 · 소리 · 도움말", say: ["“온라인 매뉴얼 열기”", "“음소거(눌림 상태)” “도움말 열기”"] },
      { a: "十二 배지", b: "진행 상황", say: ["“열두 줄 탐험 진행 중”", "“열두 줄 탐험 배지 획득”"] },
      { a: "미니맵", b: "카메라 위치 지도", say: ["“미니맵에서 카메라 위치 선택”"] },
      { a: "시트·안내 창", b: "열리면", say: ["대화상자로 알려 주고,", "포커스가 창 안에 머물러요"] },
    ];
    const top = 14;
    const step = 54;
    return (
      <g>
        {rows.map((r, i) => {
          const y = top + i * step;
          return (
            <g key={r.a}>
              <Panel x={10} y={y} w={340} h={step - 6} r={11} fill={C.cream} />
              <Num x={26} y={y + 21} n={i + 1} r={8.5} />
              <T x={42} y={y + 24} size={10.8} weight={850}>
                {r.a}
              </T>
              <T x={42} y={y + 39} size={9} tone="mute" weight={600}>
                {r.b}
              </T>
              <rect x={150} y={y + 7} width={192} height={step - 20} rx={9} fill={C.lb} />
              <Lines x={158} cy={y + 24} lines={r.say} size={9.4} tone="onLb" weight={700} lh={1.3} />
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 10장 · 키보드 ════════ */

const tabOrder: FigureDef = {
  id: "tab-order",
  h: 402,
  title: "Tab 키로 옮겨 다니는 순서",
  alt: "키보드의 Tab 키를 누를 때 포커스가 움직이는 순서입니다. 1 매뉴얼 단추, 2 음소거 단추, 3 도움말 단추, 4 미니맵, 5 근접 보기(창이 열려 있으면 창 안의 단추들), 6 손가락 칩(줄을 누른 뒤에만 있음), 7 요성, 8 햅틱, 9 음계 단추 다음에 건반이 10부터 21까지 이어집니다. 건반의 Tab 순서는 화면 위쪽 줄의 7현에서 12현, 그다음 아래쪽 줄의 1현에서 6현입니다. 건반에 포커스가 있을 때 왼쪽·오른쪽 화살표 키는 번호 순서로 한 줄씩 옮기고 1현과 12현에서 멈춥니다.",
  caption: "Tab은 화면에 놓인 순서(위 → 아래), 건반 안에서는 ← →가 번호 순서(1 → 12)예요. 건반은 위줄이 7~12, 아랫줄이 1~6이에요.",
  draw: () => {
    const k = 0.92;
    const kw = (APP_W - 18 - 5 * 8) / 6;
    const dom = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6] as const;
    const hy = 8;
    const my = hy + 52 * k + 8;
    const cy5 = my + 30;
    const iy = cy5 + 30;
    const qy = iy + 34;
    const ky = qy + 44 * k + 8;
    const badge = (x: number, y: number, n: number, dim = false) => (
      <g opacity={dim ? 0.9 : 1}>
        <circle cx={x} cy={y} r={8.6} fill={dim ? C.gridDk : C.red} stroke="#FFFAF0" strokeWidth={1.4} />
        <text x={x} y={y + 3.4} fontSize={9.6} fontWeight={850} fill="#FFFFFF" textAnchor="middle" fontFamily={FONT}>
          {String(n)}
        </text>
      </g>
    );
    return (
      <g>
        <g transform={`translate(0.6 ${hy}) scale(${k})`}>
          <MHeader line={false} />
        </g>
        {badge(248 * k + 0.6, hy + 7 * k, 1)}
        {badge(312 * k + 0.6, hy + 7 * k, 2)}
        {badge(350 * k + 0.6, hy + 7 * k, 3)}

        <rect x={10} y={my} width={340} height={24} rx={8} fill={C.cream} stroke={C.grid} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={26 + i * 12} y1={my + 9} x2={26 + i * 12} y2={my + 15} stroke={C.gridDk} strokeWidth={1.6} strokeLinecap="round" />
        ))}
        <T x={180} y={my + 16} size={9.6} tone="mute" weight={750}>
          미니맵
        </T>
        {badge(340, my + 12, 4)}

        <rect x={10} y={cy5} width={340} height={24} rx={8} fill="#FBF3EE" stroke="#D9B3A8" />
        <T x={24} y={cy5 + 16} size={9.6} tone="red" weight={850}>
          근접 보기
        </T>
        <T x={76} y={cy5 + 16} size={9.2} tone="mute" weight={650}>
          창이 열려 있으면 화면·닫기·왼손·오른손·방향을 지나요
        </T>
        {badge(340, cy5 + 12, 5)}

        <rect x={10} y={iy} width={340} height={26} rx={8} fill={C.cream} stroke={C.grid} strokeDasharray="3 2.4" />
        <circle cx={26} cy={iy + 13} r={5} fill={FINGER_COLOR["식지"]} />
        <T x={36} y={iy + 17} size={9.6} weight={800}>
          식지로 뜯기 ⓘ
        </T>
        <T x={116} y={iy + 17} size={9.2} tone="mute" weight={650}>
          ← 줄을 누른 뒤에만 나타나요(손가락 칩)
        </T>
        {badge(340, iy + 13, 6)}

        <g transform={`translate(0.6 ${qy}) scale(${k})`}>
          <MQuick y={0} />
        </g>
        {badge(70 * k + 0.6, qy + 6 * k, 7)}
        {badge(139 * k + 0.6, qy + 6 * k, 8)}
        {badge(220 * k + 0.6, qy + 6 * k, 9)}

        <g transform={`translate(0.6 ${ky}) scale(${k})`}>
          <MKeypad y={0} />
        </g>
        {dom.map((n, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const cx = (9 + col * (kw + 8) + kw - 6) * k + 0.6;
          const cy = ky + (8 + row * 72 + 7) * k;
          return <g key={n}>{badge(cx, cy, 10 + i, true)}</g>;
        })}
        <T x={14} y={ky + 152 * k + 18} size={9.8} tone="mute" weight={650}>
          건반에서는 ← → 키가 번호 순서로 한 줄씩 움직여요(1·12에서 멈춤)
        </T>
        <T x={14} y={ky + 152 * k + 34} size={9.8} tone="mute" weight={650}>
          Enter·Space는 누른 것과 같아요 · 숫자 키는 어디서든 바로 눌러요
        </T>
      </g>
    );
  },
};

/* ════════ 11장 · 설치 방법 ════════ */

const installHowto: FigureDef = {
  id: "install-howto",
  h: 360,
  title: "홈 화면에 놓는 방법",
  alt: "앱을 홈 화면에 설치하는 두 가지 방법입니다. 안드로이드나 PC의 크롬·엣지에서는 앱을 여러 번 연 뒤 홈 화면에 가야금을 놓아둘까요라는 안내가 뜨면 설치 단추를 누릅니다. 안내가 안 뜨면 브라우저 메뉴에서 앱 설치 또는 홈 화면에 추가를 고릅니다. 아이폰·아이패드의 사파리에서는 공유 단추를 누르고 홈 화면에 추가를 고른 뒤 추가를 누릅니다. 설치한 뒤에도 같은 앱이고 홈 화면에서 바로 열 수 있습니다.",
  caption: "설치는 꼭 하지 않아도 돼요. 홈 화면에 놓아 두면 앱처럼 바로 열려요. 메뉴 이름은 브라우저 버전에 따라 조금 달라요.",
  draw: () => {
    const lx = 10;
    const rx = 186;
    const w = 164;
    return (
      <g>
        <Tag x={lx} y={8} w={110} tone="onTintGreen" fill={C.greenTint}>
          안드로이드 · PC
        </Tag>
        <Tag x={rx} y={8} w={110} tone="onTintRed" fill={C.redTint}>
          아이폰 · 아이패드
        </Tag>
        <T x={lx + 118} y={21} size={9} tone="mute" weight={650}>
          크롬·엣지
        </T>
        <T x={rx + 118} y={21} size={9} tone="mute" weight={650}>
          사파리
        </T>

        {/* 왼쪽: 설치 안내 → 메뉴 */}
        <Panel x={lx} y={34} w={w} h={150} r={12} fill={C.cream} />
        <Num x={lx + 16} y={52} n={1} r={8.5} />
        <T x={lx + 31} y={56} size={10.2} weight={850}>
          설치 안내가 뜨면
        </T>
        <rect x={lx + 12} y={66} width={w - 24} height={52} rx={10} fill={C.paper} stroke={C.gridDk} />
        <rect x={lx + 18} y={72} width={22} height={22} rx={6} fill={C.red} />
        <text x={lx + 29} y={88} fontSize={14} fontWeight={700} fill="#FFF9EC" textAnchor="middle" fontFamily="'Noto Serif KR','Noto Serif CJK KR',serif">
          琴
        </text>
        <T x={lx + 46} y={81} size={8.8} weight={850} lh={1.3}>
          {"홈 화면에 가야금을\n놓아둘까요?"}
        </T>
        <Chip x={lx + 90} y={100} w={34} h={14} tone="onRed" fill={C.red} stroke="none" size={8.8} weight={850} r={7}>
          설치
        </Chip>
        <T x={lx + 135} y={111} size={11} tone="mute" weight={800}>
          ×
        </T>
        <Num x={lx + 16} y={134} n={2} r={8.5} />
        <T x={lx + 31} y={138} size={10.2} weight={850}>
          안 뜨면 브라우저 메뉴에서
        </T>
        <rect x={lx + 12} y={146} width={w - 24} height={32} rx={8} fill={C.lb} />
        <T x={lx + 20} y={158} size={9} tone="onLb" weight={700}>
          ⋮ 메뉴 → ‘앱 설치’ 또는
        </T>
        <T x={lx + 20} y={171} size={9} tone="onLb" weight={700}>
          ‘홈 화면에 추가’
        </T>

        {/* 오른쪽: 공유 → 홈 화면에 추가 → 추가 */}
        <Panel x={rx} y={34} w={w} h={150} r={12} fill={C.cream} />
        {[
          ["공유 단추를 눌러요", "share"],
          ["‘홈 화면에 추가’를 골라요", "list"],
          ["오른쪽 위 ‘추가’를 눌러요", "add"],
        ].map(([t, kind], i) => (
          <g key={t}>
            <Num x={rx + 16} y={54 + i * 44} n={i + 1} r={8.5} />
            <T x={rx + 31} y={58 + i * 44} size={10} weight={850}>
              {t}
            </T>
            <rect x={rx + 12} y={66 + i * 44} width={w - 24} height={20} rx={7} fill={C.lb} />
            {kind === "share" && (
              <g>
                <rect x={rx + 22} y={73} width={9} height={9} rx={2} fill="none" stroke={C.red} strokeWidth={1.6} />
                <path d={`M${rx + 26.5} 76 v-9 M${rx + 23.5} 70 l3 -3 l3 3`} fill="none" stroke={C.red} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                <T x={rx + 40} y={80} size={9} tone="onLb" weight={700}>
                  네모 위에 화살표 모양
                </T>
              </g>
            )}
            {kind === "list" && (
              <T x={rx + 22} y={66 + i * 44 + 14} size={9} tone="onLb" weight={700}>
                ＋ 홈 화면에 추가
              </T>
            )}
            {kind === "add" && (
              <T x={rx + 22} y={66 + i * 44 + 14} size={9} tone="onLb" weight={700}>
                가야금 운지법 · 추가
              </T>
            )}
          </g>
        ))}

        <rect x={10} y={198} width={340} height={44} rx={11} fill={C.lb} />
        <T x={20} y={216} size={10} weight={850}>
          설치 안내는 앱을 세 번째 열 때부터 나와요(안드로이드·PC)
        </T>
        <T x={20} y={232} size={9.4} tone="onLb" weight={600}>
          ×로 닫으면 이 기기에서는 다시 나오지 않아요.
        </T>
        <rect x={10} y={250} width={340} height={44} rx={11} fill={C.greenTint} />
        <T x={20} y={268} size={10} tone="onTintGreen" weight={850}>
          설치해도 같은 앱이에요
        </T>
        <T x={20} y={284} size={9.4} tone="onTintGreen" weight={600}>
          홈 화면에서 바로 열리고, 한 번 열어 둔 뒤에는 인터넷이 없어도 열려요.
        </T>
        <rect x={10} y={302} width={340} height={44} rx={11} fill={C.goldTint} />
        <T x={20} y={320} size={10} tone="onTintGold" weight={850}>
          브라우저마다 메뉴 이름과 모양이 달라요
        </T>
        <T x={20} y={336} size={9.4} tone="onTintGold" weight={600}>
          못 찾으면 브라우저의 도움말에서 ‘홈 화면에 추가’를 찾아보세요.
        </T>
      </g>
    );
  },
};

/* ════════ 16장 · 열두 줄 체크카드 ════════ */

const practiceChecklist: FigureDef = {
  id: "practice-checklist",
  h: 398,
  title: "열두 줄 체크카드",
  alt: "열두 줄을 하나씩 눌러 보며 표시하는 체크카드입니다. 건반과 같은 배치로 위 줄에는 7현부터 12현, 아래 줄에는 1현부터 6현이 있고, 각 칸에는 번호와 낮은·높은 표기의 이름, 구음, 손가락 색띠, 체크 칸이 있고, 그림에는 1현부터 5현까지 체크한 예가 있습니다. 종이에 따라 그려 쓰며 한 줄씩 소리 내어 이름을 말하고 체크합니다. 열두 칸을 다 채우면 십이 배지가 켜집니다. 앱을 닫으면 센 수는 처음부터 다시 세고 배지만 저장됩니다.",
  caption: "앱 화면과 같은 배치라서 종이 카드와 화면을 번갈아 보기 쉬워요. 다 채우면 十二 배지가 켜져요.",
  draw: () => {
    const cw = 52;
    const gap = 5;
    const x0 = 12;
    const order = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6] as const;
    return (
      <g>
        <rect x={6} y={6} width={348} height={218} rx={14} fill="none" stroke={C.gridDk} strokeWidth={1.4} strokeDasharray="5 4" />
        <T x={18} y={26} size={11.2} weight={850}>
          열두 줄 체크카드
        </T>
        <T x={342} y={26} size={9.6} tone="mute" weight={650} anchor="end">
          이름 ____________
        </T>
        {order.map((n, i) => {
          const d = STRING_DATA[n - 1];
          const col = i % 6;
          const row = Math.floor(i / 6);
          const x = x0 + col * (cw + gap);
          const y = 38 + row * 80;
          const done = [1, 2, 3, 4, 5].includes(n);
          return (
            <g key={n}>
              <rect x={x} y={y} width={cw} height={72} rx={9} fill={C.cream} stroke={C.grid} />
              <rect x={x} y={y + 5} width={4} height={62} rx={2} fill={FINGER_COLOR[d.finger]} />
              <T x={x + cw / 2 + 2} y={y + 16} size={9.4} tone="mute" weight={800} anchor="middle">
                {`${n}현`}
              </T>
              <T x={x + cw / 2 + 2} y={y + 32} size={10.2} weight={900} anchor="middle">
                {labelFor(d, "kid")}
              </T>
              <T x={x + cw / 2 + 2} y={y + 46} size={9} tone="mute" weight={650} anchor="middle">
                {d.gueum.replace("(", "·").replace(")", "")}
              </T>
              <Box x={x + cw / 2 - 5} y={y + 52} s={14} on={done} />
            </g>
          );
        })}
        <T x={18} y={210} size={9} tone="mute" weight={650}>
          위 줄 7~12현(높은 소리) · 아랫줄 1~6현(낮은 소리) · 색띠 = 담당 손가락
        </T>

        <T x={14} y={248} size={11} weight={850}>
          이렇게 써 보세요
        </T>
        {[
          "한 줄을 눌러 보고, 소리 내어 이름과 구음을 말해요.",
          "말한 줄의 체크 칸에 ✓를 해요. 순서는 마음대로예요.",
          "열두 칸을 다 채우면 十二 배지가 켜져요.",
        ].map((t, i) => (
          <g key={t}>
            <Num x={24} y={270 + i * 30} n={i + 1} r={9} />
            <T x={40} y={274 + i * 30} size={10.2} weight={700}>
              {t}
            </T>
          </g>
        ))}
        <rect x={12} y={362} width={336} height={26} rx={9} fill={C.goldTint} />
        <T x={22} y={379} size={9.8} tone="onTintGold" weight={800}>
          앱을 닫으면 센 수는 처음부터, 十二 배지는 그대로 남아요.
        </T>
      </g>
    );
  },
};

/* ════════ 부록 C · 한눈에 찾기 ════════ */

const quickCard: FigureDef = {
  id: "quick-card",
  h: 450,
  title: "한 장 요약 카드",
  alt: "앱 사용법을 한 장으로 요약한 카드입니다. 건반을 누르면 소리와 손의 움직임, 정보 패널에 줄 정보가 나옵니다. 건반을 0.6초 넘게 꾹 누르면 자세히 보기 시트가 열립니다. 요성 단추는 왼손으로 음을 흔들고, 음계 단추는 음계 시연을 합니다. 미니맵을 누르면 카메라가 그 줄 쪽으로 가고, 근접 보기는 손끝과 줄을 크게 보여 주며, 물음표 단추에서 설정을 바꿉니다. 아래에는 손가락 배정 1에서 4현 장지, 5에서 8현 식지, 9에서 12현 모지와 키보드 숫자 키 안내가 있습니다.",
  caption: "화면을 캡처해서 저장해 두면 수업 때 빠르게 꺼내 볼 수 있어요. 오른쪽 장 번호를 누르면 자세한 그림으로 가요.",
  draw: () => {
    const rows = [
      { a: "건반을 톡", b: "소리 + 손이 그 줄로 + 패널에 정보", ch: "2·4장" },
      { a: "건반을 꾹(0.6초)", b: "‘자세히 보기’ 시트가 열려요", ch: "4장" },
      { a: "요성 단추", b: "왼손이 줄을 눌러 음을 흔들어요", ch: "6장" },
      { a: "♪ 음계 단추", b: "방향·범위·빠르기를 골라 시연", ch: "7장" },
      { a: "미니맵(위쪽 작은 막대)", b: "누르면 카메라가 그 줄 쪽으로", ch: "8장" },
      { a: "근접 보기", b: "손끝과 줄을 크게, 세 방향에서 봐요", ch: "8장" },
      { a: "? 단추", b: "사용법·설정(계이름 표기·음량 등)", ch: "9장" },
    ] as const;
    const top = 14;
    const step = 38;
    const kbd = [
      { cap: "1–9", cw: 30, label: "1–9현", lw: 30 },
      { cap: "0", cw: 18, label: "10현", lw: 24 },
      { cap: "−", cw: 18, label: "11현", lw: 24 },
      { cap: "=", cw: 18, label: "12현", lw: 24 },
      { cap: "← →", cw: 32, label: "이웃 줄", lw: 34 },
    ] as const;
    const kbdX: number[] = [];
    let kx = 18;
    for (const k of kbd) {
      kbdX.push(kx);
      kx += k.cw + 4 + k.lw + 12;
    }
    return (
      <g>
        <rect x={6} y={6} width={348} height={436} rx={14} fill={C.cream} stroke={C.gridDk} strokeWidth={1.4} />
        <text x={18} y={26} fontSize={13.5} fontWeight={900} fill={C.ink} fontFamily="'Noto Serif KR','Noto Serif CJK KR',serif" letterSpacing={-0.4}>
          가야금 운지법 · 한 장 요약
        </text>
        {rows.map((r, i) => {
          const y = top + 22 + i * step;
          return (
            <g key={r.a}>
              <rect x={14} y={y} width={332} height={step - 5} rx={9} fill={i % 2 ? C.cream : C.lb} />
              <Num x={30} y={y + (step - 5) / 2} n={i + 1} r={8.5} />
              <T x={46} y={y + 14} size={10.4} weight={900}>
                {r.a}
              </T>
              <T x={46} y={y + 27} size={9.2} tone={i % 2 ? "mute" : "onLb"} weight={600}>
                {r.b}
              </T>
              <T x={338} y={y + 20} size={9.6} tone={i % 2 ? "red" : "onLb"} weight={850} anchor="end">
                {r.ch}
              </T>
            </g>
          );
        })}
        <T x={18} y={316} size={10.4} weight={900}>
          손가락 색
        </T>
        {FINGERS.map((f, i) => {
          const x = 14 + i * 112;
          return (
            <g key={f}>
              <rect x={x} y={324} width={106} height={30} rx={9} fill={fingerFill(f)} />
              <circle cx={x + 14} cy={339} r={5.4} fill={FINGER_COLOR[f]} />
              <T x={x + 26} y={343} size={10.2} tone={fingerTint(f)} weight={850}>
                {`${["1–4현", "5–8현", "9–12현"][i]} ${f}`}
              </T>
            </g>
          );
        })}
        <T x={18} y={376} size={10.4} weight={900}>
          키보드
        </T>
        {kbd.map((k, i) => (
          <g key={k.cap}>
            <rect x={kbdX[i]} y={384} width={k.cw} height={17} rx={5} fill={C.paper} stroke={C.gridDk} />
            <T x={kbdX[i] + k.cw / 2} y={396} size={9.2} weight={850} anchor="middle">
              {k.cap}
            </T>
            <T x={kbdX[i] + k.cw + 5} y={396} size={9.2} tone="mute" weight={700}>
              {k.label}
            </T>
          </g>
        ))}
        <T x={18} y={422} size={9} tone="mute" weight={650}>
          손가락 배정은 교육용 기본값이에요. 실제 연주는 선생님의 가르침이 먼저예요.
        </T>
      </g>
    );
  },
};

const refStrings: FigureDef = {
  id: "ref-strings",
  h: 418,
  title: "열두 줄 한눈에 보기",
  alt: "열두 줄의 번호, 낮은·높은 표기 이름, 구음, 실음(소리 나는 높이), 기보음(악보에 적는 높이), 진동수(헤르츠), 담당 손가락을 한 장의 표로 모은 것입니다. 1현은 낮은솔, 청, G2, D3, 98.0헤르츠, 장지이고, 12현은 높은레, 쨍(챙), D5, A5, 587.33헤르츠, 모지입니다. 중간 줄도 같은 순서로 표에 나열되어 있습니다.",
  caption: "표의 숫자는 12평균율(A4=440Hz)을 기준으로 한 참고값이에요. 기보음은 실음보다 완전5도 위로 적는 관례예요.",
  draw: () => {
    const cols = [
      { x: 28, t: "현", a: "middle" },
      { x: 52, t: "이름", a: "start" },
      { x: 112, t: "구음", a: "start" },
      { x: 176, t: "실음", a: "middle" },
      { x: 214, t: "기보음", a: "middle" },
      { x: 266, t: "Hz", a: "end" },
      { x: 318, t: "손가락", a: "middle" },
    ] as const;
    const top = 40;
    const step = 28;
    return (
      <g>
        <rect x={10} y={8} width={340} height={26} rx={9} fill={C.ink} />
        {cols.map((c) => (
          <T key={c.t} x={c.x} y={25} size={10} tone="onInk" weight={850} anchor={c.a}>
            {c.t}
          </T>
        ))}
        {STRING_DATA.map((d, i) => {
          const y = top + i * step;
          return (
            <g key={d.n}>
              <rect x={10} y={y} width={340} height={step - 2} rx={7} fill={i % 2 ? C.cream : C.lb} />
              <rect x={10} y={y + 3} width={4} height={step - 8} rx={2} fill={FINGER_COLOR[d.finger]} />
              <T x={28} y={y + 17} size={10.4} weight={900} anchor="middle">
                {String(d.n)}
              </T>
              <T x={52} y={y + 17} size={10.2} tone={i % 2 ? "ink" : "onLb"} weight={800}>
                {d.label}
              </T>
              <T x={112} y={y + 17} size={10.2} tone={i % 2 ? "ink" : "onLb"} weight={700}>
                {d.gueum}
              </T>
              <T x={176} y={y + 17} size={10.2} tone={i % 2 ? "ink" : "onLb"} weight={700} anchor="middle">
                {d.pitch}
              </T>
              <T x={214} y={y + 17} size={10.2} tone={i % 2 ? "ink" : "onLb"} weight={700} anchor="middle">
                {d.wr}
              </T>
              <T x={266} y={y + 17} size={10} tone={i % 2 ? "mute" : "onLb"} weight={650} anchor="end">
                {d.freq.toFixed(2)}
              </T>
              <rect x={290} y={y + 5} width={56} height={step - 12} rx={7.5} fill={FINGER_COLOR[d.finger]} />
              <T x={318} y={y + 17} size={9.4} tone={fingerText(d.finger)} weight={850} anchor="middle">
                {d.finger}
              </T>
            </g>
          );
        })}
        <T x={14} y={top + 12 * step + 12} size={9} tone="mute" weight={650}>
          {"실음 = 실제로 나는 소리 · 기보음 = 악보에 적는 음(실음의 완전5도 위)"}
        </T>
        <T x={14} y={top + 12 * step + 26} size={9} tone="mute" weight={650}>
          {"배·청 표기와 G2·C3 표기를 나란히 비교한 그림은 5장에 있어요"}
        </T>
      </g>
    );
  },
};

export const figsH: FigureDef[] = [volumeTwoKnobs, savedOrNot, screenReaderLines, tabOrder, installHowto, practiceChecklist, quickCard, refStrings];
