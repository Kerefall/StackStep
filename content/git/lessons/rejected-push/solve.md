```text
$ git pull --no-rebase --no-edit
From github.com:cafe-team/site
   dcd2903..d94d15f  main       -> origin/main
Merge made by the 'ort' strategy.
 menu.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 menu.html
$ git push
To github.com:cafe-team/site.git
   d94d15f..e3d9708  main -> main
$ git log --oneline --graph
*   e3d9708 Merge branch 'main' of github.com:cafe-team/site
|\
| * d94d15f Добавить меню
* | 9e4999c Добавить телефон
|/
* dcd2903 Создать главную страницу
```

Если появится конфликт, разрешите его, завершите слияние и отправьте снова. Вариант с прямой историей — `git pull --rebase`, затем `git push`.

В активных проектах отправлять прямо в `main` обычно запрещено: работают в ветках, и такие отказы случаются реже.
