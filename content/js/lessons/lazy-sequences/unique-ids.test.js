const __first = (it, n) => Array.from({ length: n }, () => it.next().value);
await test('занятые номера пропущены', () => assertEqual(__first(freeIds([1, 3]), 3), [2, 4, 5]));
await test('свободны все', () => assertEqual(__first(freeIds([]), 3), [1, 2, 3]));
await test('номера подряд', () => assertEqual(__first(freeIds([2, 1, 3]), 2), [4, 5]));
