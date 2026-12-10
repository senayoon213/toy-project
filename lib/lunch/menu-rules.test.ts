import { describe, expect, test } from "vitest";

import { classifyWeather, MENU_RULES, pickCandidates } from "@/lib/lunch/menu-rules";

const dry = { isPrecipitating: false, precipitationProbability: 0 };

describe("날씨 유형 판정 (수용 기준 3)", () => {
  test("12시에 비나 눈이 오면 체감온도와 관계없이 비·눈이다", () => {
    expect(
      classifyWeather({ isPrecipitating: true, precipitationProbability: 0, apparentTemperature: 31 })
    ).toBe("rain");
  });

  test("강수확률 60% 이상이면 비·눈이고, 59%는 아니다", () => {
    expect(classifyWeather({ ...dry, precipitationProbability: 60, apparentTemperature: 15 })).toBe("rain");
    expect(classifyWeather({ ...dry, precipitationProbability: 59, apparentTemperature: 15 })).toBe("normal");
  });

  test("체감온도 5°C 이하는 추운 날이고, 5.1°C는 보통 날이다", () => {
    expect(classifyWeather({ ...dry, apparentTemperature: 5 })).toBe("cold");
    expect(classifyWeather({ ...dry, apparentTemperature: -4 })).toBe("cold");
    expect(classifyWeather({ ...dry, apparentTemperature: 5.1 })).toBe("normal");
  });

  test("체감온도 27°C 이상은 더운 날이고, 26.9°C는 보통 날이다", () => {
    expect(classifyWeather({ ...dry, apparentTemperature: 27 })).toBe("hot");
    expect(classifyWeather({ ...dry, apparentTemperature: 26.9 })).toBe("normal");
  });

  test("비·눈 조건이 추운 날 조건보다 먼저 적용된다", () => {
    expect(
      classifyWeather({ isPrecipitating: false, precipitationProbability: 80, apparentTemperature: -3 })
    ).toBe("rain");
  });
});

describe("메뉴 규칙표 처음 값", () => {
  test("spec의 메뉴 목록을 그대로 담고, 유형마다 7개 이상이다", () => {
    expect(MENU_RULES.rain.menus).toEqual(["짬뽕", "칼국수", "수제비", "순댓국", "부대찌개", "전", "우동", "감자탕", "라멘"]);
    expect(MENU_RULES.cold.menus).toEqual(["국밥", "김치찌개", "된장찌개", "설렁탕", "마라탕", "갈비탕", "쌀국수", "부대찌개", "라멘"]);
    expect(MENU_RULES.hot.menus).toEqual(["냉면", "콩국수", "메밀소바", "비빔국수", "샐러드", "초밥", "물회", "포케"]);
    expect(MENU_RULES.normal.menus).toEqual(["비빔밥", "돈가스", "제육볶음", "파스타", "햄버거", "김밥·분식", "카레", "덮밥", "쌀국수"]);
    for (const rule of Object.values(MENU_RULES)) expect(rule.menus.length).toBeGreaterThanOrEqual(7);
  });

  test("유형 이름은 화면에 보이는 이름이다", () => {
    expect(MENU_RULES.rain.label).toBe("비·눈");
    expect(MENU_RULES.cold.label).toBe("추운 날");
    expect(MENU_RULES.hot.label).toBe("더운 날");
    expect(MENU_RULES.normal.label).toBe("보통 날");
  });
});

describe("후보 뽑기 (수용 기준 4, 9)", () => {
  test("오늘 날씨 유형 메뉴에서 겹치지 않는 7개를 뽑는다", () => {
    const candidates = pickCandidates("rain");
    expect(candidates).toHaveLength(7);
    expect(new Set(candidates).size).toBe(7);
    for (const menu of candidates) expect(MENU_RULES.rain.menus).toContain(menu);
  });

  test("무작위 값에 따라 다른 7개가 나온다", () => {
    const low = pickCandidates("rain", () => 0);
    const high = pickCandidates("rain", () => 0.999);
    expect(low).not.toEqual(high);
  });
});
