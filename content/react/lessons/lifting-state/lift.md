Поле поиска и список — соседние компоненты. Список должен знать запрос, но соседи не видят состояния друг друга. Решение: перенести его к ближайшему общему родителю.

```jsx
function SearchField({ query, onQueryChange }) {
  return (
    <label>
      Поиск
      <input value={query} onChange={(e) => onQueryChange(e.target.value)} />
    </label>
  );
}

function Page({ books }) {
  const [query, setQuery] = useState("");
  const visible = books.filter((book) => book.title.includes(query));
  return (
    <>
      <SearchField query={query} onQueryChange={setQuery} />
      <BookList books={visible} />
    </>
  );
}
```

Данные идут вниз через props, а сообщения об изменениях поднимаются вверх через функции. Владелец у значения один, поэтому рассинхронизации быть не может. Это правило называют **единственным источником истины**.

Компонент, которым управляют через props, тоже называют управляемым. `SearchField` ничего не решает сам, зато его легко использовать где угодно.

Не поднимайте состояние выше, чем нужно. Чем ближе оно к месту использования, тем легче код и тем меньше компонентов обновляется.
