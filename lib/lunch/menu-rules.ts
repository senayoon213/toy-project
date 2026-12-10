/**
 * 메뉴 규칙표: 날씨 유형마다 판정 조건과 메뉴 목록을 한곳에 모아 둔다.
 * 메뉴를 추가하거나 기준 값을 바꿀 때는 이 파일만 고치면 된다
 * (docs/specs/weather-lunch-roulette/spec.md 수용 기준 15).
 */

export type WeatherType = "rain" | "cold" | "hot" | "normal";

/** 판정 기준 값. 위에서부터 처음 맞는 유형 하나로 정한다. */
export const WEATHER_THRESHOLDS = {
  /** 오늘 강수확률이 이 값(%) 이상이면 비·눈 */
  rainProbability: 60,
  /** 12시 체감온도가 이 값(°C) 이하이면 추운 날 */
  coldApparentTemperature: 5,
  /** 12시 체감온도가 이 값(°C) 이상이면 더운 날 */
  hotApparentTemperature: 27,
} as const;

export const MENU_RULES: Record<WeatherType, { label: string; menus: readonly string[] }> = {
  rain: {
    label: "비·눈",
    menus: ["짬뽕", "칼국수", "수제비", "순댓국", "부대찌개", "전", "우동", "감자탕", "라멘"],
  },
  cold: {
    label: "추운 날",
    menus: ["국밥", "김치찌개", "된장찌개", "설렁탕", "마라탕", "갈비탕", "쌀국수", "부대찌개", "라멘"],
  },
  hot: {
    label: "더운 날",
    menus: ["냉면", "콩국수", "메밀소바", "비빔국수", "샐러드", "초밥", "물회", "포케"],
  },
  normal: {
    label: "보통 날",
    menus: ["비빔밥", "돈가스", "제육볶음", "파스타", "햄버거", "김밥·분식", "카레", "덮밥", "쌀국수"],
  },
};

export const CANDIDATE_COUNT = 7;

export interface WeatherConditions {
  /** 12시에 비나 눈이 오는지 */
  isPrecipitating: boolean;
  /** 오늘 최대 강수확률(%) */
  precipitationProbability: number;
  /** 12시 체감온도(°C) */
  apparentTemperature: number;
}

export function classifyWeather({
  isPrecipitating,
  precipitationProbability,
  apparentTemperature,
}: WeatherConditions): WeatherType {
  if (isPrecipitating || precipitationProbability >= WEATHER_THRESHOLDS.rainProbability) return "rain";
  if (apparentTemperature <= WEATHER_THRESHOLDS.coldApparentTemperature) return "cold";
  if (apparentTemperature >= WEATHER_THRESHOLDS.hotApparentTemperature) return "hot";
  return "normal";
}

/** 날씨 유형 메뉴에서 겹치지 않는 후보 7개를 무작위로 뽑는다. */
export function pickCandidates(type: WeatherType, random: () => number = Math.random): string[] {
  const pool = [...MENU_RULES[type].menus];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, CANDIDATE_COUNT);
}
