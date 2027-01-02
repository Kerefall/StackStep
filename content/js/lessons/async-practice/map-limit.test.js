const __sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await test('порядок результатов', async () => assertEqual(await mapLimit([3, 1, 2], 2, async (x) => { await __sleep(x * 3); return x * 10; }), [30, 10, 20]));
await test('не больше limit одновременно', async () => {
  let active = 0, max = 0;
  await mapLimit([1, 2, 3, 4, 5], 2, async () => { active++; max = Math.max(max, active); await __sleep(3); active--; });
  assertEqual(max, 2);
});
await test('свободное место занимается сразу', async () => {
  const log = [];
  await mapLimit([30, 2, 2], 2, async (ms) => { log.push(`старт ${ms}`); await __sleep(ms); log.push(`конец ${ms}`); });
  assertEqual(log.at(-1), 'конец 30');
});
await test('пустой список', async () => assertEqual(await mapLimit([], 3, async (x) => x), []));
