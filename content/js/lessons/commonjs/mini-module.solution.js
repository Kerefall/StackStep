function createRequire(files) {
  const cache = new Map();
  const load = (name) => {
    if (cache.has(name)) return cache.get(name).exports;
    if (!Object.hasOwn(files, name)) throw new Error(`Модуль не найден: ${name}`);
    const module = { exports: {} };
    cache.set(name, module);
    files[name](module, load);
    return module.exports;
  };
  return load;
}
