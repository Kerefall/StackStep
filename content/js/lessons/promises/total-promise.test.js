await test('сумма заказа', async () => {
  const load = () => new Promise((r) => setTimeout(() => r({ items: [{ price: 50, qty: 2 }, { price: 10, qty: 1 }] }), 2));
  const p = orderTotal(1, load);
  assert(p instanceof Promise, 'нужно вернуть промис');
  assertEqual(await p, 'Итого: 110');
});
await test('id передан в загрузчик', async () => {
  let got;
  await orderTotal(42, (id) => { got = id; return Promise.resolve({ items: [] }); });
  assertEqual(got, 42);
});
await test('пустой заказ', async () => assertEqual(await orderTotal(1, () => Promise.resolve({ items: [] })), 'Итого: 0'));
