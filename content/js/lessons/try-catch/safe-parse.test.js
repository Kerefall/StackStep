await test('правильный JSON', () => assertEqual(parseOr('[1,2]', []), [1, 2]));
await test('испорченный JSON', () => {
  assertEqual(parseOr('[1,', []), []);
  assertEqual(parseOr('', 'нет'), 'нет');
});
await test('null — тоже правильное значение', () => assertEqual(parseOr('null', 5), null));
