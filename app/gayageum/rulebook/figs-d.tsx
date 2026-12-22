import { STRING_DATA, FINGER_COLOR } from "../../data";
import { Arrow, C, Chip, FigureDef, Num, Panel, T, fingerText } from "./kit";
import { Crop, MKeypad, PAPER } from "./mock";

/* ════════ 10장 · 조작표 ════════ */

const keycap = (x: number, y: number, w: number, label: string, h = 24, size = 11) => (
  <g key={`${x}-${y}-${label}`}>
    <rect x={x} y={y + 2} width={w} height={h} rx={5} fill="#E3D5B8" />
    <rect x={x} y={y} width={w} height={h} rx={5} fill={C.cream} stroke={C.gridDk} />
    <T x={x + w / 2} y={y + h / 2 + size * 0.36} size={size} weight={850} anchor="middle">
      {label}
    </T>
  </g>
);

const keyboardMap: FigureDef = {
  id: "keyboard-map",
  h: 356,
  title: "키보드로 연주하기",
  alt: "키보드 맨 윗줄의 숫자 키와 현의 대응표입니다. 1부터 9는 1현부터 9현, 0은 10현, 빼기 키는 11현, 등호 키는 12현입니다. 아래에는 화살표 키로 이웃한 현으로 이동, 탭 키로 단추 사이 이동, 엔터와 스페이스로 포커스된 건반 치기, 이스케이프로 시트 닫기, 근접 보기 창에서 화살표 키로 돌려 보고 홈 키로 되돌리기가 정리되어 있습니다.",
  caption: "컴퓨터 키보드로도 칠 수 있어요. 숫자 줄이 그대로 열두 줄이에요(0 = 10현, − = 11현, = = 12현).",
  draw: () => {
    const symbols = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "−", "="];
    const kw = 25;
    const gap = 3;
    const x0 = 12;
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          키보드 맨 윗줄 → 열두 줄
        </T>
        {symbols.map((sym, i) => {
          const x = x0 + i * (kw + gap);
          const d = STRING_DATA[i];
          return (
            <g key={sym}>
              {keycap(x, 32, kw, sym, 28, 12)}
              <circle cx={x + kw / 2} cy={84} r={9.5} fill={FINGER_COLOR[d.finger]} />
              <T x={x + kw / 2} y={87.5} size={9.5} tone={fingerText(d.finger)} weight={850} anchor="middle">
                {String(d.n)}
              </T>
              <line x1={x + kw / 2} y1={62} x2={x + kw / 2} y2={73} stroke={C.grid} strokeDasharray="2 2" />
            </g>
          );
        })}
        <T x={14} y={112} size={10} tone="mute" weight={600}>
          위 칸 = 누르는 키 · 아래 동그라미 = 울리는 현 번호(색 = 담당 손가락)
        </T>
        {[
          { keys: [["←", 26], ["→", 26]] as const, t: "건반에 포커스가 있을 때 이웃한 현으로 이동" },
          { keys: [["Tab", 36]] as const, t: "단추·건반 사이를 옮겨요 (Shift+Tab은 거꾸로)" },
          { keys: [["Enter", 44], ["Space", 44]] as const, t: "포커스된 건반을 한 번 쳐요" },
          { keys: [["Esc", 34]] as const, t: "열려 있는 시트(도움말·자세히 보기 등)를 닫아요" },
          { keys: [["←↑↓→", 46], ["Home", 42]] as const, t: "근접 보기 창에서 돌려 보기 / 제자리로" },
        ].map((r, i) => {
          const y = 132 + i * 38;
          let x = 14;
          return (
            <g key={r.t}>
              <rect x={12} y={y - 4} width={336} height={34} rx={9} fill={i % 2 ? "none" : C.lb} />
              {r.keys.map(([label, w]) => {
                const el = keycap(x + 2, y, w, label, 24, 10.5);
                x += w + 6;
                return el;
              })}
              <T x={122} y={y + 16} size={10.5} tone="mute" weight={600}>
                {r.t}
              </T>
            </g>
          );
        })}
        <T x={14} y={334} size={10} tone="mute" weight={500}>
          시트나 안내 창이 열려 있거나 입력칸에 글을 쓸 때는 숫자 키가 쳐지지 않아요.
        </T>
        <T x={14} y={349} size={10} tone="mute" weight={500}>
          키를 계속 누르고 있어도 소리는 한 번만 나요.
        </T>
      </g>
    );
  },
};

const gestureTable: FigureDef = {
  id: "gesture-table",
  h: 436,
  title: "조작 한눈에 보기",
  alt: "화면에서 할 수 있는 조작과 그 결과를 정리한 표입니다. 건반을 톡 누르면 소리, 꾹 누르면 자세히 보기, 동시에 여러 개를 누르면 모두 울립니다. 요성과 햅틱 단추는 켜고 끄기, 음계 단추는 음계 시연 시트, 시연 중 정지 단추나 건반은 시연을 멈춥니다. 미니맵은 카메라 이동, 근접 보기 단추는 손끝을 크게 보는 창 열기, 그 창을 끌면 보는 방향 돌리기, 머리글의 매뉴얼·음표·물음표는 매뉴얼 열기·음소거·도움말입니다.",
  caption: "누르는 곳에 따라 일어나는 일을 한 장으로 모았어요. 자세한 그림은 각 장에서 볼 수 있어요.",
  draw: () => {
    const rows: readonly [string, string, string, "red" | "green" | "ink"][] = [
      ["건반 톡", "누르는 즉시 손이 움직이고 소리가 나요", "2장", "ink"],
      ["건반 꾹(0.6초)", "‘자세히 보기’ 시트가 열려요", "4장", "ink"],
      ["건반 여러 개", "동시에 누르면 모두 울려요", "2장", "ink"],
      ["손가락 칩 ⓘ", "손가락 배정 안내 시트가 열려요", "4장", "ink"],
      ["요성 단추", "왼손 요성(농현)을 켜고 꺼요", "6장", "green"],
      ["햅틱 단추", "누를 때의 진동을 켜고 꺼요", "9장", "green"],
      ["♪ 음계 단추", "음계 시연 시트가 열려요", "7장", "red"],
      ["정지 단추 · 건반", "시연 중이면 시연이 멈춰요", "7장", "red"],
      ["미니맵", "그 높이의 줄 쪽으로 카메라가 가요", "8장", "ink"],
      ["근접 보기 단추", "손끝과 줄을 크게 보는 창이 열려요", "8장", "red"],
      ["근접 창 끌기", "돌려 봐요 · 두 번 누르면 제자리로", "8장", "ink"],
      ["머리글 매뉴얼", "이 매뉴얼이 열려요", "-", "red"],
      ["머리글 ♪ / ?", "소리 끄기·켜기 / 도움말 열기", "9장", "ink"],
    ];
    return (
      <g>
        {rows.map(([a, b, ch, tone], i) => {
          const y = 12 + i * 32;
          const fill = tone === "red" ? C.redTint : tone === "green" ? C.greenTint : C.lb;
          const tt = tone === "red" ? "onTintRed" : tone === "green" ? "onTintGreen" : "onLb";
          return (
            <g key={a}>
              <Chip x={12} y={y} w={104} h={26} tone={tt} fill={fill} stroke="none" size={10.5} weight={850}>
                {a}
              </Chip>
              <Arrow x1={122} y1={y + 13} x2={138} y2={y + 13} color={C.muted} w={1.3} head={5} />
              <T x={146} y={y + 17} size={10.5} weight={600}>
                {b}
              </T>
              <T x={348} y={y + 17} size={9.5} tone="mute" weight={700} anchor="end">
                {ch === "-" ? "" : ch}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 11장 · 설치 · 오프라인 · 문제 해결 ════════ */

const installBanner: FigureDef = {
  id: "install-banner",
  h: 286,
  title: "홈 화면에 설치하기",
  alt: "화면 아래쪽에 나타나는 설치 안내 배너입니다. 홈 화면에 가야금을 놓아둘까요라는 질문과 오프라인에서도 바로 연습할 수 있어요라는 설명, 빨간 설치 단추와 닫기 단추가 있습니다.",
  caption: "여러 번 열어 본 뒤 가끔 나타나요. [설치]를 누르면 앱 아이콘이 홈 화면에 생기고, [×]를 누르면 다시 묻지 않아요.",
  draw: () => (
    <g>
      <rect x={12} y={12} width={336} height={140} rx={10} fill={PAPER} stroke={C.grid} />
      <Crop x={13} y={13} w={334} h={138} vx={0} vy={706} vw={390} vh={138}>
        <MKeypad />
      </Crop>
      <rect x={12} y={12} width={336} height={140} rx={10} fill="rgba(42,36,28,0.08)" />
      <rect x={22} y={72} width={316} height={66} rx={14} fill="#FFFAF0" stroke={C.grid} />
      <rect x={22} y={72} width={316} height={66} rx={14} fill="none" stroke="rgba(42,36,28,0.06)" strokeWidth={6} />
      <T x={34} y={100} size={11} weight={850}>
        홈 화면에 가야금을 놓아둘까요?
      </T>
      <T x={34} y={118} size={9.5} tone="mute" weight={500}>
        오프라인에서도 바로 연습할 수 있어요.
      </T>
      <rect x={238} y={82} width={46} height={46} rx={10} fill={C.red} />
      <T x={261} y={110} size={11.5} tone="onRed" weight={850} anchor="middle">
        설치
      </T>
      <T x={316} y={113} size={20} tone="mute" weight={500} anchor="middle">
        ×
      </T>
      <Num x={22} y={105} n={1} r={9} />
      <Num x={282} y={86} n={2} r={9} />
      <Num x={330} y={86} n={3} r={9} />
      {[
        "화면 아래 안내 — 여러 번 열어 본 뒤 나타나요",
        "설치 — 홈 화면에 앱 아이콘이 생겨요",
        "닫기 — 이 안내를 닫고 다시 묻지 않아요",
      ].map((t, i) => (
        <g key={t}>
          <Num x={22} y={176 + i * 22} n={i + 1} r={8} />
          <T x={38} y={180 + i * 22} size={10.5} tone="mute" weight={600}>
            {t}
          </T>
        </g>
      ))}
      <rect x={12} y={246} width={336} height={30} rx={9} fill={C.greenTint} />
      <T x={22} y={265} size={10.5} tone="onTintGreen" weight={850}>
        iPhone·iPad는 사파리의 공유 단추 → ‘홈 화면에 추가’를 써요
      </T>
    </g>
  ),
};

const wifi = (cx: number, cy: number, off: boolean, color: string) => (
  <g>
    <path d={`M${cx - 16} ${cy - 4} a 22 22 0 0 1 32 0`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <path d={`M${cx - 10} ${cy + 3} a 13 13 0 0 1 20 0`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <circle cx={cx} cy={cy + 11} r={2.8} fill={color} />
    {off && <line x1={cx - 18} y1={cy - 14} x2={cx + 18} y2={cy + 16} stroke={C.red} strokeWidth={3.4} strokeLinecap="round" />}
  </g>
);

const offlineCache: FigureDef = {
  id: "offline-cache",
  h: 268,
  title: "인터넷이 없어도 열려요",
  alt: "오프라인 사용의 세 단계입니다. 첫째, 처음 열 때 인터넷으로 앱 파일이 기기에 저장됩니다. 둘째, 다음부터는 와이파이가 꺼져 있어도 앱이 열립니다. 셋째, 매뉴얼은 첫 방문 뒤부터, 입체 손 그림은 두 번째 방문에서 3D가 뜬 뒤부터 오프라인에서도 열립니다.",
  caption: "한 번 열어 두면 기기에 저장돼요. 매뉴얼은 첫 방문 뒤부터, 입체 손은 두 번째 방문에서 3D가 뜬 뒤부터 오프라인에서도 열려요.",
  draw: () => {
    const steps = [
      { n: 1, t: "처음 열기", d: ["인터넷으로 열어요", "앱 파일이 기기에", "저장돼요"] },
      { n: 2, t: "다음부터", d: ["와이파이가 꺼져도", "앱이 열려요", "소리·그림 모두 OK"] },
      { n: 3, t: "매뉴얼·입체 손", d: ["매뉴얼: 첫 방문 뒤", "입체 손: 3D가 뜬 뒤", "(두 번째 방문부터)"] },
    ];
    const check = (cx: number, cy: number) => (
      <g>
        <circle cx={cx} cy={cy} r={8} fill={C.green} />
        <path d={`M${cx - 3.8} ${cy} l 2.8 3 l 5 -5.6`} fill="none" stroke="#FFFFFF" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
    const phone = (x: number, y: number) => (
      <g>
        <rect x={x} y={y} width={32} height={50} rx={6} fill={C.page} stroke={C.ink} strokeWidth={1.6} />
        <rect x={x + 5} y={y + 6} width={22} height={34} rx={2} fill={C.woodLt} />
      </g>
    );
    return (
      <g>
        {steps.map((s, i) => {
          const x = 12 + i * 114;
          return (
            <g key={s.n}>
              <Panel x={x} y={12} w={108} h={224} r={12} fill={C.cream} />
              <Num x={x + 16} y={30} n={s.n} r={9.5} />
              <T x={x + 30} y={34} size={10.5} weight={850}>
                {s.t}
              </T>
              {i === 0 && (
                <g>
                  {wifi(x + 54, 62, false, C.green)}
                  <Arrow x1={x + 54} y1={86} x2={x + 54} y2={106} color={C.green} w={2} head={7} />
                  {phone(x + 38, 110)}
                </g>
              )}
              {i === 1 && (
                <g>
                  {wifi(x + 54, 62, true, C.muted)}
                  {phone(x + 38, 110)}
                  {check(x + 77, 114)}
                </g>
              )}
              {i === 2 && (
                <g>
                  <path d={`M${x + 28} 80 q 13 -10 26 0 v 54 q -13 -10 -26 0 Z`} fill="#FBF3EE" stroke={C.red} strokeWidth={1.8} strokeLinejoin="round" />
                  <path d={`M${x + 54} 80 q 13 -10 26 0 v 54 q -13 -10 -26 0 Z`} fill="#FBF3EE" stroke={C.red} strokeWidth={1.8} strokeLinejoin="round" />
                  {check(x + 82, 80)}
                </g>
              )}
              {s.d.map((l, j) => (
                <T key={l} x={x + 54} y={186 + j * 15} size={10} tone="mute" weight={600} anchor="middle">
                  {l}
                </T>
              ))}
            </g>
          );
        })}
        <T x={14} y={256} size={10} tone="mute" weight={500}>
          저장된 앱을 새 것으로 바꿔야 할 때는 인터넷이 있을 때 한 번 더 열어 주세요.
        </T>
      </g>
    );
  },
};

const soundCheckFlow: FigureDef = {
  id: "sound-check-flow",
  h: 392,
  title: "소리가 안 날 때 살펴볼 순서",
  alt: "소리가 나지 않을 때 위에서 아래로 확인하는 순서도입니다. 첫째 머리글의 음표가 음소거 모양인지, 둘째 기기 음량이나 무음 모드인지, 셋째 화면을 한 번 더 터치하라는 안내가 보였는지, 넷째 도움말 설정의 음량이 낮은지를 차례로 확인하고, 해당하면 오른쪽의 해결 방법을 따릅니다.",
  caption: "위에서부터 차례로 살펴보세요. ‘예’라면 오른쪽 방법으로 해결되는 경우가 대부분이에요.",
  draw: () => {
    const qs = [
      { q: ["머리글 음표가", "♩ 모양인가요?"], a: ["♩를 눌러", "♪로 바꿔요"] },
      { q: ["기기 음량이 0이거나", "무음 모드인가요?"], a: ["음량을 올려요", "iPhone은 옆면", "무음 스위치 확인"] },
      { q: ["‘화면을 한 번 더", "터치하세요’가 떴나요?"], a: ["건반을 한 번", "더 눌러요"] },
      { q: ["도움말 → 설정의", "음량이 낮은가요?"], a: ["음량 슬라이더를", "올려요"] },
    ];
    return (
      <g>
        <Chip x={12} y={12} w={150} h={28} tone="onInk" fill={C.ink} stroke="none" size={12} weight={850}>
          소리가 안 나요
        </Chip>
        {qs.map((s, i) => {
          const y = 62 + i * 72;
          return (
            <g key={s.q[0]}>
              <Arrow x1={87} y1={y - 22} x2={87} y2={y - 2} color={C.muted} w={1.6} head={6} />
              <Panel x={12} y={y} w={150} h={46} r={10} fill={C.cream} />
              <Num x={24} y={y + 12} n={i + 1} r={8} />
              <T x={40} y={y + 20} size={10.5} weight={800}>
                {s.q[0]}
              </T>
              <T x={40} y={y + 35} size={10.5} weight={800}>
                {s.q[1]}
              </T>
              <T x={170} y={y + 18} size={10} tone="green" weight={850}>
                예
              </T>
              <Arrow x1={166} y1={y + 23} x2={190} y2={y + 23} color={C.green} w={1.8} head={6} />
              <rect x={194} y={y} width={154} height={46} rx={10} fill={C.greenTint} />
              {s.a.map((l, j) => (
                <T key={l} x={204} y={y + 18 + j * 13 - (s.a.length === 3 ? 4 : 0)} size={10.5} tone="onTintGreen" weight={800}>
                  {l}
                </T>
              ))}
              <T x={96} y={y + 62} size={10} tone="mute" weight={700}>
                아니오
              </T>
            </g>
          );
        })}
        <Arrow x1={87} y1={62 + 3 * 72 + 48} x2={87} y2={62 + 3 * 72 + 62} color={C.muted} w={1.6} head={6} />
        <rect x={12} y={62 + 3 * 72 + 64} width={336} height={34} rx={10} fill={C.lb} />
        <T x={24} y={62 + 3 * 72 + 85} size={10.5} weight={800}>
          그래도 안 나면 앱을 새로 열어 보고, 다른 앱의 소리가 나는지 확인해요
        </T>
      </g>
    );
  },
};

export const figsD: FigureDef[] = [keyboardMap, gestureTable, installBanner, offlineCache, soundCheckFlow];
