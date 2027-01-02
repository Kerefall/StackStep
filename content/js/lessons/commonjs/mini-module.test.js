await test('модуль использует другой модуль', () => {
  const req = createRequire({
    tax: (module) => { module.exports = { rate: 20 }; },
    app: (module, require) => { module.exports = require('tax').rate + 1; },
  });
  assertEqual(req('app'), 21);
});
await test('код выполняется один раз', () => {
  let runs = 0;
  const req = createRequire({ a: (module) => { runs++; module.exports.x = 1; } });
  assert(req('a') === req('a'), 'должен вернуться тот же объект');
  assertEqual(runs, 1);
});
await test('неизвестный модуль', () => {
  let message = null;
  try { createRequire({})('db'); } catch (e) { message = e.message; }
  assertEqual(message, 'Модуль не найден: db');
});
