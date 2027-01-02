function addTotal(text) {
  const order = JSON.parse(text);
  order.total = order.prices.reduce((sum, price) => sum + price, 0);
  return JSON.stringify(order);
}
