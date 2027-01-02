await test('слова считаются без учёта регистра', () => {
  assertEqual(countWords('Кот и пёс и кот'), { 'кот': 2, 'и': 2, 'пёс': 1 });
});
await test('лишние пробелы', () => {
  assertEqual(countWords('  да   нет да '), { 'да': 2, 'нет': 1 });
});
await test('одно слово', () => {
  assertEqual(countWords('ЧАЙ'), { 'чай': 1 });
});
await test('пустая строка и одни пробелы', () => {
  assertEqual(countWords(''), {});
  assertEqual(countWords('   '), {});
});
