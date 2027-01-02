await test('успех', async () => {
  const logs = [];
  assertEqual(await loadOr(() => Promise.resolve(1), 0, (m) => logs.push(m)), 1);
  assertEqual(logs, []);
});
await test('отказ', async () => {
  const logs = [];
  assertEqual(await loadOr(() => Promise.reject(new Error('нет сети')), 'копия', (m) => logs.push(m)), 'копия');
  assertEqual(logs, ['нет сети']);
});
