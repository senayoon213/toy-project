"use client";

import { CircleAlertIcon, PencilIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MenuEditorDialog } from "@/components/lunch/menu-editor-dialog";
import { RouletteShell } from "@/components/lunch/roulette-shell";
import { RouletteWheel } from "@/components/lunch/roulette-wheel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MENU_RULES, pickCandidates } from "@/lib/lunch/menu-rules";
import { clampMenuName, pickWinner, RESPIN_LIMIT, rotationToShow, spinDurationMs } from "@/lib/lunch/roulette";
import type { LunchWeather } from "@/lib/lunch/weather";
import { cn } from "@/lib/utils";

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
  // 이 후보로 결과가 나온 판 수. 결과가 나올 때 늘어서, 도는 동안 안내 문구가 바뀌지 않는다.
  const [spinsDone, setSpinsDone] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const spinning = phase.kind === "spinning";
  const respinsLeft = RESPIN_LIMIT + 1 - spinsDone;
  const confirmed = respinsLeft <= 0;

  function spin() {
    if (spinning || confirmed) return;
    const winner = pickWinner();
    const duration = spinDurationMs(prefersReducedMotion());
    setDurationMs(duration);
    setRotation((current) => rotationToShow(winner, current));
    setPhase({ kind: "spinning" });
    // 다시 그려지기 전에 또 눌리면 앞 판의 타이머를 버려, 결과와 횟수가 마지막 판 하나로만 남게 한다.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase({ kind: "result", winner });
      setSpinsDone((n) => n + 1);
    }, duration);
  }

  function saveNames(drafts: string[]) {
    setMenus((current) => current.map((menu, i) => clampMenuName(drafts[i] ?? "") || menu));
    // 후보가 바뀌면 새 판이다 (respin-limit 수용 기준 8).
    setPhase({ kind: "ready" });
    setSpinsDone(0);
    setEditorOpen(false);
  }

  const spinLabel = spinning
    ? "돌아가는 중…"
    : spinsDone === 0
      ? "룰렛 돌리기"
      : confirmed
        ? "맛있게 드세요!"
        : respinsLeft === 1
          ? "마지막 기회!"
          : "다시 돌리기";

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
            <span className="text-lg text-muted-foreground">{confirmed ? "오늘 점심은 이걸로 확정!" : "오늘 점심은"}</span>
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
        <Button
          size="lg"
          className={cn(
            "h-14 min-w-56 px-9 text-xl font-bold",
            !spinning && respinsLeft === 1 && "bg-foreground text-background hover:bg-foreground/85"
          )}
          disabled={spinning || confirmed}
          onClick={spin}
        >
          {spinLabel}
        </Button>
      }
      spinHint={
        <p data-testid="respin-hint" aria-live="polite" className="min-h-5 text-[0.9375rem] text-muted-foreground">
          {spinsDone === 0 ? (
            `다시 돌리기는 ${RESPIN_LIMIT}번까지 할 수 있어요`
          ) : confirmed ? (
            "다시 돌리기를 모두 썼어요"
          ) : (
            <>
              다시 돌리기 <b className="text-foreground">{respinsLeft}번</b> 남았어요
            </>
          )}
        </p>
      }
    />
  );
}
