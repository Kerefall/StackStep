await test('сдвиг на одну и две недели', () => {
  assertEqual(rotate(['Ян', 'Ева', 'Лев'], 1), ['Ева', 'Лев', 'Ян']);
  assertEqual(rotate(['Ян', 'Ева', 'Лев'], 2), ['Лев', 'Ян', 'Ева']);
});
await test('недель больше, чем людей', () => {
  assertEqual(rotate(['Ян', 'Ева', 'Лев'], 5), ['Лев', 'Ян', 'Ева']);
  assertEqual(rotate(['Ян', 'Ева'], 4), ['Ян', 'Ева']);
});
await test('пустой массив', () => {
  assertEqual(rotate([], 3), []);
});
await test('исходный массив не изменился', () => {
  const names = ['Ян', 'Ева', 'Лев'];
  const result = rotate(names, 1);
  assertEqual(names, ['Ян', 'Ева', 'Лев']);
  assert(rotate(names, 0) !== names, 'при weeks = 0 тоже нужен новый массив');
  assertEqual(result.length, 3);
});
