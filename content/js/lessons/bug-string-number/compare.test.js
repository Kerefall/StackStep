await test('сто и девяносто девять', () => {
  assertEqual(canBuy('100', '99'), 'хватает');
});
await test('девять и десять', () => {
  assertEqual(canBuy('9', '10'), 'не хватает');
});
await test('ровно', () => {
  assertEqual(canBuy('50', '50'), 'хватает');
});
