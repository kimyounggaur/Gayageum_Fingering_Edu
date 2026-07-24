import { STRING_DATA, type StringDatum } from "../data.ts";

export const GAYAGEUM_BODY_MODES = Object.freeze([
  { frequency: 80, q: 7.2, gain: 0.075 },
  { frequency: 98, q: 7.6, gain: 0.07 },
  { frequency: 125, q: 8.0, gain: 0.085 },
  { frequency: 147, q: 8.4, gain: 0.07 },
  { frequency: 185, q: 8.8, gain: 0.06 },
  { frequency: 224, q: 9.0, gain: 0.08 },
  { frequency: 271, q: 9.4, gain: 0.055 },
  { frequency: 312, q: 9.8, gain: 0.06 },
  { frequency: 361, q: 10.2, gain: 0.065 },
  { frequency: 392, q: 10.6, gain: 0.045 },
  { frequency: 413, q: 10.8, gain: 0.042 },
  { frequency: 457, q: 11.2, gain: 0.04 },
  { frequency: 521, q: 11.6, gain: 0.035 },
  { frequency: 557, q: 12.0, gain: 0.03 },
] as const);

export type PluckRenderOptions = Readonly<{
  frequency: number;
  stringNumber: number;
  sampleRate: number;
  intensity?: number;
  variation?: number;
}>;

export type GayageumVoice = {
  readonly createdAt: number;
  readonly stringNumber: number;
  readonly startsAt: number;
  readonly endsAt: number;
  readonly decaySeconds: number;
  contacted: boolean;
  stopped: boolean;
  readonly out: GainNode;
  readonly sources: AudioScheduledSourceNode[];
  readonly nodes: AudioNode[];
};

export type GayageumSynth = Readonly<{
  activate: () => AudioContext | null;
  schedulePluck: (
    datum: StringDatum,
    contactAt: number,
    yoseongOn: boolean,
    intensity?: number,
  ) => GayageumVoice | null;
  stopVoice: (voice: GayageumVoice, steal?: boolean) => void;
  setMaster: () => void;
  suspend: () => void;
  dispose: () => void;
}>;

type SynthSettings = Readonly<{
  volume: number;
  muted: boolean;
}>;

type SynthOptions = Readonly<{
  hostWindow: Window;
  now: () => number;
  getSettings: () => SynthSettings;
  onUnlockRequired?: () => void;
}>;

type OutputGraph = {
  bodyInput: GainNode;
  master: GainNode;
  nodes: AudioNode[];
};

const TWO_PI = Math.PI * 2;
const MIN_GAIN = 0.0001;
const MAX_VOICES = 8;
const BUFFER_VARIATIONS = 3;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pitchPosition(frequency: number): number {
  return clamp(Math.log2(frequency / 98) / Math.log2(587.33 / 98), 0, 1);
}

export function gayageumDecaySeconds(frequency: number): number {
  return 3.05 - 0.9 * pitchPosition(frequency);
}

function renderWaveguide(
  frequency: number,
  sampleRate: number,
  length: number,
  seed: number,
  pluckPosition: number,
  brightness: number,
  t60: number,
  detuneCents = 0,
): Float32Array {
  const random = seededRandom(seed);
  const tunedFrequency = frequency * Math.pow(2, detuneCents / 1200);
  const idealPeriod = sampleRate / tunedFrequency;
  const delaySize = Math.max(8, Math.round(idealPeriod - 0.5));
  const fractionalDelay = clamp(idealPeriod - delaySize, 0.02, 0.98);
  const ring = new Float32Array(delaySize);
  const scratch = new Float32Array(delaySize);
  const combOffset = Math.max(1, Math.round(delaySize * pluckPosition));
  let colorState = 0;

  for (let index = 0; index < delaySize; index += 1) {
    const white = random() * 2 - 1;
    colorState += clamp(brightness, 0.2, 0.94) * (white - colorState);
    ring[index] = colorState;
  }

  for (let index = 0; index < delaySize; index += 1) {
    const combed = ring[index] - 0.58 * ring[(index + combOffset) % delaySize];
    const phase = index / delaySize;
    const triangle = phase < pluckPosition
      ? phase / Math.max(0.001, pluckPosition)
      : (1 - phase) / Math.max(0.001, 1 - pluckPosition);
    scratch[index] = combed * 0.86 + (triangle * 2 - 1) * 0.14;
  }

  const smoothing = 0.12 + 0.16 * (1 - brightness);
  for (let index = 0; index < delaySize; index += 1) {
    const previous = scratch[(index + delaySize - 1) % delaySize];
    const current = scratch[index];
    const next = scratch[(index + 1) % delaySize];
    ring[index] = current * (1 - smoothing * 2) + (previous + next) * smoothing;
  }

  let mean = 0;
  let initialPeak = 0;
  for (const sample of ring) mean += sample;
  mean /= delaySize;
  for (let index = 0; index < delaySize; index += 1) {
    ring[index] -= mean;
    initialPeak = Math.max(initialPeak, Math.abs(ring[index]));
  }
  const initialScale = initialPeak > 0 ? 0.82 / initialPeak : 1;
  for (let index = 0; index < delaySize; index += 1) ring[index] *= initialScale;

  const output = new Float32Array(length);
  const loopGain = Math.pow(0.001, 1 / Math.max(1, tunedFrequency * t60));
  let readIndex = 0;
  let previousRead = ring[delaySize - 1];

  for (let index = 0; index < length; index += 1) {
    const current = ring[readIndex];
    const feedback = ((1 - fractionalDelay) * current + fractionalDelay * previousRead) * loopGain;
    ring[readIndex] = feedback;
    output[index] = current;
    previousRead = current;
    readIndex = (readIndex + 1) % delaySize;
  }

  return output;
}

/**
 * 비단현의 지연선, 뜯는 순간의 손끝 마찰, 두 진동 편광을 오프라인으로 렌더링한다.
 * 같은 입력은 항상 같은 파형을 만들어 테스트와 캐시가 안정적이다.
 */
export function renderGayageumPluck(options: PluckRenderOptions): Float32Array {
  const frequency = clamp(Number(options.frequency) || 220, 55, 1200);
  const stringNumber = clamp(Math.round(Number(options.stringNumber) || 6), 1, 12);
  const sampleRate = clamp(Math.round(Number(options.sampleRate) || 48000), 8000, 192000);
  const intensity = clamp(Number(options.intensity) || 0.7, 0.2, 1);
  const variation = Math.max(0, Math.round(Number(options.variation) || 0));
  const duration = gayageumDecaySeconds(frequency);
  const length = Math.max(1, Math.ceil(duration * sampleRate));
  const seed = (0x9e3779b9 ^ Math.imul(stringNumber, 0x85ebca6b) ^ Math.imul(variation + 1, 0xc2b2ae35)) >>> 0;
  const random = seededRandom(seed ^ 0xa511e9b3);
  const position = pitchPosition(frequency);
  const pluckPosition = clamp(0.145 + position * 0.035 + (random() - 0.5) * 0.018, 0.12, 0.22);
  const brightness = clamp(0.42 + 0.34 * intensity + 0.1 * position + (random() - 0.5) * 0.04, 0.38, 0.9);
  const t60 = clamp(2.4 - 0.9 * position + (random() - 0.5) * 0.1, 1.42, 2.45);

  const primary = renderWaveguide(
    frequency,
    sampleRate,
    length,
    seed,
    pluckPosition,
    brightness,
    t60,
  );
  const secondary = renderWaveguide(
    frequency,
    sampleRate,
    length,
    seed ^ 0x27d4eb2f,
    clamp(pluckPosition + 0.018, 0.12, 0.24),
    brightness * 0.92,
    t60 * 0.88,
    1.8 + random() * 1.7,
  );

  const output = new Float32Array(length);
  const attackTime = 0.0065 + 0.004 * (1 - intensity);
  const buzzTime = 0.035 + 0.018 * (1 - position);
  let previousNoise = 0;
  let previousInput = 0;
  let dcState = 0;
  let peak = 0;

  for (let index = 0; index < length; index += 1) {
    const time = index / sampleRate;
    const white = random() * 2 - 1;
    const scrape = (white - previousNoise) * Math.exp(-time / attackTime) * (0.055 + 0.085 * intensity);
    const clickFrequency = 1900 + 1350 * position;
    const click = Math.sin(TWO_PI * clickFrequency * time) * Math.exp(-time / 0.0048) * (0.018 + 0.026 * intensity);
    const bridgeBuzz = Math.sin(TWO_PI * frequency * (5.35 + 0.25 * position) * time)
      * Math.exp(-time / buzzTime)
      * (0.018 + 0.012 * (1 - position));
    previousNoise = white;

    const raw = primary[index] * 0.88 + secondary[index] * 0.115 + scrape + click + bridgeBuzz;
    const dcBlocked = raw - previousInput + 0.996 * dcState;
    previousInput = raw;
    dcState = dcBlocked;
    const saturated = Math.tanh(dcBlocked * (1.08 + intensity * 0.14));
    output[index] = saturated;
    peak = Math.max(peak, Math.abs(saturated));
  }

  const fadeInSamples = Math.max(1, Math.round(sampleRate * 0.0007));
  const fadeOutSamples = Math.max(1, Math.round(sampleRate * 0.045));
  const normalize = peak > 0 ? 0.84 / peak : 1;
  for (let index = 0; index < length; index += 1) {
    const fadeIn = Math.min(1, index / fadeInSamples);
    const fadeOut = Math.min(1, (length - 1 - index) / fadeOutSamples);
    output[index] *= normalize * fadeIn * fadeOut;
  }

  return output;
}

function makeSaturationCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(1024);
  const normalizer = Math.tanh(1.45);
  for (let index = 0; index < curve.length; index += 1) {
    const x = (index / (curve.length - 1)) * 2 - 1;
    curve[index] = Math.tanh(x * 1.45) / normalizer;
  }
  return curve;
}

function createRoomImpulse(context: BaseAudioContext): AudioBuffer {
  const duration = 0.62;
  const length = Math.ceil(context.sampleRate * duration);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  const earlyReflections = [
    [0.011, 0.34],
    [0.023, -0.22],
    [0.041, 0.17],
    [0.067, -0.1],
  ] as const;

  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel);
    const random = seededRandom(0x51f15e5d ^ (channel * 0x9e3779b9));
    let low = 0;
    for (let index = 0; index < length; index += 1) {
      const time = index / context.sampleRate;
      const white = random() * 2 - 1;
      low += 0.18 * (white - low);
      const diffuse = (white * 0.35 + low * 0.65) * Math.exp(-time * 7.2) * 0.055;
      data[index] = diffuse;
    }
    for (const [time, amplitude] of earlyReflections) {
      const sample = Math.min(length - 1, Math.round((time + channel * 0.0017) * context.sampleRate));
      data[sample] += amplitude;
    }
  }
  return impulse;
}

function createOutputGraph(context: AudioContext): OutputGraph {
  const bodyInput = context.createGain();
  const saturation = context.createWaveShaper();
  const bodyTone = context.createBiquadFilter();
  const direct = context.createGain();
  const bodySum = context.createGain();
  const convolver = context.createConvolver();
  const room = context.createGain();
  const compressor = context.createDynamicsCompressor();
  const master = context.createGain();
  const nodes: AudioNode[] = [bodyInput, saturation, bodyTone, direct, bodySum, convolver, room, compressor, master];

  bodyInput.gain.value = 0.74;
  saturation.curve = makeSaturationCurve();
  saturation.oversample = "2x";
  bodyTone.type = "lowpass";
  bodyTone.frequency.value = 7200;
  bodyTone.Q.value = 0.42;
  direct.gain.value = 0.66;
  bodySum.gain.value = 0.92;
  convolver.buffer = createRoomImpulse(context);
  convolver.normalize = false;
  room.gain.value = 0.105;
  compressor.threshold.value = -13;
  compressor.knee.value = 10;
  compressor.ratio.value = 3.2;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.19;

  bodyInput.connect(saturation);
  saturation.connect(bodyTone);
  bodyTone.connect(direct);
  direct.connect(bodySum);

  for (const mode of GAYAGEUM_BODY_MODES) {
    const resonator = context.createBiquadFilter();
    const modalGain = context.createGain();
    resonator.type = "bandpass";
    resonator.frequency.value = mode.frequency;
    resonator.Q.value = mode.q;
    modalGain.gain.value = mode.gain;
    bodyTone.connect(resonator);
    resonator.connect(modalGain);
    modalGain.connect(bodySum);
    nodes.push(resonator, modalGain);
  }

  bodySum.connect(compressor);
  bodySum.connect(convolver);
  convolver.connect(room);
  room.connect(compressor);
  compressor.connect(master);
  master.connect(context.destination);
  return { bodyInput, master, nodes };
}

export function createGayageumSynth(options: SynthOptions): GayageumSynth {
  const { hostWindow, now, getSettings, onUnlockRequired } = options;
  let context: AudioContext | null = null;
  let graph: OutputGraph | null = null;
  let disposed = false;
  let needsResume = false;
  let unlockToastShown = false;
  let contextGeneration = 0;
  const voices: GayageumVoice[] = [];
  const bufferCache = new Map<string, AudioBuffer>();
  const variationCounters = new Uint16Array(12 * 3);

  function masterTarget(): number {
    const settings = getSettings();
    if (settings.muted) return MIN_GAIN;
    const volume = clamp(Number(settings.volume) || 0, 0, 1);
    return Math.max(MIN_GAIN, Math.pow(volume, 1.28) * 0.9);
  }

  function setMaster(): void {
    if (!context || !graph) return;
    const at = context.currentTime;
    const target = masterTarget();
    graph.master.gain.cancelScheduledValues(at);
    graph.master.gain.setValueAtTime(Math.max(MIN_GAIN, graph.master.gain.value), at);
    graph.master.gain.exponentialRampToValueAtTime(target, at + 0.02);
  }

  function requestResume(): void {
    if (!context || disposed || (context.state === "running" && !needsResume)) return;
    const targetContext = context;
    const generation = contextGeneration;
    needsResume = false;
    void targetContext.resume().then(() => {
      if (disposed || context !== targetContext || generation !== contextGeneration) return;
      setMaster();
      if (targetContext.state !== "running" && !unlockToastShown) {
        unlockToastShown = true;
        onUnlockRequired?.();
      }
    }).catch(() => {
      if (disposed || context !== targetContext || generation !== contextGeneration) return;
      needsResume = true;
      if (!unlockToastShown) {
        unlockToastShown = true;
        onUnlockRequired?.();
      }
    });
  }

  function activate(): AudioContext | null {
    if (disposed) return null;
    const audioWindow = hostWindow as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioContextConstructor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextConstructor) return null;

    if (!context || context.state === "closed") {
      const createdContext = new AudioContextConstructor({ latencyHint: "interactive" });
      context = createdContext;
      graph = createOutputGraph(createdContext);
      graph.master.gain.value = masterTarget();
      contextGeneration += 1;
      needsResume = true;
    }
    requestResume();
    return context;
  }

  function cleanupVoice(voice: GayageumVoice): void {
    const index = voices.indexOf(voice);
    if (index >= 0) voices.splice(index, 1);
    for (const node of voice.nodes) {
      try {
        node.disconnect();
      } catch {
        // 이미 정리된 노드는 무시한다.
      }
    }
  }

  function stopVoice(voice: GayageumVoice, steal = false): void {
    if (voice.stopped || !context) return;
    voice.stopped = true;
    const at = context.currentTime;
    const stopAt = at + (steal ? 0.024 : 0.012);
    try {
      voice.out.gain.cancelScheduledValues(at);
      voice.out.gain.setValueAtTime(Math.max(MIN_GAIN, voice.out.gain.value), at);
      voice.out.gain.exponentialRampToValueAtTime(MIN_GAIN, stopAt);
    } catch {
      voice.out.gain.value = MIN_GAIN;
    }
    for (const source of voice.sources) {
      try {
        source.stop(stopAt + 0.004);
      } catch {
        // 이미 종료됐거나 정지 예약된 소스는 무시한다.
      }
    }
    hostWindow.setTimeout(() => cleanupVoice(voice), Math.ceil((stopAt - at) * 1000) + 20);
  }

  function pruneVoices(): void {
    if (!context) return;
    for (const voice of [...voices]) {
      if (voice.stopped || voice.endsAt <= context.currentTime - 0.08) cleanupVoice(voice);
    }
  }

  function audioBufferFor(datum: StringDatum, intensity: number): AudioBuffer | null {
    if (!context) return null;
    const layer = intensity < 0.52 ? 0 : intensity > 0.82 ? 2 : 1;
    const counterIndex = (datum.n - 1) * 3 + layer;
    const variation = variationCounters[counterIndex] % BUFFER_VARIATIONS;
    variationCounters[counterIndex] += 1;
    const key = `${context.sampleRate}:${datum.n}:${layer}:${variation}`;
    const cached = bufferCache.get(key);
    if (cached) return cached;

    const layerIntensity = [0.42, 0.7, 0.94][layer];
    const samples = renderGayageumPluck({
      frequency: datum.freq,
      stringNumber: datum.n,
      sampleRate: context.sampleRate,
      intensity: layerIntensity,
      variation,
    });
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.getChannelData(0).set(samples);
    bufferCache.set(key, buffer);
    return buffer;
  }

  function addYoseong(
    source: AudioBufferSourceNode,
    startsAt: number,
    endsAt: number,
    sources: AudioScheduledSourceNode[],
    nodes: AudioNode[],
  ): void {
    if (!context) return;
    const vibrationStart = startsAt + 0.15;
    const vibrationEnd = Math.min(endsAt - 0.08, vibrationStart + 0.9);
    const fade = Math.min(0.1, Math.max(0.04, (vibrationEnd - vibrationStart) / 5));
    const lfo = context.createOscillator();
    const lfoDepth = context.createGain();
    const offset = context.createConstantSource();
    const offsetDepth = context.createGain();
    const real = new Float32Array([0, -1]);
    const imaginary = new Float32Array([0, 0]);
    lfo.setPeriodicWave(context.createPeriodicWave(real, imaginary, { disableNormalization: true }));
    lfo.frequency.value = 2.9;
    lfoDepth.gain.setValueAtTime(0, vibrationStart);
    lfoDepth.gain.linearRampToValueAtTime(45, vibrationStart + fade);
    lfoDepth.gain.setValueAtTime(45, Math.max(vibrationStart + fade, vibrationEnd - fade));
    lfoDepth.gain.linearRampToValueAtTime(0, vibrationEnd);
    offset.offset.value = 1;
    offsetDepth.gain.setValueAtTime(0, vibrationStart);
    offsetDepth.gain.linearRampToValueAtTime(45, vibrationStart + fade);
    offsetDepth.gain.setValueAtTime(45, Math.max(vibrationStart + fade, vibrationEnd - fade));
    offsetDepth.gain.linearRampToValueAtTime(0, vibrationEnd);
    lfo.connect(lfoDepth);
    offset.connect(offsetDepth);
    lfoDepth.connect(source.detune);
    offsetDepth.connect(source.detune);
    lfo.start(vibrationStart);
    offset.start(vibrationStart);
    lfo.stop(vibrationEnd + 0.01);
    offset.stop(vibrationEnd + 0.01);
    sources.push(lfo, offset);
    nodes.push(lfo, lfoDepth, offset, offsetDepth);
  }

  function addSympatheticResonance(
    datum: StringDatum,
    startsAt: number,
    endsAt: number,
    sources: AudioScheduledSourceNode[],
    nodes: AudioNode[],
  ): void {
    if (!context || !graph) return;
    const related = STRING_DATA
      .filter((candidate) => candidate.n !== datum.n && candidate.sol === datum.sol)
      .sort((a, b) => Math.abs(Math.log2(a.freq / datum.freq)) - Math.abs(Math.log2(b.freq / datum.freq)))
      .slice(0, 2);

    related.forEach((candidate, index) => {
      const oscillator = context!.createOscillator();
      const gain = context!.createGain();
      const resonanceStart = startsAt + 0.028 + index * 0.009;
      const resonanceEnd = Math.min(endsAt - 0.08, resonanceStart + 1.45 + index * 0.18);
      const octaves = Math.abs(Math.log2(candidate.freq / datum.freq));
      const peak = 0.0048 / (1 + octaves * 0.7);
      oscillator.type = "sine";
      oscillator.frequency.value = candidate.freq * (1 + (index ? -1 : 1) * 0.00035);
      gain.gain.setValueAtTime(MIN_GAIN, resonanceStart);
      gain.gain.exponentialRampToValueAtTime(peak, resonanceStart + 0.085);
      gain.gain.exponentialRampToValueAtTime(MIN_GAIN, resonanceEnd);
      oscillator.connect(gain);
      gain.connect(graph!.bodyInput);
      oscillator.start(resonanceStart);
      oscillator.stop(resonanceEnd + 0.012);
      sources.push(oscillator);
      nodes.push(oscillator, gain);
    });
  }

  function schedulePluck(
    datum: StringDatum,
    contactAt: number,
    yoseongOn: boolean,
    rawIntensity = 0.72,
  ): GayageumVoice | null {
    const targetContext = activate();
    if (!targetContext || !graph) return null;
    setMaster();
    pruneVoices();
    const ringingSameString = voices.find((voice) => !voice.stopped && voice.stringNumber === datum.n);
    if (ringingSameString) stopVoice(ringingSameString, true);
    while (voices.filter((voice) => !voice.stopped).length >= MAX_VOICES) {
      const activeVoices = voices.filter((voice) => !voice.stopped);
      let oldest = activeVoices[0];
      for (const voice of activeVoices) if (voice.createdAt < oldest.createdAt) oldest = voice;
      stopVoice(oldest, true);
      cleanupVoice(oldest);
    }

    const intensity = clamp(Number(rawIntensity) || 0.72, 0.2, 1);
    const buffer = audioBufferFor(datum, intensity);
    if (!buffer) return null;
    const performanceNow = now();
    const startsAt = Math.max(
      targetContext.currentTime + (contactAt - performanceNow) / 1000,
      targetContext.currentTime + 0.006,
    );
    const decaySeconds = buffer.duration;
    const endsAt = startsAt + decaySeconds;
    const source = targetContext.createBufferSource();
    const bridge = targetContext.createBiquadFilter();
    const presence = targetContext.createBiquadFilter();
    const panner = targetContext.createStereoPanner();
    const out = targetContext.createGain();
    const sources: AudioScheduledSourceNode[] = [source];
    const nodes: AudioNode[] = [source, bridge, presence, panner, out];

    source.buffer = buffer;
    source.detune.setValueAtTime(5 + intensity * 6, startsAt);
    source.detune.linearRampToValueAtTime(0, startsAt + 0.12);
    bridge.type = "highpass";
    bridge.frequency.value = 58 + datum.n * 1.6;
    bridge.Q.value = 0.72;
    presence.type = "peaking";
    presence.frequency.value = Math.min(3100, datum.freq * 6.4);
    presence.Q.value = 0.82;
    presence.gain.value = -0.4 + intensity * 2.2;
    panner.pan.value = -0.32 + ((datum.n - 1) / 11) * 0.64;

    const level = 0.36 + intensity * 0.42;
    out.gain.setValueAtTime(MIN_GAIN, startsAt);
    out.gain.linearRampToValueAtTime(level, startsAt + 0.0045);
    out.gain.exponentialRampToValueAtTime(level * 0.9, startsAt + 0.065);
    out.gain.setValueAtTime(level * 0.9, Math.max(startsAt + 0.065, endsAt - 0.11));
    out.gain.exponentialRampToValueAtTime(MIN_GAIN, endsAt);

    source.connect(bridge);
    bridge.connect(presence);
    presence.connect(panner);
    panner.connect(out);
    out.connect(graph.bodyInput);
    if (yoseongOn) addYoseong(source, startsAt, endsAt, sources, nodes);
    addSympatheticResonance(datum, startsAt, endsAt, sources, nodes);

    const voice: GayageumVoice = {
      createdAt: performanceNow,
      stringNumber: datum.n,
      startsAt,
      endsAt,
      decaySeconds,
      contacted: false,
      stopped: false,
      out,
      sources,
      nodes,
    };
    voices.push(voice);
    source.addEventListener("ended", () => {
      voice.stopped = true;
      cleanupVoice(voice);
    }, { once: true });
    source.start(startsAt);
    source.stop(endsAt + 0.015);
    return voice;
  }

  function suspend(): void {
    if (disposed) return;
    for (const voice of [...voices]) stopVoice(voice);
    if (context?.state === "running") {
      needsResume = true;
      const targetContext = context;
      hostWindow.setTimeout(() => {
        if (!disposed && context === targetContext && targetContext.state === "running") {
          void targetContext.suspend().catch(() => undefined);
        }
      }, 28);
    }
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    contextGeneration += 1;
    for (const voice of [...voices]) stopVoice(voice);
    voices.length = 0;
    for (const node of graph?.nodes ?? []) {
      try {
        node.disconnect();
      } catch {
        // 이미 정리된 노드는 무시한다.
      }
    }
    const closing = context;
    context = null;
    graph = null;
    bufferCache.clear();
    if (closing && closing.state !== "closed") void closing.close().catch(() => undefined);
  }

  return { activate, schedulePluck, stopVoice, setMaster, suspend, dispose };
}
