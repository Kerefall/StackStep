const __outcome = (p) => p.then(() => 'ok', (e) => e);
await test('обычная пауза', async () => {
  assertEqual(await __outcome(delay(5)), 'ok');
  assertEqual(await __outcome(delay(5, new AbortController().signal)), 'ok');
});
await test('отмена во время ожидания', async () => {
  const c = new AbortController(), why = new Error('хватит');
  const p = __outcome(delay(100, c.signal));
  setTimeout(() => c.abort(why), 5);
  assert((await p) === why, 'ожидалась причина отмены');
});
await test('сигнал отменён заранее', async () => {
  const c = new AbortController(), why = new Error('поздно');
  c.abort(why);
  assert((await __outcome(delay(1, c.signal))) === why, 'ожидалась причина отмены');
});
