async function weatherFor(id, api) {
  try {
    const user = await api.getUser(id);
    const weather = await api.getWeather(user.city);
    return `${user.city}: ${weather}`;
  } catch {
    return 'Нет данных';
  }
}
