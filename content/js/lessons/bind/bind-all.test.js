await test('метод работает без точки', () => {
  const light = { on: false, toggle() { this.on = !this.on; return this.on; } };
  const { toggle } = bindMethods(light, ['toggle']);
  assertEqual([toggle(), toggle(), toggle()], [true, false, true]);
  assertEqual(light.on, true);
});
await test('аргументы передаются', () => {
  const o = { k: 2, mul(a, b) { return this.k * a * b; } };
  const { mul } = bindMethods(o, ['mul']);
  assertEqual(mul(3, 4), 24);
});
await test('только указанные методы', () => {
  const o = { a() {}, b() {} };
  const before = o.a;
  assertEqual(Object.keys(bindMethods(o, ['a'])), ['a']);
  assert(o.a === before, 'исходный метод изменился');
});
