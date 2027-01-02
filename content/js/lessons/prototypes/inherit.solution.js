function createFrom(proto, fields) {
  const obj = Object.create(proto);
  for (const [key, value] of Object.entries(fields)) {
    obj[key] = value;
  }
  return obj;
}
