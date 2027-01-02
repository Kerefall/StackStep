Все прежние инструменты требовали создавать новые объекты. **MobX** устроен наоборот: он оборачивает объект и замечает, кто какие поля читает и меняет.

```jsx
import { makeAutoObservable } from "mobx";
import { observer } from "mobx-react-lite";

class CartStore {
  items = [];

  constructor() {
    makeAutoObservable(this);
  }

  get total() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }

  add(item) {
    this.items.push(item);
  }
}

const cart = new CartStore();

const Total = observer(function Total() {
  return <p>{cart.total} ₽</p>;
});
```

`makeAutoObservable` делает поля наблюдаемыми, геттеры — вычисляемыми с запоминанием, методы — действиями. Компонент обёртывают в `observer` (это HOC): он запоминает, какие поля прочитаны при рендере, и обновит компонент только при их изменении.

Две частые ошибки: забыть `observer` — экран не обновится; менять поля вне методов — MobX предупредит в консоли.

После `await` метод уже не считается действием: изменения заворачивают в `runInAction` или выносят в другой метод.

MobX любят за краткость и объектный стиль. Цена — «магия»: по коду не сразу видно, что вызовет обновление. Часто встречается в крупных проектах с историей. Установка: `npm install mobx mobx-react-lite`.
