await test('порции отправляются по очереди', async () => {
  const log = [];
  let active = 0;
  const send = async (part) => { active++; assertEqual(active, 1, 'одновременных отправок'); log.push(part); await new Promise((r) => setTimeout(r, 1)); active--; };
  assertEqual(await syncExpenses([1, 2, 3, 4, 5], send), { sent: 5, left: [] });
  assertEqual(log, [[1, 2], [3, 4], [5]]);
});
await test('повтор после сбоя', async () => {
  const log = [];
  let fails = 2;
  const send = async (part) => { log.push(part); if (fails-- > 0) throw new Error('сеть'); };
  assertEqual(await syncExpenses([1, 2, 3], send, { size: 3 }), { sent: 3, left: [] });
  assertEqual(log.length, 3);
});
await test('остановка на неудачной порции', async () => {
  let calls = 0;
  const send = async (part) => { calls++; if (part.includes(3)) throw new Error('отказ'); };
  assertEqual(await syncExpenses([1, 2, 3, 4, 5], send, { attempts: 2 }), { sent: 2, left: [3, 4, 5] });
  assertEqual(calls, 3);
});
await test('нечего отправлять', async () => {
  let calls = 0;
  assertEqual(await syncExpenses([], async () => { calls++; }), { sent: 0, left: [] });
  assertEqual(calls, 0);
});
