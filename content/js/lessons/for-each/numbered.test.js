await test('номера с единицы', () => assertEqual(numbered(['Чай', 'Мёд']), ['1. Чай', '2. Мёд']));
await test('пустой список', () => assertEqual(numbered([]), []));
