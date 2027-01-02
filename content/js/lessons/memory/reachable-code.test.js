await test('круг без связи с корнем недостижим', () => assertEqual(reachable({ app: ['user'], user: ['app'], a: ['b'], b: ['a'] }, ['app']), ['app', 'user']));
await test('длинная цепочка и несколько корней', () => assertEqual(reachable({ a: ['b'], b: ['c'], c: [], x: [], y: ['x'] }, ['a', 'x']), ['a', 'b', 'c', 'x']));
await test('нет корней', () => assertEqual(reachable({ a: [] }, []), []));
