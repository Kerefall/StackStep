const btn = (name) => screen.getByRole("button", { name });
await test("прибавление и убавление", async () => {
  render(<Booking />);
  assertEqual(btn("−").disabled, true);
  await click(btn("+"));
  await click(btn("+"));
  assert(screen.getByText("Мест: 3"));
  await click(btn("−"));
  assert(screen.getByText("Мест: 2"));
  assertEqual(btn("−").disabled, false);
});
await test("максимум", async () => {
  render(<Booking />);
  assertEqual(screen.queryByText("Это максимум"), null);
  for (let i = 0; i < 6; i++) await click(btn("+"));
  assert(screen.getByText("Мест: 5"));
  assert(screen.getByText("Это максимум"));
});
await test("сброс", async () => {
  render(<Booking />);
  await click(btn("+"));
  await click(btn("Сбросить"));
  assert(screen.getByText("Мест: 1"));
});
