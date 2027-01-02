await test('общие без повторов', () => assertEqual(commonInterests(['кино', 'бег', 'кино'], ['бег', 'кино', 'шахматы']), ['кино', 'бег']));
await test('порядок первого массива', () => assertEqual(commonInterests(['а', 'б', 'в', 'г'], ['г', 'в', 'а']), ['а', 'в', 'г']));
await test('нет общего', () => {
  assertEqual(commonInterests(['а'], ['б']), []);
  assertEqual(commonInterests([], ['б']), []);
});
