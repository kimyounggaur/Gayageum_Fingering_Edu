import assert from "node:assert/strict";
import test from "node:test";

import {
  GAYAGEUM_BODY_MODES,
  gayageumDecaySeconds,
  renderGayageumPluck,
} from "../app/gayageum/synth.ts";
import { STRING_DATA } from "../app/data.ts";

const SAMPLE_RATE = 48000;

function estimateFundamental(samples, expectedFrequency) {
  const start = Math.floor(SAMPLE_RATE * 0.18);
  const sampleCount = Math.floor(SAMPLE_RATE * 0.28);
  const minLag = Math.floor(SAMPLE_RATE / (expectedFrequency * 1.04));
  const maxLag = Math.ceil(SAMPLE_RATE / (expectedFrequency * 0.96));
  let bestLag = minLag;
  let bestCorrelation = -Infinity;

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let cross = 0;
    let leftEnergy = 0;
    let rightEnergy = 0;
    for (let index = start; index < start + sampleCount; index += 1) {
      const left = samples[index];
      const right = samples[index + lag];
      cross += left * right;
      leftEnergy += left * left;
      rightEnergy += right * right;
    }
    const correlation = cross / Math.sqrt(leftEnergy * rightEnergy);
    if (correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestLag = lag;
    }
  }

  return { frequency: SAMPLE_RATE / bestLag, correlation: bestCorrelation };
}

function rms(samples, fromSeconds, toSeconds) {
  const from = Math.floor(fromSeconds * SAMPLE_RATE);
  const to = Math.min(samples.length, Math.floor(toSeconds * SAMPLE_RATE));
  let energy = 0;
  for (let index = from; index < to; index += 1) energy += samples[index] * samples[index];
  return Math.sqrt(energy / Math.max(1, to - from));
}

test("12현 물리 모델은 목표 음정을 10센트 안에서 유지한다", () => {
  for (const datum of STRING_DATA) {
    const samples = renderGayageumPluck({
      frequency: datum.freq,
      stringNumber: datum.n,
      sampleRate: SAMPLE_RATE,
      intensity: 0.7,
      variation: 0,
    });
    const estimate = estimateFundamental(samples, datum.freq);
    const cents = 1200 * Math.log2(estimate.frequency / datum.freq);
    assert.ok(Math.abs(cents) <= 10, `${datum.n}현 음정 오차 ${cents.toFixed(2)}cent`);
    assert.ok(estimate.correlation >= 0.97, `${datum.n}현 주기 상관도 ${estimate.correlation.toFixed(3)}`);
  }
});

test("파형은 유한하고 헤드룸·DC·음역별 감쇠를 지킨다", () => {
  const low = renderGayageumPluck({
    frequency: STRING_DATA[0].freq,
    stringNumber: 1,
    sampleRate: SAMPLE_RATE,
    intensity: 0.7,
    variation: 1,
  });
  const high = renderGayageumPluck({
    frequency: STRING_DATA[11].freq,
    stringNumber: 12,
    sampleRate: SAMPLE_RATE,
    intensity: 0.7,
    variation: 1,
  });

  for (const samples of [low, high]) {
    let peak = 0;
    let mean = 0;
    for (const sample of samples) {
      assert.ok(Number.isFinite(sample));
      peak = Math.max(peak, Math.abs(sample));
      mean += sample;
    }
    mean /= samples.length;
    assert.ok(peak <= 0.841, `peak ${peak}`);
    assert.ok(Math.abs(mean) < 0.001, `DC ${mean}`);
    assert.ok(rms(samples, 0.8, 1.0) < rms(samples, 0.06, 0.26) * 0.16);
  }

  assert.ok(low.length > high.length);
  assert.ok(gayageumDecaySeconds(98) > gayageumDecaySeconds(587.33));
});

test("고정 seed는 재현 가능하고 변주 seed는 뜯는 결을 바꾼다", () => {
  const render = (variation) => renderGayageumPluck({
    frequency: 261.63,
    stringNumber: 6,
    sampleRate: SAMPLE_RATE,
    intensity: 0.7,
    variation,
  });
  const first = render(0);
  const repeat = render(0);
  const varied = render(1);
  assert.deepEqual(first, repeat);

  let difference = 0;
  for (let index = 0; index < Math.min(first.length, varied.length); index += 1) {
    difference += Math.abs(first[index] - varied[index]);
  }
  assert.ok(difference / first.length > 0.01);
});

test("몸통 공명 뱅크는 실측 저주파 대역을 촘촘히 덮는다", () => {
  assert.ok(GAYAGEUM_BODY_MODES.length >= 12);
  assert.ok(GAYAGEUM_BODY_MODES[0].frequency <= 80);
  assert.ok(GAYAGEUM_BODY_MODES.at(-1).frequency >= 550);
  for (let index = 1; index < GAYAGEUM_BODY_MODES.length; index += 1) {
    assert.ok(GAYAGEUM_BODY_MODES[index].frequency > GAYAGEUM_BODY_MODES[index - 1].frequency);
  }
});
