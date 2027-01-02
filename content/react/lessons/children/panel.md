Напишите обёртку `Panel` с props `title`, `footer` и `children`. Она возвращает `section`, в котором по порядку лежат:

1. `h2` с `title`;
2. `div` с классом `panel-body`, внутри — `children`;
3. элемент `footer`, внутри — prop `footer`.

В `footer` тоже могут передать разметку: props принимают JSX как любое другое значение.
