function bindMethods(obj, names) {
  const result = {};
  for (const name of names) {
    result[name] = obj[name].bind(obj);
  }
  return result;
}
