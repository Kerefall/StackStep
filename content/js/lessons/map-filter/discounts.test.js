await test('отбор и скидка', () => assertEqual(salePrices([500, 1000, 2500]), [900, 2250]));
await test('ничего не подошло', () => {
  assertEqual(salePrices([10, 990]), []);
  assertEqual(salePrices([]), []);
});
await test('отбор идёт по исходной цене', () => assertEqual(salePrices([1050]), [945]));
