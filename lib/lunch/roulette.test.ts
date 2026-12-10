import { describe, expect, test } from "vitest";

import {
  clampMenuName,
  pickWinner,
  rotationToShow,
  SEGMENT_COUNT,
  segmentAtPointer,
  spinDurationMs,
} from "@/lib/lunch/roulette";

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
