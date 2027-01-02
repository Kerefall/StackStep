await test("приходит последний текст", async () => {
  const onRemind = mockFn();
  render(<Reminder delay={30} onRemind={onRemind} />);
  await type(screen.getByLabelText("Текст"), "!");
  const before = onRemind.calls.length;
  await waitFor(() => assert(onRemind.calls.length > before));
  assertEqual(onRemind.calls.at(-1)[0], "Перерыв!");
});
await test("ввод не перезапускает интервал", async () => {
  const original = globalThis.setInterval;
  let created = 0;
  globalThis.setInterval = (fn, ms, ...rest) => { if (ms === 777) created++; return original(fn, ms, ...rest); };
  try {
    const { rerender, unmount } = render(<Reminder delay={777} onRemind={() => {}} />);
    await type(screen.getByLabelText("Текст"), "абв");
    rerender(<Reminder delay={777} onRemind={() => {}} />);
    unmount();
    assertEqual(created, 1, "сколько раз создан интервал");
  } finally {
    globalThis.setInterval = original;
  }
});
await test("новый delay перезапускает", async () => {
  const onRemind = mockFn();
  const { rerender } = render(<Reminder delay={100000} onRemind={onRemind} />);
  rerender(<Reminder delay={20} onRemind={onRemind} />);
  await waitFor(() => assert(onRemind.calls.length > 0));
});
