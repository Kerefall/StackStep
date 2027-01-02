const __sales = [{ name: 'мёд', qty: 2 }, { name: 'чай', qty: 5 }, { name: 'мёд', qty: 4 }, { name: 'сыр', qty: 5 }];
await test('сумма по товарам и ограничение', () => {
  assertEqual(topProducts(__sales, 2), [['мёд', 6], ['чай', 5]]);
});
await test('равные идут в порядке появления', () => {
  assertEqual(topProducts(__sales, 10), [['мёд', 6], ['чай', 5], ['сыр', 5]]);
});
await test('необычные названия', () => {
  assertEqual(topProducts([{ name: 'constructor', qty: 1 }, { name: 'constructor', qty: 2 }], 5), [['constructor', 3]]);
});
await test('числовые названия сохраняют порядок', () => {
  assertEqual(topProducts([{ name: '20', qty: 1 }, { name: '3', qty: 1 }], 5), [['20', 1], ['3', 1]]);
});
await test('нет продаж или нулевой limit', () => {
  assertEqual(topProducts([], 3), []);
  assertEqual(topProducts(__sales, 0), []);
});
