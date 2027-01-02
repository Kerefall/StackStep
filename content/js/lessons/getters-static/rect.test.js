await test('площадь', () => assertEqual(new Rect(2, 5).area, 10));
await test('площадь обновляется', () => {
  const r = new Rect(2, 5);
  r.width = 3;
  assertEqual(r.area, 15);
});
await test('квадрат', () => {
  const q = Rect.square(4);
  assert(q instanceof Rect, 'square должен вернуть Rect');
  assertEqual([q.width, q.height, q.area], [4, 4, 16]);
});
