Нашли ошибку в коммите, который сделали два шага назад? Пометьте исправление:

```text
$ git commit -a --fixup HEAD~1
[main f57c9fa] fixup! Добавить форму
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git log --oneline
f57c9fa fixup! Добавить форму
2717590 Добавить письмо
afe0dc1 Добавить форму
3ee16df Начать проект
$ git rebase -i --autosquash HEAD~3
Successfully rebased and updated refs/heads/main.
$ git log --oneline
0b6ef16 Добавить письмо
359dff9 Добавить форму
3ee16df Начать проект
```

Git сам поставил исправление под нужный коммит и присоединил его. План остаётся только сохранить.
