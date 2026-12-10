"use client";

import { type RefObject, useEffect, useRef } from "react";

export type ConfettiBurst = { id: number; size: "small" | "big" };

/** docs/decisions/visual-identity.md의 파스텔 칸 색과 기본 색. */
const COLOR_TOKENS = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5", "--primary"];
const LIFE_FRAMES = 200;
const FADE_FRAMES = 60;
const STEP_MS = 1000 / 60;

type Piece = { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; vr: number; color: string; life: number };

function launch(pieces: Piece[], colors: string[], x: number, y: number, count: number, angle: number, spread: number, power: number) {
  for (let i = 0; i < count; i++) {
    const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const v = power * (0.55 + Math.random() * 0.6);
    pieces.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length]!,
      life: 0,
    });
  }
}

/**
 * 결과가 나올 때 터지는 색종이 (result-effects 수용 기준 6–9). burst.id가 바뀔 때마다 한 번 터진다.
 * 화면 전체를 덮지만 클릭을 받지 않고, 메뉴 바꾸기 창(z-50)보다 아래에 있다.
 */
export function Confetti({ burst, origin }: { burst: ConfettiBurst | null; origin: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = burst && canvas?.getContext("2d");
    if (!burst || !canvas || !ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const style = getComputedStyle(document.documentElement);
    const colors = COLOR_TOKENS.map((token) => style.getPropertyValue(token).trim());
    const box = origin.current?.getBoundingClientRect();
    const cx = box ? box.left + box.width / 2 : width / 2;
    const cy = box ? box.top + box.height / 2 : height / 2;

    const pieces: Piece[] = [];
    if (burst.size === "big") {
      launch(pieces, colors, cx, cy, 140, -90, 100, 19);
      launch(pieces, colors, 0, height * 0.75, 70, -60, 40, 17);
      launch(pieces, colors, width, height * 0.75, 70, -120, 40, 17);
    } else {
      launch(pieces, colors, cx, cy, 70, -90, 70, 15);
    }

    let frame = 0;
    let alive = pieces;
    let last: number | null = null;
    let pending = 0;
    // 화면 주사율과 상관없이 같은 빠르기로 움직이도록, 지난 시간만큼 60Hz 단위로 계산한다.
    const step = (now: number) => {
      pending = Math.min(pending + (last === null ? STEP_MS : now - last), STEP_MS * 6);
      last = now;
      for (; pending >= STEP_MS; pending -= STEP_MS) {
        for (const p of alive) {
          p.life++;
          p.vy += 0.22;
          p.vx = p.vx * 0.985 + Math.sin(p.life / 9 + p.rot) * 0.04;
          p.vy *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
        }
      }
      ctx.clearRect(0, 0, width, height);
      alive = alive.filter((p) => p.life < LIFE_FRAMES && p.y < height + 20);
      for (const p of alive) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.max(0, (LIFE_FRAMES - p.life) / FADE_FRAMES));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive.length) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [burst, origin]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="confetti"
      data-burst={burst?.size}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 size-full"
    />
  );
}
