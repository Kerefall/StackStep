Страниц товаров тысячи, а маршрут один. Меняющуюся часть помечают двоеточием, а читают хуком `useParams`:

```jsx
import { Route, Routes, useParams } from "react-router";

function ProductPage({ products }) {
  const { productId } = useParams();
  const product = products.find((p) => p.id === Number(productId));
  if (!product) return <p>Такого товара нет</p>;
  return <h1>{product.title}</h1>;
}

<Route path="/products/:productId" element={<ProductPage products={products} />} />
```

Для адреса `/products/42` в `productId` окажется **строка** `"42"`. Сравнение `p.id === productId` с числовым `id` никогда не сработает, преобразуйте значение сами.

Пользователь может ввести любой адрес, поэтому случай «не найдено» обязателен.

При переходе с `/products/1` на `/products/2` маршрут тот же, и React сохранит компонент вместе с состоянием. Если это мешает, задайте `key={productId}` вложенному компоненту с состоянием.

Идентификатор из адреса не копируйте в `useState`: адрес уже хранит его, и второй экземпляр рано или поздно устареет.
