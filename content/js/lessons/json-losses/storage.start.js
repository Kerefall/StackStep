function saveSettings(settings) {
  return JSON.stringify(settings);
}

function loadSettings(text) {
  return JSON.parse(text);
}
