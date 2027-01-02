await test("заказ появляется после загрузки", async () => {
  const { rerender } = render(<Order order={null} />);
  assert(screen.getByText("Загрузка…"));
  rerender(<Order order={{ id: 7, note: "Позвонить" }} />);
  assert(screen.getByText("Заказ № 7"));
  assertEqual(screen.queryByText("Позвонить"), null);
  await click(screen.getByRole("button", { name: "Комментарий" }));
  assert(screen.getByText("Позвонить"));
  await click(screen.getByRole("button", { name: "Собран" }));
  assert(screen.getByText("Готов к отправке"));
});
await test("заказ может снова исчезнуть", () => {
  const { rerender } = render(<Order order={{ id: 7, note: "х" }} />);
  rerender(<Order order={null} />);
  assert(screen.getByText("Загрузка…"));
});
