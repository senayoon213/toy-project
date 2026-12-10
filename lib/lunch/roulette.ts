/** 룰렛 각도 계산. 칸 0은 12시 방향에서 시계 방향으로 시작하고, 화살표는 12시 방향에 있다. */

export const SEGMENT_COUNT = 7;
export const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;
export const MENU_NAME_MAX_LENGTH = 8;
/** 첫 판 뒤 다시 돌릴 수 있는 횟수. 이 횟수를 다 쓴 결과가 확정이다. */
export const RESPIN_LIMIT = 2;

const FULL_TURNS = 6;

/** 7칸 중 하나를 같은 확률로 고른다. */
export function pickWinner(random: () => number = Math.random): number {
  return Math.min(SEGMENT_COUNT - 1, Math.floor(random() * SEGMENT_COUNT));
}

/** 현재 각도에서 몇 바퀴 더 돌아 winner 칸의 가운데가 화살표 아래에 오는 각도. */
export function rotationToShow(winner: number, currentRotation: number): number {
  const base = currentRotation - (((currentRotation % 360) + 360) % 360);
  const target = 360 - (winner * SEGMENT_ANGLE + SEGMENT_ANGLE / 2);
  return base + 360 * FULL_TURNS + target;
}

/** 룰렛이 rotation만큼 시계 방향으로 돌았을 때 화살표 아래에 있는 칸. */
export function segmentAtPointer(rotation: number): number {
  const underPointer = (((360 - rotation) % 360) + 360) % 360;
  return Math.floor(underPointer / SEGMENT_ANGLE) % SEGMENT_COUNT;
}

/** 룰렛 회전 감속 곡선. 화면의 CSS transition과 틱 소리 시각이 같은 값을 쓴다. */
export const SPIN_EASING = [0.12, 0.75, 0.15, 1] as const;
export const SPIN_EASING_CSS = `cubic-bezier(${SPIN_EASING.join(",")})`;

/** 이보다 촘촘한 틱은 하나로 친다. 처음 빠른 구간이 "지잉" 하는 소리로 뭉개지지 않게 한다. */
const MIN_TICK_GAP_MS = 30;

function bezier(s: number, p1: number, p2: number) {
  const u = 1 - s;
  return 3 * p1 * u * u * s + 3 * p2 * u * s * s + s * s * s;
}

/** 감속 곡선에서 진행률 progress(0–1)에 이르는 시간 비율(0–1). 진행률 곡선이 늘 증가하므로 이분법으로 찾는다. */
function timeAtProgress(progress: number) {
  const [x1, y1, x2, y2] = SPIN_EASING;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (bezier(mid, y1, y2) < progress) lo = mid;
    else hi = mid;
  }
  return bezier((lo + hi) / 2, x1, x2);
}

/**
 * from에서 to까지 durationMs 동안 돌 때, 칸 경계가 화살표를 지나는 시각(ms, 돌기 시작부터).
 * 움직임 줄이기에서는 결과가 나오는 순간 한 번만 낸다.
 */
export function spinTickOffsets(
  from: number,
  to: number,
  durationMs: number,
  options: { reducedMotion?: boolean } = {}
): number[] {
  if (options.reducedMotion) return [durationMs];
  const offsets: number[] = [];
  for (let k = Math.floor(from / SEGMENT_ANGLE) + 1; k * SEGMENT_ANGLE <= to; k++) {
    const at = timeAtProgress((k * SEGMENT_ANGLE - from) / (to - from)) * durationMs;
    const last = offsets.at(-1);
    if (last === undefined ? at >= MIN_TICK_GAP_MS : at - last >= MIN_TICK_GAP_MS) offsets.push(Math.round(at));
  }
  return offsets;
}

export function spinDurationMs(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? 300 : 4200;
}

/** 앞뒤 공백을 지우고 8자까지만 남긴다. 비어 있으면 빈 문자열. */
export function clampMenuName(value: string): string {
  return [...value.trim()].slice(0, MENU_NAME_MAX_LENGTH).join("");
}
