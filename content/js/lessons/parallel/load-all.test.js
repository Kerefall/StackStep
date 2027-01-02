await test('успехи и отказы разделены', async () => {
  const load = async (id) => { if (id === 2) throw new Error('нет'); return `#${id}`; };
  assertEqual(await loadAvailable([1, 2, 3], load), { loaded: ['#1', '#3'], failed: [2] });
});
await test('запросы идут одновременно', async () => {
  let active = 0, max = 0;
  await loadAvailable([1, 2, 3], async () => { active++; max = Math.max(max, active); await new Promise((r) => setTimeout(r, 5)); active--; });
  assertEqual(max, 3);
});
await test('пустой список', async () => assertEqual(await loadAvailable([], async () => 1), { loaded: [], failed: [] }));
