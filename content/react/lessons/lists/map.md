React умеет выводить массив элементов. Остаётся получить его из данных, и здесь помогает `map`:

```jsx
const courses = [
  { id: "go", title: "Go", free: true },
  { id: "sql", title: "SQL", free: true },
  { id: "pro", title: "Менторство", free: false },
];

export default function CourseList() {
  const freeCourses = courses.filter((course) => course.free);
  return (
    <ul>
      {freeCourses.map((course) => (
        <li key={course.id}>{course.title}</li>
      ))}
    </ul>
  );
}
```

Отбор и сортировку делайте до `return`: разметка останется короткой. Для сортировки берите `toSorted`, а не `sort`: последний изменит исходный массив, который вам не принадлежит.

Стрелочной функции с фигурными скобками нужен явный `return`. Запись `(c) => { <li>…</li> }` вернёт `undefined`, и список будет пустым. Круглые скобки возвращают значение сразу.

У каждого элемента массива должен быть атрибут `key` с уникальным значением. Без него React предупредит в консоли. Зачем он нужен, разберём в следующем уроке.
