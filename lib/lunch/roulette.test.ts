import { describe, expect, test } from "vitest";

import {
  clampMenuName,
  pickWinner,
  rotationToShow,
  SEGMENT_COUNT,
  SEGMENT_ANGLE,
  segmentAtPointer,
  spinDurationMs,
  spinTickOffsets,
} from "@/lib/lunch/roulette";

describe("틱 소리 시각 (result-effects 수용 기준 4, 10)", () => {
  const from = 0;
  const to = rotationToShow(3, from);
  const ticks = spinTickOffsets(from, to, 4200);

  test("칸 경계가 화살표를 지나는 시각마다 틱을 낸다", () => {
    const boundaries = Math.floor(to / SEGMENT_ANGLE);
    // 처음 아주 빠른 구간은 30ms보다 촘촘한 틱을 합치므로 경계 수보다 적을 수 있다.
    expect(ticks.length).toBeGreaterThan(20);
    expect(ticks.length).toBeLessThanOrEqual(boundaries);
    for (const t of ticks) expect(t).toBeGreaterThan(0);
    expect(ticks.at(-1)!).toBeLessThanOrEqual(4200);
  });

  test("시각은 차례로 늘고, 틱 사이는 30ms 이상이다", () => {
    for (let i = 1; i < ticks.length; i++) expect(ticks[i]! - ticks[i - 1]!).toBeGreaterThanOrEqual(30);
  });

  test("룰렛이 느려질수록 틱 간격이 길어진다", () => {
    const gaps = ticks.slice(1).map((t, i) => t - ticks[i]!);
    expect(gaps.at(-1)!).toBeGreaterThan(gaps[0]! * 5);
    expect(gaps.at(-1)!).toBeGreaterThan(gaps.at(-5)!);
  });

  test("한 바퀴를 넘긴 각도에서 시작해도 지나는 경계만 센다", () => {
    const start = 1000;
    const end = rotationToShow(0, start);
    const t = spinTickOffsets(start, end, 4200);
    expect(t.length).toBeLessThanOrEqual(Math.floor(end / SEGMENT_ANGLE) - Math.floor(start / SEGMENT_ANGLE));
    expect(t.length).toBeGreaterThan(20);
  });

  test("움직임 줄이기에서는 결과가 나올 때 한 번만 낸다", () => {
    expect(spinTickOffsets(from, to, spinDurationMs(true), { reducedMotion: true })).toEqual([300]);
  });
});

describe("결과 칸과 화살표 (수용 기준 5)", () => {
  test("멈춘 각도에서 화살표가 가리키는 칸은 항상 뽑힌 칸이다", () => {
    for (const start of [0, 17, 360 * 6 + 133.5, 99999.9]) {
      for (let winner = 0; winner < SEGMENT_COUNT; winner++) {
        const rotation = rotationToShow(winner, start);
        expect(segmentAtPointer(rotation)).toBe(winner);
        expect(rotation).toBeGreaterThan(start + 360 * 3);
      }
    }
  });

  test("회전 0일 때 화살표 아래는 첫 번째 칸이다", () => {
    expect(segmentAtPointer(0)).toBe(0);
  });
});

describe("공정한 결과 (수용 기준 6)", () => {
  test("무작위 값을 7칸에 고르게 나눈다", () => {
    expect(pickWinner(() => 0)).toBe(0);
    expect(pickWinner(() => 0.999)).toBe(6);
    const counts = Array(SEGMENT_COUNT).fill(0);
    for (let i = 0; i < 7000; i++) counts[pickWinner(() => i / 7000)]++;
    expect(counts).toEqual(Array(SEGMENT_COUNT).fill(1000));
  });
});

describe("회전 시간 (수용 기준 5, 12)", () => {
  test("평소에는 약 4초, 움직임 줄이기에서는 짧게 돈다", () => {
    expect(spinDurationMs(false)).toBeGreaterThanOrEqual(3500);
    expect(spinDurationMs(false)).toBeLessThanOrEqual(4500);
    expect(spinDurationMs(true)).toBeLessThanOrEqual(500);
  });
});

describe("메뉴 이름 다듬기 (수용 기준 19)", () => {
  test("앞뒤 공백을 지우고 8자까지만 남긴다", () => {
    expect(clampMenuName("  짜장면  ")).toBe("짜장면");
    expect(clampMenuName("가나다라마바사아자")).toBe("가나다라마바사아");
  });

  test("비어 있으면 빈 문자열을 돌려준다", () => {
    expect(clampMenuName("   ")).toBe("");
  });
});
