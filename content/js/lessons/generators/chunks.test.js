await test('последняя часть короче', () => assertEqual([...chunks([1, 2, 3, 4, 5], 2)], [[1, 2], [3, 4], [5]]));
await test('делится ровно', () => assertEqual([...chunks([1, 2, 3, 4], 2)], [[1, 2], [3, 4]]));
await test('большая порция и пустой список', () => {
  assertEqual([...chunks([1], 10)], [[1]]);
  assertEqual([...chunks([], 3)], []);
});
