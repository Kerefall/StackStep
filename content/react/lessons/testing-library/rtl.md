Плохой тест проверяет внутреннее состояние и ломается при каждой правке. **React Testing Library** предлагает искать элементы так, как это делает человек: по подписи, роли, тексту.

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

test("пустая форма показывает ошибку", async () => {
  const user = userEvent.setup();
  render(<SignUp />);

  await user.click(screen.getByRole("button", { name: "Создать" }));

  expect(screen.getByRole("alert").textContent).toBe("Введите логин");
});
```

Порядок предпочтений: `getByRole`, затем `getByLabelText`, затем `getByText`. `getByTestId` — последний вариант.

Три вида поиска:

- `getBy…` — элемент должен быть, иначе ошибка;
- `queryBy…` — вернёт `null`, подходит для проверки отсутствия;
- `findBy…` — ждёт появления, вызывают с `await`.

Приятный побочный эффект: если кнопку трудно найти по роли, её трудно найти и человеку с программой экранного доступа.

Вы уже знакомы с этими именами: проверки задач курса устроены похоже. В своём проекте понадобятся `@testing-library/react`, `@testing-library/user-event` и окружение `jsdom` в настройках Vitest. Запросы к серверу в тестах обычно подменяет библиотека MSW.
