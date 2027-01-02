Повторяйте `good` или `bad`, пока Git не назовёт первый плохой коммит:

```text
$ git bisect bad
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[198a27d2cad219c17808cfafd6defa26e131e56b] Упростить расчёт
$ git bisect bad
198a27d2cad219c17808cfafd6defa26e131e56b is the first bad commit
commit 198a27d2cad219c17808cfafd6defa26e131e56b
Author: Анна Петрова <anna@example.com>
Date:   Mon Mar 2 10:35:00 2026 +0300

    Упростить расчёт

 sum.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git bisect reset
Previous HEAD position was 198a27d Упростить расчёт
Switched to branch 'main'
```

`git bisect reset` возвращает на исходную ветку, не забывайте о нём. Если коммит нельзя проверить (например, не собирается), скажите `git bisect skip`.

Проверку можно поручить программе: `git bisect run npm test`. Код 0 означает «хорош», 1–127 — «плох», кроме 125, который пропускает коммит.
