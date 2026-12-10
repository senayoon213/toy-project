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

export function spinDurationMs(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? 300 : 4200;
}

/** 앞뒤 공백을 지우고 8자까지만 남긴다. 비어 있으면 빈 문자열. */
export function clampMenuName(value: string): string {
  return [...value.trim()].slice(0, MENU_NAME_MAX_LENGTH).join("");
}
