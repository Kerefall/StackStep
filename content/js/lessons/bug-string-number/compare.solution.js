function canBuy(balance, price) {
  // оба значения приходят из полей ввода
  if (Number(balance) >= Number(price)) {
    return 'хватает';
  }
  return 'не хватает';
}
