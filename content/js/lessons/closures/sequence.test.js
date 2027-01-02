await test('первый вызов возвращает start', () => {
  assertEqual(createNumbering(100, 10)(), 100);
});
await test('следующие значения растут на step', () => {
  const f = createNumbering(100, 10);
  assertEqual([f(), f(), f()], [100, 110, 120]);
});
await test('шаг по умолчанию равен 1', () => {
  const f = createNumbering(7);
  assertEqual([f(), f()], [7, 8]);
});
await test('отрицательный и нулевой шаг', () => {
  const f = createNumbering(5, -5);
  assertEqual([f(), f(), f()], [5, 0, -5]);
  const g = createNumbering(3, 0);
  assertEqual([g(), g()], [3, 3]);
});
await test('нумерации независимы', () => {
  const a = createNumbering(1);
  const b = createNumbering(1);
  a(); a();
  assertEqual(b(), 1);
});
