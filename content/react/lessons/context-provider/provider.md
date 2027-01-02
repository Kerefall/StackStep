Контекст только передаёт значение, хранит его обычное состояние. Их удобно объединить в компонент-поставщик, а чтение спрятать в функцию:

```jsx
const LangContext = createContext(null);

function LangProvider({ children }) {
  const [lang, setLang] = useState("ru");
  return (
    <LangContext value={{ lang, setLang }}>
      {children}
    </LangContext>
  );
}

function useLang() {
  const value = useContext(LangContext);
  if (value === null) throw new Error("useLang нужен внутри LangProvider");
  return value;
}
```

Остальной код знает лишь о `LangProvider` и `useLang()`. Устройство можно поменять, не трогая кнопки и меню. Проверка на `null` сразу подскажет, если поставщика забыли, вместо загадочной ошибки где-то ниже.

Имя `useLang` начинается с `use`, потому что внутри вызывается хук. О таких собственных хуках будет отдельный модуль.

Объект `{ lang, setLang }` создаётся заново при каждом рендере поставщика, и все читатели обновляются. Для редких изменений вроде языка это незаметно. Если же значение меняется часто, разделите данные на несколько контекстов.
