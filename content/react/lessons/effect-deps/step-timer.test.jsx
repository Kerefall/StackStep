const value = () => Number(screen.getByText(/Счёт/).textContent.replace("Счёт: ", ""));
await test("счёт не застревает", async () => {
  render(<StepTimer step={2} />);
  await waitFor(() => assert(value() >= 6, "счёт остановился"));
});
await test("новый шаг учитывается", async () => {
  const { rerender } = render(<StepTimer step={1} />);
  await waitFor(() => assert(value() >= 1));
  rerender(<StepTimer step={1000} />);
  await waitFor(() => assert(value() >= 2000, "шаг остался прежним"));
});
await test("интервал не пересоздаётся на каждом тике", async () => {
  const original = globalThis.setInterval;
  let created = 0;
  globalThis.setInterval = (fn, ms, ...rest) => { if (ms === 20) created++; return original(fn, ms, ...rest); };
  try {
    const { unmount } = render(<StepTimer step={1} />);
    await waitFor(() => assert(value() >= 3));
    unmount();
    assertEqual(created, 1);
  } finally {
    globalThis.setInterval = original;
  }
});
