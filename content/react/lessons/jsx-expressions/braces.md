Фигурные скобки открывают в JSX окно в JavaScript. Внутри пишут **выражение**, то есть то, у чего есть значение: переменную, вычисление, вызов функции.

```jsx
const user = { name: "Лена", photo: "/lena.png" };

function Profile() {
  return (
    <section style={{ padding: 16 }}>
      <h2>{user.name.toUpperCase()}</h2>
      <img src={user.photo} alt={`Фото: ${user.name}`} />
    </section>
  );
}
```

Скобки ставят в двух местах: в содержимом тега и после `=` у атрибута. Кавычек вокруг них нет: `src="{user.photo}"` передаст сам текст `{user.photo}`.

Двойные скобки у `style` — не особый синтаксис. Внешние открывают выражение, внутренние создают объект. Свойства в нём пишутся в camelCase: `backgroundColor`.

Инструкции `if` и `for` внутрь скобок не поместятся: значения у них нет. Вычислите всё нужное до `return`.

Строки и числа React покажет, а `true`, `false`, `null` и `undefined` пропустит. Обычный объект вывести нельзя: будет ошибка «Objects are not valid as a React child».
