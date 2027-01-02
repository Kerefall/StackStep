async function loadAvailable(ids, load) {
  const results = await Promise.allSettled(ids.map((id) => load(id)));
  const loaded = [];
  const failed = [];
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') loaded.push(result.value);
    else failed.push(ids[i]);
  });
  return { loaded, failed };
}
