const __cart = () => [{ id: 1, title: 'Чай', qty: 2 }, { id: 2, title: 'Мёд', qty: 1 }];
await test('замена количества', () => {
  assertEqual(setQuantity(__cart(), 2, 5), [{ id: 1, title: 'Чай', qty: 2 }, { id: 2, title: 'Мёд', qty: 5 }]);
});
await test('удаление при нуле и отрицательном числе', () => {
  assertEqual(setQuantity(__cart(), 1, 0), [{ id: 2, title: 'Мёд', qty: 1 }]);
  assertEqual(setQuantity(__cart(), 2, -1), [{ id: 1, title: 'Чай', qty: 2 }]);
});
await test('неизвестный id', () => {
  assertEqual(setQuantity(__cart(), 9, 3), __cart());
  assertEqual(setQuantity(__cart(), 9, 0), __cart());
});
await test('исходная корзина не изменилась', () => {
  const cart = __cart();
  const res = setQuantity(cart, 2, 5);
  assertEqual(cart, __cart());
  assert(res !== cart, 'нужен новый массив');
});
await test('остальные товары остались теми же объектами', () => {
  const cart = __cart();
  assert(setQuantity(cart, 2, 5)[0] === cart[0], 'лишняя копия товара');
});
