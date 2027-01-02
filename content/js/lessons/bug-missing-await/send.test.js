await test('все отправлены', async () => {
  const send = m => new Promise(r => setTimeout(r, 5));
  assertEqual(await sendAll(['а', 'б'], send), ['а', 'б']);
});
await test('по очереди', async () => {
  const log = [];
  await sendAll([20, 1], ms => new Promise(r => setTimeout(() => { log.push(ms); r() }, ms)));
  assertEqual(log, [20, 1]);
});
