import { SEGMENT_ANGLE, segmentAtPointer, SPIN_EASING_CSS } from "@/lib/lunch/roulette";

/** 이웃 칸끼리 겹치지 않는 파스텔 순서 (docs/decisions/visual-identity.md). */
const SEGMENT_FILLS = [1, 2, 3, 4, 5, 2, 3].map((n) => `var(--chart-${n})`);
const RADIUS = 190;

function point(angle: number, radius: number) {
  const t = ((angle - 90) * Math.PI) / 180;
  return `${radius * Math.cos(t)} ${radius * Math.sin(t)}`;
}

function labelSize(name: string) {
  const length = [...name].length;
  if (length <= 2) return 24;
  if (length === 3) return 22;
  if (length === 4) return 19;
  if (length <= 6) return 15;
  return 13;
}

export function RouletteWheel({
  menus,
  rotation,
  durationMs,
  highlight,
}: {
  menus: readonly string[];
  rotation: number;
  durationMs: number;
  /** 결과 칸. 나머지 칸은 흐려진다. */
  highlight: number | null;
}) {
  return (
    <div className="relative aspect-square w-[max(260px,min(420px,86vw,calc(100dvh-420px)))]">
      <div
        aria-hidden
        className="absolute top-[-6px] left-1/2 z-10 -translate-x-1/2 border-x-16 border-t-28 border-x-transparent border-t-foreground"
      />
      <svg
        role="img"
        aria-label="메뉴 룰렛"
        data-pointer-segment={segmentAtPointer(rotation)}
        viewBox="-200 -200 400 400"
        // 회전한 네모 SVG의 모서리가 아래 "메뉴 바꾸기" 버튼을 덮지 않게, 룰렛은 클릭을 받지 않는다.
        className="pointer-events-none size-full"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: durationMs ? `transform ${durationMs}ms ${SPIN_EASING_CSS}` : "none",
        }}
      >
        {menus.map((menu, i) => {
          const dimmed = highlight !== null && highlight !== i;
          const mid = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
          return (
            <g key={i} opacity={dimmed ? 0.35 : 1}>
              <path
                d={`M0 0 L${point(i * SEGMENT_ANGLE, RADIUS)} A${RADIUS} ${RADIUS} 0 0 1 ${point((i + 1) * SEGMENT_ANGLE, RADIUS)} Z`}
                fill={SEGMENT_FILLS[i]}
                stroke="var(--background)"
                strokeWidth={4}
              />
              <text
                data-testid="segment-label"
                transform={`rotate(${mid - 90}) translate(${RADIUS * 0.6} 0)`}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={labelSize(menu)}
                fill="var(--foreground)"
                className="font-display font-bold"
              >
                {menu}
              </text>
            </g>
          );
        })}
        <circle r={RADIUS} fill="none" stroke="var(--foreground)" strokeWidth={6} />
      </svg>
      <div
        aria-hidden
        className="absolute inset-0 m-auto size-[18%] rounded-full border-4 border-foreground bg-background"
      />
    </div>
  );
}
