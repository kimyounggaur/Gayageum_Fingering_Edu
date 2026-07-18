export type Finger = "장지" | "식지" | "모지";
export type LabelMode = "kid" | "gugak" | "pitch";

export type StringDatum = Readonly<{
  n: number;
  sol: "솔" | "도" | "레" | "라" | "미";
  label: string;
  band: "low" | "mid" | "high";
  gueum: string;
  pitch: string;
  wr: string;
  freq: number;
  y: number;
  ax: number;
  w: number;
  finger: Finger;
}>;

// 개발서 §1의 동결 데이터. 모든 화면·애니메이션·오디오는 이 배열에서 파생한다.
export const STRING_DATA: readonly StringDatum[] = Object.freeze([
  { n: 1, sol: "솔", label: "낮은솔", band: "low", gueum: "청", pitch: "G2", wr: "D3", freq: 98.0, y: 122.0, ax: 292, w: 4.4, finger: "장지" },
  { n: 2, sol: "도", label: "낮은도", band: "low", gueum: "흥", pitch: "C3", wr: "G3", freq: 130.81, y: 141.6, ax: 328, w: 4.14, finger: "장지" },
  { n: 3, sol: "레", label: "낮은레", band: "low", gueum: "둥", pitch: "D3", wr: "A3", freq: 146.83, y: 161.2, ax: 364, w: 3.87, finger: "장지" },
  { n: 4, sol: "솔", label: "솔", band: "low", gueum: "당", pitch: "G3", wr: "D4", freq: 196.0, y: 180.8, ax: 400, w: 3.61, finger: "장지" },
  { n: 5, sol: "라", label: "라", band: "mid", gueum: "동", pitch: "A3", wr: "E4", freq: 220.0, y: 200.4, ax: 436, w: 3.35, finger: "식지" },
  { n: 6, sol: "도", label: "도", band: "mid", gueum: "징", pitch: "C4", wr: "G4", freq: 261.63, y: 220.0, ax: 472, w: 3.08, finger: "식지" },
  { n: 7, sol: "레", label: "레", band: "mid", gueum: "땅", pitch: "D4", wr: "A4", freq: 293.66, y: 239.6, ax: 508, w: 2.82, finger: "식지" },
  { n: 8, sol: "미", label: "미", band: "mid", gueum: "지", pitch: "E4", wr: "B4", freq: 329.63, y: 259.2, ax: 544, w: 2.55, finger: "식지" },
  { n: 9, sol: "솔", label: "높은솔", band: "high", gueum: "찡", pitch: "G4", wr: "D5", freq: 392.0, y: 278.8, ax: 580, w: 2.29, finger: "모지" },
  { n: 10, sol: "라", label: "높은라", band: "high", gueum: "칭", pitch: "A4", wr: "E5", freq: 440.0, y: 298.4, ax: 616, w: 2.03, finger: "모지" },
  { n: 11, sol: "도", label: "높은도", band: "high", gueum: "쫑(총)", pitch: "C5", wr: "G5", freq: 523.25, y: 318.0, ax: 652, w: 1.76, finger: "모지" },
  { n: 12, sol: "레", label: "높은레", band: "high", gueum: "쨍(챙)", pitch: "D5", wr: "A5", freq: 587.33, y: 337.6, ax: 688, w: 1.5, finger: "모지" },
].map((datum) => Object.freeze(datum as StringDatum)));

export const X0 = 198;
export const X_HYP = 936;
export const X1 = 946;
export const XC = 567;

export const yOf = (n: number) => Number((122 + 19.6 * (n - 1)).toFixed(1));
export const axOf = (n: number) => 292 + 36 * (n - 1);

type Solfege = StringDatum["sol"];

const solfegeFamilies = { 솔: [] as number[], 도: [] as number[], 레: [] as number[], 라: [] as number[], 미: [] as number[] };
const fingerFamilies = { 장지: [] as number[], 식지: [] as number[], 모지: [] as number[] };
for (const datum of STRING_DATA) {
  solfegeFamilies[datum.sol].push(datum.n);
  fingerFamilies[datum.finger].push(datum.n);
}

export const SOLFEGE_FAMILY = Object.freeze(
  Object.fromEntries(Object.entries(solfegeFamilies).map(([key, values]) => [key, Object.freeze(values)])),
) as Readonly<Record<Solfege, readonly number[]>>;

export const FINGER_MAP = Object.freeze(
  Object.fromEntries(Object.entries(fingerFamilies).map(([key, values]) => [key, Object.freeze(values)])),
) as Readonly<Record<Finger, readonly number[]>>;

export const FINGER_COLOR: Record<Finger, string> = Object.freeze({
  장지: "#2F6B5E",
  식지: "#9E3B2C",
  모지: "#B08954",
});

export const FINGER_DISCLAIMER =
  "이 손가락 배정(1~4현 장지 · 5~8현 식지 · 9~12현 모지)은 음역대에 따른 교육용 기본값입니다. 실제 연주에서는 곡의 흐름·빠르기·주법에 따라 손가락이 달라지며, 유파와 선생님에 따라 지도 방식이 다를 수 있습니다.";

export function stringByNumber(n: number): StringDatum {
  const datum = STRING_DATA[n - 1];
  if (!datum) throw new RangeError(`Unknown gayageum string: ${n}`);
  return datum;
}

export function labelFor(datum: StringDatum, mode: LabelMode): string {
  if (mode === "pitch") return datum.pitch;
  if (mode === "gugak") {
    if (datum.n <= 3) return `배${datum.sol}`;
    if (datum.n >= 9) return `청${datum.sol}`;
    return datum.sol;
  }
  return datum.label;
}

export function validateFrozenData(): true {
  const frequencies = [98.0, 130.81, 146.83, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
  const gueum = ["청", "흥", "둥", "당", "동", "징", "땅", "지", "찡", "칭", "쫑(총)", "쨍(챙)"];
  STRING_DATA.forEach((datum, index) => {
    const n = index + 1;
    if (datum.n !== n || datum.y !== yOf(n) || datum.ax !== axOf(n)) throw new Error(`좌표 데이터 불일치: ${n}현`);
    if (datum.freq !== frequencies[index] || datum.gueum !== gueum[index]) throw new Error(`음률 데이터 불일치: ${n}현`);
    const tx = Math.max(64, Math.min(113, 0.35 * (datum.ax - X0)));
    const leftTranslate = datum.ax - tx - 431;
    if (![431, 446, 460].every((x) => x + leftTranslate < datum.ax - 24)) throw new Error(`왼손 누름 위치 오류: ${n}현`);
    if (!(472 + leftTranslate < datum.ax && 492 + leftTranslate < datum.ax)) throw new Error(`왼손 안족 침범: ${n}현`);
  });
  return true;
}

validateFrozenData();
