import { describe, expect, test, vi } from "vitest";

import { fetchSeoulLunchWeather, parseLunchWeather } from "@/lib/lunch/weather";

/** Shape of an Open-Meteo /v1/forecast response for today in Asia/Seoul. */
function forecast(at12: { code: number; apparent: number; precipitation: number; snowfall?: number }, probability: number) {
  const hours = Array.from({ length: 24 }, (_, h) => `2026-12-10T${String(h).padStart(2, "0")}:00`);
  const fill = (v: number, noon: number) => hours.map((_, h) => (h === 12 ? noon : v));
  return {
    timezone: "Asia/Seoul",
    hourly: {
      time: hours,
      weather_code: fill(0, at12.code),
      apparent_temperature: fill(20, at12.apparent),
      precipitation: fill(0, at12.precipitation),
      snowfall: fill(0, at12.snowfall ?? 0),
    },
    daily: { time: ["2026-12-10"], precipitation_probability_max: [probability] },
  };
}

describe("Open-Meteo 응답 해석 (수용 기준 2, 3)", () => {
  test("12시 예보로 하늘 상태, 체감온도, 강수확률, 날씨 유형을 만든다", () => {
    expect(parseLunchWeather(forecast({ code: 61, apparent: 0.3, precipitation: 0.4 }, 100))).toEqual({
      sky: "비",
      apparentTemperature: 0,
      precipitationProbability: 100,
      weatherType: "rain",
    });
  });

  test("12시 이외 시간의 값은 쓰지 않는다", () => {
    expect(parseLunchWeather(forecast({ code: 0, apparent: 31.4, precipitation: 0 }, 0))).toEqual({
      sky: "맑음",
      apparentTemperature: 31,
      precipitationProbability: 0,
      weatherType: "hot",
    });
  });

  test("12시에 눈이 오면 비·눈이다", () => {
    const w = parseLunchWeather(forecast({ code: 73, apparent: -6, precipitation: 0, snowfall: 0.7 }, 30));
    expect(w.sky).toBe("눈");
    expect(w.weatherType).toBe("rain");
  });

  test("구름 조금과 흐림을 구분한다", () => {
    expect(parseLunchWeather(forecast({ code: 2, apparent: 17, precipitation: 0 }, 20)).sky).toBe("구름 조금");
    expect(parseLunchWeather(forecast({ code: 3, apparent: -4, precipitation: 0 }, 10))).toMatchObject({
      sky: "흐림",
      weatherType: "cold",
    });
  });
});

describe("서울 날씨 불러오기 (수용 기준 11)", () => {
  test("서울 좌표와 Asia/Seoul 시간대로 오늘 예보를 요청한다", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => Response.json(forecast({ code: 1, apparent: 15, precipitation: 0 }, 20)));
    const weather = await fetchSeoulLunchWeather(fetchImpl);
    expect(weather?.weatherType).toBe("normal");
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe("https://api.open-meteo.com/v1/forecast");
    expect(url.searchParams.get("timezone")).toBe("Asia/Seoul");
    expect(Number(url.searchParams.get("latitude"))).toBeCloseTo(37.57, 1);
    expect(Number(url.searchParams.get("longitude"))).toBeCloseTo(126.98, 1);
  });

  test("요청이 실패하면 null을 돌려준다", async () => {
    expect(await fetchSeoulLunchWeather(async () => new Response("oops", { status: 503 }))).toBeNull();
    expect(
      await fetchSeoulLunchWeather(async () => {
        throw new TypeError("network down");
      })
    ).toBeNull();
  });

  test("Open-Meteo가 응답하지 않으면 기다리다 null을 돌려준다", async () => {
    vi.useFakeTimers();
    try {
      const hanging: typeof fetch = (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal!.reason));
        });
      const pending = fetchSeoulLunchWeather(hanging);
      await vi.advanceTimersByTimeAsync(10_000);
      await expect(pending).resolves.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  test("응답에 12시 값이 없으면 null을 돌려준다", async () => {
    expect(await fetchSeoulLunchWeather(async () => Response.json({ hourly: { time: [] }, daily: {} }))).toBeNull();
  });
});
