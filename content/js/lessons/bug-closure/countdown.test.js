await test('с трёх', () => {
  assertEqual(countdown(3), '3, 2, 1, пуск');
});
await test('с нуля', () => {
  assertEqual(countdown(0), 'пуск');
});
await test('с одного', () => {
  assertEqual(countdown(1), '1, пуск');
});
