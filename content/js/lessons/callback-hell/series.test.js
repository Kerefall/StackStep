const __call = (loader) => new Promise((r) => loadCity(5, loader, (...a) => r(a)));
await test('город найден', async () => assertEqual(await __call((id, cb) => cb(null, { city: `Город ${id}` })), [null, 'Город 5']));
await test('города нет', async () => assertEqual(await __call((id, cb) => setTimeout(() => cb(null, {}), 1)), [null, 'неизвестно']));
await test('ошибка передаётся дальше один раз', () => {
  const err = new Error('нет сети');
  const calls = [];
  loadCity(1, (id, cb) => cb(err), (...a) => calls.push(a));
  assertEqual(calls.length, 1);
  assert(calls[0][0] === err, 'должна прийти исходная ошибка');
});
