async function getJson(url, fetchFn) {
  const response = fetchFn(url);
  return response.json();
}
