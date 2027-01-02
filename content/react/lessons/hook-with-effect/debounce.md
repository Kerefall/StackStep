Особенно полезно выносить в хуки эффекты: компонент видит результат и не знает о таймерах и очистке. Пример — задержка ввода. Незачем отправлять запрос на каждую букву, лучше подождать паузу:

```jsx
function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

function Search() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  // запрос зависит от debouncedQuery
}
```

Каждая новая буква отменяет прежний таймер через очистку. Значение обновится, только когда пользователь остановится.

Хук вызывается при каждом рендере компонента и всегда получает свежие аргументы. Поэтому `value` и `delay` — обычные зависимости.

Давайте хукам имена по задаче: `useOnlineStatus`, `useDebouncedValue`. Имя вроде `useMount` говорит лишь о моменте запуска и подталкивает скрывать зависимости. И не выносите эффект, если он прост и нужен в одном месте.
