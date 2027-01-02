Карточке понадобилась картинка, потом значок, потом две кнопки вместо одной. Появляются `showIcon`, `iconColor`, `secondButtonText`… Компонент обрастает условиями, и каждый новый случай требует правки.

Другой путь — **композиция**: компонент задаёт расположение, а содержимое получает готовым. Место под чужую разметку называют слотом.

```jsx
function PageLayout({ sidebar, actions, children }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
      {actions && <footer>{actions}</footer>}
    </div>
  );
}

<PageLayout
  sidebar={<Filters />}
  actions={<button>Сохранить</button>}
>
  <Orders user={user} />
</PageLayout>
```

Заметьте: `user` передан прямо в `Orders`, и `PageLayout` о нём не знает. Так композиция заодно избавляет от проброса props.

В React вместо наследования компонентов используют композицию. «Особая кнопка» — это компонент, который внутри выводит обычную `Button` с нужными props, а не класс-наследник.
