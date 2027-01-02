Фреймворки не творят чудес: они вызывают функции самого React. Знать их полезно, чтобы понимать ошибки и документацию.

На сервере Node.js:

```jsx
import { renderToPipeableStream } from "react-dom/server";

function handle(request, response) {
  const { pipe } = renderToPipeableStream(<App url={request.url} />, {
    bootstrapScripts: ["/client.js"],
    onShellReady() {
      response.setHeader("Content-Type", "text/html");
      pipe(response);
    },
    onError: console.error,
  });
}
```

В браузере:

```jsx
import { hydrateRoot } from "react-dom/client";

hydrateRoot(document, <App url={location.pathname} />);
```

Ответ уходит **потоком**. Сначала каркас со всеми заглушками `Suspense`, а медленные части дописываются, когда готовы. Пользователь видит страницу, не дожидаясь самого долгого запроса.

Другие функции: `renderToReadableStream` — то же для сред с Web Streams, например Deno; `prerender` из `react-dom/static` — для SSG, дожидается всех данных; `renderToString` — старый способ без потока, `Suspense` он не ждёт и сразу ставит заглушку.

`hydrateRoot` отличается от `createRoot` тем, что ожидает готовую разметку и привязывается к ней.
