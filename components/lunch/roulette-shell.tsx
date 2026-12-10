import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** 첫 화면의 순서: 제목 → 날씨 → (안내) → 룰렛 → 메뉴 바꾸기 → 결과 → 돌리기 → 횟수 안내 → 출처. */
export function RouletteShell({
  weather,
  notice,
  wheel,
  editButton,
  result,
  spinButton,
  spinHint,
}: {
  weather: ReactNode;
  notice?: ReactNode;
  wheel: ReactNode;
  editButton: ReactNode;
  result: ReactNode;
  spinButton: ReactNode;
  spinHint?: ReactNode;
}) {
  // 횟수 안내 줄이 늘어난 만큼 결과 높이, 출처 위 간격, 맨 아래 여백을 줄여 룰렛 크기를 지킨다 (respin-limit 수용 기준 12).
  return (
    <main className="flex flex-1 flex-col items-center gap-4 px-4 pt-5 pb-3 text-center">
      <h1 className="font-display text-4xl font-bold">밥먹으러 가자</h1>
      <div
        data-testid="weather-summary"
        aria-live="polite"
        className="flex min-h-10 flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-3xl bg-muted px-4 py-2"
      >
        {weather}
      </div>
      {notice}
      {wheel}
      <div className="-mt-1.5">{editButton}</div>
      <div aria-live="polite" className="flex min-h-20 flex-col justify-center gap-0.5">
        {result}
      </div>
      <div className="flex flex-col items-center gap-1">
        {spinButton}
        {spinHint}
      </div>
      <p className="text-[0.8125rem] text-muted-foreground">
        Weather data by{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">
          Open-Meteo.com
        </a>
      </p>
    </main>
  );
}

/** 날씨를 불러오는 동안의 화면 (수용 기준 10). */
export function RouletteSkeleton() {
  return (
    <RouletteShell
      weather={<Skeleton aria-label="날씨 불러오는 중" className="h-6 w-56 rounded-full" />}
      wheel={
        <Skeleton className="aspect-square w-[max(260px,min(420px,86vw,calc(100dvh-420px)))] rounded-full" />
      }
      editButton={
        <Button variant="ghost" size="sm" disabled>
          메뉴 바꾸기
        </Button>
      }
      result={null}
      spinButton={
        <Button size="lg" className="h-14 min-w-56 px-9 text-xl font-bold" disabled>
          날씨 불러오는 중…
        </Button>
      }
    />
  );
}
