"use client";

import { CircleAlertIcon, PencilIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MenuEditorDialog } from "@/components/lunch/menu-editor-dialog";
import { RouletteShell } from "@/components/lunch/roulette-shell";
import { RouletteWheel } from "@/components/lunch/roulette-wheel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MENU_RULES, pickCandidates } from "@/lib/lunch/menu-rules";
import { clampMenuName, pickWinner, rotationToShow, spinDurationMs } from "@/lib/lunch/roulette";
import type { LunchWeather } from "@/lib/lunch/weather";

type Phase = { kind: "ready" } | { kind: "spinning" } | { kind: "result"; winner: number };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function LunchRoulette({ weather }: { weather: LunchWeather | null }) {
  const weatherType = weather?.weatherType ?? "normal";
  // 이 컴포넌트는 브라우저에서만 그린다(today-roulette.tsx). 그래서 새로고침할 때마다 후보를 새로 뽑는다.
  const [menus, setMenus] = useState(() => pickCandidates(weatherType));
  const [rotation, setRotation] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: "ready" });
  const [editorOpen, setEditorOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const spinning = phase.kind === "spinning";

  function spin() {
    if (spinning) return;
    const winner = pickWinner();
    const duration = spinDurationMs(prefersReducedMotion());
    setDurationMs(duration);
    setRotation((current) => rotationToShow(winner, current));
    setPhase({ kind: "spinning" });
    timer.current = setTimeout(() => setPhase({ kind: "result", winner }), duration);
  }

  function saveNames(drafts: string[]) {
    setMenus((current) => current.map((menu, i) => clampMenuName(drafts[i] ?? "") || menu));
    setPhase({ kind: "ready" });
    setEditorOpen(false);
  }

  return (
    <RouletteShell
      weather={
        weather ? (
          <>
            <span>서울 오늘 12시</span>
            <span className="text-muted-foreground">
              {weather.sky} · 체감 {weather.apparentTemperature}°C · 강수확률 {weather.precipitationProbability}%
            </span>
            <span className="font-bold text-primary">{MENU_RULES[weatherType].label} 메뉴</span>
          </>
        ) : (
          <>
            <span>서울 · 날씨 정보 없음</span>
            <span className="font-bold text-primary">{MENU_RULES.normal.label} 메뉴</span>
          </>
        )
      }
      notice={
        weather ? null : (
          <Alert className="max-w-md text-left">
            <CircleAlertIcon />
            <AlertTitle>오늘 날씨를 불러오지 못했어요</AlertTitle>
            <AlertDescription>보통 날 메뉴로 룰렛을 채웠어요. 그대로 돌려도 돼요.</AlertDescription>
          </Alert>
        )
      }
      wheel={
        <RouletteWheel
          menus={menus}
          rotation={rotation}
          durationMs={durationMs}
          highlight={phase.kind === "result" ? phase.winner : null}
        />
      }
      editButton={
        <>
          <Button variant="ghost" size="sm" disabled={spinning} onClick={() => setEditorOpen(true)}>
            <PencilIcon data-icon="inline-start" />
            메뉴 바꾸기
          </Button>
          <MenuEditorDialog open={editorOpen} onOpenChange={setEditorOpen} menus={menus} onSave={saveNames} />
        </>
      }
      result={
        phase.kind === "result" ? (
          <>
            <span className="text-lg text-muted-foreground">오늘 점심은</span>
            <span data-testid="result-menu" className="font-display text-5xl font-bold text-primary">
              {menus[phase.winner]}
            </span>
          </>
        ) : (
          <span className="text-lg text-muted-foreground">
            {spinning ? "두근두근…" : "버튼을 눌러 오늘 점심을 정해요"}
          </span>
        )
      }
      spinButton={
        <Button size="lg" className="h-14 min-w-56 px-9 text-xl font-bold" disabled={spinning} onClick={spin}>
          {spinning ? "돌아가는 중…" : phase.kind === "result" ? "다시 돌리기" : "룰렛 돌리기"}
        </Button>
      }
    />
  );
}
