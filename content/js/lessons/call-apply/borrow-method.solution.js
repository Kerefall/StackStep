function labels(items, printer) {
  return items.map((item) => printer.label.call(item, '₽'));
}
