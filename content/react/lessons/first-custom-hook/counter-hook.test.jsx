await test("без аргументов", () => {
  const { result } = renderHook(() => useCounter());
  assertEqual(result.current.count, 0);
  act(() => result.current.increment());
  assertEqual(result.current.count, 1);
  act(() => result.current.decrement());
  act(() => result.current.decrement());
  assertEqual(result.current.count, 0);
});
await test("несколько вызовов подряд", () => {
  const { result } = renderHook(() => useCounter({ max: 10 }));
  act(() => { result.current.increment(); result.current.increment(); });
  assertEqual(result.current.count, 2);
});
await test("компонент соблюдает границы", async () => {
  render(<Seats />);
  const btn = (name) => screen.getByRole("button", { name });
  assert(screen.getByText("Гостей: 2"));
  for (let i = 0; i < 4; i++) await click(btn("+"));
  assert(screen.getByText("Гостей: 4"));
  await click(btn("Сбросить"));
  assert(screen.getByText("Гостей: 2"));
  for (let i = 0; i < 3; i++) await click(btn("−"));
  assert(screen.getByText("Гостей: 1"));
});
