import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { LunchRoulette } from "@/components/lunch/lunch-roulette";
import { RouletteSkeleton } from "@/components/lunch/roulette-shell";
import { MENU_RULES } from "@/lib/lunch/menu-rules";
import type { LunchWeather } from "@/lib/lunch/weather";

const sound = vi.hoisted(() => ({ enable: vi.fn(), disable: vi.fn(), schedule: vi.fn(), cancel: vi.fn() }));
vi.mock("@/lib/lunch/tick-sound", () => ({ createTickSound: () => sound }));

const rainy: LunchWeather = { sky: "비", apparentTemperature: 0, precipitationProbability: 100, weatherType: "rain" };

function wheelLabels() {
  return within(screen.getByRole("img", { name: "메뉴 룰렛" }))
    .getAllByTestId("segment-label")
    .map((el) => el.textContent);
}

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

/** Clicks spin and runs the spin to completion; returns the result menu text. */
function spinToEnd(buttonName: RegExp | string = "룰렛 돌리기") {
  fireEvent.click(screen.getByRole("button", { name: buttonName }));
  act(() => vi.advanceTimersByTime(5000));
  return screen.getByTestId("result-menu").textContent;
}

beforeEach(() => {
  vi.useFakeTimers();
  mockReducedMotion(false);
  // jsdom에는 캔버스 그리기가 없다. 색종이는 그릴 곳이 없으면 조용히 건너뛴다.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  Object.values(sound).forEach((fn) => fn.mockClear());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("첫 화면 (수용 기준 1, 2, 4)", () => {
  test("날씨 요약과 오늘 날씨 유형 메뉴 7칸을 보여 준다", () => {
    render(<LunchRoulette weather={rainy} />);
    const summary = screen.getByTestId("weather-summary");
    expect(summary).toHaveTextContent("서울 오늘 12시");
    expect(summary).toHaveTextContent("비 · 체감 0°C · 강수확률 100%");
    expect(summary).toHaveTextContent("비·눈 메뉴");

    const labels = wheelLabels();
    expect(labels).toHaveLength(7);
    expect(new Set(labels).size).toBe(7);
    for (const menu of labels) expect(MENU_RULES.rain.menus).toContain(menu);

    expect(screen.getByRole("button", { name: "룰렛 돌리기" })).toBeEnabled();
    expect(screen.getByRole("button", { name: /메뉴 바꾸기/ })).toBeEnabled();
    expect(screen.getByText("버튼을 눌러 오늘 점심을 정해요")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open-Meteo.com" })).toHaveAttribute("href", "https://open-meteo.com/");
  });
});

describe("돌리기 (수용 기준 5, 7, 8)", () => {
  test("도는 동안 버튼이 잠기고, 멈추면 화살표가 가리킨 칸이 결과로 나온다", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // 7칸 중 4번째(index 3)
    render(<LunchRoulette weather={rainy} />);
    const labels = wheelLabels();

    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    expect(screen.getByRole("button", { name: "돌아가는 중…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /메뉴 바꾸기/ })).toBeDisabled();
    expect(screen.queryByTestId("result-menu")).toBeNull();

    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByTestId("result-menu")).toBeNull();
    act(() => vi.advanceTimersByTime(2000));

    expect(screen.getByText("오늘 점심은")).toBeInTheDocument();
    expect(screen.getByTestId("result-menu")).toHaveTextContent(labels[3]!);
    expect(screen.getByRole("img", { name: "메뉴 룰렛" })).toHaveAttribute("data-pointer-segment", "3");
    expect(screen.getByRole("button", { name: "다시 돌리기" })).toBeEnabled();
  });

  test("다시 돌리기는 같은 7칸으로 돈다", () => {
    render(<LunchRoulette weather={rainy} />);
    const before = wheelLabels();
    spinToEnd();
    spinToEnd("다시 돌리기");
    expect(wheelLabels()).toEqual(before);
  });
});

describe("다시 돌리기 횟수 제한 (respin-limit 수용 기준 1–10)", () => {
  const hint = () => screen.getByTestId("respin-hint");

  function openEditor() {
    fireEvent.click(screen.getByRole("button", { name: /메뉴 바꾸기/ }));
    act(() => vi.runOnlyPendingTimers());
    return screen.getByRole("dialog", { name: "메뉴 바꾸기" });
  }

  test("처음에는 다시 돌리기를 2번까지 할 수 있다고 알려 준다", () => {
    render(<LunchRoulette weather={rainy} />);
    expect(hint()).toHaveTextContent("다시 돌리기는 2번까지 할 수 있어요");
  });

  test("날씨를 불러오는 동안에는 안내가 보이지 않는다", () => {
    render(<RouletteSkeleton />);
    expect(screen.getByRole("button", { name: "날씨 불러오는 중…" })).toBeDisabled();
    expect(screen.queryByTestId("respin-hint")).toBeNull();
  });

  test("날씨를 불러오지 못해도 같은 안내가 보인다", () => {
    render(<LunchRoulette weather={null} />);
    expect(hint()).toHaveTextContent("다시 돌리기는 2번까지 할 수 있어요");
  });

  test("판마다 남은 횟수가 줄고, 두 번째 결과 뒤 버튼은 마지막 기회가 된다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    expect(screen.getByRole("button", { name: "다시 돌리기" })).toBeEnabled();
    expect(hint()).toHaveTextContent("다시 돌리기 2번 남았어요");

    spinToEnd("다시 돌리기");
    expect(screen.getByRole("button", { name: "마지막 기회!" })).toBeEnabled();
    expect(hint()).toHaveTextContent("다시 돌리기 1번 남았어요");
  });

  test("세 번째 결과는 확정되고 더 돌릴 수 없다", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // 결과는 index 3
    render(<LunchRoulette weather={rainy} />);
    const labels = wheelLabels();
    spinToEnd();
    spinToEnd("다시 돌리기");
    spinToEnd("마지막 기회!");

    expect(screen.getByText("오늘 점심은 이걸로 확정!")).toBeInTheDocument();
    expect(screen.queryByText("오늘 점심은")).toBeNull();
    expect(screen.getByTestId("result-menu")).toHaveTextContent(labels[3]!);
    expect(screen.getByRole("button", { name: "맛있게 드세요!" })).toBeDisabled();
    expect(hint()).toHaveTextContent("다시 돌리기를 모두 썼어요");
    expect(screen.getByRole("button", { name: /메뉴 바꾸기/ })).toBeEnabled();
  });

  test("도는 동안 안내는 돌기 직전 문구를 유지한다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    fireEvent.click(screen.getByRole("button", { name: "다시 돌리기" }));
    expect(screen.getByRole("button", { name: "돌아가는 중…" })).toBeDisabled();
    expect(hint()).toHaveTextContent("다시 돌리기 2번 남았어요");
  });

  test("확정 뒤 메뉴 바꾸기를 저장하면 새 판이 시작된다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    spinToEnd("다시 돌리기");
    spinToEnd("마지막 기회!");
    fireEvent.click(within(openEditor()).getByRole("button", { name: "저장" }));

    expect(screen.queryByTestId("result-menu")).toBeNull();
    expect(screen.getByRole("button", { name: "룰렛 돌리기" })).toBeEnabled();
    expect(hint()).toHaveTextContent("다시 돌리기는 2번까지 할 수 있어요");
    spinToEnd();
    expect(hint()).toHaveTextContent("다시 돌리기 2번 남았어요");
  });

  test("메뉴 바꾸기를 취소하면 횟수와 결과가 그대로다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    const menu = spinToEnd("다시 돌리기");
    fireEvent.click(within(openEditor()).getByRole("button", { name: "취소" }));

    expect(screen.getByTestId("result-menu")).toHaveTextContent(menu!);
    expect(screen.getByRole("button", { name: "마지막 기회!" })).toBeEnabled();
    expect(hint()).toHaveTextContent("다시 돌리기 1번 남았어요");
  });

  test("새로 그리면(새로고침) 횟수가 처음부터 시작한다", () => {
    const { unmount } = render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    spinToEnd("다시 돌리기");
    spinToEnd("마지막 기회!");
    unmount();
    render(<LunchRoulette weather={rainy} />);
    expect(screen.getByRole("button", { name: "룰렛 돌리기" })).toBeEnabled();
    expect(hint()).toHaveTextContent("다시 돌리기는 2번까지 할 수 있어요");
  });

  test("화면이 다시 그려지기 전에 두 번 눌러도 한 판으로 센다", () => {
    render(<LunchRoulette weather={rainy} />);
    const button = screen.getByRole("button", { name: "룰렛 돌리기" });
    act(() => {
      button.click();
      button.click();
    });
    act(() => vi.advanceTimersByTime(5000));
    expect(hint()).toHaveTextContent("다시 돌리기 2번 남았어요");
    expect(screen.getByRole("button", { name: "다시 돌리기" })).toBeEnabled();
  });

  test("남은 횟수 안내는 바뀔 때 화면 읽기 프로그램이 읽는다", () => {
    render(<LunchRoulette weather={rainy} />);
    expect(hint()).toHaveAttribute("aria-live", "polite");
  });
});

describe("소리 켜기·끄기 (result-effects 수용 기준 1–5, 10, 14)", () => {
  const toggle = (name: "소리 켜기" | "소리 끄기") => screen.getByRole("button", { name });

  test("처음에는 꺼져 있고, 꺼진 동안에는 틱을 예약하지 않는다", () => {
    render(<LunchRoulette weather={rainy} />);
    expect(toggle("소리 켜기")).toHaveAttribute("aria-pressed", "false");
    expect(toggle("소리 켜기")).toHaveAttribute("title", "소리 켜기");
    spinToEnd();
    expect(sound.enable).not.toHaveBeenCalled();
    expect(sound.schedule).not.toHaveBeenCalled();
  });

  test("켜면 소리가 준비되고, 돌릴 때 칸마다 틱을 예약한다", () => {
    render(<LunchRoulette weather={rainy} />);
    fireEvent.click(toggle("소리 켜기"));
    expect(sound.enable).toHaveBeenCalledTimes(1);
    expect(toggle("소리 끄기")).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    expect(sound.schedule).toHaveBeenCalledTimes(1);
    const offsets = sound.schedule.mock.calls[0]![0] as number[];
    expect(offsets.length).toBeGreaterThan(20);
    expect(offsets.at(-1)!).toBeLessThanOrEqual(4200);
  });

  test("도는 중에 끄면 남은 틱을 멈춘다", () => {
    render(<LunchRoulette weather={rainy} />);
    fireEvent.click(toggle("소리 켜기"));
    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    expect(toggle("소리 끄기")).toBeEnabled();
    fireEvent.click(toggle("소리 끄기"));
    expect(sound.disable).toHaveBeenCalledTimes(1);
    expect(toggle("소리 켜기")).toHaveAttribute("aria-pressed", "false");
  });

  test("확정된 뒤에도 소리 버튼을 누를 수 있다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    spinToEnd("다시 돌리기");
    spinToEnd("마지막 기회!");
    expect(toggle("소리 켜기")).toBeEnabled();
  });

  test("움직임 줄이기에서는 결과가 나올 때 한 번만 예약한다", () => {
    mockReducedMotion(true);
    render(<LunchRoulette weather={rainy} />);
    fireEvent.click(toggle("소리 켜기"));
    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    expect(sound.schedule).toHaveBeenCalledWith([300]);
  });

  test("새로 그리면(새로고침) 다시 꺼진 상태로 시작한다", () => {
    const { unmount } = render(<LunchRoulette weather={rainy} />);
    fireEvent.click(toggle("소리 켜기"));
    unmount();
    render(<LunchRoulette weather={rainy} />);
    expect(toggle("소리 켜기")).toHaveAttribute("aria-pressed", "false");
  });

  test("날씨를 불러오는 동안에는 소리 버튼이 보이지만 누를 수 없다", () => {
    render(<RouletteSkeleton />);
    expect(toggle("소리 켜기")).toBeDisabled();
  });
});

describe("색종이 (result-effects 수용 기준 6, 7, 9, 10)", () => {
  const confetti = () => screen.getByTestId("confetti");

  test("돌리기 전과 도는 동안에는 터지지 않는다", () => {
    render(<LunchRoulette weather={rainy} />);
    expect(confetti()).not.toHaveAttribute("data-burst");
    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    expect(confetti()).not.toHaveAttribute("data-burst");
  });

  test("결과가 나오면 작게, 확정 결과에서는 크게 터진다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    expect(confetti()).toHaveAttribute("data-burst", "small");
    spinToEnd("다시 돌리기");
    expect(confetti()).toHaveAttribute("data-burst", "small");
    spinToEnd("마지막 기회!");
    expect(confetti()).toHaveAttribute("data-burst", "big");
  });

  test("색종이는 클릭을 받지 않고 화면 읽기 프로그램에 숨겨진다", () => {
    render(<LunchRoulette weather={rainy} />);
    expect(confetti()).toHaveClass("pointer-events-none");
    expect(confetti()).toHaveAttribute("aria-hidden", "true");
  });

  test("움직임 줄이기에서는 터지지 않는다", () => {
    mockReducedMotion(true);
    render(<LunchRoulette weather={rainy} />);
    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId("result-menu")).toBeInTheDocument();
    expect(confetti()).not.toHaveAttribute("data-burst");
  });
});

describe("움직임 줄이기 (수용 기준 12)", () => {
  test("움직임 줄이기 설정에서는 짧게 돌고 바로 결과가 나온다", () => {
    mockReducedMotion(true);
    render(<LunchRoulette weather={rainy} />);
    fireEvent.click(screen.getByRole("button", { name: "룰렛 돌리기" }));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId("result-menu")).toBeInTheDocument();
  });
});

describe("날씨를 불러오지 못했을 때 (수용 기준 11)", () => {
  test("안내와 함께 보통 날 메뉴로 채우고, 돌릴 수 있다", () => {
    render(<LunchRoulette weather={null} />);
    expect(screen.getByRole("alert")).toHaveTextContent("오늘 날씨를 불러오지 못했어요");
    const summary = screen.getByTestId("weather-summary");
    expect(summary).toHaveTextContent("서울 · 날씨 정보 없음");
    expect(summary).toHaveTextContent("보통 날 메뉴");
    for (const menu of wheelLabels()) expect(MENU_RULES.normal.menus).toContain(menu);
    expect(screen.getByRole("button", { name: /메뉴 바꾸기/ })).toBeEnabled();
    expect(spinToEnd()).toBeTruthy();
  });
});

describe("메뉴 바꾸기 (수용 기준 17–23)", () => {
  function openEditor() {
    fireEvent.click(screen.getByRole("button", { name: /메뉴 바꾸기/ }));
    act(() => vi.runOnlyPendingTimers());
    return screen.getByRole("dialog", { name: "메뉴 바꾸기" });
  }

  test("창에는 안내와 7칸 이름이 룰렛 순서대로 채워져 있다", () => {
    render(<LunchRoulette weather={rainy} />);
    const labels = wheelLabels();
    const dialog = openEditor();
    expect(dialog).toHaveTextContent("바꾼 이름은 이 화면에서만 유지돼요. 새로고침하면 오늘 날씨 메뉴로 다시 채워져요.");
    const inputs = within(dialog).getAllByRole("textbox");
    expect(inputs.map((i) => (i as HTMLInputElement).value)).toEqual(labels);
    expect(inputs[0]!.parentElement).toHaveTextContent(`${[...labels[0]!].length}/8`);
  });

  test("저장하면 룰렛 칸과 결과에 바꾼 이름이 쓰이고, 비운 칸은 원래 이름을 유지한다", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1); // 결과는 첫 번째 칸
    render(<LunchRoulette weather={rainy} />);
    const labels = wheelLabels();
    const dialog = openEditor();
    const inputs = within(dialog).getAllByRole("textbox");
    fireEvent.change(inputs[0]!, { target: { value: "  짜장면 " } });
    fireEvent.change(inputs[1]!, { target: { value: "   " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

    expect(wheelLabels()).toEqual(["짜장면", labels[1], ...labels.slice(2)]);
    expect(spinToEnd()).toBe("짜장면");
  });

  test("취소하면 아무것도 바뀌지 않는다", () => {
    render(<LunchRoulette weather={rainy} />);
    const labels = wheelLabels();
    const dialog = openEditor();
    fireEvent.change(within(dialog).getAllByRole("textbox")[0]!, { target: { value: "짜장면" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "취소" }));
    expect(wheelLabels()).toEqual(labels);
  });

  test("한글 입력이 끝났을 때 9번째 글자는 남지 않는다", () => {
    render(<LunchRoulette weather={rainy} />);
    const input = within(openEditor()).getAllByRole("textbox")[0] as HTMLInputElement;
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "가나다라마바사아자" } });
    fireEvent.compositionEnd(input, { data: "자" });
    expect(input.value).toBe("가나다라마바사아");
    expect(screen.getByText("8/8")).toBeInTheDocument();
  });

  test("이름을 바꾸면 이전 결과가 지워지고, 이후 다시 돌려도 바꾼 이름이 유지된다", () => {
    render(<LunchRoulette weather={rainy} />);
    spinToEnd();
    const dialog = openEditor();
    fireEvent.change(within(dialog).getAllByRole("textbox")[2]!, { target: { value: "마라탕" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "저장" }));

    expect(screen.queryByTestId("result-menu")).toBeNull();
    expect(screen.getByRole("button", { name: "룰렛 돌리기" })).toBeEnabled();
    spinToEnd();
    spinToEnd("다시 돌리기");
    expect(wheelLabels()[2]).toBe("마라탕");
  });
});
