**Redux** долго был стандартом: одно хранилище, редьюсеры, действия. Сейчас его пишут через **Redux Toolkit**, где шаблонного кода намного меньше:

```jsx
import { configureStore, createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: [],
  reducers: {
    added(state, action) {
      state.push(action.payload); // можно: внутри работает Immer
    },
  },
});

export const { added } = cartSlice.actions;
export const store = configureStore({ reducer: { cart: cartSlice.reducer } });
// в компонентах: useSelector((state) => state.cart), useDispatch()
```

Запись `state.push` здесь допустима: Immer превращает её в создание новой копии.

Как выбирать:

- **контекст** — значения меняются редко;
- **Zustand** — разумный выбор по умолчанию для общего состояния;
- **Jotai** — много мелких взаимосвязанных значений;
- **MobX** — объектный стиль или он уже есть в проекте;
- **Redux Toolkit** — большая команда, нужны строгие правила и журнал действий.

Если в проекте уже есть библиотека, пользуйтесь ей. Две системы состояния в одном приложении дороже, чем не самая любимая одна.
