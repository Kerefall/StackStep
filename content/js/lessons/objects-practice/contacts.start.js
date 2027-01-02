function deliveryList(customers) {
  return customers.map((c) => `${c.name} — ${c.address.city}`);
}
