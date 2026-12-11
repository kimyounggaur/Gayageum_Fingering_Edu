import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const dir = new URL("../app/gayageum/rulebook/", import.meta.url);
const read = (path, base = dir) => readFile(new URL(path, base), "utf8");
const readApp = (path) => read(path, new URL("../app/gayageum/", import.meta.url));

function withoutComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

/** figs-*.tsx 에 적힌 삽화 정의(id·h·제목·대체 텍스트·설명)를 소스에서 읽는다. */
async function readFigureDefs() {
  const files = (await readdir(dir)).filter((name) => /^figs-[a-z]\.tsx$/.test(name)).sort();
  const defs = [];
  for (const file of files) {
    const source = await read(file);
    const pattern =
      /const\s+\w+:\s*FigureDef\s*=\s*\{\s*id:\s*"([^"]+)",\s*h:\s*(\d+),\s*title:\s*"((?:[^"\\]|\\.)*)",\s*alt:\s*"((?:[^"\\]|\\.)*)",\s*caption:\s*"((?:[^"\\]|\\.)*)",/g;
    let match;
    while ((match = pattern.exec(source))) {
      defs.push({ file, id: match[1], h: Number(match[2]), title: match[3], alt: match[4], caption: match[5] });
    }
    const declared = (source.match(/:\s*FigureDef\s*=\s*\{/g) ?? []).length;
    const parsed = defs.filter((def) => def.file === file).length;
    assert.equal(parsed, declared, `${file}: 삽화 ${declared}개 중 ${parsed}개만 id·h·title·alt·caption 순서로 읽혔습니다`);
  }
  return { files, defs };
}

/** 장 본문 소스(머리말 주석에 적힌 사용 예 fig("id")·{ch:4|라벨}은 빼고 읽는다). */
async function readChapterSource() {
  return withoutComments(await read("chapters.ts"));
}

/** chapters.ts 의 CHAPTERS 항목에서 장 id·번호표시·라벨을 읽는다. */
function readChapterHeads(source) {
  const heads = [];
  const pattern = /\n\s{4}id:\s*"([^"]+)",\s*no:\s*"([^"]+)",\s*label:\s*"([^"]+)",\s*title:\s*"([^"]+)",/g;
  let match;
  while ((match = pattern.exec(source))) heads.push({ id: match[1], no: match[2], label: match[3], title: match[4] });
  return heads;
}

function luminance(hex) {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("삽화 정의: id가 겹치지 않고 모두 제목·대체 텍스트·설명을 가진다", async () => {
  const { defs } = await readFigureDefs();
  assert.ok(defs.length >= 50, `삽화가 ${defs.length}개뿐입니다(50개 이상을 유지합니다)`);
  const ids = defs.map((def) => def.id);
  assert.equal(new Set(ids).size, ids.length, `겹치는 삽화 id: ${ids.filter((id, index) => ids.indexOf(id) !== index).join(", ")}`);
  for (const def of defs) {
    assert.match(def.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${def.id}: id는 소문자·숫자·하이픈만 씁니다`);
    assert.ok(def.title.trim().length >= 2, `${def.id}: 제목이 비어 있습니다`);
    assert.ok(def.alt.trim().length >= 30, `${def.id}: 대체 텍스트(alt)가 너무 짧습니다 — 그림을 못 보는 사람도 내용을 알 수 있게 씁니다`);
    assert.ok(def.caption.trim().length >= 10, `${def.id}: 그림 설명(caption)이 너무 짧습니다`);
    assert.ok(def.h >= 150 && def.h <= 520, `${def.id}: 높이 ${def.h}가 범위(150~520)를 벗어났습니다`);
  }
});

test("registry.ts는 figs-*.tsx 파일을 하나도 빼지 않고 등록한다", async () => {
  const [{ files }, registry] = await Promise.all([readFigureDefs(), read("registry.ts")]);
  for (const file of files) {
    const letter = file.match(/^figs-([a-z])\.tsx$/)[1];
    const name = `figs${letter.toUpperCase()}`;
    assert.ok(registry.includes(`from "./figs-${letter}"`), `registry.ts가 ${file}을 import하지 않습니다`);
    assert.ok(new RegExp(`\\.\\.\\.${name}\\b`).test(registry), `ALL_FIGURES에 ...${name}이 없습니다`);
    const source = await read(file);
    assert.ok(new RegExp(`export const ${name}\\s*:\\s*FigureDef\\[\\]\\s*=\\s*\\[([^\\]]+)\\]`).test(source), `${file}이 ${name} 배열을 내보내지 않습니다`);
  }
});

test("chapters.ts: 정의된 삽화가 모두, 정확히 한 번씩, 존재하는 id로 본문에 들어간다", async () => {
  const [{ defs }, chapters] = await Promise.all([readFigureDefs(), readChapterSource()]);
  const used = [...chapters.matchAll(/\bfig\("([^"]+)"\)/g)].map((match) => match[1]);
  const defined = new Set(defs.map((def) => def.id));
  for (const id of used) assert.ok(defined.has(id), `본문이 없는 삽화 "${id}"를 가리킵니다`);
  const duplicated = used.filter((id, index) => used.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicated)], [], `같은 삽화가 두 번 이상 들어갔습니다: ${duplicated.join(", ")}`);
  const unused = [...defined].filter((id) => !used.includes(id));
  assert.deepEqual(unused, [], `정의만 있고 본문에 들어가지 않은 삽화: ${unused.join(", ")}`);
});

test("장 구성: id·번호표시가 겹치지 않고, 1~16장에는 삽화가 최소 한 장 이상 있다", async () => {
  const source = await readChapterSource();
  const heads = readChapterHeads(source);
  assert.ok(heads.length >= 18, `장이 ${heads.length}개뿐입니다(1~16장 + 부록 A·B)`);
  assert.equal(new Set(heads.map((head) => head.id)).size, heads.length, "장 id가 겹칩니다");
  for (const head of heads) {
    if (/^\d+$/.test(head.id)) {
      assert.equal(head.no, head.id, `${head.id}장: no가 id와 달라요`);
      assert.equal(head.label, `${head.id}장`, `${head.id}장: label이 "${head.id}장" 형식이 아니에요`);
    } else {
      assert.equal(head.label, `부록 ${head.id}`, `${head.id}: label이 "부록 ${head.id}" 형식이 아니에요`);
    }
  }
  // 장별로 나눠 삽화 수를 센다.
  const bodies = source.split(/\n\s{4}id:\s*"/).slice(1);
  for (const body of bodies) {
    const id = body.slice(0, body.indexOf('"'));
    if (!/^\d+$/.test(id)) continue;
    const count = (body.match(/\bfig\("/g) ?? []).length;
    assert.ok(count >= 1, `${id}장에 삽화가 없습니다`);
  }
});

test("본문 속 장 바로가기({ch:..|..})는 모두 실제 장을 가리킨다", async () => {
  const source = await readChapterSource();
  const ids = new Set(readChapterHeads(source).map((head) => head.id));
  const links = [...source.matchAll(/\{ch:([0-9A-Z]+)\|([^}]+)\}/g)];
  assert.ok(links.length >= 10, "장 바로가기가 거의 없습니다");
  for (const [, id, label] of links) assert.ok(ids.has(id), `{ch:${id}|${label}}가 없는 장을 가리킵니다`);
});

test("삽화 글자·바탕 색 조합은 모두 WCAG AA 대비(4.5:1)를 만족한다", async () => {
  const kit = await read("kit.tsx");
  const block = kit.match(/export const TONES = \{([\s\S]*?)\} as const;/);
  assert.ok(block, "kit.tsx에서 TONES를 찾지 못했습니다");
  const tones = [...block[1].matchAll(/(\w+):\s*\{\s*fg:\s*"(#[0-9A-Fa-f]{6})",\s*bg:\s*"(#[0-9A-Fa-f]{6})"\s*\}/g)];
  assert.ok(tones.length >= 10, "TONES 항목을 충분히 읽지 못했습니다");
  for (const [, name, fg, bg] of tones) {
    const ratio = contrast(fg, bg);
    assert.ok(ratio >= 4.5, `TONES.${name}(${fg} on ${bg}) 대비가 ${ratio.toFixed(2)}:1 로 4.5:1에 못 미칩니다`);
  }
});

test("삽화 컴포넌트는 SVG에 role=img·제목·설명을 달고 그림 설명을 figcaption에 둔다", async () => {
  const source = withoutComments(await read("Figure.tsx"));
  assert.match(source, /<figure[^>]*className="rb-fig"/);
  assert.match(source, /role="img"/);
  assert.match(source, /aria-labelledby=/);
  assert.match(source, /<title\b/);
  assert.match(source, /<desc\b/);
  assert.match(source, /<figcaption\b/);
});

test("룰북 본문은 지연 로드된다: 앱 쪽 코드는 Rulebook을 정적으로 import하지 않는다", async () => {
  const [app, loader] = await Promise.all([readApp("GayageumApp.tsx"), readApp("RulebookLoader.tsx")]);
  for (const [name, source] of [["GayageumApp.tsx", app], ["RulebookLoader.tsx", loader]]) {
    const code = withoutComments(source);
    assert.doesNotMatch(code, /import\s+(?!type\b)[^;]*from\s+["']\.\/rulebook\//, `${name}이 룰북 모듈을 정적으로 import합니다`);
    assert.doesNotMatch(code, /from\s+["']\.\/rulebook\/(?:figs-|kit|mock|registry|chapters)/, `${name}이 삽화·본문 모듈을 직접 가져옵니다`);
  }
  assert.match(withoutComments(loader), /import\(\s*["']\.\/rulebook\/Rulebook["']\s*\)/, "RulebookLoader.tsx가 동적 import로 룰북을 불러와야 합니다");
});

test("머리줄 룰북 단추: 접근 가능한 이름이 있고 화면을 가리키는 맥락 링크가 있다", async () => {
  const app = withoutComments(await readApp("GayageumApp.tsx"));
  assert.match(app, /className="icon-button book-button"[^>]*aria-label="룰북 열기"/, "머리줄에 aria-label=룰북 열기 단추가 있어야 합니다");
  assert.match(app, /openRulebook\("3"\)/, "손가락 안내 시트에서 룰북 3장으로 연결돼야 합니다");
  assert.match(app, /openRulebook\("4"\)/, "자세히 보기 시트에서 룰북 4장으로 연결돼야 합니다");
  assert.match(app, /openRulebook\("7"\)/, "음계 시트에서 룰북 7장으로 연결돼야 합니다");
  assert.match(app, /openRulebook\("1"\)/, "도움말에서 룰북 1장으로 연결돼야 합니다");
});

test("룰북 스타일: 머리줄이 좁아지면 글자를 줄이고, 본문 영역이 시트 안에서 스크롤된다", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.sheet-book\s*\{[^}]*flex-direction:\s*column/, ".sheet-book은 세로 flex여야 합니다");
  assert.match(css, /\.rb-scroll\s*\{[^}]*overflow:\s*auto/, ".rb-scroll이 스크롤돼야 합니다");
  assert.match(css, /@media \(max-width: 379px\)\s*\{[^}]*\.book-label\s*\{\s*display:\s*none/, "좁은 폭에서는 ‘룰북’ 글자를 숨겨 머리줄이 넘치지 않게 합니다");
  assert.match(css, /@media \(max-width: 351px\)\s*\{[^}]*\.badge-dot\s*\{\s*display:\s*none/, "아주 좁은 폭에서는 十二 배지를 숨깁니다");
  assert.match(css, /\.rb-fig-svg\s*\{[^}]*width:\s*100%/, "삽화 SVG는 칸 너비에 맞게 늘어나야 합니다");
});

test("서비스 워커: 룰북을 넣으면서 캐시 이름을 올렸다(이전 셸을 계속 쓰지 않도록)", async () => {
  const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  const match = sw.match(/const CACHE = `\$\{CACHE_PREFIX\}(\d{8})-(\d+)`;/);
  assert.ok(match, "sw.js의 CACHE 이름 형식을 읽지 못했습니다");
  assert.ok(Number(match[1]) >= 20261212, `캐시 이름이 ${match[1]}-${match[2]} 입니다. 룰북 배포 이후 날짜로 올려야 새 셸이 설치됩니다`);
});

test("빌드 결과: 서버 렌더 HTML엔 단추만 있고 룰북 본문은 별도 청크로 분리된다", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("rulebook", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /class="icon-button book-button" aria-label="룰북 열기"/, "서버 HTML에 머리줄 룰북 단추가 있어야 합니다");
  assert.ok(!html.includes("rb-root"), "룰북 본문(rb-root)이 첫 HTML에 들어 있습니다");

  const heads = readChapterHeads(await readChapterSource());
  const sentinel = heads.find((head) => head.id === "1")?.title;
  assert.ok(sentinel, "1장 제목을 읽지 못했습니다");
  assert.ok(!html.includes(sentinel), "1장 본문이 첫 HTML에 들어 있습니다");

  const assetsDir = new URL("../dist/client/assets/", import.meta.url);
  const referenced = new Set([...html.matchAll(/(?:src|href)=["']\/assets\/([^"']+\.js)["']/g)].map((match) => match[1]));
  assert.ok(referenced.size >= 3, "첫 HTML이 참조하는 JS 청크를 찾지 못했습니다");
  for (const name of referenced) {
    const code = await readFile(new URL(name, assetsDir), "utf8");
    assert.ok(!code.includes(sentinel), `첫 화면 청크 ${name}에 룰북 본문이 섞여 있습니다`);
  }
  const lazy = [];
  for (const name of (await readdir(assetsDir)).filter((file) => file.endsWith(".js") && !referenced.has(file))) {
    if ((await readFile(new URL(name, assetsDir), "utf8")).includes(sentinel)) lazy.push(name);
  }
  assert.equal(lazy.length, 1, `룰북 본문은 별도 청크 하나에만 있어야 합니다(찾은 청크: ${lazy.join(", ") || "없음"})`);
  assert.match(lazy[0], /^Rulebook-/);
});
