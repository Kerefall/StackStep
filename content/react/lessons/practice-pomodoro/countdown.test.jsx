const btn = (name) => screen.getByRole("button", { name });
await test("отсчёт доходит до нуля", async () => {
  const onFinish = mockFn();
  render(<Countdown seconds={3} tick={20} onFinish={onFinish} />);
  assert(screen.getByText("Осталось: 3"));
  await click(btn("Старт"));
  await screen.findByText("Время вышло");
  await act(() => sleep(80));
  assert(screen.getByText("Осталось: 0"));
  assertEqual(onFinish.calls.length, 1);
  assertEqual(btn("Старт").disabled, true);
});
await test("пауза останавливает", async () => {
  render(<Countdown seconds={100} tick={20} />);
  await click(btn("Старт"));
  await waitFor(() => assert(!screen.queryByText("Осталось: 100")));
  await click(btn("Пауза"));
  const text = screen.getByText(/Осталось/).textContent;
  await act(() => sleep(80));
  assertEqual(screen.getByText(/Осталось/).textContent, text);
  assert(btn("Старт"));
});
await test("сброс", async () => {
  render(<Countdown seconds={2} tick={20} />);
  await click(btn("Старт"));
  await screen.findByText("Время вышло");
  await click(btn("Сброс"));
  assert(screen.getByText("Осталось: 2"));
  assertEqual(screen.queryByText("Время вышло"), null);
  await act(() => sleep(60));
  assert(screen.getByText("Осталось: 2"), "после сброса отсчёт стоит");
});
await test("без onFinish ошибок нет", async () => {
  render(<Countdown seconds={1} tick={20} />);
  await click(btn("Старт"));
  assert(await screen.findByText("Время вышло"));
});
