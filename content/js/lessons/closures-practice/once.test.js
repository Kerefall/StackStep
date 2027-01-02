await test('action выполняется один раз', () => {
  let calls = 0;
  const f = once(() => { calls++; return 'ok'; });
  f(); f(); f();
  assertEqual(calls, 1);
});
await test('результат первого вызова запоминается', () => {
  let n = 10;
  const f = once(() => ++n);
  assertEqual([f(), f()], [11, 11]);
});
await test('до первого вызова action не запускается', () => {
  let calls = 0;
  once(() => { calls++; });
  assertEqual(calls, 0);
});
await test('результат undefined тоже не запускает повтор', () => {
  let calls = 0;
  const f = once(() => { calls++; });
  f();
  assertEqual(f(), undefined);
  assertEqual(calls, 1);
});
await test('обёртки независимы', () => {
  const a = once(() => 'a');
  const b = once(() => 'b');
  assertEqual([a(), b(), a()], ['a', 'b', 'a']);
});
