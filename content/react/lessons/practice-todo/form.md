Для добавления удобна форма: она срабатывает и от кнопки, и от клавиши Enter. Обработчик вешают на `form`:

```jsx
function AddForm({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onAdd(text);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Имя <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button>Добавить</button>
    </form>
  );
}
```

Без `preventDefault` браузер перезагрузит страницу, и состояние пропадёт. Кнопка внутри формы по умолчанию имеет тип `submit`, поэтому отдельный `onClick` ей не нужен. Остальным кнопкам в форме пишите `type="button"`.

Перед задачей определите состояние. Список дел меняется — храним. Текст поля меняется — храним. Сколько осталось дел — вычисляем.
