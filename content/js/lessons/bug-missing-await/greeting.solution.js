async function greeting(loadUser) {
  const user = await loadUser();
  return `Привет, ${user.name}!`;
}
