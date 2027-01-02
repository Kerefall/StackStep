Zustand держит всё в одном объекте. **Jotai** идёт с другой стороны: состояние собирают из маленьких **атомов**, а компонент подписывается только на те, которые читает.

```jsx
import { atom, useAtom, useAtomValue } from "jotai";

const priceAtom = atom(1000);
const discountAtom = atom(10);
const totalAtom = atom((get) => get(priceAtom) * (1 - get(discountAtom) / 100));

function Discount() {
  const [discount, setDiscount] = useAtom(discountAtom);
  return (
    <input
      type="number"
      aria-label="Скидка"
      value={discount}
      onChange={(event) => setDiscount(Number(event.target.value))}
    />
  );
}

function Total() {
  const total = useAtomValue(totalAtom);
  return <p>{total} ₽</p>;
}
```

`atom(1000)` описывает значение, `useAtom` работает как `useState`, только результат общий. Атом с функцией — **производный**: он сам следит, какие атомы прочитал, и пересчитывается вслед за ними.

Jotai удобен, когда значений много и они зависят друг от друга, как ячейки в таблице: редакторы, конструкторы, калькуляторы. Если у вас несколько крупных областей с чёткими действиями, Zustand проще: всё видно в одном месте.

Пакет недоступен в задачах, установите локально: `npm install jotai`.
