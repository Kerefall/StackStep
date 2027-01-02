Хук `useStoredState(key, initial)` будет похож на `useState`, но сохранит значение в `localStorage`. Чтение хранилища — работа, которую незачем повторять при каждом рендере. Поэтому передадим в `useState` функцию:

```jsx
const [value, setValue] = useState(() => {
  const saved = localStorage.getItem(key);
  return saved === null ? initial : JSON.parse(saved);
});
```

React вызовет её только при первом рендере. Сравните: `useState(readStorage())` читал бы хранилище каждый раз, а результат выбрасывал.

Запись — синхронизация с внешней системой, то есть эффект с зависимостями `[key, value]`.

Помните о двух неприятностях. В хранилище могла остаться испорченная строка, и тогда `JSON.parse` бросит ошибку: её стоит перехватить. А `getItem` для отсутствующего ключа возвращает `null`, а не `undefined`.
