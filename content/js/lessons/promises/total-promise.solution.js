function orderTotal(id, loadOrder) {
  return loadOrder(id)
    .then((order) => order.items.reduce((sum, { price, qty }) => sum + price * qty, 0))
    .then((total) => `Итого: ${total}`);
}
