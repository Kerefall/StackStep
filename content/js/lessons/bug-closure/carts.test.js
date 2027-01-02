await test('корзины независимы', () => {
  const first = createCart();
  const second = createCart();
  assertEqual(first(100), 100);
  assertEqual(second(5), 5);
  assertEqual(first(20), 120);
});
await test('сумма копится', () => {
  const cart = createCart();
  cart(1);
  assertEqual(cart(2), 3);
});
