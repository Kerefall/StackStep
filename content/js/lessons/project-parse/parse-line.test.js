const __msg = (line) => { try { parseLine(line); } catch (e) { return e.message; } return null; };
await test('правильная строка', () => {
  assertEqual(parseLine('2026-04-01; Еда ;350.50'), { date: '2026-04-01', category: 'еда', kop: 35050 });
  assertEqual(parseLine('2026-04-02;транспорт;64').kop, 6400);
});
await test('копейки без погрешности', () => {
  assertEqual(parseLine('2026-04-01;еда;19.99').kop, 1999);
  assertEqual(parseLine('2026-04-01;еда;1.15').kop, 115);
});
await test('число частей', () => assertEqual([__msg('2026-04-01;еда'), __msg('a;b;c;d')], ['Неверная строка', 'Неверная строка']));
await test('дата', () => assertEqual([__msg('1.04.2026;еда;5'), __msg(';еда;5')], ['Неверная дата', 'Неверная дата']));
await test('сумма', () => assertEqual(['abc', '', '0', '-5'].map((s) => __msg(`2026-04-01;еда;${s}`)), Array(4).fill('Неверная сумма')));
