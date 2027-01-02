await test("значение переживает перезапуск", async () => {
  const { unmount } = render(<Reader />);
  assert(screen.getByText("Размер: 16"));
  await click(screen.getByRole("button", { name: "Крупнее" }));
  assertEqual(localStorage.getItem("font"), "18");
  unmount();
  render(<Reader />);
  assert(screen.getByText("Размер: 18"));
});
await test("ложные значения не теряются", () => {
  localStorage.setItem("flag", "false");
  const { result } = renderHook(() => useStoredState("flag", true));
  assertEqual(result.current[0], false);
});
await test("испорченная строка", () => {
  localStorage.setItem("broken", "{oops");
  const { result } = renderHook(() => useStoredState("broken", "запас"));
  assertEqual(result.current[0], "запас");
});
await test("объекты и функция обновления", () => {
  const { result } = renderHook(() => useStoredState("obj", { n: 1 }));
  act(() => result.current[1]((o) => ({ n: o.n + 1 })));
  assertEqual(result.current[0], { n: 2 });
  assertEqual(JSON.parse(localStorage.getItem("obj")), { n: 2 });
});
