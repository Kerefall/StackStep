await test('целые стороны', () => assertEqual(getArea(3, 5), 15));
await test('дробная сторона', () => assertEqual(getArea(2.5, 4), 10));
await test('нулевая сторона', () => assertEqual(getArea(0, 7), 0));
