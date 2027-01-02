В HTML теги `select` и `option` работают вместе: по отдельности они бесполезны. Так же можно устроить свои компоненты: родитель хранит состояние, а части находят его через контекст.

```jsx
const TabsContext = createContext(null);

function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function Tab({ value, children }) {
  const tabs = useContext(TabsContext);
  return (
    <button
      role="tab"
      aria-selected={tabs.value === value}
      onClick={() => tabs.setValue(value)}
    >
      {children}
    </button>
  );
}
```

При использовании видна структура, и её легко менять:

```jsx
<Tabs defaultValue="info">
  <div role="tablist"><Tab value="info">Описание</Tab></div>
  <TabPanel value="info">…</TabPanel>
</Tabs>
```

Между частями можно вставить что угодно, и `Tabs` это не сломает. Так устроены многие библиотеки интерфейса: `Dialog.Root`, `Dialog.Trigger`, `Dialog.Content`.

Роли `tab`, `tablist` и `tabpanel` сообщают программам экранного доступа, что это вкладки. Полная реализация ещё переключает их стрелками.
