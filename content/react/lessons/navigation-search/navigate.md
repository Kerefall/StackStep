После входа пользователя нужно отправить на главную. Ссылки тут нет, есть функция из `useNavigate`:

```jsx
const navigate = useNavigate();

async function handleLogin() {
  await login();
  navigate("/", { replace: true });
}
```

`replace: true` заменяет запись в истории: «Назад» не вернёт на форму входа. `navigate(-1)` — шаг назад. Если переход — просто ссылка, берите `Link`: его можно открыть в новой вкладке.

Фильтры, сортировку и номер страницы удобно хранить в самом адресе, в параметрах после `?`. Их переживает перезагрузка, ими можно поделиться:

```jsx
const [searchParams, setSearchParams] = useSearchParams();
const sort = searchParams.get("sort") ?? "new";

<button onClick={() => setSearchParams({ sort: "price" })}>По цене</button>
```

`useSearchParams` похож на `useState`, только значение лежит в адресе. Читают его через `get`: вернётся строка или `null`. Объект в `setSearchParams` заменяет **все** параметры. Чтобы сохранить остальные, измените копию: `setSearchParams((prev) => { const next = new URLSearchParams(prev); next.set("page", "2"); return next; })`.
