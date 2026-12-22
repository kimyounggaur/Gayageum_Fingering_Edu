import { FINGER_COLOR, STRING_DATA } from "../../data";
import { Arrow, C, Chip, FULL_VIEW, FigureDef, Leader, Num, Panel, StageView, Switch, T, focusBox } from "./kit";
import { sheetCard, sheetHead } from "./figs-b";
import { Crop, MHeader, MKey, MQuick, PAGE, PAPER } from "./mock";

/* ════════ 2장 · 눌러 보기(톡·꾹·여러 손가락) ════════ */

const touch = (cx: number, cy: number, r = 10) => (
  <g>
    <circle cx={cx} cy={cy} r={r + 3} fill="rgba(42,36,28,0.12)" stroke={C.ink} strokeOpacity={0.55} strokeWidth={1.2} />
    <circle cx={cx} cy={cy} r={r * 0.42} fill={C.ink} fillOpacity={0.55} />
  </g>
);

const tapHoldMulti: FigureDef = {
  id: "tap-hold-multi",
  h: 292,
  title: "톡 · 꾹 · 여러 손가락",
  alt: "건반을 누르는 세 가지 방법입니다. 톡 짧게 누르면 바로 손이 움직이고 소리가 납니다. 0.6초 넘게 꾹 누르면 자세히 보기 시트가 열립니다. 여러 손가락으로 동시에 누르면 여러 줄이 모두 울리고 손 그림은 마지막에 누른 줄로 갑니다.",
  caption: "건반 하나를 누르는 방법이 세 가지예요. 어느 쪽이든 누르는 순간 소리가 시작돼요.",
  draw: () => {
    const rows = [
      { t: "톡 — 짧게 누르기", d: ["누르는 즉시 손이 움직이고", "소리가 나요."], keys: [10], ring: false },
      { t: "꾹 — 0.6초 넘게 누르기", d: ["‘자세히 보기’ 시트가 열려요.", "손가락을 밀면 취소돼요."], keys: [10], ring: true },
      { t: "여러 손가락 — 동시에", d: ["여러 줄이 모두 울려요.", "손은 마지막 줄로 가요."], keys: [9, 10, 11], ring: false },
    ];
    return (
      <g>
        {rows.map((r, i) => {
          const y = 12 + i * 92;
          const sc = r.keys.length === 1 ? 1 : 0.7;
          const kw = 55.33 * sc;
          const kh = 64 * sc;
          const gap = 4;
          const total = r.keys.length * kw + (r.keys.length - 1) * gap;
          const x0 = 22 + (124 - total) / 2;
          return (
            <g key={r.t}>
              <Panel x={12} y={y} w={336} h={84} r={10} fill={C.cream} />
              {r.keys.map((n, j) => {
                const kx = x0 + j * (kw + gap);
                const ky = y + (84 - kh) / 2;
                return (
                  <g key={n}>
                    <g transform={`translate(${kx} ${ky}) scale(${sc})`}>
                      <MKey x={0} y={0} w={55.33} h={64} d={STRING_DATA[n - 1]} state="pressed" />
                    </g>
                    {touch(kx + kw - 9 * sc, ky + kh - 12 * sc, 7 * sc + 1)}
                  </g>
                );
              })}
              {r.ring && (
                <g>
                  <circle cx={x0 + kw - 9} cy={y + (84 - kh) / 2 + kh - 12} r={17} fill="none" stroke={C.red} strokeWidth={2.4} strokeDasharray="5 3.5" />
                  <T x={x0 + kw + 12} y={y + 70} size={10.5} tone="red" weight={850}>
                    0.6초
                  </T>
                </g>
              )}
              <T x={160} y={y + 32} size={12.5} weight={850}>
                {r.t}
              </T>
              <T x={160} y={y + 50} size={10.5} tone="mute" weight={600}>
                {r.d[0]}
              </T>
              <T x={160} y={y + 65} size={10.5} tone="mute" weight={600}>
                {r.d[1]}
              </T>
            </g>
          );
        })}
      </g>
    );
  },
};

/* ════════ 8장 · 카메라와 미니맵 ════════ */

const minimapAnatomy: FigureDef = {
  id: "minimap-anatomy",
  h: 252,
  title: "미니맵 읽는 법",
  alt: "화면 맨 위 미니맵을 세로로 늘려 그린 그림입니다. 가는 선 열두 개가 열두 줄이고 위쪽이 1현, 아래쪽이 12현입니다. 방금 울린 줄은 굵은 빨간 선으로 보이고, 카메라가 비추는 범위는 빨간 테두리 상자로 보입니다.",
  caption: "작은 막대에 열두 줄이 위에서 아래로 늘어서 있어요. 줄을 누르면 카메라가 어디를 비추는지 빨간 상자로 알려 줘요.",
  draw: () => {
    const X = 12;
    const Y = 44;
    const W = 336;
    const H = 72;
    const sx = W / 360;
    const sy = H / 36;
    const lineY = (i: number) => Y + (3 + i * 2.7) * sy;
    const n = 6;
    const camY = Y + Math.max(1, (n - 1) * 2.7 - 3) * sy;
    return (
      <g>
        <T x={14} y={24} size={11.5} weight={850}>
          화면 맨 위의 작은 막대 (세로로 늘려 그렸어요)
        </T>
        <rect x={X} y={Y} width={W} height={H} rx={8} fill="#F6EDDE" stroke={C.grid} />
        {STRING_DATA.map((d, i) => (
          <line key={d.n} x1={X + 54 * sx} x2={X + 330 * sx} y1={lineY(i)} y2={lineY(i)} stroke={d.n === n ? C.red : "#8D7757"} strokeWidth={d.n === n ? 3.2 : 1.2} />
        ))}
        <rect x={X + 48 * sx} y={camY} width={288 * sx} height={9 * sy} rx={4} fill="rgba(158,59,44,0.08)" stroke={C.red} strokeWidth={1.6} />
        <rect x={X + 6} y={Y + 8} width={42} height={16} rx={4} fill="#F6EDDE" opacity={0.92} />
        <T x={X + 10} y={Y + 20} size={9.5} tone="mute" weight={600}>
          낮은 음
        </T>
        <rect x={X + W - 48} y={Y + 8} width={42} height={16} rx={4} fill="#F6EDDE" opacity={0.92} />
        <T x={X + W - 10} y={Y + 20} size={9.5} tone="mute" weight={600} anchor="end">
          높은 음
        </T>
        <Num x={X + 316 * sx} y={Y - 14} n={1} r={9} />
        <Leader d={`M${X + 316 * sx} ${Y - 5} V${lineY(0) - 2}`} />
        <Num x={X + 60 * sx} y={Y + H + 16} n={2} r={9} />
        <Leader d={`M${X + 60 * sx} ${Y + H + 7} V${lineY(n - 1) + 2}`} />
        <Num x={X + 312 * sx} y={Y + H + 16} n={3} r={9} />
        <Leader d={`M${X + 312 * sx} ${Y + H + 7} V${camY + 9 * sy + 1}`} />
        {[
          "가는 선 열두 개 — 열두 줄. 위쪽이 1현, 아래쪽이 12현",
          "굵은 빨간 선 — 방금 울린 줄",
          "빨간 상자 — 카메라가 비추는 범위 (줄을 누른 뒤 4초 동안)",
          "막대를 누르면 그 높이의 줄 쪽으로 카메라가 가요 (소리는 안 나요)",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={158 + i * 24} n={i + 1} r={8.5} />
            <T x={38} y={162 + i * 24} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

const minimapTap: FigureDef = {
  id: "minimap-tap",
  h: 262,
  title: "미니맵을 누르면",
  alt: "미니맵을 세로로 늘려 그린 막대의 맨 위가 1현, 맨 아래가 12현입니다. 막대의 위에서 약 3분의 2 지점을 누르면 8현 근처로 카메라가 이동해 오른쪽 그림처럼 8현 주변이 크게 보입니다.",
  caption: "막대의 맨 위를 누르면 1현 쪽, 맨 아래를 누르면 12현 쪽으로 카메라가 가요. 소리는 나지 않아요.",
  draw: (fid) => {
    const X = 56;
    const Y = 34;
    const W = 112;
    const H = 176;
    const frac = 0.64;
    const tapN = Math.round(frac * 11) + 1;
    const lineF = (i: number) => (4.333 + 2.1 * i) / 32;
    const box = focusBox(tapN);
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          막대의 높이 → 줄 번호
        </T>
        <rect x={X} y={Y} width={W} height={H} rx={8} fill="#F6EDDE" stroke={C.grid} />
        {STRING_DATA.map((d, i) => (
          <line key={d.n} x1={X + 14} x2={X + W - 14} y1={Y + lineF(i) * H} y2={Y + lineF(i) * H} stroke="#8D7757" strokeWidth={1.2} />
        ))}
        {STRING_DATA.map((d) => (
          <g key={d.n}>
            <line x1={X - 6} x2={X} y1={Y + ((d.n - 1) / 11) * H} y2={Y + ((d.n - 1) / 11) * H} stroke={C.muted} />
            <T x={X - 10} y={Y + ((d.n - 1) / 11) * H + 3.4} size={9.5} tone="mute" weight={700} anchor="end">
              {String(d.n)}
            </T>
          </g>
        ))}
        <T x={X + W / 2} y={Y + H + 16} size={10} tone="mute" weight={600} anchor="middle">
          맨 위 = 1현 · 맨 아래 = 12현
        </T>
        <circle cx={X + W / 2} cy={Y + frac * H} r={13} fill="rgba(42,36,28,0.14)" stroke={C.ink} strokeOpacity={0.6} strokeWidth={1.3} />
        <circle cx={X + W / 2} cy={Y + frac * H} r={5} fill={C.ink} fillOpacity={0.6} />
        <Arrow x1={X + W + 6} y1={Y + frac * H} x2={X + W + 40} y2={Y + 70} color={C.red} w={1.8} head={7} />
        <rect x={214} y={Y + 8} width={134} height={118} rx={10} fill={PAGE} stroke={C.grid} />
        <StageView id={`${fid}-v`} x={216} y={Y + 10} w={130} h={114} box={box} hl={{ [tapN]: C.red }} />
        <T x={281} y={Y + 142} size={11.5} tone="red" weight={850} anchor="middle">
          {`${tapN}현 근처로 이동`}
        </T>
        <T x={281} y={Y + 160} size={10} tone="mute" weight={600} anchor="middle">
          (카메라 상자 안이 크게 보여요)
        </T>
        <T x={14} y={248} size={10.5} tone="mute" weight={500}>
          누른 높이와 가장 가까운 줄 번호를 골라요(대략의 위치).
        </T>
      </g>
    );
  },
};

const cameraViews: FigureDef = {
  id: "camera-views",
  h: 292,
  title: "누른 줄을 따라 움직이는 카메라",
  alt: "악기 전체 그림 위에 카메라가 비추는 범위 세 가지를 상자로 겹쳐 그렸습니다. 1현을 울리면 위쪽 넓은 구역, 6현을 울리면 가운데 구역, 12현을 울리면 아래쪽 구역이 비칩니다. 세 상자 모두 오른쪽 끝의 현침 쪽은 늘 포함합니다.",
  caption: "누른 줄 쪽의 위·아래를 크게 비춰요. 오른쪽 끝(현침 쪽)은 어느 줄을 눌러도 늘 화면에 남아요.",
  draw: (fid) => {
    const vx = 30;
    const vy = 90;
    const vw = 1016;
    const vh = 362;
    const W = 336;
    const k = W / vw;
    const H = vh * k;
    const X = 12;
    const Y = 34;
    const boxes = [
      { n: 1, color: C.green, label: "1현을 울릴 때" },
      { n: 6, color: C.red, label: "6현을 울릴 때" },
      { n: 12, color: C.wood, label: "12현을 울릴 때" },
    ];
    return (
      <g>
        <T x={14} y={20} size={11.5} weight={850}>
          악기 전체 위에 겹쳐 본 카메라 범위
        </T>
        <rect x={X - 1} y={Y - 1} width={W + 2} height={H + 2} rx={6} fill={PAGE} stroke={C.grid} />
        <StageView id={fid} x={X} y={Y} w={W} h={H} box={[vx, vy, vw, vh]} />
        <svg x={X} y={Y} width={W} height={H} viewBox={`${vx} ${vy} ${vw} ${vh}`} overflow="hidden">
          {boxes.map((b) => {
            const bx = focusBox(b.n);
            return <rect key={b.n} x={bx[0]} y={bx[1]} width={bx[2]} height={bx[3]} rx={8} fill="none" stroke={b.color} strokeWidth={6} strokeDasharray={b.n === 6 ? "22 12" : undefined} />;
          })}
        </svg>
        {boxes.map((b, i) => (
          <g key={b.n}>
            <rect x={20} y={Y + H + 16 + i * 26} width={26} height={12} rx={3} fill="none" stroke={b.color} strokeWidth={2.4} strokeDasharray={b.n === 6 ? "6 3" : undefined} />
            <T x={54} y={Y + H + 27 + i * 26} size={11.5} weight={800}>
              {b.label}
            </T>
          </g>
        ))}
        <T x={14} y={Y + H + 104} size={10.5} tone="mute" weight={500}>
          상자 안쪽이 화면에 크게 보여요. 줄 번호가 클수록 상자가 아래로 내려가요.
        </T>
      </g>
    );
  },
};

const cameraTimeline: FigureDef = {
  id: "camera-timeline",
  h: 248,
  title: "카메라가 다가갔다 돌아오는 순서",
  alt: "카메라의 움직임을 세 장면으로 보여 줍니다. 누르기 전에는 악기 전체가 보이고, 누르면 0.45초 동안 부드럽게 그 줄 쪽으로 다가가며, 마지막으로 누른 뒤 4초 동안 아무 줄도 누르지 않으면 다시 전체 모습으로 돌아옵니다.",
  caption: "계속 누르면 카메라는 눌린 줄을 따라가고, 4초 동안 조용하면 전체 모습으로 돌아와요.",
  draw: (fid) => {
    const fw = 86;
    const fh = 74;
    const xs = [12, 137, 262];
    const frames = [
      { t: "누르기 전", box: FULL_VIEW, hl: undefined as Record<number, string> | undefined },
      { t: "누른 뒤", box: focusBox(10), hl: { 10: C.red } as Record<number, string> },
      { t: "4초 뒤", box: FULL_VIEW, hl: undefined as Record<number, string> | undefined },
    ];
    return (
      <g>
        {frames.map((f, i) => (
          <g key={f.t}>
            <rect x={xs[i]} y={12} width={fw} height={fh} rx={9} fill={PAGE} stroke={C.grid} />
            <StageView id={`${fid}-${i}`} x={xs[i] + 2} y={14} w={fw - 4} h={fh - 4} box={f.box} hl={f.hl} />
            <T x={xs[i] + fw / 2} y={fh + 32} size={11.5} weight={850} anchor="middle">
              {f.t}
            </T>
          </g>
        ))}
        <Arrow x1={xs[0] + fw + 6} y1={42} x2={xs[1] - 6} y2={42} color={C.red} w={1.8} head={7} />
        <T x={(xs[0] + fw + xs[1]) / 2} y={34} size={10} tone="red" weight={800} anchor="middle">
          0.45초
        </T>
        <Arrow x1={xs[1] + fw + 6} y1={42} x2={xs[2] - 6} y2={42} color={C.muted} w={1.8} head={7} />
        <T x={(xs[1] + fw + xs[2]) / 2} y={34} size={10} tone="mute" weight={800} anchor="middle">
          4초
        </T>
        {[
          "건반을 누르면 카메라가 그 줄 쪽으로 다가가요(0.45초).",
          "계속 누르면 눌린 줄을 따라가요. 음계 시연 중에도 같아요.",
          "마지막 소리 뒤 4초가 지나면 전체 모습으로 돌아와요.",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={148 + i * 24} n={i + 1} r={8.5} />
            <T x={38} y={152 + i * 24} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
        <T x={14} y={234} size={10} tone="mute" weight={500}>
          기기의 ‘동작 줄이기’를 켜 두면 카메라는 저절로 움직이지 않아요.
        </T>
      </g>
    );
  },
};

/* ════════ 9장 · 설정과 접근성 ════════ */

const settingsTab: FigureDef = {
  id: "settings-tab",
  h: 480,
  title: "도움말 ‘설정’ 탭",
  alt: "도움말 시트의 설정 탭입니다. 위에 사용법, 설정, 출처 세 탭이 있고 설정이 선택되어 있습니다. 계이름 표기 선택(낮은·높은, 배·청, G2·C3), 구음 표시와 요성(농현)과 햅틱 스위치, 음량 슬라이더가 차례로 있습니다.",
  caption: "처음에는 낮은·높은 표기, 구음 켜짐, 요성 꺼짐, 햅틱 켜짐, 음량 82%로 맞춰져 있어요. 바꾼 값은 이 기기에 저장돼요.",
  draw: () => {
    const sx = 10;
    const sw = 340;
    const cx = sx + 16;
    const cw = sw - 32;
    const rows: readonly [string, string, boolean][] = [
      ["구음 표시", "버튼에 청·흥·둥 같은 구음을 표시합니다.", true],
      ["요성(농현)", "왼손 누름과 2.9Hz 상향 농현을 더합니다.", false],
      ["햅틱", "지원 기기에서 누를 때 짧게 진동합니다.", true],
    ];
    return (
      <g>
        {sheetCard(sx, 8, sw, 392)}
        {sheetHead(sx, 8, sw, "도움말")}
        {["사용법", "설정", "출처"].map((t, i) => (
          <g key={t}>
            <T x={cx + (cw / 3) * (i + 0.5)} y={88} size={12} tone={i === 1 ? "red" : "mute"} weight={800} anchor="middle">
              {t}
            </T>
            {i === 1 && <rect x={cx + cw / 3} y={96} width={cw / 3} height={3} fill={C.red} />}
          </g>
        ))}
        <line x1={cx} y1={99} x2={cx + cw} y2={99} stroke={C.grid} />
        <T x={cx} y={124} size={10.5} tone="mute" weight={800}>
          계이름 표기
        </T>
        <rect x={cx} y={132} width={cw} height={38} rx={10} fill={C.lb} stroke={C.grid} />
        <rect x={cx + 4} y={136} width={cw / 3 - 6} height={30} rx={8} fill="#FFFDF8" />
        <T x={cx + cw / 6} y={156} size={11.5} tone="red" weight={850} anchor="middle">
          낮은·높은
        </T>
        <T x={cx + cw / 2} y={156} size={11.5} tone="mute" weight={800} anchor="middle">
          배·청
        </T>
        <T x={cx + (cw * 5) / 6} y={156} size={11.5} tone="mute" weight={800} anchor="middle">
          G2·C3
        </T>
        {rows.map(([title, desc, on], i) => {
          const y = 184 + i * 54;
          return (
            <g key={title}>
              <T x={cx} y={y + 22} size={12} weight={850}>
                {title}
              </T>
              <T x={cx} y={y + 38} size={9.5} tone="mute" weight={500}>
                {desc}
              </T>
              <Switch x={cx + cw - 38} y={y + 15} on={on} w={38} h={22} />
              <line x1={cx} y1={y + 52} x2={cx + cw} y2={y + 52} stroke={C.grid} strokeOpacity={0.55} />
            </g>
          );
        })}
        <T x={cx} y={366} size={12} tone="mute" weight={850}>
          음량
        </T>
        <T x={cx + cw} y={366} size={12} tone="red" weight={850} anchor="end">
          82%
        </T>
        <rect x={cx} y={378} width={cw} height={6} rx={3} fill="#E5DCCB" />
        <rect x={cx} y={378} width={cw * 0.82} height={6} rx={3} fill={C.red} />
        <circle cx={cx + cw * 0.82} cy={381} r={9} fill={C.red} stroke="#FFFFFF" strokeWidth={2} />
        <Num x={cx + cw - 2} y={116} n={1} r={9} />
        <Num x={cx + cw - 60} y={199} n={2} r={9} />
        <Num x={cx + cw - 60} y={307} n={3} r={9} />
        {[
          "표기 바꾸기 — 건반과 정보 패널의 계이름 글자가 바뀌어요",
          "스위치 — 구음 · 요성 · 햅틱을 켜고 꺼요",
          "음량 — 앱 안의 소리 크기(기기 음량과는 따로예요)",
        ].map((t, i) => (
          <g key={t}>
            <Num x={22} y={426 + i * 18} n={i + 1} r={7.5} />
            <T x={36} y={429.5 + i * 18} size={10.5} tone="mute" weight={600}>
              {t}
            </T>
          </g>
        ))}
      </g>
    );
  },
};

const helpTabs: FigureDef = {
  id: "help-tabs",
  h: 346,
  title: "도움말의 세 탭",
  alt: "머리글 오른쪽 끝의 물음표 단추를 누르면 도움말 시트가 열립니다. 시트에는 사용법, 설정, 출처 세 탭이 있고 사용법에는 다섯 단계 안내와 키보드 안내가, 설정에는 표기·구음·요성·햅틱·음량이, 출처에는 자료 출처와 한계 안내가 있습니다.",
  caption: "머리글 맨 오른쪽 ‘?’를 누르면 열려요. 매뉴얼이 그림으로 자세히 알려 준다면, 도움말은 한 화면짜리 요약이에요.",
  draw: () => {
    const tabs = [
      { name: "사용법", lines: ["① 숫자 버튼을 누르세요", "② 아래는 낮은 음, 위는 높은 음", "③ 길게 누르면 자세히 볼 수 있어요", "④ 요성을 켜 보세요", "⑤ 근접 보기로 손끝을 크게 · 키보드 안내"] },
      { name: "설정", lines: ["계이름 표기 · 구음 표시", "요성(농현) · 햅틱", "음량 슬라이더"] },
      { name: "출처", lines: ["국립국악원 국악사전 등 자료 출처", "주파수는 12평균율 참고치라는 안내", "손가락 배정에 관한 안내 글"] },
    ];
    return (
      <g>
        <rect x={152} y={9} width={186} height={42} rx={9} fill={PAPER} />
        <g transform="translate(152 8)">
          <Crop x={0} y={0} w={186} h={44} vx={204} vy={4} vw={186} vh={44}>
            <MHeader book bookLabel line={false} />
          </Crop>
        </g>
        <rect x={152} y={9} width={186} height={42} rx={9} fill="none" stroke={C.grid} />
        <circle cx={152 + (358 - 204)} cy={30} r={17} fill="none" stroke={C.red} strokeWidth={2.2} />
        <T x={14} y={26} size={11.5} weight={850}>
          머리글 맨 오른쪽 ‘?’
        </T>
        <T x={14} y={42} size={10} tone="mute" weight={600}>
          → 도움말 시트가 열려요
        </T>
        {tabs.map((t, i) => {
          const ys = [66, 182, 262];
          const hs = [108, 72, 72];
          return (
            <g key={t.name}>
              <Panel x={12} y={ys[i]} w={336} h={hs[i]} r={10} fill={C.cream} />
              <rect x={20} y={ys[i] + 10} width={62} height={24} rx={12} fill={C.red} />
              <T x={51} y={ys[i] + 26} size={11.5} tone="onRed" weight={850} anchor="middle">
                {t.name}
              </T>
              {t.lines.map((l, j) => (
                <T key={l} x={96} y={ys[i] + 24 + j * 16} size={10.5} tone="mute" weight={600}>
                  {l}
                </T>
              ))}
            </g>
          );
        })}
      </g>
    );
  },
};

const muteHaptic: FigureDef = {
  id: "mute-haptic",
  h: 292,
  title: "소리 끄기와 진동 끄기",
  alt: "머리글의 음표 단추는 소리를 켜고 끕니다. 음표 모양이 ♪이면 소리가 켜진 상태, ♩이면 음소거 상태입니다. 빠른 조작줄의 햅틱 단추는 진동을 켜고 끄며, 켜져 있으면 지원하는 기기에서 건반을 누를 때 짧게 진동합니다.",
  caption: "머리글의 음표는 이번에 열어 둔 동안만 소리를 끄고, 햅틱은 설정으로 저장돼요.",
  draw: () => {
    const col = (x: number, muted: boolean, label: string, sub: string) => (
      <g>
        <rect x={x} y={34} width={164} height={56} rx={10} fill={PAPER} stroke={C.grid} />
        <Crop x={x + 2} y={36} w={160} h={52} vx={204} vy={0} vw={186} vh={52}>
          <MHeader book bookLabel muted={muted} line={false} />
        </Crop>
        <circle cx={x + 2 + ((302 + 10 - 204) * 160) / 186} cy={62} r={18} fill="none" stroke={C.red} strokeWidth={2.2} />
        <T x={x + 82} y={112} size={12} tone={muted ? "red" : "green"} weight={850} anchor="middle">
          {label}
        </T>
        <T x={x + 82} y={128} size={10} tone="mute" weight={600} anchor="middle">
          {sub}
        </T>
      </g>
    );
    return (
      <g>
        <T x={14} y={22} size={11.5} weight={850}>
          소리 — 머리글의 음표 단추
        </T>
        {col(12, false, "♪ 소리 켜짐", "누르면 음소거")}
        {col(184, true, "♩ 음소거", "다시 누르면 소리가 나요")}
        <T x={14} y={158} size={10} tone="mute" weight={500}>
          음소거는 저장되지 않아요. 앱을 새로 열면 소리가 켜져 있어요.
        </T>
        <T x={14} y={190} size={11.5} weight={850}>
          진동 — 빠른 조작줄의 햅틱
        </T>
        <Panel x={12} y={198} w={336} h={50} r={8} fill={PAPER} stroke={C.grid} />
        <Crop x={14} y={201} w={140} h={44} vx={4} vy={0} vw={140} vh={44}>
          <MQuick y={0} haptic line={false} />
        </Crop>
        <T x={166} y={218} size={10.5} weight={800}>
          켜짐: 건반을 누를 때,
        </T>
        <T x={166} y={234} size={10.5} weight={800}>
          시트가 열릴 때 짧게 진동
        </T>
        <T x={14} y={270} size={10} tone="mute" weight={500}>
          진동을 지원하는 기기에서만 느낄 수 있어요(도움말 → 설정에서도 바꿔요).
        </T>
      </g>
    );
  },
};

const glyphMove = (x: number, y: number, moving: boolean) => (
  <g>
    {moving && <circle cx={x + 5} cy={y + 11} r={6} fill={C.skin} stroke={C.skinDk} strokeDasharray="2 2" />}
    {moving && <Arrow x1={x + 12} y1={y + 11} x2={x + 22} y2={y + 11} color={C.muted} w={1.3} head={4} />}
    <circle cx={x + 29} cy={y + 11} r={6.5} fill={C.skin} stroke={C.skinDk} />
  </g>
);
const glyphString = (x: number, y: number, vibrating: boolean) =>
  vibrating ? (
    <path d={`M${x + 2} ${y + 11} q 4 -9 8 0 t 8 0 t 8 0 t 8 0`} fill="none" stroke={C.string} strokeWidth={2} strokeLinecap="round" />
  ) : (
    <g>
      <line x1={x + 2} y1={y + 11} x2={x + 34} y2={y + 11} stroke={C.red} strokeWidth={3} strokeLinecap="round" />
      <path d={`M${x + 18} ${y + 1} v4 M${x + 10} ${y + 3} l2 3 M${x + 26} ${y + 3} l-2 3`} stroke={C.red} strokeWidth={1.4} strokeLinecap="round" fill="none" />
    </g>
  );
const glyphCamera = (x: number, y: number, moving: boolean) => (
  <g>
    <rect x={x + 1} y={y + 1} width={36} height={22} rx={4} fill="none" stroke={C.muted} strokeDasharray={moving ? "3 2" : undefined} />
    {moving ? (
      <g>
        <rect x={x + 14} y={y + 6} width={20} height={13} rx={3} fill="rgba(158,59,44,0.1)" stroke={C.red} strokeWidth={1.4} />
        <Arrow x1={x + 6} y1={y + 12} x2={x + 13} y2={y + 12} color={C.red} w={1.2} head={4} />
      </g>
    ) : (
      <rect x={x + 5} y={y + 5} width={28} height={14} rx={3} fill="rgba(158,59,44,0.1)" stroke={C.red} strokeWidth={1.4} />
    )}
  </g>
);
const glyphWave = (x: number, y: number, moving: boolean) => (
  <g>
    <path d={`M${x + 2} ${y + 11} q 4 -8 8 0 t 8 0 t 8 0 t 8 0`} fill="none" stroke={C.green} strokeWidth={2} strokeLinecap="round" />
    {moving && <Arrow x1={x + 6} y1={y + 21} x2={x + 30} y2={y + 21} color={C.green} w={1.2} head={4} />}
  </g>
);

const reducedMotion: FigureDef = {
  id: "reduced-motion",
  h: 330,
  title: "‘동작 줄이기’를 켜면",
  alt: "기기의 동작 줄이기 설정을 켰을 때와 보통일 때를 비교한 표입니다. 손은 미끄러지듯 이동하는 대신 바로 자리를 잡고, 줄은 떨리는 대신 짧게 반짝이며, 카메라는 저절로 움직이지 않고, 요성 물결은 흐르지 않고 가만히 떠 있습니다. 소리는 같습니다.",
  caption: "어지러움이나 멀미가 걱정된다면 기기 설정에서 ‘동작 줄이기’를 켜 보세요. 앱이 알아서 따라요. 소리는 그대로예요.",
  draw: () => {
    const rows = [
      { k: "손", a: ["줄로 미끄러지듯", "이동해요"], b: ["바로 그 자리에", "놓여요"], ga: glyphMove(0, 0, true), gb: glyphMove(0, 0, false) },
      { k: "줄", a: ["줄이 떨리며", "울려요"], b: ["짧게 반짝여요", "(약 0.2초)"], ga: glyphString(0, 0, true), gb: glyphString(0, 0, false) },
      { k: "카메라", a: ["누른 줄 쪽으로", "다가가요"], b: ["저절로 안 움직여요", "미니맵은 바로 이동"], ga: glyphCamera(0, 0, true), gb: glyphCamera(0, 0, false) },
      { k: "요성 물결", a: ["초록 물결이", "흘러가요"], b: ["물결이 가만히", "떠 있어요"], ga: glyphWave(0, 0, true), gb: glyphWave(0, 0, false) },
    ];
    const cx1 = 66;
    const cx2 = 202;
    return (
      <g>
        <Chip x={cx1} y={12} w={130} h={24} tone="onInk" fill={C.ink} stroke="none" size={11.5}>
          보통
        </Chip>
        <Chip x={cx2} y={12} w={130} h={24} tone="onGreen" fill={C.green} stroke="none" size={11.5}>
          동작 줄이기
        </Chip>
        {rows.map((r, i) => {
          const y = 46 + i * 62;
          return (
            <g key={r.k}>
              <rect x={12} y={y} width={336} height={56} rx={10} fill={i % 2 ? "none" : C.lb} />
              <T x={20} y={y + 33} size={11} weight={850}>
                {r.k}
              </T>
              <g transform={`translate(${cx1 + 2} ${y + 16})`}>{r.ga}</g>
              <T x={cx1 + 42} y={y + 25} size={10.5} weight={600}>
                {r.a[0]}
              </T>
              <T x={cx1 + 42} y={y + 40} size={10.5} weight={600}>
                {r.a[1]}
              </T>
              <g transform={`translate(${cx2 + 2} ${y + 16})`}>{r.gb}</g>
              <T x={cx2 + 42} y={y + 25} size={10.5} weight={600}>
                {r.b[0]}
              </T>
              <T x={cx2 + 42} y={y + 40} size={10.5} weight={600}>
                {r.b[1]}
              </T>
            </g>
          );
        })}
        <rect x={12} y={46 + 4 * 62} width={336} height={30} rx={10} fill={C.greenTint} />
        <T x={20} y={46 + 4 * 62 + 19} size={11} tone="onTintGreen" weight={850}>
          소리 · 음높이 · 계이름은 두 경우 모두 똑같아요
        </T>
      </g>
    );
  },
};

export const figsC: FigureDef[] = [tapHoldMulti, minimapAnatomy, minimapTap, cameraViews, cameraTimeline, settingsTab, helpTabs, muteHaptic, reducedMotion];

void FINGER_COLOR;
