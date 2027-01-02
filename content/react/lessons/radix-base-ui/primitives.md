**Radix UI** (раздел Primitives) — известный набор headless-компонентов: окно, меню, вкладки, подсказка. Каждый собран из частей:

```jsx
import { Dialog } from "radix-ui";

function DeleteDialog({ onDelete }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Удалить</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dialog">
          <Dialog.Title>Удалить файл?</Dialog.Title>
          <Dialog.Description>Вернуть его не получится</Dialog.Description>
          <button onClick={onDelete}>Да</button>
          <Dialog.Close>Отмена</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

Вы узнаёте составные компоненты и портал из прошлых модулей. Фокус, Escape и роли уже работают. `Dialog.Title` обязателен: он даёт окну имя.

**Base UI** — более молодая библиотека с тем же подходом, её делают в том числе авторы Radix и Material UI. Импорт отдельный для каждого компонента: `import { Dialog } from "@base-ui/react/dialog"`. Вместо `Content` и `Overlay` там `Popup` и `Backdrop`. Раньше пакет назывался `@base-ui-components/react`, это имя устарело.

Обе поддерживаются. Для нового проекта посмотрите на Base UI: набор сложных компонентов шире, например есть поле с автодополнением. Если в проекте уже Radix, менять его незачем.

Пробуйте локально: `npm install radix-ui` или `npm install @base-ui/react`.
