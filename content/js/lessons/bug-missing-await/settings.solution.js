async function readSettings(load) {
  try {
    return await load();
  } catch {
    return { theme: 'light' };
  }
}
