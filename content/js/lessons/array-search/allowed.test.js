await test('размер есть', () => {
  assertEqual(canOrder('m', ['S', 'M']), true);
  assertEqual(canOrder('S', ['S', 'M']), true);
});
await test('размера нет', () => {
  assertEqual(canOrder('XL', ['S', 'M']), false);
  assertEqual(canOrder('S', []), false);
});
