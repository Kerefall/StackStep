const __get = (u) => { try { validateUser(u); } catch (e) { return e; } return null; };
await test('правильные данные', () => assertEqual(validateUser({ login: 'masha', email: 'm@site.org' }), true));
await test('короткий логин проверяется первым', () => {
  const e = __get({ login: 'ab', email: 'нет' });
  assert(e instanceof ValidationError && e instanceof Error, 'нужен ValidationError, наследник Error');
  assertEqual([e.name, e.field, e.message], ['ValidationError', 'login', 'Слишком короткий логин']);
});
await test('неверный адрес', () => {
  const e = __get({ login: 'abc', email: 'site.org' });
  assertEqual([e?.field, e?.message], ['email', 'Неверный адрес']);
});
