// Адрес сборки содержит хеш, поэтому его передаёт страница: /react-sandbox.html#/runtimes/react/<hash>/sandbox.js
/* global document, location */
const path = location.hash.slice(1)
if (/^\/runtimes\/react\/[0-9a-f]+\/sandbox\.js$/.test(path)) {
  // У непрозрачного origin свои же скрипты чужие: без CORS вместо текста ошибки приходит «Script error.».
  // Сервер разработки origin «null» не пускает, тогда грузим без CORS.
  const load = cors => {
    const script = document.createElement('script')
    if (cors) {
      script.crossOrigin = 'anonymous'
      script.onerror = () => { script.remove(); load(false) }
    }
    script.src = path
    document.head.append(script)
  }
  load(true)
}
