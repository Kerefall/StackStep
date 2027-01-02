let total = 0;

function createCart() {
  return function add(price) {
    total += price;
    return total;
  };
}
