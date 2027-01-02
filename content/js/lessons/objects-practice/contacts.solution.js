function deliveryList(customers) {
  return customers
    .toSorted((a, b) => (a.name < b.name ? -1 : 1))
    .map((c) => `${c.name} — ${c.address?.city || 'самовывоз'}`);
}
