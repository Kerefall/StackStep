У вас есть свой `TextField`, а форме нужно поставить в него фокус. Родитель передаёт ref, но на компоненте нет DOM-узла: компонент — это функция. Он должен сам решить, какому элементу отдать ref.

В React 19 это делается просто, `ref` приходит вместе с остальными props:

```jsx
function TextField({ label, ref }) {
  return (
    <label>
      {label} <input ref={ref} />
    </label>
  );
}

function Form() {
  const nameRef = useRef(null);
  return (
    <>
      <TextField label="Имя" ref={nameRef} />
      <button onClick={() => nameRef.current.focus()}>К полю</button>
    </>
  );
}
```

До версии 19 требовалась обёртка: `const TextField = forwardRef((props, ref) => …)`. Она ещё работает и часто встречается в библиотеках, но новому коду не нужна.

Отдавая узел целиком, вы позволяете родителю делать с ним что угодно. Хук `useImperativeHandle(ref, () => ({ … }))` ограничивает доступ: родитель получит только перечисленные методы, например `focus` и `clear`.
