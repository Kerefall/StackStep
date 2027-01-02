Вы помните, что после действия React сбрасывает неуправляемые поля. Если сервер ответил «Логин занят», пользователь увидит пустую форму и расстроится. Поэтому действие возвращает не только ошибку, но и значения:

```jsx
const [state, submit, isPending] = useActionState(
  async (previous, formData) => {
    const values = Object.fromEntries(formData);
    const error = await trySave(values);
    return { values, error };
  },
  { values: { login: "" }, error: null }
);

<input name="login" defaultValue={state.values.login} />
```

Сброс вернёт поле к новому `defaultValue`, то есть к введённому тексту.

Соберите из этого полный сценарий: сначала быстрая проверка на месте, без обращения к серверу, затем запрос, затем сообщение об успехе или отказе. Все три исхода — просто разные значения, которые возвращает действие.
