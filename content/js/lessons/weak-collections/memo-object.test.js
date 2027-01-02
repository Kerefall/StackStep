await test('повторный вызов берёт готовое', () => {
  let calls = 0;
  const f = memoize((o) => { calls++; return o.x * 2; });
  const o = { x: 4 };
  assertEqual([f(o), f(o), calls], [8, 8, 1]);
});
await test('разные объекты считаются отдельно', () => {
  const f = memoize((o) => o.x);
  assertEqual([f({ x: 1 }), f({ x: 2 })], [1, 2]);
});
await test('результат undefined запоминается', () => {
  let calls = 0;
  const f = memoize(() => { calls++; });
  const o = {};
  f(o); f(o);
  assertEqual(calls, 1);
});
