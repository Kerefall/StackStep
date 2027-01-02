await test("валюта", () => {
  const { container, rerender } = render(<PriceTag value={100} />);
  assertEqual(container.innerHTML, "<span>100 ₽</span>");
  rerender(<PriceTag value={0} currency="EUR" />);
  assertEqual(container.innerHTML, "<span>0 €</span>");
});
await test("кнопка", async () => {
  const onClick = mockFn();
  render(<PriceTag value={7} onClick={onClick} />);
  await click(screen.getByRole("button", { name: "7 ₽" }));
  assertEqual(onClick.calls.length, 1);
});
