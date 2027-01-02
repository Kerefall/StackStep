Управляемые поля удобны, когда текст нужен на каждой букве. Но часто значения интересны один раз, при отправке. Тогда пусть их хранит сам браузер:

```jsx
function Feedback({ onSend }) {
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSend({ name: data.get("name"), subscribe: data.has("subscribe") });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Имя <input name="name" defaultValue="Гость" required /></label>
      <label><input type="checkbox" name="subscribe" /> Подписаться</label>
      <button>Отправить</button>
    </form>
  );
}
```

Такие поля называют **неуправляемыми**. Начальное значение задают через `defaultValue` и `defaultChecked`, а не `value`.

`FormData` находит поля по атрибуту `name`. Поле без имени в данные не попадёт. Значения приходят строками, числа преобразуйте сами. Неотмеченный флажок отсутствует совсем, поэтому его проверяют через `has`. Все значения разом даёт `Object.fromEntries(data)`, но из нескольких полей с одним именем останется последнее: для них есть `getAll`.
