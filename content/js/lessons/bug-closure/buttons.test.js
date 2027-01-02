await test('три кнопки', () => {
  assertEqual(makeButtons(3).map(f => f()), ['Кнопка 1', 'Кнопка 2', 'Кнопка 3']);
});
await test('ни одной', () => {
  assertEqual(makeButtons(0), []);
});
