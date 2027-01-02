await test('обычные степени', () => {
  assertEqual(power(2, 10), 1024);
  assertEqual(power(3, 5), 243);
});
await test('нулевая и первая степень', () => {
  assertEqual(power(5, 0), 1);
  assertEqual(power(7, 1), 7);
});
await test('отрицательное основание', () => {
  assertEqual(power(-3, 3), -27);
  assertEqual(power(-2, 4), 16);
});
await test('большой показатель', () => {
  assertEqual(power(1, 100000), 1);
  assertEqual(power(-1, 99999), -1);
});
