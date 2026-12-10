import { TodayRoulette } from "@/components/lunch/today-roulette";
import { fetchSeoulLunchWeather } from "@/lib/lunch/weather";

export default async function Home() {
  const weather = await fetchSeoulLunchWeather();
  return <TodayRoulette weather={weather} />;
}
