await test('одна цифра', () => {
  assertEqual(digitSum(7), 7);
  assertEqual(digitSum(0), 0);
});
await test('несколько цифр', () => {
  assertEqual(digitSum(132), 6);
  assertEqual(digitSum(9875), 29);
  assertEqual(digitSum(1000), 1);
});
