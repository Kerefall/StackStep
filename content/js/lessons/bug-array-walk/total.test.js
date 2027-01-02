await test('пустая корзина', () => {
  assertEqual(cartTotal([]), 0);
});
await test('два товара', () => {
  assertEqual(cartTotal([{ price: 100, count: 2 }, { price: 5, count: 3 }]), 215);
});
await test('один товар', () => {
  assertEqual(cartTotal([{ price: 7, count: 1 }]), 7);
});
