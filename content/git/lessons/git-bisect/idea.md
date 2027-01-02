Раньше работало, сейчас нет, между этими моментами тысяча коммитов. `git bisect` выбирает коммит посередине, вы говорите, хорош он или плох, и половина отпадает. Для тысячи коммитов хватит около десяти проверок.

```text
$ git bisect start
status: waiting for both good and bad commits
$ git bisect bad
status: waiting for good commit(s), bad commit known
$ git bisect good good
Bisecting: 2 revisions left to test after this (roughly 1 step)
[90854d9e6578ae87d4e3c7015222b9b232eb5b82] Добавить телефон
$ cat sum.txt
a+b
$ git bisect good
Bisecting: 0 revisions left to test after this (roughly 1 step)
[3857ccea54ed529b911ac3021780e75a556ee1d4] Добавить отзывы
$ cat sum.txt
a-b
```

Слово `good` в третьей команде встречается дважды: первое — оценка, второе — тег известного исправного коммита.
