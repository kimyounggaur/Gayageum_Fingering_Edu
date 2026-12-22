import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const glbUrl = new URL("../public/models/gayageum_hands_web.glb", import.meta.url);

function withoutComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

/** GLB 컨테이너(JSON 청크)에서 노드·애니메이션 이름을 읽는다. */
async function readGlbJson() {
  const bytes = await readFile(glbUrl);
  assert.equal(bytes.toString("ascii", 0, 4), "glTF", "GLB 매직 넘버가 아닙니다");
  assert.equal(bytes.readUInt32LE(4), 2, "glTF 2.0이어야 합니다");
  assert.equal(bytes.readUInt32LE(8), bytes.length, "GLB 길이 헤더가 파일 크기와 달라 파일이 잘렸을 수 있습니다");
  const jsonLength = bytes.readUInt32LE(12);
  assert.equal(bytes.toString("ascii", 16, 20), "JSON");
  return JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength));
}

test("3D 손 GLB는 코드가 참조하는 리그·손끝 노드와 애니메이션 클립을 모두 가진다", async () => {
  const gltf = await readGlbJson();
  const nodes = new Set(gltf.nodes.map((node) => node.name));
  for (const name of [
    "R_HandRig",
    "L_HandRig",
    "R_Index_Pad",
    "R_Middle_Pad",
    "R_Thumb_Pad",
    "R_Index_Tip",
    "R_Middle_Tip",
    "R_Thumb_Tip",
    "L_Ring_Tip",
    "L_Thumb_Tip",
  ]) {
    assert.ok(nodes.has(name), `GLB에 노드 ${name}이(가) 필요합니다`);
  }

  const clips = new Set(gltf.animations.map((animation) => animation.name));
  for (const name of ["R_Idle", "R_Sikji_Pluck", "R_Jangji_Pluck", "R_Moji_Pluck", "L_Idle", "L_Press", "L_Yoseong"]) {
    assert.ok(clips.has(name), `GLB에 애니메이션 ${name}이(가) 필요합니다`);
  }
  assert.ok(gltf.skins?.length >= 2, "양손 스킨드 메시가 필요합니다");
});

test("three는 정확한 버전으로 고정되고 hands3d.ts에서만 지연 로드된다", async () => {
  const [packageSource, handsSource, runtimeSource, appSource] = await Promise.all([
    read("../package.json"),
    read("../app/gayageum/hands3d.ts"),
    read("../app/gayageum/runtime.ts"),
    read("../app/gayageum/GayageumApp.tsx"),
  ]);
  const packageJson = JSON.parse(packageSource);
  assert.match(packageJson.dependencies?.three ?? "", /^\d+\.\d+\.\d+$/, "three는 범위 없이 정확한 버전이어야 합니다");
  assert.equal(
    packageJson.devDependencies?.["@types/three"] ?? packageJson.dependencies?.["@types/three"],
    packageJson.dependencies.three,
    "@types/three 버전이 three와 같아야 합니다",
  );

  const hands = withoutComments(handsSource);
  const isStaticThreeImport = /^\s*import\s+(?!type\b)[^;]*?from\s*["']three(?:\/[^"']*)?["']/m;
  assert.doesNotMatch(hands, isStaticThreeImport, "hands3d.ts는 three를 정적으로 import하면 안 됩니다(타입 import만 허용)");
  assert.match(hands, /import\(\s*["']three["']\s*\)/, "three는 import()로 지연 로드해야 합니다");
  assert.match(hands, /GLTFLoader/);

  // 메인 번들이 three를 끌고 오지 않도록, 런타임·앱은 hands3d를 타입으로만 또는 동적으로만 가져온다.
  assert.doesNotMatch(withoutComments(runtimeSource), /^\s*import\s+(?!type\b)[^;]*from\s*["']\.\/hands3d["']/m);
  assert.doesNotMatch(withoutComments(appSource), /^\s*import\s+(?!type\b)[^;]*from\s*["']\.\/hands3d["']/m);
  assert.match(appSource, /import\(\s*["']\.\/hands3d["']\s*\)/);
});

test("3D 손은 자체 rAF 루프를 만들지 않고 단일 런타임 루프에서 그려진다", async () => {
  const [handsSource, runtimeSource] = await Promise.all([read("../app/gayageum/hands3d.ts"), read("../app/gayageum/runtime.ts")]);
  const hands = withoutComments(handsSource);
  assert.doesNotMatch(hands, /requestAnimationFrame\s*\(/, "hands3d.ts에서 rAF를 직접 호출하면 안 됩니다");
  assert.doesNotMatch(hands, /setAnimationLoop\s*\(/);
  assert.doesNotMatch(hands, /\.\s*animate\s*\(/, "WAAPI 금지");

  const runtime = withoutComments(runtimeSource);
  assert.equal(runtime.match(/requestAnimationFrame\s*\(/g)?.length, 1, "runtime.ts의 rAF 호출은 한 곳이어야 합니다");
  assert.match(runtime, /hands\.render\(/);
  assert.match(runtime, /handsBusy/);
});

test("손 가로 기준 상수는 handGeometry.ts 한 곳에서 공유된다", async () => {
  const [geometrySource, runtimeSource] = await Promise.all([read("../app/gayageum/handGeometry.ts"), read("../app/gayageum/runtime.ts")]);
  assert.match(geometrySource, /export\s+const\s+RIGHT_FINGERS\b/);
  assert.match(geometrySource, /export\s+const\s+LEFT_PRESS_FINGERS\b/);
  const runtime = withoutComments(runtimeSource);
  assert.match(runtime, /from\s*["']\.\/handGeometry["']/);
  assert.doesNotMatch(runtime, /\bconst\s+(?:RIGHT_FINGERS|LEFT_PRESS_FINGERS)\b/, "runtime.ts가 손 상수를 다시 정의하면 안 됩니다");
});

test("SSR HTML은 2D 손으로 시작하고 3D 캔버스·앞면 라벨 레이어를 제공한다", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `hands3d-${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();

  assert.match(html, /<canvas\b(?=[^>]*\bid=["']hands3d["'])(?=[^>]*\baria-hidden=["']true["'])[^>]*>/, "장식용 3D 캔버스가 필요합니다");
  assert.match(html, /<svg\b(?=[^>]*\bid=["']stage-front["'])[^>]*>/, "손 위에 그려지는 라벨 레이어가 필요합니다");
  for (const id of ["lbl-right-sikji", "lbl-right-jangji", "lbl-right-moji", "lbl-left-press", "lbl-left-moji"]) {
    assert.match(html, new RegExp(`\\bid=["']${id}["']`), `손끝을 따라다니는 라벨 ${id}가 필요합니다`);
  }
  // 3D 왼손은 해부학적 순서(무명지·장지·식지), 2D 대체 그림은 기존 순서를 유지한다.
  assert.match(html, /class=["']lbl-2d["'][^>]*>\s*식지·장지·무명지/);
  assert.match(html, /class=["']lbl-3d["'][^>]*>\s*무명지·장지·식지/);
  assert.doesNotMatch(html, /\bdata-hands=["']3d["']/, "서버 렌더링은 3D가 준비되기 전까지 2D 손으로 시작해야 합니다");
  // 기존 SVG 손 리그는 폴백용으로 그대로 남아 있어야 한다.
  assert.match(html, /\bid=["']hand-left["']/);
  assert.match(html, /\bid=["']hand-right["']/);
});

test("CSS: 3D 모드에서만 캔버스를 보이고 SVG 손을 숨기며, 캔버스는 SVG와 같은 쌓임 맥락을 가진다", async () => {
  const css = withoutComments(await read("../app/globals.css"));
  const rule = (selector) => {
    const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((match) => match[1].replace(/\s+/g, " ").trim() === selector);
    assert.ok(found, `CSS 규칙 ${selector}이(가) 필요합니다`);
    return found[2];
  };

  // 행을 auto로 두면 넓고 낮은 화면(1366×768 등)에서 SVG가 칸보다 커져, 칸 크기로 그리는 3D 손이 줄과 어긋난다.
  assert.match(rule(".stage-canvas"), /grid-template\s*:\s*minmax\(0,\s*1fr\)\s*\/\s*minmax\(0,\s*1fr\)/, ".stage-canvas의 행·열을 minmax(0, 1fr)로 못박아야 합니다");

  const base = rule(".hands3d");
  assert.match(base, /display\s*:\s*none/, "3D가 준비되기 전에는 캔버스가 보이면 안 됩니다");
  // 형제 SVG(.stage-canvas > svg)가 contain: paint로 쌓임 맥락을 만들기 때문에, 캔버스에도 같은 값이 없으면 SVG 아래로 가려진다.
  assert.match(base, /contain\s*:\s*paint/, ".hands3d에 contain: paint가 없으면 3D 손이 보드 뒤에 가려집니다");
  assert.match(rule('.stage-canvas[data-hands="3d"] .hands3d'), /display\s*:\s*block/);
  assert.match(rule('.stage-canvas[data-hands="3d"] #hand-left, .stage-canvas[data-hands="3d"] #hand-right, .stage-canvas[data-hands="3d"] #press-marks'), /display\s*:\s*none/);
});
