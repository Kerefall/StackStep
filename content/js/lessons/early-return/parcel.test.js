await test('лёгкая посылка', () => assertEqual(getParcelPrice(1), 200));
await test('доплата за вес', () => {
  assertEqual(getParcelPrice(3), 300);
  assertEqual(getParcelPrice(10), 650);
});
await test('слишком тяжёлая', () => assertEqual(getParcelPrice(11), -1));
await test('неверный вес', () => {
  assertEqual(getParcelPrice(0), 0);
  assertEqual(getParcelPrice(-2), 0);
});
