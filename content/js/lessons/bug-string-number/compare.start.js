function canBuy(balance, price) {
  // оба значения приходят из полей ввода
  if (balance >= price) {
    return 'хватает';
  }
  return 'не хватает';
}
