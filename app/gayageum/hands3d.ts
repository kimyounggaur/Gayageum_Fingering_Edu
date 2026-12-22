import type {
  AnimationAction,
  AnimationClip,
  Material,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  Scene,
  SkinnedMesh,
  Texture,
  WebGLRenderer,
} from "three";

import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

import type { Finger } from "../data";
import { createCloseup, type Closeup } from "./closeup3d";
import type { CloseupState } from "./closeupView";
import { RIGHT_FINGERS, LEFT_PRESS_FINGERS } from "./handGeometry";

/**
 * 가야금 손 3D 레이어.
 *
 * - SVG 무대(1 단위 ≈ 1 mm) 위에 투명 WebGL 캔버스를 겹치고, 위에서 내려다보는
 *   직교 카메라를 SVG viewBox(xMidYMid meet)와 같은 변환으로 맞춘다.
 *   svg x ↔ glTF x, svg y ↔ glTF z(아래쪽 = 연주자 쪽 = +z), 1 단위 = 1 mm.
 * - 손 모양·손가락 동작은 GLB의 클립(R_*_Pluck, L_Press, L_Yoseong)이 맡고,
 *   시간은 runtime.ts의 단일 rAF가 넘겨 주는 값(절대 시각)으로만 흐른다.
 *   AnimationMixer는 자세를 계산하는 용도로만 쓰며(update(0) + action.time 지정)
 *   자체 시계를 갖지 않는다.
 * - 근접 보기(closeup3d.ts)를 열면 같은 캔버스의 다른 자리에 두 번째 시점을 이어서 그린다.
 *   손 메시·뼈대·렌더러를 함께 쓰므로 모델을 다시 받거나 컨텍스트를 하나 더 만들지 않는다.
 */

export type HandSide = "left" | "right";
export type HandPoint = { x: number; y: number };
export type LabelKey = "right-sikji" | "right-jangji" | "right-moji" | "left-press" | "left-moji";
export type CloseupLabelKey = "right-sikji" | "right-jangji" | "right-moji" | "left-sikji" | "left-jangji" | "left-mumyeong" | "left-moji";
/** 근접 창 왼쪽 위 기준 px. hit = 줄에 닿는 순간의 손끝, down = 손가락이 화면에서 뻗은 방향(+1 아래쪽, -1 위쪽). */
export type CloseupLabelPoint = { key: CloseupLabelKey; x: number; y: number; hitX: number; hitY: number; down: 1 | -1 };
export type CloseupStatus = "loading" | "ready" | "failed";

export type Hands3DOptions = {
  canvas: HTMLCanvasElement;
  modelUrl?: string;
  handScale?: number;
  /** 전체 보기를 그릴 자리(없으면 캔버스를 담은 칸 전체). 숨겨져 있으면 전체 보기는 그리지 않는다. */
  stage?: Element | null;
  /** 근접 창 자리. 열려 있을 때만 요소가 있다. */
  closeupHost?: () => Element | null;
  /** 근접 창용 마디 주름 맵. null이면 받지 않는다(데이터 절약 모드). */
  detailUrl?: string | null;
  /** 느린 기기에서 해상도를 스스로 낮춘다(기본 켬). */
  adaptive?: boolean;
  onContextChange?: (available: boolean) => void;
  onCloseupStatus?: (status: CloseupStatus) => void;
};

export type Hands3D = {
  /** SVG viewBox 변화(카메라 이동·줌)를 따라간다. */
  setViewBox(box: readonly number[]): void;
  /** runtime.ts가 손 그룹에 쓰는 translate와 같은 값을 그대로 받는다. */
  setRoot(side: HandSide, point: HandPoint): void;
  /** 이번 뜯기에 쓸 손가락의 지문면이 줄 위에 오도록 오른손 기준점을 옮긴다. */
  anchorRight(finger: Finger, startAt: number, duration: number): void;
  /** startAt = 클립 0 s 시각(접촉은 startAt + 100 ms). */
  pluckRight(finger: Finger, startAt: number): void;
  releaseRight(at: number, duration: number): void;
  pressLeft(startAt: number): void;
  yoseongLeft(startAt: number): void;
  settleYoseong(at: number): void;
  releaseLeft(at: number, duration: number): void;
  /** 모션 감소: 클립 없이 눌린 자세(또는 대기 자세)로 바로 둔다. */
  holdLeft(on: boolean): void;
  reset(): void;
  /** 한 프레임을 그린다. 움직임이 더 남았으면 true(다음 프레임 필요). */
  render(frameAt: number): boolean;
  /** 엔진이 멈춰 있을 때 한 프레임을 요청하는 콜백(runtime의 requestFrame). */
  setInvalidate(callback: () => void): void;
  /** 손 이름표 위치 갱신 콜백(SVG transform 속성으로 반영). */
  setLabelSink(sink: ((key: LabelKey, x: number, y: number) => void) | null): void;
  /** 줄 하나의 진동 폭(무대 베지에 조절점과 같은 값)과 강조. 근접 창의 줄이 같은 순간에 같이 떨린다. */
  setString(n: number, amplitude: number): void;
  setStringOn(n: number, on: boolean): void;
  /** 근접 창을 열고 닫거나, 볼 손·보는 방향을 바꾼다. 창의 요소가 화면에 놓인 뒤에 부른다. */
  setCloseup(state: CloseupState): void;
  /** 근접 창을 끌어 돌린다(도). resetCloseupTurn은 정해진 방향으로 되돌린다. */
  turnCloseup(yaw: number, pitch: number): void;
  resetCloseupTurn(): void;
  setCloseupLabelSink(sink: ((points: CloseupLabelPoint[]) => void) | null): void;
  /** 검사용: 장면 객체에 직접 접근(?debug=hands에서만 window로 노출된다). */
  readonly debug: { scene: Scene; camera: OrthographicCamera; renderer: WebGLRenderer; rig: Record<HandSide, Object3D>; closeup: () => Closeup | null };
  dispose(): void;
};

const MM = 0.001;
const DEFAULT_MODEL_URL = "/models/gayageum_hands_web.glb";
const DEFAULT_DETAIL_URL = "/models/gayageum_hands_detail.webp";
export const DEFAULT_HAND_SCALE = 0.75;
const CROSSFADE_MS = 40;
const YOSEONG_CYCLES = 3;

const PLUCK_CLIPS: Record<Finger, string> = {
  식지: "R_Sikji_Pluck",
  장지: "R_Jangji_Pluck",
  모지: "R_Moji_Pluck",
};

// 접촉 순간(클립 0.1 s)의 지문면 위치. 리그 루트 기준, mm, 손 배율 1.
// z는 연주자 쪽이 +. c = 줄 중심이 지문면에서 연주자 쪽(+z)으로 떨어진 거리(줄 반지름 0.9 mm).
const RIGHT_PAD: Record<Finger, { x: number; z: number; c: number }> = {
  식지: { x: -29.96, z: -114.83, c: 0.97 },
  장지: { x: -6.89, z: -130.05, c: 0.97 },
  모지: { x: -62.75, z: -70.26, c: -1 },
};
// 왼손 세 손가락 지문면(식지·장지·무명지)의 가운데. 세 점은 z가 같다.
const LEFT_PAD = { x: 7.03, z: -130.64, c: 0.25 };
// 지문면 높이가 0(줄 윗면)이 되는 리그 높이(mm, 배율 1).
const RIG_HEIGHT = { right: 58.36, left: 54.06 };
// 팔뚝은 손목 뒤쪽으로 갈수록 투명하게 사라지게 한다(리그 루트 기준 z, mm, 배율 1).
const ARM_FADE = [4, 30] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const LABEL_REFS: Record<LabelKey, readonly [number, number]> = {
  "right-sikji": RIGHT_FINGERS.식지.tip,
  "right-jangji": RIGHT_FINGERS.장지.tip,
  "right-moji": RIGHT_FINGERS.모지.tip,
  "left-press": [LEFT_PRESS_FINGERS[0].tipX, 257.5],
  "left-moji": [490, 299],
};
const LABEL_TIP_NODES: Record<LabelKey, string> = {
  "right-sikji": "R_Index_Tip",
  "right-jangji": "R_Middle_Tip",
  "right-moji": "R_Thumb_Tip",
  "left-press": "L_Ring_Tip",
  "left-moji": "L_Thumb_Tip",
};
const LABEL_KEYS = Object.keys(LABEL_REFS) as LabelKey[];
// 근접 창 이름표: [손끝 노드, 손가락이 뻗은 방향을 재는 마디 노드]
const CLOSEUP_LABEL_NODES: Record<CloseupLabelKey, readonly [string, string]> = {
  "right-sikji": ["R_Index_Tip", "R_Index_Mid"],
  "right-jangji": ["R_Middle_Tip", "R_Middle_Mid"],
  "right-moji": ["R_Thumb_Tip", "R_Thumb_Prox"],
  "left-sikji": ["L_Index_Tip", "L_Index_Mid"],
  "left-jangji": ["L_Middle_Tip", "L_Middle_Mid"],
  "left-mumyeong": ["L_Ring_Tip", "L_Ring_Mid"],
  "left-moji": ["L_Thumb_Tip", "L_Thumb_Prox"],
};
const CLOSEUP_LABEL_KEYS = Object.keys(CLOSEUP_LABEL_NODES) as CloseupLabelKey[];
// 접촉 순간(클립 0.1초)의 손끝 끝점. 리그 루트 기준, mm, 손 배율 1.
const CLOSEUP_HIT: Partial<Record<CloseupLabelKey, readonly [number, number, number]>> = {
  "right-sikji": [-31.2, -3.5, -122.5],
  "right-jangji": [-7.2, -2.9, -138.3],
  "right-moji": [-72.5, 1.3, -69.1],
};
// 왼손 세 손가락은 줄 위에서 쉬다가 요성 때 이만큼까지 내려간다(mm, 손 배율 1).
const CLOSEUP_LEFT_SINK = 11.3;
// 손이 맨 위 줄로 올라가도 이름표가 부위 이름표(안족·현침, 글줄 y≈113)를 덮지 않게 하는 아래 한계(손끝 기준선, SVG y).
const LABEL_MIN_Y = 131;

type Rect = { x: number; y: number; w: number; h: number };

// 화면 배율의 위 한계. 이어 그리는 프레임이 초당 30장에 못 미치면 한 단계씩 낮춘다.
// 절전 모드가 30장으로 묶어 두는 기기(33 ms)까지 낮추지 않도록 40 ms를 기준으로 삼는다.
const PIXEL_RATIOS = [2, 1.5, 1.1] as const;
const SLOW_FRAME_MS = 40;
// 0.9초어치를 모아 판단한다. 아주 느린 기기에서는 여섯 장만 모이면 바로 낮춘다.
const PACE_WINDOW_MS = 900;
const PACE_MIN_FRAMES = 6;

type RightLayer = {
  action: AnimationAction;
  durationMs: number;
  startAt: number;
  fadeInMs: number;
  fadeOutAt: number | null;
  fadeOutMs: number;
};

export async function createHands3D(options: Hands3DOptions): Promise<Hands3D> {
  const { canvas } = options;
  const handScale = options.handScale ?? DEFAULT_HAND_SCALE;

  const [THREE, { GLTFLoader }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
  ]);

  // WebGL을 못 쓰는 기기는 여기서 던져 3D 모델을 내려받기 전에 2D로 남는다.
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  let gltf: GLTF;
  try {
    gltf = await new GLTFLoader().loadAsync(options.modelUrl ?? DEFAULT_MODEL_URL);
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 3);
  camera.up.set(0, 0, -1);

  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x6b5638, 1.1));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.0015;
  key.shadow.camera.near = 0.1;
  key.shadow.camera.far = 3;
  key.shadow.autoUpdate = false;
  key.shadow.needsUpdate = true;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(0.4, 0.6, -0.2);
  scene.add(fill);

  // 줄·몸통은 SVG에 있으므로 손 그림자만 받을 투명한 바닥을 줄보다 14 mm 아래에 둔다.
  const catcher = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 4),
    new THREE.ShadowMaterial({ color: 0x3f2b15, opacity: 0.2 }),
  );
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = -0.014;
  catcher.receiveShadow = true;
  scene.add(catcher);

  scene.add(gltf.scene);

  const rig = {
    right: gltf.scene.getObjectByName("R_HandRig") as Object3D,
    left: gltf.scene.getObjectByName("L_HandRig") as Object3D,
  };
  if (!rig.right || !rig.left) throw new Error("hand rigs missing in GLB");
  rig.right.scale.setScalar(handScale);
  rig.left.scale.setScalar(handScale);

  // z: 손목(루트)의 월드 z(m), fade: 팔뚝이 투명해지는 구간(m), cut: 그림자에서 팔뚝을 자르는 거리(m, 투명 구간의 중간쯤)
  const armUniforms = {
    right: { z: { value: 0 }, fade: { value: new THREE.Vector2() }, cut: { value: 0 } },
    left: { z: { value: 0 }, fade: { value: new THREE.Vector2() }, cut: { value: 0 } },
  };
  for (const side of ["right", "left"] as const) {
    armUniforms[side].fade.value.set(ARM_FADE[0] * handScale * MM, ARM_FADE[1] * handScale * MM);
    armUniforms[side].cut.value = ((ARM_FADE[0] + ARM_FADE[1]) / 2) * handScale * MM;
  }

  const ownedMaterials: Material[] = [];
  const skinned: { mesh: SkinnedMesh; side: HandSide }[] = [];
  gltf.scene.traverse((object) => {
    const mesh = object as SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const side: HandSide = mesh.name.startsWith("L_") ? "left" : "right";
    const material = (mesh.material as MeshStandardMaterial).clone();
    material.transparent = true;
    const uniforms = armUniforms[side];
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uArmRootZ = uniforms.z;
      shader.uniforms.uArmFade = uniforms.fade;
      // vArmPos = 스킨 변형 후 월드 좌표(m). 팔뚝 끝을 투명하게 하고,
      // 줄 아래로 눌린 지문면은 피부가 눌려 하얘지는 모습으로 보이게 한다(위에서 보면 눌림이 거의 안 보이므로).
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vArmPos;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvArmPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vArmPos;\nuniform float uArmRootZ;\nuniform vec2 uArmFade;")
        .replace(
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
diffuseColor.a *= 1.0 - smoothstep(uArmFade.x, uArmFade.y, vArmPos.z - uArmRootZ);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.88, 0.82), 0.6 * smoothstep(-0.0005, -0.0065, vArmPos.y));`,
        );
    };
    material.customProgramCacheKey = () => "gayageum-arm-fade";
    mesh.material = material;
    ownedMaterials.push(material);
    skinned.push({ mesh, side });

    // 그림자 패스: 투명해진 팔뚝이 바탕 위에 회색 막대 그림자를 남기지 않도록, 같은 지점에서 잘라낸다.
    const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    depthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uArmRootZ = uniforms.z;
      shader.uniforms.uArmCut = uniforms.cut;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vArmZ;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvArmZ = (modelMatrix * vec4(transformed, 1.0)).z;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vArmZ;\nuniform float uArmRootZ;\nuniform float uArmCut;")
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vArmZ - uArmRootZ > uArmCut) discard;");
    };
    depthMaterial.customProgramCacheKey = () => "gayageum-arm-depth";
    mesh.customDepthMaterial = depthMaterial;
    ownedMaterials.push(depthMaterial);
  });

  // ─── 애니메이션 ────────────────────────────────────────────────────────────
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const clips = new Map<string, AnimationClip>(gltf.animations.map((clip) => [clip.name, clip]));
  const makeAction = (name: string, copy = false): AnimationAction => {
    const base = clips.get(name);
    if (!base) throw new Error(`animation clip missing: ${name}`);
    const action = mixer.clipAction(copy ? base.clone() : base);
    action.play();
    action.weight = 0;
    return action;
  };

  const idleRight = makeAction("R_Idle");
  const idleLeft = makeAction("L_Idle");
  const pressAction = makeAction("L_Press");
  const yoseongAction = makeAction("L_Yoseong");
  const pluckSlots: Record<Finger, [AnimationAction, AnimationAction]> = {
    식지: [makeAction(PLUCK_CLIPS.식지), makeAction(PLUCK_CLIPS.식지, true)],
    장지: [makeAction(PLUCK_CLIPS.장지), makeAction(PLUCK_CLIPS.장지, true)],
    모지: [makeAction(PLUCK_CLIPS.모지), makeAction(PLUCK_CLIPS.모지, true)],
  };
  idleRight.weight = 1;
  idleLeft.weight = 1;
  const pressMs = pressAction.getClip().duration * 1000;
  const yoseongCycleMs = yoseongAction.getClip().duration * 1000;

  let rightLayers: RightLayer[] = [];
  let leftHold: { startAt: number } | null = null;
  let leftYoseong: { startAt: number; endAt: number; settleAt: number | null; settleMs: number } | null = null;
  let leftRelease: { at: number; ms: number } | null = null;

  // ─── 좌표 ──────────────────────────────────────────────────────────────────
  function rightAnchor(finger: Finger): HandPoint {
    const geometry = RIGHT_FINGERS[finger];
    const pad = RIGHT_PAD[finger];
    return {
      x: geometry.tip[0] - pad.x * handScale,
      y: geometry.tip[1] + 6 * geometry.direction - pad.z * handScale - pad.c,
    };
  }
  const leftTipCenter = LEFT_PRESS_FINGERS.reduce((sum, finger) => sum + finger.tipX, 0) / LEFT_PRESS_FINGERS.length;
  const leftAnchor: HandPoint = {
    x: leftTipCenter - LEFT_PAD.x * handScale,
    y: 259.2 - LEFT_PAD.c - LEFT_PAD.z * handScale,
  };

  let rootRight: HandPoint = { x: 0, y: 0 };
  let rootLeft: HandPoint = { x: 0, y: 0 };
  let anchorFrom: HandPoint = rightAnchor("식지");
  let anchorTo: HandPoint = anchorFrom;
  let anchorStart = 0;
  let anchorMs = 1;
  let aimFinger: Finger = "식지";

  function anchorAt(t: number): HandPoint {
    const progress = easeOutCubic(clamp((t - anchorStart) / anchorMs, 0, 1));
    return { x: mix(anchorFrom.x, anchorTo.x, progress), y: mix(anchorFrom.y, anchorTo.y, progress) };
  }

  // ─── 화면 ──────────────────────────────────────────────────────────────────
  let viewBox: [number, number, number, number] = [36, 96, 978, 349];
  let width = 1;
  let height = 1;
  let stageRect: Rect | null = null;
  let closeupRect: Rect | null = null;
  let pixelStep = 0;
  let dirty = true;
  let disposed = false;
  let contextLost = false;
  let stringsDirty = false;
  let lastT = 0;
  let invalidate: () => void = () => undefined;
  let labelSink: ((key: LabelKey, x: number, y: number) => void) | null = null;
  const labelOffset = {} as Record<LabelKey, HandPoint>;
  const labelLast = {} as Record<LabelKey, string>;
  let restRoot = { right: { x: 0, y: 0 }, left: { x: 0, y: 0 } };
  let rigAt: Record<HandSide, HandPoint> = { right: { x: 0, y: 0 }, left: { x: 0, y: 0 } };

  // ─── 근접 보기 상태 ─────────────────────────────────────────────────────────
  let closeup: Closeup | null = null;
  let closeupState: CloseupState = { open: false, side: "right", angle: "front" };
  let closeupBuild: Promise<void> | null = null;
  let closeupFailed = false;
  let closeupLabelSink: ((points: CloseupLabelPoint[]) => void) | null = null;
  let closeupLabelLast = "";
  // 손끝·마디의 대기 자세 위치(리그 루트 기준 mm). 손가락이 움직여도 이름표는 떨리지 않게 여기에 붙인다.
  const closeupRest = {} as Record<CloseupLabelKey, { tip: [number, number, number]; knuckle: [number, number, number] }>;
  const stillQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;
  const amplitudes = new Float32Array(12);
  const lit = new Uint8Array(12);

  const lightDirection = new THREE.Vector3(-0.28, 0.85, 0.2).normalize().multiplyScalar(1.4);

  function layout(): void {
    const [vx, vy, vw, vh] = viewBox;
    const wide = stageRect?.w ?? width;
    const tall = stageRect?.h ?? height;
    const pixelsPerUnit = Math.min(wide / vw, tall / vh);
    const halfW = (wide / pixelsPerUnit / 2) * MM;
    const halfH = (tall / pixelsPerUnit / 2) * MM;
    const cx = (vx + vw / 2) * MM;
    const cz = (vy + vh / 2) * MM;
    camera.left = -halfW;
    camera.right = halfW;
    camera.top = halfH;
    camera.bottom = -halfH;
    camera.position.set(cx, 1.2, cz);
    camera.lookAt(cx, 0, cz);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const extent = Math.max(halfW, halfH) * 1.2;
    key.position.set(cx + lightDirection.x, lightDirection.y, cz + lightDirection.z);
    key.target.position.set(cx, 0, cz);
    key.target.updateMatrixWorld();
    key.shadow.camera.left = -extent;
    key.shadow.camera.right = extent;
    key.shadow.camera.top = extent;
    key.shadow.camera.bottom = -extent;
    key.shadow.camera.updateProjectionMatrix();
    catcher.position.x = cx;
    catcher.position.z = cz;
  }

  function resize(): void {
    const host = canvas.parentElement ?? canvas;
    const rect = host.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const place = (element: Element | null | undefined): Rect | null => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return null;
      return { x: box.left - rect.left, y: box.top - rect.top, w: box.width, h: box.height };
    };
    stageRect = options.stage ? place(options.stage) : { x: 0, y: 0, w: width, h: height };
    closeupRect = closeupState.open ? place(options.closeupHost?.()) : null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PIXEL_RATIOS[pixelStep]));
    renderer.setSize(width, height, false);
    layout();
    closeupLabelLast = "";
    dirty = true;
  }

  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
    resize();
    invalidate();
  });
  observer?.observe(canvas.parentElement ?? canvas);

  function onContextLost(event: Event): void {
    event.preventDefault();
    contextLost = true;
    options.onContextChange?.(false);
  }
  function onContextRestored(): void {
    contextLost = false;
    closeup?.restore();
    dirty = true;
    options.onContextChange?.(true);
    invalidate();
  }
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  // ─── 자세 계산 ─────────────────────────────────────────────────────────────
  function layerWeight(layer: RightLayer, t: number): number {
    if (t < layer.startAt) return 0;
    const fadeIn = layer.fadeInMs > 0 ? clamp((t - layer.startAt) / layer.fadeInMs, 0, 1) : 1;
    const fadeOut = layer.fadeOutAt === null ? 1 : 1 - clamp((t - layer.fadeOutAt) / Math.max(1, layer.fadeOutMs), 0, 1);
    return fadeIn * fadeOut;
  }

  function updateRight(t: number): boolean {
    let busy = t < anchorStart + anchorMs;
    let total = 0;
    const alive: RightLayer[] = [];
    for (const layer of rightLayers) {
      const ended = t >= layer.startAt + layer.durationMs;
      const faded = layer.fadeOutAt !== null && t >= layer.fadeOutAt + layer.fadeOutMs;
      if (ended || faded) {
        layer.action.weight = 0;
        continue;
      }
      const weight = layerWeight(layer, t);
      layer.action.time = clamp((t - layer.startAt) / 1000, 0, layer.durationMs / 1000);
      layer.action.weight = weight;
      total += weight;
      alive.push(layer);
      busy = true;
    }
    rightLayers = alive;
    idleRight.weight = Math.max(0, 1 - total);
    idleRight.time = 0;
    return busy;
  }

  function updateLeft(t: number): boolean {
    let busy = false;
    let total = 0;
    let weightPress = 0;
    let weightYoseong = 0;
    let pressTime = 0;
    let yoseongTime = 0;

    if (leftHold) {
      const release = leftRelease ? 1 - clamp((t - leftRelease.at) / Math.max(1, leftRelease.ms), 0, 1) : 1;
      if (leftRelease && release <= 0) {
        leftHold = null;
        leftYoseong = null;
        leftRelease = null;
      } else {
        const started = t >= leftHold.startAt;
        total = started ? release : 0;
        pressTime = clamp((t - leftHold.startAt) / 1000, 0, pressMs / 1000);
        busy = !started || t < leftHold.startAt + pressMs || leftRelease !== null;

        if (leftYoseong) {
          const settle = leftYoseong.settleAt === null
            ? 1
            : 1 - clamp((t - leftYoseong.settleAt) / Math.max(1, leftYoseong.settleMs), 0, 1);
          if (t >= leftYoseong.endAt || settle <= 0) {
            leftYoseong = null;
          } else if (t >= leftYoseong.startAt) {
            yoseongTime = (((t - leftYoseong.startAt) % yoseongCycleMs) / 1000);
            weightYoseong = total * settle;
            weightPress = total * (1 - settle);
            busy = true;
          } else {
            busy = true;
          }
        }
        if (!leftYoseong || t < leftYoseong.startAt) weightPress = total;
      }
    }

    pressAction.time = pressTime;
    pressAction.weight = weightPress;
    yoseongAction.time = yoseongTime;
    yoseongAction.weight = weightYoseong;
    idleLeft.weight = Math.max(0, 1 - total);
    idleLeft.time = 0;
    return busy;
  }

  function placeRigs(t: number): void {
    const anchor = anchorAt(t);
    const right = { x: anchor.x + rootRight.x, y: anchor.y + rootRight.y };
    const left = { x: leftAnchor.x + rootLeft.x, y: leftAnchor.y + rootLeft.y };
    rigAt = { right, left };
    rig.right.position.set(right.x * MM, RIG_HEIGHT.right * handScale * MM, right.y * MM);
    rig.left.position.set(left.x * MM, RIG_HEIGHT.left * handScale * MM, left.y * MM);
    armUniforms.right.z.value = right.y * MM;
    armUniforms.left.z.value = left.y * MM;
    if (labelSink) {
      for (const label of LABEL_KEYS) {
        const side = label.startsWith("left") ? "left" : "right";
        const dx = labelOffset[label].x + (side === "right" ? right.x - restRoot.right.x : left.x - restRoot.left.x);
        const dy = Math.max(
          labelOffset[label].y + (side === "right" ? right.y - restRoot.right.y : left.y - restRoot.left.y),
          LABEL_MIN_Y - LABEL_REFS[label][1],
        );
        const signature = `${dx.toFixed(2)} ${dy.toFixed(2)}`;
        if (labelLast[label] !== signature) {
          labelLast[label] = signature;
          labelSink(label, dx, dy);
        }
      }
    }
  }

  function updatePose(t: number): boolean {
    const busyRight = updateRight(t);
    const busyLeft = updateLeft(t);
    placeRigs(t);
    mixer.update(0);
    return busyRight || busyLeft;
  }

  // 이름표가 처음 놓이는 자리(대기 자세의 3D 손끝 − SVG 손끝)를 한 번 구한다.
  {
    const anchor = anchorAt(0);
    restRoot = {
      right: { x: anchor.x, y: anchor.y },
      left: { x: leftAnchor.x, y: leftAnchor.y },
    };
    updatePose(0);
    scene.updateMatrixWorld(true);
    const world = new THREE.Vector3();
    for (const label of LABEL_KEYS) {
      const node = gltf.scene.getObjectByName(LABEL_TIP_NODES[label]);
      if (!node) {
        labelOffset[label] = { x: 0, y: 0 };
        continue;
      }
      node.getWorldPosition(world);
      labelOffset[label] = {
        x: world.x / MM - LABEL_REFS[label][0],
        y: world.z / MM - LABEL_REFS[label][1],
      };
    }
    const offset = (name: string, root: HandPoint): [number, number, number] => {
      const node = gltf.scene.getObjectByName(name);
      if (!node) return [0, 0, 0];
      node.getWorldPosition(world);
      return [world.x / MM - root.x, world.y / MM, world.z / MM - root.y];
    };
    for (const label of CLOSEUP_LABEL_KEYS) {
      const root = label.startsWith("left") ? restRoot.left : restRoot.right;
      const [tip, knuckle] = CLOSEUP_LABEL_NODES[label];
      closeupRest[label] = { tip: offset(tip, root), knuckle: offset(knuckle, root) };
    }
  }

  resize();

  const leftPads = ["L_Index_Pad", "L_Middle_Pad", "L_Ring_Pad"].map((name) => gltf.scene.getObjectByName(name) ?? null);
  const padAt = leftPads.map(() => new THREE.Vector3());

  /** 캔버스의 한 자리만 골라 그리게 한다(three의 뷰포트는 아래쪽이 0). */
  function focus(rect: Rect): void {
    const bottom = height - rect.y - rect.h;
    renderer.setViewport(rect.x, bottom, rect.w, rect.h);
    renderer.setScissor(rect.x, bottom, rect.w, rect.h);
  }

  function draw(moved: boolean): void {
    if (contextLost) return;
    const showCloseup = closeup !== null && closeupState.open && closeupRect !== null;
    renderer.autoClear = false;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    // 근접 장면의 배경색이 지우기 색으로 남아 있으므로, 무대가 비치도록 매번 투명으로 되돌린다.
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.setScissorTest(true);
    if (stageRect) {
      focus(stageRect);
      // 근접 창의 줄만 떨리는 동안에는 전체 보기의 그림자를 다시 만들지 않는다.
      if (moved) key.shadow.needsUpdate = true;
      renderer.render(scene, camera);
    } else {
      scene.updateMatrixWorld();
    }
    if (showCloseup) {
      focus(closeupRect as Rect);
      (closeup as Closeup).render();
    }
    renderer.setScissorTest(false);
  }

  function updateCloseup(dt: number): boolean {
    if (!closeup || !closeupState.open || !closeupRect) return false;
    const { side, angle } = closeupState;
    const root = rigAt[side];
    if (side === "left" || leftHold) {
      // 지문면 높이는 이번 프레임의 자세에서 읽는다(줄이 손가락을 따라 휜다).
      gltf.scene.updateMatrixWorld();
      leftPads.forEach((node, i) => node?.getWorldPosition(padAt[i]));
      closeup.setLeftPads(padAt);
    } else {
      closeup.setLeftPads([]);
    }
    const moving = closeup.update({
      dt,
      still: stillQuery?.matches ?? false,
      side,
      angle,
      finger: aimFinger,
      root,
      width: closeupRect.w,
      height: closeupRect.h,
    });
    if (closeupLabelSink) {
      const points: CloseupLabelPoint[] = [];
      for (const key of CLOSEUP_LABEL_KEYS) {
        if (!key.startsWith(side)) continue;
        const { tip, knuckle } = closeupRest[key];
        const at = closeup.project((root.x + tip[0]) * MM, tip[1] * MM, (root.y + tip[2]) * MM);
        const from = closeup.project((root.x + knuckle[0]) * MM, knuckle[1] * MM, (root.y + knuckle[2]) * MM);
        const hit = CLOSEUP_HIT[key];
        const sinks = side === "left" && key !== "left-moji";
        const touch = hit
          ? closeup.project((root.x + hit[0] * handScale) * MM, hit[1] * handScale * MM, (root.y + hit[2] * handScale) * MM)
          : sinks
            ? closeup.project((root.x + tip[0]) * MM, (tip[1] - CLOSEUP_LEFT_SINK * handScale) * MM, (root.y + tip[2]) * MM)
            : at;
        const half = (value: number) => Math.round(value * 2) / 2;
        points.push({ key, x: half(at.x), y: half(at.y), hitX: half(touch.x), hitY: half(touch.y), down: at.y >= from.y ? 1 : -1 });
      }
      const signature = points.map((point) => `${point.x} ${point.y} ${point.hitX} ${point.hitY} ${point.down}`).join("|");
      if (signature !== closeupLabelLast) {
        closeupLabelLast = signature;
        closeupLabelSink(points);
      }
    }
    return moving;
  }

  function ensureCloseup(): void {
    if (closeup || closeupBuild || closeupFailed || disposed) return;
    options.onCloseupStatus?.("loading");
    const aim = {
      right: Object.fromEntries(
        (Object.keys(RIGHT_PAD) as Finger[]).map((finger) => [finger, { x: RIGHT_PAD[finger].x * handScale, y: RIGHT_PAD[finger].z * handScale }]),
      ) as Record<Finger, HandPoint>,
      left: { x: LEFT_PAD.x * handScale, y: LEFT_PAD.z * handScale },
    };
    closeupBuild = createCloseup({
      THREE,
      renderer,
      hands: gltf.scene,
      meshes: skinned,
      arm: { right: armUniforms.right, left: armUniforms.left },
      handScale,
      aim,
      detailUrl: options.detailUrl === undefined ? DEFAULT_DETAIL_URL : options.detailUrl,
      invalidate: () => {
        dirty = true;
        invalidate();
      },
    }).then(
      (created) => {
        if (disposed) {
          created.dispose();
          return;
        }
        closeup = created;
        amplitudes.forEach((value, i) => created.setString(i + 1, value));
        lit.forEach((value, i) => created.setStringOn(i + 1, value === 1));
        dirty = true;
        options.onCloseupStatus?.("ready");
        invalidate();
      },
      () => {
        closeupFailed = true;
        options.onCloseupStatus?.("failed");
      },
    );
  }

  // ─── 느린 기기 ──────────────────────────────────────────────────────────────
  let lastFrameAt = -1;
  let drewLast = false;
  let unsettled = false;
  const frameGaps: number[] = [];
  let paceSum = 0;
  function watchPace(gap: number): void {
    if (options.adaptive === false || pixelStep >= PIXEL_RATIOS.length - 1 || gap <= 0 || gap > 2000) return;
    frameGaps.push(gap);
    paceSum += gap;
    if (paceSum < PACE_WINDOW_MS || frameGaps.length < PACE_MIN_FRAMES) return;
    const middle = [...frameGaps].sort((a, b) => a - b)[frameGaps.length >> 1];
    frameGaps.length = 0;
    paceSum = 0;
    if (middle <= SLOW_FRAME_MS) return;
    // 크기를 바꾸고 같은 프레임 안에서 바로 다시 그리므로 깜빡이지 않는다.
    pixelStep += 1;
    resize();
  }

  // ─── 공개 API ──────────────────────────────────────────────────────────────
  const api: Hands3D = {
    debug: { scene, camera, renderer, rig, closeup: () => closeup },
    setViewBox(box) {
      if (box.length !== 4) return;
      viewBox = [box[0], box[1], box[2], box[3]];
      layout();
      dirty = true;
    },
    setRoot(side, point) {
      if (side === "right") rootRight = { x: point.x, y: point.y };
      else rootLeft = { x: point.x, y: point.y };
      dirty = true;
    },
    anchorRight(finger, startAt, duration) {
      anchorFrom = anchorAt(Math.max(lastT, startAt));
      anchorTo = rightAnchor(finger);
      aimFinger = finger;
      anchorStart = startAt;
      anchorMs = Math.max(1, duration);
      dirty = true;
      invalidate();
    },
    pluckRight(finger, startAt) {
      let replaced = false;
      for (const layer of rightLayers) {
        if (layer.fadeOutAt === null) {
          layer.fadeOutAt = startAt;
          layer.fadeOutMs = CROSSFADE_MS;
          replaced = true;
        }
      }
      while (rightLayers.length >= 2) {
        const dropped = rightLayers.shift();
        if (dropped) dropped.action.weight = 0;
      }
      const [first, second] = pluckSlots[finger];
      const action = rightLayers.some((layer) => layer.action === first) ? second : first;
      rightLayers.push({
        action,
        durationMs: action.getClip().duration * 1000,
        startAt,
        fadeInMs: replaced ? CROSSFADE_MS : 0,
        fadeOutAt: null,
        fadeOutMs: 0,
      });
      dirty = true;
      invalidate();
    },
    releaseRight(at, duration) {
      for (const layer of rightLayers) {
        if (layer.fadeOutAt === null) {
          layer.fadeOutAt = at;
          layer.fadeOutMs = Math.max(1, duration);
        }
      }
      dirty = true;
      invalidate();
    },
    pressLeft(startAt) {
      leftHold = { startAt };
      leftYoseong = null;
      leftRelease = null;
      dirty = true;
      invalidate();
    },
    yoseongLeft(startAt) {
      if (!leftHold) leftHold = { startAt: startAt - pressMs };
      leftRelease = null;
      leftYoseong = { startAt, endAt: startAt + yoseongCycleMs * YOSEONG_CYCLES, settleAt: null, settleMs: 60 };
      dirty = true;
      invalidate();
    },
    settleYoseong(at) {
      if (leftYoseong && leftYoseong.settleAt === null) {
        leftYoseong.settleAt = at;
        dirty = true;
        invalidate();
      }
    },
    releaseLeft(at, duration) {
      if (!leftHold) return;
      leftRelease = { at, ms: Math.max(1, duration) };
      dirty = true;
      invalidate();
    },
    holdLeft(on) {
      leftYoseong = null;
      leftRelease = null;
      leftHold = on ? { startAt: -pressMs - 1 } : null;
      dirty = true;
      invalidate();
    },
    reset() {
      for (const layer of rightLayers) layer.action.weight = 0;
      rightLayers = [];
      leftHold = null;
      leftYoseong = null;
      leftRelease = null;
      anchorFrom = anchorTo;
      anchorStart = 0;
      anchorMs = 1;
      dirty = true;
      invalidate();
    },
    render(frameAt) {
      if (disposed) return false;
      const gap = lastFrameAt < 0 ? 0 : frameAt - lastFrameAt;
      lastFrameAt = frameAt;
      lastT = frameAt;
      if (drewLast) watchPace(gap);
      const posing = updatePose(frameAt);
      // 쉬다가 다시 움직이는 첫 장은 쉰 시간이 아니라 한 장만큼만 움직인다.
      const panning = updateCloseup(unsettled ? clamp(gap, 0, 140) : 16);
      // 움직임이 끝난 프레임도 한 번 더 그려 마지막 자세를 남긴다.
      const moved = posing || dirty || unsettled;
      drewLast = moved || panning || stringsDirty;
      if (drewLast) draw(moved);
      unsettled = posing || panning;
      dirty = false;
      stringsDirty = false;
      return unsettled;
    },
    setInvalidate(callback) {
      invalidate = callback;
    },
    setString(n, amplitude) {
      amplitudes[n - 1] = amplitude;
      if (!closeup) return;
      closeup.setString(n, amplitude);
      if (closeupState.open) stringsDirty = true;
    },
    setStringOn(n, on) {
      lit[n - 1] = on ? 1 : 0;
      if (!closeup) return;
      closeup.setStringOn(n, on);
      if (closeupState.open) stringsDirty = true;
    },
    setCloseup(state) {
      const turnedAway = state.side !== closeupState.side || state.angle !== closeupState.angle || !state.open;
      closeupState = { ...state };
      if (turnedAway) closeup?.resetTurn();
      if (state.open) ensureCloseup();
      resize();
      invalidate();
    },
    turnCloseup(yaw, pitch) {
      if (!closeup || !closeupState.open) return;
      closeup.turn(yaw, pitch);
      dirty = true;
      invalidate();
    },
    resetCloseupTurn() {
      closeup?.resetTurn();
      dirty = true;
      invalidate();
    },
    setCloseupLabelSink(sink) {
      closeupLabelSink = sink;
      closeupLabelLast = "";
      dirty = true;
    },
    setLabelSink(sink) {
      labelSink = sink;
      for (const label of LABEL_KEYS) delete labelLast[label];
      dirty = true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      closeup?.dispose();
      closeup = null;
      mixer.stopAllAction();
      mixer.uncacheRoot(gltf.scene);
      const textures = new Set<Texture>();
      gltf.scene.traverse((object) => {
        const mesh = object as SkinnedMesh;
        mesh.geometry?.dispose();
        const source = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        for (const material of source) {
          for (const value of Object.values(material)) {
            if (value && (value as Texture).isTexture) textures.add(value as Texture);
          }
        }
      });
      textures.forEach((texture) => texture.dispose());
      ownedMaterials.forEach((material) => material.dispose());
      catcher.geometry.dispose();
      (catcher.material as Material).dispose();
      // 같은 캔버스에 다시 만들 수 있도록(React Strict Mode 등) 컨텍스트는 잃게 하지 않는다.
      renderer.dispose();
    },
  };

  return api;
}
