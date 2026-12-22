import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import * as THREE from "three";

import { STRING_DATA, X0, X_HYP, axOf, yOf } from "../app/data.ts";
import {
  CLOSEUP_ANGLES,
  CLOSEUP_ANGLE_LABEL,
  CLOSEUP_STACK_QUERY,
  TURN_LIMIT,
  clampTurn,
  closeupField,
  closeupLift,
  nextAngle,
  placeLabels,
  pressDepth,
  readChoice,
  shotFor,
  stringRadius,
  stringUnder,
  vibrationShape,
} from "../app/gayageum/closeupView.ts";
import { DETAIL_SHEET, SKIN_ANCHORS, buildSkinLut, createSkinKit } from "../app/gayageum/skinMaterial.ts";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const detailUrl = new URL("../public/models/gayageum_hands_detail.webp", import.meta.url);
const FINGERS = ["모지", "식지", "장지"];

function withoutComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

/** WebP 머리말에서 그림 크기를 읽는다(손실 VP8 또는 VP8X). */
function webpSize(bytes) {
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  assert.equal(kind, "VP8 ", "주름 맵은 손실 WebP여야 합니다");
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

test("피부 재질이 고쳐 쓰는 셰이더 글자가 설치된 three에 그대로 있다", () => {
  assert.ok(SKIN_ANCHORS.length >= 8);
  for (const { chunk, find } of SKIN_ANCHORS) {
    const source = THREE.ShaderChunk[chunk];
    assert.ok(source, `three에 셰이더 조각 ${chunk}이(가) 없습니다`);
    assert.equal(source.split(find).length - 1, 1, `${chunk}에서 "${find.slice(0, 60)}"을(를) 한 번 찾아야 합니다. three를 올렸다면 skinMaterial.ts를 함께 고쳐야 합니다`);
  }
});

test("피부 재질을 만들고 셰이더를 고쳐 쓰는 과정이 던지지 않는다", () => {
  const kit = createSkinKit(THREE, 0.75);
  const arm = { z: { value: 0 }, fade: { value: new THREE.Vector2(0.003, 0.02) } };
  const material = kit.make(new THREE.MeshStandardMaterial(), arm);
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader);
  for (const part of ["skinDiffuse(", "skinDetail(", "uSkinLut", "gNail", "uArmFade"]) {
    assert.ok(shader.fragmentShader.includes(part), `고친 셰이더에 ${part}이(가) 필요합니다`);
  }
  assert.equal(shader.uniforms.uArmRootZ, arm.z, "팔뚝 위치는 전체 보기와 같은 값을 함께 써야 합니다");
  assert.equal(shader.uniforms.uDetailOn.value, 0, "주름 맵을 받기 전에는 꺼져 있어야 합니다");
  const texture = new THREE.Texture();
  kit.setDetail(texture);
  assert.equal(shader.uniforms.uDetailOn.value, 1);
  assert.equal(shader.uniforms.uDetail.value, texture);
  kit.dispose();
});

test("근접 창의 줄이 고쳐 쓰는 three 셰이더 자리도 그대로 있다", () => {
  const { standard, depth } = THREE.ShaderLib;
  for (const [name, source, parts] of [
    ["standard 정점", standard.vertexShader, ["#include <common>", "#include <begin_vertex>"]],
    ["standard 조각", standard.fragmentShader, ["#include <common>", "#include <color_fragment>"]],
    ["depth 정점", depth.vertexShader, ["#include <common>", "#include <begin_vertex>"]],
  ]) {
    for (const part of parts) assert.ok(source.includes(part), `${name} 셰이더에 ${part}이(가) 필요합니다`);
  }
});

test("피부 산란 표: 밝은 쪽은 거의 1이고, 굽은 곳일수록 붉은빛이 그늘로 번진다", () => {
  const width = 32;
  const height = 8;
  const table = buildSkinLut(width, height, 48);
  assert.ok(table.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.02));
  const at = (ndl, row) => {
    const column = Math.round(((ndl + 1) / 2) * width - 0.5);
    return table.slice((row * width + column) * 3, (row * width + column) * 3 + 3);
  };
  assert.ok(at(0.97, 0)[0] > 0.9, "빛을 정면으로 받는 평평한 곳은 밝아야 합니다");
  const flat = at(-0.12, 0);
  const curved = at(-0.12, height - 1);
  assert.ok(curved[0] > flat[0] + 0.01, "손가락처럼 굽은 곳은 그늘 경계 너머까지 빛이 번져야 합니다");
  assert.ok(curved[0] > curved[1] * 2 && curved[1] >= curved[2], "번지는 빛은 붉은색이 가장 많아야 합니다");
});

test("주름 맵의 크기·자리는 만드는 스크립트와 셰이더가 같은 값을 쓴다", async () => {
  const [bytes, script, handsSource] = await Promise.all([readFile(detailUrl), read("../tools/hands-detail/make_detail.py"), read("../app/gayageum/hands3d.ts")]);
  assert.deepEqual(webpSize(bytes), [DETAIL_SHEET.width, DETAIL_SHEET.height]);
  assert.ok(bytes.length < 700 * 1024, `주름 맵은 가벼워야 합니다(지금 ${Math.round(bytes.length / 1024)} KB)`);
  assert.equal(DETAIL_SHEET.width, DETAIL_SHEET.fingers[2]);
  assert.equal(DETAIL_SHEET.height, 2 * (DETAIL_SHEET.fingers[3] + DETAIL_SHEET.thumb[3]), "위쪽 절반은 가로 기울기, 아래쪽 절반은 세로 기울기입니다");
  for (const [x, y, w, h] of [DETAIL_SHEET.fingers, DETAIL_SHEET.thumb]) assert.ok(x + w <= DETAIL_SHEET.size && y + h <= DETAIL_SHEET.size);
  const tuple = (name) => script.match(new RegExp(`^${name} = \\(([^)]+)\\)`, "m"))?.[1].split(",").map(Number);
  assert.deepEqual(tuple("A"), [...DETAIL_SHEET.fingers]);
  assert.deepEqual(tuple("B"), [...DETAIL_SHEET.thumb]);
  assert.equal(Number(script.match(/^SPAN = ([\d.]+)/m)?.[1]), DETAIL_SHEET.span);
  assert.match(handsSource, /DEFAULT_DETAIL_URL = "\/models\/gayageum_hands_detail\.webp"/);
});

test("GLB에 근접 창이 쓰는 왼손·마디 노드가 있다", async () => {
  const bytes = await readFile(new URL("../public/models/gayageum_hands_web.glb", import.meta.url));
  const nodes = new Set(JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12))).nodes.map((node) => node.name));
  const source = await read("../app/gayageum/hands3d.ts");
  const block = source.slice(source.indexOf("const CLOSEUP_LABEL_NODES"), source.indexOf("const CLOSEUP_LABEL_KEYS"));
  const names = [...block.matchAll(/"([RL]_[A-Za-z]+_[A-Za-z]+)"/g)].map((match) => match[1]);
  assert.equal(names.length, 14);
  for (const name of [...names, "L_Index_Pad", "L_Middle_Pad", "L_Ring_Pad"]) assert.ok(nodes.has(name), `GLB에 노드 ${name}이(가) 필요합니다`);
});

test("시점: 모든 손·방향이 줄보다 위에서 보고, 돌려도 한계를 넘지 않는다", () => {
  assert.deepEqual([...CLOSEUP_ANGLES], ["front", "side", "player"]);
  assert.equal(nextAngle(nextAngle(nextAngle("front"))), "front");
  for (const angle of CLOSEUP_ANGLES) {
    assert.ok(CLOSEUP_ANGLE_LABEL[angle]);
    for (const side of ["left", "right"]) {
      for (const finger of FINGERS) {
        const shot = shotFor(side, angle, finger);
        assert.ok(shot.el >= TURN_LIMIT.minEl && shot.el <= TURN_LIMIT.maxEl);
        for (const [yaw, pitch] of [[999, 999], [-999, -999], [0, 0]]) {
          const turn = clampTurn(shot, yaw, pitch);
          assert.ok(Math.abs(turn.yaw) <= TURN_LIMIT.yaw);
          assert.ok(shot.el + turn.pitch >= TURN_LIMIT.minEl && shot.el + turn.pitch <= TURN_LIMIT.maxEl);
        }
      }
    }
  }
  // 정해진 시점은 돌려 보기를 하지 않은 상태에서 그대로 유지된다.
  assert.deepEqual(clampTurn(shotFor("right", "front", "식지"), 0, 0), { yaw: 0, pitch: 0 });
});

test("저장된 선택: 없거나 깨진 값은 기본값으로 읽는다", () => {
  const fresh = { open: null, side: "right", angle: "front" };
  for (const value of [null, undefined, "x", 3, [], {}, { open: "yes", side: "up", angle: "top" }]) assert.deepEqual(readChoice(value), fresh);
  const saved = { open: false, side: "left", angle: "player" };
  assert.deepEqual(readChoice(saved), saved);
  assert.deepEqual(readChoice({ open: true, angle: "side", extra: 1 }), { open: true, side: "right", angle: "side" });
});

test("창 크기가 달라도 손가락은 알아볼 만한 크기로 보인다", () => {
  const fingerMm = 13; // 손 배율 0.75에서 손가락 마디의 폭
  for (const [width, height] of [[320, 235], [366, 270], [222, 326], [406, 339], [447, 403], [626, 683]]) {
    const field = closeupField(width, height);
    const px = (fingerMm / field) * height;
    assert.ok(px >= 30, `${width}×${height}: 손가락 폭이 ${px.toFixed(0)} px로 너무 작습니다`);
    assert.ok((field * width) / height >= 85, `${width}×${height}: 가로로 85 mm보다 좁게 담으면 손가락이 잘립니다`);
  }
  // 높이 750 px 화면의 얕은 창에서만 손끝을 올려 이름표 자리를 만든다.
  assert.equal(closeupLift(270), 0);
  assert.ok(closeupLift(176) > 4 && closeupLift(100) <= 7);
});

test("줄: 굵기 순서, 떨리는 구간, 눌린 모양이 악기와 맞는다", () => {
  for (let n = 1; n < 12; n += 1) assert.ok(stringRadius(n) > stringRadius(n + 1), "1현이 가장 굵고 12현이 가장 가늘어야 합니다");
  for (const { n } of STRING_DATA) {
    const middle = (axOf(n) + X_HYP) / 2;
    assert.ok(Math.abs(vibrationShape(n, middle) - 1) < 1e-9);
    assert.equal(vibrationShape(n, axOf(n)), 0, "안족에서는 떨리지 않습니다");
    assert.equal(vibrationShape(n, X_HYP), 0, "현침에서는 떨리지 않습니다");
    assert.equal(vibrationShape(n, axOf(n) - 40), 0, "안족 왼쪽(왼손 자리)은 떨리지 않습니다");
    assert.equal(stringUnder(yOf(n)), n);
    assert.equal(stringUnder(yOf(n) + 9.8), null, "줄과 줄 사이는 어느 줄도 아닙니다");
  }
  const pads = [{ x: 340, depth: 4 }, { x: 355, depth: 5 }, { x: 370, depth: 4 }];
  assert.ok(Math.abs(pressDepth(6, 355, pads) - 5) < 1e-9, "누른 자리에서 누른 만큼 내려갑니다");
  assert.equal(pressDepth(6, X0, pads), 0);
  assert.equal(pressDepth(6, axOf(6), pads), 0, "안족에서는 내려가지 않습니다");
  assert.ok(pressDepth(6, 300, pads) > 0 && pressDepth(6, 300, pads) < 5);
  assert.equal(pressDepth(6, 355, [{ x: 355, depth: 0 }]), 0);
});

test("이름표: 서로·단추·손끝과 겹치지 않고 창 밖으로 나가지 않는다", () => {
  const bounds = { w: 366, h: 270 };
  const buttons = [{ x: 8, y: 8, w: 85, h: 32 }, { x: 254, y: 8, w: 104, h: 32 }, { x: 282, y: 230, w: 76, h: 32 }];
  const tip = (key, x, y, main = false, hitX = x, hitY = y) => ({ key, x, y, hitX, hitY, down: 1, w: main ? 104 : 48, h: 22, main });
  const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const requests = [tip("a", 100, 196), tip("b", 188, 190, true, 192, 205), tip("c", 352, 140)];
  const spots = placeLabels(requests, bounds, buttons);
  assert.deepEqual(spots.map((spot) => spot.key), ["a", "b", "c"], "순서는 그대로 돌려줍니다");
  const boxes = spots.filter((spot) => spot.visible).map((spot) => ({ ...spot, ...requests.find((r) => r.key === spot.key), x: spot.x, y: spot.y }));
  assert.equal(boxes.length, 3);
  for (const box of boxes) {
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.w <= bounds.w && box.y + box.h <= bounds.h);
    for (const button of buttons) assert.ok(!meets(box, button), `${box.key}이(가) 단추를 가립니다`);
    for (const other of boxes) if (other.key !== box.key) assert.ok(!meets(box, other), `${box.key}와(과) ${other.key}이(가) 겹칩니다`);
  }
  assert.ok(boxes.find((box) => box.key === "b").y > 205, "뜯는 손가락의 이름표는 줄에 닿는 자리보다 아래에 놓입니다");

  // 세 손끝이 한곳에 몰리면 쓰는 손가락의 이름표는 남고, 자리가 없는 이름표만 숨는다.
  const crowded = placeLabels([tip("a", 60, 40), tip("b", 62, 40, true), tip("c", 64, 40)], { w: 120, h: 60 });
  assert.equal(crowded[1].visible, true);
  assert.ok(crowded.some((spot) => !spot.visible));
  // 창 밖에 있는 손끝에는 이름표를 붙이지 않는다.
  assert.equal(placeLabels([tip("a", 600, 40)], bounds)[0].visible, false);
});

test("CSS와 코드가 같은 화면 조건을 쓰고, 3D가 없으면 단추와 창이 보이지 않는다", async () => {
  const css = withoutComments(await read("../app/globals.css")).replace(/\s+/g, " ");
  assert.ok(css.includes(`@media ${CLOSEUP_STACK_QUERY} { .stage-canvas[data-hands="3d"][data-closeup="open"] {`), "globals.css의 '아래' 배치 조건이 CLOSEUP_STACK_QUERY와 같아야 합니다");
  assert.match(css, /\.closeup-open, \.closeup \{ display: none; \}/);
  for (const rule of css.matchAll(/([^{}]+)\{[^{}]*display: (?:block|grid)[^{}]*\}/g)) {
    if (/\.closeup(?:-open)?\s*$/.test(rule[1].trim())) assert.match(rule[1], /\[data-hands="3d"\]/, `${rule[1].trim()}은 3D 손이 있을 때만 보여야 합니다`);
  }
});

test("근접 보기는 렌더러·rAF를 새로 만들지 않고 three를 정적으로 가져오지 않는다", async () => {
  const names = ["closeup3d.ts", "closeupView.ts", "skinMaterial.ts", "CloseupPanel.tsx"];
  const sources = await Promise.all(names.map((name) => read(`../app/gayageum/${name}`)));
  names.forEach((name, i) => {
    const source = withoutComments(sources[i]);
    assert.doesNotMatch(source, /^\s*import\s+(?!type\b)[^;]*?from\s*["']three(?:\/[^"']*)?["']/m, `${name}은 three를 타입으로만 가져와야 합니다`);
    assert.doesNotMatch(source, /WebGLRenderer\s*\(|requestAnimationFrame\s*\(|setAnimationLoop\s*\(|setInterval\s*\(/, `${name}이 별도 렌더러나 반복을 만들면 안 됩니다`);
  });
  const panel = withoutComments(sources[3]);
  assert.doesNotMatch(panel, /^\s*import\s+(?!type\b)[^;]*from\s*["']\.\/(?:hands3d|closeup3d|skinMaterial)["']/m, "화면 쪽 코드가 3D 코드를 먼저 끌고 오면 안 됩니다");
  const hands = withoutComments(await read("../app/gayageum/hands3d.ts"));
  assert.equal(hands.match(/new THREE\.WebGLRenderer\(/g)?.length, 1);
});

test("SSR HTML은 닫힌 상태로 시작하고 여는 단추만 담는다", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `closeup-${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  assert.match(html, /\bdata-closeup=["']closed["']/);
  assert.match(html, /<button\b(?=[^>]*\bid=["']closeup-open["'])(?=[^>]*\baria-label=["']근접 보기 열기["'])[^>]*>/);
  assert.doesNotMatch(html, /\bid=["']closeup["']/);
});
