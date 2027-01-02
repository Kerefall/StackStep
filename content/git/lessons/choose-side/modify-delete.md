Бывает конфликт без маркеров:

```text
$ git merge update
CONFLICT (modify/delete): promo.txt deleted in HEAD and modified in update.  Version update of promo.txt left in tree.
Automatic merge failed; fix conflicts and then commit the result.
```

Решите, нужен ли файл. Если нужен — `git add promo.txt`, если нет — `git rm promo.txt`. Затем завершите слияние коммитом.
