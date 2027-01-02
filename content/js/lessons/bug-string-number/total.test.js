await test('строка и число', () => {
  assertEqual(orderTotal('450', 200), 650);
});
await test('бесплатная доставка', () => {
  assertEqual(orderTotal('450', 0), 450);
});
await test('числа тоже работают', () => {
  assertEqual(orderTotal(10, 5), 15);
});
await test('копейки', () => {
  assertEqual(orderTotal('99.5', 0.5), 100);
});
