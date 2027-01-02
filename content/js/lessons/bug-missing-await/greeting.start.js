async function greeting(loadUser) {
  const user = loadUser();
  return `Привет, ${user.name}!`;
}
