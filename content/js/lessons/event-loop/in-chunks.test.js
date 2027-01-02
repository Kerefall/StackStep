await test('первая порция сразу, остальные позже', async () => {
  const seen = [];
  await new Promise((resolve) => {
    processInChunks([1, 2, 3, 4, 5], 2, (x) => seen.push(x), resolve);
    assertEqual(seen, [1, 2]);
  });
  assertEqual(seen, [1, 2, 3, 4, 5]);
});
await test('между порциями работают другие таймеры', async () => {
  const log = [];
  await new Promise((resolve) => {
    setTimeout(() => log.push('таймер'), 0);
    processInChunks([1, 2], 1, (x) => log.push(x), () => { log.push('конец'); resolve(); });
  });
  assertEqual(log, [1, 'таймер', 2, 'конец']);
});
await test('пустой список', async () => {
  let calls = 0;
  await new Promise((resolve) => processInChunks([], 3, () => { calls++; }, resolve));
  assertEqual(calls, 0);
});
