await test('каждая функция помнит свой номер', () => {
  const pick = createLabels();
  assertEqual([pick(1), pick(2), pick(3)], ['Шаг 1', 'Шаг 2', 'Шаг 3']);
});
await test('повторный вызов даёт то же самое', () => {
  const pick = createLabels();
  pick(3);
  assertEqual(pick(1), 'Шаг 1');
});
