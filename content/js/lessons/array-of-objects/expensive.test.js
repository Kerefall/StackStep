const __products = () => [{ name: 'Стул', price: 3000 }, { name: 'Стол', price: 9000 }, { name: 'Лампа', price: 900 }];
await test('отбор и порядок', () => assertEqual(expensiveNames(__products(), 1000), ['Стол', 'Стул']));
await test('граница не входит', () => assertEqual(expensiveNames(__products(), 3000), ['Стол']));
await test('ничего не найдено', () => assertEqual(expensiveNames(__products(), 99999), []));
await test('исходный массив не изменился', () => {
  const p = __products();
  expensiveNames(p, 0);
  assertEqual(p, __products());
});
