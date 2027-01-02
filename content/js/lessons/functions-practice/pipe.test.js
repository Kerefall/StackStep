await test('функции применяются по порядку', () => {
  assertEqual(pipe((x) => x + 1, (x) => x * 10)(2), 30);
  assertEqual(pipe((x) => x * 10, (x) => x + 1)(2), 21);
});
await test('обработка строки', () => assertEqual(pipe((s) => s.trim(), (s) => s.toLowerCase(), (s) => `#${s}`)('  JS '), '#js'));
await test('без функций', () => assertEqual(pipe()(5), 5));
await test('конвейер можно вызывать повторно', () => {
  const inc = pipe((x) => x + 1);
  assertEqual([inc(1), inc(1), inc(5)], [2, 2, 6]);
});
