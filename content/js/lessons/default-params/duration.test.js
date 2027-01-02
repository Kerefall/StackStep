await test('часы и минуты', () => {
  assertEqual(formatDuration(135), '2:15');
  assertEqual(formatDuration(65), '1:05');
});
await test('меньше часа и ноль', () => {
  assertEqual(formatDuration(40), '0:40');
  assertEqual(formatDuration(0), '0:00');
});
await test('свой разделитель', () => assertEqual(formatDuration(600, '.'), '10.00'));
