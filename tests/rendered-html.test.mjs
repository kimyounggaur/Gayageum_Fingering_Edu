import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const appRoot = new URL("../", import.meta.url);
const dataUrl = new URL("../app/data.ts", import.meta.url);
const stageUrl = new URL(
  "../app/gayageum/InstrumentStage.tsx",
  import.meta.url,
);
const runtimeUrl = new URL("../app/gayageum/runtime.ts", import.meta.url);
const globalsUrl = new URL("../app/globals.css", import.meta.url);

const EXPECTED_STRINGS = [
  { n: 1, freq: 98, gueum: "청", pitch: "G2", wr: "D3", y: 122, ax: 292, w: 4.4, finger: "장지" },
  { n: 2, freq: 130.81, gueum: "흥", pitch: "C3", wr: "G3", y: 141.6, ax: 328, w: 4.14, finger: "장지" },
  { n: 3, freq: 146.83, gueum: "둥", pitch: "D3", wr: "A3", y: 161.2, ax: 364, w: 3.87, finger: "장지" },
  { n: 4, freq: 196, gueum: "당", pitch: "G3", wr: "D4", y: 180.8, ax: 400, w: 3.61, finger: "장지" },
  { n: 5, freq: 220, gueum: "동", pitch: "A3", wr: "E4", y: 200.4, ax: 436, w: 3.35, finger: "식지" },
  { n: 6, freq: 261.63, gueum: "징", pitch: "C4", wr: "G4", y: 220, ax: 472, w: 3.08, finger: "식지" },
  { n: 7, freq: 293.66, gueum: "땅", pitch: "D4", wr: "A4", y: 239.6, ax: 508, w: 2.82, finger: "식지" },
  { n: 8, freq: 329.63, gueum: "지", pitch: "E4", wr: "B4", y: 259.2, ax: 544, w: 2.55, finger: "식지" },
  { n: 9, freq: 392, gueum: "찡", pitch: "G4", wr: "D5", y: 278.8, ax: 580, w: 2.29, finger: "모지" },
  { n: 10, freq: 440, gueum: "칭", pitch: "A4", wr: "E5", y: 298.4, ax: 616, w: 2.03, finger: "모지" },
  { n: 11, freq: 523.25, gueum: "쫑(총)", pitch: "C5", wr: "G5", y: 318, ax: 652, w: 1.76, finger: "모지" },
  { n: 12, freq: 587.33, gueum: "쨍(챙)", pitch: "D5", wr: "A5", y: 337.6, ax: 688, w: 1.5, finger: "모지" },
];

let renderedHtmlPromise;

async function renderApp() {
  if (!renderedHtmlPromise) {
    renderedHtmlPromise = (async () => {
      const workerUrl = new URL("../dist/server/index.js", import.meta.url);
      workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
      const { default: worker } = await import(workerUrl.href);
      const response = await worker.fetch(
        new Request("http://localhost/", {
          headers: { accept: "text/html" },
        }),
        {
          ASSETS: {
            fetch: async () => new Response("Not found", { status: 404 }),
          },
        },
        {
          waitUntil() {},
          passThroughOnException() {},
        },
      );
      const html = await response.text();
      return { response, html };
    })();
  }
  return renderedHtmlPromise;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function assertTagWithId(source, tag, id) {
  const pattern = new RegExp(
    `<${tag}\\b(?=[^>]*\\bid=["']${escapeRegExp(id)}["'])[^>]*>`,
  );
  assert.match(source, pattern, `InstrumentStage에 <${tag} id="${id}">가 필요합니다`);
}

function readProperty(objectSource, name, kind) {
  const property = new RegExp(
    `\\b${escapeRegExp(name)}\\s*:\\s*(?:"([^"]*)"|'([^']*)'|(-?\\d+(?:\\.\\d+)?))`,
  ).exec(objectSource);
  assert.ok(property, `STRING_DATA 항목에 ${name} 값이 필요합니다`);
  if (kind === "number") {
    assert.notEqual(property[3], undefined, `${name}은 숫자 리터럴이어야 합니다`);
    return Number(property[3]);
  }
  assert.equal(property[3], undefined, `${name}은 문자열 리터럴이어야 합니다`);
  return property[1] ?? property[2];
}

function parseStringData(source) {
  const declaration = /export\s+const\s+STRING_DATA\b/.exec(source);
  assert.ok(declaration, "data.ts가 STRING_DATA를 export해야 합니다");

  const tail = source.slice(declaration.index);
  const records = [...tail.matchAll(/\{\s*n\s*:\s*(\d+)\s*,([\s\S]*?)\}/g)].map(
    (match) => {
      const objectSource = `{ n: ${match[1]},${match[2]} }`;
      return {
        n: Number(match[1]),
        freq: readProperty(objectSource, "freq", "number"),
        gueum: readProperty(objectSource, "gueum", "string"),
        pitch: readProperty(objectSource, "pitch", "string"),
        wr: readProperty(objectSource, "wr", "string"),
        y: readProperty(objectSource, "y", "number"),
        ax: readProperty(objectSource, "ax", "number"),
        w: readProperty(objectSource, "w", "number"),
        finger: readProperty(objectSource, "finger", "string"),
      };
    },
  );

  assert.equal(records.length, 12, "STRING_DATA에는 정확히 12현만 있어야 합니다");
  return records;
}

function withoutComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

test("dist worker가 완성된 한국어 앱과 12현 키패드를 SSR한다", async () => {
  const { response, html } = await renderApp();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(html, /<html\b[^>]*\blang=["']ko["'][^>]*>/i);
  assert.match(
    html,
    /<title[^>]*>\s*가야금 운지법 배우기\s*<\/title>/i,
    "한국어 앱 제목이 SSR되어야 합니다",
  );

  assert.match(html, /<main\b[^>]*\bclass=["'][^"']*\bapp-shell\b[^"']*["'][^>]*>/i);
  assert.match(html, /<h1[^>]*>\s*가야금 운지법\s*<\/h1>/i);
  assert.match(html, /<svg\b(?=[^>]*\bid=["']stage["'])[^>]*>/i);
  assert.match(html, /\bclass=["'][^"']*\bstage-zone\b[^"']*["']/i);
  assert.match(html, /\bclass=["'][^"']*\binfo-panel\b[^"']*["']/i);
  assert.match(html, /\brole=["']status["']/i);
  assert.match(html, /\baria-live=["']polite["']/i);
  assert.match(html, /\bclass=["'][^"']*\bquick-controls\b[^"']*["']/i);
  assert.match(html, /\baria-label=["']12현 가야금 키패드["']/i);
  assert.match(html, />요성<\/button>/);
  assert.match(html, />햅틱<\/button>/);
  assert.match(html, /음계<\/button>/);

  const keyButtons = [...html.matchAll(/<button\b(?=[^>]*\bid=["']key-(\d+)["'])(?=[^>]*\bclass=["'][^"']*\bstring-key\b[^"']*["'])[^>]*>/gi)];
  assert.equal(keyButtons.length, 12, "SSR HTML에 현 버튼이 정확히 12개 있어야 합니다");
  assert.deepEqual(
    keyButtons.map((match) => Number(match[1])).sort((a, b) => a - b),
    Array.from({ length: 12 }, (_, index) => index + 1),
  );
});

test("스타터 preview와 loading skeleton이 산출물·의존성에 남지 않는다", async () => {
  const [{ html }, packageSource] = await Promise.all([
    renderApp(),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  const packageJson = JSON.parse(packageSource);

  assert.doesNotMatch(
    html,
    /codex-preview|react-loading-skeleton|sites-skeleton|Building your site|Your site is taking shape/i,
  );
  assert.equal(packageJson.dependencies?.["react-loading-skeleton"], undefined);
  assert.equal(packageJson.devDependencies?.["react-loading-skeleton"], undefined);
  await assert.rejects(access(new URL("app/_sites-preview/", appRoot)));
});

test("data.ts의 12현 동결값이 개발서 스냅샷과 정확히 일치한다", async () => {
  const source = await readFile(dataUrl, "utf8");
  assert.deepEqual(parseStringData(source), EXPECTED_STRINGS);
});

test("InstrumentStage는 STRING_DATA 반복과 필수 SVG 리깅 그룹을 유지한다", async () => {
  const source = await readFile(stageUrl, "utf8");

  assert.match(source, /import\s*\{[^}]*\bSTRING_DATA\b[^}]*\}\s*from\s*["']\.\.\/data["']/s);
  const loop = /\{\s*STRING_DATA\.map\(\(([$\w]+)\)\s*=>\s*\(/.exec(source);
  assert.ok(loop, "12현은 STRING_DATA.map으로 파라메트릭 생성해야 합니다");
  const item = escapeRegExp(loop[1]);
  assert.match(source, new RegExp(`id=\\{\\s*\`str-\\$\\{${item}\\.n\\}\`\\s*\\}`));
  assert.match(source, new RegExp(`id=\\{\\s*\`string-\\$\\{${item}\\.n\\}\`\\s*\\}`));
  assert.match(source, new RegExp(`data-n=\\{${item}\\.n\\}`));
  assert.match(source, new RegExp(`data-freq=\\{${item}\\.freq\\}`));
  assert.match(source, new RegExp(`className=["']ahnjok["'][\\s\\S]{0,180}x=\\{${item}\\.ax\\}[\\s\\S]{0,100}y=\\{${item}\\.y\\}`));

  for (const id of [
    "stage",
    "world",
    "body",
    "strings",
    "hand-left",
    "hand-right",
    "fx",
    "labels",
  ]) {
    assertTagWithId(source, id === "stage" ? "svg" : "g", id);
  }

  for (const side of ["lf", "rf"]) {
    for (const finger of ["moji", "sikji", "jangji", "mumyeong", "soji"]) {
      assertTagWithId(source, "g", `${side}-${finger}`);
    }
  }

  assert.doesNotMatch(source, /feGaussianBlur/i);
});

test("손·현·카메라는 CSS transform과 WAAPI를 사용하지 않는다", async () => {
  const [cssSource, runtimeSource] = await Promise.all([
    readFile(globalsUrl, "utf8"),
    readFile(runtimeUrl, "utf8"),
  ]);
  const css = withoutComments(cssSource);
  const runtime = withoutComments(runtimeSource);

  const rulesWithTransform = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
    (match) => /(?:^|;)\s*(?:-webkit-)?transform(?:-(?:origin|box))?\s*:/im.test(match[2]),
  );
  assert.ok(rulesWithTransform.length > 0, "버튼 pressed 피드백 transform 규칙이 필요합니다");
  for (const [, selector] of rulesWithTransform) {
    assert.match(
      selector,
      /\.string-key\.pressed\b/,
      `CSS transform은 .string-key.pressed에만 허용됩니다: ${selector.trim()}`,
    );
  }

  assert.doesNotMatch(runtime, /\.\s*animate\s*\(/, "Element.animate() (WAAPI)는 금지됩니다");
  assert.doesNotMatch(runtime, /\bnew\s+Animation\s*\(/, "Animation (WAAPI)는 금지됩니다");
  assert.doesNotMatch(runtime, /\bKeyframeEffect\b|\.\s*getAnimations\s*\(/, "WAAPI 객체는 금지됩니다");
  assert.doesNotMatch(runtime, /\.style\s*\.\s*(?:transform|transformOrigin|transformBox)\b/);
  assert.doesNotMatch(runtime, /\.style\s*\[\s*["'](?:transform|transform-origin|transform-box)["']\s*\]/);
  assert.doesNotMatch(runtime, /\.style\s*\.\s*setProperty\(\s*["'](?:transform|transform-origin|transform-box)["']/);
  assert.doesNotMatch(runtime, /setAttribute\(\s*["']style["'][\s\S]{0,160}\btransform\s*:/);
  assert.match(runtime, /requestAnimationFrame\s*\(/, "모션은 단일 rAF 런타임으로 구동해야 합니다");
});
