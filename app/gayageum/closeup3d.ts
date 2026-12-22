import type {
  BufferGeometry,
  CanvasTexture,
  Material,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  SkinnedMesh,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";

import { STRING_DATA, X0, X1, X_HYP, axOf, yOf, type Finger } from "../data.ts";
import {
  VIBRATION_SCALE,
  clampTurn,
  closeupField,
  closeupLift,
  shotFor,
  stringRadius,
  stringUnder,
  type CloseupAngle,
  type CloseupSide,
} from "./closeupView.ts";
import { createSkinKit, type SkinArmUniforms } from "./skinMaterial.ts";

/**
 * 근접 보기의 3D 장면(줄·안족·현침·울림판·빛·카메라). 손은 전체 보기와 같은 메시·뼈대를 함께 쓴다.
 *
 * - three는 hands3d.ts가 지연 로드해 넘겨 준다(여기서는 타입만 가져온다).
 * - 렌더러·캔버스·rAF도 새로 만들지 않는다. hands3d.ts가 같은 캔버스의 다른 자리에 이어서 그린다.
 * - 좌표는 무대와 같다: SVG 1 단위 = 1 mm = 0.001. 줄 윗면이 y = 0이다.
 */

type Three = typeof import("three");
type Side = CloseupSide;
type Point = { x: number; y: number };

export type CloseupOptions = {
  THREE: Three;
  renderer: WebGLRenderer;
  /** 양손이 들어 있는 GLB 장면(부모는 전체 보기 장면 그대로 둔다). */
  hands: Object3D;
  meshes: readonly { mesh: SkinnedMesh; side: Side }[];
  arm: Record<Side, SkinArmUniforms>;
  handScale: number;
  /** 리그 루트에서 지문면까지(mm, 배율 적용 뒤). 오른손은 손가락마다, 왼손은 세 손가락 가운데. */
  aim: { right: Record<Finger, Point>; left: Point };
  /** 마디 주름 맵 주소. null이면 받지 않는다(데이터 절약 모드). */
  detailUrl: string | null;
  invalidate: () => void;
};

export type CloseupFrame = {
  dt: number;
  /** 모션 감소: 카메라가 미끄러지지 않고 바로 옮겨 간다. */
  still: boolean;
  side: Side;
  angle: CloseupAngle;
  finger: Finger;
  /** 리그 루트의 SVG 좌표(mm) */
  root: Point;
  width: number;
  height: number;
};

export type Closeup = {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** 카메라를 한 걸음 옮긴다. 아직 움직이는 중이면 true. */
  update(frame: CloseupFrame): boolean;
  /** 왼손 지문면의 월드 좌표(m). 줄 아래로 내려간 만큼 줄을 휜다. */
  setLeftPads(pads: readonly { x: number; y: number; z: number }[]): void;
  setString(n: number, amplitude: number): void;
  setStringOn(n: number, on: boolean): void;
  turn(yaw: number, pitch: number): void;
  resetTurn(): void;
  /** 월드 좌표(m)를 창 안의 px로 바꾼다. */
  project(x: number, y: number, z: number): { x: number; y: number };
  /** 손 재질을 바꿔 끼우고 한 장 그린다(뷰포트·시저는 부르는 쪽이 정한다). */
  render(): void;
  /** WebGL 컨텍스트가 되살아난 뒤, 스스로 되살아나지 않는 환경광과 주름 맵을 다시 만든다. */
  restore(): void;
  dispose(): void;
};

const MM = 0.001;
const FOV = 20;
const BOARD = { x0: 148, x1: 1008, z0: 92, z1: 370, arch: 5, bottom: -70, edge: 11 } as const;
const BACKDROP = 0xe6d8bd;
const HOT = 0xb0392c;

/** 줄과 울림판 사이는 현침에서 가장 좁고(10 mm) 왼쪽으로 갈수록 벌어진다. 줄이 y = 0에 있으니 판을 기울인다. */
const boardTilt = (x: number) => -(10 + (X_HYP - x) * 0.03);
/** 가운데가 살짝 부른 정도(mm). */
const boardArch = (z: number) => {
  const t = (z - (BOARD.z0 + BOARD.z1) / 2) / ((BOARD.z1 - BOARD.z0) / 2);
  return -BOARD.arch * t * t;
};
/** 울림판 윗면 높이(mm). */
const boardTop = (x: number, z: number) => boardTilt(x) + boardArch(z);

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function woodTexture(THREE: Three): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  g.fillStyle = "#c99e66";
  g.fillRect(0, 0, 512, 1024);
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // 넓은 나이테 띠 → 가는 결 순서로 겹친다. 위아래가 이어지도록 가장자리의 선은 반대쪽에도 한 번 더 긋는다.
  const line = (y: number, wide: number, style: string, sway: number) => {
    g.strokeStyle = style;
    g.lineWidth = wide;
    for (const shift of [0, 1024, -1024]) {
      if (y + shift < -40 || y + shift > 1064) continue;
      g.beginPath();
      g.moveTo(0, y + shift);
      g.bezierCurveTo(170, y + shift + sway, 342, y + shift - sway, 512, y + shift);
      g.stroke();
    }
  };
  for (let i = 0; i < 46; i += 1) line(random() * 1024, 6 + random() * 18, `rgba(${120 + random() * 40},${76 + random() * 24},36,${0.05 + random() * 0.08})`, random() * 14 - 7);
  for (let i = 0; i < 380; i += 1) line(random() * 1024, 0.6 + random() * 1.7, `rgba(${84 + random() * 46},${52 + random() * 24},24,${0.06 + random() * 0.17})`, random() * 10 - 5);
  for (let i = 0; i < 120; i += 1) line(random() * 1024, 0.6 + random() * 1.4, `rgba(255,232,190,${0.05 + random() * 0.1})`, random() * 10 - 5);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** 명주실을 꼰 무늬(비스듬한 줄). */
function twistTexture(THREE: Three): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const image = g.createImageData(32, 32);
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const wave = 0.5 + 0.5 * Math.cos((2 * Math.PI * ((x + y) % 32)) / 32);
      const shade = 200 + 55 * Math.pow(wave, 0.7);
      image.data.set([shade, shade * 0.985, shade * 0.95, 255], (y * 32 + x) * 4);
    }
  }
  g.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/** 울림판: 단면을 악기 길이로 밀어낸 모양. */
function boardGeometry(THREE: Three): BufferGeometry {
  // 단면은 윗면 가운데를 0으로 두고 그린 뒤, 양 끝(x0, x1)에서 기울기만큼 내린다.
  const profile: [number, number][] = [[BOARD.z0, BOARD.bottom]];
  const corner = (z: number, y: number, from: number, to: number) => {
    for (let i = 0; i <= 6; i += 1) {
      const a = from + ((to - from) * i) / 6;
      profile.push([z + BOARD.edge * Math.cos(a), y + BOARD.edge * Math.sin(a)]);
    }
  };
  corner(BOARD.z0 + BOARD.edge, boardArch(BOARD.z0 + BOARD.edge) - BOARD.edge, Math.PI, Math.PI / 2);
  for (let i = 1; i < 16; i += 1) {
    const z = BOARD.z0 + BOARD.edge + ((BOARD.z1 - BOARD.z0 - 2 * BOARD.edge) * i) / 16;
    profile.push([z, boardArch(z)]);
  }
  corner(BOARD.z1 - BOARD.edge, boardArch(BOARD.z1 - BOARD.edge) - BOARD.edge, Math.PI / 2, 0);
  profile.push([BOARD.z1, BOARD.bottom]);

  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  let along = 0;
  profile.forEach(([z, y], i) => {
    const [pz, py] = profile[Math.max(0, i - 1)];
    const [nz, ny] = profile[Math.min(profile.length - 1, i + 1)];
    if (i > 0) along += Math.hypot(z - pz, y - py);
    const length = Math.hypot(nz - pz, ny - py) || 1;
    // 진행 방향 (dz, dy)의 바깥쪽 법선
    const outward = [-(ny - py) / length, (nz - pz) / length];
    for (const x of [BOARD.x0, BOARD.x1]) {
      position.push(x * MM, (y + boardTilt(x)) * MM, z * MM);
      normal.push(0, outward[1], outward[0]);
      uv.push(x / 300, along / 170);
    }
    if (i > 0) {
      const a = (i - 1) * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

/** 열두 줄을 한 메시로 만든다. aString이 줄 번호(0~11)를 알려 주고, 휨은 셰이더가 만든다. */
function stringGeometry(THREE: Three): BufferGeometry {
  const around = 8;
  const stations: number[] = [X0 - 10];
  for (let x = X0; x < X_HYP; x += 6.5) stations.push(x);
  stations.push(X_HYP, 940.5, X1, 964);
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const which: number[] = [];
  const index: number[] = [];
  for (const datum of STRING_DATA) {
    const radius = stringRadius(datum.n);
    const base = position.length / 3;
    stations.forEach((x, i) => {
      // 현침을 넘은 줄은 좌단으로, 왼쪽 끝은 매듭으로 내려간다.
      const sink = x > 940.5 ? (x - 940.5) * 0.8 : x < X0 ? (X0 - x) * 0.9 : 0;
      for (let k = 0; k <= around; k += 1) {
        const a = (k / around) * Math.PI * 2;
        const cy = Math.cos(a);
        const cz = Math.sin(a);
        position.push(x * MM, (-radius - sink + radius * cy) * MM, (datum.y + radius * cz) * MM);
        normal.push(0, cy, cz);
        uv.push(x / (radius * 5.2), k / around);
        which.push(datum.n - 1);
      }
      if (i > 0) {
        for (let k = 0; k < around; k += 1) {
          const a = base + (i - 1) * (around + 1) + k;
          const b = a + around + 1;
          index.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("aString", new THREE.Float32BufferAttribute(which, 1));
  geometry.setIndex(index);
  return geometry;
}

/** 안족 한 개(무대 그림과 같은 옆모습). 높이 1, 윗점이 y = 0이 되게 만들고 자리마다 높이를 맞춘다. */
function bridgeGeometry(THREE: Three): BufferGeometry {
  const k = 1 / 18;
  const shape = new THREE.Shape();
  shape.moveTo(-10.5, -18 * k);
  shape.bezierCurveTo(-7, -7.5 * k, -4, -1.2 * k, -1.7, 0);
  shape.lineTo(1.7, 0);
  shape.bezierCurveTo(4, -1.2 * k, 7, -7.5 * k, 10.5, -18 * k);
  shape.lineTo(5, -18 * k);
  shape.bezierCurveTo(3, -10.5 * k, -3, -10.5 * k, -5, -18 * k);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 5, curveSegments: 10, bevelEnabled: false });
  geometry.translate(0, 0, -2.5);
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

export async function createCloseup(options: CloseupOptions): Promise<Closeup> {
  const { THREE, renderer, hands, meshes, handScale, aim } = options;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKDROP);
  scene.fog = new THREE.Fog(BACKDROP, 0.3, 0.85);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 2);

  // ─── 재질과 소품. 여는 순간 화면이 멈추지 않도록 단계 사이에 한 번씩 쉰다. ─────────
  const kit = createSkinKit(THREE, handScale);
  const skins = meshes.map(({ mesh, side }) => ({
    mesh,
    skin: kit.make(mesh.material as MeshStandardMaterial, options.arm[side]) as MeshPhysicalMaterial,
  }));
  await pause();

  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(item: T): T => {
    owned.push(item);
    return item;
  };
  const wood = own(woodTexture(THREE));
  const board = new THREE.Mesh(own(boardGeometry(THREE)), own(new THREE.MeshStandardMaterial({ map: wood, roughness: 0.66 })));
  board.receiveShadow = true;
  scene.add(board);

  const dark = own(new THREE.MeshStandardMaterial({ color: 0x5b3620, roughness: 0.46 }));
  // 현침: 윗면이 둥근 막대. 줄이 그 위를 넘어간다.
  const saddleTop = own(new THREE.CapsuleGeometry(4.5 * MM, 250 * MM, 6, 14));
  const saddle = new THREE.Mesh(saddleTop, dark);
  saddle.rotation.x = Math.PI / 2;
  saddle.position.set(940.5 * MM, -6.1 * MM, 230 * MM);
  const saddleBase = new THREE.Mesh(own(new THREE.BoxGeometry(9 * MM, 20 * MM, 252 * MM)), dark);
  saddleBase.position.set(940.5 * MM, -16 * MM, 230 * MM);
  // 좌단(오른쪽 끝)과 봉미(왼쪽 끝)의 짙은 나무
  const headGeometry = own(new THREE.BoxGeometry(62 * MM, 20 * MM, 252 * MM));
  const head = new THREE.Mesh(headGeometry, own(new THREE.MeshStandardMaterial({ color: 0xe5d3b8, map: wood, roughness: 0.55 })));
  head.position.set(977 * MM, (boardTilt(977) - 7.5) * MM, 230 * MM);
  const tail = new THREE.Mesh(headGeometry, own(new THREE.MeshStandardMaterial({ color: 0xb08a5c, map: wood, roughness: 0.72 })));
  tail.position.set(152 * MM, (boardTilt(152) - 7.5) * MM, 230 * MM);
  for (const mesh of [saddle, saddleBase, head, tail]) {
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const bridges = new THREE.InstancedMesh(own(bridgeGeometry(THREE)), own(new THREE.MeshStandardMaterial({ color: 0x8a4a30, roughness: 0.5 })), STRING_DATA.length);
  bridges.castShadow = bridges.receiveShadow = true;
  const matrix = new THREE.Matrix4();
  for (const datum of STRING_DATA) {
    const top = -2 * stringRadius(datum.n) + 0.25;
    matrix.makeScale(MM, (top - boardTop(axOf(datum.n), datum.y) + 0.6) * MM, MM);
    matrix.setPosition(axOf(datum.n) * MM, top * MM, yOf(datum.n) * MM);
    bridges.setMatrixAt(datum.n - 1, matrix);
  }
  bridges.computeBoundingSphere();
  scene.add(bridges);
  owned.push(bridges);
  await pause();

  // ─── 줄 ────────────────────────────────────────────────────────────────────
  const stringUniforms = {
    uAmp: { value: new Float32Array(12) },
    uOn: { value: new Float32Array(12) },
    uAx: { value: new Float32Array(STRING_DATA.map((datum) => axOf(datum.n) * MM)) },
    // 눌린 줄(번호, 없으면 -1)과 세 지문면(x, 깊이)
    uPressed: { value: -1 },
    uPads: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] },
    uHot: { value: new THREE.Color(HOT) },
  };
  // closeupView.ts의 vibrationShape·pressDepth와 같은 식이다.
  const bend = `
attribute float aString;
uniform float uAmp[12]; uniform float uAx[12]; uniform float uPressed; uniform vec2 uPads[3];
float padDepth(vec2 pad, float x, float ax) {
  float rise = (x - ${(X0 * MM).toFixed(4)}) / max(1e-6, pad.x - ${(X0 * MM).toFixed(4)});
  float fall = (ax - x) / max(1e-6, ax - pad.x);
  return pad.y * clamp(min(rise, fall), 0.0, 1.0);
}
vec3 bendString(vec3 p) {
  int n = int(aString + 0.5); float ax = uAx[n];
  float t = clamp((p.x - ax) / (${(X_HYP * MM).toFixed(4)} - ax), 0.0, 1.0);
  p.z += uAmp[n] * sin(3.14159265 * t);
  if (abs(aString - uPressed) < 0.5) p.y -= max(padDepth(uPads[0], p.x, ax), max(padDepth(uPads[1], p.x, ax), padDepth(uPads[2], p.x, ax)));
  return p;
}`;
  const twist = own(twistTexture(THREE));
  const stringMaterial = own(new THREE.MeshStandardMaterial({ color: 0xf1e6cc, map: twist, roughness: 0.52 }));
  stringMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, stringUniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${bend}\nuniform float uOn[12]; varying float vOn;`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = bendString(transformed); vOn = uOn[int(aString + 0.5)];");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vOn; uniform vec3 uHot;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uHot * (0.55 + 0.5 * diffuseColor.g), vOn);");
  };
  stringMaterial.customProgramCacheKey = () => "gayageum-string";
  const stringDepth = own(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
  stringDepth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, stringUniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${bend}`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = bendString(transformed);");
  };
  stringDepth.customProgramCacheKey = () => "gayageum-string-depth";
  const strings = new THREE.Mesh(own(stringGeometry(THREE)), stringMaterial);
  strings.customDepthMaterial = stringDepth as Material;
  strings.castShadow = strings.receiveShadow = true;
  strings.frustumCulled = false;
  scene.add(strings);
  await pause();

  // ─── 빛 ────────────────────────────────────────────────────────────────────
  const key = new THREE.DirectionalLight(0xfffaf4, 2.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.0009;
  Object.assign(key.shadow.camera, { near: 0.1, far: 1.1 });
  const rim = new THREE.DirectionalLight(0xdfe9ff, 1.2);
  scene.add(key, key.target, rim, rim.target);

  let environment: WebGLRenderTarget | null = null;
  function buildEnvironment(): void {
    // 손톱과 피부에 비칠 촬영장: 왼쪽 위의 큰 창, 오른쪽의 푸른 보조광, 바닥에서 올라오는 나무빛.
    const room = new THREE.Scene();
    const parts: { dispose(): void }[] = [];
    const add = (geometry: BufferGeometry, color: [number, number, number], place?: [number, number, number]) => {
      const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), side: place ? THREE.DoubleSide : THREE.BackSide });
      const mesh = new THREE.Mesh(geometry, material);
      if (place) {
        mesh.position.set(...place);
        mesh.lookAt(0, 0, 0);
      }
      room.add(mesh);
      parts.push(geometry, material);
    };
    add(new THREE.BoxGeometry(8, 5, 8), [0.29, 0.285, 0.28]);
    add(new THREE.PlaneGeometry(3.2, 2.2), [8.6, 8.5, 8.3], [-2.6, 2.2, 1.6]);
    add(new THREE.PlaneGeometry(1.2, 2.6), [4.2, 4.6, 5.2], [3.4, 0.8, -1.2]);
    add(new THREE.PlaneGeometry(5, 5), [0.5, 0.46, 0.41], [0, -2.4, 0]);
    const pmrem = new THREE.PMREMGenerator(renderer);
    environment?.dispose();
    environment = pmrem.fromScene(room, 0.02);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.8;
    pmrem.dispose();
    parts.forEach((part) => part.dispose());
  }
  buildEnvironment();

  // 손은 전체 보기 장면의 자식으로 남겨 두고(월드 좌표가 같다) 그리는 목록에만 함께 올린다.
  scene.children.push(hands);
  scene.matrixWorldAutoUpdate = false;
  scene.updateMatrixWorld(true);

  // ─── 카메라 ────────────────────────────────────────────────────────────────
  type Pose = { az: number; el: number; field: number; x: number; y: number; z: number };
  let pose: Pose | null = null;
  let lastRoot: Point | null = null;
  let lastSide: Side | null = null;
  const lag = { x: 0, y: 0 };
  const turned = { yaw: 0, pitch: 0 };
  let viewWidth = 1;
  let viewHeight = 1;
  const target = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const scratch = new THREE.Vector3();

  function aimAt(root: Point, now: Pose): void {
    const az = THREE.MathUtils.degToRad(now.az + turned.yaw);
    const el = THREE.MathUtils.degToRad(now.el + turned.pitch);
    target.set((root.x + lag.x + now.x) * MM, now.y * MM, (root.y + lag.y + now.z) * MM);
    direction.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const distance = (now.field * MM) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    camera.position.copy(target).addScaledVector(direction, distance);
    camera.lookAt(target);
    camera.aspect = viewWidth / viewHeight;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    // 주 조명은 카메라의 왼쪽 위를 따라다녀 어느 쪽에서 보아도 손이 그늘에 잠기지 않는다.
    const lit = az + 0.42;
    key.position.set(Math.sin(lit) * 0.386, 0.46, Math.cos(lit) * 0.386).add(target);
    key.target.position.copy(target);
    rim.position.set(-Math.sin(az - 0.5) * 0.5, 0.32, -Math.cos(az - 0.5) * 0.5).add(target);
    rim.target.position.copy(target);
    const reach = Math.max(0.075, now.field * MM * Math.max(1, camera.aspect) * 0.8);
    Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
    key.shadow.camera.updateProjectionMatrix();
    for (const light of [key, key.target, rim, rim.target]) light.updateMatrixWorld();
  }

  const settle = (from: number, to: number, share: number, epsilon: number) => (Math.abs(to - from) <= epsilon ? to : from + (to - from) * share);

  // ─── 셰이더를 미리 만들고 주름 맵을 받는다 ───────────────────────────────────
  const plain = skins.map(({ mesh }) => mesh.material);
  const wear = (on: boolean) => skins.forEach(({ mesh, skin }, i) => (mesh.material = on ? skin : plain[i]));
  wear(true);
  let compiled: Promise<unknown>;
  try {
    compiled = renderer.compileAsync(scene, camera);
  } finally {
    // 셰이더 등록은 위 호출 안에서 끝난다. 기다리는 동안 전체 보기가 이 재질로 그려지지 않게 바로 되돌린다.
    wear(false);
  }
  await compiled;

  let disposed = false;
  async function loadDetail(url: string): Promise<void> {
    let texture: Texture;
    try {
      // 큰 그림을 화면이 멈추지 않게 따로 풀고, 색 보정 없이 값 그대로 올린다.
      const loader = new THREE.ImageBitmapLoader();
      loader.setOptions({ premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const bitmap = await loader.loadAsync(url);
      texture = new THREE.Texture(bitmap as unknown as HTMLImageElement);
      // 그래픽 메모리로 옮긴 뒤에는 풀어 둔 원본(약 34 MB)을 바로 버린다.
      texture.onUpdate = () => {
        bitmap.close();
        texture.onUpdate = null;
      };
      texture.needsUpdate = true;
    } catch {
      texture = await new THREE.TextureLoader().loadAsync(url);
    }
    if (disposed) {
      texture.dispose();
      return;
    }
    // 한 채널만 쓰므로 흑백으로 올려 그래픽 메모리를 4분의 1만 쓴다.
    texture.format = THREE.RedFormat;
    texture.colorSpace = THREE.NoColorSpace;
    texture.flipY = false;
    texture.anisotropy = 4;
    kit.setDetail(texture);
    options.invalidate();
  }
  // 받지 못해도 GLB의 요철 맵으로 그대로 보인다.
  const requestDetail = () => {
    if (options.detailUrl) loadDetail(options.detailUrl).catch(() => undefined);
  };
  requestDetail();

  return {
    scene,
    camera,
    update(frame) {
      const { side, root } = frame;
      viewWidth = Math.max(1, frame.width);
      viewHeight = Math.max(1, frame.height);
      const shot = shotFor(side, frame.angle, frame.finger);
      const pad = side === "right" ? aim.right[frame.finger] : aim.left;
      const goal: Pose = {
        az: shot.az,
        el: shot.el,
        field: closeupField(viewWidth, viewHeight) * shot.wide,
        x: pad.x + shot.look[0],
        y: shot.look[1] - closeupLift(viewHeight),
        z: pad.y + shot.look[2],
      };
      const jump = frame.still || pose === null || lastSide !== side || lastRoot === null;
      Object.assign(turned, clampTurn(shot, turned.yaw, turned.pitch));
      let moving = false;
      if (jump) {
        pose = goal;
        lag.x = lag.y = 0;
      } else {
        const current = pose as Pose;
        const previous = lastRoot as Point;
        // 손이 다른 줄로 옮겨 갈 때 카메라가 아주 조금 늦게 따라가서, 어느 쪽으로 갔는지 보이게 한다.
        lag.x = Math.max(-11, Math.min(11, lag.x - (root.x - previous.x)));
        lag.y = Math.max(-11, Math.min(11, lag.y - (root.y - previous.y)));
        const fade = Math.exp(-frame.dt / 110);
        lag.x = settle(lag.x * fade, 0, 0, 0.05);
        lag.y = settle(lag.y * fade, 0, 0, 0.05);
        const share = 1 - Math.exp(-frame.dt / 120);
        pose = {
          az: settle(current.az, goal.az, share, 0.05),
          el: settle(current.el, goal.el, share, 0.05),
          field: settle(current.field, goal.field, share, 0.05),
          x: settle(current.x, goal.x, share, 0.03),
          y: settle(current.y, goal.y, share, 0.03),
          z: settle(current.z, goal.z, share, 0.03),
        };
        moving = lag.x !== 0 || lag.y !== 0 || (Object.keys(goal) as (keyof Pose)[]).some((name) => (pose as Pose)[name] !== goal[name]);
      }
      lastRoot = { ...root };
      lastSide = side;
      aimAt(root, pose);
      return moving;
    },
    setLeftPads(pads) {
      const middle = pads[1] ?? pads[0];
      const n = middle ? stringUnder(middle.z / MM) : null;
      const pressed = n !== null && pads.some((pad) => pad.y < -0.0002);
      stringUniforms.uPressed.value = pressed ? (n as number) - 1 : -1;
      if (!pressed) return;
      pads.slice(0, 3).forEach((pad, i) => stringUniforms.uPads.value[i].set(pad.x, Math.max(0, -pad.y)));
    },
    setString(n, amplitude) {
      stringUniforms.uAmp.value[n - 1] = amplitude * VIBRATION_SCALE * MM;
    },
    setStringOn(n, on) {
      stringUniforms.uOn.value[n - 1] = on ? 1 : 0;
    },
    turn(yaw, pitch) {
      turned.yaw += yaw;
      turned.pitch += pitch;
    },
    resetTurn() {
      turned.yaw = turned.pitch = 0;
    },
    project(x, y, z) {
      scratch.set(x, y, z).project(camera);
      return { x: ((scratch.x + 1) / 2) * viewWidth, y: ((1 - scratch.y) / 2) * viewHeight };
    },
    render() {
      const exposure = renderer.toneMappingExposure;
      renderer.toneMappingExposure = 0.88;
      wear(true);
      try {
        renderer.render(scene, camera);
      } finally {
        wear(false);
        renderer.toneMappingExposure = exposure;
      }
    },
    restore() {
      buildEnvironment();
      kit.setDetail(null);
      requestDetail();
    },
    dispose() {
      disposed = true;
      const at = scene.children.indexOf(hands);
      if (at >= 0) scene.children.splice(at, 1);
      owned.forEach((item) => item.dispose());
      key.dispose();
      environment?.dispose();
      environment = null;
      kit.dispose();
    },
  };
}
