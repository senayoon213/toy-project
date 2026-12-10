/** 룰렛 틱 소리. 파일 없이 Web Audio로 만든다 (result-effects 수용 기준 12). */
export interface TickSound {
  /** 사용자가 누른 순간 불러야 브라우저가 소리를 허락한다. 확인용 틱을 한 번 낸다. */
  enable(): void;
  /** 예약된 틱을 멈추고 끈다. */
  disable(): void;
  /** 지금부터 offsetsMs 뒤마다 틱을 낸다. 앞서 예약한 틱은 버린다. 꺼져 있으면 아무것도 하지 않는다. */
  schedule(offsetsMs: readonly number[]): void;
  /** 예약된 틱을 버린다. */
  cancel(): void;
}

const TICK_SECONDS = 0.05;

export function createTickSound(): TickSound {
  let context: AudioContext | null = null;
  let enabled = false;
  // 한 번 돌 때 예약한 틱이 모두 이 묶음을 거친다. 끊으면 남은 틱이 한꺼번에 사라진다.
  let bus: GainNode | null = null;

  function tickAt(ctx: AudioContext, output: AudioNode, at: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1500, at);
    osc.frequency.exponentialRampToValueAtTime(700, at + 0.04);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + TICK_SECONDS);
    osc.connect(gain).connect(output);
    osc.start(at);
    osc.stop(at + TICK_SECONDS + 0.01);
  }

  function cancel() {
    bus?.disconnect();
    bus = null;
  }

  return {
    enable() {
      enabled = true;
      context ??= new AudioContext();
      void context.resume();
      tickAt(context, context.destination, context.currentTime);
    },
    disable() {
      enabled = false;
      cancel();
    },
    schedule(offsetsMs) {
      if (!enabled || !context) return;
      cancel();
      bus = context.createGain();
      bus.connect(context.destination);
      const start = context.currentTime;
      for (const ms of offsetsMs) tickAt(context, bus, start + ms / 1000);
    },
    cancel,
  };
}
