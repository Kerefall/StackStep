const pressKey = (key) => fireEvent(document, "keydown", { key });
await test("Escape закрывает, другие клавиши нет", () => {
  render(<Dialog />);
  pressKey("a");
  assert(screen.getByText("Нажмите Escape, чтобы закрыть"));
  pressKey("Escape");
  assert(screen.getByRole("button", { name: "Открыть" }));
});
await test("вызывается последняя функция, и один раз", () => {
  const first = mockFn(), second = mockFn();
  const { rerender } = renderHook(({ fn }) => useKeyPress("k", fn), { initialProps: { fn: first } });
  pressKey("k");
  rerender({ fn: second });
  pressKey("k");
  assertEqual([first.calls.length, second.calls.length], [1, 1]);
});
await test("после удаления подписки нет", () => {
  const fn = mockFn();
  const { unmount } = renderHook(() => useKeyPress("k", fn));
  unmount();
  pressKey("k");
  assertEqual(fn.calls.length, 0);
});
