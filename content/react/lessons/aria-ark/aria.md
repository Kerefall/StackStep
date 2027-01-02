**React Aria** делает Adobe. Главное в ней — качество взаимодействия: мышь, касание, клавиатура и программы экранного доступа проверены на множестве устройств, учтены десятки языков и календарей. Готовые к оформлению компоненты лежат в `react-aria-components`:

```jsx
import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue } from "react-aria-components";

function CitySelect() {
  return (
    <Select>
      <Label>Город</Label>
      <Button><SelectValue /></Button>
      <Popover>
        <ListBox>
          <ListBoxItem id="tula">Тула</ListBoxItem>
          <ListBoxItem id="omsk">Омск</ListBoxItem>
        </ListBox>
      </Popover>
    </Select>
  );
}
```

Вместо `onClick` у кнопок здесь `onPress`: он одинаково ведёт себя для мыши, пальца и клавиатуры. Если нужен полный контроль над разметкой, есть слой из хуков, например `useButton`.

**Ark UI** создали авторы Chakra UI. Поведение описано конечными автоматами, поэтому одни и те же компоненты есть для React, Vue, Solid и Svelte. Стиль использования знакомый: `Dialog.Root`, `Dialog.Trigger`, импорт из `@ark-ui/react/dialog`.

Как выбрать? Сложные даты, таблицы, много языков — React Aria. Несколько фреймворков в компании — Ark UI. В остальных случаях сравните на одном компоненте, который вам точно нужен, и смотрите на документацию.
