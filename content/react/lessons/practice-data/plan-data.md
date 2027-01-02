Запросы, кеш и разметка — три разных слоя. Удобно дать каждому своё место: функции запросов отдельно, хуки вокруг `useQuery` и `useMutation` отдельно, компоненты ничего не знают ни об адресах, ни о ключах.

```jsx
function useProducts() {
  return useQuery({ queryKey: ["products"], queryFn: getProducts });
}

function useRemoveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}
```

Поменяется адрес — правите функцию. Поменяется способ обновления кеша — правите хук. Компонент читает `const { data } = useProducts()` и занимается только видом.

Функции запросов обязаны бросать ошибку при неуспешном ответе, иначе библиотека примет сообщение сервера за данные.
