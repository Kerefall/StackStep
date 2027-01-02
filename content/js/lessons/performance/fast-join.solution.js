function withNames(orders, users) {
  const names = new Map(users.map((user) => [user.id, user.name]));
  return orders.map((order) => ({
    id: order.id,
    name: names.get(order.userId) ?? 'неизвестно',
  }));
}
