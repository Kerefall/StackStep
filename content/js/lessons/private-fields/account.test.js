const __err = (f) => { try { f(); } catch (e) { return e; } return null; };
await test('пополнение и снятие', () => {
  const a = new Account();
  a.deposit(100); a.withdraw(30);
  assertEqual(a.balance, 70);
  a.withdraw(70);
  assertEqual(a.balance, 0);
});
await test('не хватает денег', () => {
  const a = new Account();
  a.deposit(10);
  assertEqual(__err(() => a.withdraw(11))?.message, 'Недостаточно средств');
  assertEqual(a.balance, 10);
});
await test('неверная сумма', () => {
  const a = new Account();
  assert(__err(() => a.deposit(0)) instanceof RangeError, 'deposit(0)');
  assert(__err(() => a.withdraw(-5)) instanceof RangeError, 'withdraw(-5)');
});
await test('баланс нельзя подменить снаружи', () => {
  const a = new Account();
  try { a.balance = 1000; } catch {}
  assertEqual(a.balance, 0);
});
