await test("клик передаёт оценку", async () => {
  const onRate = mockFn();
  render(<Rating onRate={onRate} />);
  await click(screen.getByRole("button", { name: "Отлично" }));
  await click(screen.getByRole("button", { name: "Плохо" }));
  await click(screen.getByRole("button", { name: "Нормально" }));
  assertEqual(onRate.calls.map((args) => args[0]), [3, 1, 2]);
});
await test("до клика ничего не вызвано", () => {
  const onRate = mockFn();
  render(<Rating onRate={onRate} />);
  assertEqual(onRate.calls.length, 0);
});
