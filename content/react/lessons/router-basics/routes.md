Приложение на React — одна HTML-страница. Но пользователь ждёт обычного поведения: у каждого экрана свой адрес, работает кнопка «Назад», ссылку можно отправить другу. Этим занимается **роутер**. Самый распространённый — React Router, пакет `react-router`.

```jsx
import { BrowserRouter, Link, Route, Routes } from "react-router";

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Главная</Link>
        <Link to="/courses">Курсы</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="*" element={<p>Страница не найдена</p>} />
      </Routes>
    </BrowserRouter>
  );
}
```

`Routes` сравнивает адрес с путями и показывает `element` подходящего `Route`. Путь `*` ловит всё остальное.

`Link` выводит обычный тег `a`, но при клике меняет адрес без перезагрузки. Обычная ссылка `<a href>` загрузила бы страницу заново, и состояние пропало бы.

В задачах адресной строки нет, поэтому вместо `BrowserRouter` используем `MemoryRouter`: он хранит адрес в памяти, остальное работает так же. Роутером оборачивает приложение `Preview` или проверка, а вы пишете то, что внутри.

В старом коде встречается пакет `react-router-dom`. Начиная с седьмой версии всё собрано в `react-router`.
