const __base = { role: 'гость', can() { return `${this.name}: ${this.role}`; } };
await test('методы прототипа доступны', () => assertEqual(createFrom(__base, { name: 'Ия' }).can(), 'Ия: гость'));
await test('собственные только переданные поля', () => assertEqual(Object.keys(createFrom(__base, { name: 'Ия' })), ['name']));
await test('прототип задан и не изменён', () => {
  const u = createFrom(__base, { role: 'админ' });
  assert(Object.getPrototypeOf(u) === __base, 'неверный прототип');
  assertEqual([u.role, __base.role], ['админ', 'гость']);
});
