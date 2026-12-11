import { FINGER_COLOR, STRING_DATA } from "../../data";
import { Arrow, C, CamBox, Chip, FigureDef, Num, Panel, Stage, StageView, T, stageMap } from "./kit";
import { LegendLine } from "./figs-e";

const viewMap = (x: number, y: number, w: number, h: number, box: CamBox) => {
  const sc = Math.min(w / box[2], h / box[3]);
  const ox = x + (w - box[2] * sc) / 2;
  const oy = y + (h - box[3] * sc) / 2;
  return { sc, px: (sx: number) => ox + (sx - box[0]) * sc, py: (sy: number) => oy + (sy - box[1]) * sc };
};

/* ════════ 14장 · 오른손 ════════ */

const pluckZone: FigureDef = {
  id: "pluck-zone",
  h: 318,
  title: "오른손이 뜯는 자리",
  alt: "현침 가까이를 크게 본 그림입니다. 빨간 점이 오른손이 줄을 뜯는 자리를 나타내며, 굵은 줄(낮은 음)은 현침에서 약 3센티미터, 가는 줄(높은 음)은 약 2센티미터 떨어진 곳입니다. 점들을 이으면 비스듬한 줄이 됩니다.",
  caption: "현침에서 2~3cm쯤 떨어진 곳을 뜯어요. 굵은 줄은 조금 멀리, 가는 줄은 더 가까이예요.",
  draw: (fid) => {
    const box: CamBox = [770, 86, 262, 286];
    const X = 12;
    const Y = 34;
    const W = 214;
    const H = 234;
    const v = viewMap(X, Y, W, H, box);
    const dots = STRING_DATA.map((d) => ({ n: d.n, x: 936 - (2 + (12 - d.n) / 11) * 10, y: d.y }));
    const labels: readonly [number, string, string][] = [
      [1, "현침", "줄을 올려 두는 대"],
      [2, "뜯는 자리", "현침에서 약 2~3cm"],
      [3, "굵은 줄", "약 3cm (조금 멀리)"],
      [4, "가는 줄", "약 2cm (더 가까이)"],
    ];
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          현침 가까이를 크게 본 모습
        </T>
        <rect x={X - 1} y={Y - 1} width={W + 2} height={H + 2} rx={8} fill={C.page} stroke={C.grid} />
        <StageView id={fid} x={X} y={Y} w={W} h={H} box={box}>
          <polyline points={dots.map((d) => `${d.x},${d.y}`).join(" ")} fill="none" stroke={C.red} strokeWidth={2.4} strokeDasharray="6 4" />
          {dots.map((d) => (
            <circle key={d.n} cx={d.x} cy={d.y} r={5.6} fill={C.red} stroke="#FFFFFF" strokeWidth={1.5} />
          ))}
        </StageView>
        <Num x={v.px(941)} y={v.py(98)} n={1} r={8} />
        <Num x={v.px(dots[5].x) - 22} y={v.py(dots[5].y)} n={2} r={8} />
        <Num x={v.px(dots[0].x) - 20} y={v.py(dots[0].y) - 1} n={3} r={8} />
        <Num x={v.px(dots[11].x) - 20} y={v.py(dots[11].y)} n={4} r={8} />
        {labels.map(([n, name, desc], i) => (
          <g key={n}>
            <Num x={242} y={52 + i * 58} n={n} r={8.5} />
            <T x={256} y={56 + i * 58} size={10.5} weight={850}>
              {name}
            </T>
            <T x={242} y={74 + i * 58} size={9.5} tone="mute" weight={600}>
              {desc.replace(" (", "\n(")}
            </T>
          </g>
        ))}
        <T x={14} y={290} size={10} tone="mute" weight={500}>
          {"손가락 담당(교육용 기본값): 1~4현 장지 · 5~8현 식지 · 9~12현 모지\n앱 무대 아래 빨간 괄호가 오른손 자리를 보여 줘요."}
        </T>
      </g>
    );
  },
};

const crossSection = (cx: number, cy: number, kind: "up" | "down" | "both", color: string) => (
  <g>
    <rect x={cx - 38} y={cy - 36} width={76} height={76} rx={9} fill={C.lb} stroke={C.grid} />
    <T x={cx} y={cy - 24} size={9} tone="mute" weight={700} anchor="middle">
      바깥
    </T>
    <T x={cx} y={cy + 35} size={9} tone="mute" weight={700} anchor="middle">
      안(몸 쪽)
    </T>
    <circle cx={cx + 12} cy={cy} r={5} fill={C.string} />
    {kind === "up" && (
      <g>
        <circle cx={cx - 14} cy={cy + 20} r={6.5} fill={C.skin} stroke={C.skinDk} />
        <Arrow x1={cx - 14} y1={cy + 12} x2={cx - 14} y2={cy - 14} color={color} w={2.2} head={7} />
      </g>
    )}
    {kind !== "up" && (
      <g>
        <circle cx={cx - 14} cy={cy - 14} r={6.5} fill={C.skin} stroke={C.skinDk} />
        <Arrow x1={cx - 14} y1={cy - 6} x2={cx - 14} y2={cy + 20} color={color} w={2.2} head={7} />
      </g>
    )}
    {kind === "both" && <Arrow x1={cx + 30} y1={cy + 18} x2={cx + 30} y2={cy - 14} color={color} w={1.6} head={6} dash="3 3" />}
  </g>
);

const pluckDirections: FigureDef = {
  id: "pluck-directions",
  h: 322,
  title: "손가락별 뜯는 방향",
  alt: "줄을 줄 끝 방향에서 본 단면에 세 손가락의 움직임을 화살표로 그렸습니다. 모지는 안(몸 쪽)에서 바깥으로 밀어 퉁기고, 식지는 바깥에서 안으로 당겨 뜯으며, 장지는 식지와 같은 방향으로 뜯되 같은 음을 거듭 칠 때는 반대 방향으로도 칩니다.",
  caption: "줄을 끝에서 바라본 모습이에요. 안은 연주자 몸 쪽, 바깥은 몸에서 먼 쪽이에요.",
  draw: () => {
    const rows = [
      { f: "모지" as const, kind: "up" as const, t: "퉁김 — 안에서 바깥으로", d: ["몸 쪽에서 바깥쪽으로 밀어 튕겨요.", "앱에서는 9~12현을 맡아요."] },
      { f: "식지" as const, kind: "down" as const, t: "뜯음 — 바깥에서 안으로", d: ["바깥쪽에서 몸 쪽으로 당겨 뜯어요.", "가장 기본이 되는 방향이에요(5~8현)."] },
      { f: "장지" as const, kind: "both" as const, t: "식지와 같게", d: ["같은 방향으로 뜯어요. 같은 음을", "거듭 칠 때는 반대로도 해요(1~4현)."] },
    ];
    return (
      <g>
        {rows.map((r, i) => {
          const cy = 52 + i * 90;
          return (
            <g key={r.f}>
              <Panel x={12} y={cy - 42} w={336} h={84} r={10} fill={C.cream} />
              {crossSection(62, cy, r.kind, FINGER_COLOR[r.f])}
              <Chip x={112} y={cy - 34} w={44} h={20} tone={r.f === "모지" ? "onGold" : r.f === "식지" ? "onRed" : "onGreen"} fill={FINGER_COLOR[r.f]} stroke="none" size={11}>
                {r.f}
              </Chip>
              <T x={162} y={cy - 19} size={11} weight={850}>
                {r.t}
              </T>
              <T x={112} y={cy + 4} size={10} tone="mute" weight={600}>
                {r.d[0]}
              </T>
              <T x={112} y={cy + 20} size={10} tone="mute" weight={600}>
                {r.d[1]}
              </T>
            </g>
          );
        })}
        <T x={14} y={304} size={10} tone="mute" weight={500}>
          앱 속 손은 모양을 보여 주는 모형이에요. 실제 연주는 곡에 따라 달라져요.
        </T>
      </g>
    );
  },
};

/* ════════ 15장 · 왼손 ════════ */

const edgeX = (y: number, shift: number) => 292 + shift + (y - 117.5) / (19.6 / 36);

const leftRegion: FigureDef = {
  id: "left-region",
  h: 306,
  title: "왼손 자리와 오른손 자리",
  alt: "앱의 가야금 그림 위에 두 손이 일하는 자리를 칠했습니다. 안족이 늘어선 비스듬한 선의 왼쪽(부들 쪽)이 왼손 자리로 줄을 눌러 시김새를 표현하고, 오른쪽에서 현침까지가 오른손 자리로 줄을 뜯거나 튕깁니다.",
  caption: "안족의 왼쪽은 왼손, 오른쪽은 오른손 자리예요. 앱 무대 아래의 초록·빨강 괄호가 같은 자리예요.",
  draw: (fid) => {
    const SX = 12;
    const SY = 46;
    const W = 336;
    const m = stageMap(SX, SY, W);
    const leftPoly = `200,104 ${edgeX(104, -14)},104 ${edgeX(354, -14)},354 200,354`;
    const rightPoly = `${edgeX(104, 14)},104 930,104 930,354 ${edgeX(354, 14)},354`;
    return (
      <g>
        <T x={14} y={24} size={11.5} weight={850}>
          두 손의 자리
        </T>
        <Stage id={fid} x={SX} y={SY} w={W} sw={1.6}>
          <polygon points={leftPoly} fill="rgba(47,107,94,0.2)" stroke={C.green} strokeWidth={3} strokeDasharray="10 6" />
          <polygon points={rightPoly} fill="rgba(158,59,44,0.14)" stroke={C.red} strokeWidth={3} strokeDasharray="10 6" />
        </Stage>
        <T x={m.px(400)} y={m.py(282)} size={12} tone="green" weight={850} anchor="middle" halo>
          왼손 자리
        </T>
        <T x={m.px(790)} y={m.py(240)} size={12} tone="red" weight={850} anchor="middle" halo>
          오른손 자리
        </T>
        <path d={`M${m.px(252)} ${SY + m.h + 6} V${SY + m.h + 11} H${m.px(636)} V${SY + m.h + 6}`} fill="none" stroke={C.green} strokeWidth={1.6} />
        <path d={`M${m.px(846)} ${SY + m.h + 6} V${SY + m.h + 11} H${m.px(932)} V${SY + m.h + 6}`} fill="none" stroke={C.red} strokeWidth={1.6} />
        <T x={m.px(444)} y={SY + m.h + 25} size={9.5} tone="green" weight={800} anchor="middle">
          왼손 자리
        </T>
        <T x={m.px(889)} y={SY + m.h + 25} size={9.5} tone="red" weight={800} anchor="middle">
          오른손 자리
        </T>
        {[
          ["왼손", "안족 왼쪽(부들 쪽)에서 줄을 눌러 시김새를 표현해요."],
          ["오른손", "현침 가까이에서 줄을 뜯거나 튕겨요."],
          ["앱의 왼손", "식지·장지·무명지로 줄을 누르는 모습을 보여 줘요."],
        ].map(([a, b], i) => (
          <g key={a}>
            <Num x={22} y={SY + m.h + 66 + i * 24} n={i + 1} r={8.5} fill={i === 1 ? C.red : C.green} />
            <LegendLine x={38} y={SY + m.h + 70 + i * 24} title={a} body={b} size={10} />
          </g>
        ))}
        <T x={14} y={SY + m.h + 140} size={10} tone="mute" weight={500}>
          앱이 직접 들려주는 왼손 기법은 요성(농현) 하나예요.
        </T>
      </g>
    );
  },
};

const sideView = (x0: number, y0: number, pressed: boolean) => {
  const body = y0 + 96;
  const bud = x0 + 16;
  const ahn = x0 + 84;
  const hyun = x0 + 150;
  return (
    <g>
      <rect x={x0 + 8} y={body} width={150} height={16} rx={4} fill={C.woodLt} stroke={C.wood} strokeWidth={1.2} />
      <rect x={x0 + 8} y={body} width={14} height={16} rx={4} fill={C.bongmi} />
      <rect x={hyun - 5} y={body - 9} width={10} height={9} rx={2} fill={C.bongmi} stroke={C.brown} strokeWidth={0.8} />
      <path d={`M${ahn - 9} ${body} L${ahn} ${body - 20} L${ahn + 9} ${body} Z`} fill={C.ahn} stroke={C.brown} strokeWidth={0.9} />
      <path d={pressed ? `M${bud} ${body - 1} L${x0 + 50} ${body - 3} L${ahn} ${body - 20} L${hyun} ${body - 9}` : `M${bud} ${body - 1} L${ahn} ${body - 20} L${hyun} ${body - 9}`} fill="none" stroke={C.string} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
      {pressed && (
        <g>
          <circle cx={x0 + 50} cy={body - 18} r={7.5} fill={C.skin} stroke={C.skinDk} />
          <Arrow x1={x0 + 50} y1={body - 40} x2={x0 + 50} y2={body - 27} color={C.green} w={1.8} head={6} />
        </g>
      )}
    </g>
  );
};

const pressEffect: FigureDef = {
  id: "press-effect",
  h: 262,
  title: "줄을 누르면 음이 올라가요",
  alt: "줄 하나를 옆에서 본 두 장면입니다. 왼쪽은 아무것도 누르지 않은 본래 음, 오른쪽은 안족 왼쪽에서 손가락이 줄을 눌러 줄이 팽팽해지고 음이 조금 올라간 모습입니다. 이 오르내림을 빠르게 되풀이하는 것이 요성입니다.",
  caption: "안족 뒤쪽 줄을 누르면 줄이 팽팽해져서 음이 조금 올라가요. 누르고 풀기를 되풀이하면 요성이에요.",
  draw: () => (
    <g>
      <Panel x={10} y={10} w={168} h={150} r={10} fill={C.cream} />
      <Panel x={182} y={10} w={168} h={150} r={10} fill={C.cream} />
      <T x={94} y={30} size={11} weight={850} anchor="middle">
        누르기 전
      </T>
      <T x={266} y={30} size={11} tone="green" weight={850} anchor="middle">
        누르는 중
      </T>
      {sideView(10, 10, false)}
      {sideView(182, 10, true)}
      <T x={94} y={150} size={10} tone="mute" weight={600} anchor="middle">
        본래 음
      </T>
      <T x={266} y={150} size={10} tone="red" weight={800} anchor="middle">
        조금 높아져요 ↑
      </T>
      {[
        "안족 뒤(왼쪽) 줄을 누르면 줄이 팽팽해져 음이 올라가요.",
        "누른 채 흔들면 음이 오르내려요 — 이것이 요성(농현)이에요.",
        "앱의 요성은 초당 약 2.9번 올랐다 내려와요.",
      ].map((t, i) => (
        <g key={t}>
          <Num x={22} y={184 + i * 24} n={i + 1} r={8.5} fill={C.green} />
          <T x={38} y={188 + i * 24} size={10.5} tone="mute" weight={600}>
            {t}
          </T>
        </g>
      ))}
    </g>
  ),
};

const contour = (kind: "yo" | "chu" | "toe" | "jeon", x: number, y: number, w: number, h: number, color: string) => {
  const base = y + h / 2;
  const n = 60;
  const pts: string[] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    let dy = 0;
    if (kind === "yo") dy = -(h * 0.26) * (1 - Math.cos(2 * Math.PI * 4 * t)) * 0.5 * 2;
    if (kind === "chu") dy = t < 0.62 ? 0 : -(h * 0.5) * Math.pow((t - 0.62) / 0.38, 2);
    if (kind === "toe") dy = t < 0.62 ? 0 : (h * 0.5) * Math.pow((t - 0.62) / 0.38, 2);
    if (kind === "jeon") dy = t < 0.4 ? -(h * 0.34) * Math.abs(Math.sin((2 * Math.PI * t) / 0.4)) : 0;
    pts.push(`${(x + w * t).toFixed(1)},${(base + dy).toFixed(1)}`);
  }
  return (
    <g>
      <line x1={x} y1={base} x2={x + w} y2={base} stroke={C.grid} strokeDasharray="2 3" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

const sigimNames: FigureDef = {
  id: "sigim-names",
  h: 326,
  title: "시김새의 이름들",
  alt: "음을 꾸미는 시김새 네 가지를 소리 높이의 시간 변화로 그렸습니다. 요성은 음을 잘게 떠는 것, 추성은 음의 끝을 밀어 올리는 것, 퇴성은 음의 끝을 흘려 내리는 것, 전성은 음을 빠르게 굴리듯 내는 것입니다. 이 앱이 들려주는 것은 요성뿐입니다.",
  caption: "시김새는 음을 꾸미는 여러 방법의 이름이에요. 이 앱이 직접 들려주는 것은 요성 하나예요.",
  draw: () => {
    const cells = [
      { k: "yo" as const, name: "요성(搖聲)", d: ["음을 잘게 또는 깊게", "떨어 주는 꾸밈"], app: true },
      { k: "chu" as const, name: "추성(推聲)", d: ["음의 끝을", "살짝 밀어 올려요"], app: false },
      { k: "toe" as const, name: "퇴성(退聲)", d: ["음의 끝을", "살짝 흘려 내려요"], app: false },
      { k: "jeon" as const, name: "전성(轉聲)", d: ["음을 빠르게", "굴리듯 내요"], app: false },
    ];
    return (
      <g>
        {cells.map((c, i) => {
          const x = 10 + (i % 2) * 176;
          const y = 12 + Math.floor(i / 2) * 146;
          return (
            <g key={c.name}>
              <Panel x={x} y={y} w={164} h={136} r={10} fill={C.cream} />
              <T x={x + 10} y={y + 20} size={11.5} weight={850}>
                {c.name}
              </T>
              {c.app ? (
                <Chip x={x + 100} y={y + 8} w={56} h={18} tone="onGreen" fill={C.green} stroke="none" size={9.5}>
                  앱에서 체험
                </Chip>
              ) : (
                <Chip x={x + 100} y={y + 8} w={56} h={18} tone="mute" fill={C.lb} stroke={C.grid} size={9.5}>
                  앱에는 없음
                </Chip>
              )}
              <rect x={x + 10} y={y + 34} width={144} height={52} rx={6} fill={C.lb} />
              {contour(c.k, x + 16, y + 38, 132, 44, c.app ? C.green : C.red)}
              <T x={x + 10} y={y + 106} size={10} tone="mute" weight={600}>
                {c.d[0]}
              </T>
              <T x={x + 10} y={y + 121} size={10} tone="mute" weight={600}>
                {c.d[1]}
              </T>
            </g>
          );
        })}
        <T x={14} y={316} size={10} tone="mute" weight={500}>
          가야금에서는 주로 왼손으로 안족 뒤쪽 줄을 눌러서 만들어요.
        </T>
      </g>
    );
  },
};

/* ════════ 16장 · 연습 순서 ════════ */

const practiceSteps: FigureDef = {
  id: "practice-steps",
  h: 380,
  title: "처음 열두 줄을 익히는 순서",
  alt: "처음 앱을 쓰는 사람을 위한 여섯 단계 연습 순서입니다. 열두 줄을 하나씩 눌러 보고, 계이름과 구음을 켜고 읽고, 건반 왼쪽 색으로 담당 손가락을 확인하고, 길게 눌러 자세히 보고, 요성을 켜고 비교하고, 음계 시연을 따라 합니다. 열두 줄을 모두 만나면 머리글의 十二 표시가 금색으로 바뀝니다.",
  caption: "한 칸씩 올라가 보세요. 열두 줄을 모두 한 번씩 누르면 머리글의 十二 표시가 금색으로 바뀌어요.",
  draw: () => {
    const steps = [
      ["눌러 보기", "열두 줄을 하나씩 눌러 소리를 들어요"],
      ["이름 읽기", "계이름·구음을 켜고 소리 내어 읽어요"],
      ["손가락 알기", "건반 왼쪽 색으로 담당 손가락을 봐요"],
      ["자세히 보기", "길게 눌러 줄과 손가락을 살펴봐요"],
      ["요성 켜 보기", "켜고 끈 소리를 번갈아 비교해요"],
      ["음계 따라 하기", "시연을 보고 같은 순서로 눌러요"],
    ];
    return (
      <g>
        <line x1={26} y1={44} x2={26} y2={44 + 5 * 44} stroke={C.gridDk} strokeWidth={2} strokeDasharray="3 4" />
        {steps.map(([t, d], i) => {
          const y = 44 + i * 44;
          return (
            <g key={t}>
              <Panel x={46 + i * 6} y={y - 18} w={302 - i * 6} h={36} r={9} fill={i % 2 ? C.cream : C.lb} />
              <Num x={26} y={y} n={i + 1} r={10.5} />
              <T x={56 + i * 6} y={y - 3} size={11} weight={850}>
                {t}
              </T>
              <T x={56 + i * 6} y={y + 11} size={9.5} tone="mute" weight={600}>
                {d}
              </T>
            </g>
          );
        })}
        <Arrow x1={26} y1={44 + 5 * 44 + 14} x2={26} y2={44 + 5 * 44 + 40} color={C.gridDk} w={1.6} head={6} />
        <rect x={12} y={310} width={336} height={56} rx={12} fill={C.cream} stroke={C.grid} />
        <g opacity={0.5}>
          <circle cx={46} cy={338} r={17} fill="none" stroke="#A98F5F" strokeWidth={1.4} strokeDasharray="3 2.6" />
          <T x={46} y={341.4} size={9.5} weight={700} anchor="middle" serif>
            十二
          </T>
        </g>
        <Arrow x1={70} y1={338} x2={94} y2={338} color={C.muted} w={1.6} head={6} />
        <circle cx={118} cy={338} r={17} fill="#F3DFAC" stroke="#B08954" strokeWidth={1.4} />
        <circle cx={118} cy={338} r={21} fill="none" stroke="#B08954" strokeOpacity={0.25} strokeWidth={3} />
        <T x={118} y={341.4} size={9.5} weight={700} anchor="middle" serif>
          十二
        </T>
        <T x={150} y={334} size={10.5} weight={850}>
          “열두 줄을 모두 만났어요!”
        </T>
        <T x={150} y={351} size={9.5} tone="mute" weight={600}>
          안내가 뜨고 十二 표시가 금색으로 바뀌어요
        </T>
      </g>
    );
  },
};

/* ════════ 부록 ════════ */

const iconBox = (x: number, y: number, children: React.ReactNode) => (
  <g>
    <rect x={x} y={y} width={44} height={44} rx={10} fill={C.lb} stroke={C.grid} />
    {children}
  </g>
);

const glossaryParts: FigureDef = {
  id: "glossary-parts",
  h: 318,
  title: "악기 용어 모음",
  alt: "악기 부위 용어 여덟 가지를 작은 그림과 한 줄 설명으로 정리한 표입니다. 몸통, 줄, 안족, 현침, 부들, 봉미, 좌단, 양이두입니다.",
  caption: "12장에서 나온 악기 부위 이름을 한눈에 보는 표예요.",
  draw: () => {
    const items: readonly { name: string; desc: string; icon: (x: number, y: number) => React.ReactNode }[] = [
      { name: "몸통", desc: "소리를 울리는 나무통", icon: (x, y) => <rect x={x + 6} y={y + 14} width={32} height={16} rx={4} fill={C.woodLt} stroke={C.wood} strokeWidth={1.3} /> },
      {
        name: "줄(현)",
        desc: "열두 줄, 굵기가 달라요",
        icon: (x, y) => (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={x + 7} y1={y + 12 + i * 7} x2={x + 37} y2={y + 12 + i * 7} stroke={C.string} strokeWidth={3.4 - i * 0.8} strokeLinecap="round" />
            ))}
          </g>
        ),
      },
      { name: "안족", desc: "줄을 받치는 이동식 받침", icon: (x, y) => <path d={`M${x + 12} ${y + 32} L${x + 22} ${y + 10} L${x + 32} ${y + 32} Z`} fill={C.ahn} stroke={C.brown} strokeWidth={1} /> },
      {
        name: "현침",
        desc: "줄을 올려 두는 대",
        icon: (x, y) => (
          <g>
            <rect x={x + 18} y={y + 8} width={8} height={28} rx={4} fill={C.bongmi} stroke={C.brown} strokeWidth={0.9} />
            <line x1={x + 6} y1={y + 22} x2={x + 38} y2={y + 22} stroke={C.string} strokeWidth={2} />
          </g>
        ),
      },
      {
        name: "부들",
        desc: "줄을 매는 무명 끈",
        icon: (x, y) => (
          <g>
            <path d={`M${x + 8} ${y + 28} Q ${x + 22} ${y + 8} ${x + 36} ${y + 28}`} fill="none" stroke="#7A5B36" strokeWidth={2.6} strokeLinecap="round" />
            <circle cx={x + 22} cy={y + 15} r={3.2} fill="#6E5335" />
          </g>
        ),
      },
      { name: "봉미", desc: "현침 반대편 끝(산조)", icon: (x, y) => <path d={`M${x + 8} ${y + 10} H${x + 26} V${y + 34} H${x + 8} Z`} fill={C.bongmi} stroke={C.brown} strokeWidth={1} /> },
      { name: "좌단", desc: "현침이 있는 쪽 끝", icon: (x, y) => <path d={`M${x + 16} ${y + 10} H${x + 36} V${y + 34} H${x + 16} Z`} fill={C.head} stroke={C.wood} strokeWidth={1} /> },
      {
        name: "양이두",
        desc: "풍류 가야금의 부들 끝",
        icon: (x, y) => (
          <g>
            <rect x={x + 14} y={y + 12} width={22} height={20} rx={4} fill={C.head} stroke={C.wood} strokeWidth={1} />
            <ellipse cx={x + 12} cy={y + 16} rx={4} ry={6} fill={C.head} stroke={C.wood} strokeWidth={1} />
            <ellipse cx={x + 12} cy={y + 28} rx={4} ry={6} fill={C.head} stroke={C.wood} strokeWidth={1} />
          </g>
        ),
      },
    ];
    return (
      <g>
        {items.map((it, i) => {
          const x = 10 + (i % 2) * 176;
          const y = 10 + Math.floor(i / 2) * 76;
          return (
            <g key={it.name}>
              <Panel x={x} y={y} w={164} h={68} r={10} fill={C.cream} />
              {iconBox(x + 8, y + 12, it.icon(x + 8, y + 12))}
              <T x={x + 60} y={y + 30} size={11.5} weight={850}>
                {it.name}
              </T>
              <T x={x + 60} y={y + 47} size={9.5} tone="mute" weight={600}>
                {it.desc}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const glossaryPlay: FigureDef = {
  id: "glossary-play",
  h: 318,
  title: "연주 용어 모음",
  alt: "연주와 소리 용어 여덟 가지를 작은 그림과 한 줄 설명으로 정리한 표입니다. 탄법, 시김새, 요성, 구음, 계이름, 실음과 기보음, 옥타브, 공명입니다.",
  caption: "5~15장에서 나온 연주·소리 용어를 한눈에 보는 표예요.",
  draw: () => {
    const items: readonly { name: string; desc: string; icon: (x: number, y: number) => React.ReactNode }[] = [
      {
        name: "탄법(彈法)",
        desc: "줄을 뜯고 튕기는 방법",
        icon: (x, y) => (
          <g>
            <circle cx={x + 22} cy={y + 22} r={4} fill={C.string} />
            <Arrow x1={x + 12} y1={y + 36} x2={x + 12} y2={y + 10} color={C.red} w={2} head={6} />
          </g>
        ),
      },
      {
        name: "시김새",
        desc: "음을 꾸미는 여러 방법",
        icon: (x, y) => <path d={`M${x + 6} ${y + 24} q 5 -14 10 0 t 10 0 t 10 0`} fill="none" stroke={C.red} strokeWidth={2.2} strokeLinecap="round" />,
      },
      {
        name: "요성(농현)",
        desc: "눌러서 떠는 시김새",
        icon: (x, y) => <path d={`M${x + 6} ${y + 22} q 3 -10 6 0 t 6 0 t 6 0 t 6 0 t 6 0`} fill="none" stroke={C.green} strokeWidth={2.2} strokeLinecap="round" />,
      },
      {
        name: "구음",
        desc: "청·흥·둥… 소리 이름",
        icon: (x, y) => (
          <g>
            {["청", "흥", "둥"].map((t, i) => (
              <g key={t}>
                <rect x={x + 5 + i * 12.5} y={y + 14} width={11} height={16} rx={3} fill={C.goldTint} stroke={C.gridDk} strokeWidth={0.8} />
                <T x={x + 10.5 + i * 12.5} y={y + 26} size={9} weight={850} anchor="middle">
                  {t}
                </T>
              </g>
            ))}
          </g>
        ),
      },
      {
        name: "계이름",
        desc: "솔·도·레·라·미",
        icon: (x, y) => (
          <T x={x + 22} y={y + 26} size={12} weight={850} anchor="middle">
            도레미
          </T>
        ),
      },
      {
        name: "실음·기보음",
        desc: "실제 소리 / 악보 음",
        icon: (x, y) => (
          <g>
            <T x={x + 9} y={y + 19} size={9} weight={850} anchor="middle">
              G2
            </T>
            <Arrow x1={x + 15} y1={y + 24} x2={x + 28} y2={y + 24} color={C.red} w={1.3} head={4} />
            <T x={x + 34} y={y + 32} size={9} tone="red" weight={850} anchor="middle">
              D3
            </T>
          </g>
        ),
      },
      {
        name: "옥타브",
        desc: "소리 높이가 두 배",
        icon: (x, y) => (
          <g>
            <path d={`M${x + 5} ${y + 16} q 8 -8 16 0 t 16 0`} fill="none" stroke={C.green} strokeWidth={1.8} />
            <path d={`M${x + 5} ${y + 32} q 4 -8 8 0 t 8 0 t 8 0 t 8 0`} fill="none" stroke={C.bongmi} strokeWidth={1.8} />
          </g>
        ),
      },
      {
        name: "공명",
        desc: "닮은 줄이 따라 울려요",
        icon: (x, y) => (
          <g>
            <line x1={x + 6} y1={y + 14} x2={x + 38} y2={y + 14} stroke={C.string} strokeWidth={2.4} />
            <path d={`M${x + 6} ${y + 30} q 4 -4 8 0 t 8 0 t 8 0 t 8 0`} fill="none" stroke={C.string} strokeWidth={1.2} opacity={0.6} />
          </g>
        ),
      },
    ];
    return (
      <g>
        {items.map((it, i) => {
          const x = 10 + (i % 2) * 176;
          const y = 10 + Math.floor(i / 2) * 76;
          return (
            <g key={it.name}>
              <Panel x={x} y={y} w={164} h={68} r={10} fill={C.cream} />
              {iconBox(x + 8, y + 12, it.icon(x + 8, y + 12))}
              <T x={x + 60} y={y + 30} size={11.5} weight={850}>
                {it.name}
              </T>
              <T x={x + 60} y={y + 47} size={9.5} tone="mute" weight={600}>
                {it.desc}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const limits: FigureDef = {
  id: "limits",
  h: 352,
  title: "이 앱이 보여 주는 것과 단순하게 만든 것",
  alt: "앱이 보여 주는 것과 교육용으로 단순하게 만든 것을 두 열로 나눈 표입니다. 보여 주는 것은 열두 줄과 계이름·구음, 손가락 담당의 기본값, 왼손 요성, 줄과 손의 움직임입니다. 단순하게 만든 것은 합성음, 고정된 안족, 교육용 손 모형, 12평균율 참고 주파수, 요성만 있는 시김새, 개량 가야금과 풍류 가야금을 다루지 않는 점입니다.",
  caption: "앱은 배우기 위한 모형이에요. 실제 악기와 선생님의 가르침이 기준이라는 점을 기억해 주세요.",
  draw: () => {
    const left: readonly (readonly string[])[] = [["열두 줄과", "계이름·구음"], ["손가락 담당", "(교육용 기본값)"], ["왼손 요성(농현)"], ["줄의 떨림과", "손의 움직임"], ["음계 시연"], ["자세히 보기", "(실음·기보음)"]];
    const right: readonly (readonly string[])[] = [["소리는 합성음", "(실제 악기 소리 아님)"], ["안족이 고정", "(조율 없음)"], ["손은 교육용 모형"], ["주파수는", "12평균율 참고치"], ["시김새는 요성만"], ["개량 가야금", "(18·21·25현) 제외"], ["풍류 가야금이 아닌", "산조 가야금 이름"]];
    const layout = (items: readonly (readonly string[])[], top: number, bottom: number) => {
      const heights = items.map((l) => l.length * 12.5 + 6);
      const gap = (bottom - top - heights.reduce((a, b) => a + b, 0)) / (items.length + 1);
      let y = top + gap;
      return items.map((lines, i) => {
        const row = { lines, y, h: heights[i] };
        y += heights[i] + gap;
        return row;
      });
    };
    return (
      <g>
        <Chip x={10} y={10} w={164} h={26} tone="onGreen" fill={C.green} stroke="none" size={11.5} weight={850}>
          앱이 보여 주는 것
        </Chip>
        <Chip x={186} y={10} w={164} h={26} tone="onRed" fill={C.red} stroke="none" size={11.5} weight={850}>
          단순하게 만든 것
        </Chip>
        <rect x={10} y={42} width={164} height={226} rx={10} fill={C.greenTint} />
        <rect x={186} y={42} width={164} height={226} rx={10} fill={C.redTint} />
        {layout(left, 42, 268).map((r) => (
          <g key={r.lines.join("")}>
            <circle cx={24} cy={r.y + r.h / 2 - 1} r={5} fill={C.green} />
            <T x={36} y={r.y + 10} size={10.5} tone="onTintGreen" weight={800} lh={1.2}>
              {r.lines.join("\n")}
            </T>
          </g>
        ))}
        {layout(right, 42, 268).map((r) => (
          <g key={r.lines.join("")}>
            <circle cx={200} cy={r.y + r.h / 2 - 1} r={5} fill={C.red} />
            <T x={212} y={r.y + 10} size={10} tone="onTintRed" weight={800} lh={1.2}>
              {r.lines.join("\n")}
            </T>
          </g>
        ))}
        <rect x={10} y={278} width={340} height={64} rx={10} fill={C.lb} />
        <T x={20} y={296} size={10} weight={800}>
          {"손가락 배정(1~4현 장지 · 5~8현 식지 · 9~12현 모지)은 음역대에 따른\n교육용 기본값이에요. 곡·빠르기·주법, 유파와 선생님에 따라 달라져요."}
        </T>
        <T x={20} y={331} size={9.5} tone="mute" weight={500}>
          참고: 국립국악원 국악사전 · 한국민족문화대백과사전 (도움말 ‘출처’ 탭)
        </T>
      </g>
    );
  },
};

export const figsF: FigureDef[] = [pluckZone, pluckDirections, leftRegion, pressEffect, sigimNames, practiceSteps, glossaryParts, glossaryPlay, limits];

