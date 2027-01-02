// Подключается до стилей, чтобы светлая тема не мигала тёмной.
try {
  if (localStorage.getItem('stackstep:theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch {}
