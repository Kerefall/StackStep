function saveSettings(settings) {
  return JSON.stringify({ ...settings, hidden: [...settings.hidden] });
}

function loadSettings(text) {
  const data = JSON.parse(text);
  return {
    ...data,
    hidden: new Set(data.hidden),
    updatedAt: new Date(data.updatedAt),
  };
}
