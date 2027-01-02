await test('слова из всех строк', () => assertEqual(allWords(['раз два', 'три']), ['раз', 'два', 'три']));
await test('пустые строки', () => assertEqual(allWords(['', 'а', '']), ['а']));
await test('нет строк', () => assertEqual(allWords([]), []));
