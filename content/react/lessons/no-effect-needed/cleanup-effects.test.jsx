await test("каждый клик вызывает onPay", async () => {
  const onPay = mockFn();
  render(<Checkout items={[{ price: 200 }, { price: 50 }]} onPay={onPay} />);
  await click(screen.getByRole("button", { name: "Оплатить" }));
  await click(screen.getByRole("button", { name: "Оплатить" }));
  assertEqual(onPay.calls.map((c) => c[0]), [250, 250]);
});
await test("сумма следует за товарами", () => {
  const { rerender } = render(<Checkout items={[{ price: 1 }]} onPay={() => {}} />);
  rerender(<Checkout items={[{ price: 1 }, { price: 9 }]} onPay={() => {}} />);
  assert(screen.getByText("К оплате: 10 ₽"));
});
await test("хватает одного рендера", () => {
  const [Counted, count] = renderCount(Checkout);
  render(<Counted items={[{ price: 5 }]} onPay={() => {}} />);
  assertEqual(count(), 1);
});
