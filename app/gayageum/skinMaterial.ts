import type { DataTexture, IUniform, MeshPhysicalMaterial, MeshStandardMaterial, Texture, Vector2 } from "three";

/**
 * 근접 보기용 피부 재질. three의 MeshPhysicalMaterial 셰이더에 네 가지를 더한다.
 *
 * 1. 빛이 살 속으로 퍼져 그늘 경계가 붉고 부드러워지는 효과(곡률 × 빛 각도 표를 미리 계산)
 * 2. 얇은 곳으로 새어 나오는 역광, 두 겹 반사(피지층)
 * 3. 거칠기 맵으로 구분한 손톱에만 얇은 광택층
 * 4. GLB의 요철 맵에서 뭉개진 마디 주름을 되살리는 주름 맵(없으면 GLB의 요철 맵만 쓴다)
 *
 * three의 셰이더 조각을 글자로 찾아 바꾸므로, 못 찾으면 던진다(부르는 쪽이 기본 재질로 되돌아간다).
 * 찾는 글자는 SKIN_ANCHORS에 모아 두고 tests/closeup.test.mjs가 설치된 three와 대조한다.
 */

type Three = typeof import("three");

export type SkinArmUniforms = {
  /** 손목(리그 루트)의 월드 z(m) */
  z: IUniform<number>;
  /** 팔뚝이 투명해지는 구간(m) */
  fade: IUniform<Vector2>;
};

export type SkinKit = {
  make(source: MeshStandardMaterial, arm: SkinArmUniforms): MeshPhysicalMaterial;
  /** 주름 맵을 끼운다. null이면 뺀다. 먼저 쓰던 것은 정리한다. */
  setDetail(texture: Texture | null): void;
  dispose(): void;
};

type ShaderPatch = { chunk: string; find: string; replace: string };

const DIRECT: readonly ShaderPatch[] = [
  {
    chunk: "lights_physical_pars_fragment",
    find: "void RE_Direct_Physical(",
    replace: `uniform sampler2D uSkinLut;
vec3 gN = vec3(0.0, 0.0, 1.0); float gCurv = 0.1; float gSh = 1.0; float gNail = 0.0;
vec3 skinDiffuse(vec3 ndl) {
  vec3 x = ndl * 0.5 + 0.5; float y = clamp(gCurv / CURV_MAX, 0.02, 0.98);
  return vec3(texture2D(uSkinLut, vec2(x.r, y)).r, texture2D(uSkinLut, vec2(x.g, y)).g, texture2D(uSkinLut, vec2(x.b, y)).b);
}
void RE_Direct_Physical(`,
  },
  {
    chunk: "lights_physical_pars_fragment",
    find: "vec3 irradiance = dotNL * directLight.color;",
    // 붉은빛은 넓게, 푸른빛은 좁게 퍼진다 → 채널마다 매끈한 법선과 요철 법선을 다르게 섞는다.
    replace: `float ndlS = dot(gN, directLight.direction), ndlD = dot(geometryNormal, directLight.direction);
	vec3 ndl3 = vec3(mix(ndlS, ndlD, 0.35), mix(ndlS, ndlD, 0.65), mix(ndlS, ndlD, 0.8));
	vec3 sh3 = pow(vec3(mix(1.0, gSh, smoothstep(-0.05, 0.28, ndlS))), vec3(0.62, 1.12, 1.25));
	vec3 skinIrradiance = skinDiffuse(ndl3) * sh3 * directLight.color;
	float back = pow(saturate(dot(geometryViewDir, -normalize(directLight.direction + gN * 0.4))), 5.0) * (1.0 - gNail * 0.5);
	skinIrradiance += back * vec3(0.34, 0.075, 0.03) * directLight.color;
	vec3 irradiance = dotNL * gSh * directLight.color;`,
  },
  {
    chunk: "lights_physical_pars_fragment",
    find: "vec3 ccIrradiance = dotNLcc * directLight.color;",
    replace: "vec3 ccIrradiance = dotNLcc * gSh * directLight.color;",
  },
  {
    chunk: "lights_physical_pars_fragment",
    find: "vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",
    replace: `PhysicalMaterial oily = material; oily.roughness = max(0.12, material.roughness * 0.62);
	vec3 specularBRDF = mix(BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material ), BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, oily ), 0.28);`,
  },
  {
    chunk: "lights_physical_pars_fragment",
    find: "reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",
    replace: "reflectedLight.directDiffuse += skinIrradiance * diffuseBRDF * ( 1.0 - F ); gSh = 1.0;",
  },
];

// 그림자를 빛 색에 바로 곱하지 않고 gSh에 담아, 위에서 경계만 붉게 번지게 한다.
const SHADOW: ShaderPatch = {
  chunk: "lights_fragment_begin",
  find: "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
  replace: "gSh = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
};

const OCCLUSION: ShaderPatch = {
  chunk: "aomap_fragment",
  find: "reflectedLight.indirectDiffuse *= ambientOcclusion;",
  replace: "reflectedLight.indirectDiffuse *= pow(vec3(ambientOcclusion), vec3(0.72, 1.05, 1.15));",
};

/**
 * 주름 맵의 배치. tools/hands-detail/make_detail.py와 같아야 한다.
 * 값은 요철의 '기울기 차이'이고, 위쪽 절반이 가로 기울기, 아래쪽 절반이 세로 기울기다.
 * fingers·thumb는 손 텍스처(4096 기준)에서 이 맵이 덮는 자리 [x, y, 너비, 높이].
 */
export const DETAIL_SHEET = {
  size: 4096,
  span: 0.8,
  fingers: [1792, 384, 2304, 1280],
  thumb: [1832, 1952, 896, 576],
  width: 2304,
  height: 3712,
} as const;

const glsl = (value: number) => value.toFixed(1);
const DETAIL_GLSL = `
uniform sampler2D uDetail; uniform float uDetailOn;
vec2 skinDetail(vec2 uv) {
  vec2 a = uv * ${glsl(DETAIL_SHEET.size)} - vec2(${glsl(DETAIL_SHEET.fingers[0])}, ${glsl(DETAIL_SHEET.fingers[1])});
  vec2 b = uv * ${glsl(DETAIL_SHEET.size)} - vec2(${glsl(DETAIL_SHEET.thumb[0])}, ${glsl(DETAIL_SHEET.thumb[1])});
  bool inA = a.x > 0.0 && a.y > 0.0 && a.x < ${glsl(DETAIL_SHEET.fingers[2])} && a.y < ${glsl(DETAIL_SHEET.fingers[3])};
  bool inB = b.x > 0.0 && b.y > 0.0 && b.x < ${glsl(DETAIL_SHEET.thumb[2])} && b.y < ${glsl(DETAIL_SHEET.thumb[3])};
  vec2 at = (inA ? a : b + vec2(0.0, ${glsl(DETAIL_SHEET.fingers[3])})) / vec2(${glsl(DETAIL_SHEET.width)}, ${glsl(DETAIL_SHEET.height)});
  vec2 gap = vec2(texture2D(uDetail, at).r, texture2D(uDetail, at + vec2(0.0, 0.5)).r);
  return inA || inB ? (gap * 255.0 - 128.0) / 127.0 * ${DETAIL_SHEET.span.toFixed(3)} : vec2(0.0);
}`;

const DETAIL: ShaderPatch = {
  chunk: "normal_fragment_maps",
  find: "vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;",
  replace: `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN = normalize(vec3(mapN.xy / max(mapN.z, 0.2) + skinDetail(vNormalMapUv) * uDetailOn, 1.0));`,
};

/** 시험용: 설치된 three의 셰이더 조각에 이 글자가 그대로 있어야 한다. */
export const SKIN_ANCHORS: readonly { chunk: string; find: string }[] = [...DIRECT, SHADOW, OCCLUSION, DETAIL].map(({ chunk, find }) => ({ chunk, find }));

const CURV_MAX = 0.4; // 1/mm. 반지름 2.5 mm보다 더 굽은 곳은 같은 값으로 본다.

/** 찾는 글자가 없으면 던지는 치환. */
function swap(source: string, find: string, replace: string): string {
  if (!source.includes(find)) throw new Error(`skin shader anchor missing: ${find.slice(0, 48)}`);
  return source.replace(find, () => replace);
}

/**
 * 피부 산란 표. 가로 = 빛 각도(N·L), 세로 = 곡률. 사람 피부의 산란 분포(가우시안 6개의 합)를
 * 그 곡률의 원통 위에서 적분해, 빛이 그늘 쪽으로 얼마나 번지는지 미리 구해 둔다.
 */
export function buildSkinLut(width = 64, height = 32, samples = 96): Float32Array {
  const variance = [0.0064, 0.0484, 0.187, 0.567, 1.99, 7.41];
  const weight = [
    [0.233, 0.455, 0.649],
    [0.1, 0.336, 0.344],
    [0.118, 0.198, 0],
    [0.113, 0.007, 0.007],
    [0.358, 0.004, 0],
    [0.078, 0, 0],
  ];
  const reach = 11; // mm
  const steps = 1024;
  const profile = new Float32Array((steps + 1) * 3);
  for (let i = 0; i <= steps; i += 1) {
    const d = (i / steps) * reach;
    for (let k = 0; k < variance.length; k += 1) {
      const g = Math.exp(-(d * d) / (2 * variance[k])) / (2 * Math.PI * variance[k]);
      for (let c = 0; c < 3; c += 1) profile[i * 3 + c] += weight[k][c] * g;
    }
  }
  const out = new Float32Array(width * height * 3);
  for (let j = 0; j < height; j += 1) {
    const radius = 1 / (((j + 0.5) / height) * CURV_MAX);
    const span = Math.min(Math.PI * radius, reach);
    // 가운데(빛이 닿은 점) 근처를 촘촘히 재도록 세제곱 간격으로 나눈다.
    const angle = new Float32Array(samples);
    const share = new Float32Array(samples * 3);
    const total = [0, 0, 0];
    for (let s = 0; s < samples; s += 1) {
      const u = ((s + 0.5) / samples) * 2 - 1;
      angle[s] = (u * u * u * span) / radius;
      const chord = Math.min(reach, Math.abs(2 * radius * Math.sin(angle[s] / 2)));
      const at = Math.min(steps, Math.round((chord / reach) * steps)) * 3;
      for (let c = 0; c < 3; c += 1) {
        share[s * 3 + c] = profile[at + c] * u * u;
        total[c] += share[s * 3 + c];
      }
    }
    for (let i = 0; i < width; i += 1) {
      const theta = Math.acos(((i + 0.5) / width) * 2 - 1);
      const sum = [0, 0, 0];
      for (let s = 0; s < samples; s += 1) {
        const lit = Math.cos(theta + angle[s]);
        if (lit <= 0) continue;
        for (let c = 0; c < 3; c += 1) sum[c] += share[s * 3 + c] * lit;
      }
      const at = (j * width + i) * 3;
      for (let c = 0; c < 3; c += 1) out[at + c] = sum[c] / total[c];
    }
  }
  return out;
}

function lutTexture(THREE: Three): DataTexture {
  const width = 64;
  const height = 32;
  const table = buildSkinLut(width, height);
  const data = new Uint16Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    for (let c = 0; c < 3; c += 1) data[i * 4 + c] = THREE.DataUtils.toHalfFloat(table[i * 3 + c]);
    data[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createSkinKit(THREE: Three, handScale: number): SkinKit {
  const lut = lutTexture(THREE);
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  blank.needsUpdate = true;
  const shared = {
    uSkinLut: { value: lut as Texture },
    uDetail: { value: blank as Texture },
    uDetailOn: { value: 0 },
  };
  const made: MeshPhysicalMaterial[] = [];
  let detail: Texture | null = null;

  const chunks = THREE.ShaderChunk as unknown as Record<string, string>;
  let pars = chunks.lights_physical_pars_fragment;
  for (const patch of DIRECT) pars = swap(pars, patch.find, patch.replace);
  const lights = swap(chunks[SHADOW.chunk], SHADOW.find, SHADOW.replace);
  const occlusion = swap(chunks[OCCLUSION.chunk], OCCLUSION.find, OCCLUSION.replace);
  const normals = swap(chunks[DETAIL.chunk], DETAIL.find, DETAIL.replace);

  return {
    make(source, arm) {
      const material = new THREE.MeshPhysicalMaterial({
        map: source.map,
        normalMap: source.normalMap,
        aoMap: source.aoMap,
        roughnessMap: source.roughnessMap,
        metalness: 0,
        roughness: 1,
        normalScale: new THREE.Vector2(1.4, 1.4),
        ior: 1.4,
        clearcoat: 1,
        clearcoatRoughness: 0.14,
        transparent: true,
      });
      material.defines = { ...material.defines, CURV_MAX: CURV_MAX.toFixed(3) };
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, shared, { uArmRootZ: arm.z, uArmFade: arm.fade });
        shader.vertexShader = swap(
          swap(shader.vertexShader, "#include <common>", "#include <common>\nvarying vec3 vArmPos;"),
          "#include <project_vertex>",
          "#include <project_vertex>\nvArmPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
        );
        let fragment = shader.fragmentShader;
        fragment = swap(
          fragment,
          "#include <common>",
          `#include <common>\nvarying vec3 vArmPos;\nuniform float uArmRootZ;\nuniform vec2 uArmFade;${DETAIL_GLSL}`,
        );
        // 줄 아래로 눌린 지문면은 피가 밀려 하얘진다. 팔뚝 끝은 전체 보기와 같은 곳에서 사라진다.
        fragment = swap(
          fragment,
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
diffuseColor.a *= 1.0 - smoothstep(uArmFade.x, uArmFade.y, vArmPos.z - uArmRootZ);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.78, 0.70), 0.42 * smoothstep(-0.0008, -0.0065, vArmPos.y));`,
        );
        fragment = swap(fragment, "#include <lights_physical_pars_fragment>", pars);
        fragment = swap(
          fragment,
          "#include <normal_fragment_maps>",
          `${normals}
	gN = nonPerturbedNormal;
	gCurv = clamp(length(fwidth(nonPerturbedNormal)) / max(length(fwidth(vViewPosition * ${(1000 / handScale).toFixed(2)})), 1e-5), 0.02, CURV_MAX);`,
        );
        fragment = swap(
          fragment,
          "#include <lights_physical_fragment>",
          `#include <lights_physical_fragment>
	gNail = smoothstep(0.36, 0.27, roughnessFactor); material.clearcoat = 0.85 * gNail; material.roughness = mix(material.roughness, 0.42, gNail);`,
        );
        fragment = swap(fragment, "#include <lights_fragment_begin>", lights);
        fragment = swap(fragment, "#include <aomap_fragment>", occlusion);
        shader.fragmentShader = fragment;
      };
      material.customProgramCacheKey = () => "gayageum-skin";
      made.push(material);
      return material;
    },
    setDetail(texture) {
      detail?.dispose();
      detail = texture;
      shared.uDetail.value = texture ?? blank;
      shared.uDetailOn.value = texture ? 1 : 0;
    },
    dispose() {
      for (const material of made) material.dispose();
      lut.dispose();
      blank.dispose();
      detail?.dispose();
    },
  };
}
