const __catch = (f) => { try { f(); } catch (e) { return e; } return null; };
await test('правильная цена', () => {
  assertEqual(parsePrice('250'), 250);
  assertEqual(parsePrice('0'), 0);
});
await test('не число', () => {
  const e = __catch(() => parsePrice('abc'));
  assert(e instanceof TypeError, 'ожидался TypeError');
  assertEqual(e.message, 'Не число: abc');
});
await test('отрицательная цена', () => {
  const e = __catch(() => parsePrice('-5'));
  assert(e instanceof RangeError, 'ожидался RangeError');
  assertEqual(e.message, 'Цена меньше нуля');
});
