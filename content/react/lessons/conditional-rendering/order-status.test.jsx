await test("новый заказ", () => {
  render(<OrderStatus status="new" trackNumber="A1" />);
  assert(screen.getByText("Заказ принят"));
  assertEqual(screen.queryByText(/Трек-номер/), null);
});
await test("в пути с номером", () => {
  render(<OrderStatus status="sent" trackNumber="RU42" />);
  assert(screen.getByText("Заказ в пути"));
  assert(screen.getByText("Трек-номер: RU42"));
});
await test("в пути без номера", () => {
  render(<OrderStatus status="sent" />);
  assert(screen.getByText("Заказ в пути"));
  assertEqual(screen.queryByText(/Трек-номер/), null);
});
await test("неизвестный статус ничего не выводит", () => {
  const { container } = render(<OrderStatus status="lost" />);
  assertEqual(container.innerHTML, "");
});
