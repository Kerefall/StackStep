const __bad = () => { throw new Error('сбой'); };
await test('берётся первый рабочий', () => {
  assertEqual(firstWorking([__bad, () => 'копия']), 'копия');
  assertEqual(firstWorking([() => 1, () => 2]), 1);
});
await test('лишние источники не вызываются', () => {
  let calls = 0;
  firstWorking([() => 1, () => { calls++; }]);
  assertEqual(calls, 0);
});
await test('ложный результат — тоже результат', () => assertEqual(firstWorking([() => 0, () => 5]), 0));
await test('ничего не сработало', () => {
  for (const list of [[], [__bad, __bad]]) {
    let message = null;
    try { firstWorking(list); } catch (e) { message = e.message; }
    assertEqual(message, 'Нет рабочих источников');
  }
});
