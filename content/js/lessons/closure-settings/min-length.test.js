await test('длина не меньше предела', () => {
  assertEqual(minLength(3)('Ева'), true);
  assertEqual(minLength(3)('Глеб'), true);
});
await test('короткая строка', () => assertEqual(minLength(8)('пароль'), false));
await test('пробелы не считаются', () => assertEqual(minLength(3)('  я  '), false));
await test('проверки независимы', () => {
  const a = minLength(1), b = minLength(5);
  assertEqual([a('abc'), b('abc')], [true, false]);
});
