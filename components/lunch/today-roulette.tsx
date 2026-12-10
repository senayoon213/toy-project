"use client";

import dynamic from "next/dynamic";

import { RouletteSkeleton } from "@/components/lunch/roulette-shell";
import type { LunchWeather } from "@/lib/lunch/weather";

// 후보를 무작위로 뽑으므로 브라우저에서만 그린다. 서버 HTML과 어긋나지 않고, 새로고침마다 새로 뽑힌다.
const LunchRoulette = dynamic(() => import("@/components/lunch/lunch-roulette").then((m) => m.LunchRoulette), {
  ssr: false,
  loading: () => <RouletteSkeleton />,
});

export function TodayRoulette({ weather }: { weather: LunchWeather | null }) {
  return <LunchRoulette weather={weather} />;
}
