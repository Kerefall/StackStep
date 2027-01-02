await test("начальные значения", async () => {
  const onOrder = mockFn();
  render(<OrderForm onOrder={onOrder} />);
  await click(screen.getByRole("button", { name: "Заказать" }));
  assertEqual(onOrder.calls, [[{ product: "tea", count: 1, gift: false }]]);
});
await test("изменённые значения", async () => {
  const onOrder = mockFn();
  render(<OrderForm onOrder={onOrder} />);
  await selectOption(screen.getByLabelText("Товар"), "coffee");
  await clear(screen.getByLabelText("Количество"));
  await type(screen.getByLabelText("Количество"), "12");
  await click(screen.getByLabelText("Подарочная упаковка"));
  await click(screen.getByRole("button", { name: "Заказать" }));
  assertEqual(onOrder.calls, [[{ product: "coffee", count: 12, gift: true }]]);
});
