Шапка и меню одинаковы на всех страницах личного кабинета. Копировать их в каждую не нужно: вложите маршруты в общий и отметьте место для содержимого компонентом `Outlet`.

```jsx
import { NavLink, Outlet, Route, Routes } from "react-router";

function AccountLayout() {
  return (
    <section>
      <nav>
        <NavLink to="/account" end>Профиль</NavLink>
        <NavLink to="/account/orders">Заказы</NavLink>
      </nav>
      <Outlet />
    </section>
  );
}

<Routes>
  <Route path="/account" element={<AccountLayout />}>
    <Route index element={<Profile />} />
    <Route path="orders" element={<Orders />} />
  </Route>
</Routes>
```

Путь вложенного маршрута пишут без начальной косой черты, он добавляется к пути родителя. Маршрут с `index` срабатывает, когда адрес совпадает с родительским.

При переходе между вложенными страницами рамка остаётся на месте вместе со своим состоянием, меняется только содержимое `Outlet`.

`NavLink` — это `Link`, который знает, открыта ли его страница. Тогда он получает класс `active` и `aria-current="page"`. Без `end` ссылка на `/account` считалась бы активной и на `/account/orders`, потому что этот адрес начинается так же.
