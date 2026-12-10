import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { LunchRoulette } from "@/components/lunch/lunch-roulette";
import { MENU_RULES } from "@/lib/lunch/menu-rules";
import type { LunchWeather } from "@/lib/lunch/weather";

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
