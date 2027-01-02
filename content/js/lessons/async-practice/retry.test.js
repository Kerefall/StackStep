const __flaky = (failures) => { let n = 0; return { get calls() { return n; }, run: async () => { n++; if (n <= failures) throw new Error(`сбой ${n}`); return `удача ${n}`; } }; };
await test('успех с третьей попытки', async () => {
  const f = __flaky(2);
  assertEqual(await retry(f.run, 5), 'удача 3');
  assertEqual(f.calls, 3);
});
await test('успех сразу', async () => {
  const f = __flaky(0);
  await retry(f.run, 3);
  assertEqual(f.calls, 1);
});
await test('попытки кончились', async () => {
  const f = __flaky(10);
  let message = null;
  try { await retry(f.run, 2); } catch (e) { message = e.message; }
  assertEqual([message, f.calls], ['сбой 2', 2]);
});
