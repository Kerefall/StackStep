const __wait = (ms) => new Promise((r) => setTimeout(r, ms));
await test('срабатывает только последний вызов', async () => {
  const calls = [];
  const f = debounce((...a) => calls.push(a), 10);
  f(1); f(2); f(3, 'x');
  assertEqual(calls, []);
  await __wait(50);
  assertEqual(calls, [[3, 'x']]);
});
await test('после паузы работает снова', async () => {
  const calls = [];
  const f = debounce((x) => calls.push(x), 5);
  f('а');
  await __wait(40);
  f('б');
  await __wait(40);
  assertEqual(calls, ['а', 'б']);
});
await test('обёртки независимы', async () => {
  const calls = [];
  const a = debounce(() => calls.push('a'), 5), b = debounce(() => calls.push('b'), 5);
  a(); b();
  await __wait(40);
  assertEqual(calls.toSorted(), ['a', 'b']);
});
