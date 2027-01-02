После слияния ветка больше не нужна: её коммиты уже в `main`. Удаляют её из другой ветки:

```text
$ git branch -d menu
Deleted branch menu (was 2291302).
$ git branch -d idea
error: the branch 'idea' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D idea'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

Ветку `idea` Git не удалил: её коммит больше нигде не виден, и он мог бы потеряться. Это защита.

Если работа действительно не нужна, используйте заглавную `-D`:

```text
$ git branch -D idea
Deleted branch idea (was 346aeaf).
```

Сохраните хеш из ответа. Пока Git не вычистил старые объекты, `git branch idea хеш` вернёт ветку. Список уже влитых веток показывает `git branch --merged`.
