await test('ноль сохраняется', () => {
  assertEqual(itemsPerPage(0), 0);
});
await test('нет настройки', () => {
  assertEqual(itemsPerPage(undefined), 10);
  assertEqual(itemsPerPage(null), 10);
});
await test('обычное число', () => {
  assertEqual(itemsPerPage(25), 25);
});
