TypeScript выводит тип из начального значения, поэтому `useState(0)` и `useState("")` аннотаций не требуют. Подсказка нужна, когда начальное значение не показывает всех вариантов:

```tsx
type User = { id: number; name: string };

const [user, setUser] = useState<User | null>(null);
const [tags, setTags] = useState<string[]>([]);
const inputRef = useRef<HTMLInputElement>(null);
```

После этого `user.name` без проверки подчеркнётся: там может быть `null`.

Событиям тип нужен, только если обработчик объявлен отдельно:

```tsx
function handleChange(event: ChangeEvent<HTMLInputElement>) {
  setName(event.target.value);
}

<input onChange={(event) => setName(event.target.value)} /> // тип выведен сам
```

Для редьюсера опишите действия размеченным объединением. Внутри `switch` TypeScript поймёт, какие поля есть у каждого:

```tsx
type Action =
  | { type: "added"; title: string }
  | { type: "removed"; id: number };
```

Опечатка в `dispatch({ type: "aded" })` или забытый `title` не пройдут проверку. Это сильный довод в пользу редьюсера в TypeScript.

Избегайте `any` и `as`: они отключают проверку там, где она нужнее всего.
