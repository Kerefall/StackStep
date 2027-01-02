async function weatherFor(id, api) {
  const user = api.getUser(id);
  return `${user.city}: ${api.getWeather(user.city)}`;
}
