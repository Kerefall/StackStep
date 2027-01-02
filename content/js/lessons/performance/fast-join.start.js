function withNames(orders, users) {
  return orders.map((order) => {
    const user = users.find((u) => u.id === order.userId);
    return { id: order.id, name: user?.name ?? 'неизвестно' };
  });
}
