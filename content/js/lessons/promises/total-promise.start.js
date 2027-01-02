function orderTotal(id, loadOrder) {
  const order = loadOrder(id);
  return `Итого: ${order.items}`;
}
