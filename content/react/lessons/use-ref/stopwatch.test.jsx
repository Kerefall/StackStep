const ticks = () => Number(screen.getByText(/Тиков/).textContent.replace(/\D/g, ""));
const btn = (name) => screen.getByRole("button", { name });
await test("стоп останавливает", async () => {
  render(<Ticker />);
  await click(btn("Старт"));
  await waitFor(() => assert(ticks() >= 2, "счёт не идёт"));
  await click(btn("Стоп"));
  const fixed = ticks();
  await sleep(120);
  assertEqual(ticks(), fixed);
});
await test("двойной старт не мешает остановить", async () => {
  render(<Ticker />);
  await click(btn("Старт"));
  await click(btn("Старт"));
  await click(btn("Стоп"));
  const fixed = ticks();
  await sleep(120);
  assertEqual(ticks(), fixed);
});
await test("можно продолжить", async () => {
  render(<Ticker />);
  await click(btn("Старт"));
  await waitFor(() => assert(ticks() >= 1));
  await click(btn("Стоп"));
  const fixed = ticks();
  await click(btn("Старт"));
  await waitFor(() => assert(ticks() > fixed, "счёт не продолжился"));
  await click(btn("Стоп"));
});
