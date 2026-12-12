import { FINGER_COLOR, SOLFEGE_FAMILY, STRING_DATA } from "../../data";
import { Arrow, C, Chip, FigureDef, Num, Panel, T, fingerText } from "./kit";
import { AppScreen, MLandscape, PhoneFrame } from "./mock";
import { Box, FlowRow, Lines, Tag, Tick } from "./parts";

/**
 * 17장(수업과 연습에 쓰는 법)과 18장(자주 묻는 질문과 문제 해결)의 삽화.
 * 17장은 ‘이렇게 쓸 수도 있어요’라는 제안·예시이고, 18장은 앱이 실제로 하는 동작을 바탕으로 한 순서도다.
 */

/* ════════ 17장 · 수업과 연습에 쓰는 법 ════════ */

const classPrep: FigureDef = {
  id: "class-prep",
  h: 372,
  title: "수업 전 점검표",
  alt: "수업을 시작하기 전에 확인하면 좋은 일곱 가지 점검표입니다. 소리(기기 음량과 머리줄의 음소거 단추), 화면 방향, 인터넷에 한 번 열어 두기, 계이름 표기와 구음 표시 설정, 처음 쓰는 기기의 안내 카드 끝내기, 큰 화면에 비추는 방법, 그리고 실제 연주 방법은 선생님의 방식을 먼저 따른다는 안내가 체크 칸과 함께 나옵니다. 제안하는 예시이며 수업 방식에 맞게 바꿔 쓸 수 있습니다.",
  caption: "수업 전에 1~2분이면 훑어볼 수 있는 점검표 예시예요. 각 줄 오른쪽에 자세한 장이 있어요. 수업 방식에 맞게 바꿔 쓰세요.",
  draw: () => {
    const items = [
      { t: "소리", d: "기기 음량을 올리고, 머리줄 ♪가 켜져 있는지 봐요", ch: "9장 · 11장" },
      { t: "화면 방향", d: "가로로 돌리면 무대가 넓어져요", ch: "1장" },
      { t: "인터넷", d: "수업 전에 앱을 한 번 열어 두면 오프라인에서도 열려요", ch: "11장" },
      { t: "표기 설정", d: "낮은·높은 / 배·청 / G2·C3, 구음 표시를 수업에 맞춰요", ch: "5장" },
      { t: "처음 쓰는 기기", d: "안내 카드 두 장을 [알겠어요]까지 끝내 두어요", ch: "시작하기" },
      { t: "큰 화면", d: "화면 공유(미러링)나 케이블 연결을 미리 시험해요", ch: "17장" },
      { t: "선생님의 방식", d: "실제 연주법은 선생님이 가르치는 방식이 먼저예요", ch: "부록 B" },
    ] as const;
    const top = 40;
    const step = 46;
    return (
      <g>
        <Tag x={12} y={10} w={58} tone="onTintGold" fill={C.goldTint}>
          제안 예시
        </Tag>
        <T x={78} y={23} size={10.6} weight={850}>
          수업 전 점검표
        </T>
        {items.map((it, i) => {
          const y = top + i * step;
          return (
            <g key={it.t}>
              <Panel x={10} y={y} w={340} h={step - 6} r={10} fill={i % 2 ? C.cream : C.lb} />
              <Box x={20} y={y + 12} s={16} on />
              <T x={46} y={y + 17} size={10.8} weight={900}>
                {it.t}
              </T>
              <T x={46} y={y + 31} size={9.2} tone={i % 2 ? "mute" : "onLb"} weight={600}>
                {it.d}
              </T>
              <T x={340} y={y + 17} size={9.2} tone={i % 2 ? "red" : "onLb"} weight={850} anchor="end">
                {it.ch}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

const classScreen: FigureDef = {
  id: "class-screen",
  h: 372,
  title: "화면 방향과 큰 화면에 비추기",
  alt: "화면을 세로와 가로로 쓴 모습과 큰 화면에 비추는 방법입니다. 세로 화면은 건반이 크고 한 손으로 누르기 편합니다. 가로로 돌리면 무대가 넓어지고 건반이 오른쪽에 모입니다. 큰 화면에 비추려면 앱에 따로 화면 공유 기능이 있는 것이 아니라 기기의 화면 공유(미러링)나 케이블 연결을 씁니다. 방법은 기기와 텔레비전·프로젝터마다 다르고, 소리가 어디로 나오는지 수업 전에 시험해 봐야 합니다.",
  caption: "여러 사람이 함께 볼 때는 가로 화면이 무대를 크게 보여 줘요. 큰 화면에 비추는 방법은 기기마다 달라서 미리 시험해 보세요.",
  draw: (fid) => (
    <g>
      <PhoneFrame x={22} y={28} w={104} h={225} r={14} />
      <g transform="translate(22 28) scale(0.2667)">
        <AppScreen id={`${fid}-p`} active={6} />
      </g>
      <T x={74} y={272} size={10.2} weight={900} anchor="middle">
        세로
      </T>
      <T x={74} y={287} size={9} tone="mute" weight={600} anchor="middle" lh={1.3}>
        {"건반이 크고\n한 손으로 편해요"}
      </T>

      <PhoneFrame x={146} y={28} w={202} h={93} r={10} />
      <g transform="translate(146 28) scale(0.2393)">
        <MLandscape id={`${fid}-l`} active={6} />
      </g>
      <T x={247} y={140} size={10.2} weight={900} anchor="middle">
        가로
      </T>
      <T x={247} y={155} size={9} tone="mute" weight={600} anchor="middle" lh={1.3}>
        {"무대가 넓어지고 건반이 오른쪽에 모여요"}
      </T>

      <rect x={146} y={176} width={202} height={92} rx={11} fill={C.lb} />
      <T x={156} y={195} size={10.2} weight={900}>
        큰 화면에 비추려면
      </T>
      <rect x={160} y={207} width={22} height={38} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={1.4} />
      <Arrow x1={188} y1={226} x2={218} y2={226} color={C.red} w={2} head={7} />
      <rect x={224} y={209} width={46} height={30} rx={3} fill={C.paper} stroke={C.ink} strokeWidth={1.6} />
      <line x1={238} y1={246} x2={256} y2={246} stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" />
      <T x={282} y={224} size={9} tone="onLb" weight={700} lh={1.3}>
        {"기기의 화면\n공유·케이블"}
      </T>

      <rect x={12} y={304} width={336} height={58} rx={11} fill={C.goldTint} />
      <Lines
        x={22}
        cy={333}
        lines={["앱에 따로 화면 공유 기능이 있는 것은 아니에요. 기기의 기능을 써요.", "소리가 어디서 나오는지(기기·텔레비전)도 수업 전에 시험해 보세요."]}
        size={9.6}
        tone="onTintGold"
        weight={750}
        lh={1.5}
      />
    </g>
  ),
};

const lessonFlow: FigureDef = {
  id: "lesson-flow",
  h: 366,
  title: "15분 수업 흐름 예시",
  alt: "열다섯 분 수업을 다섯 구간으로 나눈 예시입니다. 도입 2분은 건반을 눌러 소리와 손의 움직임을 함께 봅니다. 이름 4분은 줄 번호와 계이름, 구음을 말하며 누릅니다. 손가락 4분은 색띠로 장지·식지·모지가 맡는 줄을 확인합니다. 소리 3분은 요성을 켜고 끄며 비교하고 음계 시연을 따라 합니다. 마무리 2분은 열두 줄 체크카드에 오늘 만난 줄을 표시합니다. 시간과 순서는 선생님이 바꿔도 됩니다.",
  caption: "시간과 순서는 자유롭게 바꾸세요. 한 번에 다 하려 하지 말고, 오늘은 한두 가지에 집중해도 좋아요.",
  draw: () => {
    const segs = [
      { t: "도입", m: 2, d: "건반을 눌러 소리와 손의 움직임을 함께 봐요", ch: "2장", fill: C.redTint, bar: FINGER_COLOR["식지"], tone: "onTintRed" },
      { t: "이름", m: 4, d: "줄 번호·계이름·구음을 말하며 눌러요", ch: "5장", fill: C.goldTint, bar: FINGER_COLOR["모지"], tone: "onTintGold" },
      { t: "손가락", m: 4, d: "색띠로 장지·식지·모지가 맡는 줄을 찾아요", ch: "3장", fill: C.greenTint, bar: FINGER_COLOR["장지"], tone: "onTintGreen" },
      { t: "소리", m: 3, d: "요성을 켜고 끄며 비교하고, 음계 시연을 따라 해요", ch: "6·7장", fill: C.redTint, bar: FINGER_COLOR["식지"], tone: "onTintRed" },
      { t: "마무리", m: 2, d: "열두 줄 체크카드에 오늘 만난 줄을 ✓해요", ch: "16장", fill: C.goldTint, bar: FINGER_COLOR["모지"], tone: "onTintGold" },
    ] as const;
    const x0 = 15;
    const total = 330;
    const per = total / 15;
    let acc = 0;
    return (
      <g>
        <Tag x={12} y={8} w={58} tone="onTintGold" fill={C.goldTint}>
          제안 예시
        </Tag>
        <T x={78} y={21} size={10.6} weight={850}>
          15분 수업의 한 가지 흐름
        </T>
        {segs.map((s) => {
          const x = x0 + acc * per;
          acc += s.m;
          return (
            <g key={s.t}>
              <rect x={x} y={38} width={s.m * per - 2} height={34} rx={9} fill={s.fill} />
              <T x={x + (s.m * per - 2) / 2} y={60} size={10.6} tone={s.tone} weight={900} anchor="middle">
                {`${s.m}분`}
              </T>
            </g>
          );
        })}
        <line x1={x0} y1={82} x2={x0 + total} y2={82} stroke={C.gridDk} strokeWidth={1.4} />
        {[0, 5, 10, 15].map((m) => (
          <g key={m}>
            <line x1={x0 + m * per} y1={78} x2={x0 + m * per} y2={86} stroke={C.gridDk} strokeWidth={1.4} />
            <T x={x0 + m * per} y={99} size={9} tone="mute" weight={700} anchor="middle">
              {`${m}분`}
            </T>
          </g>
        ))}
        {segs.map((s, i) => {
          const y = 112 + i * 46;
          return (
            <g key={s.t}>
              <Panel x={10} y={y} w={340} h={40} r={10} fill={C.cream} />
              <rect x={15} y={y + 8} width={4} height={24} rx={2} fill={s.bar} />
              <Num x={32} y={y + 20} n={i + 1} r={9} />
              <T x={48} y={y + 17} size={10.8} weight={900}>
                {`${s.t} · ${s.m}분`}
              </T>
              <T x={48} y={y + 31} size={9.2} tone="mute" weight={600}>
                {s.d}
              </T>
              <T x={340} y={y + 24} size={9.6} tone="red" weight={850} anchor="end">
                {s.ch}
              </T>
            </g>
          );
        })}
        <T x={14} y={358} size={9.2} tone="mute" weight={650}>
          선생님의 방식이 먼저예요. 이 흐름은 앱을 쓰는 한 가지 예시일 뿐이에요.
        </T>
      </g>
    );
  },
};

const solGame: FigureDef = {
  id: "sol-game",
  h: 380,
  title: "계이름 찾기 놀이",
  alt: "같은 계이름의 줄을 찾는 놀이를 설명하는 그림입니다. 열두 칸 줄 위에 계이름별로 해당하는 줄이 표시되어 있습니다. 솔은 1현, 4현, 9현, 도는 2현, 6현, 11현, 레는 3현, 7현, 12현, 라는 5현과 10현, 미는 8현 하나뿐입니다. 놀이 방법은 선생님이 계이름을 부르면 아이들이 그 계이름의 줄을 모두 찾아 누르고, 자세히 보기의 같은 계이름 줄에서 정답을 확인하는 것입니다.",
  caption: "같은 계이름은 높이(옥타브)만 달라요. 열두 줄에 다섯 가지 계이름이 되풀이돼요. 정답은 ‘자세히 보기’의 ‘같은 계이름’ 줄에서 확인해요.",
  draw: () => {
    const sols = ["솔", "도", "레", "라", "미"] as const;
    const cw = 22.4;
    const x0 = 56;
    return (
      <g>
        <Tag x={12} y={8} w={58} tone="onTintGold" fill={C.goldTint}>
          제안 예시
        </Tag>
        <T x={78} y={21} size={10.6} weight={850}>
          같은 계이름은 어디에 있을까?
        </T>
        {STRING_DATA.map((d) => (
          <T key={d.n} x={x0 + (d.n - 1) * (cw + 0.6) + cw / 2} y={44} size={9} tone="mute" weight={750} anchor="middle">
            {String(d.n)}
          </T>
        ))}
        {sols.map((s, r) => {
          const y = 52 + r * 32;
          const members = SOLFEGE_FAMILY[s];
          return (
            <g key={s}>
              <T x={14} y={y + 20} size={12.4} weight={900}>
                {s}
              </T>
              {STRING_DATA.map((d) => {
                const on = members.includes(d.n);
                return (
                  <g key={d.n}>
                    <rect x={x0 + (d.n - 1) * (cw + 0.6)} y={y + 4} width={cw} height={24} rx={6} fill={on ? FINGER_COLOR[d.finger] : C.lb} stroke={on ? "none" : C.grid} />
                    {on && (
                      <T x={x0 + (d.n - 1) * (cw + 0.6) + cw / 2} y={y + 20} size={9.6} tone={fingerText(d.finger)} weight={900} anchor="middle">
                        {String(d.n)}
                      </T>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
        <T x={x0} y={224} size={9} tone="mute" weight={650}>
          ← 낮은 소리 ····················· 높은 소리 →
        </T>
        <T x={14} y={248} size={10.8} weight={900}>
          놀이 방법
        </T>
        {[
          "선생님이 계이름을 불러요. (예: “솔!”)",
          "아이들이 그 계이름의 줄을 모두 찾아 눌러요. (솔 → 1·4·9현)",
          "‘자세히 보기’의 ‘같은 계이름’ 줄에서 정답을 확인해요.",
        ].map((t, i) => (
          <g key={t}>
            <Num x={24} y={270 + i * 28} n={i + 1} r={9} />
            <T x={40} y={274 + i * 28} size={9.8} weight={700}>
              {t}
            </T>
          </g>
        ))}
        <rect x={12} y={346} width={336} height={26} rx={9} fill={C.lb} />
        <T x={22} y={363} size={9.6} tone="onLb" weight={750}>
          미는 8현 하나뿐이라, “미!”는 가장 쉬운 문제예요.
        </T>
      </g>
    );
  },
};

const practiceWeek: FigureDef = {
  id: "practice-week",
  h: 368,
  title: "일주일 연습 예시",
  alt: "하루 5분에서 10분씩 일주일 동안 해 볼 수 있는 연습 예시입니다. 월요일은 이름 읽기 5분, 화요일은 구음 소리 내기 5분, 수요일은 손가락 색 찾기 5분, 목요일은 요성 듣기 5분, 금요일은 음계 시연 따라 하기 10분, 토요일은 열두 줄 한 바퀴 돌며 체크카드 채우기 10분, 일요일은 쉬는 날입니다. 선생님이 정해 준 연습이 있으면 그것이 먼저입니다.",
  caption: "하루 5~10분이면 충분해요. 요일과 순서는 바꿔도 되고, 선생님이 정해 준 연습이 있다면 그쪽이 먼저예요.",
  draw: () => {
    const days = [
      { d: "월", t: "이름 읽기", m: "5분", s: "낮은 줄부터 눌러 이름을 말해요", ch: "5장" },
      { d: "화", t: "구음 소리 내기", m: "5분", s: "구음을 입으로 읽으며 눌러요", ch: "5장" },
      { d: "수", t: "손가락 색 찾기", m: "5분", s: "색띠로 장지·식지·모지 줄을 찾아요", ch: "3장" },
      { d: "목", t: "요성 듣기", m: "5분", s: "요성을 켜고 끄며 소리를 비교해요", ch: "6장" },
      { d: "금", t: "음계 따라 하기", m: "10분", s: "40 BPM으로 시작해 한 줄씩 따라 눌러요", ch: "7장" },
      { d: "토", t: "열두 줄 한 바퀴", m: "10분", s: "체크카드를 채우고 十二 배지를 노려요", ch: "16장" },
      { d: "일", t: "쉬는 날", m: "—", s: "쉬는 날도 연습의 일부예요", ch: "" },
    ] as const;
    const top = 38;
    const step = 42;
    return (
      <g>
        <Tag x={12} y={8} w={58} tone="onTintGold" fill={C.goldTint}>
          제안 예시
        </Tag>
        <T x={78} y={21} size={10.6} weight={850}>
          하루 5~10분, 일주일 연습
        </T>
        {days.map((r, i) => {
          const y = top + i * step;
          const rest = r.d === "일";
          return (
            <g key={r.d}>
              <Panel x={10} y={y} w={340} h={step - 6} r={10} fill={rest ? C.lb : C.cream} />
              <circle cx={30} cy={y + (step - 6) / 2} r={11.5} fill={rest ? C.muted : C.red} />
              <T x={30} y={y + (step - 6) / 2 + 4} size={11.4} tone="onInk" weight={900} anchor="middle">
                {r.d}
              </T>
              <T x={50} y={y + 15} size={10.8} weight={900}>
                {r.t}
              </T>
              <T x={50} y={y + 29} size={9.2} tone={rest ? "onLb" : "mute"} weight={600}>
                {r.s}
              </T>
              <T x={340} y={y + 15} size={10} tone={rest ? "onLb" : "red"} weight={850} anchor="end">
                {r.m}
              </T>
              {r.ch && (
                <T x={340} y={y + 29} size={9} tone="mute" weight={700} anchor="end">
                  {r.ch}
                </T>
              )}
            </g>
          );
        })}
        <rect x={12} y={top + 7 * step + 2} width={336} height={26} rx={9} fill={C.goldTint} />
        <T x={22} y={top + 7 * step + 19} size={9.6} tone="onTintGold" weight={800}>
          선생님이 정해 준 연습이 있다면 그 연습이 먼저예요.
        </T>
      </g>
    );
  },
};

/* ════════ 18장 · 자주 묻는 질문과 문제 해결 ════════ */

type Row = { q: readonly string[]; a: readonly string[]; yes?: string; tint?: "green" | "red" | "gold" | "lb" };

const rowHeight = (r: Row) => Math.max(46, 18 + 14 * Math.max(r.q.length, r.a.length));

/** 순서도: 시작 상자 → 질문과 해결을 한 행씩 → (선택) 맺음 상자. */
function flow(start: string, rows: readonly Row[], end?: readonly string[]) {
  let y = 50;
  return (
    <g>
      <Chip x={12} y={8} w={Math.min(336, 30 + start.length * 11.4)} h={28} tone="onRed" fill={C.red} stroke="none" size={11} weight={850} r={14}>
        {start}
      </Chip>
      {rows.map((r, i) => {
        const h = rowHeight(r);
        const rowY = y;
        y += h + 16;
        const yes = r.yes ?? "예";
        const other = yes === "예" ? "아니오" : "예";
        return (
          <g key={r.q.join("")}>
            <FlowRow y={rowY} n={i + 1} q={r.q} a={r.a} h={h} qw={138} size={10} tint={r.tint ?? "green"} yes={yes} />
            {(i < rows.length - 1 || end) && (
              <g>
                <Arrow x1={12 + 138 / 2} y1={rowY + h + 1} x2={12 + 138 / 2} y2={rowY + h + 15} color={C.muted} w={1.6} head={6} />
                <T x={12 + 138 / 2 + 8} y={rowY + h + 12} size={9} tone="mute" weight={800}>
                  {other}
                </T>
              </g>
            )}
          </g>
        );
      })}
      {end && (
        <g>
          <rect x={12} y={y} width={336} height={14 + end.length * 14} rx={10} fill={C.lb} />
          <Lines x={22} cy={y + (14 + end.length * 14) / 2} lines={end} size={10} tone="onLb" weight={800} />
        </g>
      )}
    </g>
  );
}

const faqBadge: FigureDef = {
  id: "faq-badge",
  h: 330,
  title: "十二 배지가 안 켜져요",
  alt: "十二 배지가 켜지지 않을 때의 순서도입니다. 첫째, 열두 줄을 한 번씩 모두 누르지 않았다면 체크카드로 빠진 줄을 찾아 누릅니다. 둘째, 앱을 닫거나 새로 고쳤다면 센 수가 처음부터 다시 시작되므로 닫지 않고 한 번에 열두 줄을 누릅니다. 셋째, 폰 화면이 아주 좁으면 十二 배지가 숨으므로 폰을 가로로 돌려 확인합니다. 열두 줄을 모두 만났어요라는 안내가 나오고 十二가 금색이 되면 성공입니다.",
  caption: "배지는 ‘이번에 연 앱에서 1~12현을 한 번씩’ 만나면 켜져요. 한 번 켜지면 이 기기에는 계속 남아요.",
  draw: () =>
    flow(
      "十二 배지가 안 켜져요",
      [
        { q: ["열두 줄(1~12현)을", "한 번씩 모두", "눌렀나요?"], yes: "아니오", a: ["체크카드(16장)로", "빠진 줄을 찾아", "눌러 보세요"], tint: "gold" },
        { q: ["중간에 앱을 닫거나", "새로 고쳤나요?"], a: ["센 수는 처음부터", "다시 세요. 닫지 말고", "한 번에 눌러요"], tint: "red" },
        { q: ["폰 화면이", "아주 좁은가요?"], a: ["十二가 숨는 크기예요.", "폰을 가로로 돌려", "확인해 보세요"], tint: "green" },
      ],
      ["‘열두 줄을 모두 만났어요!’ 안내가 나오고", "十二가 금색이 되면 성공이에요."],
    ),
};

const troubleHand2d: FigureDef = {
  id: "trouble-hand-2d",
  h: 328,
  title: "손이 납작한 그림으로 나와요",
  alt: "입체 손 대신 평면 손이 나올 때의 순서도입니다. 첫째, 손이 평면 그림으로 보인다면 입체 그래픽을 쓸 수 없는 기기이거나 문제가 생긴 경우라 정상 동작입니다. 둘째, 계속 평면이면 브라우저를 최신으로 바꾸고 앱을 닫았다 다시 엽니다. 셋째, 기기가 느려서 끊기면 주소 끝에 물음표 hands 등호 2d를 붙여 열면 가벼운 평면 손으로 볼 수 있습니다. 평면 손이어도 소리와 정보, 요성, 음계는 똑같이 씁니다.",
  caption: "평면(2D) 손은 고장이 아니라 대신 쓰는 손이에요. 입체 그래픽을 못 쓰는 기기나 문제가 생긴 경우에 자동으로 바뀌어요.",
  draw: () =>
    flow(
      "입체 손이 아니라 평면 손이에요",
      [
        { q: ["손이 납작한", "그림으로 보여요"], a: ["정상이에요. 입체", "그래픽을 못 쓰면", "평면 손이 나와요"], tint: "green" },
        { q: ["늘 평면 손만", "나오고, 입체로", "보고 싶어요"], a: ["브라우저를 최신으로", "바꾸고, 앱을 닫았다", "다시 열어 보세요"], tint: "gold" },
        { q: ["기기가 느려서", "화면이 끊겨요"], a: ["주소 끝에 ?hands=2d", "를 붙여 열면 가벼운", "평면 손이 나와요"], tint: "lb" },
      ],
      ["평면 손이어도 소리·정보·요성·음계는", "똑같이 쓸 수 있어요."],
    ),
};

const troubleUpdate: FigureDef = {
  id: "trouble-update",
  h: 316,
  title: "새 버전으로 바뀌지 않아요",
  alt: "앱이 새로 바뀌었다는데 화면이 그대로일 때의 순서입니다. 첫째, 인터넷에 연결된 상태에서 앱을 열어 새 버전을 받아 둡니다. 둘째, 앱이 열려 있는 모든 탭과 창을 닫습니다. 홈 화면에 설치한 앱은 최근 앱 목록에서 밀어 완전히 닫습니다. 셋째, 다시 열면 새 버전으로 바뀝니다. 새 버전은 열려 있는 앱을 모두 닫았다가 다시 열 때 적용되고, 수업 중에는 갑자기 바뀌지 않습니다.",
  caption: "새 버전은 열려 있는 앱을 모두 닫았다가 다시 열 때 적용돼요. 수업 도중에 갑자기 바뀌지는 않아요.",
  draw: () => {
    const steps = [
      { t: "인터넷에 연결해\n앱을 열어요", d: "새 버전을\n받아 두어요" },
      { t: "열린 탭·창을\n모두 닫아요", d: "홈 화면 앱은 최근\n앱 목록에서 밀어요" },
      { t: "다시 열어요", d: "새 버전으로\n바뀌어 있어요" },
    ] as const;
    const w = 104;
    const gap = 12;
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          세 걸음이면 돼요
        </T>
        {steps.map((s, i) => {
          const x = 12 + i * (w + gap);
          return (
            <g key={s.t}>
              <Panel x={x} y={36} w={w} h={104} r={12} fill={C.cream} />
              <Num x={x + 16} y={54} n={i + 1} r={9.5} />
              <T x={x + 10} y={82} size={10.6} weight={900} lh={1.3}>
                {s.t}
              </T>
              <T x={x + 10} y={118} size={9} tone="mute" weight={600} lh={1.3}>
                {s.d}
              </T>
              {i < 2 && <Arrow x1={x + w + 1} y1={88} x2={x + w + gap - 1} y2={88} color={C.red} w={2} head={6} />}
            </g>
          );
        })}
        <rect x={12} y={156} width={336} height={52} rx={11} fill={C.greenTint} />
        <Tick x={30} y={182} r={9} />
        <Lines x={46} cy={182} lines={["새 버전을 받으려면 인터넷에 연결돼 있어야 해요.", "연결이 없으면 지금 쓰던 버전이 그대로 열려요."]} size={9.8} tone="onTintGreen" weight={800} lh={1.45} />
        <rect x={12} y={220} width={336} height={52} rx={11} fill={C.goldTint} />
        <Lines x={22} cy={246} lines={["새 버전을 바로 받아야 할 때는 인터넷이 있는 곳에서", "앱을 한 번 열어 두었다가, 수업 전에 모두 닫고 다시 열어요."]} size={9.8} tone="onTintGold" weight={800} lh={1.45} />
        <T x={14} y={296} size={9.2} tone="mute" weight={650}>
          열려 있는 창이 하나라도 남아 있으면 이전 버전이 계속 보일 수 있어요.
        </T>
      </g>
    );
  },
};

const troubleKeys: FigureDef = {
  id: "trouble-keys",
  h: 328,
  title: "키보드 숫자가 안 먹혀요",
  alt: "컴퓨터 키보드의 숫자 키로 건반이 눌리지 않을 때의 순서도입니다. 첫째, 안내 창이나 시트가 열려 있다면 창을 닫으면 됩니다. 창이 열려 있을 때는 숫자 키가 무시됩니다. 둘째, 음량 막대나 선택칸 같은 입력 칸에 포커스가 있다면 칸 밖을 눌러 포커스를 풉니다. 셋째, 키를 길게 누르고 있다면 반복 입력은 무시되므로 뗐다가 다시 누릅니다. 숫자 키는 1에서 9, 0이 10현, 마이너스가 11현, 등호가 12현입니다.",
  caption: "키보드는 한 번에 한 줄씩 눌러요. 창이 열려 있거나 입력 칸에 커서가 있을 때, 키를 길게 누를 때는 건너뛰어요.",
  draw: () =>
    flow(
      "숫자 키를 눌러도 소리가 안 나요",
      [
        { q: ["시트나 안내 창이", "열려 있나요?"], a: ["창을 닫으면 돼요.", "창이 열려 있으면", "숫자 키는 무시돼요"], tint: "green" },
        { q: ["음량 막대·선택칸에", "커서가 있나요?"], a: ["칸 밖을 한 번", "눌러 포커스를", "풀어 주세요"], tint: "gold" },
        { q: ["키를 길게 누르고", "있나요?"], a: ["꾹 누른 반복은", "무시돼요. 뗐다가", "다시 눌러요"], tint: "red" },
      ],
      ["숫자 키: 1~9 · 0=10현 · −=11현 · ‘=’=12현", "(키보드 맨 윗줄의 숫자 키예요)"],
    ),
};

const troubleHaptic: FigureDef = {
  id: "trouble-haptic",
  h: 316,
  title: "진동이 느껴지지 않아요",
  alt: "누를 때 폰이 진동하지 않을 때의 순서도입니다. 첫째, 빠른 조작줄의 햅틱이 꺼져 있다면 단추를 눌러 켭니다. 둘째, 기기나 브라우저가 진동 기능을 지원하지 않는다면 켜 두어도 진동이 없습니다. 소리와 화면은 그대로 쓸 수 있습니다. 셋째, 기기 자체의 진동 설정이 꺼져 있으면 울리지 않을 수 있습니다. 진동은 건반을 누를 때와 꾹 눌러 시트가 열릴 때 짧게 한 번씩 납니다.",
  caption: "햅틱은 지원하는 기기에서만 울려요. 켜 두어도 진동이 없다면 기기가 지원하지 않는 걸 수 있어요.",
  draw: () =>
    flow(
      "누를 때 진동이 없어요",
      [
        { q: ["‘햅틱’ 단추가", "꺼져 있나요?"], a: ["빠른 조작줄의 ‘햅틱’", "을 눌러 켜세요.", "설정에도 있어요"], tint: "green" },
        { q: ["기기·브라우저가", "진동을 지원하나요?"], yes: "아니오", a: ["지원하지 않으면", "켜 둬도 진동이 없어요", "소리·화면은 그대로예요"], tint: "gold" },
        { q: ["기기의 진동", "설정이 꺼져 있나요?"], a: ["기기 설정에서", "진동을 켜 보세요"], tint: "lb" },
      ],
      ["진동은 건반을 누를 때와, 꾹 눌러 ‘자세히 보기’가", "열릴 때 짧게 한 번씩 나요."],
    ),
};

const troubleScaleStop: FigureDef = {
  id: "trouble-scale-stop",
  h: 360,
  title: "음계 시연이 저절로 멈춰요",
  alt: "음계 시연이 멈추는 경우를 원인별로 정리한 표입니다. 건반을 누르면 시연이 멈추고 누른 줄이 울리는 것은 정상입니다. 정지 단추를 누르면 바로 멈춥니다. 다른 앱이나 탭으로 갔다 오면 화면이 가려지는 동안 시연이 멈추고 소리도 잠시 멈추므로, 돌아와서 음계 단추로 다시 시작합니다. 범위의 마지막 음까지 가면 자동으로 끝납니다.",
  caption: "음계 시연은 건반을 누르거나 화면이 가려지면 멈춰요. 멈추면 [♪ 음계]에서 다시 시작하면 돼요.",
  draw: () => {
    const rows = [
      { c: "건반을 눌렀어요", r: "시연이 멈추고, 누른 줄이 울려요", n: "정상이에요", tint: C.greenTint, tone: "onTintGreen" },
      { c: "[■ 정지]를 눌렀어요", r: "바로 멈춰요", n: "정상이에요", tint: C.greenTint, tone: "onTintGreen" },
      { c: "다른 앱·탭으로 갔다 왔어요", r: "화면이 가려지면 시연이 멈추고 소리도 잠시 멈춰요", n: "[♪ 음계]로 다시 시작해요", tint: C.goldTint, tone: "onTintGold" },
      { c: "마지막 음까지 갔어요", r: "정해 둔 범위가 끝나서 자동으로 끝나요", n: "정상이에요", tint: C.greenTint, tone: "onTintGreen" },
    ] as const;
    const top = 40;
    const step = 70;
    return (
      <g>
        <Chip x={12} y={8} w={190} h={28} tone="onRed" fill={C.red} stroke="none" size={11} weight={850} r={14}>
          음계 시연이 저절로 멈춰요
        </Chip>
        {rows.map((r, i) => {
          const y = top + i * step;
          return (
            <g key={r.c}>
              <Panel x={10} y={y} w={340} h={step - 8} r={11} fill={C.cream} />
              <Num x={26} y={y + 17} n={i + 1} r={8.5} />
              <T x={42} y={y + 21} size={10.8} weight={900}>
                {r.c}
              </T>
              <T x={42} y={y + 37} size={9.4} tone="mute" weight={650}>
                {r.r}
              </T>
              <rect x={42} y={y + 43} width={r.n.length * 9.6 + 20} height={15} rx={7.5} fill={r.tint} />
              <T x={52} y={y + 54} size={9.2} tone={r.tone} weight={850}>
                {r.n}
              </T>
            </g>
          );
        })}
        <rect x={12} y={top + 4 * step + 2} width={336} height={30} rx={9} fill={C.lb} />
        <T x={22} y={top + 4 * step + 21} size={9.6} tone="onLb" weight={750}>
          멈춘 뒤에도 앱 설정(요성·계이름 표기 등)은 그대로예요.
        </T>
      </g>
    );
  },
};

export const figsI: FigureDef[] = [classPrep, classScreen, lessonFlow, solGame, practiceWeek, faqBadge, troubleHand2d, troubleUpdate, troubleKeys, troubleHaptic, troubleScaleStop];
