import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import Home from "@/app/page";

afterEach(() => vi.unstubAllGlobals());

function noonForecast(code: number, apparent: number, probability: number) {
  const time = Array.from({ length: 24 }, (_, h) => `2026-12-10T${String(h).padStart(2, "0")}:00`);
  const at = (noon: number) => time.map((_, h) => (h === 12 ? noon : 0));
  return {
    hourly: { time, weather_code: at(code), apparent_temperature: at(apparent), precipitation: at(0), snowfall: at(0) },
    daily: { precipitation_probability_max: [probability] },
  };
}

test("홈 화면은 오늘 서울 12시 날씨로 룰렛을 채운다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(noonForecast(0, 31, 0))));
  render(await Home());

  expect(await screen.findByRole("img", { name: "메뉴 룰렛" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: "밥먹으러 가자" })).toBeInTheDocument();
  expect(screen.getByTestId("weather-summary")).toHaveTextContent("맑음 · 체감 31°C · 강수확률 0%");
  expect(screen.getByTestId("weather-summary")).toHaveTextContent("더운 날 메뉴");
});

test("날씨를 불러오지 못해도 홈 화면은 보통 날 메뉴로 열린다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
  render(await Home());

  expect(await screen.findByRole("alert")).toHaveTextContent("오늘 날씨를 불러오지 못했어요");
  expect(screen.getByTestId("weather-summary")).toHaveTextContent("보통 날 메뉴");
});
