function createCart() {
  let total = 0;
  return function add(price) {
    total += price;
    return total;
  };
}
