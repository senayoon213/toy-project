import { classifyWeather, type WeatherType } from "@/lib/lunch/menu-rules";

/** Open-Meteo Forecast API. https://open-meteo.com/en/docs */
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const SEOUL = { latitude: 37.5665, longitude: 126.978 };
const LUNCH_HOUR = "12:00";
/** 여러 명이 동시에 열어도 Open-Meteo를 매번 부르지 않도록 30분 동안 재사용한다. */
export const WEATHER_REVALIDATE_SECONDS = 1800;
const WEATHER_TIMEOUT_MS = 5000;

export interface LunchWeather {
  /** 12시 하늘 상태 (예: 비, 맑음) */
  sky: string;
  /** 12시 체감온도, 반올림한 °C */
  apparentTemperature: number;
  /** 오늘 최대 강수확률(%) */
  precipitationProbability: number;
  weatherType: WeatherType;
}

interface ForecastResponse {
  hourly?: {
    time?: string[];
    weather_code?: number[];
    apparent_temperature?: number[];
    precipitation?: number[];
    snowfall?: number[];
  };
  daily?: { precipitation_probability_max?: number[] };
}

/** WMO weather code → 화면에 보이는 하늘 상태. */
function skyFromWeatherCode(code: number): string {
  if (code === 0) return "맑음";
  if (code === 1 || code === 2) return "구름 조금";
  if (code === 3) return "흐림";
  if (code === 45 || code === 48) return "안개";
  if (code >= 51 && code <= 57) return "이슬비";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "눈";
  if (code >= 95) return "뇌우";
  return "비";
}

function isPrecipitationCode(code: number): boolean {
  return code >= 51;
}

/** 오늘 12시 예보를 점심 날씨로 바꾼다. 12시 값이 없으면 예외를 던진다. */
export function parseLunchWeather(json: unknown): LunchWeather {
  const { hourly, daily } = json as ForecastResponse;
  const index = hourly?.time?.findIndex((t) => t.endsWith(`T${LUNCH_HOUR}`)) ?? -1;
  const code = hourly?.weather_code?.[index];
  const apparent = hourly?.apparent_temperature?.[index];
  const probability = daily?.precipitation_probability_max?.[0];
  if (index < 0 || code == null || apparent == null || probability == null) {
    throw new Error("Open-Meteo response has no 12:00 forecast");
  }
  const precipitation = hourly?.precipitation?.[index] ?? 0;
  const snowfall = hourly?.snowfall?.[index] ?? 0;

  return {
    sky: skyFromWeatherCode(code),
    apparentTemperature: Math.round(apparent),
    precipitationProbability: probability,
    weatherType: classifyWeather({
      isPrecipitating: precipitation > 0 || snowfall > 0 || isPrecipitationCode(code),
      precipitationProbability: probability,
      apparentTemperature: apparent,
    }),
  };
}

/** 오늘 서울 12시 날씨. 불러오지 못하면 null. */
export async function fetchSeoulLunchWeather(fetchImpl: typeof fetch = fetch): Promise<LunchWeather | null> {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: String(SEOUL.latitude),
    longitude: String(SEOUL.longitude),
    hourly: "weather_code,apparent_temperature,precipitation,snowfall",
    daily: "precipitation_probability_max",
    timezone: "Asia/Seoul",
    forecast_days: "1",
  }).toString();

  // 응답이 없으면 기다리지 않고 보통 날 메뉴로 넘어간다 (수용 기준 11).
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      next: { revalidate: WEATHER_REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    return parseLunchWeather(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
