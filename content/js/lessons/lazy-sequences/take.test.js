await test('обычный массив', () => {
  assertEqual([...take(['а', 'б', 'в'], 2)], ['а', 'б']);
  assertEqual([...take([1], 5)], [1]);
});
await test('бесконечный источник, без лишних запросов', () => {
  let asked = 0;
  function* nat() { while (asked < 1000) yield asked++; }
  assertEqual([...take(nat(), 3)], [0, 1, 2]);
  assertEqual(asked, 3, 'запрошено значений');
});
await test('ноль значений', () => {
  let asked = 0;
  function* src() { asked++; yield 1; }
  assertEqual([...take(src(), 0)], []);
  assertEqual(asked, 0);
});
