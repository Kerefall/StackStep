Этот вариант сначала проверяет, что на сервере всё ещё то состояние, которое вы видели:

```text
$ git commit --amend -m "Добавить страницу меню"
[menu 212b4c2] Добавить страницу меню
 Date: Mon Mar 2 10:21:00 2026 +0300
 1 file changed, 1 insertion(+)
 create mode 100644 menu.html
$ git push --force-with-lease
To github.com:cafe-team/site.git
 ! [rejected]        menu -> menu (stale info)
error: failed to push some refs to 'github.com:cafe-team/site.git'
```

Отказ спас коммит Бориса. Заберите его (`git fetch`), посмотрите и решите, как объединить.

Учтите: `git fetch` обновляет ваши сведения о сервере. Если скачать и не посмотреть, следующий `--force-with-lease` пройдёт и сотрёт чужое.
