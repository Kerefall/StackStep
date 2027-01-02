await test('последний пришёл — первый ушёл', () => {
  const s = new Stack();
  s.push(1); s.push(2); s.push(3);
  assertEqual([s.pop(), s.pop(), s.pop()], [3, 2, 1]);
});
await test('peek не снимает элемент', () => {
  const s = new Stack();
  s.push('x');
  assertEqual([s.peek(), s.peek(), s.isEmpty()], ['x', 'x', false]);
});
await test('пустая стопка', () => {
  const s = new Stack();
  assertEqual([s.isEmpty(), s.pop(), s.peek()], [true, undefined, undefined]);
});
await test('стопки независимы', () => {
  const a = new Stack(), b = new Stack();
  a.push(1);
  assertEqual(b.isEmpty(), true);
});
