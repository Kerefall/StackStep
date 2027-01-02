await test('шаги складываются', () => assertEqual(createTracker().walk(10).walk(5).steps, 15));
await test('сброс', () => assertEqual(createTracker().walk(10).reset().walk(1).steps, 1));
await test('объекты независимы', () => {
  const a = createTracker(), b = createTracker();
  a.walk(3);
  assertEqual(b.steps, 0);
});
