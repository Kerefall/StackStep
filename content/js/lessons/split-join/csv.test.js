await test('простая строка', () => {
  assertEqual(sumReadings('5,10,15'), 30);
  assertEqual(sumReadings('42'), 42);
});
await test('пробелы и пустые места', () => {
  assertEqual(sumReadings(' 7, -2 ,, 1 '), 6);
  assertEqual(sumReadings(',,3,'), 3);
});
await test('нет чисел', () => {
  assertEqual(sumReadings(''), 0);
  assertEqual(sumReadings(' , '), 0);
});
